/**
 * Cómo llegar a la clínica. Datos comprobados el 27-11-2026 en fuentes
 * oficiales (Metro de Granada, Transportes Rober, Movilidad del Ayuntamiento
 * de Granada) y en OpenStreetMap para las distancias.
 *
 * Las líneas de autobús, la zona azul y las normas de acceso cambian:
 * revisa este archivo una vez al año y actualiza `accessReviewed`.
 * Los tiempos a pie son estimaciones prudentes. No incluyas horarios ni tarifas.
 */
export const accessReviewed = 'noviembre de 2026';

export interface AccessMode {
  title: string;
  paragraphs: string[];
  /** Lugares con enlace a Google Maps. */
  places?: Array<{ name: string; detail: string; mapsQuery: string }>;
  link?: { href: string; label: string };
}

export const accessModes: AccessMode[] = [
  {
    title: 'En metro',
    paragraphs: [
      'La parada más cercana es Recogidas, en el cruce de Camino de Ronda con la calle Recogidas, a unos 4 minutos a pie. Las paradas Alcázar Genil y Méndez Núñez quedan a unos 12 y 14 minutos.',
    ],
    link: { href: 'https://metropolitanogranada.es/', label: 'Metro de Granada' },
  },
  {
    title: 'En autobús urbano',
    paragraphs: [
      'Las líneas 9 y C5 paran en la calle Recogidas, a uno o dos minutos de la clínica. Las líneas 5, 9 y 11 paran en Camino de Ronda junto a Recogidas, a unos 4 minutos.',
    ],
    link: { href: 'https://www.transportesrober.com/', label: 'Líneas y paradas en Transportes Rober' },
  },
  {
    title: 'En coche',
    paragraphs: [
      'La calle Martínez Campos y las calles cercanas son zona azul de estacionamiento regulado. Si prefieres un aparcamiento público, estos son los más próximos:',
    ],
    places: [
      { name: 'Garaje Rex', detail: 'calle Recogidas, 38: unos 2 minutos a pie', mapsQuery: 'Garaje Rex, Calle Recogidas 38, Granada' },
      { name: 'Palacio de los Patos', detail: 'calle General Narváez, 2: unos 3 minutos', mapsQuery: 'Parking Palacio de los Patos, Calle General Narváez 2, Granada' },
      { name: 'Pedro Antonio de Alarcón', detail: 'calle Pedro Antonio de Alarcón, 40: unos 6 minutos', mapsQuery: 'Parking, Calle Pedro Antonio de Alarcón 40, Granada' },
      { name: 'Centro Comercial Neptuno', detail: 'unos 8 minutos', mapsQuery: 'Parking Centro Comercial Neptuno, Granada' },
      { name: 'Puerta Real', detail: 'en Acera del Darro: unos 8 minutos', mapsQuery: 'Parking Puerta Real, Acera del Darro, Granada' },
      { name: 'El Corte Inglés', detail: 'Carrera del Genil: unos 9 minutos', mapsQuery: 'Parking El Corte Inglés, Carrera del Genil 20, Granada' },
    ],
  },
  {
    title: 'Si vienes en coche, ten en cuenta',
    paragraphs: [
      'Granada tiene una Zona de Bajas Emisiones que funciona todos los días. Los vehículos con distintivo ambiental B, C, ECO o Cero pueden circular por ella.',
      'La calle Recogidas tiene además un control de accesos con cámara en sentido Puerta Real, pasado el cruce con Solarillo de Gracia y Doctor Martín Lagos. Consulta las condiciones vigentes en la web de Movilidad del Ayuntamiento de Granada antes de venir.',
    ],
  },
  {
    title: 'En bici',
    paragraphs: ['Hay aparcabicis en la calle Recogidas y en la calle Alhamar, y una acera bici en Camino de Ronda.'],
  },
];

/** Enlace de búsqueda de Google Maps (formato oficial de Maps URLs). */
export const mapsSearchUrl = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
