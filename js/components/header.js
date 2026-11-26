/* ============================================================
   header.js — Navegación principal
   ------------------------------------------------------------
   FLUJO: los enlaces del menú salen de data/ui.json. Al cambiar
   de idioma se reconstruye esta lista y scroll.js vuelve a marcar
   la sección activa.
   ============================================================ */

import { clear, el } from '../core/dom.js';
import { t } from '../core/i18n.js';

/** Reconstruye los enlaces del menú (#nav-list) en el idioma activo. */
export function renderHeader(ui) {
  const list = document.getElementById('nav-list');
  if (!list) return;

  // Vaciamos la lista y creamos un <li><a class="nav__link"> por entrada de ui.nav.
  // scroll.js localiza las secciones a partir del href (#id) de estos enlaces.
  clear(list);
  ui.nav.forEach((item) => {
    list.append(
      el('li', {}, [
        el('a', { class: 'nav__link', href: item.href, text: t(item.label) }),
      ])
    );
  });
}
