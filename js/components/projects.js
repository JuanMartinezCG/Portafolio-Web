/* ============================================================
   projects.js — Tarjetas de proyectos y modal de detalle
   ------------------------------------------------------------
   FLUJO:
   1. Cada tarjeta muestra portada, estado, resumen y stack.
   2. "Detalles" abre el modal con descripción, logros, stack y
      enlaces disponibles.
   3. En el modal, "GitHub" e "Ir al proyecto" van a la derecha de
      la fila de estado/año y solo aparecen si existe su enlace.
      Los proyectos con status "private" nunca muestran enlaces.
   Para agregar un proyecto basta con editar data/projects.json.
   ============================================================ */

import { state } from '../core/state.js';
import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { iconNode } from '../core/icons.js';
import { openModal } from '../ui/modal.js';
import { container, delay, sectionHead, tag } from './helpers.js';

// Estados admitidos en data/projects.json; cada uno tiene etiqueta en ui.json y color en CSS.
const VALID_STATUS = new Set(['private', 'live', 'delivered', 'open']);

/** Pinta la sección #proyectos: cabecera, rejilla de tarjetas y enlace a GitHub. */
export function renderProjects(projects, ui) {
  const section = document.getElementById('proyectos');
  if (!section) return;

  // 1. Una tarjeta por proyecto; el retraso escalonado (máx. 240 ms) anima la entrada.
  const grid = el('div', { class: 'projects-grid' }, projects.map((project, index) =>
    delay(projectCard(project, ui), Math.min(index * 60, 240))
  ));

  // 2. Enlace final "Más repositorios en GitHub" (solo si hay perfil configurado).
  const github = state.data.site.profile.links.github;
  const more = github
    ? el('div', { class: 'projects__more' }, [
        el('a', { href: github, target: '_blank', rel: 'noopener noreferrer' }, [
          iconNode('github'),
          t(ui.actions.exploreGithub),
          iconNode('arrow-up-right', 16),
        ]),
      ])
    : null;

  // 3. Sustituye el contenido previo (se vuelve a pintar al cambiar de idioma).
  section.replaceChildren(
    container([sectionHead(ui, 'projects', 'projects-title'), grid, more])
  );
}

/** Tarjeta de un proyecto: portada clicable + texto + botón "Detalles". */
function projectCard(project, ui) {
  const title = t(project.title);
  const status = safeStatus(project.status);

  // Portada (captura .jpg o ilustración .svg) con la etiqueta de estado y el año encima.
  // loading="lazy" retrasa la descarga hasta que la tarjeta se acerca a la pantalla.
  const cover = el('div', { class: 'project__cover' }, [
    el('img', {
      src: project.cover,
      alt: '',
      width: 800,
      height: 450,
      loading: 'lazy',
      decoding: 'async',
    }),
    el('span', { class: `status status--${status}`, text: t(ui.status[status]) }),
    project.year ? el('span', { class: 'project__year', text: project.year }) : null,
  ]);

  // La portada y el botón "Detalles" abren el mismo modal.
  const openDetails = () => openProjectModal(project, ui);

  const coverButton = el('button', {
    class: 'project__cover-btn',
    type: 'button',
    'aria-label': `${t(ui.actions.details)}: ${title}`,
    onclick: openDetails,
  }, [cover]);

  return el(
    'article',
    { class: 'card project reveal' },
    [
      coverButton,
      el('div', { class: 'project__body' }, [
        el('span', { class: 'project__kind', text: t(project.kind) }),
        el('h3', { text: title }),
        el('p', { class: 'project__summary', text: t(project.summary) }),
        // En la tarjeta solo caben 4 tecnologías; el modal muestra todas.
        el('div', { class: 'tags' }, (project.tags || []).slice(0, 4).map((item) => tag(item))),
        el('div', { class: 'project__actions' }, [
          el('button', {
            class: 'btn btn--sm',
            type: 'button',
            onclick: openDetails,
          }, [t(ui.actions.details), iconNode('arrow-right', 16)]),
        ]),
      ]),
    ]
  );
}

/** Abre el modal con la ficha completa del proyecto. */
function openProjectModal(project, ui) {
  const title = t(project.title);
  const status = safeStatus(project.status);
  // Los proyectos privados no muestran enlaces aunque el JSON los tenga.
  const isPrivate = status === 'private';
  const projectUrl = isPrivate ? '' : String(project.links?.live || '').trim();
  const repoUrl = isPrivate ? '' : String(project.links?.repo || '').trim();

  // 1. Botones del modal (a la derecha, en la misma fila del estado y el año).
  //    Cada uno aparece solo si su enlace existe: nada de botones deshabilitados.
  const actions = [
    repoUrl
      ? el('a', {
          class: 'btn btn--sm',
          href: repoUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
        }, [iconNode('github', 16), t(ui.actions.code)])
      : null,
    projectUrl
      ? el('a', {
          class: 'btn btn--primary btn--sm',
          href: projectUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
        }, [iconNode('external', 16), t(ui.actions.goToProject)])
      : null,
  ].filter(Boolean);

  // 2. Cuerpo del modal: portada, tipo, fila estado/año + botones, descripción,
  //    logros y stack completo. Las partes vacías devuelven null y no se pintan.
  const body = el('div', {}, [
    el('img', {
      class: 'modal__cover',
      src: project.cover,
      alt: '',
      width: 800,
      height: 450,
      decoding: 'async',
    }),
    el('span', { class: 'modal__kind', text: t(project.kind) }),
    // Fila: estado y año a la izquierda; GitHub / Ir al proyecto a la derecha.
    el('div', { class: 'modal__meta' }, [
      el('div', { class: 'modal__badges' }, [
        el('span', { class: `status status--${status}`, text: t(ui.status[status]) }),
        project.year
          ? el('span', { class: 'tag', text: `${t(ui.modal.year)} · ${project.year}` })
          : null,
      ]),
      actions.length ? el('div', { class: 'modal__actions' }, actions) : null,
    ]),
    el('p', { class: 'modal__desc', text: t(project.description) }),
    project.highlights?.length
      ? el('div', { class: 'modal__section' }, [
          el('h3', { text: t(ui.modal.highlights) }),
          el('ul', { class: 'modal__highlights' }, project.highlights.map((item) =>
            el('li', {}, [iconNode('check', 16), el('span', { text: t(item) })])
          )),
        ])
      : null,
    project.tags?.length
      ? el('div', { class: 'modal__section' }, [
          el('h3', { text: t(ui.modal.stack) }),
          el('div', { class: 'tags' }, project.tags.map((item) => tag(item))),
        ])
      : null,
  ]);

  // 3. ui/modal.js se encarga de mostrarlo, bloquear el scroll y gestionar el foco.
  openModal({ title, body });
}

/** Devuelve un estado conocido; cualquier valor no válido se trata como 'private'. */
function safeStatus(status) {
  return VALID_STATUS.has(status) ? status : 'private';
}
