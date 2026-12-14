const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const {
  discoverGitHubApps,
  getAppReadme,
  getDeveloperProfile,
  clearCache
} = require('./services/githubSync');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const apiRouter = express.Router();

// Health check
apiRouter.get('/health', (req, res) => {
  res.json({
    ok: true,
    hasToken: Boolean(process.env.GITHUB_TOKEN),
    username: process.env.GITHUB_USERNAME || 'MeerAzmaanAli'
  });
});

// List all discovered apps (public + private repos with sesbyte.config)
apiRouter.get('/apps', async (req, res) => {
  const force = req.query.refresh === '1';
  const result = await discoverGitHubApps(force);
  const privateCount = result.apps.filter((a) => a.isPrivate).length;
  res.json({
    apps: result.apps,
    source: result.source,
    cached: result.cached,
    total: result.apps.length,
    privateCount,
    publicCount: result.apps.length - privateCount
  });
});

// Get single app + its README (works for private repos via server-side token)
apiRouter.get('/apps/:id', async (req, res) => {
  const { apps, source } = await discoverGitHubApps(false);
  const target = apps.find((a) => a.id === req.params.id.toLowerCase());
  if (!target) {
    return res.status(404).json({ error: 'Application not found' });
  }
  const readmeData = await getAppReadme(target);
  res.json({
    app: target,
    readme: readmeData.content,
    readmeSource: readmeData.source,
    catalogSource: source
  });
});

// Force cache refresh
apiRouter.post('/refresh', async (req, res) => {
  clearCache();
  const result = await discoverGitHubApps(true);
  res.json({
    refreshed: true,
    total: result.apps.length,
    source: result.source
  });
});

// Developer profile dossier
apiRouter.get('/profile', async (req, res) => {
  const profile = await getDeveloperProfile();
  res.json(profile);
});

// News feed
apiRouter.get('/news', (req, res) => {
  try {
    const newsPath = path.join(__dirname, 'data', 'news.json');
    const data = JSON.parse(fs.readFileSync(newsPath, 'utf-8'));
    res.json(data);
  } catch {
    res.json({ items: [] });
  }
});

function getBaseUrl(req) {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = (req.headers['x-forwarded-host'] || req.get('host') || 'localhost:5000').split(',')[0].trim();
  return `${proto}://${host}`;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Dynamic XML Sitemap
apiRouter.get('/sitemap.xml', async (req, res) => {
  const baseUrl = getBaseUrl(req);
  let apps = [];
  try {
    const result = await discoverGitHubApps(false);
    apps = result.apps || [];
  } catch {
    apps = [];
  }

  if (apps.length === 0) {
    try {
      const fallbackPath = path.join(__dirname, 'data', 'apps.json');
      const parsed = JSON.parse(fs.readFileSync(fallbackPath, 'utf-8'));
      apps = parsed.apps || [];
    } catch {
      apps = [];
    }
  }

  const staticRoutes = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/about', changefreq: 'monthly', priority: '0.8' },
    { path: '/contact', changefreq: 'monthly', priority: '0.8' },
    { path: '/app', changefreq: 'weekly', priority: '0.7' }
  ];

  const urls = [
    ...staticRoutes.map((route) => ({
      loc: `${baseUrl}${route.path}`,
      changefreq: route.changefreq,
      priority: route.priority
    })),
    ...apps.map((entry) => ({
      loc: `${baseUrl}/app/${encodeURIComponent(entry.id)}`,
      lastmod: entry.updatedAt ? new Date(entry.updatedAt).toISOString().split('T')[0] : null,
      changefreq: 'weekly',
      priority: '0.9'
    }))
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => {
      const lines = [`  <url>`, `    <loc>${escapeXml(u.loc)}</loc>`];
      if (u.lastmod) lines.push(`    <lastmod>${escapeXml(u.lastmod)}</lastmod>`);
      lines.push(`    <changefreq>${u.changefreq}</changefreq>`);
      lines.push(`    <priority>${u.priority}</priority>`);
      lines.push(`  </url>`);
      return lines.join('\n');
    }),
    '</urlset>'
  ].join('\n');

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  res.send(xml);
});

// Robots.txt pointing to dynamic sitemap
apiRouter.get('/robots.txt', (req, res) => {
  const baseUrl = getBaseUrl(req);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(`User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

// Mount router under both '/api' and '/' to guarantee routing compatibility whether path prefix is preserved or stripped
app.use('/api', apiRouter);
app.use('/', apiRouter);

// Serve built React client in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    }
  }));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.join(clientDist, 'index.html'));
    }
  });
}

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[SesByte Server] Running on http://localhost:${PORT}`);
    console.log(`[SesByte Server] GitHub Token: ${process.env.GITHUB_TOKEN ? 'CONFIGURED' : 'NOT SET (using fallback data/apps.json)'}`);
  });
}

module.exports = app;
