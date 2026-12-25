/**
 * Fotografías del sitio. Los archivos están en src/assets/images/ con el
 * nombre indicado en `file` (jpg, png, webp o avif). Se preparan a partir de
 * los originales de cámara con scripts/prepare-photos.mjs.
 * Si falta un archivo se muestra un marcador provisional.
 * Lista completa y requisitos: docs/photography-checklist.md
 */
export const photos = {
  'hero-sala': {
    file: 'hero-sala',
    alt: 'Sala de tratamiento de Vértex, con camilla y luz cálida indirecta',
    pending: 'Sala de tratamiento principal (vertical)',
  },
  fachada: {
    file: 'fachada',
    alt: 'Fachada de Vértex en la calle Martínez Campos de Granada, con el rótulo de la clínica',
    pending: 'Fachada y entrada desde la calle',
  },
  recepcion: {
    file: 'recepcion',
    alt: 'Mostrador circular de la recepción de Vértex',
    pending: 'Recepción (horizontal)',
  },
  'recepcion-espera': {
    file: 'recepcion-espera',
    alt: 'Recepción de Vértex con la sala de espera al fondo',
    pending: 'Recepción y sala de espera (vertical)',
  },
  'sala-espera': {
    file: 'sala-espera',
    alt: 'Sala de espera de Vértex, con sillones junto a la recepción',
    pending: 'Sala de espera',
  },
  'sala-tratamiento': {
    file: 'sala-tratamiento',
    alt: 'Camilla en una sala de tratamiento individual de Vértex',
    pending: 'Sala de tratamiento (horizontal)',
  },
  'sala-tratamiento-2': {
    file: 'sala-tratamiento-2',
    alt: 'Otra sala de tratamiento de Vértex, con camilla y mesa',
    pending: 'Segunda sala de tratamiento',
  },
  pasillo: {
    file: 'pasillo',
    alt: 'Pasillo interior de Vértex que da acceso a las salas',
    pending: 'Pasillo',
  },
  'material-ejercicio': {
    file: 'material-ejercicio',
    alt: 'Discos de peso de colores para ejercicio terapéutico en Vértex',
    pending: 'Material de ejercicio',
  },
  detalle: {
    file: 'detalle',
    alt: 'Plantas sobre el mostrador de la recepción de Vértex',
    pending: 'Detalle: material, textura o rincón',
  },
} as const;

export type PhotoId = keyof typeof photos;
