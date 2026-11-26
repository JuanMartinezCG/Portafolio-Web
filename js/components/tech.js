/* ============================================================
   tech.js — Stack tecnológico
   ------------------------------------------------------------
   FLUJO: cada categoría de data/tech.json se pinta como una tarjeta.
   Los SVG vienen incrustados en js/core/tech-icons.js (generado con
   `npm run icons`) para que funcionen también con Live Server, que
   modifica los .svg al servirlos. Si falta un icono, se ve el monograma.
   ============================================================ */

import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { TECH_ICONS } from '../core/tech-icons.js';
import { container, delay, sectionHead } from './helpers.js';

// Caché ruta → nodo SVG ya validado (o null si falló), para parsear cada icono una sola vez.
const svgCache = new Map();

/** Pinta la sección #stack: una tarjeta por categoría con sus tecnologías. */
export function renderTech(tech, ui) {
  const section = document.getElementById('stack');
  if (!section) return;

  // 1. Una tarjeta por categoría, con aparición escalonada de 50 ms.
  const grid = el('div', { class: 'tech-grid' }, tech.categories.map((category, index) =>
    delay(
      el('article', { class: 'card tech-card reveal' }, [
        el('div', { class: 'tech-card__head' }, [
          el('h3', { text: t(category.title) }),
          // Número de la tarjeta con dos dígitos (01, 02...).
          el('span', { class: 'tech-card__num', text: String(index + 1).padStart(2, '0') }),
        ]),
        // Cada tecnología: icono (o monograma) + nombre.
        el('ul', { class: 'tech-items' }, category.items.map((item) =>
          el('li', { class: 'tech-item' }, [
            techIcon(item),
            el('span', { text: item.name }),
          ])
        )),
      ]),
      index * 50
    )
  ));

  // 2. Encabezado de sección + retícula.
  section.replaceChildren(
    container([sectionHead(ui, 'stack', 'stack-title'), grid])
  );
}

/** Devuelve el icono SVG de una tecnología o, si no existe, su monograma. */
function techIcon(item) {
  // 1. Monograma: el definido en el JSON o las dos primeras letras/dígitos del nombre.
  const fallback = el('span', {
    class: 'tech-item__mono',
    text: item.mono || String(item.name).replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase(),
  });

  // 2. Si hay icono válido, usamos una copia (un mismo nodo no puede estar en dos sitios).
  const svg = item.icon ? getSvg(item.icon) : null;
  if (!svg) return fallback;

  return el('span', { class: 'tech-item__icon' }, [svg.cloneNode(true)]);
}

/** Obtiene el SVG de la caché o lo parsea desde TECH_ICONS la primera vez. */
function getSvg(path) {
  if (!svgCache.has(path)) {
    let svg = null;
    try {
      svg = TECH_ICONS[path] ? parseSvg(TECH_ICONS[path]) : null;
    } catch (error) {
      svg = null;
    }
    svgCache.set(path, svg);
  }
  return svgCache.get(path);
}

/**
 * Convierte el texto SVG en un nodo y lo sanea antes de insertarlo:
 * aunque los SVG son propios, se eliminan scripts y manejadores por seguridad.
 */
function parseSvg(source) {
  // 1. Parseamos como XML SVG; si no es SVG válido, lanzamos error (→ monograma).
  const documentSvg = new DOMParser().parseFromString(source, 'image/svg+xml');
  const svg = documentSvg.documentElement;
  if (svg.namespaceURI !== 'http://www.w3.org/2000/svg' || documentSvg.querySelector('parsererror')) {
    throw new Error('Invalid SVG');
  }

  // 2. Quitamos elementos capaces de ejecutar código o incrustar contenido.
  svg.querySelectorAll('script, foreignObject, iframe, object, embed').forEach((node) => node.remove());
  // 3. Quitamos atributos on* (onclick, onload...) y URLs javascript:.
  svg.querySelectorAll('*').forEach((node) => {
    [...node.attributes].forEach((attribute) => {
      if (/^on/i.test(attribute.name) || /javascript:/i.test(attribute.value)) {
        node.removeAttribute(attribute.name);
      }
    });
  });
  // 4. Clase para el CSS y atributos para que sea decorativo y no reciba foco.
  svg.classList.add('tech-item__svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  return svg;
}
