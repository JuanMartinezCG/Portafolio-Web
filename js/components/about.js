/* ============================================================
   about.js — Sobre mí y métricas
   ------------------------------------------------------------
   FLUJO: párrafos + tarjetas de especialidad + cifras +
   logros agrupados por área (site.about.achievements).
   La sección cierra la página, después de Contacto. Todo el
   texto bilingüe viene de data/site.json.
   ============================================================ */

import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { iconNode } from '../core/icons.js';
import { container, delay, sectionHead } from './helpers.js';

/** Pinta la sección "Sobre mí" en #sobre-mi a partir de site.about y site.stats. */
export function renderAbout(site, ui) {
  const section = document.getElementById('sobre-mi');
  if (!section) return;

  // 1. Párrafos de presentación (uno <p> por elemento del JSON).
  const about = site.about;

  const text = el('div', { class: 'about__text reveal' },
    about.paragraphs.map((paragraph) => el('p', { text: t(paragraph) }))
  );

  // 2. Tarjetas de especialidad, con aparición escalonada (90 ms + 70 ms por tarjeta).
  const focus = el('div', { class: 'focus-list' }, about.focus.map((item, index) =>
    delay(
      el('article', { class: 'card focus-card reveal' }, [
        el('span', { class: 'focus-card__icon' }, [iconNode(item.icon || 'layers', 20)]),
        el('div', {}, [
          el('h3', { text: t(item.title) }),
          el('p', { text: t(item.text) }),
        ]),
      ]),
      90 + index * 70
    )
  ));

  // 3. Logros agrupados por área. Si el JSON no trae ninguno, el bloque se omite (null).
  const achievements = about.achievements?.length
    ? el('div', { class: 'achievements' }, [
      el('h3', { class: 'achievements__title reveal', text: t(about.achievementsTitle) }),
      el('div', { class: 'achievements__grid' }, about.achievements.map((group, index) =>
        delay(
          el('article', { class: 'card achievement-card reveal' }, [
            el('div', { class: 'achievement-card__head' }, [
              el('span', { class: 'focus-card__icon' }, [iconNode(group.icon || 'spark', 18)]),
              el('h4', { text: t(group.title) }),
            ]),
            el('ul', { class: 'achievement-card__list' },
              group.items.map((item) => el('li', { text: t(item) }))
            ),
          ]),
          index * 60
        )
      )),
    ])
    : null;

  // 4. Cifras destacadas (valor, etiqueta y detalle).
  const stats = el('div', { class: 'stats reveal' }, site.stats.map((stat) =>
    el('div', { class: 'stat' }, [
      el('div', { class: 'stat__value', text: stat.value }),
      el('div', { class: 'stat__label', text: t(stat.label) }),
      el('div', { class: 'stat__detail', text: t(stat.detail) }),
    ])
  ));

  // 5. Sustituimos el contenido anterior de un golpe (también al cambiar de idioma).
  section.replaceChildren(
    container([
      sectionHead(ui, 'about', 'about-title'),
      el('div', { class: 'about__grid' }, [text, focus]),
      stats,
      achievements,
    ])
  );
}
