/* ============================================================
   reveal.js — Aparición de bloques al hacer scroll
   ------------------------------------------------------------
   FLUJO: los elementos con .reveal empiezan invisibles y reciben
   .is-in cuando entran en pantalla. Si el usuario prefiere menos
   movimiento, o el navegador no soporta IntersectionObserver, se
   muestran todos de inmediato.
   ============================================================ */

// Un único IntersectionObserver reutilizado entre renders.
let observer = null;

/**
 * Prepara la aparición de los bloques .reveal todavía ocultos.
 * Con animate=false (cambio de idioma) se muestran al instante.
 */
export function initReveal({ animate = true } = {}) {
  // 1. Solo los bloques que aún no se han mostrado.
  const nodes = document.querySelectorAll('.reveal:not(.is-in)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 2. Sin animación: los mostramos todos de golpe.
  if (!animate || reduce || !('IntersectionObserver' in window)) {
    nodes.forEach((node) => node.classList.add('is-in'));
    return;
  }

  // 3. Creamos el observador la primera vez: al entrar un 12 % del bloque en
  //    pantalla (con margen inferior) se añade .is-in y se deja de observar.
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
  }

  // Al cambiar de idioma se reconstruye el DOM: se vuelven a observar los nodos nuevos.
  observer.disconnect();
  nodes.forEach((node) => observer.observe(node));
}
