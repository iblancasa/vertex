/**
 * Única fuente de verdad de los datos de negocio.
 *
 * Cualquier dato que aparezca en la web (cabecera, pie, contacto, JSON-LD,
 * llms.txt) sale de aquí. No copies estos valores a mano en otros archivos.
 *
 * Un valor `null` significa "pendiente de confirmar por la clínica":
 *  - en desarrollo se muestra un aviso visible,
 *  - el build de producción falla si el dato figura en `requiredForLaunch`.
 */

export interface OpeningHours {
  /** Días según schema.org: Mo, Tu, We, Th, Fr, Sa, Su */
  days: Array<'Mo' | 'Tu' | 'We' | 'Th' | 'Fr' | 'Sa' | 'Su'>;
  /** Etiqueta visible, p. ej. "Lunes a viernes" */
  label: string;
  /** Tramos en formato 24 h, p. ej. [['09:00', '14:00'], ['16:00', '21:00']] */
  slots: Array<[open: string, close: string]>;
}

export const site = {
  /** Nombre tal como figura en el logotipo y en Google Business Profile. */
  name: 'Vértex',
  /** Denominación comercial ampliada para títulos y textos. */
  alternateName: 'Vértex Fisioterapia',
  descriptor: 'Fisioterapia en Granada',
  url: 'https://vertexcentro.com',
  locale: 'es-ES',
  /** @id persistente de la entidad en los datos estructurados. */
  clinicId: 'https://vertexcentro.com/#clinic',
  websiteId: 'https://vertexcentro.com/#website',

  address: {
    street: 'Calle Martínez Campos, 14',
    district: 'Ronda',
    postalCode: '18005',
    city: 'Granada',
    province: 'Granada',
    region: 'Andalucía',
    countryCode: 'ES',
    country: 'España',
  },

  /** Coordenadas tomadas de la ficha de Google Maps de la clínica. */
  geo: { latitude: 37.1709719, longitude: -3.6037199 },

  mapsUrl: 'https://maps.app.goo.gl/ZnPUBJwWC4jtg93n7',
  /**
   * Dónde leer las opiniones de pacientes. Hoy es la propia ficha de Google.
   * Las reseñas no se copian en la web (protección de datos y publicidad sanitaria).
   */
  reviewsUrl: 'https://maps.app.goo.gl/ZnPUBJwWC4jtg93n7',

  /** Teléfono confirmado por la clínica (27-11-2026). */
  phone: { e164: '+34958183552', display: '958 18 35 52' },

  /**
   * Móvil de la clínica, facilitado por el propietario (2-12-2026).
   * Teléfono secundario: el fijo sigue siendo el principal (el del NAP y la
   * ficha de Google). No está confirmado que sea el número de WhatsApp.
   */
  mobile: { e164: '+34649435599', display: '649 43 55 99' },

  /** Correo de la clínica, facilitado por el propietario (2-12-2026). Canal secundario: la cita se pide por WhatsApp o teléfono. */
  email: 'info@vertexcentro.com',

  whatsapp: {
    /**
     * Enlace corto de WhatsApp Business publicado en la web anterior.
     * Si la clínica confirma el número, rellena `e164` y se generará un
     * enlace wa.me con el mensaje genérico de `message`.
     */
    shortLink: 'https://wa.me/message/GLVISKVDB2ERM1',
    e164: null as string | null,
    message: 'Hola, me gustaría solicitar información para pedir una cita en Vértex.',
  },

  /**
   * Horario leído en la ficha de Google Business Profile el 27-11-2026.
   * Confirmar con la clínica antes de publicar (docs/launch-checklist.md).
   */
  hours: [
    { days: ['Mo', 'Tu', 'We', 'Th'], label: 'Lunes a jueves', slots: [['08:00', '14:00'], ['16:00', '21:00']] },
    { days: ['Fr'], label: 'Viernes', slots: [['08:00', '14:00'], ['16:00', '20:00']] },
  ] as OpeningHours[] | null,

  social: {
    instagram: 'https://www.instagram.com/fisioterapiavertex',
  },

  /**
   * Número de Identificación de Centro Autorizado (Junta de Andalucía).
   * Facilitado por el propietario (2-12-2026). Debe constar en la publicidad del centro (Decreto 69/2008, art. 5.2).
   * El resto de datos legales van en los textos de src/content/legal/.
   */
  nica: '25481' as string | null,

  /** Duración de la sesión, confirmada por la clínica (27-11-2026). */
  sessionMinutes: 60 as number | null,
} as const;

/** Datos sin los cuales no se debe publicar. Los comprueba el build de producción. */
export const requiredForLaunch: Array<[label: string, value: unknown]> = [
  ['Horario (site.hours)', site.hours],
  ['NICA (site.nica)', site.nica],
];

export const pendingData = requiredForLaunch.filter(([, v]) => v === null).map(([label]) => label);

/* ---------- Derivados ---------- */

export const fullAddress = `${site.address.street}, ${site.address.postalCode} ${site.address.city}`;

export const telHref = `tel:${site.phone.e164}`;

export const mobileHref = `tel:${site.mobile.e164}`;

export const whatsappHref = site.whatsapp.e164
  ? `https://wa.me/${site.whatsapp.e164.replace(/\D/g, '')}?text=${encodeURIComponent(site.whatsapp.message)}`
  : site.whatsapp.shortLink;

const dayNames: Record<OpeningHours['days'][number], string> = {
  Mo: 'Monday',
  Tu: 'Tuesday',
  We: 'Wednesday',
  Th: 'Thursday',
  Fr: 'Friday',
  Sa: 'Saturday',
  Su: 'Sunday',
};

/** Horario en el formato de schema.org (OpeningHoursSpecification). */
export function openingHoursSpecification() {
  if (!site.hours) return undefined;
  return site.hours.flatMap((block) =>
    block.slots.map(([opens, closes]) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: block.days.map((d) => dayNames[d]),
      opens,
      closes,
    })),
  );
}
