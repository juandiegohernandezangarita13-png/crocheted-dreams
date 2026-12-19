import '../../styles/generator.css';

import { SITE_CONFIG } from '../config.js';
import {
  STITCHES,
  PALETTE_PRESETS,
  normalizeParams,
  generatePattern,
  toQuery,
  fromQuery,
  sanitizeHex,
} from './pattern.js';
import { buildSVG } from './diagram.js';
import {
  formatPlainText,
  downloadSVG,
  downloadPNG,
  downloadPDF,
  copyText,
} from './export.js';

const STORAGE_KEY = 'cd_generator_params_v1';

function loadInitialParams() {
  if (window.location.search && window.location.search.length > 1) {
    return fromQuery(window.location.search);
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return normalizeParams(JSON.parse(saved));
    }
  } catch {
    // Ignore storage errors
  }
  return normalizeParams();
}

function saveParams(params) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(params));
  } catch {
    // Ignore storage errors
  }
  const query = toQuery(params);
  if (window.location.search !== query) {
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${query}`);
    } catch {
      // Ignore SecurityError in restricted WebViews or iframes
    }
  }
}

function renderAffiliates() {
  const container = document.getElementById('affiliate-grid');
  if (!container) return;
  const section = container.closest('.affiliate-section');

  if (!Array.isArray(SITE_CONFIG.AFFILIATE_LINKS) || SITE_CONFIG.AFFILIATE_LINKS.length === 0) {
    if (section) section.hidden = true;
    return;
  }

  if (section) section.hidden = false;
  container.innerHTML = SITE_CONFIG.AFFILIATE_LINKS.map(
    (item) => `
      <article class="affiliate-card">
        <div>
          <span class="eyebrow">${item.category}</span>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </div>
        <a
          class="btn btn--sm"
          href="${item.url}"
          target="_blank"
          rel="sponsored noopener noreferrer"
        >${item.cta}</a>
      </article>
    `
  ).join('');
}

function initGeneratorUI() {
  const form = document.getElementById('generator-form');
  if (!form) return;

  let state = loadInitialParams();
  let showNumbers = true;
  let currentPattern = generatePattern(state);
  let currentSVG = buildSVG(currentPattern, { size: 800, showNumbers });
  let pendingTimer = null;

  const roundsRange = document.getElementById('ctrl-rounds-range');
  const roundsNum = document.getElementById('ctrl-rounds-num');
  const roundsVal = document.getElementById('val-rounds');

  const baseRange = document.getElementById('ctrl-base-range');
  const baseNum = document.getElementById('ctrl-base-num');
  const baseVal = document.getElementById('val-base');

  const incRange = document.getElementById('ctrl-inc-range');
  const incNum = document.getElementById('ctrl-inc-num');
  const incVal = document.getElementById('val-inc');

  const colorEveryRange = document.getElementById('ctrl-colorevery-range');
  const colorEveryNum = document.getElementById('ctrl-colorevery-num');
  const colorEveryVal = document.getElementById('val-colorevery');

  const staggeredInput = document.getElementById('ctrl-staggered');
  const numbersInput = document.getElementById('ctrl-numbers');

  const presetsEl = document.getElementById('palette-presets');
  const swatchesEl = document.getElementById('palette-swatches');
  const addColorBtn = document.getElementById('btn-add-color');

  const diagramStage = document.getElementById('diagram-stage');
  const statRounds = document.getElementById('stat-rounds');
  const statTotal = document.getElementById('stat-total');
  const statDiameter = document.getElementById('stat-diameter');
  const legendEl = document.getElementById('pattern-legend');
  const closingEl = document.getElementById('pattern-closing');
  const roundsListEl = document.getElementById('rounds-list');
  const feedbackEl = document.getElementById('export-feedback');

  function setFeedback(message) {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
  }

  function syncInputsFromState() {
    roundsRange.value = String(state.rounds);
    roundsNum.value = String(state.rounds);
    roundsVal.textContent = `${state.rounds}`;

    baseRange.value = String(state.baseCount);
    baseNum.value = String(state.baseCount);
    baseVal.textContent = `${state.baseCount}`;

    incRange.value = String(state.increasesPerRound);
    incNum.value = String(state.increasesPerRound);
    incVal.textContent = `${state.increasesPerRound}`;

    colorEveryRange.value = String(state.colorEvery);
    colorEveryNum.value = String(state.colorEvery);
    colorEveryVal.textContent = `${state.colorEvery}`;

    staggeredInput.checked = state.staggered;
    numbersInput.checked = showNumbers;

    const stitchRadio = form.querySelector(`input[name="stitch"][value="${state.stitch}"]`);
    if (stitchRadio) stitchRadio.checked = true;

    const termsRadio = form.querySelector(`input[name="terms"][value="${state.terms}"]`);
    if (termsRadio) termsRadio.checked = true;

    renderSwatches();
  }

  function renderSwatches() {
    if (!swatchesEl) return;
    swatchesEl.innerHTML = state.palette
      .map(
        (hex, idx) => `
          <div class="swatch-item">
            <label class="sr-only" for="swatch-${idx}">Color ${String.fromCharCode(65 + idx)}</label>
            <input id="swatch-${idx}" type="color" value="${hex}" data-swatch-idx="${idx}" />
            ${
              state.palette.length > 1
                ? `<button type="button" class="swatch-remove" data-remove-idx="${idx}" aria-label="Eliminar color ${String.fromCharCode(65 + idx)}">×</button>`
                : ''
            }
          </div>
        `
      )
      .join('');

    if (addColorBtn) {
      addColorBtn.disabled = state.palette.length >= 6;
    }
  }

  function renderPreview() {
    currentPattern = generatePattern(state);
    currentSVG = buildSVG(currentPattern, { size: 800, showNumbers });

    if (diagramStage) diagramStage.innerHTML = currentSVG;
    if (statRounds) statRounds.textContent = String(currentPattern.params.rounds);
    if (statTotal) statTotal.textContent = String(currentPattern.totalStitches);
    if (statDiameter) statDiameter.textContent = `~${currentPattern.estDiameterCm} cm`;
    if (legendEl) legendEl.textContent = currentPattern.legend;
    if (closingEl) closingEl.textContent = currentPattern.closingNote;

    if (roundsListEl) {
      roundsListEl.innerHTML = currentPattern.rounds
        .map(
          (r) => `
            <li>
              <span class="round-color-dot" style="background-color:${r.color}" aria-hidden="true"></span>
              <strong>${state.terms === 'es' ? 'Vuelta' : 'Round'} ${r.n}:</strong> ${r.text}
            </li>
          `
        )
        .join('');
    }
  }

  function scheduleUpdate() {
    if (pendingTimer) clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => {
      pendingTimer = null;
      requestAnimationFrame(() => {
        state = normalizeParams(state);
        saveParams(state);
        renderPreview();
      });
    }, 80);
  }

  // Presets
  if (presetsEl) {
    presetsEl.innerHTML = PALETTE_PRESETS.map(
      (preset, idx) =>
        `<button type="button" class="preset-btn" data-preset-idx="${idx}">${preset.name}</button>`
    ).join('');

    presetsEl.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-preset-idx]');
      if (!btn) return;
      const preset = PALETTE_PRESETS[Number(btn.dataset.presetIdx)];
      if (!preset) return;
      state.palette = preset.colors.slice();
      renderSwatches();
      scheduleUpdate();
    });
  }

  // Swatch events
  swatchesEl?.addEventListener('input', (event) => {
    const input = event.target.closest('[data-swatch-idx]');
    if (!input) return;
    const idx = Number(input.dataset.swatchIdx);
    state.palette[idx] = sanitizeHex(input.value, state.palette[idx]);
    scheduleUpdate();
  });

  swatchesEl?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-remove-idx]');
    if (!btn || state.palette.length <= 1) return;
    const idx = Number(btn.dataset.removeIdx);
    state.palette.splice(idx, 1);
    renderSwatches();
    scheduleUpdate();
  });

  addColorBtn?.addEventListener('click', () => {
    if (state.palette.length >= 6) return;
    const fallbacks = ['#7A1F2B', '#111111', '#C9A87C', '#5A5650', '#8C3B2B', '#283D34'];
    state.palette.push(fallbacks[state.palette.length % fallbacks.length]);
    renderSwatches();
    scheduleUpdate();
  });

  // Paired range + numeric inputs
  function bindPair(rangeEl, numEl, valEl, key, min, max) {
    const update = (rawVal, clampOnCommit = false) => {
      if (rawVal === '' && !clampOnCommit) return;
      const parsed = Number(rawVal);
      if (!Number.isFinite(parsed)) {
        if (clampOnCommit) numEl.value = String(state[key]);
        return;
      }
      const clamped = clampOnCommit ? Math.min(max, Math.max(min, Math.round(parsed))) : parsed;
      state[key] = clamped;
      rangeEl.value = String(Math.min(max, Math.max(min, Math.round(clamped))));
      if (clampOnCommit) numEl.value = String(clamped);
      valEl.textContent = String(Math.min(max, Math.max(min, Math.round(clamped))));
      scheduleUpdate();
    };
    rangeEl.addEventListener('input', () => {
      numEl.value = rangeEl.value;
      update(rangeEl.value, true);
    });
    numEl.addEventListener('input', () => update(numEl.value, false));
    numEl.addEventListener('change', () => update(numEl.value, true));
  }

  bindPair(roundsRange, roundsNum, roundsVal, 'rounds', 1, 40);
  bindPair(baseRange, baseNum, baseVal, 'baseCount', 4, 16);
  bindPair(incRange, incNum, incVal, 'increasesPerRound', 1, 24);
  bindPair(colorEveryRange, colorEveryNum, colorEveryVal, 'colorEvery', 1, 10);

  // Stitch & terms segmented controls
  form.querySelectorAll('input[name="stitch"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      const prevDefault = STITCHES[state.stitch].base;
      state.stitch = radio.value;
      const nextDefault = STITCHES[state.stitch].base;
      if (state.baseCount === prevDefault) {
        state.baseCount = nextDefault;
      }
      if (state.increasesPerRound === prevDefault) {
        state.increasesPerRound = nextDefault;
      }
      syncInputsFromState();
      scheduleUpdate();
    });
  });

  form.querySelectorAll('input[name="terms"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state.terms = radio.value;
      scheduleUpdate();
    });
  });

  staggeredInput.addEventListener('change', () => {
    state.staggered = staggeredInput.checked;
    scheduleUpdate();
  });

  numbersInput.addEventListener('change', () => {
    showNumbers = numbersInput.checked;
    renderPreview();
  });

  // Export actions
  const btnSvg = document.getElementById('btn-export-svg');
  const btnPng = document.getElementById('btn-export-png');
  const btnPdf = document.getElementById('btn-export-pdf');

  btnSvg?.addEventListener('click', async () => {
    btnSvg.disabled = true;
    try {
      await downloadSVG(currentSVG);
      setFeedback('SVG listo.');
    } catch (err) {
      console.error('Error exportando SVG:', err);
      setFeedback('No se pudo exportar el SVG.');
    } finally {
      btnSvg.disabled = false;
    }
  });

  btnPng?.addEventListener('click', async () => {
    btnPng.disabled = true;
    try {
      setFeedback('Preparando PNG…');
      await downloadPNG(currentSVG);
      setFeedback('PNG listo.');
    } catch (err) {
      console.error('Error exportando PNG:', err);
      setFeedback('No se pudo exportar el PNG.');
    } finally {
      btnPng.disabled = false;
    }
  });

  btnPdf?.addEventListener('click', async () => {
    btnPdf.disabled = true;
    try {
      setFeedback('Generando PDF…');
      await downloadPDF(currentPattern, currentSVG);
      setFeedback('PDF listo.');
    } catch (err) {
      console.error('Error exportando PDF:', err);
      setFeedback('No se pudo generar el PDF.');
    } finally {
      btnPdf.disabled = false;
    }
  });

  document.getElementById('btn-copy-text')?.addEventListener('click', async () => {
    try {
      await copyText(formatPlainText(currentPattern));
      setFeedback('Instrucciones copiadas al portapapeles.');
    } catch {
      setFeedback('No se pudo copiar el texto.');
    }
  });

  document.getElementById('btn-print')?.addEventListener('click', () => {
    window.print();
  });

  document.getElementById('btn-copy-link')?.addEventListener('click', async () => {
    try {
      await copyText(window.location.href);
      setFeedback('Enlace del patrón copiado.');
    } catch {
      setFeedback('No se pudo copiar el enlace.');
    }
  });

  syncInputsFromState();
  renderPreview();
  renderAffiliates();
}

document.addEventListener('DOMContentLoaded', initGeneratorUI);
