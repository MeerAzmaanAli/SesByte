import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import GlyphIcon, { toneClass } from '../components/GlyphIcon';
import FooterBar from '../components/FooterBar';

export default function HomePage() {
  const [apps, setApps] = useState([]);
  const [sourceInfo, setSourceInfo] = useState('');
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const { hash } = useLocation();

  async function fetchData(refresh = false) {
    try {
      const [appsRes, newsRes] = await Promise.all([
        fetch(`/api/apps${refresh ? '?refresh=1' : ''}`),
        fetch('/api/news')
      ]);
      const appsData = await appsRes.json();
      const newsData = await newsRes.json();
      setApps(appsData.apps || []);
      setSourceInfo(appsData.source || '');
      setNews(newsData.items || []);
    } catch (err) {
      console.error('Failed to load SesByte API:', err);
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }

  useEffect(() => {
    fetchData(false);
  }, []);

  useEffect(() => {
    if (hash === '#apps') {
      const el = document.getElementById('apps');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash, loading]);

  async function handleSync() {
    setSyncing(true);
    await fetch('/api/refresh', { method: 'POST' });
    await fetchData(false);
  }

  const orderedApps = [...apps].sort((a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) {
      return a.featured ? -1 : 1;
    }
    return (a.order ?? 99) - (b.order ?? 99);
  });

  const spotlight = orderedApps.find((a) => a.featured) || orderedApps[0];

  return (
    <main className="landing-root">
      {/* 1. HERO ROW: col-left & col-right */}
      <div className="hero-row">
        <section className="col-left">
          <div className="artwork-wrap">
            <svg
              className="poster-svg"
              viewBox="0 0 560 565"
              role="img"
              aria-label="SesByte logo artwork: a red and yellow triangle mark crossed by red, white and olive bars"
            >
              <defs>
                <linearGradient id="mr" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#6B0F14" />
                  <stop offset="1" stopColor="#C0301F" />
                </linearGradient>
              </defs>
              <polygon points="0,90 430,30 480,490 0,530" fill="#C9C892" />
              <polygon points="150,0 560,0 560,330 330,290" fill="#F9DC8F" fillOpacity=".5" />
              <path d="M310 385C390 415 460 470 560 510V565H290C340 510 330 450 310 385Z" fill="#B8281F" />
              <path d="M360 450C410 480 470 510 560 535V565H400C420 535 390 490 360 450Z" fill="url(#mr)" />
              <image href="/assets/img/artwork-center.png" x="45" y="75" width="470" height="314" />
              <polygon points="0,262 560,192 560,222 0,292" fill="#fff" fillOpacity=".6" />
              <polygon points="0,300 560,230 560,240 0,310" fill="#B8281F" />
              <polygon points="0,318 560,248 560,254 0,324" fill="#A9A868" />
              <polygon points="0,420 500,346 500,380 0,454" fill="#fff" fillOpacity=".8" />
              <polygon points="0,462 500,388 500,397 0,471" fill="#6B0F14" />
              <polygon points="0,480 420,418 420,422 0,484" fill="#F9DC8F" />
              <g fill="none" stroke="#B8281F" strokeWidth="14">
                <polyline points="400,60 460,110 400,160" />
                <polyline points="428,60 488,110 428,160" strokeOpacity=".65" />
                <polyline points="456,60 516,110 456,160" strokeOpacity=".35" />
              </g>
              <g fill="none" stroke="#F9DC8F" strokeWidth="10">
                <polyline points="420,450 455,495 420,540" />
                <polyline points="442,450 477,495 442,540" strokeOpacity=".6" />
              </g>
              <g fill="none" stroke="#B8281F" strokeWidth=".9">
                <circle cx="100" cy="500" r="34" />
                <circle cx="100" cy="500" r="50" strokeDasharray="2 4" />
                <path d="M40 500H160M100 445V555" />
              </g>
              <path d="M0 40H300L330 16H560" stroke="#B8281F" strokeWidth="1.5" fill="none" />
              <circle cx="300" cy="40" r="3.5" fill="#B8281F" />
              <path d="M0 545H250L280 558H560" stroke="#6E6C3A" strokeWidth="1.5" fill="none" />
              <path d="M20 90L70 510" stroke="#B8281F" strokeWidth=".8" />
              <circle cx="70" cy="510" r="3" fill="#B8281F" />
              <g fontFamily="'Barlow', sans-serif" fontSize="10" letterSpacing="2.5">
                <text x="16" y="30" fill="#B8281F">SESBYTE // APP LIBRARY</text>
                <text x="350" y="11" fill="#B8281F" fontWeight="700" fontSize="9">@MeerAzmaanAli</text>
                <text x="330" y="554" fill="#2B2A22" fontSize="9">ILP. 01.01 / ARCHIVE 26</text>
                <text transform="translate(500,370) rotate(-90)" fill="#5E5C48" fontSize="8.5">OPEN SOURCE · WEB · ANDROID · WINDOWS</text>
                <text x="60" y="118" fill="#6E6C3A" fontSize="9">MARK_01 / TRIANGLE PAIR</text>
              </g>
            </svg>

            <div className="wordmark-row">
              <div className="wordmark-title-wrap">
                <h1 className="d wordmark">
                  <span className="ses">SES</span>
                  <span className="byte-wrap">
                    <span className="author-micro">@MeerAzmaanAli</span>
                    <span className="byte">BYTE</span>
                  </span>
                </h1>
                <div className="tagline-box">
                  <span className="tagline">
                    Connecting people
                    <br />
                    with small apps
                  </span>
                  <span className="lab">ILP. 01.01 ››</span>
                </div>
              </div>

              <div className="connect-box">
                <div className="connect-row">
                  <span className="lab">Connect:</span>
                  <a className="ic" href="https://github.com/MeerAzmaanAli" target="_blank" rel="noopener noreferrer" aria-label="GitHub Profile">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                    </svg>
                  </a>
                  <a className="ic" href="https://www.linkedin.com/in/meer-azmaan-ali-535957226/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn Profile">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect x="2" y="9" width="4" height="12" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                  </a>
                  <a className="ic" href="mailto:meerazmaanali@gmail.com" aria-label="Email Contact">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </a>
                </div>
                <span className="mut">© 2026 SesByte · Dynamic GitHub Sync</span>
              </div>
            </div>
          </div>
        </section>

        <section className="col-right">
          <div className="col-right-top">
            <div className="top-nav-panel">
              <nav className="nav-links-col" aria-label="Main Navigation">
                <span className="lab" style={{ borderBottom: '2px solid var(--color-signal-red)', alignSelf: 'flex-start', paddingBottom: '6px', marginBottom: '12px' }}>
                  Nav
                </span>
                <a className="nv" href="#apps">
                  <i />.01 Apps
                </a>
                <Link className="nv" to="/about">
                  <i />.02 About SesByte
                </Link>
                <a className="nv" href="https://github.com/MeerAzmaanAli" target="_blank" rel="noopener noreferrer">
                  <i />.03 Source
                </a>
                <Link className="nv" to="/contact">
                  <i />.04 Contact / Build with us
                </Link>
              </nav>

              <div className="badge-col">
                <svg viewBox="0 0 260 150" width="220" role="img" aria-label="Issue badge with red chevrons">
                  <g fill="none" stroke="#B8281F" strokeWidth="16">
                    <polyline points="150,6 206,40 150,74" transform="skewY(-6)" />
                    <polyline points="180,10 236,44 180,78" strokeOpacity=".7" transform="skewY(-6)" />
                    <polyline points="210,14 266,48 210,82" strokeOpacity=".4" transform="skewY(-6)" />
                  </g>
                  <path d="M0 118H120L150 96H260" stroke="#B8281F" strokeWidth="1.5" fill="none" />
                  <text x="258" y="140" textAnchor="end" fontFamily="'Bebas Neue', Impact, sans-serif" fontSize="44" fill="#B8281F">
                    ★ V.01
                  </text>
                  <text x="258" y="96" textAnchor="end" fontFamily="'Barlow', sans-serif" fontSize="11" letterSpacing="3" fill="#5E5C48" fontWeight="600">
                    ISSUE ONE
                  </text>
                </svg>
                <a href="mailto:meerazmaanali@gmail.com" className="contact-direct">
                  ◎ Contact: meerazmaanali@gmail.com
                </a>
              </div>
            </div>

            <svg viewBox="0 0 640 24" width="100%" height="24" preserveAspectRatio="none" aria-hidden="true" className="red-divider-stepped">
              <path d="M0 14H500L536 3H640" stroke="#B8281F" strokeWidth="5" fill="none" vectorEffect="non-scaling-stroke" />
              <path d="M0 22H470L500 14" stroke="#B8281F" strokeWidth="1" fill="none" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>

          {/* Spotlight: ON DECK */}
          {spotlight && (
            <div className="on-deck-box">
              <span className="on-deck-badge">// SPOTLIGHT: ON DECK</span>
              <div className="on-deck-content">
                <div className="on-deck-header">
                  <div>
                    <span className="mut" style={{ fontSize: '11px' }}>
                      FLAGSHIP BUILD · {(spotlight.status || 'stable').toUpperCase()}
                      {spotlight.isPrivate ? ' · PRIVATE REPO' : ''}
                    </span>
                    <h2 className="on-deck-title">{spotlight.name}</h2>
                  </div>
                  <span className={`ai ${toneClass(spotlight.icon?.tone)}`} style={{ width: '44px', height: '44px' }}>
                    <GlyphIcon glyph={spotlight.icon?.glyph} size={24} />
                  </span>
                </div>
                <p style={{ fontSize: '13px', lineHeight: 1.42, color: 'var(--color-body)', margin: '3px 0' }}>
                  {spotlight.description || spotlight.summary}
                </p>
                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '4px' }}>
                  {(spotlight.tags || []).slice(0, 4).map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="on-deck-actions">
                {spotlight.links?.launch && (
                  <a href={spotlight.links.launch} target="_blank" rel="noopener noreferrer" className="btn-retro" style={{ padding: '6px 14px', fontSize: '12px' }}>
                    Launch App »
                  </a>
                )}
                {spotlight.links?.source && (
                  <a href={spotlight.links.source} target="_blank" rel="noopener noreferrer" className="btn-retro" style={{ padding: '6px 14px', fontSize: '12px' }}>
                    GitHub Repository »
                  </a>
                )}
                <Link to={`/app/${spotlight.id}`} className="btn-retro outline" style={{ padding: '6px 14px', fontSize: '12px' }}>
                  View Specs &amp; README »
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* 2. DYNAMIC APPS GRID */}
      <section className="section-apps" id="apps">
        <div className="section-header-bar">
          <span className="lab" style={{ borderBottom: '2px solid var(--color-signal-red)', paddingBottom: '4px' }}>
            Apps ({apps.length})
          </span>
          <span className="section-line" />
          <span className="mut">{sourceInfo || 'System Applications'}</span>
          <button
            type="button"
            className="audio-toggle-btn"
            onClick={handleSync}
            disabled={syncing}
            title="Re-scan GitHub repos for sesbyte.config"
          >
            {syncing ? '[ SYNCING... ]' : '[ ↻ SYNC REPOS ]'}
          </button>
        </div>

        {loading ? (
          <div style={{ padding: '24px', color: 'var(--color-muted)' }}>Scanning GitHub repositories for sesbyte.config...</div>
        ) : apps.length === 0 ? (
          <div className="about-card" style={{ padding: '24px', borderLeft: '4px solid var(--color-signal-red)' }}>
            <strong style={{ color: 'var(--color-signal-red)', display: 'block', marginBottom: '6px' }}>
              [ NO_REPOS_DISCOVERED // {sourceInfo || 'GITHUB_LIVE'} ]
            </strong>
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-body)' }}>
              No repositories with <code>sesbyte.config</code> or <code>sesbyte.config.json</code> were returned. Ensure <code>GITHUB_TOKEN</code> (with <code>repo</code> scope) is set in <code>server/.env</code> and click <strong>[ ↻ SYNC REPOS ]</strong>.
            </p>
          </div>
        ) : (
          <div className="apps-grid-2col">
            {orderedApps.map((app, idx) => {
              const numStr = '.' + String(idx + 1).padStart(2, '0');
              const statusClass = app.status === 'beta' ? 'status-beta' : 'status-stable';
              return (
                <Link key={app.id} className="app-card" to={`/app/${app.id}`}>
                  <div className="app-card-top-bar">
                    <span className="app-card-num">
                      {numStr} // {app.category.toUpperCase()}
                      {app.isPrivate ? ' · 🔒 PRIVATE' : ''}
                    </span>
                    <span className={`app-card-status ${statusClass}`}>{(app.status || 'stable').toUpperCase()}</span>
                  </div>
                  <div className="app-card-main">
                    <span className={`ai ${toneClass(app.icon?.tone)}`} aria-hidden="true">
                      <GlyphIcon glyph={app.icon?.glyph} size={26} />
                    </span>
                    <div className="app-card-info">
                      <h3 className="app-card-title">{app.name}</h3>
                      <span className="app-card-platforms">{(app.platforms || ['web']).join(' · ').toUpperCase()}</span>
                      <p className="app-card-desc">{app.summary}</p>
                    </div>
                  </div>
                  <div className="app-card-footer">
                    <div className="app-card-tags">
                      {(app.tags || []).slice(0, 3).map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="app-card-go">View Readme »</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. NEWS LIST ROW */}
      <div className="section-news">
        <div className="section-header-bar">
          <span className="lab" style={{ borderBottom: '2px solid var(--color-signal-red)', paddingBottom: '4px' }}>
            News
          </span>
          <span className="section-line" />
          <span className="mut">Devlog &amp; System Announcements</span>
        </div>

        <div className="news-row">
          {news.slice(0, 4).map((item) => (
            <article key={item.id} className="news-card">
              <div>
                <span className="news-card-date">{item.date}</span>
                <h3 className="news-card-title">{item.headline}</h3>
                <p className="news-card-text">{item.summary}</p>
              </div>
              <Link className="news-card-link" to="/app">
                Inspect Specs »
              </Link>
            </article>
          ))}
        </div>
      </div>

      <FooterBar apps={apps} />
    </main>
  );
}
