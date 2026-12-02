// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Web estática pura: sin adaptador, sin SSR, sin islas.
export default defineConfig({
  site: 'https://vertexcentro.com',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // Todo el CSS va en un único archivo cacheable entre páginas.
    inlineStylesheets: 'never',
  },
  compressHTML: true,
  integrations: [
    sitemap({
      // La 404 no debe aparecer en el sitemap.
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
