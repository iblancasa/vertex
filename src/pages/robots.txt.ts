import type { APIRoute } from 'astro';
import { indexable } from '@/config/env';
import { allowAiTraining, trainingCrawlers } from '@/config/crawlers';
import { site } from '@/config/site';

export const GET: APIRoute = () => {
  const lines: string[] = [];

  if (!indexable) {
    // Build de revisión: nadie debe rastrearlo.
    lines.push('User-agent: *', 'Disallow: /');
  } else {
    lines.push(
      '# Buscadores y rastreadores de respuestas con IA: acceso completo.',
      'User-agent: *',
      'Allow: /',
      '',
    );
    if (!allowAiTraining) {
      lines.push('# Rastreadores de entrenamiento de modelos: no autorizados.');
      for (const bot of trainingCrawlers) lines.push(`User-agent: ${bot}`);
      lines.push('Disallow: /', '');
    }
    lines.push(`Sitemap: ${site.url}/sitemap-index.xml`);
  }

  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
