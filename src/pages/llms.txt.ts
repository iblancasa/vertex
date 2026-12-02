/**
 * llms.txt (https://llmstxt.org). Recurso experimental: un índice en Markdown
 * de las páginas del sitio para sistemas de IA. No es un estándar ni un factor
 * de posicionamiento. Se genera a partir del contenido publicado.
 */
import type { APIRoute } from 'astro';
import { site, fullAddress } from '@/config/site';
import { getServices, getReasons } from '@/lib/content';

export const GET: APIRoute = async () => {
  const services = await getServices();
  const reasons = await getReasons();
  const abs = (path: string) => new URL(path, site.url).href;
  const link = (p: { data: { navLabel: string; url: string; summary: string } }) =>
    `- [${p.data.navLabel}](${abs(p.data.url)}): ${p.data.summary}`;
  const hours = site.hours?.map((h) => `${h.label}: ${h.slots.map(([o, c]) => `${o}-${c}`).join(' y ')}`).join('. ');

  const body = [
    `# ${site.alternateName}`,
    '',
    `> ${site.name} es una clínica privada de fisioterapia en el centro de Granada (España), con atención individualizada y fisioterapia especializada en la articulación temporomandibular (ATM).`,
    '',
    `- Dirección: ${fullAddress}, ${site.address.country} (barrio de Ronda)`,
    `- Teléfono: ${site.phone.e164} (fijo) y ${site.mobile.e164} (móvil)`,
    `- Correo: ${site.email}`,
    `- Cita: por teléfono o WhatsApp. No trabaja con aseguradoras.`,
    ...(hours ? [`- Horario: ${hours}`] : []),
    `- Mapa: ${site.mapsUrl}`,
    `- Cómo llegar: metro Recogidas a unos 4 minutos a pie. Autobuses urbanos 9 y C5 en la calle Recogidas.`,
    `- Idioma: español`,
    '',
    '## Servicios',
    '',
    ...services.map(link),
    '',
    '## Motivos de consulta',
    '',
    ...reasons.map(link),
    '',
    '## La clínica',
    '',
    `- [La clínica](${abs('/clinica/')}): qué es Vértex, cómo trabaja y qué servicios ofrece.`,
    `- [Contacto](${abs('/contacto/')}): dirección, horario, teléfono y WhatsApp.`,
    `- [Preguntas frecuentes](${abs('/preguntas-frecuentes/')}): citas, primera visita y funcionamiento de la clínica.`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
