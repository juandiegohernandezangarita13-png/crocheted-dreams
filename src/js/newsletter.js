import { SITE_CONFIG } from './config.js';

export function initNewsletter() {
  const forms = document.querySelectorAll('[data-newsletter-form]');
  if (!forms.length) return;

  forms.forEach((form) => {
    const statusEl = form.querySelector('[data-form-status]');
    const emailInput = form.querySelector('input[type="email"]');
    const consentInput = form.querySelector('input[type="checkbox"]');
    const honeypot = form.querySelector('input[name="website"]');
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (honeypot && honeypot.value.trim() !== '') {
        return;
      }

      const email = (emailInput?.value || '').trim();
      if (!email || !emailInput.checkValidity()) {
        if (statusEl) statusEl.textContent = 'Introduce un correo electrónico válido.';
        emailInput?.focus();
        return;
      }

      if (consentInput && !consentInput.checked) {
        if (statusEl) statusEl.textContent = 'Acepta la política de privacidad para continuar.';
        consentInput.focus();
        return;
      }

      const action = (SITE_CONFIG.NEWSLETTER_ACTION || '').trim();
      if (!action) {
        const subject = encodeURIComponent('Suscripción patrones gratuitos · Crocheted Dreams Studio');
        const body = encodeURIComponent(
          `Hola,\n\nMe gustaría recibir los nuevos patrones gratuitos y notas del estudio.\nMi correo: ${email}\n`
        );
        window.location.href = `mailto:${SITE_CONFIG.CONTACT_EMAIL}?subject=${subject}&body=${body}`;
        if (statusEl) {
          statusEl.textContent =
            'Abriendo tu cliente de correo para confirmar la suscripción sin registro en servidor.';
        }
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (statusEl) statusEl.textContent = 'Enviando suscripción…';

      try {
        const res = await fetch(action, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(form),
        });
        if (!res.ok) throw new Error('Error de servidor');
        form.reset();
        if (statusEl) {
          statusEl.textContent =
            '¡Gracias! Revisa tu bandeja de entrada para confirmar la recepción de patrones.';
        }
      } catch {
        if (statusEl) {
          statusEl.textContent =
            'No se pudo completar el envío ahora mismo. Puedes escribirnos directamente por correo.';
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  });
}
