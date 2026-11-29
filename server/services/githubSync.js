/**
 * GitHub Repository Discovery & README Sync Service
 * Scans owner's public + private repos for `sesbyte.config.json` or `sesbyte.config`.
 * Falls back gracefully to local `data/apps.json` when GITHUB_TOKEN is not configured.
 */

const fs = require('fs');
const path = require('path');

const CONFIG_FILENAMES = ['sesbyte.config.json', 'sesbyte.config'];
const FALLBACK_APPS_PATH = path.join(__dirname, '..', 'data', 'apps.json');

const cache = {
  apps: null,
  appsFetchedAt: 0,
  source: 'fallback',
  readmes: new Map(), // id -> { content, source, fetchedAt }
  profile: null,
  profileFetchedAt: 0
};

function getTtl() {
  return Number(process.env.CACHE_TTL_MS || 300000);
}

function getHeaders() {
  const headers = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'SesByte-Server/1.0'
  };
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

function loadFallbackApps() {
  try {
    const raw = fs.readFileSync(FALLBACK_APPS_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return (parsed.apps || []).map((app) => ({
      ...app,
      isPrivate: false,
      sourceType: 'fallback'
    }));
  } catch (err) {
    console.error('[GitHubSync] Failed to load fallback apps.json:', err.message);
    return [];
  }
}

function stripJsonComments(text) {
  return text.replace(/"(?:\\.|[^"\\])*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g, (match) =>
    match.startsWith('"') ? match : ''
  );
}

async function fetchRepoConfig(owner, repoName) {
  const headers = getHeaders();
  for (const filename of CONFIG_FILENAMES) {
    const url = `https://api.github.com/repos/${owner}/${repoName}/contents/${filename}`;
    try {
      const res = await fetch(url, { headers });
      if (!res.ok) continue;
      const data = await res.json();
      if (!data.content) continue;
      const decoded = Buffer.from(data.content, 'base64').toString('utf-8');
      return { config: JSON.parse(stripJsonComments(decoded)), filename };
    } catch {
      // Try next filename or skip malformed JSON
    }
  }
  return null;
}

function normalizeAppEntry(config, repo) {
  const isPrivate = Boolean(repo.private);
  const showSource = config.showSource !== undefined ? Boolean(config.showSource) : !isPrivate;
  const links = { ...(config.links || {}) };

  // Never leak private repository URLs unless explicitly opted in
  if (!showSource) {
    delete links.source;
    delete links.github;
    if (links.docs && links.docs.includes(repo.html_url)) {
      delete links.docs;
    }
  } else if (!links.source) {
    links.source = links.github || repo.html_url;
  }

  return {
    id: (config.id || repo.name).toLowerCase().replace(/[^a-z0-9-_]/g, '-'),
    name: config.name || repo.name,
    category: config.category || 'Utilities',
    summary: config.summary || repo.description || 'Application hosted on SesByte.',
    description: config.description || config.summary || repo.description || '',
    status: config.status || 'stable',
    platforms: Array.isArray(config.platforms) ? config.platforms : ['web'],
    tags: Array.isArray(config.tags) && config.tags.length > 0
      ? config.tags
      : [repo.language].filter(Boolean),
    icon: config.icon || { glyph: 'terminal', tone: 'red' },
    links,
    order: typeof config.order === 'number' ? config.order : 99,
    featured: Boolean(config.featured),
    isPrivate,
    showSource,
    repoFullName: repo.full_name,
    defaultBranch: repo.default_branch || 'main',
    stars: repo.stargazers_count || 0,
    updatedAt: repo.pushed_at || repo.updated_at,
    sourceType: 'github-config'
  };
}

async function discoverGitHubApps(force = false) {
  const now = Date.now();
  if (!force && cache.apps && (now - cache.appsFetchedAt) < getTtl()) {
    return { apps: cache.apps, source: cache.source, cached: true };
  }

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    cache.apps = [];
    cache.appsFetchedAt = now;
    cache.source = 'github-disabled (GITHUB_TOKEN not set in server/.env)';
    return { apps: [], source: cache.source, cached: false };
  }

  try {
    // Authenticated /user/repos returns both public and private repos owned by the user
    const reposRes = await fetch(
      'https://api.github.com/user/repos?affiliation=owner&per_page=100&sort=pushed',
      { headers: getHeaders() }
    );
    if (!reposRes.ok) {
      throw new Error(`GitHub API /user/repos returned ${reposRes.status}`);
    }
    const repos = await reposRes.json();

    const results = await Promise.allSettled(
      repos.map(async (repo) => {
        const found = await fetchRepoConfig(repo.owner.login, repo.name);
        if (!found) return null;
        return normalizeAppEntry(found.config, repo);
      })
    );

    const discovered = results
      .filter((r) => r.status === 'fulfilled' && r.value !== null)
      .map((r) => r.value)
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.order - b.order;
      });

    cache.apps = discovered;
    cache.appsFetchedAt = now;
    cache.source = discovered.length > 0
      ? 'github-live'
      : 'github-live (0 repos with sesbyte.config found)';
    return { apps: discovered, source: cache.source, cached: false };
  } catch (err) {
    console.error('[GitHubSync] Discovery error:', err.message);
    cache.apps = [];
    cache.appsFetchedAt = now;
    cache.source = `github-error (${err.message})`;
    return { apps: [], source: cache.source, cached: false };
  }
}

async function getAppReadme(app) {
  const now = Date.now();
  const cached = cache.readmes.get(app.id);
  if (cached && (now - cached.fetchedAt) < getTtl()) {
    return cached;
  }

  // Determine owner/repo from repoFullName or links.source
  let ownerRepo = app.repoFullName;
  if (!ownerRepo && app.links?.source) {
    const match = app.links.source.match(/github\.com\/([^/]+\/[^/#?]+)/i);
    if (match) ownerRepo = match[1].replace(/\.git$/, '');
  }

  if (!ownerRepo) {
    return {
      content: `# ${app.name}\n\n${app.description || app.summary}`,
      source: 'metadata-fallback',
      fetchedAt: now
    };
  }

  // Use GitHub API raw media type so private repos work with GITHUB_TOKEN
  const apiUrl = `https://api.github.com/repos/${ownerRepo}/readme`;
  try {
    const res = await fetch(apiUrl, {
      headers: {
        ...getHeaders(),
        'Accept': 'application/vnd.github.raw+json'
      }
    });
    if (res.ok) {
      const content = await res.text();
      const entry = { content, source: app.isPrivate ? 'github-private-api' : 'github-api', fetchedAt: now };
      cache.readmes.set(app.id, entry);
      return entry;
    }
  } catch (err) {
    console.warn(`[GitHubSync] README API fetch failed for ${ownerRepo}:`, err.message);
  }

  return {
    content: `# ${app.name}\n\n${app.description || app.summary}\n\n> Unable to stream README.md from GitHub right now.`,
    source: 'fallback',
    fetchedAt: now
  };
}

async function getDeveloperProfile() {
  const now = Date.now();
  if (cache.profile && (now - cache.profileFetchedAt) < getTtl()) {
    return cache.profile;
  }

  const username = process.env.GITHUB_USERNAME || 'MeerAzmaanAli';
  try {
    const res = await fetch(`https://api.github.com/users/${username}`, {
      headers: getHeaders()
    });
    if (res.ok) {
      const u = await res.json();
      cache.profile = {
        login: u.login,
        name: u.name || 'Meer Azmaan Ali',
        avatarUrl: u.avatar_url || 'https://avatars.githubusercontent.com/u/80257303?v=4',
        location: u.location || 'Indore, India',
        bio: u.bio || 'Independent software developer specializing in lightweight Android & web utilities.',
        publicRepos: u.public_repos ?? 28,
        followers: u.followers ?? 0,
        createdAt: u.created_at || '2021-03-01T00:00:00Z',
        htmlUrl: u.html_url || `https://github.com/${username}`
      };
      cache.profileFetchedAt = now;
      return cache.profile;
    }
  } catch (err) {
    console.warn('[GitHubSync] Profile fetch error:', err.message);
  }

  return {
    login: username,
    name: 'Meer Azmaan Ali',
    avatarUrl: 'https://avatars.githubusercontent.com/u/80257303?v=4',
    location: 'Indore, India',
    bio: 'Independent software developer and computer science engineer specializing in lightweight Android development, web utilities, and performance optimization for low-spec hardware.',
    publicRepos: 28,
    createdAt: '2021-03-01T00:00:00Z',
    htmlUrl: `https://github.com/${username}`
  };
}

function clearCache() {
  cache.apps = null;
  cache.appsFetchedAt = 0;
  cache.readmes.clear();
  cache.profile = null;
  cache.profileFetchedAt = 0;
}

module.exports = {
  discoverGitHubApps,
  getAppReadme,
  getDeveloperProfile,
  clearCache
};
