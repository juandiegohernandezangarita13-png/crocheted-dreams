/**
 * Crocheted Dreams Studio — Editorial Luxury Animations (Pure JS)
 * No external libraries. Respects prefers-reduced-motion.
 */

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * 1. Preloader / Pantalla de intro
 *    - Min duration: 2200ms (or 150ms with reduced motion)
 *    - Max fallback: 5000ms
 *    - Unlocks body scroll when hidden
 */
export function initPreloader() {
  const preloader = document.querySelector('[data-preloader]');
  if (!preloader) {
    document.body.classList.remove('is-preloading');
    return;
  }

  const reduced = prefersReducedMotion();
  const minDelay = reduced ? 150 : 2200;
  const maxFallback = 5000;
  const startTime = performance.now();
  let dismissed = false;

  document.body.classList.add('is-preloading');

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add('is-done');
    preloader.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-preloading');

    const cleanupMs = reduced ? 180 : 900;
    window.setTimeout(() => {
      preloader.hidden = true;
    }, cleanupMs);
  };

  const scheduleDismiss = () => {
    const elapsed = performance.now() - startTime;
    const remaining = Math.max(0, minDelay - elapsed);
    window.setTimeout(dismiss, remaining);
  };

  if (document.readyState === 'complete') {
    scheduleDismiss();
  } else {
    window.addEventListener('load', scheduleDismiss, { once: true });
  }

  // Hard fallback so the page is never blocked
  window.setTimeout(dismiss, maxFallback);
}

/**
 * 2. Navbar scroll state (> 30px)
 */
export function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  let ticking = false;
  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 30);
    ticking = false;
  };

  update();
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
}

/**
 * 3. Hero smooth parallax using requestAnimationFrame
 *    translate3d(0, scrollY * 0.18px, 0) scale(1.04)
 */
export function initHeroParallax() {
  const heroImg = document.querySelector('.hero-media img');
  const heroSection = document.querySelector('.hero');
  if (!heroImg || !heroSection || prefersReducedMotion()) return;

  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    const maxScroll = heroSection.offsetTop + heroSection.offsetHeight + 120;
    if (y <= maxScroll) {
      const offset = y * 0.18;
      heroImg.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(1.04)`;
    }
    ticking = false;
  };

  update();
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
}

/**
 * 4. Scroll Reveal (.reveal -> .in and [data-reveal] -> visible)
 *    IntersectionObserver: threshold 0.12, rootMargin "0px 0px -30px 0px"
 *    Stagger: (index % 4) * 65ms
 */
export function initScrollReveals() {
  const items = Array.from(document.querySelectorAll('.reveal, [data-reveal]'));
  if (!items.length) return;

  const reduced = prefersReducedMotion();
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => {
      el.classList.add('in');
      if (el.hasAttribute('data-reveal')) {
        el.setAttribute('data-reveal', 'visible');
      }
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        target.classList.add('in');
        if (target.hasAttribute('data-reveal')) {
          target.setAttribute('data-reveal', 'visible');
        }
        observer.unobserve(target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -30px 0px',
    }
  );

  items.forEach((el, index) => {
    const staggerMs = (index % 4) * 65;
    if (!el.style.transitionDelay) {
      el.style.transitionDelay = `${staggerMs}ms`;
    }
    observer.observe(el);
  });
}

/**
 * 5. Smooth FAQ Accordion (<details>)
 *    Opening one automatically closes the others.
 */
export function initFaqAccordion() {
  const items = Array.from(document.querySelectorAll('details.faq-details'));
  if (!items.length) return;

  items.forEach((details) => {
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      items.forEach((other) => {
        if (other !== details && other.open) {
          other.open = false;
        }
      });
    });
  });
}
