import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search, Compass, Layers, FolderGit2, BookOpenText,
  Download, Mail, Sun, Moon, Sparkles, CornerDownLeft, X
} from 'lucide-react';
import { PROFILE, PROJECTS, SKILLS, BLOGS } from '../data/portfolioData';

export const CommandPalette = ({ onReplayIntro, theme, onToggleTheme }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    const onOpenEvent = () => setIsOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onOpenEvent);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.lenis?.stop();
      document.body.style.overflow = 'hidden';
      const t = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(t);
    }
    window.lenis?.start();
    document.body.style.overflow = '';
    return undefined;
  }, [isOpen]);

  const scrollToSection = (sectionId) => {
    const isHome =
      location.pathname === '/' ||
      location.pathname === '/PersonalPortFolio' ||
      location.pathname === '/PersonalPortfolio';
    if (!isHome) {
      navigate('/#' + sectionId);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      if (window.lenis) {
        window.lenis.scrollTo(el, { offset: -70, duration: 1.0 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const allItems = useMemo(() => {
    const navItems = [
      { id: 'nav-about', group: 'Navigate', label: 'About & Biography', hint: '#about', icon: <Compass size={15} />, action: () => scrollToSection('about') },
      { id: 'nav-skills', group: 'Navigate', label: 'Technical Toolkit & Skills', hint: '#skills', icon: <Layers size={15} />, action: () => scrollToSection('skills') },
      { id: 'nav-projects', group: 'Navigate', label: 'Selected Projects', hint: '#projects', icon: <FolderGit2 size={15} />, action: () => scrollToSection('projects') },
      { id: 'nav-experience', group: 'Navigate', label: 'Career & Work History', hint: '#experience', icon: <Compass size={15} />, action: () => scrollToSection('experience') },
      { id: 'nav-blogs', group: 'Navigate', label: 'All Technical Articles', hint: '/blogs', icon: <BookOpenText size={15} />, action: () => navigate('/blogs') },
      { id: 'nav-contact', group: 'Navigate', label: 'Contact & Direct Channels', hint: '#contact', icon: <Mail size={15} />, action: () => scrollToSection('contact') },
    ];

    const actionItems = [
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Theme',
        icon: theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />,
        action: () => onToggleTheme?.(),
      },
      {
        id: 'act-resume',
        group: 'Quick Actions',
        label: 'Download Resume PDF',
        hint: 'PDF',
        icon: <Download size={15} />,
        action: () => {
          const link = document.createElement('a');
          link.href = PROFILE.resume_url;
          link.download = 'Omkar_Pardeshi_Resume.pdf';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        },
      },
      {
        id: 'act-email',
        group: 'Quick Actions',
        label: `Copy Email (${PROFILE.email})`,
        hint: 'Clipboard',
        icon: <Mail size={15} />,
        keepOpenBrief: true,
        action: async () => {
          try {
            await navigator.clipboard.writeText(PROFILE.email);
            setCopiedNotice(true);
            window.setTimeout(() => {
              setCopiedNotice(false);
              setIsOpen(false);
            }, 700);
          } catch {
            setIsOpen(false);
          }
        },
      },
      {
        id: 'act-helios',
        group: 'Quick Actions',
        label: 'Replay Helios Solar System Intro',
        hint: '3D Canvas',
        icon: <Sparkles size={15} />,
        action: () => onReplayIntro?.(),
      },
    ];

    const projectItems = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: p.title,
      hint: p.tech_stack_list?.slice(0, 2).join(' · ') || 'Architecture',
      keywords: p.tech_stack,
      icon: <FolderGit2 size={15} />,
      action: () => {
        scrollToSection('projects');
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('select-portfolio-project', { detail: p }));
        }, 120);
      },
    }));

    const blogItems = BLOGS.map((b) => ({
      id: `blog-${b.id}`,
      group: 'Articles',
      label: b.title,
      hint: b.tags_list?.slice(0, 2).join(' · ') || 'Article',
      keywords: b.tags,
      icon: <BookOpenText size={15} />,
      action: () => navigate(`/blogs/${b.slug}`),
    }));

    const skillItems = SKILLS.map((s) => ({
      id: `skill-${s.id}`,
      group: 'Skills',
      label: s.name,
      hint: `${s.percentage}% · ${s.proficiency}`,
      keywords: s.category,
      icon: <Layers size={15} />,
      action: () => {
        scrollToSection('skills');
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('select-portfolio-skill', { detail: s }));
        }, 120);
      },
    }));

    return [...navItems, ...actionItems, ...projectItems, ...blogItems, ...skillItems];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, location.pathname]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.filter((item) => item.group !== 'Skills').slice(0, 14);
    }
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint || '').toLowerCase().includes(q) ||
        (item.keywords || '').toLowerCase().includes(q)
    );
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const runItem = (item) => {
    if (!item) return;
    item.action();
    if (!item.keepOpenBrief) {
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e) => {
    if (!filteredItems.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runItem(filteredItems[activeIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="cp-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
    >
      <div className="cp-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="cp-search-row">
          <Search size={16} className="cp-search-icon" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to section, project, skill, article, or action..."
            aria-label="Command palette search"
          />
          <button
            type="button"
            className="cp-close-btn"
            onClick={() => setIsOpen(false)}
            aria-label="Close command palette"
          >
            <X size={15} />
          </button>
        </div>

        <div className="cp-results" data-lenis-prevent="true">
          {copiedNotice && (
            <div className="cp-notice">Copied {PROFILE.email} to clipboard!</div>
          )}
          {filteredItems.length === 0 ? (
            <div className="cp-empty">No matching sections, skills, projects, or articles found.</div>
          ) : (
            filteredItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`cp-item ${idx === activeIndex ? 'is-active' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => runItem(item)}
              >
                <span className="cp-item-icon">{item.icon}</span>
                <span className="cp-item-main">
                  <span className="cp-item-label">{item.label}</span>
                  <span className="cp-item-group">{item.group}</span>
                </span>
                <span className="cp-item-hint">{item.hint}</span>
                {idx === activeIndex && <CornerDownLeft size={13} className="cp-enter-icon" />}
              </button>
            ))
          )}
        </div>

        <div className="cp-footer">
          <span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span>
          <span><kbd>Enter</kbd> Select</span>
          <span><kbd>Esc</kbd> Close</span>
        </div>
      </div>

      <style>{`
        .cp-backdrop {
          position: fixed;
          inset: 0;
          z-index: 100020;
          background: rgba(0, 0, 0, 0.72);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: min(14vh, 110px) 16px 24px;
          animation: cpFade 0.18s ease;
        }
        .cp-dialog {
          width: min(620px, 100%);
          background: rgba(12, 12, 16, 0.96);
          border: 1px solid rgba(246, 36, 64, 0.42);
          border-radius: 16px;
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.88), 0 0 36px rgba(246, 36, 64, 0.2);
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        .cp-search-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 18px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .cp-search-icon { color: var(--accent-red); flex-shrink: 0; }
        .cp-search-row input {
          flex: 1;
          background: transparent;
          border: 0;
          outline: 0;
          color: #F8FAFC;
          font-family: var(--font-sans);
          font-size: 0.95rem;
        }
        .cp-search-row input::placeholder { color: #64748B; }
        .cp-close-btn {
          width: 28px; height: 28px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.04);
          color: #94A3B8;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .cp-close-btn:hover { color: #FFFFFF; border-color: var(--accent-red); }
        .cp-results {
          max-height: 360px;
          overflow-y: auto;
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .cp-notice {
          padding: 8px 12px;
          border-radius: 8px;
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.35);
          color: #10B981;
          font-family: var(--font-mono);
          font-size: 0.78rem;
          margin-bottom: 4px;
        }
        .cp-empty {
          padding: 32px 16px;
          text-align: center;
          color: #94A3B8;
          font-size: 0.88rem;
        }
        .cp-item {
          width: 100%;
          border: 1px solid transparent;
          background: transparent;
          border-radius: 10px;
          padding: 10px 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          text-align: left;
          cursor: pointer;
          color: #E2E8F0;
          transition: background 0.15s ease, border-color 0.15s ease;
        }
        .cp-item.is-active {
          background: rgba(246, 36, 64, 0.13);
          border-color: rgba(246, 36, 64, 0.38);
          color: #FFFFFF;
        }
        .cp-item-icon {
          width: 30px; height: 30px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--accent-red);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .cp-item-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 1px;
        }
        .cp-item-label {
          font-size: 0.88rem;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cp-item-group {
          font-family: var(--font-mono);
          font-size: 0.65rem;
          color: #64748B;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .cp-item-hint {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: #94A3B8;
          white-space: nowrap;
        }
        .cp-enter-icon { color: var(--accent-red); flex-shrink: 0; }
        .cp-footer {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 10px 18px;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
          background: rgba(255, 255, 255, 0.02);
          font-family: var(--font-mono);
          font-size: 0.68rem;
          color: #64748B;
        }
        .cp-footer kbd {
          padding: 2px 5px;
          border-radius: 4px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(255, 255, 255, 0.05);
          color: #E2E8F0;
        }
        body.light-theme .cp-dialog {
          background: rgba(255, 255, 255, 0.98);
          border-color: rgba(220, 38, 38, 0.35);
          box-shadow: 0 24px 65px rgba(15, 23, 42, 0.2);
        }
        body.light-theme .cp-search-row { border-bottom-color: rgba(15, 23, 42, 0.08); }
        body.light-theme .cp-search-row input { color: #0F172A; }
        body.light-theme .cp-item { color: #1E293B; }
        body.light-theme .cp-item.is-active { background: rgba(220, 38, 38, 0.08); color: #0F172A; }
        body.light-theme .cp-item-icon { background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08); }
        body.light-theme .cp-footer { border-top-color: rgba(15, 23, 42, 0.08); background: #F8FAFC; }
        body.light-theme .cp-footer kbd { color: #0F172A; border-color: rgba(15, 23, 42, 0.16); background: #FFFFFF; }
        @keyframes cpFade { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
};

export default CommandPalette;
