/* ============================================================
   main.js — Punto de entrada del portafolio
   ------------------------------------------------------------
   FLUJO GENERAL:
   1. Carga los JSON de data/.
   2. Inicializa tema, idioma y modal.
   3. Renderiza todas las secciones dentro de index.html.
   4. Activa fondo, scrollspy y controles de tema/idioma.
   5. Oculta la pantalla de carga y marca el sitio como listo.
   Si cualquier paso falla, se muestra el aviso de error con
   instrucciones para ejecutar el servidor local.
   ============================================================ */

// Módulos de núcleo: datos, estado compartido, idioma y tema.
import { loadData } from './core/data.js';
import { state } from './core/state.js';
import {
  applyStaticI18n,
  initLanguage,
  toggleLanguage,
} from './core/i18n.js';
import {
  initTheme,
  syncMetaTheme,
  syncThemeButton,
  toggleTheme,
  watchSystemTheme,
} from './core/theme.js';
// Módulos de interfaz: modal, animaciones de aparición, scroll, fondo y pantalla de carga.
import { closeModal, initModal } from './ui/modal.js';
import { initReveal } from './ui/reveal.js';
import { initScroll, refreshScrollSpy } from './ui/scroll.js';
import { initCanvas } from './ui/canvas.js';
import { hideBoot, showBootError } from './ui/boot.js';

// Componentes: cada uno pinta una sección de index.html a partir del JSON.
import { renderHeader } from './components/header.js';
import { renderHero } from './components/hero.js';
import { renderAbout } from './components/about.js';
import { renderTech } from './components/tech.js';
import { renderProjects } from './components/projects.js';
import { renderExperience } from './components/experience.js';
import { renderEducation } from './components/education.js';
import { renderContact } from './components/contact.js';
import { renderFooter } from './components/footer.js';

// Bandera para registrar los listeners de los botones una sola vez.
let controlsBound = false;

/**
 * Pinta (o vuelve a pintar) todas las secciones con el idioma activo.
 * Se llama al arrancar y cada vez que cambia el idioma.
 */
function renderAll({ animate = false } = {}) {
  // 1. Tomamos cada bloque de contenido ya cargado en el estado.
  const { site, ui, tech, projects, experience, education } = state.data;

  // 2. Cerramos el modal: su contenido quedaría en el idioma anterior.
  closeModal();

  // 3. Renderizamos cada sección en su contenedor de index.html.
  renderHeader(ui);
  renderHero(site, ui);
  renderTech(tech, ui);
  renderProjects(projects, ui);
  renderExperience(experience, ui);
  renderEducation(education, ui);
  renderContact(site, ui);
  renderAbout(site, ui);
  renderFooter(site, ui);

  // 4. Sincronizamos lo que vive fuera de las secciones (metadatos, botones, a11y).
  applyStaticI18n(state.data);
  syncThemeButton(ui);
  syncMetaTheme();
  // 5. Preparamos las animaciones de aparición y recalculamos el scrollspy
  //    porque los nodos de las secciones son nuevos.
  initReveal({ animate });
  refreshScrollSpy();
}

/** Conecta los botones de tema e idioma del encabezado. */
function bindControls() {
  // Evita re-registrar los listeners si se llama otra vez.
  if (controlsBound) return;
  controlsBound = true;

  // Botón de tema: solo alterna; theme.js emite "themechange" para el resto.
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    toggleTheme();
  });

  // Botón de idioma: cambia el idioma y repinta todo sin repetir animaciones.
  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    toggleLanguage();
    renderAll({ animate: false });
  });

  // El tema también puede cambiar desde la preferencia del sistema.
  window.addEventListener('themechange', () => {
    if (state.data) syncThemeButton(state.data.ui);
  });
}

/**
 * Si la URL llega con un ancla (#proyectos, etc.), desplaza hasta ella.
 * Hace falta porque las secciones se crean después de que el navegador
 * intentó saltar al ancla original.
 */
function scrollToInitialHash() {
  // 1. Sin ancla, o con la de inicio, no hay nada que hacer.
  const hash = window.location.hash;
  if (!hash || hash === '#inicio') return;

  // 2. Un hash mal formado haría fallar querySelector; lo ignoramos.
  let target = null;
  try {
    target = document.querySelector(hash);
  } catch (error) {
    return;
  }
  if (!target) return;

  // 3. Doble requestAnimationFrame: esperamos a que el layout recién
  //    renderizado esté pintado antes de desplazar.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  });
}

/** Arranque de la aplicación: sigue el FLUJO GENERAL descrito arriba. */
async function start() {
  try {
    // 1. Descargamos todo el contenido antes de pintar nada.
    state.data = await loadData();

    // 2. Tema, idioma y modal deben estar listos antes del primer render.
    initTheme();
    initLanguage();
    initModal();

    // 3. Primer render con animaciones de aparición activadas.
    renderAll({ animate: true });

    // 4. Efectos y controles que solo se inicializan una vez.
    initCanvas();
    initScroll();
    bindControls();
    watchSystemTheme();
    scrollToInitialHash();

    // 5. Señal de "listo" (útil para pruebas) y retiramos la pantalla de carga.
    window.__PORTFOLIO_READY__ = true;
    hideBoot();
  } catch (error) {
    // Cualquier fallo (JSON ausente, abierto con file://...) muestra el aviso.
    showBootError(error);
  }
}

start();
