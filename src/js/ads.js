import { SITE_CONFIG } from './config.js';

let adsScriptLoaded = false;

export function initAds() {
  const slots = document.querySelectorAll('.ad-slot');
  if (!slots.length) return;

  const client = (SITE_CONFIG.ADSENSE_CLIENT || '').trim();
  const isDev = import.meta.env.DEV;

  if (!client) {
    if (isDev) {
      slots.forEach((slot) => {
        slot.classList.add('is-dev-placeholder');
        slot.innerHTML =
          '<span class="ad-label">Espacio AdSense (oculto en producción hasta configurar ADSENSE_CLIENT)</span>';
      });
    }
    return;
  }

  if (!adsScriptLoaded) {
    adsScriptLoaded = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);
  }

  slots.forEach((slot) => {
    const slotId = slot.dataset.adSlot || '';
    if (!slotId) return;
    slot.classList.add('is-visible');
    slot.innerHTML = `
      <span class="ad-label">Publicidad</span>
      <ins class="adsbygoogle"
           style="display:block;width:100%"
           data-ad-client="${client}"
           data-ad-slot="${slotId}"
           data-ad-format="auto"
           data-full-width-responsive="true"></ins>
    `;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script will initialize queued slots on load
    }
  });
}
