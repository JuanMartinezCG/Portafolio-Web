/* ============================================================
   i18n.js — Idioma español / inglés
   ------------------------------------------------------------
   FLUJO: cada texto bilingüe en el JSON se ve como { es, en }.
   t() elige el idioma activo y pick() hace el fallback.
   Al cambiar de idioma se vuelve a renderizar el sitio completo;
   así no quedan textos "congelados" en un idioma.
   ============================================================ */

import { pick } from './dom.js';
import { read, write } from './storage.js';
import { state } from './state.js';

// Clave de localStorage donde se recuerda el idioma elegido.
const LANG_KEY = 'jcm-lang';

/** Decide el idioma inicial: guardado > idioma del navegador > español. */
export function initLanguage() {
  // 1. Preferencia guardada en una visita anterior (si existe).
  const saved = read(LANG_KEY);
  // 2. Idioma del navegador como respaldo.
  const browser = (navigator.language || 'es').toLowerCase();
  // 3. Solo aceptamos "es"/"en"; cualquier otro valor guardado se descarta.
  state.lang = saved === 'en' || saved === 'es' ? saved : browser.startsWith('en') ? 'en' : 'es';
  // 4. <html lang> afecta lectores de pantalla y separación silábica.
  document.documentElement.lang = state.lang;
}

/** Alterna es/en y lo persiste. El re-render lo hace main.js. */
export function toggleLanguage() {
  state.lang = state.lang === 'es' ? 'en' : 'es';
  write(LANG_KEY, state.lang);
  document.documentElement.lang = state.lang;
  return state.lang;
}

/** Texto visible según el idioma activo. */
export function t(value) {
  return pick(value, state.lang);
}

/**
 * Actualiza etiquetas que viven fuera de las secciones renderizadas:
 * botones del encabezado, metadatos SEO y textos de accesibilidad.
 */
export function applyStaticI18n(data) {
  // 1. Atributo lang del documento.
  const { site, ui } = data;
  const html = document.documentElement;
  html.lang = state.lang;

  // 2. Textos de accesibilidad fijos en index.html (enlace de salto y navegaciones).
  const skip = document.querySelector('.skip-link');
  if (skip) skip.textContent = t(ui.a11y.skip);

  const nav = document.getElementById('main-nav');
  if (nav) nav.setAttribute('aria-label', t(ui.a11y.mainNav));

  const socialNav = document.getElementById('footer-links');
  if (socialNav) socialNav.setAttribute('aria-label', t(ui.a11y.socialNav));

  // 3. El botón muestra el idioma AL que se cambiará (EN cuando estamos en español).
  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.textContent = state.lang === 'es' ? 'EN' : 'ES';
    langBtn.setAttribute('aria-label', t(state.lang === 'es' ? ui.a11y.langToEn : ui.a11y.langToEs));
    langBtn.title = langBtn.getAttribute('aria-label');
  }

  // 4. Etiqueta del botón de cerrar del modal (los demás [data-close] son el fondo).
  document.querySelectorAll('#modal [data-close]').forEach((button) => {
    if (button.classList.contains('modal__close')) button.setAttribute('aria-label', t(ui.actions.close));
  });

  // 5. Metadatos SEO / redes sociales en el idioma activo.
  const description = t(site.meta.description);
  setMeta('name', 'description', description);
  setMeta('property', 'og:description', description);
  setMeta('name', 'twitter:description', description);
  setMeta('property', 'og:locale', state.lang === 'en' ? 'en_US' : 'es_CO');
}

/** Actualiza el content de una <meta> existente (no crea etiquetas nuevas). */
function setMeta(attribute, key, content) {
  const meta = document.querySelector(`meta[${attribute}="${key}"]`);
  if (meta) meta.setAttribute('content', content);
}
