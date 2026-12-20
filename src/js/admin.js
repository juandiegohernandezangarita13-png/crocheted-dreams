import '../styles/admin.css';
import initialPieces from '../data/pieces.json';

const DEFAULT_OWNER = 'juandiegohernandezangarita13-png';
const DEFAULT_REPO = 'crocheted-dreams';
const DEFAULT_BRANCH = 'main';
const PIECES_PATH = 'src/data/pieces.json';

const TOKEN_SESSION_KEY = 'cd_admin_token';
const TOKEN_LOCAL_KEY = 'cd_admin_token_saved';
const REPO_LOCAL_KEY = 'cd_admin_repo';

let pieces = initialPieces.map((p) => ({ ...p }));
const pendingUploads = new Map(); // piece.id -> { path, base64, previewUrl }

const els = {};

function $(selector) {
  return document.querySelector(selector);
}

function setStatus(message, type = 'info') {
  if (!els.status) return;
  els.status.textContent = message;
  els.status.className = 'admin-status is-visible';
  if (type === 'error') els.status.classList.add('is-error');
  if (type === 'ok') els.status.classList.add('is-ok');
}

function getRepoConfig() {
  const owner = (els.owner?.value || DEFAULT_OWNER).trim();
  const repo = (els.repo?.value || DEFAULT_REPO).trim();
  const branch = (els.branch?.value || DEFAULT_BRANCH).trim();
  return { owner, repo, branch };
}

function getStoredToken() {
  return (
    sessionStorage.getItem(TOKEN_SESSION_KEY) ||
    localStorage.getItem(TOKEN_LOCAL_KEY) ||
    ''
  );
}

function updateBadge(connected) {
  if (!els.badge) return;
  els.badge.textContent = connected ? 'Conectado a GitHub' : 'Sin conectar';
  els.badge.classList.toggle('is-connected', connected);
}

function saveConnectionPrefs() {
  const cfg = getRepoConfig();
  localStorage.setItem(REPO_LOCAL_KEY, JSON.stringify(cfg));
  const token = (els.token?.value || '').trim();
  if (!token) {
    sessionStorage.removeItem(TOKEN_SESSION_KEY);
    localStorage.removeItem(TOKEN_LOCAL_KEY);
    updateBadge(false);
    return;
  }
  if (els.remember?.checked) {
    localStorage.setItem(TOKEN_LOCAL_KEY, token);
    sessionStorage.removeItem(TOKEN_SESSION_KEY);
  } else {
    sessionStorage.setItem(TOKEN_SESSION_KEY, token);
    localStorage.removeItem(TOKEN_LOCAL_KEY);
  }
}

function loadConnectionPrefs() {
  try {
    const savedRepo = JSON.parse(localStorage.getItem(REPO_LOCAL_KEY) || 'null');
    if (savedRepo) {
      if (els.owner) els.owner.value = savedRepo.owner || DEFAULT_OWNER;
      if (els.repo) els.repo.value = savedRepo.repo || DEFAULT_REPO;
      if (els.branch) els.branch.value = savedRepo.branch || DEFAULT_BRANCH;
    }
  } catch {
    // Ignore parse error
  }
  const token = getStoredToken();
  if (token && els.token) {
    els.token.value = token;
    if (els.remember) els.remember.checked = Boolean(localStorage.getItem(TOKEN_LOCAL_KEY));
  }
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

async function githubRequest(path, options = {}) {
  const token = (els.token?.value || getStoredToken()).trim();
  if (!token) {
    throw new Error('Primero introduce tu token personal de GitHub.');
  }
  const res = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = '';
    try {
      const data = await res.json();
      detail = data.message || '';
    } catch {
      // ignore
    }
    throw new Error(`GitHub API (${res.status}): ${detail || res.statusText}`);
  }
  return res.json();
}

async function getFileSha(repoPath) {
  const { owner, repo, branch } = getRepoConfig();
  try {
    const data = await githubRequest(
      `/repos/${owner}/${repo}/contents/${repoPath}?ref=${encodeURIComponent(branch)}`
    );
    return data;
  } catch (err) {
    if (String(err.message).includes('(404)')) return null;
    throw err;
  }
}

async function putFile(repoPath, contentBase64, message) {
  const { owner, repo, branch } = getRepoConfig();
  const existing = await getFileSha(repoPath);
  const body = {
    message,
    content: contentBase64,
    branch,
    ...(existing?.sha ? { sha: existing.sha } : {}),
  };
  return githubRequest(`/repos/${owner}/${repo}/contents/${repoPath}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

async function compressImageToJpeg(file, maxWidth = 1200, quality = 0.86) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
    image.src = dataUrl;
  });

  const scale = Math.min(1, maxWidth / img.width);
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);

  const jpegUrl = canvas.toDataURL('image/jpeg', quality);
  const base64 = jpegUrl.split(',')[1];
  return { base64, previewUrl: jpegUrl, width, height };
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPieces() {
  if (!els.list) return;
  els.list.innerHTML = pieces
    .map((piece, index) => {
      const pending = pendingUploads.get(piece.id);
      const previewSrc = pending ? pending.previewUrl : piece.image;
      return `
        <article class="admin-piece-card" data-index="${index}">
          <div class="admin-photo-box">
            <img class="admin-photo-preview" src="${escapeHtml(previewSrc)}" alt="${escapeHtml(piece.alt || piece.title)}" />
            <label class="admin-file-label">
              Cambiar foto
              <input type="file" accept="image/*" data-action="upload" data-index="${index}" />
            </label>
            ${pending ? '<span class="admin-help">Foto lista para publicar</span>' : ''}
          </div>

          <div class="admin-piece-fields">
            <div class="admin-grid-2">
              <div class="admin-field">
                <label>Título (ES)</label>
                <input class="input-field" data-field="title" data-index="${index}" value="${escapeHtml(piece.title)}" />
              </div>
              <div class="admin-field">
                <label>Title (EN)</label>
                <input class="input-field" data-field="titleEn" data-index="${index}" value="${escapeHtml(piece.titleEn || '')}" />
              </div>
            </div>

            <div class="admin-grid-2">
              <div class="admin-field">
                <label>Año</label>
                <input class="input-field" data-field="year" data-index="${index}" value="${escapeHtml(piece.year)}" />
              </div>
              <div class="admin-field">
                <label>ID único</label>
                <input class="input-field" data-field="id" data-index="${index}" value="${escapeHtml(piece.id)}" />
              </div>
            </div>

            <div class="admin-grid-2">
              <div class="admin-field">
                <label>Materiales (ES)</label>
                <input class="input-field" data-field="materials" data-index="${index}" value="${escapeHtml(piece.materials)}" />
              </div>
              <div class="admin-field">
                <label>Materials (EN)</label>
                <input class="input-field" data-field="materialsEn" data-index="${index}" value="${escapeHtml(piece.materialsEn || '')}" />
              </div>
            </div>

            <div class="admin-grid-2">
              <div class="admin-field">
                <label>Descripción (ES)</label>
                <textarea class="input-field" data-field="description" data-index="${index}">${escapeHtml(piece.description)}</textarea>
              </div>
              <div class="admin-field">
                <label>Description (EN)</label>
                <textarea class="input-field" data-field="descriptionEn" data-index="${index}">${escapeHtml(piece.descriptionEn || '')}</textarea>
              </div>
            </div>

            <div class="admin-field">
              <label>Texto alternativo (accesibilidad / SEO)</label>
              <input class="input-field" data-field="alt" data-index="${index}" value="${escapeHtml(piece.alt || '')}" />
            </div>

            <div class="admin-piece-toolbar">
              <div style="display: flex; gap: 0.5rem;">
                <button type="button" class="btn btn--sm" data-action="up" data-index="${index}" ${index === 0 ? 'disabled' : ''}>↑ Subir</button>
                <button type="button" class="btn btn--sm" data-action="down" data-index="${index}" ${index === pieces.length - 1 ? 'disabled' : ''}>↓ Bajar</button>
              </div>
              <button type="button" class="btn btn--accent btn--sm" data-action="delete" data-index="${index}">Eliminar prenda</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  if (els.count) {
    const pendingCount = pendingUploads.size;
    els.count.textContent = `${pieces.length} prendas · ${pendingCount} foto(s) nueva(s) pendiente(s)`;
  }
}

async function connectAndLoad() {
  saveConnectionPrefs();
  setStatus('Conectando con tu repositorio en GitHub...');
  try {
    const remoteFile = await getFileSha(PIECES_PATH);
    if (remoteFile?.content) {
      const parsed = JSON.parse(base64ToUtf8(remoteFile.content));
      if (Array.isArray(parsed)) {
        pieces = parsed;
        pendingUploads.clear();
        renderPieces();
      }
    }
    updateBadge(true);
    setStatus('Conectado correctamente. Ya puedes editar textos, subir fotos y publicar.', 'ok');
  } catch (err) {
    updateBadge(false);
    setStatus(`No se pudo conectar: ${err.message}`, 'error');
  }
}

async function publishChanges() {
  saveConnectionPrefs();
  const token = (els.token?.value || getStoredToken()).trim();
  if (!token) {
    setStatus('Introduce y conecta tu token personal de GitHub antes de publicar.', 'error');
    return;
  }

  els.publishBtn.disabled = true;
  setStatus('Publicando cambios en GitHub...');

  try {
    // 1. Upload any new/replaced images
    for (const piece of pieces) {
      const pending = pendingUploads.get(piece.id);
      if (!pending) continue;
      setStatus(`Subiendo foto de "${piece.title}"...`);
      await putFile(
        pending.path,
        pending.base64,
        `chore(admin): update photo for ${piece.id}`
      );
      pendingUploads.delete(piece.id);
    }

    // 2. Save pieces.json
    setStatus('Guardando catálogo src/data/pieces.json...');
    const jsonString = `${JSON.stringify(pieces, null, 2)}\n`;
    await putFile(
      PIECES_PATH,
      utf8ToBase64(jsonString),
      'chore(admin): update garment catalog'
    );

    renderPieces();
    setStatus(
      '¡Publicado! GitHub Actions actualizará tu página automáticamente en ~1 minuto.',
      'ok'
    );
  } catch (err) {
    setStatus(`Error al publicar: ${err.message}`, 'error');
  } finally {
    els.publishBtn.disabled = false;
  }
}

function downloadBackupJson() {
  const blob = new Blob([`${JSON.stringify(pieces, null, 2)}\n`], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pieces.json';
  a.click();
  URL.revokeObjectURL(url);
  setStatus('Copia de respaldo pieces.json descargada.', 'ok');
}

function addNewPiece() {
  const num = String(pieces.length + 1).padStart(2, '0');
  const id = `piece-${num}-${Date.now().toString(36).slice(-4)}`;
  pieces.unshift({
    id,
    title: 'Nueva prenda',
    titleEn: 'New garment',
    year: String(new Date().getFullYear()),
    materials: 'Fibra natural · Tejido a mano',
    materialsEn: 'Natural fiber · Handmade',
    description: 'Descripción editorial de la nueva prenda.',
    descriptionEn: 'Editorial description for the new garment.',
    image: './images/piece-01.jpg',
    width: 900,
    height: 1200,
    alt: 'Prenda de crochet artesanal Crocheted Dreams Studio',
  });
  renderPieces();
  setStatus('Prenda añadida al inicio de la lista. Sube su foto y pulsa Publicar.', 'info');
}

function bindEvents() {
  els.connectBtn?.addEventListener('click', connectAndLoad);
  els.addBtn?.addEventListener('click', addNewPiece);
  els.publishBtn?.addEventListener('click', publishChanges);
  els.downloadBtn?.addEventListener('click', downloadBackupJson);
  els.logoutBtn?.addEventListener('click', () => {
    sessionStorage.removeItem(TOKEN_SESSION_KEY);
    localStorage.removeItem(TOKEN_LOCAL_KEY);
    if (els.token) els.token.value = '';
    updateBadge(false);
    setStatus('Token eliminado de este navegador.', 'info');
  });

  els.list?.addEventListener('input', (event) => {
    const target = event.target;
    const field = target.dataset.field;
    const index = Number(target.dataset.index);
    if (!field || Number.isNaN(index) || !pieces[index]) return;
    pieces[index][field] = target.value;
  });

  els.list?.addEventListener('change', async (event) => {
    const input = event.target;
    if (input.dataset.action !== 'upload') return;
    const index = Number(input.dataset.index);
    const file = input.files?.[0];
    if (!file || !pieces[index]) return;

    try {
      setStatus(`Optimizando imagen "${file.name}"...`);
      const { base64, previewUrl, width, height } = await compressImageToJpeg(file);
      const safeId = pieces[index].id.replace(/[^a-zA-Z0-9_-]/g, '') || `piece-${index + 1}`;
      const filename = `${safeId}.jpg`;
      pieces[index].image = `./images/${filename}`;
      pieces[index].width = width;
      pieces[index].height = height;
      pendingUploads.set(pieces[index].id, {
        path: `public/images/${filename}`,
        base64,
        previewUrl,
      });
      renderPieces();
      setStatus('Imagen comprimida y lista. Pulsa "Publicar en GitHub" para subirla.', 'ok');
    } catch (err) {
      setStatus(err.message, 'error');
    }
  });

  els.list?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const index = Number(btn.dataset.index);
    if (Number.isNaN(index) || !pieces[index]) return;

    if (action === 'up' && index > 0) {
      [pieces[index - 1], pieces[index]] = [pieces[index], pieces[index - 1]];
      renderPieces();
    } else if (action === 'down' && index < pieces.length - 1) {
      [pieces[index + 1], pieces[index]] = [pieces[index], pieces[index + 1]];
      renderPieces();
    } else if (action === 'delete') {
      const removed = pieces.splice(index, 1)[0];
      pendingUploads.delete(removed.id);
      renderPieces();
      setStatus(`"${removed.title}" eliminada de la lista. Pulsa "Publicar en GitHub" para aplicar.`, 'info');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  els.owner = $('#gh-owner');
  els.repo = $('#gh-repo');
  els.branch = $('#gh-branch');
  els.token = $('#gh-token');
  els.remember = $('#gh-remember');
  els.badge = $('#gh-badge');
  els.status = $('#admin-status');
  els.list = $('#admin-pieces-list');
  els.count = $('#admin-count');
  els.connectBtn = $('#btn-connect');
  els.logoutBtn = $('#btn-logout');
  els.addBtn = $('#btn-add-piece');
  els.publishBtn = $('#btn-publish');
  els.downloadBtn = $('#btn-download-json');

  loadConnectionPrefs();
  updateBadge(Boolean(getStoredToken()));
  renderPieces();
  bindEvents();
});
