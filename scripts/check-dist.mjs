/**
 * Comprobaciones estáticas sobre dist/ tras el build. Sin dependencias.
 *   node scripts/check-dist.mjs              -> build de revisión o auditoría
 *   node scripts/check-dist.mjs --production -> añade las reglas de publicación
 *
 * Falla (código 1) si encuentra enlaces rotos, metadatos duplicados o ausentes,
 * JavaScript ejecutable, recursos de terceros o presupuestos superados.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = 'dist';
const SITE = 'https://vertexcentro.com';
const production = process.argv.includes('--production');
const BUDGET = { cssGzip: 30_000, fontBytes: 100_000, htmlGzip: 30_000 };

const errors = [];
const warnings = [];
const fail = (msg) => errors.push(msg);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(path)));
    else out.push(path);
  }
  return out;
}

const files = await walk(DIST);
const exists = new Set(files.map((f) => '/' + relative(DIST, f)));
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const routeOf = (file) => '/' + relative(DIST, file).replace(/index\.html$/, '');
const first = (html, re) => html.match(re)?.[1];

const titles = new Map();
const descriptions = new Map();
const indexableRoutes = [];

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const route = routeOf(file);
  const is404 = route === '/404.html';

  // Metadatos
  const title = first(html, /<title>([^<]*)<\/title>/);
  const description = first(html, /<meta name="description" content="([^"]*)"/);
  const canonical = first(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = first(html, /<meta name="robots" content="([^"]*)"/) ?? '';
  if (!title) fail(`${route}: falta <title>`);
  if (!description) fail(`${route}: falta meta description`);
  if (title && title.length > 65) warnings.push(`${route}: title de ${title.length} caracteres`);
  if (description && (description.length < 70 || description.length > 165)) warnings.push(`${route}: description de ${description.length} caracteres`);
  if (!is404) {
    if (titles.has(title)) fail(`${route}: title duplicado con ${titles.get(title)}`);
    if (descriptions.has(description)) fail(`${route}: description duplicada con ${descriptions.get(description)}`);
    titles.set(title, route);
    descriptions.set(description, route);
    if (canonical !== SITE + route) fail(`${route}: canonical incorrecta (${canonical})`);
  }
  if (!/<html lang="es-ES"/.test(html)) fail(`${route}: falta lang="es-ES"`);
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${route}: debe tener exactamente un <h1>`);
  if (!robots.includes('noindex')) indexableRoutes.push(route);

  // Datos estructurados
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(json);
      const types = data['@graph'].map((n) => n['@type']);
      if (!types.includes('MedicalClinic')) fail(`${route}: JSON-LD sin MedicalClinic`);
      if (JSON.stringify(data).match(/aggregateRating|"review"/)) fail(`${route}: JSON-LD con valoraciones`);
    } catch (e) {
      fail(`${route}: JSON-LD no válido (${e.message})`);
    }
  }

  // Cero JavaScript ejecutable y cero terceros
  for (const [tag] of html.matchAll(/<script\b[^>]*>/g)) {
    if (!/type="(application\/ld\+json|speculationrules)"/.test(tag)) fail(`${route}: script ejecutable: ${tag}`);
  }
  for (const [, url] of html.matchAll(/<(?:img|source|script|link|iframe)\b[^>]*?(?:src|href|srcset)="(https?:\/\/[^"]+)"/g)) {
    if (!url.startsWith(SITE)) fail(`${route}: recurso de terceros: ${url}`);
  }
  if (/<iframe|<form\b/.test(html)) fail(`${route}: contiene iframe o formulario`);

  // Enlaces internos e imágenes
  for (const [, href] of html.matchAll(/<a\b[^>]*?href="([^"]*)"/g)) {
    if (/^(https?:|tel:|mailto:|#)/.test(href)) continue;
    const [path] = href.split('#');
    if (!path.startsWith('/')) fail(`${route}: enlace relativo: ${href}`);
    else if (!path.endsWith('/') && !/\.\w+$/.test(path)) fail(`${route}: enlace sin barra final: ${href}`);
    else if (!exists.has(path.endsWith('/') ? `${path}index.html` : path)) fail(`${route}: enlace roto: ${href}`);
  }
  for (const [, src] of html.matchAll(/<img\b[^>]*?src="(\/[^"]*)"/g)) {
    if (!exists.has(src)) fail(`${route}: imagen inexistente: ${src}`);
  }
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(tag)) fail(`${route}: imagen sin alt: ${tag.slice(0, 80)}`);
    if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) fail(`${route}: imagen sin width/height: ${tag.slice(0, 80)}`);
  }

  // Contenido de producción
  if (production) {
    if (/editorial-notice|preview-banner/.test(html)) fail(`${route}: aviso editorial en producción`);
    if (/photo__placeholder/.test(html)) warnings.push(`${route}: fotografía provisional`);
  }

  const gz = gzipSync(html).length;
  if (gz > BUDGET.htmlGzip) warnings.push(`${route}: HTML de ${gz} bytes comprimido`);
}

// Sitemap: solo rutas existentes e indexables, y ninguna página indexable fuera
const sitemapFile = files.find((f) => /sitemap-0\.xml$/.test(f));
if (!sitemapFile) fail('No se ha generado el sitemap');
else {
  const urls = [...(await readFile(sitemapFile, 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
  for (const url of urls) if (!exists.has(`${url}index.html`)) fail(`Sitemap: URL inexistente ${url}`);
  if (production) {
    for (const url of urls) if (!indexableRoutes.includes(url)) fail(`Sitemap: URL no indexable ${url}`);
    for (const route of indexableRoutes) if (!urls.includes(route)) fail(`Página indexable fuera del sitemap (huérfana para buscadores): ${route}`);
  }
}

// Páginas huérfanas: toda página debe recibir al menos un enlace interno
const linked = new Set(['/']);
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  for (const [, href] of html.matchAll(/<a\b[^>]*?href="(\/[^"#]*)/g)) if (href !== routeOf(file)) linked.add(href);
}
for (const file of htmlFiles) {
  const route = routeOf(file);
  if (route !== '/404.html' && !linked.has(route)) fail(`Página huérfana: ${route}`);
}

// robots.txt
const robots = await readFile(join(DIST, 'robots.txt'), 'utf8');
if (production && /Disallow: \/\s*$/m.test(robots.split('\n').slice(0, 3).join('\n'))) fail('robots.txt bloquea todo el sitio en producción');

// Presupuestos
const size = async (f) => (await stat(f)).size;
let cssGzip = 0;
for (const f of files.filter((f) => f.endsWith('.css'))) cssGzip += gzipSync(await readFile(f)).length;
let fontBytes = 0;
for (const f of files.filter((f) => f.endsWith('.woff2'))) fontBytes += await size(f);
const jsFiles = files.filter((f) => f.endsWith('.js'));
if (cssGzip > BUDGET.cssGzip) fail(`CSS: ${cssGzip} bytes comprimidos (presupuesto ${BUDGET.cssGzip})`);
if (fontBytes > BUDGET.fontBytes) fail(`Fuentes: ${fontBytes} bytes (presupuesto ${BUDGET.fontBytes})`);
if (jsFiles.length > 0) fail(`JavaScript en dist: ${jsFiles.join(', ')}`);

console.log(`Páginas: ${htmlFiles.length} · indexables: ${indexableRoutes.length}`);
console.log(`CSS comprimido: ${cssGzip} B · fuentes: ${fontBytes} B · archivos JS: ${jsFiles.length}`);
for (const w of warnings) console.log(`AVISO  ${w}`);
for (const e of errors) console.error(`ERROR  ${e}`);
if (errors.length) {
  console.error(`\n${errors.length} errores.`);
  process.exit(1);
}
console.log('\nSin errores.');
