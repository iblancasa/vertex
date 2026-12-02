/**
 * Preguntas frecuentes generales de la clínica.
 * `home: true` las muestra también en la página de inicio.
 * Las preguntas de cada tratamiento van en el frontmatter de su página.
 */
import { site, fullAddress } from '@/config/site';

export interface GeneralFaq {
  q: string;
  a: string;
  group: 'Citas' | 'Primera visita' | 'Tratamiento' | 'La clínica';
  home?: boolean;
  href?: string;
  linkLabel?: string;
}

export const generalFaqs: GeneralFaq[] = [
  {
    group: 'Citas',
    home: true,
    q: '¿Cómo pido cita?',
    a: `Por WhatsApp o por teléfono en el ${site.phone.display}. Cuéntanos en pocas palabras qué te ocurre y te proponemos la cita que mejor encaje.`,
    href: '/contacto/',
    linkLabel: 'Contacto y horario',
  },
  {
    group: 'Citas',
    home: true,
    q: '¿Trabajáis con aseguradoras o mutuas?',
    a: 'No. Vértex es una clínica privada y no trabaja con aseguradoras. Si lo necesitas, te entregamos factura de cada sesión.',
  },
  {
    group: 'Citas',
    q: '¿Cuánto cuesta una sesión?',
    a: 'Te informamos de las tarifas al pedir cita, por WhatsApp o por teléfono, según el tipo de consulta que necesites.',
  },
  {
    group: 'Primera visita',
    home: true,
    q: '¿Cómo es la primera visita?',
    a: 'Empieza con una conversación sobre lo que te pasa y una exploración física. Con esa información te explicamos qué hemos encontrado y qué plan de tratamiento proponemos.',
    href: '/fisioterapia/',
    linkLabel: 'Cómo trabajamos la fisioterapia',
  },
  ...(site.sessionMinutes
    ? [
        {
          group: 'Primera visita' as const,
          q: '¿Cuánto dura una sesión?',
          a: `Las sesiones duran unos ${site.sessionMinutes} minutos.`,
        },
      ]
    : []),
  {
    group: 'Primera visita',
    q: '¿Qué tengo que llevar?',
    a: 'Si tienes informes médicos o pruebas de imagen relacionadas con tu problema, tráelos. Ven con ropa cómoda que permita explorar la zona.',
  },
  {
    group: 'Tratamiento',
    home: true,
    q: '¿Qué es la ATM y cuándo conviene consultar?',
    a: 'La ATM es la articulación temporomandibular, que une la mandíbula con el cráneo. Conviene consultar si notas dolor al masticar, chasquidos molestos, bloqueos o dificultad para abrir la boca.',
    href: '/fisioterapia/atm/',
    linkLabel: 'Fisioterapia de la ATM',
  },
  {
    group: 'Tratamiento',
    home: true,
    q: '¿Cuántas sesiones voy a necesitar?',
    a: 'Depende de cada caso. Tras la valoración inicial te damos una orientación realista y la revisamos según evolucionas.',
  },
  {
    group: 'Tratamiento',
    q: 'No sé qué tratamiento necesito. ¿Qué hago?',
    a: 'No hace falta que lo sepas. Cuéntanos qué notas y en la primera visita valoramos qué enfoque tiene sentido en tu caso.',
    href: '/motivos-de-consulta/',
    linkLabel: 'Motivos de consulta',
  },
  {
    group: 'La clínica',
    q: '¿Dónde está Vértex?',
    a: `En ${fullAddress}, en el barrio de Ronda, junto a la calle Recogidas. La parada de metro Recogidas está a unos 4 minutos a pie.`,
    href: '/contacto/',
    linkLabel: 'Cómo llegar',
  },
  {
    group: 'La clínica',
    q: '¿Atendéis otras especialidades además de fisioterapia?',
    a: 'Sí. En Vértex hay también una consulta de cardiología. Es un servicio complementario, independiente de la fisioterapia.',
    href: '/cardiologia/',
    linkLabel: 'Cardiología',
  },
];
