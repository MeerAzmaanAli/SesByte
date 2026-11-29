import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { marked } from 'marked';
import SubpageHeader from '../components/SubpageHeader';
import FooterBar from '../components/FooterBar';
import GlyphIcon, { toneClass } from '../components/GlyphIcon';

export default function AppDetailPage() {
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const requestedId = (paramId || searchParams.get('id') || '').toLowerCase().trim();

  const [apps, setApps] = useState([]);
  const [activeApp, setActiveApp] = useState(null);
  const [readmeHtml, setReadmeHtml] = useState('');
  const [readmeStatus, setReadmeStatus] = useState('SYNCING');
  const [streamSource, setStreamSource] = useState('[ EXPRESS_PROXY // CONNECTING... ]');
  const [expanded, setExpanded] = useState(false);
  const [showExpandBar, setShowExpandBar] = useState(false);
  const [copied, setCopied] = useState(false);

  const readmeBodyRef = useRef(null);
  const readmeBoxRef = useRef(null);

  useEffect(() => {
    fetch('/api/apps')
      .then((r) => r.json())
      .then((data) => {
        setApps(data.apps || []);
      })
      .catch((err) => console.error('Failed loading apps:', err));
  }, []);

  useEffect(() => {
    if (apps.length === 0) return;
    const targetId = requestedId || apps[0].id;
    setExpanded(false);
    setReadmeStatus('SYNCING');
    setStreamSource(`[ API_STREAM // ${targetId.toUpperCase()} ]`);

    fetch(`/api/apps/${encodeURIComponent(targetId)}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setActiveApp(data.app);
        const html = marked.parse(data.readme || '');
        setReadmeHtml(html);
        const repoSlug = data.app.links?.source
          ? data.app.links.source.replace(/^https?:\/\/github\.com\//, '')
          : (data.app.repoFullName || data.app.id);
        setReadmeStatus(data.app.isPrivate ? 'PRIVATE SYNCED' : 'LIVE GITHUB SYNC');
        setStreamSource(
          data.app.isPrivate
            ? `[ GITHUB_PRIVATE_STREAM // ${data.app.name.toUpperCase()} ]`
            : `[ SOURCE: ${repoSlug} (raw.githubusercontent.com) // REPO: ${repoSlug} ]`
        );
      })
      .catch(() => {
        setReadmeStatus('ERROR');
        setReadmeHtml('<p>Unable to retrieve application details.</p>');
      });
  }, [requestedId, apps]);

  useEffect(() => {
    if (!readmeBodyRef.current) return;
    requestAnimationFrame(() => {
      if (readmeBodyRef.current && readmeBodyRef.current.scrollHeight > 500) {
        setShowExpandBar(true);
      } else {
        setShowExpandBar(false);
      }
    });
  }, [readmeHtml]);

  function handleToggleExpand() {
    if (expanded && readmeBoxRef.current) {
      readmeBoxRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setExpanded((prev) => !prev);
  }

  return (
    <main className="poster-container subpage-layout" style={{ minWidth: 0, maxWidth: '100%', overflowX: 'hidden' }}>
      <SubpageHeader />

      <div className="app-detail-main full-width-layout" style={{ minWidth: 0, maxWidth: '100%' }}>
        <div className="section-header-bar">
          <span className="lab" style={{ borderBottom: '2px solid var(--color-signal-red)', paddingBottom: '4px' }}>
            Application Console
          </span>
          <span className="section-line" />
          <span className="mut">Live GitHub README Stream</span>
          <Link to="/" className="arr" title="Return to Landing Page">
            <span>«</span>
            <span>Home</span>
          </Link>
        </div>

        {/* App Hero Banner */}
        <section className="app-hero-panel" style={{ minWidth: 0, maxWidth: '100%' }}>
          {!activeApp ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-logo-yellow)' }}>
              Loading application specifications...
            </div>
          ) : (
            <div className="app-hero-content">
              <div className="app-hero-top">
                <div className="app-hero-identity">
                  <span className={`ai ${toneClass(activeApp.icon?.tone)}`} style={{ width: '54px', height: '54px', flexShrink: 0 }}>
                    <GlyphIcon glyph={activeApp.icon?.glyph} size={28} />
                  </span>
                  <div className="app-hero-titles">
                    <div className="app-hero-meta-badge">
                      <span className="app-hero-num">
                        .{String(activeApp.order || 1).padStart(2, '0')} // {(activeApp.category || 'Utilities').toUpperCase()}
                      </span>
                      <span className={`app-card-status ${activeApp.status === 'beta' ? 'status-beta' : 'status-stable'}`}>
                        {(activeApp.status || 'stable').toUpperCase()}
                      </span>
                      {activeApp.isPrivate && (
                        <span className="tag" style={{ borderColor: 'var(--color-signal-red)', color: '#FF7B72', background: 'rgba(184, 40, 31, 0.25)' }}>
                          🔒 PRIVATE REPO
                        </span>
                      )}
                    </div>
                    <h1 className="app-hero-title">
                      {activeApp.name}
                    </h1>
                    <span className="app-hero-platforms">
                      {(Array.isArray(activeApp.platforms)
                        ? activeApp.platforms
                        : (activeApp.platforms || '').split(' ')
                      )
                        .filter(Boolean)
                        .join(' · ')
                        .toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              <p className="app-hero-desc">
                {activeApp.summary || activeApp.description}
              </p>

              <div className="app-hero-tags">
                {(Array.isArray(activeApp.tags)
                  ? activeApp.tags
                  : (activeApp.tags || '').split(' ')
                )
                  .filter(Boolean)
                  .map((t) => (
                    <span key={t} className="tag">
                      {t.replace(/^#/, '').toUpperCase()}
                    </span>
                  ))}
              </div>

              <div className="app-hero-actions">
                {activeApp.links?.download ? (
                  <a href={activeApp.links.download} target="_blank" rel="noopener noreferrer" className="btn-retro">
                    Download Releases »
                  </a>
                ) : activeApp.links?.launch ? (
                  <a href={activeApp.links.launch} target="_blank" rel="noopener noreferrer" className="btn-retro">
                    Launch Web App »
                  </a>
                ) : null}

                {activeApp.showSource !== false && activeApp.links?.source && (
                  <a href={activeApp.links.source} target="_blank" rel="noopener noreferrer" className="btn-retro outline">
                    GitHub Repository »
                  </a>
                )}

                {activeApp.showSource !== false && activeApp.links?.source && (
                  <button
                    type="button"
                    className="btn-retro outline"
                    onClick={() => {
                      navigator.clipboard.writeText(`${activeApp.links.source}.git`);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                  >
                    {copied ? '✓ Copied!' : 'Copy Git Clone'}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Live GitHub README Console */}
        <div className="readme-box" id="readme-box" ref={readmeBoxRef} style={{ minWidth: 0, maxWidth: '100%', overflow: 'hidden' }}>
          <div className="readme-header">
            <div className="readme-stream-label">
              <span className="readme-prompt-glyph">&gt;&gt;</span>
              <span className="readme-stream-text">{streamSource}</span>
            </div>
            <span className={`readme-status ${readmeStatus === 'SYNCING' ? 'loading' : 'ready'}`}>● {readmeStatus}</span>
          </div>

          <article
            ref={readmeBodyRef}
            className={`readme-body ${!expanded && showExpandBar ? 'collapsed' : 'expanded'}`}
            style={{ minWidth: 0, maxWidth: '100%' }}
            dangerouslySetInnerHTML={{ __html: readmeHtml }}
          />

          {showExpandBar && (
            <div className="readme-expand-bar">
              <button type="button" className="readme-toggle-btn" onClick={handleToggleExpand}>
                {expanded ? '▲ COLLAPSE / VIEW SUMMARY' : '▼ READ MORE / EXPAND FULL README'}
              </button>
            </div>
          )}
        </div>

        {/* Bottom Horizontal App Switcher */}
        <div className="app-switcher-container" style={{ marginTop: '10px' }}>
          <div className="section-header-bar" style={{ marginBottom: '10px' }}>
            <span className="lab" style={{ borderBottom: '2px solid var(--color-signal-red)', paddingBottom: '4px' }}>
              Select Application
            </span>
            <span className="section-line" />
            <span className="mut">System Applications Roster</span>
          </div>
          <div className="app-switcher-list horizontal-bar">
            {apps.map((app, idx) => {
              const isActive = activeApp?.id === app.id;
              const numStr = '.' + String(idx + 1).padStart(2, '0');
              return (
                <Link key={app.id} to={`/app/${app.id}`} className={`app-tab-item ${isActive ? 'active' : ''}`}>
                  <span className="tab-idx">{numStr}</span>
                  <div className="tab-info">
                    <span className="tab-name">
                      {app.name} {app.isPrivate ? '🔒' : ''}
                    </span>
                    <span className="tab-meta">
                      {app.category.toUpperCase()} · {(app.platforms || []).join(', ').toUpperCase()}
                    </span>
                  </div>
                  <span className="tab-indicator">{isActive ? '◀ ACTIVE' : '›'}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <FooterBar apps={apps} />
    </main>
  );
}
