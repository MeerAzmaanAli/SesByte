import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SubpageHeader from '../components/SubpageHeader';
import FooterBar from '../components/FooterBar';

export default function AboutPage() {
  const [profile, setProfile] = useState(null);
  const [apps, setApps] = useState([]);

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => r.json())
      .then(setProfile)
      .catch(() => {});
    fetch('/api/apps')
      .then((r) => r.json())
      .then((d) => setApps(d.apps || []))
      .catch(() => {});
  }, []);

  return (
    <main className="poster-container subpage-layout">
      <SubpageHeader />

      <div className="about-main full-width-layout">
        <div className="section-header-bar">
          <span className="lab" style={{ borderBottom: '2px solid var(--color-signal-red)', paddingBottom: '4px' }}>
            Platform Dossier
          </span>
          <span className="section-line" />
          <span className="mut">About SesByte &amp; Developer</span>
          <Link to="/" className="arr" title="Return to Landing Page">
            <span>«</span>
            <span>Home</span>
          </Link>
        </div>

        <section className="about-card" style={{ borderLeft: '5px solid var(--color-signal-red)', background: 'rgba(239, 235, 213, 0.85)' }}>
          <span className="lab" style={{ fontSize: '11px', marginBottom: '6px', display: 'block' }}>
            [ CORE_MANDATE // ARCHIVE 26 ]
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 3.2vw, 42px)', color: 'var(--color-signal-red)', margin: '0 0 10px 0', lineHeight: 1.05 }}>
            An open source library of applications developed by Meer Azmaan Ali.
          </h1>
          <p style={{ fontSize: '15px', lineHeight: 1.6, color: 'var(--color-body)', margin: '0 0 12px 0' }}>
            SesByte was founded on a simple premise: modern software has become needlessly heavy, intrusive, and burdened with background telemetry. SesByte connects people with focused, purpose-built tools — dynamically discovered from GitHub repositories via <code>sesbyte.config</code>, supporting both public open-source releases and private builds.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="tag">Open Source + Private Builds</span>
            <span className="tag">Zero-Bloat</span>
            <span className="tag">Config-Driven Discovery</span>
            <span className="tag">React + Express</span>
          </div>
        </section>

        <section className="dev-dossier-card">
          <div className="section-header-bar" style={{ marginBottom: 0 }}>
            <span className="lab" style={{ color: 'var(--color-logo-yellow)', borderColor: 'var(--color-logo-yellow)' }}>
              Developer Dossier
            </span>
            <span className="section-line" style={{ background: 'rgba(251, 222, 146, 0.3)' }} />
            <span className="mut" style={{ color: 'var(--color-sage)' }}>
              GitHub Live Synchronization
            </span>
          </div>

          <div className="dev-dossier-header">
            <img
              className="dev-avatar"
              src={profile?.avatarUrl || 'https://avatars.githubusercontent.com/u/80257303?v=4'}
              alt="Meer Azmaan Ali GitHub Avatar"
              width="88"
              height="88"
            />
            <div className="dev-info-titles">
              <span className="dev-handle">@{profile?.login || 'MeerAzmaanAli'} // CREATOR &amp; LEAD ENGINEER</span>
              <h2 className="dev-name">{profile?.name || 'Meer Azmaan Ali'}</h2>
              <span className="dev-location">{profile?.location || 'Indore, India'} · GitHub Member since March 2021</span>
            </div>
          </div>

          <p className="dev-bio-text">
            {profile?.bio ||
              'Independent software developer and computer science engineer specializing in lightweight Android development, web utilities, and performance optimization for low-spec hardware.'}
          </p>

          <div className="dev-stats-grid">
            <div className="dev-stat-box">
              <span className="dev-stat-val">{profile?.publicRepos ?? 28}</span>
              <span className="dev-stat-lbl">Public Repositories</span>
            </div>
            <div className="dev-stat-box">
              <span className="dev-stat-val">{apps.length || 4}</span>
              <span className="dev-stat-lbl">SesByte Listed Apps</span>
            </div>
            <div className="dev-stat-box">
              <span className="dev-stat-val">KOTLIN</span>
              <span className="dev-stat-lbl">Primary Mobile Language</span>
            </div>
            <div className="dev-stat-box">
              <span className="dev-stat-val">TS / JS</span>
              <span className="dev-stat-lbl">Web Systems &amp; Tools</span>
            </div>
          </div>
        </section>
      </div>

      <FooterBar apps={apps} />
    </main>
  );
}
