import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function SubpageHeader() {
  const { pathname } = useLocation();
  const isApps = pathname.startsWith('/app');
  const isAbout = pathname === '/about';
  const isContact = pathname === '/contact';

  return (
    <header className="subpage-header">
      <div className="top-nav-panel subpage-nav-panel">
        {/* Brand Lockup: poster artwork + wordmark */}
        <Link to="/" className="subpage-brand" aria-label="SesByte Home">
          <div className="subpage-brand-poster">
            <svg className="subpage-poster-svg" viewBox="0 0 560 565" role="img" aria-label="SesByte logo artwork">
              <defs>
                <linearGradient id="mr-sub" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#6B0F14" />
                  <stop offset="1" stopColor="#C0301F" />
                </linearGradient>
              </defs>
              <polygon points="0,90 430,30 480,490 0,530" fill="#C9C892" />
              <polygon points="150,0 560,0 560,330 330,290" fill="#F9DC8F" fillOpacity=".5" />
              <path d="M310 385C390 415 460 470 560 510V565H290C340 510 330 450 310 385Z" fill="#B8281F" />
              <path d="M360 450C410 480 470 510 560 535V565H400C420 535 390 490 360 450Z" fill="url(#mr-sub)" />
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
              </g>
              <path d="M0 40H300L330 16H560" stroke="#B8281F" strokeWidth="1.5" fill="none" />
              <circle cx="300" cy="40" r="3.5" fill="#B8281F" />
              <path d="M0 545H250L280 558H560" stroke="#6E6C3A" strokeWidth="1.5" fill="none" />
            </svg>
          </div>
          <div className="subpage-brand-text">
            <span className="d wordmark subpage-wordmark">
              <span className="ses">SES</span>
              <span className="byte-wrap">
                <span className="author-micro">@MeerAzmaanAli</span>
                <span className="byte">BYTE</span>
              </span>
            </span>
            <span className="subpage-tagline">Connecting people with small apps</span>
          </div>
        </Link>

        {/* Navigation — renders as vertical column on desktop, 2×2 grid on mobile */}
        <nav className="nav-links-col" aria-label="Main Navigation">
          <span
            className="lab"
            style={{
              borderBottom: '2px solid var(--color-signal-red)',
              alignSelf: 'flex-start',
              paddingBottom: '6px',
              marginBottom: '12px',
            }}
          >
            Nav
          </span>
          <Link className={`nv ${isApps ? 'active' : ''}`} to="/#apps">
            <i />.01 Apps
          </Link>
          <Link className={`nv ${isAbout ? 'active' : ''}`} to="/about">
            <i />.02 About SesByte
          </Link>
          <a className="nv" href="https://github.com/MeerAzmaanAli" target="_blank" rel="noopener noreferrer">
            <i />.03 Source
          </a>
          <Link className={`nv ${isContact ? 'active' : ''}`} to="/contact">
            <i />.04 Contact / Build with Us
          </Link>
        </nav>

        {/* Issue Badge — desktop shows full SVG, mobile shows inline text pill via CSS ::before */}
        <div className="badge-col subpage-badge" role="img" aria-label="SesByte Issue V.01">
          <svg viewBox="0 0 260 150" width="180" aria-hidden="true">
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

      {/* Stepped red divider */}
      <svg viewBox="0 0 640 24" width="100%" height="24" preserveAspectRatio="none" aria-hidden="true" className="red-divider-stepped">
        <path d="M0 14H500L536 3H640" stroke="#B8281F" strokeWidth="5" fill="none" vectorEffect="non-scaling-stroke" />
        <path d="M0 22H470L500 14" stroke="#B8281F" strokeWidth="1" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
    </header>
  );
}
