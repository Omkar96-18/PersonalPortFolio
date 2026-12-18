import React, { useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';

export const ScrollToTop = () => {
  const btnRef = useRef(null);
  const circleRef = useRef(null);

  useEffect(() => {
    let ticking = false;
    const CIRCUMFERENCE = 2 * Math.PI * 20;

    const update = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = `${(CIRCUMFERENCE * (1 - pct)).toFixed(2)}`;
      }
      if (btnRef.current) {
        btnRef.current.classList.toggle('is-visible', scrollY > 360);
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
  }, []);

  const scrollToTop = () => {
    if (window.lenis) {
      window.lenis.scrollTo(0, { duration: 1.05 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={scrollToTop}
      className="st-back-top"
      aria-label="Back to top"
      title="Back to top"
    >
      <svg viewBox="0 0 46 46" className="st-back-ring" aria-hidden="true">
        <circle cx="23" cy="23" r="20" className="st-ring-track" />
        <circle
          ref={circleRef}
          cx="23"
          cy="23"
          r="20"
          className="st-ring-fill"
          strokeDasharray={2 * Math.PI * 20}
          strokeDashoffset={2 * Math.PI * 20}
        />
      </svg>
      <ArrowUp size={16} />

      <style>{`
        .st-back-top {
          position: fixed;
          right: 22px;
          bottom: 22px;
          z-index: 90;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          border: 0;
          background: rgba(17, 15, 16, 0.92);
          color: #F8FAFC;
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
        body.light-theme .st-back-top {
          background: #FFFFFF;
          color: #0F172A;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16);
        }
        .st-back-top.is-visible { opacity: 1; visibility: visible; transform: translateY(0); }
        .st-back-top:hover { color: var(--accent-red); transform: translateY(-2px); }
        .st-back-ring {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
          pointer-events: none;
        }
        .st-ring-track { fill: none; stroke: rgba(255, 255, 255, 0.12); stroke-width: 2; }
        body.light-theme .st-ring-track { stroke: rgba(15, 23, 42, 0.12); }
        .st-ring-fill { fill: none; stroke: var(--accent-red); stroke-width: 2.2; stroke-linecap: round; }
      `}</style>
    </button>
  );
};

export default ScrollToTop;
