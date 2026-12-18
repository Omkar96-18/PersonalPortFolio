import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Code2, Menu, X, Sun, Moon, Search, ArrowUpRight } from 'lucide-react';

const HOME_LINKS = [
  { id: 'about', label: 'About', num: '01' },
  { id: 'skills', label: 'Skills', num: '02' },
  { id: 'projects', label: 'Projects', num: '03' },
  { id: 'experience', label: 'History', num: '04' },
  { id: 'contact', label: 'Contact', num: '05' }
];

export const Navbar = ({ theme, onToggleTheme }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  const linksContainerRef = useRef(null);
  const pillRef = useRef(null);

  const isHome =
    location.pathname === '/' ||
    location.pathname === '/PersonalPortFolio' ||
    location.pathname === '/PersonalPortfolio';

  const isBlogActive = location.pathname.startsWith('/blogs');
  const activeKey = isHome ? activeSection : (isBlogActive ? 'blogs' : '');

  const shortcutLabel = useMemo(() => {
    if (typeof navigator === 'undefined') return '⌘K';
    return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '')
      ? '⌘K'
      : 'Ctrl K';
  }, []);

  // Ensure matching fonts are available even on non-Home routes (e.g. /blogs)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.querySelector('link[data-op-fonts]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap';
    link.setAttribute('data-op-fonts', 'true');
    document.head.appendChild(link);
  }, []);

  // Scroll state & active section tracking (uses viewport rects for reliability inside isolated sections)
  useEffect(() => {
    let ticking = false;

    const updateScrollState = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      setIsScrolled(y > 24);

      if (!isHome) {
        setActiveSection('');
        ticking = false;
        return;
      }

      const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 8;
      if (nearBottom && document.getElementById('contact')) {
        setActiveSection('contact');
        ticking = false;
        return;
      }

      const anchorLine = y + 150;
      let current = '';
      for (const item of HOME_LINKS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const elTop = el.getBoundingClientRect().top + y;
        if (elTop <= anchorLine) current = item.id;
      }
      setActiveSection(current);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollState);
        ticking = true;
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isHome]);

  // Glide the active indicator pill smoothly between nav links
  const updatePill = useCallback(() => {
    const container = linksContainerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;

    if (!activeKey) {
      pill.style.opacity = '0';
      return;
    }

    const activeEl = container.querySelector(`[data-nav-key="${activeKey}"]`);
    if (!activeEl) {
      pill.style.opacity = '0';
      return;
    }

    const cRect = container.getBoundingClientRect();
    const tRect = activeEl.getBoundingClientRect();
    if (!tRect.width) {
      pill.style.opacity = '0';
      return;
    }

    pill.style.width = `${tRect.width.toFixed(1)}px`;
    pill.style.transform = `translate3d(${(tRect.left - cRect.left).toFixed(1)}px, 0, 0)`;
    pill.style.opacity = '1';
  }, [activeKey]);

  useEffect(() => {
    let alive = true;
    const rafId = window.requestAnimationFrame(updatePill);

    const onResize = () => updatePill();
    window.addEventListener('resize', onResize, { passive: true });

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (alive) updatePill();
      });
    }

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [updatePill]);

  // Close mobile drawer on Escape, route change, or switch to desktop width
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 860) setIsOpen(false);
    };
    if (isOpen) document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [isOpen]);

  const handleLogoClick = (e) => {
    setIsOpen(false);
    if (isHome) {
      e.preventDefault();
      if (window.lenis) window.lenis.scrollTo(0, { duration: 1.0 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    setIsOpen(false);
    const targetId = sectionId.replace('#', '');

    if (!isHome) {
      navigate('/' + sectionId);
      return;
    }

    const el = document.getElementById(targetId);
    if (el) {
      if (window.lenis) {
        window.lenis.scrollTo(el, { offset: -74, duration: 1.05 });
      } else {
        const y = el.getBoundingClientRect().top + window.pageYOffset - 74;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  };

  const openCommandPalette = () => {
    setIsOpen(false);
    window.dispatchEvent(new CustomEvent('open-command-palette'));
  };

  const isSectionActive = (id) => isHome && activeSection === id;

  return (
    <header className="op-nav-outer">
      <nav
        className={`op-nav-capsule ${isScrolled ? 'is-scrolled' : ''}`}
        aria-label="Primary navigation"
      >
        <Link to="/" className="op-nav-brand" onClick={handleLogoClick} aria-label="devil37 Home">
          <span className="op-nav-brand-badge" aria-hidden="true">
            <Code2 size={15} />
          </span>
          <span className="op-nav-brand-text">
            devil<span className="op-nav-brand-accent">37</span>
            <span className="op-nav-brand-dot">.</span>
          </span>
        </Link>

        <div className="op-nav-links" ref={linksContainerRef}>
          <span className="op-nav-pill" ref={pillRef} aria-hidden="true" />
          {HOME_LINKS.map((item) => {
            const active = isSectionActive(item.id);
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-nav-key={item.id}
                aria-current={active ? 'location' : undefined}
                onClick={(e) => handleNavClick(e, `#${item.id}`)}
                className={`op-nav-link ${active ? 'is-active' : ''}`}
              >
                {item.label}
              </a>
            );
          })}
          <Link
            to="/blogs"
            data-nav-key="blogs"
            aria-current={isBlogActive ? 'page' : undefined}
            className={`op-nav-link ${isBlogActive ? 'is-active' : ''}`}
          >
            Blog
          </Link>
        </div>

        <div className="op-nav-actions">
          <button
            type="button"
            className="op-nav-cmd-btn"
            onClick={openCommandPalette}
            aria-label={`Open quick command palette (${shortcutLabel})`}
            title={`Quick Search (${shortcutLabel})`}
          >
            <Search size={13} className="op-nav-cmd-icon" />
            <span className="op-nav-cmd-label">Search</span>
            <kbd className="op-nav-kbd">{shortcutLabel}</kbd>
          </button>

          <button
            type="button"
            className="op-nav-icon-btn op-nav-theme-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button
            type="button"
            className="op-nav-icon-btn op-nav-menu-btn"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            aria-controls="op-mobile-drawer"
          >
            {isOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {isOpen && (
        <>
          <div
            className="op-nav-backdrop"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div
            id="op-mobile-drawer"
            className="op-nav-drawer"
            role="dialog"
            aria-label="Mobile navigation menu"
          >
            <div className="op-nav-drawer-list">
              {HOME_LINKS.map((item) => {
                const active = isSectionActive(item.id);
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={active ? 'location' : undefined}
                    onClick={(e) => handleNavClick(e, `#${item.id}`)}
                    className={`op-nav-drawer-link ${active ? 'is-active' : ''}`}
                  >
                    <span className="op-nav-drawer-left">
                      <span className="op-nav-drawer-num">{item.num}</span>
                      <span>{item.label}</span>
                    </span>
                    <ArrowUpRight size={15} className="op-nav-drawer-arrow" />
                  </a>
                );
              })}

              <Link
                to="/blogs"
                aria-current={isBlogActive ? 'page' : undefined}
                onClick={() => setIsOpen(false)}
                className={`op-nav-drawer-link ${isBlogActive ? 'is-active' : ''}`}
              >
                <span className="op-nav-drawer-left">
                  <span className="op-nav-drawer-num">06</span>
                  <span>Blog Articles</span>
                </span>
                <ArrowUpRight size={15} className="op-nav-drawer-arrow" />
              </Link>
            </div>

            <button
              type="button"
              onClick={openCommandPalette}
              className="op-nav-drawer-cmd"
            >
              <span className="op-nav-drawer-cmd-left">
                <Search size={14} />
                <span>Quick Search</span>
              </span>
              <kbd className="op-nav-kbd">{shortcutLabel}</kbd>
            </button>
          </div>
        </>
      )}

      <style>{OP_NAV_STYLES}</style>
    </header>
  );
};

const OP_NAV_STYLES = `
  .op-nav-outer {
    --opn-bg: rgba(14, 12, 13, 0.72);
    --opn-bg-scrolled: rgba(9, 9, 10, 0.88);
    --opn-drawer-bg: rgba(13, 11, 12, 0.94);
    --opn-border: rgba(255, 255, 255, 0.11);
    --opn-border-soft: rgba(255, 255, 255, 0.06);
    --opn-red: #ef3434;
    --opn-red-soft: #f06b6b;
    --opn-text: #f5f2f2;
    --opn-text-2: #a9a0a0;
    --opn-text-3: #786f6f;
    --opn-chip-bg: rgba(255, 255, 255, 0.045);
    --opn-kbd-bg: rgba(255, 255, 255, 0.08);
    --opn-shadow: 0 20px 44px -14px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    --opn-shadow-scrolled: 0 22px 50px -12px rgba(0, 0, 0, 0.92), 0 0 24px rgba(239, 52, 52, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.14);
    --opn-font-sans: 'DM Sans', system-ui, -apple-system, sans-serif;
    --opn-font-display: 'Space Grotesk', 'DM Sans', system-ui, sans-serif;
    --opn-font-mono: 'DM Mono', ui-monospace, SFMono-Regular, monospace;

    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 10000;
    padding: 14px 16px;
    pointer-events: none;
    display: flex;
    justify-content: center;
    font-family: var(--opn-font-sans);
  }

  body.light-theme .op-nav-outer {
    --opn-bg: rgba(255, 255, 255, 0.78);
    --opn-bg-scrolled: rgba(255, 255, 255, 0.92);
    --opn-drawer-bg: rgba(255, 255, 255, 0.97);
    --opn-border: rgba(15, 23, 42, 0.10);
    --opn-border-soft: rgba(15, 23, 42, 0.06);
    --opn-red: #dc2626;
    --opn-red-soft: #b91c1c;
    --opn-text: #0f172a;
    --opn-text-2: #475569;
    --opn-text-3: #64748b;
    --opn-chip-bg: rgba(15, 23, 42, 0.04);
    --opn-kbd-bg: rgba(15, 23, 42, 0.07);
    --opn-shadow: 0 14px 36px -14px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95);
    --opn-shadow-scrolled: 0 18px 40px -14px rgba(15, 23, 42, 0.16), 0 0 22px rgba(220, 38, 38, 0.10), inset 0 1px 0 rgba(255, 255, 255, 1);
  }

  .op-nav-outer *, .op-nav-outer *::before, .op-nav-outer *::after {
    box-sizing: border-box;
  }

  .op-nav-capsule {
    pointer-events: auto;
    position: relative;
    width: 100%;
    max-width: 980px;
    height: 54px;
    padding: 0 10px 0 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    border-radius: 999px;
    background: var(--opn-bg);
    border: 1px solid var(--opn-border);
    backdrop-filter: blur(22px) saturate(180%);
    -webkit-backdrop-filter: blur(22px) saturate(180%);
    box-shadow: var(--opn-shadow);
    transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease, transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .op-nav-capsule::before {
    content: '';
    position: absolute;
    top: -1px;
    left: 16%;
    right: 16%;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(239, 52, 52, 0.72), transparent);
    pointer-events: none;
    opacity: 0.75;
    transition: opacity 0.3s ease;
  }

  .op-nav-capsule.is-scrolled {
    background: var(--opn-bg-scrolled);
    border-color: rgba(239, 52, 52, 0.34);
    box-shadow: var(--opn-shadow-scrolled);
    transform: translateY(-2px);
  }

  .op-nav-capsule.is-scrolled::before {
    opacity: 1;
  }

  /* Brand */
  .op-nav-brand {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    text-decoration: none;
    color: var(--opn-text);
    padding: 4px 10px 4px 4px;
    border-radius: 999px;
    flex-shrink: 0;
    transition: opacity 0.2s ease;
  }
  .op-nav-brand:hover { opacity: 0.92; }

  .op-nav-brand-badge {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: var(--opn-red);
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 16px rgba(239, 52, 52, 0.35);
    transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .op-nav-brand:hover .op-nav-brand-badge {
    transform: scale(1.06);
  }

  .op-nav-brand-text {
    font-family: var(--opn-font-display);
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.04em;
    color: var(--opn-text);
    line-height: 1;
  }
  .op-nav-brand-accent { color: var(--opn-red); }
  .op-nav-brand-dot { color: var(--opn-text-3); }

  /* Center Navigation + Gliding Active Pill */
  .op-nav-links {
    position: relative;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
  }

  .op-nav-pill {
    position: absolute;
    top: 3px;
    bottom: 3px;
    left: 0;
    width: 0;
    border-radius: 999px;
    background: rgba(239, 52, 52, 0.13);
    border: 1px solid rgba(239, 52, 52, 0.32);
    opacity: 0;
    pointer-events: none;
    transition:
      transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
      width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.2s ease;
  }
  .op-nav-pill::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 24%;
    right: 24%;
    height: 2px;
    border-radius: 99px;
    background: var(--opn-red);
    box-shadow: 0 0 8px rgba(239, 52, 52, 0.8);
  }

  .op-nav-link {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 8px 13px;
    border-radius: 999px;
    font: 500 10.5px var(--opn-font-mono);
    letter-spacing: 0.11em;
    text-transform: uppercase;
    text-decoration: none;
    color: var(--opn-text-2);
    white-space: nowrap;
    transition: color 0.22s ease;
  }
  .op-nav-link:hover,
  .op-nav-link.is-active {
    color: var(--opn-text);
  }

  /* Actions */
  .op-nav-actions {
    display: flex;
    align-items: center;
    gap: 7px;
    flex-shrink: 0;
  }

  .op-nav-cmd-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: 34px;
    padding: 0 11px 0 12px;
    border-radius: 999px;
    border: 1px solid var(--opn-border);
    background: var(--opn-chip-bg);
    color: var(--opn-text-2);
    font: 500 11px var(--opn-font-mono);
    cursor: pointer;
    transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease;
  }
  .op-nav-cmd-btn:hover {
    border-color: rgba(239, 52, 52, 0.5);
    color: var(--opn-text);
    background: rgba(239, 52, 52, 0.10);
  }
  .op-nav-cmd-icon { color: var(--opn-red-soft); flex-shrink: 0; }

  .op-nav-kbd {
    display: inline-flex;
    align-items: center;
    font: 500 10px var(--opn-font-mono);
    line-height: 1;
    padding: 3px 6px;
    border-radius: 999px;
    background: var(--opn-kbd-bg);
    border: 1px solid var(--opn-border);
    color: var(--opn-text);
    white-space: nowrap;
  }

  .op-nav-icon-btn {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid var(--opn-border);
    background: var(--opn-chip-bg);
    color: var(--opn-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease, transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .op-nav-theme-btn:hover {
    color: var(--opn-red);
    border-color: rgba(239, 52, 52, 0.5);
    background: rgba(239, 52, 52, 0.10);
    transform: rotate(24deg) scale(1.06);
  }
  .op-nav-menu-btn {
    display: none;
  }
  .op-nav-menu-btn:hover {
    border-color: rgba(239, 52, 52, 0.5);
    background: rgba(239, 52, 52, 0.10);
  }

  /* Focus rings */
  .op-nav-outer :is(a, button):focus-visible {
    outline: 2px solid #ff6b6b;
    outline-offset: 2px;
  }

  /* Mobile Backdrop & Drawer */
  .op-nav-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9998;
    background: rgba(0, 0, 0, 0.58);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    pointer-events: auto;
    animation: opNavFade 0.22s ease;
  }

  .op-nav-drawer {
    position: fixed;
    top: 78px;
    left: 16px;
    right: 16px;
    max-width: 520px;
    max-height: calc(100dvh - 96px);
    overflow-y: auto;
    margin: 0 auto;
    padding: 12px;
    z-index: 9999;
    pointer-events: auto;
    border-radius: 20px;
    background: var(--opn-drawer-bg);
    border: 1px solid rgba(239, 52, 52, 0.30);
    backdrop-filter: blur(26px) saturate(190%);
    -webkit-backdrop-filter: blur(26px) saturate(190%);
    box-shadow: 0 26px 56px -14px rgba(0, 0, 0, 0.9);
    display: flex;
    flex-direction: column;
    gap: 10px;
    animation: opNavDrop 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  }
  body.light-theme .op-nav-drawer {
    box-shadow: 0 24px 48px -14px rgba(15, 23, 42, 0.18);
  }

  .op-nav-drawer-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .op-nav-drawer-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    border-radius: 12px;
    text-decoration: none;
    font-family: var(--opn-font-display);
    font-size: 16px;
    font-weight: 600;
    color: var(--opn-text-2);
    border: 1px solid transparent;
    transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
  }
  .op-nav-drawer-link:hover,
  .op-nav-drawer-link.is-active {
    color: var(--opn-text);
    background: rgba(239, 52, 52, 0.10);
    border-color: rgba(239, 52, 52, 0.28);
  }
  .op-nav-drawer-left {
    display: inline-flex;
    align-items: center;
    gap: 12px;
  }
  .op-nav-drawer-num {
    font: 500 10.5px var(--opn-font-mono);
    letter-spacing: 0.12em;
    color: var(--opn-red-soft);
  }
  .op-nav-drawer-arrow {
    color: var(--opn-text-3);
    transition: transform 0.2s ease, color 0.2s ease;
  }
  .op-nav-drawer-link:hover .op-nav-drawer-arrow,
  .op-nav-drawer-link.is-active .op-nav-drawer-arrow {
    color: var(--opn-red);
    transform: translate(2px, -2px);
  }

  .op-nav-drawer-cmd {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid rgba(239, 52, 52, 0.34);
    background: rgba(239, 52, 52, 0.10);
    color: var(--opn-text);
    font: 500 12px var(--opn-font-mono);
    cursor: pointer;
    transition: background 0.2s ease;
  }
  .op-nav-drawer-cmd:hover {
    background: rgba(239, 52, 52, 0.18);
  }
  .op-nav-drawer-cmd-left {
    display: inline-flex;
    align-items: center;
    gap: 9px;
  }

  @keyframes opNavFade {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes opNavDrop {
    from { opacity: 0; transform: translateY(-10px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  /* Responsive */
  @media (max-width: 960px) {
    .op-nav-link { padding: 8px 10px; font-size: 10px; letter-spacing: 0.08em; }
    .op-nav-cmd-label { display: none; }
    .op-nav-cmd-btn { padding: 0 9px 0 10px; }
  }

  @media (max-width: 860px) {
    .op-nav-links { display: none; }
    .op-nav-menu-btn { display: inline-flex; }
    .op-nav-capsule { max-width: 100%; padding: 0 9px 0 9px; }
  }

  @media (max-width: 420px) {
    .op-nav-outer { padding: 10px 12px; }
    .op-nav-capsule { height: 50px; }
    .op-nav-kbd { display: none; }
    .op-nav-cmd-btn { width: 34px; padding: 0; justify-content: center; }
    .op-nav-drawer { top: 70px; left: 12px; right: 12px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .op-nav-capsule,
    .op-nav-pill,
    .op-nav-theme-btn,
    .op-nav-drawer,
    .op-nav-backdrop {
      transition: none !important;
      animation: none !important;
    }
  }
`;

export default Navbar;