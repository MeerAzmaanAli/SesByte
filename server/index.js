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

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    hasToken: Boolean(process.env.GITHUB_TOKEN),
    username: process.env.GITHUB_USERNAME || 'MeerAzmaanAli'
  });
});

// List all discovered apps (public + private repos with sesbyte.config)
app.get('/api/apps', async (req, res) => {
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
app.get('/api/apps/:id', async (req, res) => {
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
app.post('/api/refresh', async (req, res) => {
  clearCache();
  const result = await discoverGitHubApps(true);
  res.json({
    refreshed: true,
    total: result.apps.length,
    source: result.source
  });
});

// Developer profile dossier
app.get('/api/profile', async (req, res) => {
  const profile = await getDeveloperProfile();
  res.json(profile);
});

// News feed
app.get('/api/news', (req, res) => {
  try {
    const newsPath = path.join(__dirname, 'data', 'news.json');
    const data = JSON.parse(fs.readFileSync(newsPath, 'utf-8'));
    res.json(data);
  } catch {
    res.json({ items: [] });
  }
});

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
