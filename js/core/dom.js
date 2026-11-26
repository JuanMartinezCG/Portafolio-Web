/* ============================================================
   dom.js — Utilidades para crear interfaz sin plantillas
   ------------------------------------------------------------
   FLUJO: los componentes llaman a el() para construir nodos con
   datos del JSON. El texto del contenido se inserta con textContent
   (nunca con innerHTML) para evitar inyecciones accidentales; el
   innerHTML queda reservado para los iconos SVG internos.
   ============================================================ */

/**
 * Crea un elemento HTML.
 * @param {string} tag
 * @param {Object} props — class, text, html, dataset, style, attrs, on*...
 * @param {*} children — nodo, texto, número o arreglo.
 */
export function el(tag, props = {}, children = []) {
  // 1. Creamos el nodo vacío.
  const node = document.createElement(tag);

  // 2. Recorremos las props y aplicamos cada una según su tipo.
  for (const [key, value] of Object.entries(props || {})) {
    // null/false permiten escribir props condicionales: { hidden: cond && true }.
    if (value == null || value === false) continue;

    if (key === 'class' || key === 'className') {
      node.className = value;
    } else if (key === 'text') {
      node.textContent = value;
    } else if (key === 'html') {
      node.innerHTML = value;
    } else if (key === 'style' && typeof value === 'object') {
      for (const [property, val] of Object.entries(value)) {
        if (val == null) continue;
        // Las variables CSS (--x) solo se pueden asignar con setProperty.
        if (property.startsWith('--')) node.style.setProperty(property, val);
        else node.style[property] = val;
      }
    } else if (key === 'dataset') {
      Object.assign(node.dataset, value);
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'attrs') {
      for (const [attr, val] of Object.entries(value)) {
        if (val == null || val === false) continue;
        node.setAttribute(attr, val === true ? '' : val);
      }
    } else if (key in node && typeof node[key] !== 'function') {
      node[key] = value;
    } else {
      node.setAttribute(key, value === true ? '' : value);
    }
  }

  // 3. Añadimos los hijos y devolvemos el nodo listo.
  append(node, children);
  return node;
}

/** Agrega hijos de forma recursiva y tolerante a null/false. */
function append(parent, children) {
  // Ignora huecos (null/false) para permitir hijos condicionales.
  if (children == null || children === false) return;
  // Arreglo: se procesa cada elemento (puede haber arreglos anidados).
  if (Array.isArray(children)) {
    children.forEach((child) => append(parent, child));
    return;
  }
  // Nodo DOM: se inserta tal cual.
  if (children instanceof Node) {
    parent.append(children);
    return;
  }
  // Cualquier otro valor se convierte a texto seguro.
  parent.append(document.createTextNode(String(children)));
}

/** Vacía un contenedor antes de volver a renderizarlo. */
export function clear(node) {
  if (node) node.replaceChildren();
}

/**
 * Devuelve el texto de un campo que puede ser string o { es, en }.
 * Si no existe el idioma pedido, hace fallback al español.
 */
export function pick(value, lang) {
  if (value == null) return '';
  // Textos sin traducción (o números) se devuelven igual en ambos idiomas.
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  // Objeto { es, en }: idioma pedido → español → inglés → vacío.
  return value[lang] ?? value.es ?? value.en ?? '';
}

/** Retrasa la animación de aparición de un bloque (efecto escalonado). */
export function withDelay(node, ms) {
  // base.css usa var(--d) como transition-delay de la clase .reveal.
  if (ms) node.style.setProperty('--d', `${ms}ms`);
  return node;
}
