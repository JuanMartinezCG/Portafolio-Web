/* ============================================================
   hero.js — Primera pantalla
   ------------------------------------------------------------
   FLUJO: presentación centrada sin retrato. Las acciones
   principales (CV / contacto) y las redes comparten una sola
   fila. El icono de correo copia la dirección al portapapeles.
   El hero no usa animación de entrada para no retrasar el paint.
   ============================================================ */

import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { iconNode } from '../core/icons.js';
import { copyEmail } from '../ui/copy-email.js';
import { openCvModal } from '../ui/cv-modal.js';
import { container, socialLink, whatsappUrl } from './helpers.js';

/** Pinta la primera pantalla (#inicio) con los datos de site.profile y site.hero. */
export function renderHero(site, ui) {
  const section = document.getElementById('inicio');
  if (!section) return;

  const profile = site.profile;

  // 1. Botón de correo: copia la dirección en lugar de abrir el cliente de correo.
  //    El aria-label incluye la dirección para lectores de pantalla.
  const emailButton = el('button', {
    class: 'icon-btn',
    type: 'button',
    'aria-label': `${t(ui.actions.copyEmail)}: ${profile.email}`,
    title: t(ui.actions.copyEmail),
    onclick: () => copyEmail(profile.email, ui),
  }, [iconNode('mail')]);

  // 2. Contenido principal, de arriba abajo.
  const content = el('div', { class: 'hero__content' }, [
    // Insignia de disponibilidad con punto animado.
    el('span', { class: 'badge hero__badge' }, [
      el('span', { class: 'badge__dot', 'aria-hidden': 'true' }),
      t(profile.availability),
    ]),
    el('p', { class: 'hero__greeting', text: t(site.hero.greeting) }),
    // Nombre: el primer nombre con degradado y los apellidos en color normal.
    el('h1', { class: 'hero__title', id: 'hero-title' }, [
      el('span', { class: 'grad-text', text: profile.firstName }),
      el('span', { text: profile.lastName }),
    ]),
    // Rol · titular, separados por un punto decorativo.
    el('p', { class: 'hero__role' }, [
      el('span', { text: t(profile.role) }),
      el('span', { class: 'dot', 'aria-hidden': 'true' }),
      el('span', { class: 'muted', text: t(profile.headline) }),
    ]),
    el('p', { class: 'hero__desc', text: t(site.hero.description) }),
    // Fila de acciones: ver CV (abre el modal), ir a contacto y redes.
    el('div', { class: 'hero__cta' }, [
      el('button', { class: 'btn btn--primary', type: 'button', onclick: openCvModal }, [
        iconNode('download'),
        t(ui.actions.viewCv),
      ]),
      el('a', { class: 'btn', href: '#contacto' }, [
        iconNode('mail'),
        t(ui.actions.contactMe),
      ]),
      el('div', { class: 'hero__socials' }, [
        socialLink(profile.links.github, 'GitHub', 'github'),
        socialLink(profile.links.linkedin, 'LinkedIn', 'linkedin'),
        // WhatsApp solo aparece si site.json tiene un número.
        whatsappUrl(profile, ui) ? socialLink(whatsappUrl(profile, ui), 'WhatsApp', 'whatsapp') : null,
        emailButton,
      ]),
    ]),
  ]);

  // 3. Reemplazamos el contenido previo de la sección.
  section.replaceChildren(
    container([el('div', { class: 'hero__inner' }, [content])])
  );
}
