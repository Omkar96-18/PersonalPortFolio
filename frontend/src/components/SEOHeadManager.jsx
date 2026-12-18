import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PROFILE } from '../data/portfolioData';

export const SEOHeadManager = () => {
  const location = useLocation();

  useEffect(() => {
    const p = PROFILE;
    if (!p) return;

    const faviconUrl = p.favicon_url || `${import.meta.env.BASE_URL || '/'}favicon.ico`;
    if (faviconUrl) {
      let favicon = document.getElementById('dynamic-favicon');
      if (!favicon) {
        favicon = document.createElement('link');
        favicon.id = 'dynamic-favicon';
        favicon.rel = 'icon';
        document.head.appendChild(favicon);
      }
      favicon.href = faviconUrl;

      let appleIcon = document.getElementById('dynamic-apple-icon');
      if (!appleIcon) {
        appleIcon = document.createElement('link');
        appleIcon.id = 'dynamic-apple-icon';
        appleIcon.rel = 'apple-touch-icon';
        document.head.appendChild(appleIcon);
      }
      appleIcon.href = faviconUrl;
    }

    const pageTitle = p.site_title || `${p.handle || p.name} | ${p.title}`;
    if (location.pathname.includes('/blogs/')) {
      // Individual blog posts manage their own specific titles
    } else if (location.pathname.includes('/blogs')) {
      document.title = `Technical Blog & Research | ${p.handle || p.name}`;
    } else {
      document.title = pageTitle;
    }

    const desc = p.seo_description || p.bio;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', desc);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);

    const twitterDesc = document.querySelector('meta[name="twitter:description"]');
    if (twitterDesc) twitterDesc.setAttribute('content', desc);

    const keywords = p.seo_keywords;
    const keyMeta = document.querySelector('meta[name="keywords"]');
    if (keyMeta && keywords) keyMeta.setAttribute('content', keywords);
  }, [location.pathname]);

  return null;
};

export default SEOHeadManager;
