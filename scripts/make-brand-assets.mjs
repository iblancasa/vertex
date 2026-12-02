/**
 * Genera en public/ los iconos y la imagen para redes a partir de los SVG
 * originales del branding. Se ejecuta a mano cuando cambia el logotipo:
 *   node scripts/make-brand-assets.mjs
 */
import sharp from 'sharp';
import { readFile, writeFile, copyFile } from 'node:fs/promises';

const PAPER = '#f8f6f0';
const circles = await readFile('src/assets/branding/logo-vertex-circulos.svg');
const full = await readFile('src/assets/branding/logo-vertex-completo.svg');

const onPaper = async (svg, size, logoSize, { width = size, height = size } = {}) => {
  const logo = await sharp(svg, { density: 600 }).resize({ width: logoSize, height: logoSize, fit: 'inside' }).png().toBuffer();
  return sharp({ create: { width, height, channels: 4, background: PAPER } }).composite([{ input: logo, gravity: 'center' }]).png();
};

// Favicon SVG: el símbolo de círculos original, sin cambios.
await copyFile('src/assets/branding/logo-vertex-circulos.svg', 'public/favicon.svg');

// favicon.ico (PNG de 32 px dentro de un contenedor ICO)
const png32 = await (await onPaper(circles, 32, 30)).toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(png32.length, 14);
header.writeUInt32LE(22, 18);
await writeFile('public/favicon.ico', Buffer.concat([header, png32]));

await (await onPaper(circles, 180, 132)).toFile('public/apple-touch-icon.png');
await (await onPaper(circles, 192, 150)).toFile('public/icon-192.png');
await (await onPaper(circles, 512, 400)).toFile('public/icon-512.png');
// Logotipo para datos estructurados
await (await onPaper(full, 600, 480)).toFile('public/logo-vertex.png');
// Imagen para compartir en redes (1200 × 630)
await (await onPaper(full, 0, 440, { width: 1200, height: 630 })).toFile('public/og-vertex.png');

console.log('Recursos de marca generados en public/');
