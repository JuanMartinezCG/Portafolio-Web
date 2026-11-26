/* ============================================================
   contact.js — Contacto y formulario
   ------------------------------------------------------------
   FLUJO:
   1. El bloque izquierdo reúne la presentación y los botones:
      WhatsApp, LinkedIn, GitHub, Correo (copia la dirección al
      portapapeles, nunca abre el cliente de correo) y CV.
   2. WhatsApp solo aparece si profile.whatsapp tiene un número.
   3. El formulario (nombre + correo + mensaje) envía un correo a
      profile.email mediante FormSubmit por AJAX. El correo del
      visitante va como _replyto: al pulsar "Responder" en Outlook
      la respuesta le llega directamente a él.
   4. La PRIMERA vez FormSubmit manda un correo de activación a
      profile.email; hasta confirmarlo, los mensajes no llegan
      (ya está activado para juan.martinez.dev@outlook.com).
   ============================================================ */

import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { iconNode } from '../core/icons.js';
import { copyEmail } from '../ui/copy-email.js';
import { openCvModal } from '../ui/cv-modal.js';
import { container, whatsappUrl } from './helpers.js';

// Validación sencilla de correo: algo@algo.algo, sin espacios.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Pinta la sección #contacto completa (botones + formulario). */
export function renderContact(site, ui) {
  const section = document.getElementById('contacto');
  if (!section) return;

  const profile = site.profile;
  // Si site.contact.formEndpoint está definido se usa ese servicio;
  // si no, FormSubmit reenvía el formulario a profile.email.
  const endpoint = site.contact.formEndpoint || `https://formsubmit.co/ajax/${profile.email}`;

  // 1. Fila de botones de contacto directo.
  const actions = el('div', { class: 'contact__actions' }, [
    whatsappLink(profile, ui), // null si no hay número → el helper el() lo ignora
    el('a', {
      class: 'btn',
      href: profile.links.linkedin,
      target: '_blank',
      rel: 'noopener noreferrer',
    }, [iconNode('linkedin'), 'LinkedIn']),
    el('a', {
      class: 'btn',
      href: profile.links.github,
      target: '_blank',
      rel: 'noopener noreferrer',
    }, [iconNode('github'), 'GitHub']),
    // "Correo" copia la dirección al portapapeles y muestra un aviso (toast).
    el('button', {
      class: 'btn',
      type: 'button',
      title: t(ui.actions.copyEmail),
      'aria-label': `${t(ui.actions.copyEmail)}: ${profile.email}`,
      onclick: () => copyEmail(profile.email, ui),
    }, [iconNode('mail'), t(ui.actions.email)]),
    el('button', { class: 'btn', type: 'button', onclick: openCvModal }, [
      iconNode('download'),
      t(ui.actions.viewCv),
    ]),
  ]);

  // 2. Panel de dos columnas: presentación a la izquierda, formulario a la derecha.
  const panel = el('div', { class: 'contact reveal' }, [
    el('div', { class: 'contact__inner' }, [
      el('div', { class: 'contact__intro' }, [
        el('p', { class: 'eyebrow', text: t(ui.sections.contact.eyebrow) }),
        el('h2', { id: 'contact-title', text: t(site.contact.title) }),
        el('p', { class: 'contact__text', text: t(site.contact.text) }),
        actions,
      ]),
      contactForm(endpoint, ui),
    ]),
  ]);

  // 3. Reemplaza el contenido anterior (importante al cambiar de idioma).
  section.replaceChildren(container(panel));
}

/** Botón de WhatsApp con mensaje inicial; null si no hay número configurado. */
function whatsappLink(profile, ui) {
  const url = whatsappUrl(profile, ui);
  if (!url) return null;

  return el('a', {
    class: 'btn btn--whatsapp',
    href: url,
    target: '_blank',
    rel: 'noopener noreferrer',
  }, [iconNode('whatsapp'), t(ui.actions.whatsapp)]);
}

/** Construye el formulario y conecta su envío a FormSubmit. */
function contactForm(endpoint, ui) {
  // Zona de mensajes de estado; aria-live hace que los lectores de pantalla la anuncien.
  const status = el('p', {
    class: 'contact-form__status',
    role: 'status',
    'aria-live': 'polite',
  });

  // El texto del botón cambia a "Enviando…" mientras dura la petición.
  const submitLabel = el('span', { text: t(ui.form.send) });
  const submit = el('button', {
    class: 'btn btn--primary contact-form__submit',
    type: 'submit',
  }, [iconNode('arrow-right'), submitLabel]);

  // novalidate: desactiva las burbujas nativas del navegador; validamos nosotros
  // y mostramos un único mensaje en el idioma activo.
  const form = el('form', {
    class: 'contact-form',
    novalidate: true,
    'aria-label': t(ui.form.title),
  }, [
    el('h3', { class: 'contact-form__title', text: t(ui.form.title) }),
    field('name', t(ui.form.name), {
      type: 'text',
      autocomplete: 'name',
      maxlength: '80',
      minlength: '2',
    }),
    field('email', t(ui.form.email), {
      type: 'email',
      autocomplete: 'email',
      inputmode: 'email',
      maxlength: '120',
    }),
    messageField(t(ui.form.message)),
    // Honeypot anti-spam: campo invisible para personas. Si un bot lo llena,
    // fingimos éxito y no enviamos nada.
    el('input', {
      class: 'contact-form__hp',
      type: 'text',
      name: '_honey',
      tabindex: '-1',
      autocomplete: 'off',
      'aria-hidden': 'true',
    }),
    submit,
    el('p', { class: 'contact-form__note', text: t(ui.form.note) }),
    status,
    el('p', { class: 'contact-form__privacy', text: t(ui.form.privacy) }),
  ]);

  form.addEventListener('submit', async (event) => {
    // 1. Evita la recarga de la página: el envío se hace por fetch.
    event.preventDefault();

    // 2. Lee y limpia los valores escritos por el visitante.
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const honey = String(data.get('_honey') || '').trim();

    // 3. Validación: nombre (2+ letras), correo con formato válido y mensaje.
    if (name.length < 2 || !EMAIL_RE.test(email) || !message || !form.checkValidity()) {
      setStatus(status, 'error', t(ui.form.invalid));
      return;
    }

    // 4. Si el honeypot tiene texto es un bot: respuesta falsa de éxito.
    if (honey) {
      form.reset();
      setStatus(status, 'success', t(ui.form.success));
      return;
    }

    // 5. Estado "enviando": bloquea el botón para evitar envíos dobles.
    submit.disabled = true;
    submitLabel.textContent = t(ui.form.sending);
    setStatus(status, '', '');

    const controller = new AbortController();
    // FormSubmit a veces tarda 10–20 s en responder; 45 s evita cortar envíos válidos.
    const timeout = window.setTimeout(() => controller.abort(), 45000);

    // 6. Arma los datos. FormData (multipart) es una "petición simple": el
    //    navegador no hace la consulta previa OPTIONS de CORS, que con JSON
    //    duplicaba el tiempo de espera.
    const payload = new FormData();
    payload.append('nombre', name);
    payload.append('correo', email);
    payload.append('mensaje', message);
    payload.append('_replyto', email); // "Responder" en el correo va al visitante
    payload.append('_subject', `Nuevo mensaje desde el portafolio — ${name}`);
    payload.append('_template', 'table');
    payload.append('_captcha', 'false');
    payload.append('_honey', honey);

    try {
      // 7. Envía a FormSubmit y espera su respuesta JSON.
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
        body: payload,
      });

      const result = await response.json().catch(() => ({}));
      // FormSubmit responde success como booleano o como texto "true"/"false".
      const failed = !response.ok || result.success === false || result.success === 'false';
      if (failed) {
        // FormSubmit explica aquí el motivo (p. ej. "This form needs Activation").
        throw new Error(result.message || `FormSubmit HTTP ${response.status}`);
      }

      // 8a. Éxito: limpia el formulario y avisa.
      form.reset();
      setStatus(status, 'success', t(ui.form.success));
    } catch (error) {
      // 8b. Error de red, timeout o rechazo: el motivo queda en la consola.
      console.warn('[contacto] El mensaje no se envió:', error.message);
      setStatus(status, 'error', t(ui.form.error));
    } finally {
      // 9. Siempre: cancela el temporizador y restaura el botón.
      window.clearTimeout(timeout);
      submit.disabled = false;
      submitLabel.textContent = t(ui.form.send);
    }
  });

  return form;
}

/** Campo de una línea (label + input) con id "contact-<name>". */
function field(name, label, options) {
  return el('div', { class: 'contact-form__field' }, [
    el('label', { htmlFor: `contact-${name}`, text: label }),
    el('input', {
      class: 'contact-form__input',
      id: `contact-${name}`,
      name,
      required: true,
      ...options,
    }),
  ]);
}

/** Área de texto para el mensaje (máx. 2000 caracteres). */
function messageField(label) {
  return el('div', { class: 'contact-form__field' }, [
    el('label', { htmlFor: 'contact-message', text: label }),
    el('textarea', {
      class: 'contact-form__input contact-form__textarea',
      id: 'contact-message',
      name: 'message',
      rows: 5,
      maxlength: 2000,
      required: true,
    }),
  ]);
}

/** Muestra un mensaje de estado; type = 'success' | 'error' | '' (vacío lo oculta). */
function setStatus(node, type, message) {
  node.className = type ? `contact-form__status is-${type}` : 'contact-form__status';
  node.textContent = message;
}
