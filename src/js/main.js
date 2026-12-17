import '@fontsource-variable/bodoni-moda';
import '@fontsource-variable/inter';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/components.css';
import '../styles/print.css';

import { SITE_CONFIG } from './config.js';
import { initAds } from './ads.js';
import { initNewsletter } from './newsletter.js';
import { initGallery } from './gallery.js';

function initNavigation() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-site-nav]');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initReveals() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.setAttribute('data-reveal', 'visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-reveal', 'visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

function hydrateSiteLinks() {
  document.querySelectorAll('[data-instagram-link]').forEach((el) => {
    el.href = SITE_CONFIG.INSTAGRAM_URL;
  });
  document.querySelectorAll('[data-email-link]').forEach((el) => {
    el.href = `mailto:${SITE_CONFIG.CONTACT_EMAIL}`;
    if (el.dataset.emailText === 'true') {
      el.textContent = SITE_CONFIG.CONTACT_EMAIL;
    }
  });
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateSiteLinks();
  initNavigation();
  initGallery();
  initReveals();
  initNewsletter();
  initAds();
});
