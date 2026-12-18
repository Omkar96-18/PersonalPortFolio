import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Award, BookOpenText, BrainCircuit,
  Briefcase, Building2, Calendar, Check, CheckCircle2, ChevronDown, ChevronUp,
  Clock, Copy, Cpu, Database, Download, ExternalLink, Eye, FolderGit2,
  GitBranch, Info, Layers, Loader2, Mail, MapPin, Rocket, Search, Send,
  Server, Sparkles, TerminalSquare, X, Zap
} from 'lucide-react';
import { Github, TechBrandIcon } from '../components/BrandIcons';
import { getTechBrandColor } from '../utils/techBrand';
import { api } from '../services/api';
import {
  PROFILE,
  SKILLS,
  PROJECTS,
  EXPERIENCES,
  BLOGS,
  TERMINAL_COMMANDS,
} from '../data/portfolioData';
import MarkdownRenderer from '../components/MarkdownRenderer';

/* ── Helpers ───────────────────────────────────────────────────────────── */

const TICKER_ITEMS = [
  'Machine Learning', 'Generative AI', 'Agentic RAG', 'Backend Engineering',
  'FastAPI & Django', 'Data Science', 'MLOps', 'Distributed Systems',
  'PyTorch', 'Vector Databases'
];

const SKILL_CATEGORIES = {
  all: 'Show All',
  languages: 'Languages',
  backend: 'Backend & Systems',
  frontend: 'Frontend',
  ai_ml: 'AI/ML & Data Science',
  advanced_ai: 'Advanced AI',
  tools: 'Tools & DevOps'
};

const SKILL_PREVIEW_LIMIT = 8;

const formatDateRange = (exp) => {
  const start = exp?.start_date ? new Date(exp.start_date) : null;
  const isValidStart = start && !Number.isNaN(start.getTime());
  const startLabel = isValidStart
    ? start.toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
    : '—';

  const end = exp?.is_current ? new Date() : (exp?.end_date ? new Date(exp.end_date) : null);
  const isValidEnd = end && !Number.isNaN(end.getTime());
  const endLabel = exp?.is_current
    ? 'Present'
    : (isValidEnd ? end.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : '—');

  let durationLabel = '';
  if (isValidStart && isValidEnd) {
    const months = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24 * 30.4375)));
    if (months >= 12) {
      const yrs = Math.floor(months / 12);
      const rem = months % 12;
      durationLabel = `${yrs}y${rem > 0 ? ` ${rem}mo` : ''}`;
    } else {
      durationLabel = `${months}mo`;
    }
  }
  return { startLabel, endLabel, durationLabel };
};

const getReadTime = (content) => {
  const words = (content || '').trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min`;
};

const formatBlogDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  return reduced;
};

/* ── Typing Text (with pause delay & reduced-motion support) ───────────── */

const TypingText = ({ texts = [], speed = 68, deleteSpeed = 34, delay = 1800 }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(texts[0]?.length || 0);
  const [reverse, setReverse] = useState(false);

  useEffect(() => {
    if (reducedMotion || !texts.length) return undefined;
    const current = texts[index % texts.length] || '';

    let timeoutMs = reverse ? deleteSpeed : speed;
    let nextFn;

    if (!reverse && subIndex >= current.length) {
      timeoutMs = delay;
      nextFn = () => setReverse(true);
    } else if (reverse && subIndex <= 0) {
      timeoutMs = 320;
      nextFn = () => {
        setReverse(false);
        setIndex((prev) => (prev + 1) % texts.length);
      };
    } else {
      nextFn = () => setSubIndex((prev) => prev + (reverse ? -1 : 1));
    }

    const timer = window.setTimeout(nextFn, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [subIndex, index, reverse, texts, speed, deleteSpeed, delay, reducedMotion]);

  if (!texts.length) return null;
  const activeText = reducedMotion ? texts[0] : (texts[index % texts.length] || '').slice(0, subIndex);

  return (
    <span className="op-typing-text">
      {activeText}
      <span className="op-caret" aria-hidden="true" />
    </span>
  );
};

/* ── Live IST Clock ────────────────────────────────────────────────────── */

const LiveISTClock = () => {
  const getTime = () => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata'
      }).format(new Date()).toUpperCase();
    } catch {
      return '';
    }
  };
  const [time, setTime] = useState(getTime);

  useEffect(() => {
    const id = window.setInterval(() => setTime(getTime()), 30000);
    return () => window.clearInterval(id);
  }, []);

  if (!time) return null;
  return (
    <span className="op-clock-pill" title="Local time (IST · Asia/Kolkata)">
      <Clock size={11} />
      <span>{time} IST</span>
    </span>
  );
};

/* ── Lightweight Neural Mesh Hero Canvas ───────────────────────────────── */

const NeuralCanvas = () => {
  const canvasRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = null;
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };
    const NODE_COUNT = window.innerWidth < 768 ? 22 : 40;
    const LINK_DIST = window.innerWidth < 768 ? 115 : 145;
    let nodes = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!nodes.length) {
        nodes = Array.from({ length: NODE_COUNT }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          r: 1.2 + Math.random() * 1.4
        }));
      }
    };

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.body.classList.contains('light-theme');
      const nodeColor = isLight ? 'rgba(185, 28, 28, 0.35)' : 'rgba(239, 52, 52, 0.52)';
      const lineRGB = isLight ? '185, 28, 28' : '239, 52, 52';

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j += 1) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < LINK_DIST) {
            const alpha = (1 - dist / LINK_DIST) * (isLight ? 0.12 : 0.2);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }

        const mdx = n.x - mouse.x;
        const mdy = n.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 170) {
          const alpha = (1 - mdist / 170) * (isLight ? 0.24 : 0.36);
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    canvas.parentElement?.addEventListener('mousemove', onMove, { passive: true });
    canvas.parentElement?.addEventListener('mouseleave', onLeave, { passive: true });
    draw();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.parentElement?.removeEventListener('mousemove', onMove);
      canvas.parentElement?.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="op-neural-canvas" aria-hidden="true" />;
};

/* ── Interactive Terminal Mock (Static Data + History + Autocomplete) ── */

const TerminalMock = ({ profile, skills = [], projects = [], experiences = [], blogs = [], onNavigateBlog }) => {
  const defaultNeofetch = useMemo(() => (
    TERMINAL_COMMANDS.find((c) => c.command === 'neofetch')?.response ||
    `devil37@portfolio\n` +
    `────────────────────\n` +
    `Owner:   Omkar Pardeshi\n` +
    `OS:      Debian GNU/Linux 12\n` +
    `Kernel:  6.1.0-21-amd64\n` +
    `Shell:   bash 5.2.15\n` +
    `Stack:   Django, DRF, FastAPI, Go, PyTorch\n` +
    `Focus:   AI Agent Workflows & Scalable Backends`
  ), []);

  const commandsMap = useMemo(() => {
    const map = {};
    TERMINAL_COMMANDS.forEach((item) => {
      if (item?.command) map[item.command.toLowerCase()] = item.response;
    });
    return map;
  }, []);

  const [history, setHistory] = useState([
    { type: 'input', text: 'neofetch' },
    { type: 'output', text: defaultNeofetch },
    { type: 'input', text: 'cat welcome.txt' },
    { type: 'output', text: 'Try: help · whoami · skills · projects · blogs · theme · goto <section> · clear' }
  ]);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState(['neofetch']);
  const [histCursor, setHistCursor] = useState(-1);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history]);

  const builtinNames = useMemo(
    () => ['help', 'whoami', 'skills', 'projects', 'experience', 'blogs', 'contact', 'theme', 'resume', 'goto', 'neofetch', 'date', 'clear'],
    []
  );

  const allAvailableCommands = useMemo(() => {
    const merged = new Set([...Object.keys(commandsMap), ...builtinNames]);
    return Array.from(merged);
  }, [commandsMap, builtinNames]);

  const runCommand = useCallback((cmdStr) => {
    const cmd = (cmdStr || '').trim();
    if (!cmd) return;
    const parts = cmd.split(/\s+/);
    const c = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    setCmdHistory((prev) => [cmd, ...prev.filter((item) => item !== cmd)].slice(0, 20));
    setHistCursor(-1);

    if (c === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }

    let res = '';
    if (c === 'help') {
      res = `Available commands:\n  ${allAvailableCommands.join(', ')}\n\nTips: Tab to autocomplete · ↑/↓ for history · Ctrl+L to clear\nTry "goto skills" or "theme" to switch dark/light mode.`;
    } else if (commandsMap[c] && c !== 'help') {
      res = commandsMap[c];
    } else if (c === 'whoami') {
      const name = profile?.name || 'Omkar Pardeshi';
      const loc = profile?.location ? ` · ${profile.location}` : '';
      res = `devil37 (${name})${loc}\n${profile?.bio || 'AI/ML Engineer & Backend Architect.'}`;
    } else if (c === 'skills') {
      const grouped = skills.reduce((acc, sk) => {
        const key = SKILL_CATEGORIES[sk.category] || sk.category || 'Core';
        if (!acc[key]) acc[key] = [];
        acc[key].push(sk.name);
        return acc;
      }, {});
      res = Object.entries(grouped)
        .map(([cat, names]) => `${cat}: ${names.slice(0, 6).join(', ')}${names.length > 6 ? ` (+${names.length - 6})` : ''}`)
        .join('\n');
    } else if (c === 'projects') {
      res = projects.slice(0, 5)
        .map((p, i) => `${i + 1}. ${p.title}${p.tech_stack_list?.length ? ` (${p.tech_stack_list.slice(0, 3).join(', ')})` : ''}`)
        .join('\n') + '\n→ Scroll to "Selected Work" (#projects) to inspect architecture specs.';
    } else if (c === 'experience') {
      res = experiences.slice(0, 4)
        .map((ex) => `• ${ex.role} @ ${ex.company} (${formatDateRange(ex).startLabel} – ${formatDateRange(ex).endLabel})`)
        .join('\n');
    } else if (c === 'blogs') {
      if (arg && !Number.isNaN(Number(arg))) {
        const targetBlog = blogs[Number(arg) - 1];
        if (targetBlog && onNavigateBlog) {
          onNavigateBlog(targetBlog.slug);
          res = `Opening "${targetBlog.title}"...`;
        } else {
          res = `Article #${arg} not found. Run "blogs" to see indices.`;
        }
      } else {
        res = blogs
          .map((b, i) => `${i + 1}. ${b.title} [${b.tags_list?.slice(0, 2).join(', ')}]`)
          .join('\n') + '\n→ Tip: Run "blogs 1" to open the first article.';
      }
    } else if (c === 'theme') {
      window.dispatchEvent(new CustomEvent('toggle-portfolio-theme'));
      const willBeLight = !document.body.classList.contains('light-theme');
      res = `Theme switched to ${willBeLight ? 'Light Studio' : 'Obsidian Dark'} mode.`;
    } else if (c === 'resume') {
      if (profile?.resume_url) {
        window.open(profile.resume_url, '_blank', 'noopener,noreferrer');
        res = 'Opening Curriculum Vitae PDF in a new tab...';
      } else {
        res = 'Resume PDF not configured.';
      }
    } else if (c === 'goto') {
      const valid = ['about', 'skills', 'projects', 'experience', 'insights', 'contact'];
      if (!arg || !valid.includes(arg)) {
        res = `Usage: goto <${valid.join('|')}>`;
      } else {
        const el = document.getElementById(arg);
        if (el) {
          if (window.lenis) window.lenis.scrollTo(el, { offset: -70, duration: 1.0 });
          else el.scrollIntoView({ behavior: 'smooth' });
          res = `Scrolling to #${arg}...`;
        } else {
          res = `Section #${arg} not found on this page.`;
        }
      }
    } else if (c === 'contact') {
      res = [
        profile?.email ? `Email:    ${profile.email}` : null,
        profile?.github_url ? `GitHub:   ${profile.github_url}` : null,
        profile?.linkedin_url ? `LinkedIn: ${profile.linkedin_url}` : null,
        profile?.location ? `Location: ${profile.location}` : null
      ].filter(Boolean).join('\n');
    } else if (c === 'neofetch') {
      res = defaultNeofetch;
    } else if (c === 'date') {
      res = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'medium' }) + ' IST';
    } else {
      res = `bash: ${cmd}: command not found. Type "help" for available commands.`;
    }

    setHistory((prev) => [...prev, { type: 'input', text: cmd }, { type: 'output', text: res }]);
    setInput('');
  }, [commandsMap, allAvailableCommands, profile, skills, projects, experiences, blogs, defaultNeofetch, onNavigateBlog]);

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setHistory([]);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!cmdHistory.length) return;
      const next = Math.min(histCursor + 1, cmdHistory.length - 1);
      setHistCursor(next);
      setInput(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histCursor <= 0) {
        setHistCursor(-1);
        setInput('');
      } else {
        const next = histCursor - 1;
        setHistCursor(next);
        setInput(cmdHistory[next]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val) return;
      const match = allAvailableCommands.find((cmd) => cmd.startsWith(val));
      if (match) setInput(match);
    }
  };

  const quickCommands = ['neofetch', 'skills', 'projects', 'blogs', 'theme', 'clear'];

  return (
    <div className="op-terminal-wrap">
      <div
        className="op-terminal op-glass"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="op-terminal-header">
          <div className="op-terminal-dots" aria-hidden="true">
            <span className="dot red" />
            <span className="dot yellow" />
            <span className="dot green" />
          </div>
          <div className="op-terminal-title">
            <TerminalSquare size={12} className="op-red-icon" />
            <span>devil37@portfolio:~</span>
          </div>
          <span className="op-terminal-live">
            <span className="op-dot-green" /> LIVE
          </span>
        </div>

        <div className="op-terminal-body" ref={bodyRef} data-lenis-prevent="true">
          {history.map((item, idx) => (
            <div key={idx} className="op-terminal-line">
              {item.type === 'input' ? (
                <div className="op-terminal-cmd-row">
                  <span className="op-terminal-prompt">$</span>
                  <span className="op-terminal-cmd">{item.text}</span>
                </div>
              ) : (
                <pre className="op-terminal-out">{item.text}</pre>
              )}
            </div>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(input);
            }}
            className="op-terminal-form"
          >
            <span className="op-terminal-prompt">$</span>
            <input
              ref={inputRef}
              type="text"
              className="op-terminal-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              aria-label="Interactive terminal command input"
              placeholder="type help or press Tab..."
            />
          </form>
        </div>
      </div>

      <div className="op-terminal-chips" aria-label="Quick terminal commands">
        <span className="op-chips-label">QUICK</span>
        <div className="op-chips-list">
          {quickCommands.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="op-chip-btn"
            >
              $ {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ── Main Home Component ───────────────────────────────────────────────── */

export const Home = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();

  const profile = PROFILE;
  const skills = SKILLS;
  const projects = PROJECTS;
  const experiences = EXPERIENCES;
  const blogs = useMemo(() => BLOGS.filter((b) => b.is_published !== false).slice(0, 3), []);

  const [activeCategory, setActiveCategory] = useState('all');
  const [skillSearch, setSkillSearch] = useState('');
  const [isSkillsExpanded, setIsSkillsExpanded] = useState(false);
  const [projectFilter, setProjectFilter] = useState('all');

  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [activePillar, setActivePillar] = useState(0);

  const [contactData, setContactData] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactStatus, setContactStatus] = useState({ type: '', message: '' });
  const [preparedMessage, setPreparedMessage] = useState(null);

  const [downloadingResume, setDownloadingResume] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toast, setToast] = useState('');

  const progressBarRef = useRef(null);
  const backTopRef = useRef(null);
  const progressCircleRef = useRef(null);
  const timelineWrapRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2800);
  }, []);

  useEffect(() => () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }, []);

  // Load Google Fonts (Space Grotesk, DM Sans, DM Mono) once if absent
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.querySelector('link[data-op-fonts]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap';
    link.setAttribute('data-op-fonts', 'true');
    document.head.appendChild(link);
  }, []);

  // Command palette modal open listeners
  useEffect(() => {
    const onSelectProject = (e) => {
      if (e.detail) setSelectedProject(e.detail);
    };
    const onSelectSkill = (e) => {
      if (e.detail) setSelectedSkill(e.detail);
    };
    window.addEventListener('select-portfolio-project', onSelectProject);
    window.addEventListener('select-portfolio-skill', onSelectSkill);
    return () => {
      window.removeEventListener('select-portfolio-project', onSelectProject);
      window.removeEventListener('select-portfolio-skill', onSelectSkill);
    };
  }, []);

  // Scroll to hash anchor when route hash updates
  useEffect(() => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.replace('#', ''));
    if (el) {
      window.setTimeout(() => el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }), 80);
    }
  }, [location, reducedMotion]);

  // Escape closes the topmost modal
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (selectedSkill) setSelectedSkill(null);
        else if (selectedProject) setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSkill, selectedProject]);

  // Lock page & Lenis scroll while a modal is open
  useEffect(() => {
    if (selectedSkill || selectedProject) {
      window.lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      window.lenis?.start();
      document.body.style.overflow = '';
    }
    return () => {
      window.lenis?.start();
      document.body.style.overflow = '';
    };
  }, [selectedSkill, selectedProject]);

  // IntersectionObserver for scroll-reveal sections
  useEffect(() => {
    const els = document.querySelectorAll('.op-reveal');
    if (!els.length) return undefined;

    if (reducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -30px 0px' }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [blogs.length, reducedMotion]);

  // Single rAF-throttled scroll handler for progress bar, SVG back-to-top ring, and glowing timeline rail
  useEffect(() => {
    let ticking = false;
    const CIRCUMFERENCE = 2 * Math.PI * 20; // r=20

    const update = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
      }
      if (progressCircleRef.current) {
        progressCircleRef.current.style.strokeDashoffset = `${(CIRCUMFERENCE * (1 - pct)).toFixed(2)}`;
      }
      if (backTopRef.current) {
        backTopRef.current.classList.toggle('is-visible', scrollY > 420 && !selectedProject && !selectedSkill);
      }
      if (timelineWrapRef.current) {
        const rect = timelineWrapRef.current.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.78;
        const progress = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, rect.height)));
        timelineWrapRef.current.style.setProperty('--op-rail-fill', `${(progress * 100).toFixed(1)}%`);
      }

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [selectedProject, selectedSkill]);

  // Pointer spotlight tracking without triggering React re-renders
  const handleSpotlightMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const handleCopyEmail = async (email) => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedEmail(true);
    showToast(`Copied ${email} to clipboard`);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleDownloadResume = (e) => {
    if (e) e.preventDefault();
    if (!profile?.resume_url) {
      showToast('Resume PDF is unavailable.');
      return;
    }
    setDownloadingResume(true);
    const downloadUrl = api.getResumeDownloadUrl();
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `${(profile?.name || 'Omkar_Pardeshi').replace(/\s+/g, '_')}_Resume.pdf`;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Downloading resume PDF…');
    window.setTimeout(() => setDownloadingResume(false), 1200);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const name = contactData.name.trim();
    const email = contactData.email.trim();
    const subject = contactData.subject.trim();
    const message = contactData.message.trim();

    if (!name || !email || !message) {
      setContactStatus({ type: 'error', message: 'Please fill out all required fields (Name, Email, Message).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setContactStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    const mailtoUrl = api.buildContactMailto({ name, email, subject, message });
    const formattedText = `To: ${profile.email}\nSubject: ${subject || `Portfolio Inquiry from ${name}`}\nFrom: ${name} <${email}>\n\n${message}`;

    setPreparedMessage({ mailtoUrl, formattedText, name });
    setContactStatus({
      type: 'success',
      message: `Inquiry prepared for ${name}! Click "Open Email Client" below to send directly or copy the formatted message.`
    });
    setContactData({ name: '', email: '', subject: '', message: '' });
    showToast('Inquiry ready — launch your email client or copy.');
  };

  const handleCopyPreparedMessage = async () => {
    if (!preparedMessage?.formattedText) return;
    try {
      await navigator.clipboard.writeText(preparedMessage.formattedText);
    } catch {
      // ignore fallback
    }
    showToast('Copied formatted inquiry to clipboard');
  };

  // Filtered skills
  const filteredSkills = useMemo(() => {
    const q = skillSearch.trim().toLowerCase();
    return skills.filter((s) => {
      const matchesCategory = activeCategory === 'all' || s.category === activeCategory;
      const matchesSearch = !q
        || (s.name || '').toLowerCase().includes(q)
        || (s.category || '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [skills, activeCategory, skillSearch]);

  const hasMoreSkills = filteredSkills.length > SKILL_PREVIEW_LIMIT;
  const displayedSkills = !isSkillsExpanded && hasMoreSkills
    ? filteredSkills.slice(0, SKILL_PREVIEW_LIMIT)
    : filteredSkills;

  // Dynamic project filters
  const projectFilters = useMemo(() => {
    const customCategories = Array.from(
      new Set(projects.map((p) => (p.category || '').trim()).filter(Boolean))
    );
    return [
      { key: 'all', label: 'All Projects' },
      ...(projects.some((p) => Boolean(p.demo_url)) ? [{ key: 'live', label: 'Live Systems' }] : []),
      ...(projects.some((p) => Boolean(p.github_url)) ? [{ key: 'repo', label: 'Source Code' }] : []),
      ...customCategories.map((c) => ({ key: `cat:${c.toLowerCase()}`, label: c }))
    ];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'all') return projects;
    if (projectFilter === 'live') return projects.filter((p) => Boolean(p.demo_url));
    if (projectFilter === 'repo') return projects.filter((p) => Boolean(p.github_url));
    if (projectFilter.startsWith('cat:')) {
      const target = projectFilter.slice(4);
      return projects.filter((p) => (p.category || '').trim().toLowerCase() === target);
    }
    return projects;
  }, [projects, projectFilter]);

  const titlesArray = useMemo(
    () => ['AI/ML Engineer', 'Data Scientist', 'Backend Architect', 'Agentic RAG Developer'],
    []
  );

  const pillars = useMemo(() => [
    {
      title: 'AI Agent Workflows & RAG Systems',
      icon: <BrainCircuit size={18} />,
      desc: 'Constructing context-aware Retrieval-Augmented Generation (RAG) architectures with multi-agent orchestration via CrewAI, LangChain, and dense vector embeddings.'
    },
    {
      title: 'Scalable Microservices & Low-Latency APIs',
      icon: <Server size={18} />,
      desc: 'Designing resilient backend engines using Django REST Framework, FastAPI, and Go — engineered for low-latency request handling and distributed workloads.'
    },
    {
      title: 'Data Pipelines & Vector Databases',
      icon: <Database size={18} />,
      desc: 'Implementing high-throughput data processing layers with PostgreSQL, pgvector, Redis caching, PyTorch, and TensorFlow for real-time model inference.'
    },
    {
      title: 'Automated Workflows & Infrastructure',
      icon: <GitBranch size={18} />,
      desc: 'Deploying production containerization with Docker, automated CI/CD pipelines, n8n integrations, and reliable system automation workflows.'
    }
  ], []);

  const skillCategoryCounts = useMemo(() => {
    const counts = { all: skills.length };
    skills.forEach((s) => {
      counts[s.category] = (counts[s.category] || 0) + 1;
    });
    return counts;
  }, [skills]);

  const fullName = (profile?.name || 'Omkar Pardeshi').trim();
  const nameParts = fullName.split(/\s+/);
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ');

  return (
    <>
      {/* Top Scroll Progress Bar */}
      <div className="op-scroll-progress" ref={progressBarRef} aria-hidden="true" />

      <div className="op-portfolio">
        {/* Subtle atmospheric layers */}
        <div className="op-grain" aria-hidden="true" />
        <div className="op-grid-overlay" aria-hidden="true">
          <span /><span /><span /><span /><span />
        </div>

        {/* ── HERO SECTION ───────────────────────────────────────────── */}
        <header id="home" className="op-hero">
          <NeuralCanvas />
          <div className="op-orb" aria-hidden="true">
            <div className="op-orb-core" />
          </div>
          <div className="op-hero-scrim" aria-hidden="true" />

          <div className="op-shell op-hero-grid">
            <div className="op-hero-left">
              <div className="op-status-row">
                <span className="op-status-pill">
                  <span className="op-dot-green" />
                  <span>SYSTEMS ACTIVE</span>
                </span>
                <span className="op-open-pill">
                  <Sparkles size={11} className="op-red-icon" />
                  <span>OPEN TO WORK</span>
                </span>
                <LiveISTClock />
              </div>

              <div className="op-eyebrow-row">
                <span className="op-eyebrow-rule" />
                <span className="op-eyebrow">AI / ML Engineer · Data Scientist · Backend Architect</span>
              </div>

              <h1 className="op-hero-title">
                <span className="op-title-line">{firstName}</span>
                <span className="op-title-line op-red-text">
                  {lastName || ''}
                  <span className="op-title-dot">.</span>
                </span>
              </h1>

              <div className="op-role-bar op-glass" aria-live="off">
                <span className="op-role-prefix">FOCUS /</span>
                <TypingText texts={titlesArray} />
              </div>

              <p className="op-hero-bio">
                {profile?.bio || 'I turn complex data and emerging AI into useful, production-ready systems — from model foundations and agentic RAG pipelines to the APIs that bring them to life.'}
              </p>

              <div className="op-hero-pillars">
                <span className="op-micro-chip"><BrainCircuit size={13} className="op-red-icon" /> Agentic AI &amp; RAG</span>
                <span className="op-micro-chip"><Server size={13} className="op-red-icon" /> Scalable Microservices</span>
                <span className="op-micro-chip"><Database size={13} className="op-red-icon" /> Vector DB &amp; Pipelines</span>
              </div>

              <div className="op-hero-actions">
                <a href="#projects" className="op-btn op-btn-primary">
                  Explore Projects <ArrowRight size={15} />
                </a>
                <a href="#contact" className="op-btn op-btn-secondary">
                  <Send size={14} /> Get in Touch
                </a>
                {profile?.resume_url && (
                  <button
                    type="button"
                    onClick={handleDownloadResume}
                    disabled={downloadingResume}
                    className="op-btn op-btn-ghost"
                    title="Download Resume PDF"
                  >
                    <Download size={14} className="op-red-icon" />
                    <span>{downloadingResume ? 'Downloading…' : 'Resume PDF'}</span>
                  </button>
                )}
              </div>

              <div className="op-hero-meta">
                {profile?.location && (
                  <span className="op-meta-chip">
                    <MapPin size={13} className="op-red-icon" />
                    <span>{profile.location}</span>
                  </span>
                )}
                {profile?.email && (
                  <button
                    type="button"
                    onClick={() => handleCopyEmail(profile.email)}
                    className="op-meta-chip op-meta-btn"
                    title="Click to copy email address"
                  >
                    {copiedEmail ? <Check size={13} className="op-green-icon" /> : <Mail size={13} className="op-red-icon" />}
                    <span>{profile.email}</span>
                  </button>
                )}
                {profile?.github_url && (
                  <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="op-meta-chip op-meta-btn">
                    <Github size={13} />
                    <span>GitHub</span>
                  </a>
                )}
                {profile?.linkedin_url && (
                  <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="op-meta-chip op-meta-btn">
                    <ArrowUpRight size={13} />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            </div>

            <div className="op-hero-right">
              <TerminalMock
                profile={profile}
                skills={skills}
                projects={projects}
                experiences={experiences}
                blogs={blogs}
                onNavigateBlog={(slug) => navigate(`/blogs/${slug}`)}
              />
            </div>
          </div>

          <div className="op-scroll-cue" aria-hidden="true">
            <span>SCROLL TO EXPLORE</span>
            <span className="op-scroll-line" />
            <span>01 / 06</span>
          </div>
        </header>

        {/* ── MARQUEE TICKER ─────────────────────────────────────────── */}
        <div className="op-ticker" aria-hidden="true">
          <div className="op-ticker-track">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((label, idx) => (
              <div key={idx} className="op-ticker-word">
                <b>✳</b>{label}
              </div>
            ))}
          </div>
        </div>

        {/* ── 01 / ABOUT ─────────────────────────────────────────────── */}
        <section id="about" className="op-section">
          <div className="op-shell">
            <div className="op-sec-header op-reveal">
              <div>
                <div className="op-eyebrow mb-3">01 / The Person Behind The Work</div>
                <h2 className="op-sec-title">
                  Curiosity<br />into <span className="op-red-text">capability.</span>
                </h2>
                <div className="op-red-rule" />
              </div>
              <p className="op-sec-lead">
                Bridging engineering fundamentals, resilient distributed backends, and intelligent AI systems into production-grade software.
              </p>
            </div>

            {/* Live Dynamic Metrics Strip */}
            <div className="op-kpi-row op-reveal">
              <div className="op-kpi-card op-glass" onMouseMove={handleSpotlightMove}>
                <span className="op-kpi-val">{projects.length}</span>
                <span className="op-kpi-label">Featured Systems</span>
              </div>
              <div className="op-kpi-card op-glass" onMouseMove={handleSpotlightMove}>
                <span className="op-kpi-val">{skills.length}</span>
                <span className="op-kpi-label">Tracked Technologies</span>
              </div>
              <div className="op-kpi-card op-glass" onMouseMove={handleSpotlightMove}>
                <span className="op-kpi-val">{experiences.length}</span>
                <span className="op-kpi-label">Experience Entries</span>
              </div>
              <div className="op-kpi-card op-glass" onMouseMove={handleSpotlightMove}>
                <span className="op-kpi-val">{blogs.length > 0 ? blogs.length : '∞'}</span>
                <span className="op-kpi-label">{blogs.length > 0 ? 'Latest Articles' : 'Learning Velocity'}</span>
              </div>
            </div>

            <div className="op-about-grid">
              <div className="op-bio-card op-glass op-reveal" onMouseMove={handleSpotlightMove}>
                <div className="op-card-kicker">
                  <span className="op-dot-red" />
                  <span>BIOGRAPHY &amp; PHILOSOPHY</span>
                </div>
                <div className="op-markdown">
                  <MarkdownRenderer
                    content={profile?.about_me || 'Welcome to my profile! Edit this about section in the Admin Dashboard.'}
                  />
                </div>
              </div>

              <div className="op-about-stack op-reveal">
                <div className="op-pillars-box op-glass">
                  <div className="op-pillars-head">CORE EXPERTISE</div>
                  <div className="op-pillars-list">
                    {pillars.map((pillar, idx) => {
                      const isActive = activePillar === idx;
                      return (
                        <button
                          key={pillar.title}
                          type="button"
                          className={`op-pillar-row ${isActive ? 'is-active' : ''}`}
                          onClick={() => setActivePillar(idx)}
                          aria-expanded={isActive}
                        >
                          <span className="op-pillar-num">0{idx + 1}</span>
                          <div className="op-pillar-content">
                            <div className="op-pillar-title-row">
                              <span className="op-pillar-icon">{pillar.icon}</span>
                              <span className="op-pillar-title">{pillar.title}</span>
                            </div>
                            <div className="op-pillar-collapse">
                              <p className="op-pillar-desc">{pillar.desc}</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="op-resume-card op-glass" onMouseMove={handleSpotlightMove}>
                  <div className="op-resume-left">
                    <div className="op-resume-icon">
                      <Rocket size={17} />
                    </div>
                    <div className="op-resume-meta">
                      <span className="op-resume-title">Curriculum Vitae</span>
                      <span className="op-resume-sub">AI/ML · Backend · Systems Engineering</span>
                    </div>
                  </div>
                  <div className="op-resume-actions">
                    <button
                      type="button"
                      onClick={handleDownloadResume}
                      disabled={downloadingResume}
                      className="op-btn op-btn-primary op-btn-sm"
                    >
                      {downloadingResume
                        ? <><Loader2 size={13} className="op-spin" /> Saving…</>
                        : <><Download size={13} /> Download</>}
                    </button>
                    {profile?.resume_url && (
                      <a
                        href={api.getResumeViewUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="op-btn op-btn-secondary op-btn-sm"
                      >
                        <Eye size={13} /> Preview
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 02 / SKILLS ────────────────────────────────────────────── */}
        <section id="skills" className="op-section op-section-alt">
          <div className="op-shell">
            <div className="op-sec-header op-reveal">
              <div>
                <div className="op-eyebrow mb-3">02 / Technical Toolkit</div>
                <h2 className="op-sec-title">
                  The tools<br />behind the <span className="op-red-text">ideas.</span>
                </h2>
                <div className="op-red-rule" />
              </div>
              <p className="op-sec-lead">
                Core stack spanning backend systems, machine learning engineering, vector storage, and deployment automation. Click any card to inspect details.
              </p>
            </div>

            <div className="op-skills-toolbar op-glass op-reveal">
              <div className="op-search-box">
                <Search size={15} className="op-red-icon" />
                <input
                  type="text"
                  placeholder="Search tech (e.g. PyTorch, Django, Go)..."
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                  aria-label="Search skills"
                />
                {skillSearch && (
                  <button
                    type="button"
                    onClick={() => setSkillSearch('')}
                    className="op-clear-btn"
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="op-legend">
                <span><i className="op-legend-dot expert" /> 90%+ Expert</span>
                <span><i className="op-legend-dot advanced" /> 75%+ Advanced</span>
                <span><i className="op-legend-dot applied" /> 60%+ Applied</span>
              </div>

              {hasMoreSkills && (
                <button
                  type="button"
                  className="op-btn op-btn-secondary op-btn-sm"
                  onClick={() => setIsSkillsExpanded((prev) => !prev)}
                >
                  {isSkillsExpanded ? <ChevronUp size={14} className="op-red-icon" /> : <ChevronDown size={14} className="op-red-icon" />}
                  <span>{isSkillsExpanded ? 'Collapse' : `View All (${filteredSkills.length})`}</span>
                </button>
              )}
            </div>

            <div className="op-filter-strip op-reveal" role="tablist" aria-label="Skill categories">
              {Object.entries(SKILL_CATEGORIES).map(([key, label]) => {
                const count = skillCategoryCounts[key] || 0;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === key}
                    className={`op-filter-pill ${activeCategory === key ? 'is-active' : ''}`}
                    onClick={() => setActiveCategory(key)}
                  >
                    <span>{label}</span>
                    <span className="op-filter-count">{count}</span>
                  </button>
                );
              })}
            </div>

            {filteredSkills.length === 0 ? (
              <div className="op-empty op-glass">
                <Cpu size={30} className="op-red-icon" />
                <h4>No technologies matching &ldquo;{skillSearch}&rdquo;</h4>
                <p>Try another framework keyword or reset your filters.</p>
                <button
                  type="button"
                  className="op-btn op-btn-secondary op-btn-sm"
                  onClick={() => { setSkillSearch(''); setActiveCategory('all'); }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="op-skills-grid">
                  {displayedSkills.map((skill) => {
                    const brandColor = skill.color_theme || getTechBrandColor(skill.name) || '#ef3434';
                    const pct = Math.min(100, Math.max(0, skill.percentage ?? 85));
                    const activeTicks = Math.round((pct / 100) * 10);
                    const catLabel = SKILL_CATEGORIES[skill.category] || (skill.category || 'General').replace(/_/g, ' ');

                    return (
                      <button
                        key={skill.id}
                        type="button"
                        className="op-skill-card op-glass"
                        style={{ '--brand-color': brandColor }}
                        onMouseMove={handleSpotlightMove}
                        onClick={() => setSelectedSkill(skill)}
                      >
                        <span className="op-skill-stripe" style={{ backgroundColor: brandColor }} />

                        <div className="op-skill-head">
                          <div className="op-skill-identity">
                            <span
                              className="op-skill-icon"
                              style={{ borderColor: `${brandColor}44`, background: `${brandColor}14` }}
                            >
                              {skill.logo_url ? (
                                <img src={skill.logo_url} alt={skill.name} />
                              ) : (
                                <TechBrandIcon name={skill.name} size={19} />
                              )}
                            </span>
                            <div className="op-skill-names">
                              <span className="op-skill-name">{skill.name}</span>
                              <span className="op-skill-cat">{catLabel}</span>
                            </div>
                          </div>
                          {skill.proficiency && (
                            <span
                              className="op-skill-badge"
                              style={{ borderColor: `${brandColor}55`, color: brandColor }}
                            >
                              {skill.proficiency}
                            </span>
                          )}
                        </div>

                        <div className="op-meter-row">
                          <div className="op-meter" aria-hidden="true">
                            {Array.from({ length: 10 }).map((_, i) => (
                              <span
                                key={i}
                                className={`op-tick ${i < activeTicks ? 'is-on' : ''}`}
                                style={i < activeTicks ? {
                                  backgroundColor: brandColor,
                                  boxShadow: `0 0 6px ${brandColor}99`
                                } : undefined}
                              />
                            ))}
                          </div>
                          <span className="op-pct" style={{ color: brandColor }}>{pct}%</span>
                        </div>

                        <span className="op-skill-hint" style={{ color: brandColor }}>
                          Inspect specs <ArrowUpRight size={12} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {hasMoreSkills && (
                  <div className="op-expand-banner op-glass op-reveal">
                    <div className="op-expand-info">
                      <span className="op-expand-icon"><Layers size={20} className="op-red-icon" /></span>
                      <div>
                        <h4>
                          {isSkillsExpanded
                            ? `All ${filteredSkills.length} Technologies Expanded`
                            : `Explore Complete Stack (${filteredSkills.length} Technologies)`}
                        </h4>
                        <p>
                          {isSkillsExpanded
                            ? 'Click any skill card to inspect architecture notes and linked projects.'
                            : `Showing ${displayedSkills.length} of ${filteredSkills.length} matching technologies in preview.`}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`op-btn ${isSkillsExpanded ? 'op-btn-secondary' : 'op-btn-primary'} op-btn-sm`}
                      onClick={() => setIsSkillsExpanded((prev) => !prev)}
                      aria-expanded={isSkillsExpanded}
                    >
                      {isSkillsExpanded ? (
                        <><ChevronUp size={15} /> Show Less ({SKILL_PREVIEW_LIMIT})</>
                      ) : (
                        <><ChevronDown size={15} /> View More (+{filteredSkills.length - SKILL_PREVIEW_LIMIT})</>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* ── 03 / PROJECTS ──────────────────────────────────────────── */}
        <section id="projects" className="op-section">
          <div className="op-shell">
            <div className="op-sec-header op-reveal">
              <div>
                <div className="op-eyebrow mb-3">03 / Selected Work</div>
                <h2 className="op-sec-title">
                  Built with<br /><span className="op-red-text">intent.</span>
                </h2>
                <div className="op-red-rule" />
              </div>
              <p className="op-sec-lead">
                Production microservices, RAG engines, full-stack platforms, and applied ML systems. Select a card for architecture specs.
              </p>
            </div>

            {projects.length > 0 && (
              <div className="op-proj-toolbar op-reveal">
                <div className="op-filter-strip" role="group" aria-label="Filter projects">
                  {projectFilters.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      className={`op-filter-pill ${projectFilter === f.key ? 'is-active' : ''}`}
                      aria-pressed={projectFilter === f.key}
                      onClick={() => setProjectFilter(f.key)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <span className="op-count-label" aria-live="polite">
                  Showing {filteredProjects.length} of {projects.length} {projects.length === 1 ? 'project' : 'projects'}
                </span>
              </div>
            )}

            {filteredProjects.length === 0 ? (
              <div className="op-empty op-glass">
                <FolderGit2 size={30} className="op-red-icon" />
                <h4>No projects to display</h4>
                <p>
                  {projects.length === 0
                    ? 'Project architectures will appear here once added from the Admin Dashboard.'
                    : 'No projects match the active filter.'}
                </p>
                {projectFilter !== 'all' && (
                  <button
                    type="button"
                    className="op-btn op-btn-secondary op-btn-sm"
                    onClick={() => setProjectFilter('all')}
                  >
                    Show All Projects
                  </button>
                )}
              </div>
            ) : (
              <div className="op-proj-grid">
                {filteredProjects.map((project, idx) => (
                  <article
                    key={project.id}
                    className="op-proj-card op-glass"
                    onMouseMove={handleSpotlightMove}
                    onClick={() => setSelectedProject(project)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProject(project);
                      }
                    }}
                  >
                    <div className="op-proj-media">
                      {project.image_url ? (
                        <img src={project.image_url} alt={project.title} className="op-proj-img" loading="lazy" />
                      ) : (
                        <div className="op-proj-art">
                          <span className="op-proj-art-kicker">SYSTEM ARCHITECTURE // {String(idx + 1).padStart(2, '0')}</span>
                          <Cpu size={28} className="op-red-icon" />
                          <span className="op-proj-art-name">{project.title}</span>
                        </div>
                      )}
                      <div className="op-proj-scrim" aria-hidden="true" />
                      <div className="op-proj-badges">
                        <span className="op-proj-idx">{String(idx + 1).padStart(2, '0')}</span>
                        {project.demo_url ? (
                          <span className="op-status-chip is-live">
                            <span className="op-dot-green" /> LIVE
                          </span>
                        ) : (
                          <span className="op-status-chip is-code">
                            <GitBranch size={10} /> ARCH
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="op-proj-body">
                      <div className="op-proj-title-row">
                        <h3>{project.title}</h3>
                        <ArrowUpRight size={18} className="op-proj-arrow" aria-hidden="true" />
                      </div>

                      <p className="op-proj-desc">{project.description}</p>

                      {project.tech_stack_list?.length > 0 && (
                        <div className="op-tech-row">
                          {project.tech_stack_list.slice(0, 4).map((tech, i) => (
                            <span key={i} className="op-tech-tag">
                              <TechBrandIcon name={tech} size={12} />
                              <span>{tech}</span>
                            </span>
                          ))}
                          {project.tech_stack_list.length > 4 && (
                            <span className="op-tech-more">+{project.tech_stack_list.length - 4}</span>
                          )}
                        </div>
                      )}

                      <div className="op-proj-footer" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="op-proj-spec-btn"
                        >
                          <Info size={13} />
                          <span>Inspect Specs</span>
                        </button>
                        <div className="op-proj-links">
                          {project.github_url && (
                            <a
                              href={project.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="op-icon-btn"
                              aria-label={`${project.title} GitHub repository`}
                              title="View Source (GitHub)"
                            >
                              <Github size={14} />
                            </a>
                          )}
                          {project.demo_url && (
                            <a
                              href={project.demo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="op-icon-btn is-accent"
                              aria-label={`${project.title} live demo`}
                              title="Open Live Demo"
                            >
                              <ExternalLink size={14} />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── 04 / WORK HISTORY (TIMELINE) ───────────────────────────── */}
        <section id="experience" className="op-section op-section-alt">
          <div className="op-shell">
            <div className="op-sec-header op-reveal">
              <div>
                <div className="op-eyebrow mb-3">04 / Direction &amp; Career</div>
                <h2 className="op-sec-title">
                  Always<br /><span className="op-red-text">in progress.</span>
                </h2>
                <div className="op-red-rule" />
              </div>
              <p className="op-sec-lead">
                Professional progression through machine learning, backend engineering, and production AI systems.
              </p>
            </div>

            {experiences.length === 0 ? (
              <div className="op-empty op-glass">
                <Briefcase size={30} className="op-red-icon" />
                <h4>Work history coming soon</h4>
                <p>Entries will appear here once added from the Admin Dashboard.</p>
              </div>
            ) : (
              <div className="op-timeline" ref={timelineWrapRef}>
                <div className="op-timeline-rail" aria-hidden="true">
                  <span className="op-timeline-fill" />
                </div>

                {experiences.map((exp) => {
                  const { startLabel, endLabel, durationLabel } = formatDateRange(exp);
                  return (
                    <div key={exp.id} className="op-exp-row op-reveal">
                      <div className="op-exp-date">
                        <span className="op-exp-end">{endLabel}</span>
                        {durationLabel && <span className="op-exp-dur">{durationLabel}</span>}
                        <span className="op-exp-start">{startLabel}</span>
                      </div>

                      <div className="op-exp-node-col" aria-hidden="true">
                        <span className={`op-exp-node ${exp.is_current ? 'is-current' : ''}`} />
                      </div>

                      <article className="op-exp-card op-glass" onMouseMove={handleSpotlightMove}>
                        <div className="op-exp-mobile-date">
                          <span>{startLabel} — {endLabel}</span>
                          {durationLabel && <span className="op-exp-dur">{durationLabel}</span>}
                        </div>

                        {exp.is_current && (
                          <div className="op-current-tag">
                            <span className="op-dot-red" />
                            <span>CURRENT ROLE</span>
                          </div>
                        )}

                        <div className="op-exp-top">
                          <div className="op-company-avatar">
                            {exp.company?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                          <div className="op-exp-meta">
                            <h3>{exp.role}</h3>
                            <div className="op-exp-company-line">
                              <Building2 size={12} />
                              <span className="op-exp-company">{exp.company}</span>
                              {exp.location && (
                                <>
                                  <span className="op-sep">·</span>
                                  <MapPin size={11} />
                                  <span>{exp.location}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {exp.description_points?.length > 0 && (
                          <ul className="op-exp-bullets">
                            {exp.description_points.map((pt, pIdx) => (
                              <li key={pIdx}>
                                <span className="op-bullet-dot" aria-hidden="true" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </article>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ── 05 / LATEST ARTICLES ───────────────────────────────────── */}
        {blogs.length > 0 && (
          <section id="insights" className="op-section">
            <div className="op-shell">
              <div className="op-sec-header op-reveal">
                <div>
                  <div className="op-eyebrow mb-3">05 / Engineering Publications</div>
                  <h2 className="op-sec-title">
                    Latest<br /><span className="op-red-text">articles.</span>
                  </h2>
                  <div className="op-red-rule" />
                </div>
                <p className="op-sec-lead">
                  Deep dives on RAG pipelines, agentic AI workflows, and distributed backend architecture.
                </p>
              </div>

              <div className="op-ins-grid">
                {blogs.map((blog) => {
                  const readTime = getReadTime(blog.content);
                  const dateStr = formatBlogDate(blog.created_at);
                  const primaryTag = blog.tags_list?.[0] || 'Technical';

                  return (
                    <article key={blog.id} className="op-ins-card op-glass" onMouseMove={handleSpotlightMove}>
                      <Link to={`/blogs/${blog.slug}`} className="op-ins-media">
                        {blog.cover_image_url ? (
                          <img src={blog.cover_image_url} alt={blog.title} loading="lazy" />
                        ) : (
                          <div className="op-ins-placeholder">
                            <BookOpenText size={26} className="op-red-icon" />
                          </div>
                        )}
                        <div className="op-proj-scrim" aria-hidden="true" />
                        <span className="op-ins-tag-pill">{primaryTag}</span>
                      </Link>

                      <div className="op-ins-body">
                        <div className="op-ins-meta">
                          {dateStr && <span><Calendar size={11} /> {dateStr}</span>}
                          <span className="op-meta-sep" />
                          <span><Clock size={11} /> {readTime} read</span>
                        </div>

                        <h3>
                          <Link to={`/blogs/${blog.slug}`}>{blog.title}</Link>
                        </h3>

                        <p className="op-ins-excerpt">{blog.excerpt}</p>

                        <div className="op-ins-footer">
                          <div className="op-ins-tags">
                            {blog.tags_list?.slice(0, 2).map((tag, i) => (
                              <span key={i} className="op-tech-tag">#{tag}</span>
                            ))}
                          </div>
                          <Link to={`/blogs/${blog.slug}`} className="op-ins-read">
                            Read <ArrowRight size={12} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="op-center-cta op-reveal">
                <Link to="/blogs" className="op-btn op-btn-secondary">
                  <BookOpenText size={15} /> View All Articles
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ── 06 / CONTACT ───────────────────────────────────────────── */}
        <section id="contact" className={`op-section ${blogs.length > 0 ? 'op-section-alt' : ''}`}>
          <div className="op-contact-glow" aria-hidden="true" />
          <div className="op-shell">
            <div className="op-sec-header op-reveal">
              <div>
                <div className="op-eyebrow mb-3">{blogs.length > 0 ? '06' : '05'} / Start A Conversation</div>
                <h2 className="op-sec-title op-contact-display">
                  Have a good<br /><span className="op-red-text">problem?</span>
                </h2>
              </div>
              <p className="op-sec-lead">
                Open to opportunities, collaborations, and conversations around AI/ML, agentic systems, and backend engineering. Compose an inquiry below to launch your email client or copy the formatted message.
              </p>
            </div>

            <div className="op-contact-grid">
              <div className="op-contact-info op-glass op-reveal" onMouseMove={handleSpotlightMove}>
                <div className="op-card-kicker">
                  <span className="op-dot-red" />
                  <span>DIRECT CHANNELS</span>
                </div>
                <p className="op-contact-copy">
                  Reach out directly via email or social links — or drop your project specs in the form for a fast response.
                </p>

                <div className="op-contact-list">
                  {profile?.email && (
                    <div className="op-contact-item">
                      <a href={`mailto:${profile.email}`} className="op-contact-link">
                        <Mail size={15} className="op-red-icon" />
                        <span>{profile.email}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(profile.email)}
                        className="op-icon-btn"
                        aria-label="Copy email address"
                        title="Copy email"
                      >
                        {copiedEmail ? <Check size={14} className="op-green-icon" /> : <Copy size={14} />}
                      </button>
                    </div>
                  )}
                  {profile?.location && (
                    <div className="op-contact-item">
                      <span className="op-contact-link">
                        <MapPin size={15} className="op-red-icon" />
                        <span>{profile.location}</span>
                      </span>
                    </div>
                  )}
                </div>

                <div className="op-social-row">
                  {profile?.github_url && (
                    <a
                      href={profile.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="op-social-circle"
                      aria-label="GitHub"
                    >
                      <Github size={16} />
                    </a>
                  )}
                  {profile?.linkedin_url && (
                    <a
                      href={profile.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="op-social-circle"
                      aria-label="LinkedIn"
                    >
                      <ExternalLink size={15} />
                    </a>
                  )}
                  {profile?.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="op-social-circle"
                      aria-label="Email"
                    >
                      <Mail size={15} />
                    </a>
                  )}
                </div>
              </div>

              <form onSubmit={handleContactSubmit} className="op-contact-form op-glass op-reveal" noValidate>
                {contactStatus.message && (
                  <div
                    role="alert"
                    className={`op-alert ${contactStatus.type === 'success' ? 'is-success' : 'is-error'}`}
                  >
                    <div className="op-alert-top">
                      {contactStatus.type === 'success' ? <CheckCircle2 size={16} /> : <Info size={16} />}
                      <span>{contactStatus.message}</span>
                    </div>
                    {contactStatus.type === 'success' && preparedMessage && (
                      <div className="op-alert-actions">
                        <a
                          href={preparedMessage.mailtoUrl}
                          className="op-btn op-btn-primary op-btn-sm"
                        >
                          <Mail size={13} /> Open Email Client
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyPreparedMessage}
                          className="op-btn op-btn-secondary op-btn-sm"
                        >
                          <Copy size={13} /> Copy Message
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="op-form-row">
                  <div className="op-field">
                    <label htmlFor="op-name">Name *</label>
                    <input
                      id="op-name"
                      type="text"
                      required
                      placeholder="e.g. Omkar Pardeshi"
                      value={contactData.name}
                      onChange={(e) => setContactData((prev) => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="op-field">
                    <label htmlFor="op-email">Email Address *</label>
                    <input
                      id="op-email"
                      type="email"
                      required
                      placeholder="e.g. name@company.com"
                      value={contactData.email}
                      onChange={(e) => setContactData((prev) => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="op-field">
                  <label htmlFor="op-subject">Subject Topic</label>
                  <input
                    id="op-subject"
                    type="text"
                    placeholder="e.g. AI Workflow Collaboration / Role Inquiry"
                    value={contactData.subject}
                    onChange={(e) => setContactData((prev) => ({ ...prev, subject: e.target.value }))}
                  />
                </div>

                <div className="op-field">
                  <label htmlFor="op-message">Message Details *</label>
                  <textarea
                    id="op-message"
                    rows={5}
                    required
                    placeholder="Share a quick overview of your problem, timeline, or idea..."
                    value={contactData.message}
                    onChange={(e) => setContactData((prev) => ({ ...prev, message: e.target.value }))}
                  />
                </div>

                <button type="submit" className="op-btn op-btn-primary op-btn-block">
                  <Send size={15} /> Prepare &amp; Send Inquiry
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>

      {/* ── PROJECT SPEC SHEET MODAL (Rendered outside .op-portfolio) ── */}
      {selectedProject && (
        <div
          className="op-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="op-proj-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProject(null);
          }}
        >
          <div className="op-modal" onClick={(e) => e.stopPropagation()}>
            <div className="op-modal-header">
              <span className="op-modal-kicker">
                <Zap size={13} className="op-red-icon" /> SYSTEM ARCHITECTURE SPEC SHEET
              </span>
              <button
                type="button"
                className="op-modal-close"
                onClick={() => setSelectedProject(null)}
                aria-label="Close spec sheet"
              >
                <X size={17} />
              </button>
            </div>

            <div className="op-modal-body" data-lenis-prevent="true">
              {selectedProject.image_url && (
                <div className="op-modal-cover">
                  <img src={selectedProject.image_url} alt={selectedProject.title} />
                  <div className="op-proj-scrim" aria-hidden="true" />
                </div>
              )}

              <h2 id="op-proj-modal-title" className="op-modal-title">{selectedProject.title}</h2>

              {selectedProject.tech_stack_list?.length > 0 && (
                <div className="op-modal-box">
                  <span className="op-modal-label">
                    <Cpu size={13} className="op-red-icon" /> IMPLEMENTED TECHNOLOGIES
                  </span>
                  <div className="op-modal-tags">
                    {selectedProject.tech_stack_list.map((tech, i) => (
                      <span key={i} className="op-modal-tech-pill">
                        <TechBrandIcon name={tech} size={15} />
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="op-modal-box">
                <span className="op-modal-label">
                  <Info size={13} className="op-red-icon" /> ARCHITECTURE &amp; SPECS
                </span>
                <div className="op-markdown">
                  <MarkdownRenderer content={selectedProject.long_description || selectedProject.description} />
                </div>
              </div>
            </div>

            <div className="op-modal-footer">
              <span className="op-esc-hint">Press <kbd>ESC</kbd> to close</span>
              {projects.length > 1 && (() => {
                const curIdx = projects.findIndex((p) => p.id === selectedProject.id);
                const prevProj = projects[(curIdx - 1 + projects.length) % projects.length];
                const nextProj = projects[(curIdx + 1) % projects.length];
                return (
                  <div className="op-modal-nav">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(prevProj)}
                      className="op-icon-btn"
                      title={`Previous: ${prevProj.title}`}
                      aria-label="Previous project"
                    >
                      <ArrowLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(nextProj)}
                      className="op-icon-btn"
                      title={`Next: ${nextProj.title}`}
                      aria-label="Next project"
                    >
                      <ArrowRight size={14} />
                    </button>
                  </div>
                );
              })()}
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="op-btn op-btn-secondary op-btn-sm"
              >
                <X size={14} /> Close
              </button>
              {selectedProject.github_url && (
                <a
                  href={selectedProject.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="op-btn op-btn-secondary op-btn-sm"
                >
                  <Github size={14} /> Source Code
                </a>
              )}
              {selectedProject.demo_url && (
                <a
                  href={selectedProject.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="op-btn op-btn-primary op-btn-sm"
                >
                  <ExternalLink size={14} /> Live Demo
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── SKILL DETAIL MODAL ───────────────────────────────────────── */}
      {selectedSkill && (() => {
        const brandColor = selectedSkill.color_theme || getTechBrandColor(selectedSkill.name) || '#ef3434';
        const pct = Math.min(100, Math.max(0, selectedSkill.percentage ?? 85));
        const activeTicks = Math.round((pct / 100) * 10);
        const catLabel = SKILL_CATEGORIES[selectedSkill.category] || (selectedSkill.category || 'General').replace(/_/g, ' ');
        const desc = selectedSkill.description?.trim() || `### Overview & Architecture
**${selectedSkill.name}** is a core technology in my engineering stack, utilized for building scalable, high-throughput systems and modular components.

### Core Competencies
- **Production Implementation:** Architecting, debugging, and maintaining reliable solutions with ${selectedSkill.name}.
- **System Integration:** Seamless integration with REST APIs, vector/relational databases, and background workers.
- **Performance & Tooling:** Tuned for low latency, observability, and automated CI/CD workflows.`;

        const relatedProjects = projects.filter(
          (p) => p.tech_stack_list?.some((t) => t?.toLowerCase() === selectedSkill.name?.toLowerCase())
            || p.tech_stack?.toLowerCase().includes(selectedSkill.name?.toLowerCase())
        );

        return (
          <div
            className="op-modal-backdrop is-top"
            role="dialog"
            aria-modal="true"
            aria-labelledby="op-skill-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedSkill(null);
            }}
          >
            <div
              className="op-modal op-modal-sm"
              style={{ '--brand-color': brandColor, borderColor: `${brandColor}99` }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="op-skill-modal-glow"
                style={{ background: `radial-gradient(circle, ${brandColor}33 0%, transparent 70%)` }}
                aria-hidden="true"
              />
              <div className="op-modal-header" style={{ borderBottomColor: `${brandColor}35` }}>
                <span className="op-modal-kicker">
                  <Sparkles size={13} style={{ color: brandColor }} /> SKILL SPECIFICATION
                </span>
                <button
                  type="button"
                  className="op-modal-close"
                  onClick={() => setSelectedSkill(null)}
                  aria-label="Close skill specification"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="op-modal-body" data-lenis-prevent="true">
                <div className="op-skill-hero" style={{ borderColor: `${brandColor}35` }}>
                  <div
                    className="op-skill-hero-logo"
                    style={{ borderColor: brandColor, background: `${brandColor}1a` }}
                  >
                    {selectedSkill.logo_url ? (
                      <img src={selectedSkill.logo_url} alt={selectedSkill.name} />
                    ) : (
                      <TechBrandIcon name={selectedSkill.name} size={34} />
                    )}
                  </div>
                  <div className="op-skill-hero-meta">
                    <div className="op-skill-hero-badges">
                      <span className="op-tech-tag">{catLabel}</span>
                      {selectedSkill.proficiency && (
                        <span
                          className="op-skill-badge"
                          style={{ borderColor: `${brandColor}66`, color: brandColor, background: `${brandColor}14` }}
                        >
                          {selectedSkill.proficiency}
                        </span>
                      )}
                    </div>
                    <h2 id="op-skill-modal-title" className="op-modal-title">{selectedSkill.name}</h2>
                    <div className="op-skill-quick-stats">
                      <span><Award size={12} style={{ color: brandColor }} /> {pct}% Proficiency</span>
                      {relatedProjects.length > 0 && (
                        <span><Layers size={12} style={{ color: brandColor }} /> {relatedProjects.length} Linked {relatedProjects.length === 1 ? 'Project' : 'Projects'}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="op-modal-box">
                  <div className="op-modal-meter-top">
                    <span className="op-modal-label">
                      <Award size={13} style={{ color: brandColor }} /> PROFICIENCY LEVEL
                    </span>
                    <span className="op-pct-lg" style={{ color: brandColor }}>{pct}%</span>
                  </div>
                  <div className="op-meter op-meter-lg" aria-hidden="true">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <span
                        key={i}
                        className={`op-tick ${i < activeTicks ? 'is-on' : ''}`}
                        style={i < activeTicks ? {
                          backgroundColor: brandColor,
                          boxShadow: `0 0 8px ${brandColor}99`
                        } : undefined}
                      />
                    ))}
                  </div>
                </div>

                <div className="op-modal-box">
                  <span className="op-modal-label">
                    <Info size={13} style={{ color: brandColor }} /> DESCRIPTION &amp; PRACTICAL APPLICATION
                  </span>
                  <div className="op-markdown">
                    <MarkdownRenderer content={desc} />
                  </div>
                </div>

                {relatedProjects.length > 0 && (
                  <div className="op-modal-box">
                    <span className="op-modal-label">
                      <Layers size={13} style={{ color: brandColor }} /> FEATURED IN PROJECTS ({relatedProjects.length})
                    </span>
                    <div className="op-related-list">
                      {relatedProjects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className="op-related-item"
                          onClick={() => {
                            setSelectedSkill(null);
                            setSelectedProject(p);
                          }}
                        >
                          <Zap size={14} style={{ color: brandColor, flexShrink: 0 }} />
                          <div className="op-related-copy">
                            <strong>{p.title}</strong>
                            {p.tech_stack && <span>{p.tech_stack}</span>}
                          </div>
                          <ArrowRight size={14} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="op-modal-footer">
                <span className="op-esc-hint">Press <kbd>ESC</kbd> to close</span>
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  className="op-btn op-btn-primary op-btn-sm"
                >
                  <X size={14} /> Close Overview
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Circular SVG Scroll-Progress Back-to-Top Button ──────────── */}
      <button
        ref={backTopRef}
        type="button"
        className="op-back-top"
        aria-label="Back to top"
        title="Back to top"
        onClick={() => {
          if (window.lenis) {
            window.lenis.scrollTo(0, { duration: reducedMotion ? 0 : 1.05 });
          } else {
            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
          }
        }}
      >
        <svg viewBox="0 0 46 46" className="op-back-ring" aria-hidden="true">
          <circle cx="23" cy="23" r="20" className="op-ring-track" />
          <circle
            ref={progressCircleRef}
            cx="23"
            cy="23"
            r="20"
            className="op-ring-fill"
            strokeDasharray={2 * Math.PI * 20}
            strokeDashoffset={2 * Math.PI * 20}
          />
        </svg>
        <ArrowUp size={16} />
      </button>

      {/* ── Toast Notification ───────────────────────────────────────── */}
      {toast && (
        <div className="op-toast" role="status" aria-live="polite">
          <CheckCircle2 size={14} className="op-green-icon" />
          <span>{toast}</span>
        </div>
      )}

      <style>{OP_STYLES}</style>
    </>
  );
};

/* ── Scoped Styles (Obsidian & Crimson + Light-Theme Support) ──────────── */

const OP_STYLES = `
  .op-portfolio,
  .op-modal-backdrop,
  .op-toast,
  .op-back-top,
  .op-loader-screen {
    --op-bg: #090909;
    --op-bg-alt: #0d0a0b;
    --op-panel: rgba(17, 15, 16, 0.72);
    --op-panel-solid: #111011;
    --op-border: rgba(255, 255, 255, 0.10);
    --op-border-soft: rgba(255, 255, 255, 0.06);
    --op-red: #ef3434;
    --op-red-soft: #f06b6b;
    --op-red-deep: #9f171d;
    --op-green: #10b981;
    --op-text: #f5f2f2;
    --op-text-2: #b9b1b1;
    --op-text-3: #837a7a;
    --op-font-sans: 'DM Sans', system-ui, -apple-system, sans-serif;
    --op-font-display: 'Space Grotesk', 'DM Sans', system-ui, sans-serif;
    --op-font-mono: 'DM Mono', ui-monospace, SFMono-Regular, monospace;
    --op-shadow: 0 24px 60px -20px rgba(0, 0, 0, 0.85);
    --op-scrim: linear-gradient(180deg, rgba(9, 9, 9, 0.05) 0%, rgba(9, 9, 9, 0.85) 100%);
    font-family: var(--op-font-sans);
    color: var(--op-text);
  }

  /* Light-theme parity if the parent app toggles body.light-theme */
  body.light-theme .op-portfolio,
  body.light-theme .op-modal-backdrop,
  body.light-theme .op-toast,
  body.light-theme .op-back-top,
  body.light-theme .op-loader-screen {
    --op-bg: #faf9f9;
    --op-bg-alt: #f3eff0;
    --op-panel: rgba(255, 255, 255, 0.88);
    --op-panel-solid: #ffffff;
    --op-border: rgba(15, 23, 42, 0.11);
    --op-border-soft: rgba(15, 23, 42, 0.07);
    --op-red: #dc2626;
    --op-red-soft: #b91c1c;
    --op-red-deep: #991b1b;
    --op-text: #0f172a;
    --op-text-2: #475569;
    --op-text-3: #64748b;
    --op-shadow: 0 20px 45px -18px rgba(15, 23, 42, 0.14);
    --op-scrim: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(15, 23, 42, 0.55) 100%);
  }

  .op-portfolio {
    position: relative;
    background: var(--op-bg);
    overflow-x: clip;
    isolation: isolate;
  }
  .op-portfolio *,
  .op-modal-backdrop * {
    box-sizing: border-box;
    min-width: 0;
  }

  /* Loader */
  .op-loader-screen {
    min-height: 100vh;
    background: var(--op-bg);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }
  .op-loader-ring {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    border: 2px solid var(--op-border);
    border-top-color: var(--op-red);
    animation: opSpin 0.8s linear infinite;
  }
  .op-loader-text {
    font: 500 11px var(--op-font-mono);
    letter-spacing: 0.2em;
    color: var(--op-text-3);
    margin: 0;
  }

  /* Top Scroll Progress Bar */
  .op-scroll-progress {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    z-index: 99980;
    transform-origin: 0 50%;
    transform: scaleX(0);
    background: linear-gradient(90deg, #9f171d, #ef3434, #ff6b6b);
    box-shadow: 0 0 14px rgba(239, 52, 52, 0.55);
    pointer-events: none;
  }

  /* Atmospheric overlays */
  .op-grain {
    position: fixed;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    opacity: 0.032;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .op-grid-overlay {
    position: fixed;
    inset: 0;
    width: min(100%, 1260px);
    margin: 0 auto;
    padding: 0 24px;
    display: flex;
    justify-content: space-between;
    pointer-events: none;
    z-index: 0;
    opacity: 0.1;
  }
  .op-grid-overlay span {
    width: 1px;
    height: 100%;
    background: linear-gradient(to bottom, transparent, var(--op-text) 16%, var(--op-text) 84%, transparent);
  }

  /* Shared helpers */
  .op-shell {
    position: relative;
    z-index: 3;
    width: min(1160px, calc(100% - 48px));
    margin-inline: auto;
  }
  .op-glass {
    position: relative;
    overflow: hidden;
    background: var(--op-panel);
    border: 1px solid var(--op-border);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
  }
  .op-glass::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      360px circle at var(--mx, -500px) var(--my, -500px),
      rgba(239, 52, 52, 0.11),
      transparent 48%
    );
    opacity: 0;
    transition: opacity 0.35s ease;
    z-index: 0;
  }
  .op-glass:hover::before { opacity: 1; }
  .op-glass > * { position: relative; z-index: 1; }

  .op-eyebrow {
    font: 500 11px var(--op-font-mono);
    letter-spacing: 0.19em;
    text-transform: uppercase;
    color: var(--op-red-soft);
  }
  .mb-3 { margin-bottom: 14px; }
  .op-red-text { color: var(--op-red); }
  .op-red-icon { color: var(--op-red); flex-shrink: 0; }
  .op-green-icon { color: var(--op-green); flex-shrink: 0; }
  .op-red-rule {
    width: 88px;
    height: 1px;
    margin-top: 22px;
    background: linear-gradient(90deg, var(--op-red), transparent);
  }
  .op-dot-green {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--op-green);
    box-shadow: 0 0 10px var(--op-green);
    display: inline-block;
    animation: opPulse 2.2s ease-in-out infinite;
  }
  .op-dot-red {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--op-red);
    box-shadow: 0 0 10px var(--op-red);
    display: inline-block;
  }

  /* Buttons */
  .op-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 20px;
    border-radius: 999px;
    font: 600 13px var(--op-font-sans);
    text-decoration: none;
    cursor: pointer;
    border: 1px solid transparent;
    transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;
    white-space: nowrap;
  }
  .op-btn:disabled { opacity: 0.65; cursor: not-allowed; }
  .op-btn-sm { padding: 9px 15px; font-size: 12px; }
  .op-btn-block { width: 100%; }
  .op-btn-primary {
    background: var(--op-red);
    color: #ffffff;
    box-shadow: 0 8px 26px rgba(239, 52, 52, 0.24);
  }
  .op-btn-primary:hover:not(:disabled) {
    background: #ff4848;
    transform: translateY(-2px);
    box-shadow: 0 12px 32px rgba(239, 52, 52, 0.36);
  }
  .op-btn-secondary {
    background: transparent;
    color: var(--op-text);
    border-color: var(--op-border);
  }
  .op-btn-secondary:hover:not(:disabled) {
    border-color: var(--op-red);
    background: rgba(239, 52, 52, 0.09);
    transform: translateY(-2px);
  }
  .op-btn-ghost {
    background: rgba(255, 255, 255, 0.03);
    color: var(--op-text);
    border-color: var(--op-border);
  }
  .op-btn-ghost:hover:not(:disabled) {
    border-color: var(--op-red);
    background: rgba(239, 52, 52, 0.08);
    transform: translateY(-2px);
  }

  /* Scroll Reveal */
  .op-reveal {
    opacity: 0;
    transform: translateY(22px);
    transition: opacity 0.72s ease, transform 0.72s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .op-reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  /* ── HERO ─────────────────────────────────────────────────────── */
  .op-hero {
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    padding: clamp(104px, 12vw, 136px) 0 78px;
    overflow: hidden;
    background:
      radial-gradient(ellipse at 78% 28%, rgba(171, 24, 31, 0.26), transparent 36%),
      radial-gradient(ellipse at 14% 82%, rgba(108, 16, 21, 0.18), transparent 36%),
      var(--op-bg);
  }
  body.light-theme .op-hero {
    background:
      radial-gradient(ellipse at 78% 28%, rgba(220, 38, 38, 0.1), transparent 38%),
      radial-gradient(ellipse at 14% 82%, rgba(220, 38, 38, 0.06), transparent 36%),
      var(--op-bg);
  }
  .op-neural-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
  }
  .op-orb {
    position: absolute;
    width: clamp(260px, 34vw, 430px);
    height: clamp(260px, 34vw, 430px);
    right: -2%;
    top: 14%;
    border: 1px solid rgba(239, 52, 52, 0.18);
    border-radius: 50%;
    box-shadow: 0 0 90px rgba(190, 25, 35, 0.12), inset 0 0 80px rgba(190, 25, 35, 0.08);
    animation: opFloat 10s ease-in-out infinite;
    pointer-events: none;
    z-index: 0;
    opacity: 0.72;
  }
  .op-orb::before, .op-orb::after {
    content: '';
    position: absolute;
    inset: 12%;
    border: 1px solid rgba(239, 52, 52, 0.2);
    border-radius: 50%;
    transform: rotateX(65deg) rotateZ(-25deg);
  }
  .op-orb::after {
    inset: 25%;
    transform: rotateX(65deg) rotateZ(35deg);
  }
  .op-orb-core {
    position: absolute;
    width: 26%;
    height: 26%;
    border-radius: 50%;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: radial-gradient(circle at 35% 30%, #ff8585, #c51f2a 38%, #3a0c10 78%);
    box-shadow: 0 0 65px rgba(239, 52, 52, 0.48);
  }
  .op-hero-scrim {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
    background:
      linear-gradient(90deg, var(--op-bg) 0%, rgba(9, 9, 9, 0.56) 55%, rgba(9, 9, 9, 0.42) 100%),
      linear-gradient(0deg, var(--op-bg) 0%, transparent 24%);
  }
  body.light-theme .op-hero-scrim {
    background:
      linear-gradient(90deg, rgba(250, 249, 249, 0.92) 0%, rgba(250, 249, 249, 0.55) 55%, rgba(250, 249, 249, 0.35) 100%),
      linear-gradient(0deg, var(--op-bg) 0%, transparent 22%);
  }

  .op-hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.16fr) minmax(0, 0.84fr);
    gap: clamp(32px, 4.5vw, 56px);
    align-items: center;
  }
  .op-hero-left { display: flex; flex-direction: column; align-items: flex-start; gap: 0; }

  .op-status-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 22px;
  }
  .op-status-pill,
  .op-open-pill,
  .op-clock-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 5px 12px;
    border-radius: 999px;
    font: 500 10px var(--op-font-mono);
    letter-spacing: 0.12em;
    border: 1px solid var(--op-border);
    background: rgba(255, 255, 255, 0.03);
    color: var(--op-text-2);
  }
  .op-status-pill {
    border-color: rgba(16, 185, 129, 0.32);
    background: rgba(16, 185, 129, 0.08);
    color: var(--op-text);
  }

  .op-eyebrow-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
  }
  .op-eyebrow-rule { width: 28px; height: 1px; background: var(--op-red); flex-shrink: 0; }

  .op-hero-title {
    font-family: var(--op-font-display);
    font-size: clamp(3.15rem, 6.9vw, 6.15rem);
    font-weight: 700;
    line-height: 0.9;
    letter-spacing: -0.065em;
    text-transform: uppercase;
    margin: 0 0 22px;
    overflow-wrap: anywhere;
  }
  .op-title-line { display: block; }
  .op-title-dot { color: var(--op-text); }

  .op-role-bar {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    padding: 9px 15px;
    border-radius: 10px;
    margin-bottom: 20px;
    font: 500 13px var(--op-font-mono);
  }
  .op-role-prefix {
    color: var(--op-red-soft);
    font-size: 11px;
    letter-spacing: 0.14em;
    white-space: nowrap;
  }
  .op-typing-text { display: inline-flex; align-items: center; gap: 3px; color: var(--op-text); }
  .op-caret {
    width: 7px;
    height: 15px;
    background: var(--op-red);
    display: inline-block;
    animation: opBlink 0.95s steps(2, start) infinite;
  }

  .op-hero-bio {
    margin: 0 0 22px;
    font-size: clamp(1rem, 1.45vw, 1.12rem);
    line-height: 1.72;
    color: var(--op-text-2);
    max-width: 560px;
    font-weight: 400;
  }

  .op-hero-pillars {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 26px;
  }
  .op-micro-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 11px;
    border-radius: 999px;
    border: 1px solid var(--op-border);
    background: rgba(255, 255, 255, 0.025);
    font-size: 12px;
    color: var(--op-text);
  }

  .op-hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 26px;
  }

  .op-hero-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .op-meta-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 11px;
    border-radius: 8px;
    font: 400 11.5px var(--op-font-mono);
    color: var(--op-text-2);
    border: 1px solid var(--op-border);
    background: rgba(255, 255, 255, 0.02);
    text-decoration: none;
  }
  .op-meta-btn {
    cursor: pointer;
    transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease;
  }
  .op-meta-btn:hover {
    border-color: var(--op-red);
    color: var(--op-text);
    background: rgba(239, 52, 52, 0.08);
  }

  .op-scroll-cue {
    position: absolute;
    right: 32px;
    bottom: 28px;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 12px;
    font: 400 10px var(--op-font-mono);
    letter-spacing: 0.16em;
    color: var(--op-text-3);
  }
  .op-scroll-line { width: 42px; height: 1px; background: rgba(239, 52, 52, 0.65); }

  /* ── TERMINAL ─────────────────────────────────────────────────── */
  .op-terminal-wrap { display: flex; flex-direction: column; gap: 12px; width: 100%; }
  .op-terminal {
    border-radius: 18px;
    height: 360px;
    display: flex;
    flex-direction: column;
    box-shadow: var(--op-shadow);
    border-color: rgba(239, 52, 52, 0.26);
    background: #060608;
    cursor: text;
  }
  body.light-theme .op-terminal { background: #141213; color: #f5f2f2; }
  .op-terminal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 11px 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(159, 23, 29, 0.12);
    flex-shrink: 0;
  }
  .op-terminal-dots { display: flex; gap: 6px; }
  .op-terminal-dots .dot { width: 9px; height: 9px; border-radius: 50%; display: block; }
  .op-terminal-dots .red { background: #ef3434; }
  .op-terminal-dots .yellow { background: #eab308; }
  .op-terminal-dots .green { background: #10b981; }
  .op-terminal-title {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font: 500 11px var(--op-font-mono);
    color: #c8c0c0;
    letter-spacing: 0.04em;
  }
  .op-terminal-live {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font: 500 9.5px var(--op-font-mono);
    letter-spacing: 0.1em;
    color: #10b981;
  }
  .op-terminal-body {
    flex: 1;
    overflow-y: auto;
    padding: 15px 16px;
    display: flex;
    flex-direction: column;
    gap: 9px;
    font: 400 12px/1.55 var(--op-font-mono);
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: rgba(239, 52, 52, 0.5) transparent;
  }
  .op-terminal-cmd-row, .op-terminal-form {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .op-terminal-prompt { color: #ef3434; font-weight: 500; }
  .op-terminal-cmd { color: #ffffff; }
  .op-terminal-out {
    margin: 0;
    color: #bdb4b4;
    white-space: pre-wrap;
    word-break: break-word;
    font: inherit;
  }
  .op-terminal-input {
    flex: 1;
    background: transparent;
    border: 0;
    outline: 0;
    color: #ffffff;
    font: inherit;
    padding: 0;
  }
  .op-terminal-input::placeholder { color: #6e6565; }
  .op-terminal-chips {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    padding: 9px 12px;
    border-radius: 12px;
    border: 1px solid var(--op-border);
    background: var(--op-panel);
  }
  .op-chips-label {
    font: 500 9.5px var(--op-font-mono);
    letter-spacing: 0.14em;
    color: var(--op-text-3);
  }
  .op-chips-list { display: flex; flex-wrap: wrap; gap: 6px; }
  .op-chip-btn {
    padding: 4px 9px;
    border-radius: 6px;
    border: 1px solid rgba(239, 52, 52, 0.28);
    background: rgba(239, 52, 52, 0.08);
    color: var(--op-text-2);
    font: 500 11px var(--op-font-mono);
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .op-chip-btn:hover {
    background: var(--op-red);
    border-color: var(--op-red);
    color: #ffffff;
    transform: translateY(-1px);
  }

  /* ── MARQUEE TICKER ───────────────────────────────────────────── */
  .op-ticker {
    position: relative;
    z-index: 3;
    border-block: 1px solid var(--op-border-soft);
    background: var(--op-bg-alt);
    padding: 17px 0;
    overflow: hidden;
  }
  .op-ticker-track {
    display: flex;
    width: max-content;
    animation: opTicker 30s linear infinite;
    will-change: transform;
  }
  .op-ticker:hover .op-ticker-track { animation-play-state: paused; }
  .op-ticker-word {
    padding: 0 26px;
    white-space: nowrap;
    font: 500 11.5px var(--op-font-mono);
    letter-spacing: 0.19em;
    text-transform: uppercase;
    color: var(--op-text-3);
  }
  .op-ticker-word b { color: var(--op-red); margin-right: 22px; }

  /* ── SECTIONS ─────────────────────────────────────────────────── */
  .op-section {
    position: relative;
    padding: clamp(72px, 8.5vw, 112px) 0;
    border-top: 1px solid var(--op-border-soft);
    scroll-margin-top: 76px;
  }
  .op-section-alt { background: var(--op-bg-alt); }

  .op-sec-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 32px;
    margin-bottom: 44px;
    padding-bottom: 28px;
    border-bottom: 1px solid var(--op-border-soft);
  }
  .op-sec-title {
    margin: 0;
    font-family: var(--op-font-display);
    font-size: clamp(2.35rem, 5.2vw, 4.35rem);
    font-weight: 700;
    line-height: 0.94;
    letter-spacing: -0.055em;
    overflow-wrap: anywhere;
  }
  .op-sec-lead {
    margin: 0;
    max-width: 440px;
    color: var(--op-text-2);
    font-size: 15.5px;
    line-height: 1.72;
    text-align: right;
  }

  /* ── ABOUT ────────────────────────────────────────────────────── */
  .op-kpi-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 20px;
  }
  .op-kpi-card {
    border-radius: 16px;
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .op-kpi-val {
    font-family: var(--op-font-display);
    font-size: 2rem;
    font-weight: 700;
    letter-spacing: -0.04em;
    color: var(--op-text);
    line-height: 1;
  }
  .op-kpi-label {
    font: 500 10.5px var(--op-font-mono);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--op-text-3);
  }

  .op-about-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
    gap: 20px;
    align-items: start;
  }
  .op-bio-card {
    border-radius: 20px;
    padding: clamp(24px, 3vw, 36px);
  }
  .op-card-kicker {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font: 500 10.5px var(--op-font-mono);
    letter-spacing: 0.16em;
    color: var(--op-red-soft);
    margin-bottom: 18px;
  }
  .op-about-stack { display: flex; flex-direction: column; gap: 16px; }

  .op-pillars-box { border-radius: 20px; }
  .op-pillars-head {
    padding: 16px 20px 12px;
    border-bottom: 1px solid var(--op-border-soft);
    font: 500 10.5px var(--op-font-mono);
    letter-spacing: 0.16em;
    color: var(--op-text-3);
  }
  .op-pillars-list { display: flex; flex-direction: column; }
  .op-pillar-row {
    width: 100%;
    text-align: left;
    background: transparent;
    border: 0;
    border-left: 2px solid transparent;
    border-bottom: 1px solid var(--op-border-soft);
    padding: 15px 18px;
    display: flex;
    gap: 14px;
    align-items: flex-start;
    cursor: pointer;
    color: var(--op-text);
    transition: background 0.25s ease, border-color 0.25s ease;
  }
  .op-pillar-row:last-child { border-bottom: 0; }
  .op-pillar-row:hover { background: rgba(239, 52, 52, 0.05); }
  .op-pillar-row.is-active {
    background: rgba(159, 23, 29, 0.14);
    border-left-color: var(--op-red);
  }
  .op-pillar-num {
    font: 500 11px var(--op-font-mono);
    color: var(--op-red-soft);
    padding-top: 2px;
    flex-shrink: 0;
  }
  .op-pillar-content { flex: 1; }
  .op-pillar-title-row { display: flex; align-items: center; gap: 9px; }
  .op-pillar-icon { color: var(--op-red); display: flex; flex-shrink: 0; }
  .op-pillar-title { font-size: 14px; font-weight: 600; color: var(--op-text); }
  .op-pillar-collapse {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .op-pillar-row.is-active .op-pillar-collapse { grid-template-rows: 1fr; }
  .op-pillar-desc {
    overflow: hidden;
    margin: 0;
    padding-top: 0;
    font-size: 13px;
    line-height: 1.62;
    color: var(--op-text-2);
    transition: padding-top 0.3s ease;
  }
  .op-pillar-row.is-active .op-pillar-desc { padding-top: 8px; }

  .op-resume-card {
    border-radius: 18px;
    padding: 18px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 14px;
    border-color: rgba(239, 52, 52, 0.3);
  }
  .op-resume-left { display: flex; align-items: center; gap: 12px; }
  .op-resume-icon {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    background: rgba(239, 52, 52, 0.14);
    border: 1px solid rgba(239, 52, 52, 0.35);
    color: var(--op-red);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .op-resume-meta { display: flex; flex-direction: column; gap: 2px; }
  .op-resume-title { font-size: 14px; font-weight: 700; color: var(--op-text); }
  .op-resume-sub { font: 400 11px var(--op-font-mono); color: var(--op-text-3); }
  .op-resume-actions { display: flex; flex-wrap: wrap; gap: 8px; }

  /* ── SKILLS ───────────────────────────────────────────────────── */
  .op-skills-toolbar {
    border-radius: 16px;
    padding: 14px 18px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 14px;
  }
  .op-search-box {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 8px 13px;
    border-radius: 10px;
    border: 1px solid var(--op-border);
    background: rgba(0, 0, 0, 0.25);
    width: min(330px, 100%);
  }
  body.light-theme .op-search-box { background: rgba(15, 23, 42, 0.04); }
  .op-search-box input {
    flex: 1;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--op-text);
    font: 400 12.5px var(--op-font-mono);
  }
  .op-search-box input::placeholder { color: var(--op-text-3); }
  .op-clear-btn {
    border: 0;
    background: transparent;
    color: var(--op-text-3);
    cursor: pointer;
    display: flex;
    padding: 2px;
  }
  .op-clear-btn:hover { color: var(--op-red); }

  .op-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    font: 400 11px var(--op-font-mono);
    color: var(--op-text-3);
  }
  .op-legend span { display: inline-flex; align-items: center; gap: 6px; }
  .op-legend-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
  .op-legend-dot.expert { background: #ef3434; }
  .op-legend-dot.advanced { background: #3b82f6; }
  .op-legend-dot.applied { background: #10b981; }

  .op-filter-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 22px;
  }
  .op-filter-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 14px;
    border-radius: 999px;
    border: 1px solid var(--op-border);
    background: transparent;
    color: var(--op-text-3);
    font: 500 11px var(--op-font-mono);
    letter-spacing: 0.05em;
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
  }
  .op-filter-count {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.07);
    color: var(--op-text-2);
  }
  .op-filter-pill.is-active .op-filter-count {
    background: rgba(239, 52, 52, 0.24);
    color: var(--op-text);
  }
  .op-filter-pill:hover,
  .op-filter-pill.is-active {
    border-color: var(--op-red);
    color: var(--op-text);
    background: rgba(239, 52, 52, 0.12);
  }

  .op-skills-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 14px;
  }
  .op-skill-card {
    border-radius: 16px;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    text-align: left;
    cursor: pointer;
    transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
    animation: opCardIn 0.42s ease both;
  }
  .op-skill-card:hover {
    transform: translateY(-4px);
    border-color: var(--brand-color);
    box-shadow: 0 18px 36px -16px rgba(0, 0, 0, 0.72);
  }
  .op-skill-stripe {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    opacity: 0.85;
  }
  .op-skill-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }
  .op-skill-identity { display: flex; align-items: center; gap: 10px; flex: 1; }
  .op-skill-icon {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    border: 1px solid;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .op-skill-icon img { width: 20px; height: 20px; object-fit: contain; }
  .op-skill-names { display: flex; flex-direction: column; gap: 2px; }
  .op-skill-name { font-size: 14.5px; font-weight: 700; color: var(--op-text); overflow-wrap: anywhere; }
  .op-skill-cat {
    font: 400 10px var(--op-font-mono);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--op-text-3);
  }
  .op-skill-badge {
    font: 500 9.5px var(--op-font-mono);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 3px 8px;
    border-radius: 999px;
    border: 1px solid;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .op-meter-row { display: flex; align-items: center; gap: 10px; }
  .op-meter { display: flex; gap: 3px; flex: 1; }
  .op-tick {
    flex: 1;
    height: 6px;
    border-radius: 2px;
    background: var(--op-border);
  }
  .op-meter-lg .op-tick { height: 9px; }
  .op-pct { font: 600 12px var(--op-font-mono); white-space: nowrap; }
  .op-pct-lg { font: 600 16px var(--op-font-mono); }
  .op-skill-hint {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    align-self: flex-end;
    font: 500 10.5px var(--op-font-mono);
    opacity: 0.65;
    transition: opacity 0.2s ease, transform 0.2s ease;
  }
  .op-skill-card:hover .op-skill-hint { opacity: 1; transform: translateX(2px); }

  .op-expand-banner {
    margin-top: 18px;
    border-radius: 16px;
    padding: 18px 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    border-color: rgba(239, 52, 52, 0.28);
  }
  .op-expand-info { display: flex; align-items: center; gap: 14px; }
  .op-expand-icon {
    width: 42px;
    height: 42px;
    border-radius: 11px;
    background: rgba(239, 52, 52, 0.12);
    border: 1px solid rgba(239, 52, 52, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .op-expand-info h4 { margin: 0 0 3px; font-size: 15px; color: var(--op-text); }
  .op-expand-info p { margin: 0; font-size: 12.5px; color: var(--op-text-2); }

  /* ── PROJECTS ─────────────────────────────────────────────────── */
  .op-proj-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 20px;
  }
  .op-proj-toolbar .op-filter-strip { margin-bottom: 0; }
  .op-count-label {
    font: 400 11px var(--op-font-mono);
    letter-spacing: 0.08em;
    color: var(--op-text-3);
  }

  .op-proj-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
    align-items: stretch;
  }
  .op-proj-card {
    border-radius: 20px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    height: 100%;
    cursor: pointer;
    transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
    animation: opCardIn 0.45s ease both;
  }
  .op-proj-card:hover {
    transform: translateY(-5px);
    border-color: rgba(239, 52, 52, 0.5);
    box-shadow: var(--op-shadow);
  }
  .op-proj-media {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 13px;
    overflow: hidden;
    border: 1px solid var(--op-border-soft);
    background: #141011;
    flex-shrink: 0;
  }
  .op-proj-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .op-proj-card:hover .op-proj-img { transform: scale(1.04); }
  .op-proj-art {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 20px;
    text-align: center;
    color: #f5f2f2;
    background-image:
      radial-gradient(circle at 50% 45%, rgba(239, 52, 52, 0.28), transparent 60%),
      linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
    background-size: auto, 24px 24px, 24px 24px;
  }
  .op-proj-art-kicker {
    font: 500 9.5px var(--op-font-mono);
    letter-spacing: 0.16em;
    color: #f1a1a1;
  }
  .op-proj-art-name {
    font-family: var(--op-font-display);
    font-size: 1.15rem;
    font-weight: 700;
    color: #ffffff;
    max-width: 90%;
    overflow-wrap: anywhere;
  }
  .op-proj-scrim {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: var(--op-scrim);
  }
  .op-proj-badges {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    pointer-events: none;
  }
  .op-proj-idx {
    font: 500 10px var(--op-font-mono);
    padding: 3px 8px;
    border-radius: 999px;
    background: rgba(9, 9, 9, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.16);
    color: #f5f2f2;
    backdrop-filter: blur(8px);
  }
  .op-status-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font: 600 9.5px var(--op-font-mono);
    letter-spacing: 0.08em;
    padding: 4px 9px;
    border-radius: 999px;
    backdrop-filter: blur(10px);
  }
  .op-status-chip.is-live {
    background: rgba(16, 185, 129, 0.16);
    border: 1px solid rgba(16, 185, 129, 0.45);
    color: #10b981;
  }
  .op-status-chip.is-code {
    background: rgba(159, 23, 29, 0.85);
    border: 1px solid rgba(239, 52, 52, 0.5);
    color: #ffffff;
  }

  .op-proj-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 11px;
    padding: 18px 4px 4px;
  }
  .op-proj-title-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .op-proj-title-row h3 {
    margin: 0;
    font-family: var(--op-font-display);
    font-size: 1.38rem;
    font-weight: 700;
    letter-spacing: -0.025em;
    line-height: 1.2;
    color: var(--op-text);
    overflow-wrap: anywhere;
  }
  .op-proj-arrow {
    color: var(--op-red);
    flex-shrink: 0;
    transition: transform 0.25s ease;
  }
  .op-proj-card:hover .op-proj-arrow { transform: translate(2px, -2px); }

  .op-proj-desc {
    margin: 0;
    font-size: 14px;
    line-height: 1.65;
    color: var(--op-text-2);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .op-tech-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .op-tech-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 9px;
    border-radius: 999px;
    border: 1px solid var(--op-border);
    background: rgba(255, 255, 255, 0.03);
    font: 400 10.5px var(--op-font-mono);
    color: var(--op-text-2);
  }
  .op-tech-more { font: 500 10.5px var(--op-font-mono); color: var(--op-text-3); padding: 0 4px; }

  .op-proj-footer {
    margin-top: auto;
    padding-top: 14px;
    border-top: 1px solid var(--op-border-soft);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .op-proj-spec-btn {
    border: 0;
    background: transparent;
    padding: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font: 600 11.5px var(--op-font-mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--op-red);
    cursor: pointer;
    transition: color 0.2s ease;
  }
  .op-proj-spec-btn:hover { color: var(--op-text); }
  .op-proj-links { display: flex; gap: 7px; }
  .op-icon-btn {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    border: 1px solid var(--op-border);
    background: rgba(255, 255, 255, 0.03);
    color: var(--op-text-2);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.2s ease;
  }
  .op-icon-btn:hover {
    border-color: var(--op-red);
    color: var(--op-text);
    background: rgba(239, 52, 52, 0.14);
    transform: translateY(-2px);
  }
  .op-icon-btn.is-accent:hover { background: var(--op-red); color: #ffffff; }

  /* ── TIMELINE (EXPERIENCE) ────────────────────────────────────── */
  .op-timeline {
    position: relative;
    max-width: 920px;
    margin: 0 auto;
    --op-rail-fill: 0%;
  }
  .op-timeline-rail {
    position: absolute;
    top: 14px;
    bottom: 14px;
    left: 147px;
    width: 2px;
    background: var(--op-border);
    pointer-events: none;
    border-radius: 99px;
  }
  .op-timeline-fill {
    display: block;
    width: 100%;
    height: var(--op-rail-fill);
    background: linear-gradient(180deg, #ff6b6b, #ef3434);
    box-shadow: 0 0 12px rgba(239, 52, 52, 0.55);
    border-radius: 99px;
    transition: height 0.12s linear;
  }
  .op-exp-row {
    display: grid;
    grid-template-columns: 128px 40px minmax(0, 1fr);
    align-items: start;
    gap: 0;
    margin-bottom: 22px;
  }
  .op-exp-row:last-child { margin-bottom: 0; }
  .op-exp-date {
    padding-top: 20px;
    padding-right: 10px;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
    text-align: right;
  }
  .op-exp-end { font: 600 12.5px var(--op-font-mono); color: var(--op-text); }
  .op-exp-start { font: 400 11.5px var(--op-font-mono); color: var(--op-text-3); }
  .op-exp-dur {
    display: inline-block;
    font: 500 9.5px var(--op-font-mono);
    letter-spacing: 0.06em;
    color: var(--op-red-soft);
    background: rgba(239, 52, 52, 0.12);
    border: 1px solid rgba(239, 52, 52, 0.28);
    padding: 2px 7px;
    border-radius: 999px;
  }
  .op-exp-node-col {
    padding-top: 22px;
    display: flex;
    justify-content: center;
    position: relative;
    z-index: 2;
  }
  .op-exp-node {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--op-bg-alt);
    border: 2px solid var(--op-red);
    box-shadow: 0 0 0 4px var(--op-bg-alt);
  }
  .op-exp-node.is-current {
    background: var(--op-red);
    box-shadow: 0 0 0 4px var(--op-bg-alt), 0 0 18px rgba(239, 52, 52, 0.7);
    animation: opPulse 2.2s ease-in-out infinite;
  }
  .op-exp-card {
    border-radius: 18px;
    padding: 22px 24px;
    transition: transform 0.25s ease, border-color 0.25s ease;
  }
  .op-exp-row:hover .op-exp-card {
    border-color: rgba(239, 52, 52, 0.42);
    transform: translateX(3px);
  }
  .op-exp-mobile-date { display: none; }
  .op-current-tag {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font: 600 10px var(--op-font-mono);
    letter-spacing: 0.16em;
    color: var(--op-red-soft);
    margin-bottom: 12px;
  }
  .op-exp-top { display: flex; align-items: flex-start; gap: 13px; margin-bottom: 14px; }
  .op-company-avatar {
    width: 42px;
    height: 42px;
    border-radius: 11px;
    background: linear-gradient(135deg, rgba(239, 52, 52, 0.26), rgba(159, 23, 29, 0.35));
    border: 1px solid rgba(239, 52, 52, 0.38);
    color: var(--op-text);
    font-family: var(--op-font-display);
    font-weight: 700;
    font-size: 1.15rem;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .op-exp-meta h3 {
    margin: 0 0 5px;
    font-family: var(--op-font-display);
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--op-text);
  }
  .op-exp-company-line {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 13px;
    color: var(--op-text-2);
  }
  .op-exp-company { font-weight: 600; }
  .op-sep { opacity: 0.45; }
  .op-exp-bullets {
    list-style: none;
    padding: 14px 0 0;
    margin: 0;
    border-top: 1px solid var(--op-border-soft);
    display: flex;
    flex-direction: column;
    gap: 9px;
  }
  .op-exp-bullets li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 13.5px;
    line-height: 1.62;
    color: var(--op-text-2);
  }
  .op-bullet-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--op-red);
    margin-top: 8px;
    flex-shrink: 0;
  }

  /* ── ARTICLES ─────────────────────────────────────────────────── */
  .op-ins-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
    gap: 18px;
  }
  .op-ins-card {
    border-radius: 18px;
    display: flex;
    flex-direction: column;
    transition: transform 0.28s ease, border-color 0.28s ease;
  }
  .op-ins-card:hover {
    transform: translateY(-4px);
    border-color: rgba(239, 52, 52, 0.45);
  }
  .op-ins-media {
    position: relative;
    display: block;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: #141011;
    border-bottom: 1px solid var(--op-border-soft);
  }
  .op-ins-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.5s ease;
  }
  .op-ins-card:hover .op-ins-media img { transform: scale(1.04); }
  .op-ins-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, rgba(159, 23, 29, 0.22), #0d0b0b);
  }
  .op-ins-tag-pill {
    position: absolute;
    left: 12px;
    bottom: 12px;
    font: 600 10px var(--op-font-mono);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 4px 9px;
    border-radius: 999px;
    background: rgba(159, 23, 29, 0.9);
    border: 1px solid rgba(239, 52, 52, 0.45);
    color: #ffffff;
  }
  .op-ins-body {
    flex: 1;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .op-ins-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font: 400 11px var(--op-font-mono);
    color: var(--op-text-3);
  }
  .op-ins-meta span { display: inline-flex; align-items: center; gap: 4px; }
  .op-meta-sep { width: 3px; height: 3px; border-radius: 50%; background: var(--op-text-3); opacity: 0.6; }
  .op-ins-body h3 {
    margin: 0;
    font-family: var(--op-font-display);
    font-size: 1.15rem;
    font-weight: 700;
    line-height: 1.3;
  }
  .op-ins-body h3 a { color: var(--op-text); text-decoration: none; transition: color 0.2s ease; }
  .op-ins-body h3 a:hover { color: var(--op-red); }
  .op-ins-excerpt {
    margin: 0;
    font-size: 13.5px;
    line-height: 1.62;
    color: var(--op-text-2);
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .op-ins-footer {
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid var(--op-border-soft);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .op-ins-tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .op-ins-read {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font: 600 11px var(--op-font-mono);
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--op-red);
    text-decoration: none;
    white-space: nowrap;
  }
  .op-ins-read:hover { text-decoration: underline; }
  .op-center-cta { margin-top: 34px; display: flex; justify-content: center; }

  /* ── CONTACT ──────────────────────────────────────────────────── */
  .op-contact-glow {
    position: absolute;
    right: -120px;
    top: 20px;
    width: 420px;
    height: 420px;
    border-radius: 50%;
    background: rgba(159, 23, 29, 0.2);
    filter: blur(130px);
    pointer-events: none;
  }
  .op-contact-display { font-size: clamp(2.8rem, 6.8vw, 5.8rem); }
  .op-contact-grid {
    display: grid;
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    gap: 20px;
    align-items: stretch;
  }
  .op-contact-info,
  .op-contact-form {
    border-radius: 20px;
    padding: clamp(22px, 3vw, 30px);
    display: flex;
    flex-direction: column;
  }
  .op-contact-copy { margin: 0 0 22px; font-size: 14.5px; line-height: 1.7; color: var(--op-text-2); }
  .op-contact-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px; }
  .op-contact-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid var(--op-border-soft);
    background: rgba(255, 255, 255, 0.02);
  }
  .op-contact-link {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font: 400 13px var(--op-font-mono);
    color: var(--op-text);
    text-decoration: none;
    overflow-wrap: anywhere;
  }
  a.op-contact-link:hover { color: var(--op-red); }
  .op-social-row { display: flex; gap: 10px; margin-top: auto; }
  .op-social-circle {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    border: 1px solid var(--op-border);
    color: var(--op-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    transition: all 0.2s ease;
  }
  .op-social-circle:hover {
    border-color: var(--op-red);
    background: rgba(239, 52, 52, 0.14);
    transform: translateY(-2px);
  }

  .op-form-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .op-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
  .op-field label {
    font: 500 10.5px var(--op-font-mono);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--op-text-3);
  }
  .op-field input,
  .op-field textarea {
    width: 100%;
    padding: 11px 13px;
    border-radius: 10px;
    border: 1px solid var(--op-border);
    background: rgba(0, 0, 0, 0.24);
    color: var(--op-text);
    font: 400 14px var(--op-font-sans);
    outline: 0;
    resize: vertical;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
  body.light-theme .op-field input,
  body.light-theme .op-field textarea { background: rgba(15, 23, 42, 0.03); }
  .op-field input:focus,
  .op-field textarea:focus {
    border-color: var(--op-red);
    box-shadow: 0 0 0 3px rgba(239, 52, 52, 0.16);
  }
  .op-alert {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 13px 15px;
    border-radius: 12px;
    font: 500 12.5px/1.5 var(--op-font-mono);
    margin-bottom: 16px;
  }
  .op-alert-top {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }
  .op-alert-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .op-modal-nav {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .op-spin {
    animation: opSpin 0.9s linear infinite;
  }
  .op-alert.is-success {
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(16, 185, 129, 0.45);
    color: #10b981;
  }
  .op-alert.is-error {
    background: rgba(239, 68, 68, 0.12);
    border: 1px solid rgba(239, 68, 68, 0.45);
    color: #ef4444;
  }

  /* Empty states */
  .op-empty {
    border-radius: 18px;
    padding: 46px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 10px;
  }
  .op-empty h4 { margin: 0; font-size: 1.05rem; color: var(--op-text); }
  .op-empty p { margin: 0; font-size: 13.5px; color: var(--op-text-2); max-width: 420px; }

  /* Markdown text harmony */
  .op-markdown { font-size: 14.5px; line-height: 1.75; color: var(--op-text-2); }
  .op-markdown p { margin: 0 0 12px; }
  .op-markdown p:last-child { margin-bottom: 0; }
  .op-markdown strong { color: var(--op-text); font-weight: 600; }
  .op-markdown h3, .op-markdown h4 {
    color: var(--op-text);
    font-family: var(--op-font-display);
    margin: 16px 0 8px;
  }
  .op-markdown ul, .op-markdown ol { padding-left: 20px; margin: 0 0 12px; }
  .op-markdown code {
    font-family: var(--op-font-mono);
    font-size: 0.88em;
    padding: 2px 5px;
    border-radius: 5px;
    background: rgba(239, 52, 52, 0.12);
    color: var(--op-text);
  }

  /* ── MODALS ───────────────────────────────────────────────────── */
  .op-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 99990;
    background: rgba(0, 0, 0, 0.82);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: clamp(72px, 10vh, 96px) 16px 24px;
    animation: opFadeIn 0.25s ease;
  }
  .op-modal-backdrop.is-top { z-index: 99995; }
  .op-modal {
    position: relative;
    width: min(760px, 100%);
    max-height: calc(100dvh - clamp(96px, 12vh, 120px));
    background: var(--op-panel-solid);
    border: 1px solid rgba(239, 52, 52, 0.55);
    border-radius: 20px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 32px 90px rgba(0, 0, 0, 0.9), 0 0 40px rgba(159, 23, 29, 0.35);
    animation: opPopIn 0.32s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .op-modal-sm { width: min(640px, 100%); }
  .op-skill-modal-glow {
    position: absolute;
    top: -70px;
    right: -70px;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    filter: blur(55px);
    pointer-events: none;
  }
  .op-modal-header {
    padding: 14px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border-bottom: 1px solid var(--op-border);
    background: rgba(159, 23, 29, 0.14);
    flex-shrink: 0;
  }
  .op-modal-kicker {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font: 600 11px var(--op-font-mono);
    letter-spacing: 0.14em;
    color: var(--op-text);
  }
  .op-modal-close {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid rgba(239, 52, 52, 0.45);
    background: rgba(239, 52, 52, 0.14);
    color: var(--op-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.25s ease, background 0.2s ease;
  }
  .op-modal-close:hover { background: var(--op-red); color: #ffffff; transform: rotate(90deg); }
  .op-modal-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 22px 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    scrollbar-width: thin;
    scrollbar-color: var(--op-red) transparent;
  }
  .op-modal-cover {
    position: relative;
    height: 220px;
    border-radius: 13px;
    overflow: hidden;
    border: 1px solid var(--op-border);
    flex-shrink: 0;
  }
  .op-modal-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .op-modal-title {
    margin: 0;
    font-family: var(--op-font-display);
    font-size: clamp(1.35rem, 2.6vw, 1.75rem);
    font-weight: 700;
    color: var(--op-text);
    letter-spacing: -0.025em;
  }
  .op-modal-box {
    border: 1px solid var(--op-border);
    border-radius: 13px;
    padding: 16px 18px;
    background: rgba(255, 255, 255, 0.02);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .op-modal-label {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font: 600 10.5px var(--op-font-mono);
    letter-spacing: 0.14em;
    color: var(--op-text-3);
  }
  .op-modal-tags { display: flex; flex-wrap: wrap; gap: 7px; }
  .op-modal-tech-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 11px;
    border-radius: 8px;
    border: 1px solid rgba(239, 52, 52, 0.3);
    background: rgba(159, 23, 29, 0.16);
    color: var(--op-text);
    font: 500 12px var(--op-font-mono);
  }
  .op-modal-meter-top { display: flex; align-items: center; justify-content: space-between; }

  .op-skill-hero {
    display: flex;
    align-items: center;
    gap: 18px;
    padding: 16px 18px;
    border-radius: 14px;
    border: 1px solid;
    background: rgba(255, 255, 255, 0.025);
  }
  .op-skill-hero-logo {
    width: 60px;
    height: 60px;
    border-radius: 14px;
    border: 1px solid;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .op-skill-hero-logo img { width: 38px; height: 38px; object-fit: contain; }
  .op-skill-hero-meta { display: flex; flex-direction: column; gap: 6px; }
  .op-skill-hero-badges { display: flex; flex-wrap: wrap; gap: 7px; }
  .op-skill-quick-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    font: 400 11.5px var(--op-font-mono);
    color: var(--op-text-2);
  }
  .op-skill-quick-stats span { display: inline-flex; align-items: center; gap: 5px; }

  .op-related-list { display: flex; flex-direction: column; gap: 8px; }
  .op-related-item {
    width: 100%;
    border: 1px solid var(--op-border);
    background: rgba(255, 255, 255, 0.025);
    color: var(--op-text);
    border-radius: 10px;
    padding: 11px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    text-align: left;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .op-related-item:hover {
    border-color: var(--op-red);
    background: rgba(239, 52, 52, 0.1);
    transform: translateX(3px);
  }
  .op-related-copy { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .op-related-copy strong { font-size: 13.5px; }
  .op-related-copy span { font: 400 11px var(--op-font-mono); color: var(--op-text-3); }

  .op-modal-footer {
    padding: 13px 20px;
    border-top: 1px solid var(--op-border);
    background: rgba(159, 23, 29, 0.08);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 10px;
    flex-shrink: 0;
  }
  .op-esc-hint {
    margin-right: auto;
    font: 400 11px var(--op-font-mono);
    color: var(--op-text-3);
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .op-esc-hint kbd {
    padding: 2px 6px;
    border-radius: 5px;
    border: 1px solid var(--op-border);
    background: rgba(255, 255, 255, 0.06);
    color: var(--op-text);
    font: 500 10px var(--op-font-mono);
  }

  /* ── BACK TO TOP (Circular SVG Ring) & TOAST ──────────────────── */
  .op-back-top {
    position: fixed;
    right: 22px;
    bottom: 22px;
    z-index: 45;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 0;
    background: var(--op-panel-solid);
    color: var(--op-text);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
    opacity: 0;
    visibility: hidden;
    transform: translateY(10px);
    transition: opacity 0.25s ease, visibility 0.25s ease, transform 0.25s ease, color 0.2s ease;
  }
  .op-back-top.is-visible { opacity: 1; visibility: visible; transform: translateY(0); }
  .op-back-top:hover { color: var(--op-red); transform: translateY(-2px); }
  .op-back-ring {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
    pointer-events: none;
  }
  .op-ring-track { fill: none; stroke: var(--op-border); stroke-width: 2; }
  .op-ring-fill { fill: none; stroke: var(--op-red); stroke-width: 2.2; stroke-linecap: round; }

  .op-toast {
    position: fixed;
    left: 50%;
    bottom: 24px;
    transform: translateX(-50%);
    z-index: 100010;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border-radius: 999px;
    background: var(--op-panel-solid);
    border: 1px solid rgba(16, 185, 129, 0.45);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55);
    font: 500 12.5px var(--op-font-mono);
    color: var(--op-text);
    animation: opToastIn 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* Focus styles */
  .op-portfolio :is(a, button, input, textarea):focus-visible,
  .op-modal-backdrop :is(a, button):focus-visible {
    outline: 2px solid #ff6b6b;
    outline-offset: 3px;
  }

  /* Keyframes */
  @keyframes opSpin { to { transform: rotate(360deg); } }
  @keyframes opFloat { 0%, 100% { transform: translateY(0) rotate(-6deg); } 50% { transform: translateY(-16px) rotate(4deg); } }
  @keyframes opBlink { to { visibility: hidden; } }
  @keyframes opTicker { to { transform: translateX(-50%); } }
  @keyframes opPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.55; transform: scale(0.88); } }
  @keyframes opCardIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes opFadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes opPopIn { from { opacity: 0; transform: scale(0.94) translateY(18px); } to { opacity: 1; transform: scale(1) translateY(0); } }
  @keyframes opToastIn { from { opacity: 0; transform: translate(-50%, 12px); } to { opacity: 1; transform: translate(-50%, 0); } }

  /* ── RESPONSIVE ───────────────────────────────────────────────── */
  @media (max-width: 980px) {
    .op-hero-grid { grid-template-columns: minmax(0, 1fr); }
    .op-terminal { height: 320px; }
    .op-scroll-cue { display: none; }
    .op-sec-header { flex-direction: column; align-items: flex-start; gap: 16px; }
    .op-sec-lead { text-align: left; max-width: 100%; }
    .op-about-grid { grid-template-columns: minmax(0, 1fr); }
    .op-contact-grid { grid-template-columns: minmax(0, 1fr); }
  }

  @media (max-width: 768px) {
    .op-shell { width: calc(100% - 32px); }
    .op-kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .op-proj-grid { grid-template-columns: minmax(0, 1fr); }
    .op-orb { width: 220px; height: 220px; right: -80px; top: 8%; opacity: 0.45; }
    .op-hero-title { font-size: clamp(2.8rem, 13.5vw, 4.4rem); }
    .op-grid-overlay { padding: 0 16px; }
  }

  @media (max-width: 680px) {
    .op-timeline-rail { left: 11px; }
    .op-exp-row { grid-template-columns: 24px minmax(0, 1fr); }
    .op-exp-date { display: none; }
    .op-exp-mobile-date {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 10px;
      font: 500 11px var(--op-font-mono);
      color: var(--op-text-3);
    }
    .op-form-row { grid-template-columns: minmax(0, 1fr); gap: 0; }
    .op-modal-footer { flex-direction: column-reverse; align-items: stretch; }
    .op-esc-hint { display: none; }
    .op-skill-hero { flex-direction: column; align-items: flex-start; }
  }

  @media (prefers-reduced-motion: reduce) {
    .op-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
    .op-ticker-track, .op-orb, .op-caret, .op-dot-green, .op-exp-node.is-current { animation: none !important; }
    .op-skill-card, .op-proj-card { animation: none !important; }
  }
`;

export default Home;