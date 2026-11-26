# Arquitectura

El portafolio es un sitio estático sin frameworks ni paso de compilación. `index.html` aporta el esqueleto y los puntos de montaje; el contenido vive en `data/*.json`; los módulos de `js/` cargan esos datos y construyen cada sección en el navegador.

## Flujo de arranque

```text
index.html
  ├─ Script inline (head)  → aplica tema e idioma guardados antes de pintar
  ├─ #boot                 → pantalla de carga
  └─ <script type="module" src="js/main.js">

js/main.js
  1. loadData()                    fetch en paralelo de los 6 JSON
  2. initTheme() / initLanguage()  estado inicial y atributos del <html>
  3. initModal()                   listeners de cierre y foco
  4. renderAll({ animate: true })  pinta todas las secciones
  5. initCanvas()                  partículas del fondo
  6. initScroll()                  barra de progreso y enlace activo
  7. bindControls()                botones de tema e idioma
  8. watchSystemTheme()            preferencia del sistema si no hay una guardada
  9. scrollToInitialHash()         respeta #seccion al abrir un enlace directo
 10. window.__PORTFOLIO_READY__ = true; hideBoot()
```

Si cualquier paso lanza un error, `showBootError()` deja visible el panel `#boot-error` con la causa y una instrucción para iniciar el servidor local. `index.html` incluye además un respaldo a los 4 segundos: si `window.__PORTFOLIO_READY__` no existe, muestra ese mismo aviso.

## Estado y datos

`js/core/state.js` guarda un único objeto compartido:

```js
{ data: { site, ui, tech, projects, experience, education }, lang: 'es', theme: 'dark' }
```

- `js/core/data.js` descarga los JSON con `fetch(..., { cache: 'no-cache' })` y falla con un mensaje claro si hay HTTP distinto de 200 o JSON inválido.
- Ningún componente guarda copia propia del contenido: siempre lee de `state.data`.
- `data/site.json` alimenta el perfil, el hero, "Sobre mí", las estadísticas y el contacto.
- `data/ui.json` contiene etiquetas de interfaz: navegación, encabezados de sección, botones, estados, modal, footer, accesibilidad y textos de error.
- `data/tech.json`, `data/projects.json`, `data/experience.json` y `data/education.json` son listas que se pintan en su sección correspondiente.

## Render

Cada archivo de `js/components/` exporta una función `renderX(datos, ui)` que:

1. Localiza su sección por `id` (`#inicio`, `#sobre-mi`, etc.).
2. Construye el DOM con `el()` de `js/core/dom.js`.
3. Reemplaza el contenido del punto de montaje con `replaceChildren()`.

Orden en `renderAll()`:

| Componente | Sección | Fuente |
| --- | --- | --- |
| `header.js` | `.site-header` | `ui.nav` |
| `hero.js` | `#inicio` | `site.profile`, `site.hero`, `ui.actions` |
| `tech.js` | `#stack` | `tech.categories` |
| `projects.js` | `#proyectos` | `projects[]`, `ui.status` |
| `experience.js` | `#experiencia` | `experience[]` |
| `education.js` | `#formacion` | `education.degrees`, `complementary` |
| `contact.js` | `#contacto` | `site.contact`, `site.profile`, `ui.form` |
| `about.js` | `#sobre-mi` | `site.about`, `site.stats` |
| `footer.js` | `#site-footer` | `site.profile`, `ui.footer` |

Después del render, `main.js` reaplica etiquetas estáticas (`applyStaticI18n`), sincroniza el botón de tema y el `theme-color`, reinicializa las animaciones de aparición y vuelve a enlazar el scrollspy.

### Cambio de idioma

`toggleLanguage()` cambia `state.lang`, lo guarda en `localStorage` (`jcm-lang`) y actualiza `<html lang>`. Luego `renderAll({ animate: false })` reconstruye todo el sitio, de modo que no queden textos en el idioma anterior. Los textos bilingües se resuelven con `t()`:

- Si el valor es una cadena, se usa igual en ambos idiomas.
- Si es un objeto `{ es, en }`, se elige el idioma activo.
- `pick()` hace el respaldo a `es` y después a `en` si falta una traducción.

### Cambio de tema

El tema se aplica con `data-theme="dark|light"` en `<html>`. Los tokens de color viven en `css/base.css`, con un bloque de sobrescritura para `:root[data-theme="light"]`.

`applyTheme()`:

1. Escribe el atributo `data-theme`.
2. Actualiza `meta[name="theme-color"]` usando `site.meta.themeColorDark` / `themeColorLight`.
3. Emite `themechange`, que el canvas escucha para recalcular el color de las partículas y `main.js` para cambiar el icono del botón.

La preferencia se guarda en `localStorage` (`jcm-theme`). Si no existe, se usa el tema del sistema; los cambios posteriores del sistema solo se aplican mientras no haya una preferencia guardada.

## Módulos

### `js/core/`

| Archivo | Responsabilidad |
| --- | --- |
| `dom.js` | Fábrica de elementos `el()`, `append()`, `clear()`, `pick()` y `withDelay()`. |
| `state.js` | Estado compartido de datos, idioma y tema. |
| `storage.js` | Lectura/escritura segura en `localStorage`. |
| `data.js` | Carga en paralelo de los JSON y mensajes de error. |
| `i18n.js` | Idioma inicial, `t()`, `toggleLanguage()` y etiquetas estáticas/SEO. |
| `theme.js` | Tema inicial, alternancia, `theme-color` y evento `themechange`. |
| `icons.js` | Iconos SVG internos como cadena o nodo DOM. |

### `js/ui/`

| Archivo | Responsabilidad |
| --- | --- |
| `boot.js` | Oculta la pantalla de carga o muestra el error de arranque. |
| `modal.js` | Apertura/cierre, bloqueo de scroll, Escape, foco atrapado y restauración. |
| `cv-modal.js` | Contenido del modal de CV: iframe, descarga y apertura externa. |
| `toast.js` | Aviso breve (por ejemplo, correo copiado). |
| `clipboard.js` | Copia con Clipboard API y respaldo con `execCommand`. |
| `copy-email.js` | Comparte la acción de copiar correo entre hero, contacto y footer. |
| `reveal.js` | Animación de aparición con `IntersectionObserver`; respeta movimiento reducido. |
| `scroll.js` | Barra de progreso y sección activa en la navegación. |
| `canvas.js` | Fondo de partículas; se adapta al tema y al tamaño de pantalla. |

### Raíz de `js/`

`main.js` orquesta el arranque y `components/helpers.js` concentra piezas repetidas: contenedor, cabecera de sección, etiquetas, enlaces sociales y retrasos de animación.

## Navegación y scrollspy

`js/ui/scroll.js` escucha `scroll` y `resize` con `requestAnimationFrame` para:

- Calcular el porcentaje de avance de `#scroll-progress-bar`.
- Marcar el enlace activo comparando la posición superior de cada sección con un umbral (150 px en escritorio, 185 px en móvil).
- Si la página está al final, marcar la última sección (`#sobre-mi`) aunque su borde superior no cruce el umbral. Esto evita que una sección corta al pie nunca quede activa.

`refreshScrollSpy()` se vuelve a ejecutar después de cada render porque el cambio de idioma reemplaza los enlaces.

## Accesibilidad

- Enlace "Saltar al contenido" visible al enfocar.
- Modal con `role="dialog"`, `aria-modal`, título asociado, cierre con Escape, clic en el fondo y foco atrapado; al cerrar se restaura el foco anterior.
- `aria-current="location"` en el enlace activo de la navegación.
- Iconos decorativos con `aria-hidden`; los botones sin texto tienen `aria-label`.
- `prefers-reduced-motion`: desactiva animaciones de aparición, partículas y transiciones largas.
- `<noscript>` y aviso de arranque explican qué hacer si no hay JavaScript o servidor HTTP.

## CSS

| Archivo | Contenido |
| --- | --- |
| `base.css` | Tokens (`--bg`, `--surface`, `--accent`, tipografías, radios, sombras), reset, utilidades, temas, fondos, animaciones y `.card`. |
| `layout.css` | Cabecera flotante, retícula del hero, ritmo de secciones, footer y breakpoints generales. |
| `components.css` | Estilos de botones, hero, sobre mí, stack, proyectos, experiencia, formación, contacto, modal, toast y ajustes responsive. |

Breakpoints principales: 1100 px (proyectos a dos columnas), 980 px ("Sobre mí" y contacto a una columna), 900 px (cabecera en dos filas), 820 px (stack y formación a una columna), 760 px (proyectos y métricas a una columna), 640 px (móvil) y 560 px (márgenes del contenedor).

Los colores se consumen siempre como variables CSS, por lo que un cambio de tema no requiere estilos duplicados.

## Contacto

`contact.js` construye el formulario y valida nombre, correo y mensaje en el navegador. El envío usa `fetch` hacia FormSubmit con un límite de 45 segundos (FormData, sin preflight CORS), estado de carga, honeypot y mensajes de éxito/error. No existe una función serverless propia ni variables de entorno.

- `site.contact.formEndpoint` permite sustituir el endpoint; por defecto se usa `https://formsubmit.co/ajax/<profile.email>`.
- FormSubmit exige confirmar el correo destino en el primer envío.
- `copyEmail()` se reutiliza en hero, contacto y footer. `clipboard.js` intenta la Clipboard API y luego un `textarea` temporal.
- El botón de WhatsApp solo se crea si `profile.whatsapp` contiene dígitos; se genera `https://wa.me/<número>` con un mensaje bilingüe.

## Restricciones y decisiones

- **Sin build**: cualquiera puede editar JSON y hacer push; Vercel sirve los archivos tal cual.
- **HTTP obligatorio en local**: los módulos ES y `fetch` no funcionan con `file://`. Por eso existe `tools/serve.mjs`.
- **Rutas sensibles a mayúsculas**: en Linux/Vercel `css/` y `Css/` son distintas. Mantener minúsculas en carpetas y archivos.
- **Sin backend propio**: el formulario depende de FormSubmit y el correo se copia en el cliente.
- **Contenido antes que código**: agregar un proyecto, empleo o tecnología solo requiere editar JSON.
