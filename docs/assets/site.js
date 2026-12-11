'use strict';
(() => {
  const navigation = document.querySelector('.site-nav');
  const toggle = document.querySelector('.site-menu-toggle');
  const closeMenu = () => {
    navigation?.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', 'Open menu');
  };
  toggle?.addEventListener('click', () => {
    const open = navigation.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', (event) => {
    if (navigation && !navigation.contains(event.target)) closeMenu();
  });
  document.querySelectorAll('.site-navigation a').forEach((link) => {
    const normalize = (path) => path.replace(/\/+$/, '') || '/';
    if (normalize(new URL(link.href).pathname) === normalize(location.pathname)) {
      link.setAttribute('aria-current', 'page');
    }
    link.addEventListener('click', closeMenu);
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.rotating-words').forEach((element) => {
      let words;
      try { words = JSON.parse(element.dataset.words); } catch { return; }
      if (!Array.isArray(words) || words.length < 2) return;
      let index = 0;
      window.setInterval(() => {
        if (!document.hidden) {
          index = (index + 1) % words.length;
          element.textContent = words[index];
        }
      }, 2700);
    });
  }
})();
