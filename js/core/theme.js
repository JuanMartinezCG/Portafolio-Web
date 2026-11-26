/* ============================================================
   theme.js — Tema claro / oscuro
   ------------------------------------------------------------
   FLUJO: el HTML ya aplica el tema guardado antes de pintar (para
   evitar parpadeos). Este módulo alterna el tema, lo persiste y
   avisa al resto (canvas, botón de tema) con el evento "themechange".
   ============================================================ */

import { read, write } from './storage.js';
import { state } from './state.js';
import { icon } from './icons.js';
import { t } from './i18n.js';

// Clave de localStorage donde se recuerda el tema elegido.
const THEME_KEY = 'jcm-theme';

/** Decide el tema inicial y lo aplica al documento. */
export function initTheme() {
  // 1. Leemos el tema guardado y el que ya puso el script inline de index.html.
  const saved = read(THEME_KEY);
  const current = document.documentElement.dataset.theme;
  // 2. Prioridad: guardado > atributo actual del <html> > preferencia del sistema.
  if (saved === 'dark' || saved === 'light') {
    state.theme = saved;
  } else if (current === 'dark' || current === 'light') {
    state.theme = current;
  } else {
    state.theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  // 3. Aplicamos (data-theme, meta theme-color) y avisamos con "themechange".
  applyTheme(state.theme);
}

/** Alterna claro/oscuro; al ser una elección explícita, se persiste. */
export function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  write(THEME_KEY, state.theme);
  applyTheme(state.theme);
  return state.theme;
}

/** Aplica el tema: el CSS reacciona a [data-theme] y el resto escucha "themechange". */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  syncMetaTheme();
  window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
}

/** El color de la barra del navegador acompaña al tema activo. */
export function syncMetaTheme() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;

  // Colores definidos en site.json; si faltan, usamos los valores por defecto.
  const colors = state.data?.site?.meta;
  const color = state.theme === 'light'
    ? colors?.themeColorLight || '#f6f8fc'
    : colors?.themeColorDark || '#070c18';
  meta.setAttribute('content', color);
}

/** Icono y etiqueta del botón de tema (sol = pasar a claro). */
export function syncThemeButton(ui) {
  const button = document.getElementById('theme-toggle');
  if (!button) return;

  // En oscuro se muestra el sol (acción: pasar a claro) y viceversa.
  const isDark = state.theme === 'dark';
  const label = t(isDark ? ui.a11y.themeDark : ui.a11y.themeLight);
  button.innerHTML = icon(isDark ? 'sun' : 'moon', 18);
  button.setAttribute('aria-label', label);
  button.title = label;
}

/** Escucha cambios del sistema solo cuando no hay preferencia guardada. */
export function watchSystemTheme() {
  const media = window.matchMedia('(prefers-color-scheme: light)');
  // Seguimos los cambios del sistema, salvo que el usuario ya haya elegido un tema.
  media.addEventListener('change', (event) => {
    if (read(THEME_KEY)) return;
    state.theme = event.matches ? 'light' : 'dark';
    applyTheme(state.theme);
  });
}
