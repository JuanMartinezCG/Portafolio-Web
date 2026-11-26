/* ============================================================
   scroll.js — Progreso de lectura y enlace activo
   ------------------------------------------------------------
   FLUJO:
   1. La barra superior refleja el porcentaje desplazado.
   2. La navegación marca la sección visible con .is-active.
   3. Al cambiar de idioma se reconstruye la navegación, por eso
      refreshScrollSpy() vuelve a enlazar los nodos nuevos.
   ============================================================ */

// Enlaces de la navegación y secciones a las que apuntan.
let navLinks = [];
let sections = [];
// true mientras hay un fotograma pendiente (agrupa eventos de scroll).
let ticking = false;
// Evita registrar los listeners dos veces.
let initialized = false;

/** Registra scroll/resize una sola vez y calcula el estado inicial. */
export function initScroll() {
  if (!initialized) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    initialized = true;
  }
  refreshScrollSpy();
  onScroll();
}

/** Vuelve a leer los enlaces .nav__link y sus secciones destino (#id). */
export function refreshScrollSpy() {
  navLinks = Array.from(document.querySelectorAll('.nav__link'));
  sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
}

/** Limita las actualizaciones a una por fotograma con requestAnimationFrame. */
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateProgress();
    updateActive();
    ticking = false;
  });
}

/** Ancho de la barra de progreso = porcentaje de página recorrido. */
function updateProgress() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;

  // Distancia total que se puede desplazar; el resultado se limita entre 0 y 100 %.
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? window.scrollY / max : 0;
  bar.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
}

/** Marca como activo el enlace de la sección que está bajo el encabezado. */
function updateActive() {
  if (!sections.length) return;

  // 1. Altura aproximada del encabezado fijo (en móvil es más alto).
  const offset = window.innerWidth <= 900 ? 185 : 150;
  // 2. Al llegar al final, gana la última sección aunque sea corta y no alcance el borde.
  const atBottom =
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let activeId = atBottom ? sections[sections.length - 1].id : sections[0].id;

  // 3. Si no, la activa es la última cuya parte superior ya pasó bajo el encabezado.
  if (!atBottom) {
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= offset) activeId = section.id;
    });
  }

  // 4. Aplicamos .is-active y aria-current al enlace correspondiente.
  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${activeId}`;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
