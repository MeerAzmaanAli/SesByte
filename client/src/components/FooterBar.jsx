import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function FooterBar({ apps = [] }) {
  const navigate = useNavigate();

  function handleSelect(e) {
    const val = e.target.value;
    if (!val) return;
    e.target.value = '';
    if (val.startsWith('http') || val.startsWith('mailto:')) {
      window.open(val, '_blank', 'noopener,noreferrer');
    } else {
      navigate(val);
    }
  }

  return (
    <footer className="foot-bar" aria-label="Quick Navigation">
      <select className="sel" aria-label="Browse Applications" onChange={handleSelect} defaultValue="">
        <option value="">▼ Select Application ({apps.length})</option>
        {apps.map((app) => (
          <option key={app.id} value={`/app/${app.id}`}>
            {app.name} ({app.category})
          </option>
        ))}
      </select>

      <select className="sel" aria-label="Filter Applications by platform" onChange={handleSelect} defaultValue="">
        <option value="">▼ Filter By Platform</option>
        {apps.slice(0, 4).map((app) => (
          <option key={app.id} value={`/app/${app.id}`}>
            {(app.platforms || ['web']).join(' / ').toUpperCase()} — {app.name}
          </option>
        ))}
      </select>

      <select className="sel" aria-label="System Pages" onChange={handleSelect} defaultValue="">
        <option value="">▼ Explore Pages</option>
        <option value="/">Landing Page (Home)</option>
        <option value="/#apps">Apps Section</option>
        <option value="/app">App Detail &amp; README</option>
        <option value="/about">About SesByte &amp; Manifesto</option>
        <option value="/contact">Contact / Build with us</option>
      </select>

      <select className="sel" aria-label="External Repositories and Resources" onChange={handleSelect} defaultValue="">
        <option value="">▼ Source &amp; Links</option>
        <option value="https://github.com/MeerAzmaanAli">GitHub Profile (@MeerAzmaanAli)</option>
        <option value="https://www.linkedin.com/in/meer-azmaan-ali-535957226/">LinkedIn Profile</option>
        <option value="mailto:meerazmaanali@gmail.com">Developer Mailbox</option>
      </select>
    </footer>
  );
}
