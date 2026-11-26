/* ============================================================
   cv-modal.js — Vista previa del CV en PDF
   ------------------------------------------------------------
   FLUJO: se abre el PDF dentro del modal y se ofrecen dos salidas
   (descargar / abrir en otra pestaña) por si el navegador móvil no
   permite incrustar PDFs.
   ============================================================ */

import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { el } from '../core/dom.js';
import { iconNode } from '../core/icons.js';
import { openModal } from './modal.js';

/** Construye el contenido del modal del CV y lo abre. */
export function openCvModal() {
  const { site, ui } = state.data;
  const profile = site.profile;

  // 1. Visor: el PDF incrustado en un iframe (#view=FitH ajusta al ancho).
  const body = el('div', {}, [
    el('iframe', {
      class: 'cv-frame',
      src: `${profile.cv}#view=FitH`,
      title: t(ui.modal.cv),
    }),
    // 2. Nota para navegadores que no pueden previsualizar PDFs.
    el('p', { class: 'cv-note', text: t(ui.modal.noPreview) }),
    // 3. Alternativas: descargar con nombre fijo o abrir en otra pestaña.
    el('div', { class: 'cv-actions' }, [
      el('a', {
        class: 'btn btn--primary',
        href: profile.cv,
        download: 'Juan-Camilo-Martinez-Gonzalez-CV.pdf',
      }, [iconNode('download'), t(ui.actions.downloadCv)]),
      el('a', {
        class: 'btn',
        href: profile.cv,
        target: '_blank',
        rel: 'noopener noreferrer',
      }, [iconNode('external'), t(ui.actions.openPdf)]),
    ]),
  ]);

  // 4. El modal genérico se encarga del foco, la animación y el cierre.
  openModal({ title: t(ui.modal.cv), body });
}
