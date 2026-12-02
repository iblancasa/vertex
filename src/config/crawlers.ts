/**
 * Política de rastreo. Ver docs/architecture.md (apartado "Rastreadores").
 *
 * Los buscadores y los rastreadores que recuperan páginas para dar respuestas
 * (Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot, PerplexityBot,
 * Applebot...) se permiten siempre: son los que dan visibilidad.
 *
 * El entrenamiento de modelos es una decisión aparte y no es requisito para
 * aparecer en respuestas de búsqueda. Cambia este valor a false para pedir a
 * los rastreadores de entrenamiento que no usen el contenido.
 */
export const allowAiTraining = true;

/** Tokens de robots.txt de uso exclusivo o principal para entrenamiento. */
export const trainingCrawlers = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'meta-externalagent',
  'Amazonbot',
  'Bytespider',
] as const;
