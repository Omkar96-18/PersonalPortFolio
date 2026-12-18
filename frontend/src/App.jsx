import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import AntigravityBackground from './components/AntigravityBackground';
import CustomCursor from './components/CustomCursor';
import SEOHeadManager from './components/SEOHeadManager';
import CommandPalette from './components/CommandPalette';

const BlogList = lazy(() => import('./pages/BlogList'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));
const UniverseLanding = lazy(() => import('./components/UniverseLanding'));

function SmoothScrollManager() {
  const location = useLocation();

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      infinite: false,
    });

    window.lenis = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      delete window.lenis;
    };
  }, []);

  useEffect(() => {
    if (location.hash) {
      const scrollWithRetry = (attempts = 0) => {
        const target = document.querySelector(location.hash);
        if (target) {
          if (window.lenis) {
            window.lenis.scrollTo(target, { offset: -70, duration: 1.1 });
          } else {
            const yOffset = -70;
            const y = target.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({ top: y, behavior: 'smooth' });
          }
        } else if (attempts < 8) {
          setTimeout(() => scrollWithRetry(attempts + 1), 80);
        }
      };
      scrollWithRetry();
    } else {
      window.lenis?.scrollTo(0, { immediate: true });
    }
  }, [location]);

  return null;
}

function IntroGate({ showIntro, onEnter }) {
  const location = useLocation();
  const isHomeRoute =
    location.pathname === '/' ||
    location.pathname === '/PersonalPortFolio' ||
    location.pathname === '/PersonalPortfolio';

  if (!showIntro) return null;
  if (!isHomeRoute && sessionStorage.getItem('helios_replay') !== '1') return null;
  return (
    <Suspense fallback={null}>
      <UniverseLanding onEnter={onEnter} />
    </Suspense>
  );
}

function App() {
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return sessionStorage.getItem('helios_intro_seen') !== '1';
    } catch {
      return true;
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    if (theme === 'light') document.body.classList.add('light-theme');
    else document.body.classList.remove('light-theme');
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    const onToggleEvent = () => toggleTheme();
    window.addEventListener('toggle-portfolio-theme', onToggleEvent);
    return () => window.removeEventListener('toggle-portfolio-theme', onToggleEvent);
  }, [toggleTheme]);

  const handleEnterSystem = useCallback(() => {
    try {
      sessionStorage.setItem('helios_intro_seen', '1');
      sessionStorage.removeItem('helios_replay');
    } catch {
      // ignore storage errors
    }
    setShowIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    try {
      sessionStorage.setItem('helios_replay', '1');
    } catch {
      // ignore
    }
    setShowIntro(true);
  }, []);

  const rawBase = import.meta.env.BASE_URL || '/';
  const baseName = rawBase.replace(/\/$/, '') || '/';

  return (
    <Router basename={baseName}>
      <SEOHeadManager />
      <SmoothScrollManager />
      <CustomCursor />
      <CommandPalette
        onReplayIntro={handleReplayIntro}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <IntroGate showIntro={showIntro} onEnter={handleEnterSystem} />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <AntigravityBackground />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Suspense fallback={<div className="loader-container"><div className="loader" /></div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/PersonalPortFolio" element={<Home />} />
            <Route path="/PersonalPortfolio" element={<Home />} />
            <Route path="/blogs" element={<BlogList />} />
            <Route path="/blogs/:slug" element={<BlogDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer onReplayIntro={handleReplayIntro} />
    </Router>
  );
}

export default App;
