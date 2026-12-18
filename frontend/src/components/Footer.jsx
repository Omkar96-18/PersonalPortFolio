import React from 'react';
import { Sparkles } from 'lucide-react';
import { PROFILE, SOCIAL_LINKS } from '../data/portfolioData';
import { SocialBrandIcon } from './BrandIcons';

export const Footer = ({ onReplayIntro }) => {
  const brandFull = PROFILE.footer_brand || 'devil37';
  const brandLetters = brandFull.replace(/\d+$/, '');
  const brandNumbers = brandFull.match(/\d+$/)?.[0] || '';

  const currentYear = new Date().getFullYear();
  const rawFooterText = PROFILE.footer_text || 'Built with Precision & Performance.';
  const formattedFooterText = rawFooterText.replace(/\{year\}/gi, currentYear);

  const displayLinks = SOCIAL_LINKS.filter((l) => l.is_active !== false);

  return (
    <footer className="footer-wrapper">
      <div className="footer-top-border" />
      <div className="container footer-container">
        <div className="footer-left">
          <span className="footer-brand">
            {brandLetters}
            {brandNumbers && <span className="footer-brand-accent">{brandNumbers}</span>}
          </span>
          <p>© {currentYear} — {formattedFooterText}</p>
        </div>
        <div className="footer-right">
          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              className="footer-helios-btn"
              title="Launch Helios Solar System Intro"
            >
              <Sparkles size={12} />
              <span>Helios Intro</span>
            </button>
          )}
          {displayLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target={link.url.startsWith('mailto:') ? undefined : '_blank'}
              rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
              className="footer-social-link"
              title={link.label || link.platform}
              aria-label={link.label || link.platform}
            >
              <SocialBrandIcon platform={link.platform} icon={link.icon} size={15} />
            </a>
          ))}
        </div>
      </div>

      <style>{`
        .footer-wrapper {
          background-color: var(--bg-secondary);
          padding: 20px 0;
          margin-top: auto;
          position: relative;
        }
        .footer-top-border {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent 0%, var(--accent-red) 50%, transparent 100%);
          opacity: 0.3;
        }
        .footer-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.78rem;
          color: var(--text-muted);
        }
        .footer-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .footer-brand {
          font-family: var(--font-sans);
          font-weight: 800;
          font-size: 0.95rem;
          color: var(--text-primary);
        }
        .footer-brand-accent {
          color: var(--accent-red);
        }
        .footer-left p { margin: 0; }
        .footer-right {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .footer-helios-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 999px;
          border: 1px solid var(--border-color);
          background: transparent;
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.68rem;
          cursor: pointer;
          transition: var(--transition-smooth);
        }
        .footer-helios-btn:hover {
          color: var(--accent-red);
          border-color: var(--accent-red);
        }
        .footer-social-link {
          color: var(--text-muted);
          transition: var(--transition-smooth);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .footer-social-link:hover {
          color: var(--accent-red);
          transform: translateY(-2px);
          filter: drop-shadow(0 0 6px var(--accent-red));
        }
        @media (max-width: 600px) {
          .footer-container { flex-direction: column; gap: 12px; text-align: center; }
          .footer-left { flex-direction: column; gap: 4px; }
          .footer-right { justify-content: center; gap: 14px; }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
