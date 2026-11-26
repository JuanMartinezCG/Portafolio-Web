![Banner de Juan Camilo Martínez González](assets/brand/banner-github.png)

# Portafolio · Juan Camilo Martínez González

Sitio personal bilingüe (ES/EN), con tema claro/oscuro y contenido dirigido por datos. Está pensado para actualizarse durante años sin tocar la estructura: los textos y proyectos viven en archivos JSON y cada push al repositorio publica los cambios automáticamente en Vercel.

## Características

- Sitio estático con HTML, CSS y JavaScript nativo: sin frameworks y sin paso de build.
- Contenido editable en `data/*.json`; el navegador lo renderiza con módulos ES.
- Español e inglés con preferencia persistente en `localStorage`.
- Tema claro/oscuro con detección del tema del sistema y persistencia.
- Proyectos en una retícula uniforme de tres tarjetas por fila, con modal de detalle y botón “Ir al proyecto” cuando existe `links.live`.
- CV en PDF con vista previa dentro del modal, descarga y apertura en pestaña nueva.
- Formulario de contacto mediante FormSubmit, correo copiable, LinkedIn, GitHub y WhatsApp condicionado a un número público.
- Diseño responsive, animaciones de aparición y partículas en canvas con soporte de `prefers-reduced-motion`.
- Accesibilidad: enlace de salto, foco atrapado en el modal, cierre con Escape, `aria-current` en la navegación y etiquetas ARIA.
- SEO básico: metadatos Open Graph/Twitter, JSON-LD, `robots.txt`, `site.webmanifest`, favicon y página 404.
- Despliegue estático en Vercel con cabeceras de caché y seguridad definidas en `vercel.json`.

## Requisitos

- Node.js 18 o superior, solo para el servidor local. El sitio publicado no necesita Node.
- Un navegador moderno (Chrome, Edge, Firefox o Safari recientes).

## Inicio rápido

```bash
npm run dev
```

Abre `http://localhost:5173`. El servidor (`tools/serve.mjs`) sirve el proyecto con los tipos MIME correctos. Si el puerto está ocupado:

```bash
# Git Bash / macOS / Linux
PORT=5174 npm run dev

# PowerShell
$env:PORT=5174; npm run dev
```

Si agregas o cambias un SVG en `assets/img/tech/`, regenera el módulo de iconos (necesario para que se vean también con Live Server):

```bash
npm run icons
```

> Importante: no abras `index.html` con doble clic. El navegador bloquea los módulos ES y `fetch` sobre `file://`; el sitio muestra un aviso con la solución.

## Estructura

```text
.
├─ index.html            Esqueleto y puntos de montaje de las secciones
├─ 404.html              Página de error independiente
├─ css/
│  ├─ base.css           Tokens, reset, utilidades, temas claro/oscuro
│  ├─ layout.css         Cabecera, hero, ritmo de secciones, footer
│  └─ components.css     Estilos de cada componente y breakpoints
├─ js/
│  ├─ main.js            Arranque: carga datos, render, eventos globales
│  ├─ core/              Estado, datos, i18n, tema, iconos y helpers del DOM
│  ├─ ui/                Modal, CV, toast, portapapeles, reveal, scroll, canvas y boot
│  └─ components/        Render de cada sección a partir de los JSON
├─ data/                 Todo el contenido editable (ES/EN)
├─ assets/               Imágenes, logos, CV y banner
├─ tools/serve.mjs       Servidor local sin dependencias
├─ vercel.json           Configuración de despliegue
├─ site.webmanifest      Metadatos de instalación
├─ robots.txt            Indexación
└─ docs/                 Documentación del proyecto
```

## Dónde editar

| Quiero cambiar… | Archivo |
| --- | --- |
| Nombre, correo, ubicación, WhatsApp, CV y enlaces | `data/site.json` |
| Textos de navegación, botones, formulario y accesibilidad | `data/ui.json` |
| Proyectos | `data/projects.json` |
| Experiencia laboral | `data/experience.json` |
| Tecnologías del stack | `data/tech.json` |
| Formación académica y complementaria | `data/education.json` |
| Colores y estilos | `css/base.css` y `css/components.css` |
| Título, descripción social y dominio | `index.html` (etiquetas SEO) |

Guía detallada, campo por campo: [docs/contenido.md](docs/contenido.md).

## Documentación

- [Arquitectura y flujo del código](docs/arquitectura.md)
- [Guía de contenido](docs/contenido.md)
- [Despliegue en Vercel](docs/despliegue.md)

## Despliegue

El proyecto está preparado para Vercel como sitio estático:

1. Sube el repositorio a GitHub.
2. Impórtalo en Vercel.
3. Cada push a la rama principal genera un despliegue de producción.

El paso a paso, incluido el dominio propio y la solución de problemas, está en [docs/despliegue.md](docs/despliegue.md).

## Contacto

- Los botones de correo copian `profile.email` al portapapeles; no abren `mailto:`.
- El formulario envía nombre, correo (como `_replyto`) y mensaje a FormSubmit, que los reenvía a `profile.email`. En el primer envío, FormSubmit manda un correo de activación a `profile.email`; hay que abrirlo y confirmar antes de recibir mensajes.
- `site.contact.formEndpoint` es opcional. Si no existe, se usa `https://formsubmit.co/ajax/<profile.email>`.
- WhatsApp permanece oculto mientras `profile.whatsapp` esté vacío. Solo agrega un número con formato internacional si quieres publicarlo.

## Privacidad

- El teléfono no se publica y WhatsApp no muestra ningún número hasta que se configure expresamente.
- El formulario transmite los datos ingresados a FormSubmit para entregarlos al correo de contacto.
- El CV en PDF es público porque se ofrece como descarga.
- No hay analítica ni cookies de terceros.

## Mejoras opcionales

- Dominio propio y URLs absolutas para `og:image` y `twitter:image`.
- Capturas o video corto en los proyectos privados cuando sea posible mostrarlos.
- Página de notas o blog para documentar aprendizajes.
- CV también en inglés y metadatos `hreflang`.
- Analítica ligera (por ejemplo, Vercel Analytics) si se quiere medir visitas.

## Créditos

Diseño y desarrollo: Juan Camilo Martínez González. Tipografías Inter y Sora de Google Fonts. Los logos de tecnologías pertenecen a sus respectivos titulares y se usan como referencia del stack.
