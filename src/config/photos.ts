/**
 * Fotografías del sitio. Para incorporar una foto real, guarda el archivo en
 * src/assets/images/ con el nombre indicado en `file` (jpg, png, webp o avif).
 * Mientras no exista el archivo se muestra un marcador provisional.
 * Lista completa y requisitos: docs/photography-checklist.md
 */
export const photos = {
  'hero-sala': {
    file: 'hero-sala',
    alt: 'Sala de tratamiento de Vértex, con camilla y luz natural',
    pending: 'Sala de tratamiento principal (vertical)',
  },
  fachada: {
    file: 'fachada',
    alt: 'Fachada de Vértex en la calle Martínez Campos de Granada',
    pending: 'Fachada y entrada desde la calle',
  },
  recepcion: {
    file: 'recepcion',
    alt: 'Recepción de la clínica Vértex',
    pending: 'Recepción',
  },
  'sala-tratamiento': {
    file: 'sala-tratamiento',
    alt: 'Sala de tratamiento individual de Vértex',
    pending: 'Sala de tratamiento (horizontal)',
  },
  'sala-ejercicio': {
    file: 'sala-ejercicio',
    alt: 'Sala de ejercicio terapéutico y pilates de Vértex',
    pending: 'Sala de ejercicio y pilates',
  },
  detalle: {
    file: 'detalle',
    alt: 'Detalle de las instalaciones de Vértex',
    pending: 'Detalle: material, textura o rincón',
  },
} as const;

export type PhotoId = keyof typeof photos;
