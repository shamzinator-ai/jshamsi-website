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
