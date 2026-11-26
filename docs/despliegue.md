# Despliegue en Vercel

El objetivo es que cada push al repositorio del portafolio se publique automáticamente en Vercel, sin comandos ni builds manuales. El proyecto ya incluye `vercel.json`, por lo que Vercel solo necesita servir archivos estáticos.

## Resumen

```text
Editas contenido → commit → push a GitHub → Vercel detecta el push
→ despliegue de producción → sitio actualizado en menos de un minuto
```

No hay variables de entorno, base de datos ni comando de build. El formulario usa FormSubmit como servicio externo; no requiere credenciales en Vercel.

## 1. Subir el proyecto a GitHub

Elige una de estas opciones.

### Opción A · GitHub Desktop (recomendada si no usas la terminal)

1. Crea una cuenta en [github.com](https://github.com) si aún no tienes.
2. Instala GitHub Desktop e inicia sesión.
3. `File → Add local repository…` y selecciona `C:\Users\oo199\Desktop\Proyectos\Portafolio`.
4. Si pide crear un repositorio, acepta; nombre sugerido: `portafolio`.
5. Escribe un mensaje de commit, haz clic en `Commit to main` y luego en `Publish repository`.
6. Decide si el repositorio será público o privado. Vercel puede desplegar ambos.

### Opción B · Subida desde la web de GitHub

1. En GitHub: `New repository` → nombre `portafolio` → `Create repository`.
2. En el repositorio vacío, elige `uploading an existing file`.
3. Arrastra el contenido del proyecto **sin** las carpetas `.tmp` ni `node_modules` (esta última no existe porque no hay dependencias).
4. Confirma el commit.

> `.tmp` contiene pruebas locales, perfiles de Chrome y capturas; está en `.gitignore` y no debe publicarse.

### Opción C · Git en la terminal

En Git Bash, dentro de la carpeta del proyecto:

```bash
git init
git config user.name "Tu Nombre"
git config user.email "tu-correo@ejemplo.com"
git add .
git status
git commit -m "Portafolio inicial"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/portafolio.git
git push -u origin main
```

Antes de `git add .`, revisa `git status`: no deben aparecer `.tmp`, archivos temporales ni credenciales. El `.gitignore` ya excluye lo habitual.

> Este repositorio no estaba inicializado en Git y no hay una identidad configurada. Los comandos anteriores los ejecutas tú, con tu nombre y correo.

## 2. Importar en Vercel

1. Entra a [vercel.com](https://vercel.com) e inicia sesión con GitHub.
2. `Add New… → Project`.
3. Importa el repositorio `portafolio`.
4. Configuración del proyecto:
   - **Framework Preset**: `Other`.
   - **Root Directory**: `./` (la raíz del repositorio).
   - **Build Command**: vacío.
   - **Output Directory**: vacío o `.`.
   - **Install Command**: vacío.
   - **Environment Variables**: ninguna.
5. Haz clic en `Deploy`.

Vercel detecta que es un sitio estático y publica la carpeta tal cual. La primera URL será similar a `https://portafolio-tu-usuario.vercel.app`.

## 3. Activar el formulario de contacto

1. Publica el sitio y abre la sección Contacto.
2. Envía un primer mensaje real con un asunto claro. FormSubmit detectará que el correo destino no está confirmado.
3. Abre `profile.email`, busca el mensaje de FormSubmit y confirma el enlace de activación.
4. Vuelve a enviar otro mensaje para comprobar que llega al correo.

El endpoint predeterminado es `https://formsubmit.co/ajax/<profile.email>`. Si necesitas otro endpoint, agrégalo como `site.contact.formEndpoint` en `data/site.json` y ajusta `ui.form.privacy` si cambia el proveedor.

WhatsApp permanece oculto mientras `profile.whatsapp` esté vacío. No agregues un número público sin decidirlo expresamente.

## 4. Qué hace `vercel.json`

- `cleanUrls`: sirve `/ruta` en lugar de `/ruta.html`.
- `trailingSlash: false`: evita duplicados con barra final.
- Cabeceras de seguridad: `nosniff`, `Referrer-Policy` y `X-Frame-Options`.
- Caché:
  - `assets/*`: una semana con revalidación en segundo plano.
  - `data/*`: siempre revalida, para que los cambios de contenido se vean al instante.

## 5. Verificar el despliegue automático

1. Abre el proyecto en Vercel → pestaña `Deployments`. Debe existir un despliegue de producción.
2. En GitHub, edita cualquier archivo (por ejemplo, un texto en `data/site.json`) y haz commit.
3. En Vercel debe aparecer un nuevo despliegue en segundos, asociado al commit.
4. Cuando diga `Ready`, recarga el sitio y comprueba el cambio.

La rama de producción es la que Vercel marque en `Settings → Git → Production Branch` (normalmente `main`). Los pushes a otras ramas y los Pull Requests generan *Preview Deployments* con su propia URL, sin tocar producción.

## 6. Probar el sitio publicado

- Inicio, navegación y scrollspy.
- Cambio de tema y de idioma; recargar y confirmar que la preferencia se mantiene.
- Modal del CV: vista previa, descarga y abrir en pestaña nueva.
- Modal de un proyecto: “Ir al proyecto” habilita el enlace cuando `links.live` tiene URL.
- Copiar correo desde hero, contacto y footer; comprobar el aviso y que no se abre el cliente de correo.
- Formulario: validación, envío real después de activar FormSubmit y recepción del correo.
- WhatsApp: debe seguir oculto si `profile.whatsapp` está vacío.
- Iconos del stack: los SVG cargan y un archivo inexistente muestra el monograma.
- Vista móvil, sin desplazamiento horizontal.
- Una URL inexistente, por ejemplo `https://tu-sitio.vercel.app/ruta-inexistente`, debe mostrar `404.html`.
- Vista previa al compartir el enlace: si `og:image` sigue siendo una ruta relativa, algunas redes no la mostrarán (ver dominio propio).

## 7. Dominio propio (opcional)

1. Compra el dominio donde prefieras.
2. En Vercel: `Settings → Domains → Add`, escribe el dominio y sigue las instrucciones.
3. En tu proveedor de DNS, configura los registros que Vercel indique. Habitualmente:
   - dominio raíz: registro `A` hacia `76.76.21.21`;
   - subdominio `www`: `CNAME` hacia `cname.vercel-dns.com`.
   Usa siempre los valores exactos que muestre Vercel.
4. Vercel emite el certificado HTTPS automáticamente.
5. Elige el dominio principal (con o sin `www`) y redirige el otro.

Después del dominio:

- En `index.html`, cambia `og:image` y `twitter:image` por URLs absolutas:
  `https://tudominio.com/assets/img/og-cover.jpg`.
- Agrega `<link rel="canonical" href="https://tudominio.com/">` en el `<head>`.
- Actualiza el sitemap en `robots.txt` si lo agregas.

## 8. Actualizar contenido en el futuro

Con Git instalado:

```bash
git status
git add data/projects.json
git commit -m "Agrega proyecto X"
git push
```

Con GitHub Desktop: cambia los archivos, escribe el resumen, `Commit to main` y `Push origin`.

Con la web de GitHub: abre el archivo, usa el lápiz, edita y confirma el commit.

En los tres casos Vercel redespliega solo. Si el cambio no aparece:

1. Confirma que el despliegue terminó en `Ready`.
2. Fuerza la recarga del navegador (`Ctrl + F5`).
3. Recuerda que `assets/*` se cachea una semana: si reemplazas una imagen conservando el nombre, algunos visitantes pueden ver la anterior. Para forzar el cambio, usa un nombre nuevo (`foto-2027.jpg`) y actualiza la ruta en el JSON.
4. Los JSON se sirven con revalidación, así que los textos nuevos deberían verse de inmediato.

## 9. Volver a una versión anterior

En Vercel → `Deployments`, abre el despliegue que funcionaba y usa el menú `⋯ → Promote to Production`. El dominio vuelve a esa versión sin cambiar el repositorio.

## 10. CLI de Vercel (opcional)

No es necesaria para el flujo automático. Si más adelante quieres desplegar desde la terminal:

```bash
npm i -g vercel
vercel login
vercel
vercel --prod
```

La integración con Git sigue siendo la opción recomendada porque mantiene producción sincronizada con el repositorio.

## Solución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| Página en blanco o panel "No se pudo cargar el portafolio" | Abriste `index.html` con `file://`, hay un JSON inválido o una ruta con mayúsculas incorrectas | Usa `npm run dev`, revisa la consola y valida los JSON. |
| Un estilo o script no carga solo en producción | Mayúsculas distintas entre la ruta y el archivo (`Css` vs `css`) | Usa minúsculas y verifica la ruta exacta. |
| El 404 no aparece | Vercel solo usa `404.html` si está en la raíz | Mantén `404.html` en la raíz del repositorio. |
| El correo no se copia | El navegador bloquea el portapapeles sin foco o en contextos no seguros | Haz clic con la pestaña enfocada; el sitio muestra el correo en un aviso como respaldo. |
| El formulario no entrega mensajes | FormSubmit aún no confirmó `profile.email` o bloqueó el envío | Revisa la bandeja de entrada/spam, confirma la activación y prueba de nuevo. |
| Un icono del stack no aparece | Ruta inexistente, SVG inválido o archivo con mayúsculas distintas | Corrige la ruta; mientras tanto, el ítem muestra su monograma. |
| El PDF no se ve en móvil | Muchos navegadores móviles no incrustan PDFs | Usa los botones "Descargar PDF" o "Abrir en nueva pestaña". |
| Los cambios no se ven | Despliegue pendiente, caché del navegador o imagen reemplazada con el mismo nombre | Revisa `Deployments`, recarga sin caché y renombra imágenes nuevas. |
| La vista previa al compartir no muestra imagen | `og:image` relativa o dominio aún no configurado | Usa una URL absoluta y vuelve a validar en el depurador de la red social. |
| Las fuentes se ven distintas | Google Fonts no cargó (red bloqueada) | El sitio usa fuentes de respaldo; para independencia total, aloja Inter y Sora en `assets/fonts/`. |

## Checklist de publicación

- [ ] Repositorio subido sin `.tmp` ni datos personales no deseados.
- [ ] Proyecto importado en Vercel con build vacío.
- [ ] Despliegue en estado `Ready`.
- [ ] Push de prueba genera un despliegue nuevo.
- [ ] Dominio y HTTPS (si aplica).
- [ ] `og:image` absoluta y canonical configurados.
- [ ] FormSubmit confirmó el correo destino y el formulario entrega mensajes.
- [ ] WhatsApp permanece oculto si no hay un número público aprobado.
- [ ] Pruebas de tema, idioma, modales, contacto, iconos y 404 en el sitio publicado.
