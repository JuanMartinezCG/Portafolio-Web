/* ============================================================
   copy-email.js — Copiar el correo con confirmación
   ------------------------------------------------------------
   FLUJO: todos los botones de correo (hero, contacto y pie)
   comparten esta función. Nunca abren el cliente de correo:
   copian la dirección y muestran un aviso breve.
   ============================================================ */

import { t } from '../core/i18n.js';
import { copyText } from './clipboard.js';
import { showToast } from './toast.js';

/** Copia el correo y avisa con un toast; si falla, el toast muestra la dirección. */
export async function copyEmail(email, ui) {
  const copied = await copyText(email);
  showToast(copied ? t(ui.actions.copiedEmail) : `${t(ui.actions.copyFailed)} ${email}`);
  return copied;
}
