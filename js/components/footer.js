/* ============================================================
   footer.js — Pie de página
   ------------------------------------------------------------
   FLUJO: identidad, enlaces sociales, vuelta arriba y créditos.
   El año se calcula automáticamente para no tener que actualizarlo.
   ============================================================ */

import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { copyEmail } from '../ui/copy-email.js';
import { container } from './helpers.js';

/** Pinta el pie de página dentro de #site-footer. */
export function renderFooter(site, ui) {
  const footer = document.getElementById('site-footer');
  if (!footer) return;

  // 1. Datos de perfil y año actual para el copyright.
  const profile = site.profile;
  const year = new Date().getFullYear();

  // 2. Enlaces: redes (pestaña nueva), botón que copia el correo y vuelta al inicio.
  //    El id footer-links lo usa i18n.js para traducir su aria-label.
  const links = el('div', { class: 'footer__links', id: 'footer-links' }, [
    el('a', {
      href: profile.links.github,
      target: '_blank',
      rel: 'noopener noreferrer',
      text: 'GitHub',
    }),
    el('a', {
      href: profile.links.linkedin,
      target: '_blank',
      rel: 'noopener noreferrer',
      text: 'LinkedIn',
    }),
    el('button', {
      class: 'footer__email',
      type: 'button',
      title: t(ui.actions.copyEmail),
      onclick: () => copyEmail(profile.email, ui),
    }, t(ui.actions.email)),
    el('a', { href: '#inicio', text: t(ui.actions.backToTop) }),
  ]);

  // 3. Columna derecha: enlaces + créditos.
  const meta = el('div', { class: 'footer__meta' }, [
    links,
    el('span', { text: `© ${year} ${profile.fullName}. ${t(ui.footer.rights)}` }),
    el('span', { text: `${t(ui.footer.builtWith)} · ${t(ui.footer.deployed)}` }),
  ]);

  // 4. Marca (iniciales, nombre, rol) a la izquierda y meta a la derecha.
  footer.replaceChildren(
    container([
      el('div', { class: 'footer__inner' }, [
        el('div', { class: 'footer__brand' }, [
          el('span', { class: 'footer__mark', text: profile.initials }),
          el('div', {}, [
            el('div', { class: 'footer__name', text: profile.fullName }),
            el('div', { class: 'footer__role', text: t(profile.role) }),
          ]),
        ]),
        meta,
      ]),
    ])
  );
}
