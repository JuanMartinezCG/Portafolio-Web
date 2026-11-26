/* ============================================================
   toast.js — Mensajes breves (copiar correo, etc.)
   ------------------------------------------------------------
   FLUJO: se escribe el texto en #toast, se muestra 2.4 s y se
   oculta. El elemento ya existe en index.html para no crearlo
   en cada interacción.
   ============================================================ */

// Temporizador del ocultado; se reinicia si llega otro mensaje.
let timer = null;

/** Muestra un mensaje breve; uno nuevo reemplaza al anterior y reinicia el tiempo. */
export function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-visible');

  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2400);
}
