import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SubpageHeader from '../components/SubpageHeader';
import FooterBar from '../components/FooterBar';

export default function ContactPage() {
  const [apps, setApps] = useState([]);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/apps')
      .then((r) => r.json())
      .then((d) => setApps(d.apps || []))
      .catch(() => {});
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const mailto = `mailto:meerazmaanali@gmail.com?subject=${encodeURIComponent(
      `[SesByte Dispatch] ${subject}`
    )}&body=${encodeURIComponent(`From: ${name}\n\n${message}`)}`;
    window.location.href = mailto;
  }

  return (
    <main className="poster-container subpage-layout">
      <SubpageHeader />

      <div className="contact-main full-width-layout">
        <div className="section-header-bar">
          <span className="lab" style={{ borderBottom: '2px solid var(--color-signal-red)', paddingBottom: '4px' }}>
            Dispatch Console
          </span>
          <span className="section-line" />
          <span className="mut">Developer Connect &amp; Build With Us</span>
          <Link to="/" className="arr" title="Return to Landing Page">
            <span>«</span>
            <span>Home</span>
          </Link>
        </div>

        <section>
          <span className="lab" style={{ fontSize: '11px', marginBottom: '10px', display: 'block' }}>
            [ DIRECT_CONNECT_CHANNELS ]
          </span>
          <div className="contact-grid">
            <a href="https://github.com/MeerAzmaanAli" target="_blank" rel="noopener noreferrer" className="contact-card">
              <div className="contact-card-top">
                <span className="contact-card-icon" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                  </svg>
                </span>
                <div>
                  <h2 className="contact-card-title">GitHub Profile</h2>
                  <span className="contact-card-meta">@MeerAzmaanAli</span>
                </div>
              </div>
              <p className="contact-card-body">
                Browse public source code, star repositories, review commits, and collaborate across SesByte projects.
              </p>
              <span className="contact-card-action">View GitHub Repositories »</span>
            </a>

            <a href="https://www.linkedin.com/in/meer-azmaan-ali-535957226/" target="_blank" rel="noopener noreferrer" className="contact-card">
              <div className="contact-card-top">
                <span className="contact-card-icon" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect x="2" y="9" width="4" height="12" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </span>
                <div>
                  <h2 className="contact-card-title">LinkedIn Network</h2>
                  <span className="contact-card-meta">Meer Azmaan Ali // Indore, India</span>
                </div>
              </div>
              <p className="contact-card-body">
                Connect for engineering inquiries, system architecture discussions, and software collaborations.
              </p>
              <span className="contact-card-action">Connect on LinkedIn »</span>
            </a>

            <a href="mailto:meerazmaanali@gmail.com" className="contact-card">
              <div className="contact-card-top">
                <span className="contact-card-icon" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <div>
                  <h2 className="contact-card-title">Direct Mailbox</h2>
                  <span className="contact-card-meta">meerazmaanali@gmail.com</span>
                </div>
              </div>
              <p className="contact-card-body">
                Primary channel for questions, bug reports, feature suggestions, or building with SesByte.
              </p>
              <span className="contact-card-action">Send Direct Email »</span>
            </a>
          </div>
        </section>

        <section className="dispatch-terminal">
          <span className="lab" style={{ color: 'var(--color-logo-yellow)' }}>
            [ DISPATCH_TERMINAL // QUICK_MESSAGE ]
          </span>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label htmlFor="disp-name">Your Name</label>
              <input id="disp-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Mercer" />
            </div>
            <div>
              <label htmlFor="disp-subj">Subject</label>
              <input id="disp-subj" type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Build With Us / Bug Report" />
            </div>
            <div>
              <label htmlFor="disp-msg">Message</label>
              <textarea id="disp-msg" rows="4" required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write your message..." />
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="submit" className="btn-retro">
                Send Dispatch »
              </button>
              <button
                type="button"
                className="btn-retro outline"
                onClick={() => navigator.clipboard.writeText('meerazmaanali@gmail.com')}
              >
                Copy Email Address
              </button>
            </div>
          </form>
        </section>
      </div>

      <FooterBar apps={apps} />
    </main>
  );
}
