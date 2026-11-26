/* ============================================================
   helpers.js — Piezas compartidas por los componentes
   ------------------------------------------------------------
   FLUJO: evita repetir la estructura de encabezados, etiquetas y
   enlaces sociales en cada sección.
   ============================================================ */

import { el, withDelay } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { iconNode } from '../core/icons.js';

/** Envuelve el contenido en .container (ancho máximo y márgenes laterales). */
export function container(children) {
  return el('div', { class: 'container' }, children);
}

/** Cabecera reutilizable: numeración, título y texto de apoyo. */
export function sectionHead(ui, key, titleId, delayMs = 0) {
  // Los textos de cada cabecera viven en ui.json → sections[key].
  const section = ui.sections[key];
  return withDelay(
    el('div', { class: 'section__head reveal' }, [
      el('p', { class: 'eyebrow', text: t(section.eyebrow) }),
      el('h2', { class: 'section__title', id: titleId, text: t(section.title) }),
      el('p', { class: 'section__lead', text: t(section.lead) }),
    ]),
    delayMs
  );
}

/** Alias corto de withDelay para el escalonado de las animaciones. */
export function delay(node, ms) {
  return withDelay(node, ms);
}

/** Etiqueta (chip) de texto; accent=true la pinta con el color de acento. */
export function tag(text, accent = false) {
  return el('span', { class: accent ? 'tag tag--accent' : 'tag', text });
}

/** Enlace cuadrado solo-icono para el hero. */
export function socialLink(href, label, iconName) {
  return el(
    'a',
    {
      class: 'icon-btn',
      href,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': label,
      title: label,
    },
    [iconNode(iconName)]
  );
}

/** Enlace de WhatsApp con mensaje inicial; vacío si no hay número. */
export function whatsappUrl(profile, ui) {
  // Nos quedamos solo con los dígitos (wa.me no admite "+", espacios ni guiones)
  // y codificamos el mensaje predefinido para la URL.
  const number = String(profile.whatsapp || '').replace(/\D/g, '');
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(t(ui.whatsappText))}` : '';
}
