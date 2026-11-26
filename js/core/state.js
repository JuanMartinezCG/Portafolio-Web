/* ============================================================
   state.js — Estado compartido de la aplicación
   ------------------------------------------------------------
   Un único objeto evita pasar datos por todas las capas.
   - data: JSON cargado (site, ui, tech, projects, experience, education).
   - lang: "es" | "en".
   - theme: "dark" | "light".
   Los componentes leen este estado a través de los módulos de core.
   ============================================================ */

// Objeto mutable compartido: main.js lo llena y los módulos lo leen/actualizan.
export const state = {
  data: null,
  lang: 'es',
  theme: 'dark',
};
