/* ============================================================
   education.js — Formación académica y complementaria
   ------------------------------------------------------------
   FLUJO: cada título de data/education.json se pinta como una
   tarjeta dentro de una retícula de dos columnas.
   ============================================================ */

import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { container, delay, sectionHead, tag } from './helpers.js';

/** Pinta la sección #formacion: primero los títulos y luego la formación complementaria. */
export function renderEducation(education, ui) {
  const section = document.getElementById('formacion');
  if (!section) return;

  // 1. Títulos principales, con aparición escalonada de 70 ms.
  const degrees = education.degrees.map((degree, index) =>
    delay(studyCard(degree), index * 70)
  );

  // 2. Formación complementaria (opcional en el JSON); continúa el escalonado.
  const complementary = (education.complementary || []).map((item, index) =>
    delay(studyCard(item), 70 + index * 70)
  );

  // 3. Todas las tarjetas comparten la misma retícula.
  section.replaceChildren(
    container([
      sectionHead(ui, 'education', 'education-title'),
      el('div', { class: 'edu-grid' }, [...degrees, ...complementary]),
    ])
  );
}

/** Tarjeta de un estudio: sello, institución, título, periodo, descripción y etiquetas. */
function studyCard(item) {
  // La ciudad/país es opcional: si existe se añade tras la institución.
  const institution = item.location
    ? `${item.institution} · ${t(item.location)}`
    : item.institution;

  return el(
    'article',
    { class: 'card edu reveal' },
    [
      el('div', { class: 'edu__top' }, [
        el('span', {
          class: 'edu__mark',
          // Sello: el definido en el JSON o, si falta, las iniciales de la institución.
          text: item.mark || initials(item.institution),
        }),
        el('div', {}, [
          el('span', { class: 'edu__institution', text: institution }),
          el('h3', { text: t(item.title) }),
        ]),
      ]),
      el('span', { class: 'edu__period', text: t(item.period) }),
      el('p', { class: 'edu__desc', text: t(item.description) }),
      // Las etiquetas solo se pintan si hay alguna.
      item.tags?.length
        ? el('div', { class: 'tags' }, item.tags.map((value) => tag(value)))
        : null,
    ]
  );
}

/** Iniciales de las dos primeras palabras (sin paréntesis); "ED" si no hay texto. */
function initials(text = '') {
  return (
    text
      .replace(/[()]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase() || 'ED'
  );
}
