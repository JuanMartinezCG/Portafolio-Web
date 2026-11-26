# Guía de contenido

Todo el contenido del portafolio se edita en `data/*.json`. No hace falta tocar HTML, CSS ni JavaScript para cambiar textos, proyectos, experiencia o tecnologías. Después de guardar, recarga con `Ctrl + F5` o vuelve a desplegar si estás en Vercel.

## Reglas generales

1. **JSON estricto**: comillas dobles, sin comas finales y sin comentarios.
2. **Texto bilingüe**: cada campo puede ser una cadena (`"Django"`) o un objeto (`{ "es": "Ingeniero de Sistemas", "en": "Systems Engineer" }`). Si falta un idioma, se usa el otro como respaldo.
3. **Orden de las listas**: el orden del archivo es el orden en pantalla. No hay proyectos destacados ni reordenamiento automático.
4. **UTF-8**: conserva tildes, `ñ`, `¿` y `—` sin convertirlos a entidades.
5. **Valida antes de publicar**:

```bash
node -e "const fs=require('node:fs'); for (const f of ['site','ui','tech','projects','experience','education']) JSON.parse(fs.readFileSync('data/'+f+'.json','utf8')); console.log('JSON OK')"
```

Si hay un error de sintaxis, el sitio muestra el panel “No se pudo cargar el portafolio” en lugar de una página vacía.

## `data/site.json`

Contiene la identidad, el hero, “Sobre mí”, las métricas y el contacto.

### `meta`

| Campo | Uso |
| --- | --- |
| `description` | Descripción SEO bilingüe. Se copia a `meta description`, Open Graph y Twitter. |
| `themeColorDark` | Color de la barra del navegador en tema oscuro. |
| `themeColorLight` | Color de la barra del navegador en tema claro. |

El `<title>`, las imágenes sociales y el JSON-LD son etiquetas estáticas de `index.html`.

### `profile`

| Campo | Uso |
| --- | --- |
| `firstName` | Nombre en el hero, con degradado. |
| `lastName` | Apellido en el hero. |
| `fullName` | Nombre completo en el footer. |
| `initials` | Marca del footer, por ejemplo `JCM`. |
| `role` | Cargo bajo el nombre del hero. |
| `headline` | Línea secundaria del hero. |
| `location` | Ubicación en contacto y formación. No aparece en el hero. |
| `email` | Correo de contacto. Se copia al portapapeles y es el destino predeterminado de FormSubmit. |
| `whatsapp` | Número público opcional. Vacío = botón oculto. Usa dígitos con formato internacional, sin `+`, espacios ni guiones. |
| `cv` | Ruta del PDF. |
| `availability` | Texto del distintivo del hero. |
| `links.github` | URL de GitHub. |
| `links.linkedin` | URL de LinkedIn. |

El hero no muestra foto ni ubicación. No agregues el teléfono: el diseño no lo publica.

### `hero`

| Campo | Uso |
| --- | --- |
| `greeting` | Saludo sobre el nombre (“Hola, soy”). |
| `description` | Párrafo de presentación centrado. |

### `about`

| Campo | Uso |
| --- | --- |
| `paragraphs` | Lista de párrafos de “Sobre mí”. |
| `focus` | Tarjetas de especialidad: `icon`, `title`, `text`. |

La sección “Sobre mí” está al final, después de Contacto. No incluye idiomas ni “Cómo trabajo”. Los iconos disponibles viven en `js/core/icons.js`.

### `stats`

Lista de hasta tres cifras: `{ "value": "15+", "label": { "es": "...", "en": "..." }, "detail": { ... } }`.

### `contact`

| Campo | Uso |
| --- | --- |
| `title` | Título grande de la sección de contacto. |
| `text` | Párrafo de invitación. |
| `note` | Nota corta sobre el correo. |
| `formEndpoint` | Opcional. Endpoint de FormSubmit; si falta, se construye con `profile.email`. |

El formulario envía nombre, correo y mensaje. En el primer envío, FormSubmit envía un correo de activación a `profile.email`; hay que confirmarlo para recibir mensajes. Si cambias de proveedor, actualiza también `ui.form.privacy`.

## `data/ui.json`

Contiene etiquetas de interfaz y no incluye datos personales.

| Bloque | Uso |
| --- | --- |
| `nav` | Enlaces del menú: `{ "href": "#seccion", "label": {...} }`. Cada `href` debe apuntar a un `id` existente. |
| `sections` | `eyebrow`, `title` y `lead` de las secciones. Contacto solo usa `eyebrow`. |
| `actions` | Textos de botones: CV, contacto, copiar correo, detalles, “Ir al proyecto”, WhatsApp, volver arriba, etc. |
| `status` | Nombre visible de cada estado de proyecto. |
| `form` | Título, campos, envío, estados, nota y privacidad del formulario. |
| `whatsappText` | Mensaje inicial del enlace de WhatsApp en ES/EN. |
| `modal` | Títulos y etiquetas internas del modal de proyecto y CV. |
| `footer` | Texto de créditos y despliegue; el año se calcula solo. |
| `a11y` | Etiquetas para lectores de pantalla y botones de tema/idioma. |

## `data/projects.json`

Cada proyecto es un objeto:

| Campo | Obligatorio | Notas |
| --- | --- | --- |
| `title` | Sí | Puede ser bilingüe. |
| `kind` | Sí | Tipo de proyecto; se muestra en mayúsculas. |
| `summary` | Sí | Texto corto de la tarjeta. |
| `description` | Sí | Texto largo del modal. |
| `highlights` | No | Lista de logros; cada elemento se pinta con un check. |
| `tags` | No | Stack visible en tarjeta y modal. La tarjeta muestra como máximo cuatro. |
| `cover` | Sí | Ruta de la portada (`assets/img/projects/...`). |
| `year` | No | Cadena. Si está vacía, no se muestra el distintivo. |
| `status` | Sí | `private`, `live`, `delivered` u `open`. Un valor inválido se trata como `private`. |
| `links.live` | No | URL del proyecto. Si existe, “Ir al proyecto” es un enlace; si no, el botón aparece deshabilitado. |
| `links.repo` | No | URL del repositorio. Si existe, aparece el botón “Código” en el modal. |

Las tarjetas son uniformes: tres por fila en escritorio, dos en tablet y una en móvil. No uses `featured`; ya no tiene efecto.

### Agregar un proyecto

1. Copia un objeto del arreglo y pégalo donde quieras que aparezca.
2. Cambia `title`, textos, `cover`, `year` y `status`.
3. Llena `links.live` o `links.repo` solo cuando exista una URL real.
4. Verifica las comas entre objetos y recarga.

Las portadas actuales son SVG de 800 × 450. También puedes usar JPG, PNG o WebP; procura 800–1200 px de ancho y un peso bajo.

## `data/experience.json`

Arreglo ordenado de la experiencia más reciente a la más antigua.

| Campo | Uso |
| --- | --- |
| `company` | Nombre de la empresa. |
| `role` | Cargo bilingüe. |
| `period` | Fechas visibles. |
| `location` | Ubicación. |
| `current` | `true` resalta el punto de la línea de tiempo. |
| `summary` | Resumen del rol. |
| `bullets` | Responsabilidades o logros. |
| `tags` | Tecnologías y palabras clave. |

Al cambiar de empleo, agrega el nuevo objeto al inicio, pon `"current": true` y cambia el anterior a `false`.

## `data/tech.json`

```json
{
  "categories": [
    {
      "title": { "es": "Backend", "en": "Backend" },
      "items": [
        { "name": "Python", "icon": "assets/img/tech/python.svg" },
        { "name": "JWT", "mono": "JWT" }
      ]
    }
  ]
}
```

- El orden de `categories` y `items` es el orden en pantalla.
- Cada ítem usa `icon` (SVG local) o `mono` (monograma de 2–3 letras).
- Si no hay `mono`, se calculan las primeras letras del nombre.
- Si un SVG no carga, el ítem cambia automáticamente a su monograma para no quedar vacío.
- Coloca los SVG nuevos en `assets/img/tech/` y usa rutas relativas desde la raíz.

## `data/education.json`

| Bloque | Uso |
| --- | --- |
| `degrees` | Títulos formales. |
| `complementary` | Cursos o formación adicional. |

No existe bloque de idiomas. Cada entrada acepta:

| Campo | Notas |
| --- | --- |
| `institution` | Nombre de la institución. |
| `mark` | 2–3 letras para el recuadro. Si falta, se calculan iniciales. |
| `title` | Título o nombre del programa. |
| `period` | Fechas o modalidad. |
| `location` | Opcional; se añade después de la institución. |
| `description` | Descripción breve. |
| `tags` | Temas o tecnologías. |

## Imágenes, CV y archivos estáticos

| Archivo | Uso | Recomendación |
| --- | --- | --- |
| `assets/img/avatar.jpg` | Icono de Apple y manifest; no se muestra en el hero. | Cuadrada, 460 × 460 o más. |
| `assets/img/og-cover.jpg` | Vista previa al compartir el enlace. | 1200 × 630. |
| `assets/img/projects/*` | Portadas de proyectos. | 800–1200 px de ancho. |
| `assets/img/tech/*` | Logos del stack. | SVG. |
| `assets/cv/*.pdf` | CV descargable. | Mantén el nombre o actualiza `profile.cv`. |
| `favicon.svg` | Icono del sitio. | SVG cuadrado. |

El nombre sugerido al descargar el CV está fijado en `js/ui/cv-modal.js` (`download="Juan-Camilo-Martinez-Gonzalez-CV.pdf"`). Si cambias el nombre del PDF, actualiza también ese atributo.

### Cambiar el CV

1. Reemplaza el PDF conservando el nombre o cambia `profile.cv` en `site.json`.
2. Si cambió el nombre, ajusta el atributo `download` en `js/ui/cv-modal.js`.
3. Verifica en el modal: vista previa, descarga y apertura en pestaña nueva.

## SEO y etiquetas estáticas

Estos datos no se leen desde JSON; viven en `index.html`:

- `<title>` y `meta description`.
- `og:title`, `og:description`, `og:image`, `twitter:*`.
- JSON-LD (`schema.org/Person`).

Cuando tengas dominio propio:

1. Cambia `og:image` y `twitter:image` por URLs absolutas.
2. Agrega `<link rel="canonical" href="https://tudominio.com/">`.
3. Actualiza `site.webmanifest` y `robots.txt` si corresponde.

## Cambiar de nombre o marca

Actualiza, como mínimo:

- `data/site.json` → `profile`.
- `index.html` → título, metadatos sociales y JSON-LD.
- `404.html` → texto y marca.
- `site.webmanifest` → `name`, `short_name`, `description`.
- `README.md` y el banner si quieres que el repositorio coincida.

## Checklist antes de publicar

- [ ] El JSON valida sin errores.
- [ ] Los enlaces de GitHub, LinkedIn, proyectos y PDF abren correctamente.
- [ ] No hay teléfono ni datos que no quieras publicar.
- [ ] WhatsApp sigue oculto si `profile.whatsapp` está vacío.
- [ ] El correo de FormSubmit está activado antes de esperar mensajes.
- [ ] Las imágenes cargan; si un SVG falla, aparece su monograma.
- [ ] El sitio se ve bien en móvil y en ambos temas.
- [ ] Cambiar a inglés no deja textos mezclados.
- [ ] `npm run dev` funciona sin errores en la consola.

Para agregar una sección nueva, consulta [arquitectura.md](arquitectura.md): requiere un punto de montaje en `index.html`, estilos, un componente y una entrada en `ui.nav`.
