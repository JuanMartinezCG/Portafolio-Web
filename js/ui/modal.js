/* ============================================================
   modal.js — Ventana genérica para CV y detalles de proyectos
   ------------------------------------------------------------
   FLUJO:
   1. Un componente llama a openModal({ title, body }).
   2. Se guarda el foco actual, se llena el cuerpo y se muestra.
   3. Se cierra con la X, el fondo o Escape; el foco vuelve a su sitio.
   4. El foco queda atrapado dentro del diálogo mientras está abierto.
   ============================================================ */

// Elemento que tenía el foco antes de abrir (para devolvérselo al cerrar).
let lastFocused = null;
// Temporizador que vacía el cuerpo del modal tras la animación de cierre.
let clearTimer = null;
let initialized = false;

/** Registra una sola vez los listeners de cierre y de teclado. */
export function initModal() {
  if (initialized) return;
  initialized = true;

  const modal = document.getElementById('modal');
  if (!modal) return;

  // 1. La X y el fondo oscuro llevan [data-close] en index.html.
  modal.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', closeModal);
  });

  // 2. Teclado: solo actúa mientras el modal está abierto.
  document.addEventListener('keydown', (event) => {
    if (!modal.classList.contains('is-open')) return;

    // Escape cierra el diálogo.
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }

    // Tab / Shift+Tab se mantienen dentro del diálogo.
    if (event.key === 'Tab') trapFocus(event, modal);
  });
}

/** Abre el modal con un título y un nodo como contenido. */
export function openModal({ title, body }) {
  const modal = document.getElementById('modal');
  const titleNode = document.getElementById('modal-title');
  const bodyNode = document.getElementById('modal-body');
  if (!modal || !titleNode || !bodyNode) return;

  // 1. Si había un cierre en curso, cancelamos su limpieza y guardamos el foco actual.
  window.clearTimeout(clearTimer);
  lastFocused = document.activeElement;

  // 2. Llenamos título y cuerpo.
  titleNode.textContent = title;
  bodyNode.replaceChildren(body);

  // 3. Mostramos el modal y bloqueamos el scroll del fondo (body.modal-open).
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');

  // 4. En el siguiente fotograma (ya visible) movemos el foco a la X.
  requestAnimationFrame(() => {
    const closeButton = modal.querySelector('.modal__close');
    if (closeButton) closeButton.focus({ preventScroll: true });
  });
}

/** Cierra el modal (si está abierto) y devuelve el foco a quien lo abrió. */
export function closeModal() {
  const modal = document.getElementById('modal');
  const bodyNode = document.getElementById('modal-body');
  if (!modal || !modal.classList.contains('is-open')) return;

  // 1. Ocultamos el modal y reactivamos el scroll de la página.
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');

  // 2. Devolvemos el foco solo si el elemento sigue en el DOM (tras un re-render ya no existe).
  if (lastFocused && document.contains(lastFocused)) {
    lastFocused.focus({ preventScroll: true });
  }
  lastFocused = null;

  // Se limpia al terminar la transición para no vaciar el modal si se reabre.
  const body = bodyNode;
  clearTimer = window.setTimeout(() => {
    if (!modal.classList.contains('is-open') && body) body.replaceChildren();
  }, 320);
}

/** Traduce la etiqueta accesible de la X del modal. */
export function setModalCloseLabel(ui) {
  document.querySelectorAll('#modal .modal__close').forEach((button) => {
    button.setAttribute('aria-label', t(ui.actions.close));
  });
}

/** Mantiene el foco dentro del modal: de la última opción salta a la primera y viceversa. */
function trapFocus(event, modal) {
  // 1. Elementos enfocables y visibles (los iframes no tienen offsetParent fiable).
  const focusable = Array.from(
    modal.querySelectorAll(
      'a[href], button:not([disabled]), input, textarea, select, iframe, [tabindex]:not([tabindex="-1"])'
    )
  ).filter((element) => element.offsetParent !== null || element.tagName === 'IFRAME');

  if (!focusable.length) return;

  // 2. Si estamos en un extremo, damos la vuelta al otro.
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
