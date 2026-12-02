# Vértex: web de la clínica

Sitio estático de [vertexcentro.com](https://vertexcentro.com/). Astro genera HTML y CSS. No se envía JavaScript al navegador.

## Requisitos e instalación

Node.js 22 o superior (el proyecto fija la 24 en `.nvmrc`).

```bash
npm ci
npx playwright install   # solo para ejecutar las pruebas
```

## Uso diario

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en http://localhost:4321 |
| `npm run build` | Build de revisión en `dist/` (incluye borradores, no indexable) |
| `npm run preview` | Sirve `dist/` en local |
| `npm run check` | Tipos y diagnósticos de Astro |
| `npm run check:dist` | Enlaces, metadatos, JSON-LD, presupuestos y ausencia de JS en `dist/` |
| `npm test` | Pruebas funcionales, de layout y de accesibilidad (Playwright y axe) |
| `npm run lighthouse` | Lighthouse móvil sobre un build con marcado de producción |
| `npm run build:prod` | Build publicable. Falla si faltan datos o revisiones clínicas |

### Modos de build

La variable `SITE_ENV` decide qué se compila (`src/config/env.ts`):

- `preview` (por defecto): todo el contenido, con avisos amarillos en borradores y datos pendientes. Lleva `noindex`.
- `production`: solo páginas con `review.status: aprobado`. Exige el NICA en `site.ts` y los textos legales definitivos.
- `audit`: marcado de producción con todo el contenido. Solo para medir en local.

## Cómo se hace cada cosa

### Actualizar los datos del negocio

Edita `src/config/site.ts`. Teléfono, WhatsApp, dirección, horario, coordenadas, redes y NICA salen de ahí hacia la cabecera, el pie, la página de contacto, el JSON-LD y `llms.txt`. Un valor `null` significa pendiente.

### Modificar textos

- Páginas de servicios y motivos de consulta: archivos Markdown en `src/content/servicios/` y `src/content/motivos/`. El texto va en el cuerpo. Título, resumen, preguntas frecuentes, páginas relacionadas y fuentes van en la cabecera del archivo.
- Home: cada bloque es un archivo de `src/components/sections/`.
- Preguntas frecuentes generales: `src/content/faqs.ts`.
- Cómo llegar (metro, autobús, aparcamientos): `src/content/access.ts`. Revisar una vez al año.
- Clínica y contacto: `src/pages/*.astro`.
- Aviso legal y privacidad: `src/content/legal/*.md`. Pega el texto recibido y cambia `status` a `definitivo`.

### Mover, quitar o añadir secciones de la home

Abre `src/pages/index.astro`. Las secciones son etiquetas en orden (`<Hero />`, `<Specialties />`, `<AtmFeature />`...). Cambia el orden de las líneas o borra una.

### Cambiar estilos globales

`src/styles/tokens.css` contiene colores, tipografía, espaciado, anchuras, radios y duraciones. Cambiar un token cambia todo el sitio. Los estilos propios de un componente están en el bloque `<style>` de su archivo.

### Incorporar fotografías

Guarda el archivo en `src/assets/images/` con el nombre que indica `src/config/photos.ts` (por ejemplo `hero-sala.jpg`). El build genera AVIF y WebP en varios tamaños y el marcador provisional desaparece. Para una foto nueva, añade una entrada en `photos.ts` y usa `<Photo id="..." />`. Requisitos en `docs/photography-checklist.md`.

### Añadir una página de contenido

Crea un `.md` en `src/content/servicios/` o `src/content/motivos/` con los campos de `src/content.config.ts`. La URL sale del campo `url`. La página aparece sola en el pie, los listados, el sitemap y `llms.txt`. Antes, revisa `docs/keyword-map.md` y `docs/content-strategy.md`.

### Modificar metadatos SEO

- Páginas de contenido: `seoTitle` y `description` en la cabecera del Markdown.
- Resto: props `title` y `description` del layout en cada archivo de `src/pages/`.
- Datos estructurados: `src/components/seo/schema.ts`.
- Rastreadores: `src/config/crawlers.ts`.

### Aprobar un contenido sanitario

Cuando un profesional de la clínica haya revisado la página, cambia en su cabecera:

```yaml
review:
  status: aprobado
  date: 2027-01-15
```

## Despliegue

`.github/workflows/deploy.yml` compila y verifica en cada push. Publicar exige lanzarlo a mano desde Actions con la casilla de despliegue marcada.
