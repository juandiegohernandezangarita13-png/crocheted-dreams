/**
 * Crocheted Dreams Studio — Automatic Browser / Phone Language Detection (ES / EN)
 * Detects navigator.languages automatically; allows manual override saved in localStorage.
 */

const STORAGE_KEY = 'cd_lang';

const TRANSLATIONS = {
  en: {
    // Nav
    nav_studio: 'Studio',
    nav_pieces: 'Pieces',
    nav_essence: 'Craft',
    nav_commissions: 'Commissions',
    nav_faq: 'FAQ',
    nav_generator: 'Pattern Generator',
    nav_back_studio: 'Back to Studio',

    // Preloader
    preloader_subtitle: 'Avant-Garde Wearable Art',

    // Hero
    hero_eyebrow: 'Avant-Garde Wearable Art · Circular Fashion',
    hero_subtitle:
      'Hand-crocheted textile architecture, stitch by stitch. One-of-a-kind pieces crafted from reclaimed fibers and circular geometry.',
    hero_cta_primary: 'Explore collection',
    hero_cta_accent: 'Free pattern generator',
    hero_caption_left: 'Editorial Archive · 2026',
    hero_caption_right: 'Raw wool & reclaimed mohair',
    scroll_discover: 'Discover',

    // Marquee
    mq_1: 'Sculptural Crochet',
    mq_2: 'Circular Fashion',
    mq_3: 'One-of-a-Kind 1/1',
    mq_4: 'Reclaimed Fibers',
    mq_5: 'Radial Geometry',
    mq_6: 'Handmade',

    // Manifesto
    manifesto_eyebrow: '01 / Studio Manifesto',
    manifesto_quote:
      'Every stitch is a structural unit: no industrial patterns, no excess, just the slow rhythm of crochet as wearable sculpture.',
    manifesto_p1:
      'Crocheted Dreams Studio is an independent lab between wearable art and circular fashion. We work exclusively with deadstock yarns, regenerated cottons, and undyed wool to shape garments that move with the body.',
    manifesto_p2:
      'Alongside our one-of-a-kind editions and custom commissions, we share an open interactive circular crochet pattern generator so anyone can calculate rounds, stagger increases, and download technical diagrams free with no sign-up.',
    metric_1: 'Handmade',
    metric_2: 'Textile waste',
    metric_3: 'Unique edition',

    // Materials pills
    mat_1: 'Raw wool',
    mat_2: 'Reclaimed mohair',
    mat_3: 'Organic cotton',
    mat_4: 'Natural linen',
    mat_5: 'Archive deadstock',

    // Mission / Vision / Values
    mvv_m_label: 'Mission',
    mvv_m_title: 'Conscious textile sculpture',
    mvv_m_body:
      'Transforming natural and reclaimed fibers into one-of-a-kind garments built to endure and celebrate slow handcraft.',
    mvv_v_label: 'Vision',
    mvv_v_title: 'Open circular fashion',
    mvv_v_body:
      'Building a global community where wearable art and circular crochet engineering are shared without barriers.',
    mvv_val_label: 'Values',
    mvv_val_title: 'Precision, craft & zero excess',
    mvv_val_body:
      'Made-to-order production, transparent materials, structural durability, and respect for the real time behind every stitch.',

    // Gallery
    gallery_eyebrow: '02 / Editorial Showcase',
    gallery_title: 'Archive Pieces',
    gallery_sub:
      'A selection of sculptural garments built from discs, spirals, and radial mesh. Click any piece to view its full sheet.',
    lightbox_close: 'Close',
    lightbox_inquiry: 'Inquire about this piece',

    // Why choose us
    why_eyebrow: '03 / Why choose us',
    why_title: 'Author craft with geometric precision',
    why_sub:
      'Every design decision brings together editorial sensitivity, noble fibers, and construction built to last for years.',
    why_1_title: 'Unrepeatable design',
    why_1_body: 'No mass production: every silhouette is numbered and shaped to the body.',
    why_2_title: 'Curated fibers',
    why_2_body: 'We work with undyed wool, reclaimed mohair, and archive regenerated cottons.',
    why_3_title: 'Lasting structure',
    why_3_body: 'Calibrated stitch density and reinforced finishes that hold their shape wear after wear.',
    why_4_title: 'Direct guidance',
    why_4_body: 'Personal advice on sizing, color palettes, and caring for every garment.',

    // Commissions
    comm_eyebrow: '04 / Bespoke Commissions',
    comm_title: 'Commissions & Workshops',
    comm_sub:
      'Each commission is tailored to your measurements, color palette, and available studio archive fibers.',
    step_1_title: 'Conversation & Silhouette',
    step_1_body:
      'We define the piece (bolero, mesh, vest, or stage garment), sizing, and desired drape via Instagram or email.',
    step_2_title: 'Circular Fiber Selection',
    step_2_body:
      'We propose a palette of reclaimed or natural yarns and calculate the round structure and stitch density.',
    step_3_title: 'Crocheting & Delivery',
    step_3_body:
      'We crochet the garment entirely by hand in 2 to 4 weeks with visual progress updates along the way.',
    comm_cta_title: 'Want to commission a unique piece?',
    comm_cta_sub: 'Message us directly to check schedule availability and archive fibers.',
    comm_cta_ig: 'Commission via Instagram',
    comm_cta_email: 'Email the studio',

    // Teaser
    teaser_eyebrow: '05 / Open Tool',
    teaser_title: 'Circular Crochet Pattern Generator',
    teaser_body:
      'Set your round count, stitch type (sc, hdc, dc), staggered increases, and color palette. Preview the radial diagram live and download it free as SVG, PNG, or PDF with no paywalls.',
    teaser_cta: 'Open free generator',

    // Home FAQ
    faq_eyebrow: '06 / FAQ',
    faq_title: 'Questions about commissions & pieces',
    faq_q1: 'How long does a custom commission take?',
    faq_a1:
      'Every garment is crocheted by hand to order. Lead time is typically 2 to 4 weeks depending on stitch complexity, sizing, and reclaimed yarn availability in our archive.',
    faq_q2: 'Can I choose the color palette and fit?',
    faq_a2:
      'Yes. Before starting, we send you a color proposal based on available fibers and confirm your exact measurements so the drape fits your body naturally.',
    faq_q3: 'How should I care for a handmade crochet garment?',
    faq_a3:
      'Hand wash in cold water with mild soap, never wring, and dry flat on a towel to preserve the geometry and natural elasticity of the fiber.',

    // Newsletter
    nl_eyebrow: 'Studio Notebook',
    nl_title: 'Get new free patterns & drops',
    nl_sub:
      '100% optional: one monthly note with new circular crochet patterns and fresh pieces from the studio.',
    nl_btn: 'Subscribe',
    nl_consent: 'I accept occasional updates and have read the ',
    nl_privacy: 'privacy policy',

    // Footer
    footer_copy: 'Crocheted Dreams Studio. Wearable art & circular fashion.',
    footer_privacy: 'Privacy',

    // Generator page
    gen_eyebrow: 'Free tool · 100% Client-Side',
    gen_sub:
      'Instantly calculate circular crochet rounds, distribute or stagger increases, preview the radial stitch chart, and download your pattern free as SVG, PNG, or PDF.',
    gen_export_pdf: 'Download PDF',
    gen_export_png: 'Download PNG',
    gen_export_svg: 'Download SVG',
    gen_copy_text: 'Copy text',
    gen_print: 'Print',
    gen_copy_link: 'Copy link',
  },
};

export function detectBrowserLang() {
  if (typeof navigator === 'undefined') return 'es';
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'es'];

  for (const raw of candidates) {
    const code = String(raw || '').toLowerCase();
    if (code.startsWith('es')) return 'es';
    if (code.startsWith('en')) return 'en';
  }
  return 'en';
}

export function getActiveLang() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors
  }
  return detectBrowserLang();
}

export function setActiveLang(lang) {
  const next = lang === 'en' ? 'en' : 'es';
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }
  applyTranslations(next);
  document.dispatchEvent(new CustomEvent('cd:langchange', { detail: { lang: next } }));
}

function captureOriginals() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (!el.hasAttribute('data-i18n-es')) {
      el.setAttribute('data-i18n-es', el.textContent);
    }
  });
}

export function applyTranslations(lang) {
  const safeLang = lang === 'en' ? 'en' : 'es';
  document.documentElement.lang = safeLang;

  captureOriginals();

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (safeLang === 'en' && TRANSLATIONS.en[key]) {
      el.textContent = TRANSLATIONS.en[key];
    } else {
      const esText = el.getAttribute('data-i18n-es');
      if (esText !== null) el.textContent = esText;
    }
  });

  // Update language switch button states
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const isActive = btn.getAttribute('data-lang-btn') === safeLang;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  // Also switch generator terminology default if user hasn't manually changed it via URL
  if (safeLang === 'en') {
    const usRadio = document.getElementById('term-us');
    if (usRadio && !window.location.search.includes('terms=')) {
      usRadio.checked = true;
      usRadio.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
}

function mountLangSwitcher() {
  const nav = document.querySelector('[data-site-nav]');
  if (!nav || nav.querySelector('[data-lang-switch]')) return;

  const wrap = document.createElement('div');
  wrap.className = 'lang-switch';
  wrap.setAttribute('data-lang-switch', '');
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', 'Idioma / Language');
  wrap.innerHTML = `
    <button type="button" class="lang-btn" data-lang-btn="es" aria-pressed="true">ES</button>
    <span class="lang-sep" aria-hidden="true">/</span>
    <button type="button" class="lang-btn" data-lang-btn="en" aria-pressed="false">EN</button>
  `;

  wrap.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-lang-btn]');
    if (!btn) return;
    setActiveLang(btn.getAttribute('data-lang-btn'));
  });

  nav.appendChild(wrap);
}

export function initI18n() {
  mountLangSwitcher();
  applyTranslations(getActiveLang());
}
