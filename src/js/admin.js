import '../styles/admin.css';
import initialPieces from '../data/pieces.json';
import { getActiveLang } from './i18n.js';

const DEFAULT_OWNER = 'juandiegohernandezangarita13-png';
const DEFAULT_REPO = 'crocheted-dreams';
const DEFAULT_BRANCH = 'main';
const PIECES_PATH = 'src/data/pieces.json';

const TOKEN_SESSION_KEY = 'cd_admin_token';
const TOKEN_LOCAL_KEY = 'cd_admin_token_saved';
const REPO_LOCAL_KEY = 'cd_admin_repo';

const ADMIN_COPY = {
  es: {
    nav_view: 'Ver web',
    nav_gen: 'Generador',
    eyebrow: 'Gestión editorial · Sin servidor · 100% seguro',
    title: 'Panel de Prendas y Fotos',
    subtitle:
      'Sube fotos desde tu teléfono o PC, edita textos en español e inglés y publica directamente en tu web sin abrir código ni usar Antigravity. Tu clave personal nunca se guarda en el repositorio: vive únicamente en tu navegador.',
    conn_heading: '1. Conexión segura con GitHub',
    badge_connected: 'Conectado a GitHub',
    badge_disconnected: 'Sin conectar',
    lbl_owner: 'Usuario de GitHub',
    lbl_repo: 'Repositorio',
    lbl_branch: 'Rama',
    lbl_token: 'Token personal (Fine-grained PAT)',
    lbl_remember: 'Recordar token en este dispositivo (solo si es tu teléfono o PC personal)',
    btn_connect: 'Conectar y cargar catálogo',
    btn_logout: 'Borrar token',
    btn_download: 'Descargar respaldo JSON',
    help_summary: '¿Cómo creo mi token seguro de un solo minuto?',
    help_html: `<ol>
      <li>Ve a GitHub → <strong>Settings → Developer settings → Personal access tokens → Fine-grained tokens</strong>.</li>
      <li>Pulsa <strong>Generate new token</strong> y ponle nombre <code>crocheted-dreams-admin</code>.</li>
      <li>En <strong>Repository access</strong> elige <strong>Only select repositories → crocheted-dreams</strong>.</li>
      <li>En <strong>Permissions → Repository permissions → Contents</strong> elige <strong>Read and write</strong>.</li>
      <li>Genera el token, pégalo arriba y pulsa <strong>Conectar y cargar catálogo</strong>.</li>
    </ol>`,
    pieces_heading: '2. Tus Prendas',
    btn_add: '+ Añadir prenda',
    btn_publish: 'Publicar en GitHub',
    btn_photo: 'Cambiar foto',
    photo_pending: 'Foto lista para publicar',
    lbl_title_es: 'Título (ES)',
    lbl_title_en: 'Title (EN)',
    lbl_year: 'Año',
    lbl_id: 'ID único',
    lbl_mat_es: 'Materiales (ES)',
    lbl_mat_en: 'Materials (EN)',
    lbl_desc_es: 'Descripción (ES)',
    lbl_desc_en: 'Description (EN)',
    lbl_alt: 'Texto alternativo (accesibilidad / SEO)',
    btn_up: '↑ Subir',
    btn_down: '↓ Bajar',
    btn_delete: 'Eliminar prenda',
    count: (n, p) => `${n} prendas · ${p} foto(s) nueva(s) pendiente(s)`,
    st_need_token: 'Primero introduce tu token personal de GitHub.',
    st_connecting: 'Conectando con tu repositorio en GitHub...',
    st_connected: 'Conectado correctamente. Ya puedes editar textos, subir fotos y publicar.',
    st_conn_err: (m) => `No se pudo conectar: ${m}`,
    st_publishing: 'Publicando cambios en GitHub...',
    st_uploading: (t) => `Subiendo foto de "${t}"...`,
    st_saving: 'Guardando catálogo src/data/pieces.json...',
    st_published: '¡Publicado! GitHub Actions actualizará tu página automáticamente en ~1 minuto.',
    st_pub_err: (m) => `Error al publicar: ${m}`,
    st_backup: 'Copia de respaldo pieces.json descargada.',
    st_added: 'Prenda añadida al inicio de la lista. Sube su foto y pulsa Publicar.',
    st_logout: 'Token eliminado de este navegador.',
    st_optimizing: (name) => `Optimizando imagen "${name}"...`,
    st_img_ready: 'Imagen comprimida y lista. Pulsa "Publicar en GitHub" para subirla.',
    st_deleted: (t) => `"${t}" eliminada de la lista. Pulsa "Publicar en GitHub" para aplicar.`,
    new_title_es: 'Nueva prenda',
    new_title_en: 'New garment',
    new_mat_es: 'Fibra natural · Tejido a mano',
    new_mat_en: 'Natural fiber · Handmade',
    new_desc_es: 'Descripción editorial de la nueva prenda.',
    new_desc_en: 'Editorial description for the new garment.',
  },
  en: {
    nav_view: 'View site',
    nav_gen: 'Generator',
    eyebrow: 'Editorial CMS · Serverless · 100% Secure',
    title: 'Garments & Photos Studio',
    subtitle:
      'Upload photos from your phone or computer, edit copy in Spanish and English, and publish directly to your site without touching code or Antigravity. Your personal token is never committed to the repo: it stays strictly inside your browser.',
    conn_heading: '1. Secure GitHub Connection',
    badge_connected: 'Connected to GitHub',
    badge_disconnected: 'Not connected',
    lbl_owner: 'GitHub Username',
    lbl_repo: 'Repository',
    lbl_branch: 'Branch',
    lbl_token: 'Personal Token (Fine-grained PAT)',
    lbl_remember: 'Remember token on this device (only on your personal phone or PC)',
    btn_connect: 'Connect & load catalog',
    btn_logout: 'Clear token',
    btn_download: 'Download JSON backup',
    help_summary: 'How do I create my secure token in 1 minute?',
    help_html: `<ol>
      <li>Go to GitHub → <strong>Settings → Developer settings → Personal access tokens → Fine-grained tokens</strong>.</li>
      <li>Click <strong>Generate new token</strong> and name it <code>crocheted-dreams-admin</code>.</li>
      <li>Under <strong>Repository access</strong> select <strong>Only select repositories → crocheted-dreams</strong>.</li>
      <li>Under <strong>Permissions → Repository permissions → Contents</strong> select <strong>Read and write</strong>.</li>
      <li>Generate the token, paste it above, and click <strong>Connect & load catalog</strong>.</li>
    </ol>`,
    pieces_heading: '2. Your Garments',
    btn_add: '+ Add garment',
    btn_publish: 'Publish to GitHub',
    btn_photo: 'Change photo',
    photo_pending: 'Photo ready to publish',
    lbl_title_es: 'Title (ES)',
    lbl_title_en: 'Title (EN)',
    lbl_year: 'Year',
    lbl_id: 'Unique ID',
    lbl_mat_es: 'Materials (ES)',
    lbl_mat_en: 'Materials (EN)',
    lbl_desc_es: 'Description (ES)',
    lbl_desc_en: 'Description (EN)',
    lbl_alt: 'Alt text (accessibility / SEO)',
    btn_up: '↑ Move up',
    btn_down: '↓ Move down',
    btn_delete: 'Remove garment',
    count: (n, p) => `${n} garments · ${p} new photo(s) pending`,
    st_need_token: 'Please enter your personal GitHub token first.',
    st_connecting: 'Connecting to your GitHub repository...',
    st_connected: 'Connected! You can now edit text, upload photos, and publish.',
    st_conn_err: (m) => `Could not connect: ${m}`,
    st_publishing: 'Publishing changes to GitHub...',
    st_uploading: (t) => `Uploading photo for "${t}"...`,
    st_saving: 'Saving src/data/pieces.json catalog...',
    st_published: 'Published! GitHub Actions will update your live site automatically in ~1 minute.',
    st_pub_err: (m) => `Publish error: ${m}`,
    st_backup: 'Backup file pieces.json downloaded.',
    st_added: 'Garment added to the top of the list. Upload its photo and click Publish.',
    st_logout: 'Token cleared from this browser.',
    st_optimizing: (name) => `Optimizing image "${name}"...`,
    st_img_ready: 'Image compressed and ready. Click "Publish to GitHub" to upload.',
    st_deleted: (t) => `"${t}" removed from list. Click "Publish to GitHub" to apply.`,
    new_title_es: 'Nueva prenda',
    new_title_en: 'New garment',
    new_mat_es: 'Fibra natural · Tejido a mano',
    new_mat_en: 'Natural fiber · Handmade',
    new_desc_es: 'Descripción editorial de la nueva prenda.',
    new_desc_en: 'Editorial description for the new garment.',
  },
};

function t() {
  return ADMIN_COPY[getActiveLang() === 'en' ? 'en' : 'es'];
}

let pieces = initialPieces.map((p) => ({ ...p }));
const pendingUploads = new Map();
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
  els.badge.textContent = connected ? t().badge_connected : t().badge_disconnected;
  els.badge.classList.toggle('is-connected', connected);
}

function applyAdminLanguage() {
  const copy = t();
  document.querySelectorAll('[data-admin-i18n]').forEach((el) => {
    const key = el.getAttribute('data-admin-i18n');
    if (copy[key] && typeof copy[key] === 'string') {
      el.textContent = copy[key];
    }
  });
  const helpBox = $('#admin-help-steps');
  if (helpBox) helpBox.innerHTML = copy.help_html;
  updateBadge(Boolean(getStoredToken()));
  renderPieces();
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
    // ignore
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
  if (!token) throw new Error(t().st_need_token);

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
    return await githubRequest(
      `/repos/${owner}/${repo}/contents/${repoPath}?ref=${encodeURIComponent(branch)}`
    );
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
    reader.onerror = () => reject(new Error('Could not read image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Invalid image file.'));
    image.src = dataUrl;
  });

  const scale = Math.min(1, maxWidth / img.width);
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(img, 0, 0, width, height);

  const jpegUrl = canvas.toDataURL('image/jpeg', quality);
  return { base64: jpegUrl.split(',')[1], previewUrl: jpegUrl, width, height };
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
  const copy = t();
  els.list.innerHTML = pieces
    .map((piece, index) => {
      const pending = pendingUploads.get(piece.id);
      const previewSrc = pending ? pending.previewUrl : piece.image;
      return `
        <article class="admin-piece-card" data-index="${index}">
          <div class="admin-photo-box">
            <img class="admin-photo-preview" src="${escapeHtml(previewSrc)}" alt="${escapeHtml(piece.alt || piece.title)}" />
            <label class="admin-file-label">
              ${copy.btn_photo}
              <input type="file" accept="image/*" data-action="upload" data-index="${index}" />
            </label>
            ${pending ? `<span class="admin-help">${copy.photo_pending}</span>` : ''}
          </div>

          <div class="admin-piece-fields">
            <div class="admin-grid-2">
              <div class="admin-field">
                <label>${copy.lbl_title_es}</label>
                <input class="input-field" data-field="title" data-index="${index}" value="${escapeHtml(piece.title)}" />
              </div>
              <div class="admin-field">
                <label>${copy.lbl_title_en}</label>
                <input class="input-field" data-field="titleEn" data-index="${index}" value="${escapeHtml(piece.titleEn || '')}" />
              </div>
            </div>

            <div class="admin-grid-2">
              <div class="admin-field">
                <label>${copy.lbl_year}</label>
                <input class="input-field" data-field="year" data-index="${index}" value="${escapeHtml(piece.year)}" />
              </div>
              <div class="admin-field">
                <label>${copy.lbl_id}</label>
                <input class="input-field" data-field="id" data-index="${index}" value="${escapeHtml(piece.id)}" />
              </div>
            </div>

            <div class="admin-grid-2">
              <div class="admin-field">
                <label>${copy.lbl_mat_es}</label>
                <input class="input-field" data-field="materials" data-index="${index}" value="${escapeHtml(piece.materials)}" />
              </div>
              <div class="admin-field">
                <label>${copy.lbl_mat_en}</label>
                <input class="input-field" data-field="materialsEn" data-index="${index}" value="${escapeHtml(piece.materialsEn || '')}" />
              </div>
            </div>

            <div class="admin-grid-2">
              <div class="admin-field">
                <label>${copy.lbl_desc_es}</label>
                <textarea class="input-field" data-field="description" data-index="${index}">${escapeHtml(piece.description)}</textarea>
              </div>
              <div class="admin-field">
                <label>${copy.lbl_desc_en}</label>
                <textarea class="input-field" data-field="descriptionEn" data-index="${index}">${escapeHtml(piece.descriptionEn || '')}</textarea>
              </div>
            </div>

            <div class="admin-field">
              <label>${copy.lbl_alt}</label>
              <input class="input-field" data-field="alt" data-index="${index}" value="${escapeHtml(piece.alt || '')}" />
            </div>

            <div class="admin-piece-toolbar">
              <div style="display: flex; gap: 0.5rem;">
                <button type="button" class="btn btn--sm" data-action="up" data-index="${index}" ${index === 0 ? 'disabled' : ''}>${copy.btn_up}</button>
                <button type="button" class="btn btn--sm" data-action="down" data-index="${index}" ${index === pieces.length - 1 ? 'disabled' : ''}>${copy.btn_down}</button>
              </div>
              <button type="button" class="btn btn--accent btn--sm" data-action="delete" data-index="${index}">${copy.btn_delete}</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  if (els.count) {
    els.count.textContent = copy.count(pieces.length, pendingUploads.size);
  }
}

async function connectAndLoad() {
  saveConnectionPrefs();
  setStatus(t().st_connecting);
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
    setStatus(t().st_connected, 'ok');
  } catch (err) {
    updateBadge(false);
    setStatus(t().st_conn_err(err.message), 'error');
  }
}

async function publishChanges() {
  saveConnectionPrefs();
  const token = (els.token?.value || getStoredToken()).trim();
  if (!token) {
    setStatus(t().st_need_token, 'error');
    return;
  }

  els.publishBtn.disabled = true;
  setStatus(t().st_publishing);

  try {
    for (const piece of pieces) {
      const pending = pendingUploads.get(piece.id);
      if (!pending) continue;
      setStatus(t().st_uploading(piece.title));
      await putFile(pending.path, pending.base64, `chore(admin): update photo for ${piece.id}`);
      pendingUploads.delete(piece.id);
    }

    setStatus(t().st_saving);
    await putFile(
      PIECES_PATH,
      utf8ToBase64(`${JSON.stringify(pieces, null, 2)}\n`),
      'chore(admin): update garment catalog'
    );

    renderPieces();
    setStatus(t().st_published, 'ok');
  } catch (err) {
    setStatus(t().st_pub_err(err.message), 'error');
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
  setStatus(t().st_backup, 'ok');
}

function addNewPiece() {
  const copy = t();
  const num = String(pieces.length + 1).padStart(2, '0');
  const id = `piece-${num}-${Date.now().toString(36).slice(-4)}`;
  pieces.unshift({
    id,
    title: copy.new_title_es,
    titleEn: copy.new_title_en,
    year: String(new Date().getFullYear()),
    materials: copy.new_mat_es,
    materialsEn: copy.new_mat_en,
    description: copy.new_desc_es,
    descriptionEn: copy.new_desc_en,
    image: './images/piece-01.jpg',
    width: 900,
    height: 1200,
    alt: 'Crocheted Dreams Studio handmade crochet garment',
  });
  renderPieces();
  setStatus(copy.st_added, 'info');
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
    setStatus(t().st_logout, 'info');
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
      setStatus(t().st_optimizing(file.name));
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
      setStatus(t().st_img_ready, 'ok');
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
      setStatus(t().st_deleted(removed.title), 'info');
    }
  });

  document.addEventListener('cd:langchange', applyAdminLanguage);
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
  applyAdminLanguage();
  bindEvents();
});
