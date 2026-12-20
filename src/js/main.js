import '@fontsource-variable/bodoni-moda';
import '@fontsource-variable/inter';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/components.css';
import '../styles/animations.css';
import '../styles/print.css';

import { SITE_CONFIG } from './config.js';
import { initAds } from './ads.js';
import { initNewsletter } from './newsletter.js';
import { initGallery } from './gallery.js';
import {
  initPreloader,
  initHeaderScroll,
  initHeroParallax,
  initScrollReveals,
  initFaqAccordion,
} from './animations.js';
import { initI18n } from './i18n.js';

function initNavigation() {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-site-nav]');
  const backdrop = document.querySelector('[data-nav-backdrop]');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    backdrop?.classList.toggle('is-open', open);
    header?.classList.toggle('menu-open', open);
    document.body.style.overflow = open && window.innerWidth <= 820 ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  backdrop?.addEventListener('click', () => setOpen(false));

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

  window.addEventListener('resize', () => {
    if (window.innerWidth > 820 && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
    }
  });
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
  document.querySelectorAll('[data-whatsapp-link]').forEach((el) => {
    const number = String(SITE_CONFIG.WHATSAPP_NUMBER || '').replace(/\D/g, '');
    if (number) {
      const msg =
        document.documentElement.lang === 'en'
          ? 'Hi Crocheted Dreams Studio, I would like to inquire about a piece or commission'
          : 'Hola Crocheted Dreams Studio, quisiera consultar por una pieza o encargo';
      el.href = `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
    }
  });
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

initPreloader();

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initHeaderScroll();
  initGallery();
  initI18n();
  hydrateSiteLinks();
  initHeroParallax();
  initScrollReveals();
  initFaqAccordion();
  initNewsletter();
  initAds();
});

document.addEventListener('cd:langchange', hydrateSiteLinks);
