/* ============================================================
   canvas.js — Fondo de partículas conectadas
   ------------------------------------------------------------
   FLUJO:
   1. Se ajusta el canvas al tamaño real de la ventana (con DPR).
   2. Se crean partículas que se mueven lentamente y se conectan
      cuando están cerca.
   3. El color se lee del token --accent, así que cambia con el tema.
   4. Respeta prefers-reduced-motion y se pausa al ocultar la pestaña.
   ============================================================ */

import { state } from '../core/state.js';

// Estado interno del fondo (privado del módulo).
let canvas = null;
let ctx = null;
let width = 0;
let height = 0;
let particles = [];
let color = '#4f8cff';
// Id del requestAnimationFrame en curso (0 = animación detenida).
let frame = 0;
let resizeTimer = null;
// true si el usuario pidió menos movimiento: se dibuja un solo fotograma estático.
let reduced = false;

/** Prepara el canvas, dibuja el primer fotograma y registra los listeners. */
export function initCanvas() {
  canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  // 1. Contexto 2D y preferencia de movimiento reducido.
  ctx = canvas.getContext('2d');
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 2. Tamaño, partículas y color iniciales; render() arranca el bucle de animación.
  resize();
  color = readAccent();
  render();

  // 3. Al redimensionar se regeneran las partículas, con debounce de 160 ms
  //    para no hacerlo en cada píxel del arrastre.
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      color = readAccent();
      render();
    }, 160);
  });

  // 4. Al cambiar el tema se relee --accent. Si no hay animación, se redibuja a mano.
  window.addEventListener('themechange', () => {
    color = readAccent();
    if (reduced) render();
  });

  // 5. Pestaña oculta: se detiene el bucle para no gastar CPU/batería; al volver, se reanuda.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!reduced) {
      render();
    }
  });
}

/** Lee el color de acento del tema activo desde las variables CSS. */
function readAccent() {
  return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#4f8cff';
}

/** Ajusta el canvas a la ventana y crea un conjunto nuevo de partículas. */
function resize() {
  // 1. Resolución real: multiplicamos por el devicePixelRatio (máx. 2 para no
  //    disparar el coste en pantallas muy densas) y escalamos el contexto
  //    para seguir dibujando en píxeles CSS.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // 2. Cantidad proporcional al área de la ventana, entre 18 y 70 partículas,
  //    con posición y velocidad aleatorias (muy lentas).
  const count = Math.max(18, Math.min(70, Math.floor((width * height) / 28000)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.22,
    vy: (Math.random() - 0.5) * 0.22,
  }));
}

/** Dibuja un fotograma y, si hay animación, programa el siguiente. */
function render() {
  // 1. Cancelamos cualquier fotograma pendiente para no tener dos bucles a la vez.
  cancelAnimationFrame(frame);
  frame = 0;

  // 2. Limpiamos y preparamos el pincel con el color del tema.
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;

  // 3. En tema claro las partículas y líneas son más tenues.
  const light = state.theme === 'light';
  const dotAlpha = light ? 0.26 : 0.45;
  const lineAlpha = light ? 0.1 : 0.18;
  const maxDistance = 138;

  // 4. Para cada partícula: moverla, dibujarla y unirla con sus vecinas cercanas.
  particles.forEach((particle, index) => {
    // Rebota en los bordes invirtiendo la velocidad.
    if (!reduced) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < 0 || particle.x > width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > height) particle.vy *= -1;
    }

    // Punto de la partícula.
    ctx.globalAlpha = dotAlpha;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Solo comparamos con las siguientes para no dibujar cada línea dos veces.
    for (let next = index + 1; next < particles.length; next += 1) {
      const other = particles[next];
      const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
      if (distance >= maxDistance) continue;

      // Cuanto más cerca, más opaca la línea.
      ctx.globalAlpha = lineAlpha * (1 - distance / maxDistance);
      ctx.beginPath();
      ctx.moveTo(particle.x, particle.y);
      ctx.lineTo(other.x, other.y);
      ctx.stroke();
    }
  });

  // 5. Restauramos la opacidad y pedimos el siguiente fotograma si procede.
  ctx.globalAlpha = 1;

  if (!reduced && !document.hidden) {
    frame = requestAnimationFrame(render);
  }
}
