/* ============================================================
   experience.js — Línea de tiempo laboral
   ------------------------------------------------------------
   FLUJO: data/experience.json se pinta como una línea de tiempo.
   El primer registro con "current": true recibe un punto resaltado.
   ============================================================ */

import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { iconNode } from '../core/icons.js';
import { container, delay, sectionHead, tag } from './helpers.js';

/** Pinta la línea de tiempo de #experiencia con un <li> por empleo. */
export function renderExperience(experience, ui) {
  const section = document.getElementById('experiencia');
  if (!section) return;

  // 1. Cada empleo es un elemento de la lista ordenada: punto + tarjeta.
  const timeline = el('ol', { class: 'timeline' }, experience.map((job, index) =>
    delay(
      el('li', {
        // El empleo actual recibe un modificador que resalta su punto.
        class: `timeline__item reveal${job.current ? ' timeline__item--current' : ''}`,
      }, [
        el('span', { class: 'timeline__dot', 'aria-hidden': 'true' }),
        el('article', { class: 'card job' }, [
          // Cabecera: cargo y empresa a la izquierda; periodo y ubicación a la derecha.
          el('div', { class: 'job__head' }, [
            el('div', {}, [
              el('h3', { class: 'job__role', text: t(job.role) }),
              el('p', { class: 'job__company', text: job.company }),
            ]),
            el('div', { class: 'job__meta' }, [
              el('span', { class: 'job__period', text: t(job.period) }),
              el('span', { class: 'job__location' }, [
                iconNode('pin', 13),
                t(job.location),
              ]),
            ]),
          ]),
          // Cuerpo: resumen, viñetas de logros y etiquetas de tecnologías (opcionales).
          el('p', { class: 'job__summary', text: t(job.summary) }),
          el('ul', { class: 'job__bullets' }, (job.bullets || []).map((bullet) =>
            el('li', { text: t(bullet) })
          )),
          el('div', { class: 'tags job__tags' }, (job.tags || []).map((item) => tag(item))),
        ]),
      ]),
      // Escalonado de 80 ms por elemento, con tope de 240 ms para no hacer esperar.
      Math.min(index * 80, 240)
    )
  ));

  // 2. Encabezado de sección + línea de tiempo.
  section.replaceChildren(
    container([sectionHead(ui, 'experience', 'experience-title'), timeline])
  );
}
