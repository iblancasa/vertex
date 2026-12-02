/**
 * Modo de compilación. Se elige con la variable SITE_ENV.
 *
 *  - preview (por defecto): incluye borradores sanitarios y datos pendientes,
 *    todo marcado como noindex y con avisos visibles. Para desarrollo y revisión.
 *  - production: solo contenido con revisión clínica aprobada. Falla si faltan
 *    datos obligatorios del negocio. Es el único modo que se puede desplegar.
 *  - audit: marcado de producción (indexable, sin avisos) pero con todo el
 *    contenido. Solo para medir en local con Lighthouse. No se despliega.
 */
export type SiteEnv = 'preview' | 'production' | 'audit';

const raw = process.env.SITE_ENV ?? 'preview';
if (!['preview', 'production', 'audit'].includes(raw)) {
  throw new Error(`SITE_ENV no válido: "${raw}". Usa preview, production o audit.`);
}

export const siteEnv = raw as SiteEnv;

/** ¿Se publican los contenidos sanitarios aún no revisados? */
export const includeDrafts = siteEnv !== 'production';

/** ¿Se muestran avisos de borrador y de datos pendientes? */
export const showEditorialNotices = siteEnv === 'preview';

/** ¿Pueden indexar los buscadores este build? */
export const indexable = siteEnv !== 'preview';
