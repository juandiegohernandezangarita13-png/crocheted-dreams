# Crocheted Dreams Studio & Circular Crochet Pattern Generator

Aplicación web estática (multi-página con Vite, HTML/CSS/JS puro) dividida en dos experiencias integradas:

1. **Crocheted Dreams Studio** (`/`): vitrina editorial de arte ponible en crochet artesanal y moda circular, galería con lightbox accesible, sección de encargos a medida y enlace directo a Instagram/correo.
2. **Circular Crochet Pattern Generator** (`/generator.html`): generador gratuito 100% client-side (sin backend ni costes recurrentes) con cálculo de vueltas, escalonado de aumentos, diagrama vectorial SVG, exportación a SVG/PNG/PDF y copia de instrucciones o enlace compartible.

---

## Desarrollo local

```bash
npm install
npm run dev
```

Comandos disponibles:

- `npm run dev`: servidor de desarrollo local con recarga en caliente.
- `npm test`: ejecuta las pruebas unitarias de la lógica de patrones (`tests/pattern.test.js`).
- `npm run build`: genera la carpeta estática `dist/` lista para producción.
- `npm run preview`: previsualiza el build de producción en local (`http://localhost:4173`).

---

## Placeholders que debes personalizar antes de publicar

Revisa y edita principalmente estos archivos:

1. **`src/js/config.js`**:
   - `SITE_URL`: tu dominio definitivo (ej. `https://tudominio.com`).
   - `INSTAGRAM_URL` / `INSTAGRAM_HANDLE`: tu perfil real de Instagram.
   - `CONTACT_EMAIL`: correo de encargos y contacto.
   - `ADSENSE_CLIENT`: tu ID `ca-pub-...` si deseas activar anuncios.
   - `NEWSLETTER_ACTION`: endpoint gratuito (Buttondown, Formspree, Brevo, etc.) para capturar correos sin servidor propio.
   - `AFFILIATE_LINKS`: tus enlaces reales de afiliados de ganchillos y lanas.
2. **`src/data/pieces.js`** y **`public/images/`**: sustituye los títulos, materiales, descripciones y fotografías por tus piezas originales de Google Sites.
3. **Metadatos SEO en `index.html`, `generator.html`, `privacy.html`, `public/sitemap.xml`, `public/robots.txt` y `CNAME.example`**: actualiza `crocheteddreams.studio` si usas otro dominio.

---

## Despliegue gratuito

### Opción A: GitHub Pages (plantilla en `deploy/github-pages-workflow.yml`)
1. Sube el repositorio a GitHub en la rama `main`.
2. Para despliegue automático por Actions, copia `deploy/github-pages-workflow.yml` a `.github/workflows/deploy.yml` y selecciona **Source: GitHub Actions** en **Settings → Pages** (o publica `dist/` en la rama `gh-pages`).
3. Cuando configures tu dominio en Porkbun, renombra `CNAME.example` a `public/CNAME` (o indícalo en **Settings → Pages → Custom domain**) y marca **Enforce HTTPS**.

### Opción B: Render Static Site (incluido en `render.yaml`)
1. Crea un nuevo **Static Site** en Render conectado a tu repositorio (o importa el Blueprint con `render.yaml`).
2. Build Command: `npm ci && npm run build` · Publish Directory: `dist`.
3. Añade tu dominio personalizado en **Settings → Custom Domains** de Render.

---

## Conectar tu dominio en Porkbun

### Si despliegas en GitHub Pages:
En el panel DNS de Porkbun, elimina registros `A`/`ALIAS` conflictivos para el dominio raíz (`@`) y añade:
- **4 registros `A`** para `@` (raíz):
  - `185.199.108.153`
  - `185.199.109.153`
  - `185.199.110.153`
  - `185.199.111.153`
- **1 registro `CNAME`** para `www` → `<tu-usuario>.github.io`

### Si despliegas en Render:
Sigue exactamente el registro `ALIAS`/`ANAME` (para `@`) y `CNAME` (para `www`) que Render te mostrará al añadir el dominio personalizado en su panel.

---

## Monetización y cumplimiento (AdSense, Newsletter y Afiliados)

- **AdSense**: mientras `ADSENSE_CLIENT` esté vacío (`''`), no se carga ningún script externo ni se muestran huecos rotos en producción. Cuando obtengas aprobación, añade tu ID en `src/js/config.js` y tu línea en `public/ads.txt`.
  > **Nota legal (UE/EEE):** Antes de activar AdSense con tráfico europeo, incorpora una plataforma de gestión de consentimiento (CMP / banner de cookies compatible con TCF, por ejemplo la propia herramienta gratuita de Google en la consola de AdSense).
- **Newsletter gratuita**: configura una cuenta gratuita en **Buttondown** o **Formspree** y pega la URL de envío en `NEWSLETTER_ACTION` en `src/js/config.js`.
- **Afiliados**: todos los enlaces de materiales en `/generator.html` incluyen `rel="sponsored noopener noreferrer"` y un aviso de transparencia visible.
