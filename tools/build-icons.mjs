/* ============================================================
   build-icons.mjs — Empaqueta los SVG del stack en un módulo JS
   ------------------------------------------------------------
   POR QUÉ: Live Server (VS Code) inyecta su script de recarga
   dentro de los archivos .svg y la respuesta llega truncada, así
   que los iconos no se podían leer con fetch() ni con <img>.
   Al incrustarlos en js/core/tech-icons.js funcionan igual con
   Live Server, `npm run dev`, Vercel o cualquier otro servidor.

   USO: después de agregar o cambiar un SVG en assets/img/tech/
       npm run icons
   ============================================================ */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Carpeta de origen de los SVG y módulo JS que se genera (relativos a la raíz del proyecto).
const DIR = 'assets/img/tech';
const OUT = 'js/core/tech-icons.js';

// 1. Listamos los .svg en orden alfabético para que la salida sea estable entre ejecuciones.
const files = (await readdir(DIR)).filter((file) => file.endsWith('.svg')).sort();
const entries = [];

// 2. Leemos cada SVG y lo minificamos un poco: sin declaración XML, sin comentarios
//    y sin espacios entre etiquetas. La clave es la ruta usada en data/tech.json.
for (const file of files) {
  const source = (await readFile(join(DIR, file), 'utf8'))
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .trim();
  entries.push(`  ${JSON.stringify(`${DIR}/${file}`)}: ${JSON.stringify(source)},`);
}

// 3. Montamos el módulo: un objeto TECH_ICONS { ruta: "<svg>…</svg>" }.
const output = `/* Archivo generado por tools/build-icons.mjs — no editar a mano.
   Ejecuta \`npm run icons\` tras cambiar assets/img/tech/*.svg. */

export const TECH_ICONS = {
${entries.join('\n')}
};
`;

// 4. Escribimos el archivo (sobrescribe el anterior) e informamos cuántos iconos hay.
await writeFile(OUT, output);
console.log(`${files.length} iconos escritos en ${OUT}`);
