/**
 * Datos estructurados (JSON-LD, schema.org).
 * Vértex es una única entidad con @id persistente; las páginas la referencian.
 * Todo sale de src/config/site.ts y del contenido publicado.
 */
import { site, openingHoursSpecification } from '@/config/site';
import type { PageEntry } from '@/lib/content';

type Json = Record<string, unknown>;
const abs = (path: string) => new URL(path, site.url).href;

/** Entidad principal: la clínica. */
export function clinicSchema(services: PageEntry[]): Json {
  const therapies = services.filter((s) => s.data.area === 'fisioterapia');
  return {
    '@type': 'MedicalClinic',
    '@id': site.clinicId,
    name: site.name,
    alternateName: site.alternateName,
    description:
      'Clínica de fisioterapia en el centro de Granada. Atención individualizada y fisioterapia especializada en la articulación temporomandibular (ATM).',
    url: abs('/'),
    logo: abs('/logo-vertex.png'),
    image: abs('/og-vertex.png'),
    telephone: site.phone.e164,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.province,
      postalCode: site.address.postalCode,
      addressCountry: site.address.countryCode,
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.geo.latitude, longitude: site.geo.longitude },
    hasMap: site.mapsUrl,
    openingHoursSpecification: openingHoursSpecification(),
    areaServed: { '@type': 'City', name: site.address.city },
    medicalSpecialty: 'https://schema.org/Physiotherapy',
    availableLanguage: 'es',
    isAcceptingNewPatients: true,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Citas',
      telephone: site.phone.e164,
      availableLanguage: 'es',
    },
    availableService: therapies.map((s) => ({
      '@type': 'MedicalTherapy',
      name: s.data.title,
      url: abs(s.data.url),
    })),
    sameAs: [site.social.instagram],
  };
}

export function websiteSchema(): Json {
  return {
    '@type': 'WebSite',
    '@id': site.websiteId,
    url: abs('/'),
    name: site.alternateName,
    inLanguage: site.locale,
    publisher: { '@id': site.clinicId },
  };
}

export interface WebPageInput {
  path: string;
  title: string;
  description: string;
  /** Página con contenido sanitario. */
  medical?: boolean;
  about?: { type: string; name: string };
  dateModified?: Date;
  /** Solo si ha habido revisión clínica real. */
  lastReviewed?: Date;
  breadcrumbs?: Array<{ label: string; href: string }>;
}

export function webPageSchema(input: WebPageInput): Json {
  const url = abs(input.path);
  return {
    '@type': input.medical ? 'MedicalWebPage' : 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: input.title,
    description: input.description,
    inLanguage: site.locale,
    isPartOf: { '@id': site.websiteId },
    publisher: { '@id': site.clinicId },
    about: input.about ? { '@type': input.about.type, name: input.about.name } : { '@id': site.clinicId },
    dateModified: input.dateModified?.toISOString().slice(0, 10),
    lastReviewed: input.lastReviewed?.toISOString().slice(0, 10),
    breadcrumb: input.breadcrumbs && input.breadcrumbs.length > 1 ? { '@id': `${url}#breadcrumb` } : undefined,
  };
}

export function breadcrumbSchema(path: string, items: Array<{ label: string; href: string }>): Json | undefined {
  if (items.length < 2) return undefined;
  return {
    '@type': 'BreadcrumbList',
    '@id': `${abs(path)}#breadcrumb`,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: abs(item.href),
    })),
  };
}

export function graph(nodes: Array<Json | undefined>) {
  return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) };
}
