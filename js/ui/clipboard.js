/* ============================================================
   clipboard.js — Copiar el correo al portapapeles
   ------------------------------------------------------------
   Intenta la API moderna (solo en HTTPS o localhost) y recurre a
   un textarea temporal cuando no está disponible.
   ============================================================ */

/** Copia texto al portapapeles. Devuelve true si funcionó. */
export async function copyText(text) {
  // 1. API moderna: asíncrona y sin tocar el DOM, pero exige contexto seguro.
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    /* Se intenta el método clásico. */
  }

  // 2. Método clásico: textarea invisible + execCommand('copy').
  try {
    const textarea = document.createElement('textarea');
    // Guardamos el foco para devolverlo después (accesibilidad de teclado).
    const previousFocus = document.activeElement;
    textarea.value = text;
    // readonly evita que se abra el teclado en móviles; fuera de pantalla no se ve.
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-1000px';
    document.body.append(textarea);
    // Seleccionamos todo el texto (setSelectionRange cubre iOS) y copiamos.
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const ok = document.execCommand('copy');
    // Limpiamos y devolvemos el foco a donde estaba.
    textarea.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    return ok;
  } catch (error) {
    return false;
  }
}
