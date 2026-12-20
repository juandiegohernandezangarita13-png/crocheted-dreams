import { STUDIO_PIECES } from '../data/pieces.js';
import { SITE_CONFIG } from './config.js';
import { getActiveLang } from './i18n.js';

function localizePiece(piece, lang) {
  const isEn = lang === 'en';
  return {
    ...piece,
    title: isEn && piece.titleEn ? piece.titleEn : piece.title,
    materials: isEn && piece.materialsEn ? piece.materialsEn : piece.materials,
    description: isEn && piece.descriptionEn ? piece.descriptionEn : piece.description,
  };
}

export function initGallery() {
  const grid = document.getElementById('gallery-grid');
  const dialog = document.getElementById('piece-lightbox');
  if (!grid) return;

  const renderGrid = (revealed = false) => {
    const lang = getActiveLang();
    grid.innerHTML = STUDIO_PIECES.map((raw) => {
      const piece = localizePiece(raw, lang);
      return `
        <article class="piece-card reveal${revealed ? ' in' : ''}">
          <button type="button" class="piece-trigger" data-piece-id="${piece.id}" aria-label="${lang === 'en' ? 'View details of' : 'Ampliar detalles de'} ${piece.title}">
            <div class="piece-frame">
              <img
                src="${piece.image}"
                alt="${piece.alt}"
                width="${piece.width}"
                height="${piece.height}"
                loading="lazy"
                decoding="async"
              />
            </div>
          </button>
          <div class="piece-meta">
            <h3 class="piece-title">${piece.title}</h3>
            <span class="piece-year">${piece.year}</span>
          </div>
          <p class="piece-materials">${piece.materials}</p>
          <p class="piece-desc">${piece.description}</p>
        </article>
      `;
    }).join('');
  };

  renderGrid(false);

  document.addEventListener('cd:langchange', () => renderGrid(true));

  if (!dialog) return;

  const imgEl = dialog.querySelector('[data-lightbox-img]');
  const titleEl = dialog.querySelector('[data-lightbox-title]');
  const yearEl = dialog.querySelector('[data-lightbox-year]');
  const materialsEl = dialog.querySelector('[data-lightbox-materials]');
  const descEl = dialog.querySelector('[data-lightbox-desc]');
  const inquiryEl = dialog.querySelector('[data-lightbox-inquiry]');
  const closeBtn = dialog.querySelector('[data-lightbox-close]');
  let lastTrigger = null;

  const openPiece = (rawPiece, trigger) => {
    const piece = localizePiece(rawPiece, getActiveLang());
    lastTrigger = trigger;
    if (imgEl) {
      imgEl.src = piece.image;
      imgEl.alt = piece.alt;
      imgEl.width = piece.width;
      imgEl.height = piece.height;
    }
    if (titleEl) titleEl.textContent = piece.title;
    if (yearEl) yearEl.textContent = piece.year;
    if (materialsEl) materialsEl.textContent = piece.materials;
    if (descEl) descEl.textContent = piece.description;
    if (inquiryEl) {
      const subject = encodeURIComponent(`Consulta sobre ${piece.title} (${piece.year})`);
      inquiryEl.href = `mailto:${SITE_CONFIG.CONTACT_EMAIL}?subject=${subject}`;
    }
    dialog.showModal();
    closeBtn?.focus();
  };

  grid.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-piece-id]');
    if (!trigger) return;
    const piece = STUDIO_PIECES.find((item) => item.id === trigger.dataset.pieceId);
    if (piece) openPiece(piece, trigger);
  });

  closeBtn?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  dialog.addEventListener('close', () => {
    lastTrigger?.focus();
  });
}
