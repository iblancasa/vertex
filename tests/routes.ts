import { readFileSync } from 'node:fs';

/** Rutas del sitio según el sitemap generado en el último build. */
export function siteRoutes(): string[] {
  const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
  return [...xml.matchAll(/<loc>https:\/\/vertexcentro\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
}
