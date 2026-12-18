import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, Share2, BookOpen, Check, Tag, List } from 'lucide-react';
import { BLOGS, PROFILE } from '../data/portfolioData';
import MarkdownRenderer from '../components/MarkdownRenderer';
import ScrollToTop from '../components/ScrollToTop';

const calculateReadTime = (content) => {
  const words = (content || '').trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
};

const extractHeadings = (markdown) => {
  if (!markdown) return [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const headings = [];
  let inCode = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = line.trim().match(/^(#{2,4})\s+(.+)$/);
    if (m) {
      headings.push({ level: m[1].length, text: m[2].replace(/[*_`]/g, '').trim() });
    }
  }
  return headings;
};

export const BlogDetail = () => {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  const publishedBlogs = useMemo(() => BLOGS.filter((b) => b.is_published !== false), []);
  const blogIndex = useMemo(
    () => publishedBlogs.findIndex((b) => b.slug === slug || String(b.id) === String(slug)),
    [publishedBlogs, slug]
  );
  const blog = blogIndex >= 0 ? publishedBlogs[blogIndex] : null;
  const prevBlog = blogIndex > 0 ? publishedBlogs[blogIndex - 1] : null;
  const nextBlog = blogIndex >= 0 && blogIndex < publishedBlogs.length - 1 ? publishedBlogs[blogIndex + 1] : null;

  const headings = useMemo(() => extractHeadings(blog?.content), [blog?.content]);

  useEffect(() => {
    if (blog) {
      document.title = `${blog.title} | ${PROFILE.handle || PROFILE.name}`;
    }
  }, [blog]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // ignore clipboard fallback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setReadProgress(Math.min(100, Math.max(0, progress)));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!blog) {
    return (
      <div className="bd-error-page container">
        <div className="bd-error-card">
          <BookOpen size={28} className="bd-error-icon" />
          <h3>Article not found</h3>
          <p>We couldn&apos;t find the article you were looking for.</p>
          <Link to="/blogs" className="btn btn-primary"><ArrowLeft size={15} /> Back to Articles</Link>
        </div>
      </div>
    );
  }

  const readTime = calculateReadTime(blog.content);
  const dateStr = new Date(blog.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="bd-page">
      <ScrollToTop />
      <div className="bd-progress-bar" style={{ width: `${readProgress}%` }} />
      <div className="bd-ambient-glow" />

      <div className="container bd-container">
        <Link to="/blogs" className="bd-back-link">
          <ArrowLeft size={14} /> All Articles
        </Link>

        <article className="bd-article">
          <header className="bd-header">
            <div className="bd-eyebrow">
              <BookOpen size={12} />
              <span>TECHNICAL ARTICLE</span>
            </div>

            <h1 className="bd-title">{blog.title}</h1>

            <div className="bd-meta-row">
              <span className="bd-meta-item">
                <Calendar size={13} /> {dateStr}
              </span>
              <span className="bd-meta-sep" />
              <span className="bd-meta-item">
                <Clock size={13} /> {readTime}
              </span>
              <span className="bd-meta-sep" />
              <button type="button" onClick={handleShare} className="bd-share-btn">
                {copied ? <><Check size={13} /> Link Copied!</> : <><Share2 size={13} /> Share</>}
              </button>
            </div>

            <div className="bd-author-row">
              <div className="bd-author-avatar">d37</div>
              <div className="bd-author-info">
                <span className="bd-author-name">{PROFILE.handle} ({PROFILE.name})</span>
                <span className="bd-author-role">{PROFILE.title}</span>
              </div>
            </div>

            {blog.tags_list?.length > 0 && (
              <div className="bd-tags-row">
                <Tag size={12} className="bd-tags-icon" />
                {blog.tags_list.map((tag, i) => (
                  <span key={i} className="bd-tag">{tag}</span>
                ))}
              </div>
            )}
          </header>

          {blog.cover_image_url && (
            <div className="bd-cover-wrap">
              <img src={blog.cover_image_url} alt={blog.title} className="bd-cover-img" />
              <div className="bd-cover-overlay" />
            </div>
          )}

          {headings.length > 1 && (
            <nav className="bd-toc" aria-label="Article outline">
              <div className="bd-toc-head">
                <List size={13} />
                <span>IN THIS ARTICLE</span>
              </div>
              <ul>
                {headings.map((h, i) => (
                  <li key={i} className={`level-${h.level}`}>
                    <span>{h.text}</span>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="bd-content">
            <MarkdownRenderer content={blog.content} />
          </div>

          <footer className="bd-footer">
            {blog.tags_list?.length > 0 && (
              <div className="bd-footer-tags">
                {blog.tags_list.map((tag, i) => (
                  <span key={i} className="bd-tag">{tag}</span>
                ))}
              </div>
            )}
            <Link to="/blogs" className="bd-back-footer-link">
              <ArrowLeft size={14} /> Back to all articles
            </Link>
          </footer>

          {(prevBlog || nextBlog) && (
            <nav className="bd-prev-next" aria-label="More articles">
              {prevBlog ? (
                <Link to={`/blogs/${prevBlog.slug}`} className="bd-pn-card">
                  <span className="bd-pn-kicker"><ArrowLeft size={12} /> Previous</span>
                  <strong>{prevBlog.title}</strong>
                </Link>
              ) : <div />}
              {nextBlog ? (
                <Link to={`/blogs/${nextBlog.slug}`} className="bd-pn-card is-right">
                  <span className="bd-pn-kicker">Next <ArrowRight size={12} /></span>
                  <strong>{nextBlog.title}</strong>
                </Link>
              ) : <div />}
            </nav>
          )}
        </article>
      </div>

      <style>{`
        .bd-page {
          padding-top: 100px;
          padding-bottom: 96px;
          text-align: left;
          position: relative;
          min-height: 100vh;
        }
        .bd-ambient-glow {
          position: absolute; right: -10%; top: 15%;
          width: 50vw; height: 50vw; max-width: 520px; max-height: 520px;
          background: radial-gradient(circle, rgba(128,10,28,0.14) 0%, transparent 70%);
          filter: blur(65px); pointer-events: none; z-index: 0;
        }

        .bd-progress-bar {
          position: fixed; top: 0; left: 0; height: 3px;
          background: var(--accent-red);
          z-index: 10001; transition: width 0.1s ease-out;
        }

        .bd-container { max-width: 780px !important; position: relative; z-index: 1; }

        .bd-back-link {
          display: inline-flex; align-items: center; gap: 7px;
          font-family: var(--font-mono); font-size: 0.7rem; font-weight: 700;
          color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1.5px;
          margin-bottom: 32px;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .bd-back-link:hover { color: var(--accent-red); transform: translateX(-2px); }

        .bd-article { display: flex; flex-direction: column; }

        .bd-header {
          display: flex; flex-direction: column; gap: 20px;
          padding-bottom: 32px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          margin-bottom: 28px;
        }

        .bd-eyebrow {
          display: inline-flex; align-items: center; gap: 8px;
          font-family: var(--font-mono); font-size: 0.68rem; font-weight: 700;
          color: var(--accent-red); letter-spacing: 2px; text-transform: uppercase;
        }

        .bd-title {
          font-family: var(--font-sans);
          font-size: clamp(1.75rem, 5vw, 2.6rem);
          font-weight: 800; line-height: 1.15;
          color: #FFFFFF; margin: 0; letter-spacing: -1px;
        }

        .bd-meta-row {
          display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
          font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-muted);
        }
        .bd-meta-item { display: flex; align-items: center; gap: 5px; }
        .bd-meta-sep { width: 3px; height: 3px; border-radius: 50%; background: rgba(255,255,255,0.2); }
        .bd-share-btn {
          background: transparent; border: none; cursor: pointer;
          display: inline-flex; align-items: center; gap: 5px;
          font-family: var(--font-mono); font-size: 0.72rem;
          color: var(--text-muted); padding: 0;
          transition: color 0.2s ease;
        }
        .bd-share-btn:hover { color: var(--accent-red); }

        .bd-author-row {
          display: flex; align-items: center; gap: 12px;
          padding: 14px 18px;
          background: rgba(10,10,15,0.65);
          border: 1px solid rgba(255,255,255,0.07);
          border-left: 2px solid var(--accent-red);
          border-radius: 12px;
        }
        .bd-author-avatar {
          width: 38px; height: 38px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, rgba(246,36,64,0.2) 0%, rgba(128,10,28,0.4) 100%);
          border: 1px solid rgba(246,36,64,0.35);
          display: flex; align-items: center; justify-content: center;
          font-family: var(--font-mono); font-weight: 700; font-size: 0.78rem;
          color: var(--accent-red);
        }
        .bd-author-info { display: flex; flex-direction: column; gap: 2px; }
        .bd-author-name { font-weight: 700; font-size: 0.88rem; color: #FFFFFF; }
        .bd-author-role { font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-secondary); }

        .bd-tags-row {
          display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
        }
        .bd-tags-icon { color: var(--text-muted); flex-shrink: 0; }
        .bd-tag {
          font-family: var(--font-mono); font-size: 0.65rem; font-weight: 600;
          color: var(--text-secondary); padding: 3px 9px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09);
          border-radius: 999px; letter-spacing: 0.3px;
        }

        .bd-cover-wrap {
          position: relative; width: 100%;
          max-height: 420px; border-radius: 14px;
          overflow: hidden; margin-bottom: 24px;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .bd-cover-img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .bd-cover-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(180deg, transparent 50%, rgba(10,10,15,0.6) 100%);
          pointer-events: none;
        }

        .bd-toc {
          margin-bottom: 24px;
          padding: 16px 20px;
          border-radius: 12px;
          background: rgba(10,10,15,0.6);
          border: 1px solid rgba(255,255,255,0.08);
        }
        .bd-toc-head {
          display: flex; align-items: center; gap: 7px;
          font-family: var(--font-mono); font-size: 0.68rem; font-weight: 700;
          color: var(--accent-red); letter-spacing: 1.4px;
          margin-bottom: 10px;
        }
        .bd-toc ul {
          list-style: none; margin: 0; padding: 0;
          display: flex; flex-direction: column; gap: 6px;
        }
        .bd-toc li { font-size: 0.86rem; color: var(--text-secondary); }
        .bd-toc li.level-4 { padding-left: 14px; font-size: 0.82rem; opacity: 0.85; }

        .bd-content {
          padding: 36px 40px;
          font-size: 1.05rem;
          line-height: 1.88;
          color: var(--text-body);
          background: rgba(10,10,15,0.68);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          margin-bottom: 32px;
        }

        .bd-footer {
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 16px;
          padding-top: 24px;
          border-top: 1px solid rgba(255,255,255,0.07);
        }
        .bd-footer-tags { display: flex; flex-wrap: wrap; gap: 7px; }
        .bd-back-footer-link {
          display: inline-flex; align-items: center; gap: 7px;
          font-family: var(--font-mono); font-size: 0.7rem; font-weight: 700;
          color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1.5px;
          margin-left: auto;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .bd-back-footer-link:hover { color: var(--accent-red); transform: translateX(-2px); }

        .bd-prev-next {
          margin-top: 28px;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }
        .bd-pn-card {
          display: flex; flex-direction: column; gap: 6px;
          padding: 16px 18px;
          border-radius: 12px;
          background: rgba(10,10,15,0.65);
          border: 1px solid rgba(255,255,255,0.08);
          text-decoration: none;
          transition: border-color 0.2s ease, transform 0.2s ease;
        }
        .bd-pn-card.is-right { text-align: right; align-items: flex-end; }
        .bd-pn-card:hover { border-color: rgba(246,36,64,0.45); transform: translateY(-2px); }
        .bd-pn-kicker {
          display: inline-flex; align-items: center; gap: 5px;
          font-family: var(--font-mono); font-size: 0.68rem; text-transform: uppercase;
          letter-spacing: 1px; color: var(--accent-red);
        }
        .bd-pn-card strong { font-size: 0.92rem; color: #FFFFFF; line-height: 1.35; }

        .bd-error-page { padding-top: 160px; padding-bottom: 80px; }
        .bd-error-card {
          display: flex; flex-direction: column; align-items: center; gap: 16px;
          text-align: center; padding: 64px 32px;
          border: 1px dashed rgba(255,255,255,0.1);
          border-radius: var(--border-radius-lg);
        }
        .bd-error-icon { color: rgba(246,36,64,0.45); }
        .bd-error-card h3 { font-size: 1.15rem; font-weight: 700; color: #FFFFFF; margin: 0; }
        .bd-error-card p { color: var(--text-secondary); font-size: 0.9rem; margin: 0; }

        body.light-theme .bd-title { color: #0F172A; }
        body.light-theme .bd-author-row { background: #F8FAFC; border-color: rgba(0,0,0,0.08); }
        body.light-theme .bd-author-name { color: #0F172A; }
        body.light-theme .bd-toc { background: #FFFFFF; border-color: rgba(0,0,0,0.08); }
        body.light-theme .bd-content { background: #FFFFFF; border-color: rgba(0,0,0,0.08); color: #1E293B; }
        body.light-theme .bd-tag { background: rgba(0,0,0,0.04); border-color: rgba(0,0,0,0.09); color: #475569; }
        body.light-theme .bd-cover-wrap { border-color: rgba(0,0,0,0.1); }
        body.light-theme .bd-footer { border-top-color: rgba(0,0,0,0.08); }
        body.light-theme .bd-pn-card { background: #FFFFFF; border-color: rgba(0,0,0,0.08); }
        body.light-theme .bd-pn-card strong { color: #0F172A; }
        body.light-theme .bd-error-card h3 { color: #0F172A; }

        @media (max-width: 768px) {
          .bd-page { padding-top: 80px; }
          .bd-title { font-size: 1.75rem; }
          .bd-content { padding: 24px 20px; font-size: 0.97rem; }
          .bd-header { gap: 16px; }
          .bd-prev-next { grid-template-columns: 1fr; }
          .bd-pn-card.is-right { text-align: left; align-items: flex-start; }
        }
        @media (max-width: 520px) {
          .bd-content { padding: 18px 16px; }
          .bd-footer { flex-direction: column; align-items: flex-start; }
          .bd-back-footer-link { margin-left: 0; }
        }
      `}</style>
    </div>
  );
};

export default BlogDetail;
