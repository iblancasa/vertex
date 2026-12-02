/** Navegación principal. Mantenerla corta: cinco enlaces como máximo. */
export const mainNav = [
  { href: '/fisioterapia/', label: 'Fisioterapia' },
  { href: '/fisioterapia/atm/', label: 'ATM' },
  { href: '/motivos-de-consulta/', label: 'Motivos de consulta' },
  { href: '/clinica/', label: 'La clínica' },
  { href: '/contacto/', label: 'Contacto' },
] as const;

/** Páginas institucionales del pie. Los servicios se añaden solos desde el contenido. */
export const footerNav = [
  { href: '/clinica/', label: 'La clínica' },
  { href: '/preguntas-frecuentes/', label: 'Preguntas frecuentes' },
  { href: '/contacto/', label: 'Contacto y cómo llegar' },
] as const;

export const legalNav = [
  { href: '/aviso-legal/', label: 'Aviso legal' },
  { href: '/privacidad/', label: 'Privacidad' },
] as const;
