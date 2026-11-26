/* ============================================================
   boot.js — Pantalla de carga y aviso de error
   ------------------------------------------------------------
   La pantalla de carga se retira cuando el contenido está listo.
   Si algo falla (por ejemplo, abrir index.html con file://), se
   muestra una tarjeta con instrucciones en lugar de una página vacía.
   ============================================================ */

/** Retira la pantalla de carga con un fundido y luego la elimina del DOM. */
export function hideBoot() {
  const boot = document.getElementById('boot');
  if (!boot) return;

  // 1. .is-hidden dispara el fundido en CSS y la ocultamos a lectores de pantalla.
  boot.classList.add('is-hidden');
  boot.setAttribute('aria-hidden', 'true');
  // 2. Tras la transición (~500 ms) quitamos el nodo para no dejarlo encima de la página.
  window.setTimeout(() => boot.remove(), 500);
}

/** Sustituye la pantalla de carga por la tarjeta de error de index.html. */
export function showBootError(error) {
  const boot = document.getElementById('boot');
  const panel = document.getElementById('boot-error');
  if (!panel) return;

  // 1. Ocultamos el cargador y mostramos el panel de error (ya existe en el HTML).
  if (boot) boot.classList.add('is-hidden');
  panel.hidden = false;

  // 2. Dejamos el error completo en la consola para depurar.
  if (error) console.error('[Portafolio] No se pudo iniciar:', error);

  // 3. Añadimos el mensaje concreto (p. ej. qué JSON falló) bajo las instrucciones.
  const message = error?.message;
  if (message) {
    const detail = document.createElement('p');
    detail.className = 'boot-error__alt';
    detail.textContent = message;
    panel.querySelector('.boot-error__card')?.append(detail);
  }
}
