/* ============================================================
   serve.mjs — Servidor local sin dependencias
   ------------------------------------------------------------
   Se usa para desarrollo: los módulos ES y fetch() no funcionan
   al abrir index.html con file://. Ejecuta:
       npm run dev
   y abre http://localhost:5173.
   No forma parte del despliegue: Vercel sirve los archivos estáticos.
   ============================================================ */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

// Se sirve la carpeta desde la que se lanza el comando (raíz del proyecto).
// HOST 127.0.0.1: solo accesible desde este equipo, no desde la red local.
const ROOT = process.cwd();
const PORT = Number(process.env.PORT) || 5173;
const HOST = '127.0.0.1';

// Tipo de contenido por extensión. Los módulos ES exigen un MIME de JavaScript.
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

// Manejador de cada petición: URL → archivo del disco → respuesta.
const server = createServer(async (request, response) => {
  try {
    // 1. Normalizamos la ruta pedida (decodificando %20, etc.) a una ruta del disco.
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(url.pathname);
    let filePath = normalize(join(ROOT, pathname));

    // Evita salir de la carpeta del proyecto con rutas tipo ../../.
    if (filePath !== ROOT && !filePath.startsWith(ROOT + sep)) {
      send(response, 403, 'text/plain; charset=utf-8', 'Acceso denegado');
      return;
    }

    // 2. Si la ruta es una carpeta, servimos su index.html.
    let info = await stat(filePath).catch(() => null);
    if (info?.isDirectory()) {
      filePath = join(filePath, 'index.html');
      info = await stat(filePath).catch(() => null);
    }

    // 3. Si no existe el archivo, respondemos con la página 404 del sitio.
    if (!info?.isFile()) {
      await sendFile(response, join(ROOT, '404.html'), 404);
      return;
    }

    // 4. Archivo encontrado: lo enviamos tal cual.
    await sendFile(response, filePath, 200);
  } catch (error) {
    console.error(error);
    send(response, 500, 'text/plain; charset=utf-8', 'Error interno');
  }
});

/**
 * Lee un archivo y lo envía con su tipo MIME.
 * no-store: el navegador nunca usa caché, así cada recarga muestra los cambios.
 * nosniff: el navegador respeta el Content-Type declarado.
 */
async function sendFile(response, filePath, statusCode) {
  const data = await readFile(filePath);
  const type = MIME[extname(filePath).toLowerCase()] || 'application/octet-stream';
  response.writeHead(statusCode, {
    'Content-Type': type,
    'Content-Length': data.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(data);
}

/** Envía una respuesta de texto simple (errores 403/500). */
function send(response, statusCode, type, body) {
  response.writeHead(statusCode, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  response.end(body);
}

// Arranque del servidor.
server.listen(PORT, HOST, () => {
  console.log(`\n  Portafolio listo en http://localhost:${PORT}\n`);
});

// Error típico: el puerto ya está en uso por otra instancia.
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`El puerto ${PORT} está ocupado. Cierra el otro proceso o usa PORT=5174 npm run dev.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});
