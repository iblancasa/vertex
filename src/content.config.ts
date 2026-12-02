import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Páginas permanentes de contenido sanitario: servicios y motivos de consulta.
 * Cada archivo Markdown es una página. La URL se declara en `url`.
 */
const page = z.object({
  /** URL pública, con barra inicial y final. Ej.: /fisioterapia/atm/ */
  url: z.string().regex(/^\/[a-z0-9\-/]+\/$/),
  /** H1 de la página. */
  title: z.string(),
  /** <title>. Único en todo el sitio. */
  seoTitle: z.string().max(65),
  /** Meta description. Única en todo el sitio. */
  description: z.string().min(70).max(165),
  /** Nombre corto para menús, tarjetas y migas. */
  navLabel: z.string(),
  /** Una o dos frases para listados. */
  summary: z.string(),
  /** Respuesta directa que abre la página (texto plano). */
  lead: z.string(),
  /** Icono del branding, nombre de archivo sin extensión en src/assets/branding/icons. */
  icon: z.string().optional(),
  /** Área: fisioterapia o servicio complementario (cardiología). */
  area: z.enum(['fisioterapia', 'complementario']).default('fisioterapia'),
  /** URL de la página padre, si cuelga de otra. */
  parent: z.string().optional(),
  /** Orden en listados. */
  order: z.number().default(50),
  /** Destacada en la home. */
  featured: z.boolean().default(false),
  faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  /** URLs de páginas relacionadas (servicios o motivos). */
  related: z.array(z.string()).default([]),
  /** Fuentes sanitarias comprobadas. No añadir ninguna sin haberla abierto. */
  references: z
    .array(
      z.object({
        title: z.string(),
        publisher: z.string(),
        url: z.url(),
        year: z.number().optional(),
      }),
    )
    .default([]),
  /** Entidad schema.org de la que trata la página. Por defecto: MedicalTherapy o MedicalSignOrSymptom. */
  about: z
    .object({
      type: z.enum(['MedicalTherapy', 'MedicalCondition', 'MedicalSignOrSymptom', 'MedicalSpecialty']),
      name: z.string(),
    })
    .optional(),
  /** Fecha de la última actualización del texto. */
  updated: z.coerce.date(),
  /**
   * Revisión clínica. Solo `aprobado` entra en el build de producción y en el
   * sitemap. No marcar como aprobado sin revisión real de un profesional.
   */
  review: z
    .object({
      status: z.enum(['pendiente', 'aprobado']),
      date: z.coerce.date().optional(),
    })
    .default({ status: 'pendiente' }),
});

export type PageData = z.infer<typeof page>;

/** Textos legales. Los facilita la empresa que asesora a la clínica. */
const legal = z.object({
  title: z.string(),
  seoTitle: z.string(),
  description: z.string(),
  /** `borrador` impide el build de producción. Pasa a `definitivo` al pegar el texto recibido. */
  status: z.enum(['borrador', 'definitivo']),
});

export const collections = {
  legal: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/legal' }),
    schema: legal,
  }),
  servicios: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/servicios' }),
    schema: page,
  }),
  motivos: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/motivos' }),
    schema: page,
  }),
};
