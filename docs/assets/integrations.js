/* Existing public-site integrations. Disabled on local and staging hosts. */
'use strict';
(() => {
  if (!['www.jshamsi.com', 'jshamsi.com'].includes(location.hostname)) return;
  // Vercel serves this collector on the first-party domain after deployment.
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  const vercelAnalytics = document.createElement('script');
  vercelAnalytics.src = '/_vercel/insights/script.js';
  vercelAnalytics.defer = true;
  document.head.append(vercelAnalytics);

  // Report engagement in coarse buckets and respect browser opt-out signals.
  if (navigator.globalPrivacyControl !== true && navigator.doNotTrack !== '1' && window.doNotTrack !== '1') {
    let visibleSince = document.hidden ? null : performance.now();
    let visibleMs = 0;
    let depth = 0;
    let reported = false;
    const clicked = new Set();
    const track = (name, data) => window.va('event', {name, data});
    const measureDepth = () => {
      if (document.hidden) return;
      const height = document.documentElement.scrollHeight;
      if (height > 0) depth = Math.max(depth, Math.min(100, (window.scrollY + window.innerHeight) / height * 100));
    };

    window.addEventListener('scroll', measureDepth, {passive: true});
    window.addEventListener('pageshow', measureDepth);
    measureDepth();

    document.addEventListener('click', (event) => {
      if (clicked.size >= 3 || !(event.target instanceof Element)) return;
      const link = event.target.closest('a[href]');
      if (!link || !link.closest('main, header, footer')) return;
      const url = new URL(link.href, location.href);
      if (!['https:', 'http:'].includes(url.protocol)) return;
      let target = url.hostname;
      if (url.origin === location.origin) {
        target = url.pathname;
        if (url.pathname === location.pathname && /^#[a-z0-9-]{1,40}$/i.test(url.hash)) target += url.hash;
      }
      if (target.length > 160 || clicked.has(target)) return;
      clicked.add(target);
      track('Link click', {target});
    });

    const finish = () => {
      if (reported || visibleSince === null) return;
      visibleMs += performance.now() - visibleSince;
      visibleSince = null;
      if (visibleMs < 1000) return;
      const time = visibleMs < 10000 ? '01–09s' : visibleMs < 30000 ? '10–29s'
        : visibleMs < 60000 ? '30–59s' : visibleMs < 180000 ? '1–2m' : '3m+';
      const scroll = depth >= 98 ? '100%' : depth >= 75 ? '75–99%' : depth >= 50 ? '50–74%'
        : depth >= 25 ? '25–49%' : '0–24%';
      reported = true;
      track('Page engagement', {time, scroll});
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) finish();
      else if (!reported) {
        visibleSince = performance.now();
        measureDepth();
      }
    });
    window.addEventListener('pagehide', finish);
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', 'G-C9FF6SBE1T');
  const analytics = document.createElement('script');
  analytics.async = true;
  analytics.src = 'https://www.googletagmanager.com/gtag/js?id=G-C9FF6SBE1T';
  document.head.append(analytics);
  window.intercomSettings = {api_base: 'https://api-iam.intercom.io', app_id: 'i1joxrlu'};
  const intercom = function () { intercom.q.push(arguments); };
  intercom.q = [];
  window.Intercom = window.Intercom || intercom;
  const chat = document.createElement('script');
  chat.async = true;
  chat.src = 'https://widget.intercom.io/widget/i1joxrlu';
  document.head.append(chat);
})();
