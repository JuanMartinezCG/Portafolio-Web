/* ============================================================
   data.js — Carga de contenido editable
   ------------------------------------------------------------
   FLUJO: todo el texto del sitio vive en data/*.json. Al cambiar
   un JSON (agregar un proyecto, un empleo, una tecnología) basta
   con recargar la página; no hay que tocar el HTML ni el CSS.
   ============================================================ */

// Mapa clave → ruta. La clave será el nombre de la propiedad en state.data.
const FILES = {
  site: 'data/site.json',
  ui: 'data/ui.json',
  tech: 'data/tech.json',
  projects: 'data/projects.json',
  experience: 'data/experience.json',
  education: 'data/education.json',
};

/** Descarga un JSON y traduce los fallos a mensajes legibles para la pantalla de error. */
async function loadJSON(path) {
  // "no-cache" revalida el archivo para que los cambios locales se vean al recargar.
  const response = await fetch(path, { cache: 'no-cache' });
  // Un 404 (archivo renombrado o servidor mal iniciado) se reporta con su código HTTP.
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${path} (HTTP ${response.status}).`);
  }
  // Un JSON con errores de sintaxis (coma de más, comillas) se reporta con el nombre del archivo.
  try {
    return await response.json();
  } catch (error) {
    throw new Error(`El archivo ${path} no contiene JSON válido.`);
  }
}

/**
 * Descarga todos los JSON en paralelo.
 * @returns {Promise<{site, ui, tech, projects, experience, education}>}
 */
export async function loadData() {
  // 1. Lanzamos todas las descargas a la vez y esperamos pares [clave, datos].
  const entries = await Promise.all(
    Object.entries(FILES).map(async ([key, path]) => [key, await loadJSON(path)])
  );
  // 2. Convertimos los pares en un objeto { site, ui, tech, ... }.
  return Object.fromEntries(entries);
}
