/* ============================================================
   storage.js — Acceso seguro a localStorage
   ------------------------------------------------------------
   En navegación privada o con cookies bloqueadas, localStorage
   puede lanzar excepciones. Estas funciones evitan que eso rompa
   el sitio: simplemente se usan los valores por defecto.
   ============================================================ */

/** Lee una clave; si no existe o localStorage falla, devuelve el fallback. */
export function read(key, fallback = null) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch (error) {
    return fallback;
  }
}

/** Guarda una clave; si localStorage falla, se ignora en silencio. */
export function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    /* Sin persistencia: el sitio sigue funcionando durante la sesión. */
  }
}
