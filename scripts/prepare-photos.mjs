/**
 * Prepara las fotografías del sitio a partir de los originales de cámara.
 * Trabaja siempre sobre copias: recorta, endereza, corrige el balance de
 * blancos y exporta un JPG maestro (lado largo máx. 2400 px, sin metadatos)
 * en src/assets/images/. El build genera después AVIF y WebP responsive.
 *
 * Los HEIC del móvil se convierten antes con `sips` (macOS).
 *
 * Uso: node scripts/prepare-photos.mjs /ruta/a/originales [id ...]
 */
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const OUT = new URL('../src/assets/images/', import.meta.url).pathname;
const LONG_SIDE = 2400;

/**
 * crop: fracciones [x, y, ancho, alto] sobre el original ya orientado.
 * patch: copia solo la zona `box` (fracciones) desde una versión retocada del
 * mismo encuadre, con borde difuminado. El resto sigue siendo el original.
 * rotate: grados para nivelar. gains: ganancia RGB (balance de blancos).
 * brightness, saturation: ajustes suaves. gamma > 1 abre las sombras.
 */
const recipes = {
  'hero-sala': {
    src: 'DSC00056.JPG',
    // Retoque del propietario: se quita el pulverizador de encima del armario.
    patch: { src: 'arreglao/Gemini_Generated_Image_36a4255240db6fbe.jpeg', box: [0.343, 0.43, 0.072, 0.059] },
    crop: [0, 0.14, 1, 0.7033],
    gains: [1, 1, 1.03],
    brightness: 1.04,
    saturation: 1.08,
  },
  fachada: { src: '2/IMG_1851.heic', rotate: 1, crop: [0.54, 0.03, 0.432, 0.94] },
  recepcion: { src: 'DSC00119.JPG', rotate: 1.5, crop: [0.133, 0.05, 0.784, 0.9], gamma: 1.15, brightness: 1.05 },
  'recepcion-espera': { src: 'DSC00118.JPG', crop: [0, 0.15, 1, 0.7033], gamma: 1.15, brightness: 1.05 },
  'sala-tratamiento': { src: 'DSC00057.JPG', crop: [0.1, 0, 0.75, 1], gains: [0.99, 1, 1.04], brightness: 1.03 },
  'sala-tratamiento-2': { src: 'DSC00125.JPG', crop: [0.11, 0, 0.75, 1], gains: [0.95, 1, 1.17] },
  pasillo: { src: 'DSC00069.JPG', crop: [0, 0.3, 1, 0.422], gains: [0.96, 1, 1.1], brightness: 1.04 },
  'sala-espera': { src: 'DSC00082.JPG', crop: [0.25, 0, 0.75, 1], gamma: 1.1, brightness: 1.05 },
  'material-ejercicio': { src: '2/IMG_1592.heic', crop: [0, 0.37, 1, 0.4219] },
  detalle: { src: 'DSC00114.JPG', crop: [0, 0, 0.7033, 1], gamma: 1.15, brightness: 1.06 },
};

const [srcDir, ...only] = process.argv.slice(2);
if (!srcDir) {
  console.error('Uso: node scripts/prepare-photos.mjs /ruta/a/originales [id ...]');
  process.exit(1);
}
await mkdir(OUT, { recursive: true });

for (const [id, r] of Object.entries(recipes)) {
  if (only.length && !only.includes(id)) continue;
  // 1. Orientación EXIF y nivelado, en un búfer intermedio sin pérdida.
  let file = path.join(srcDir, r.src);
  if (/\.heic$/i.test(file)) {
    const tmp = path.join(await mkdtemp(path.join(tmpdir(), 'fotos-')), 'original.jpg');
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '100', file, '--out', tmp], { stdio: 'ignore' });
    file = tmp;
  }
  let base = sharp(file).rotate();
  if (r.rotate) base = sharp(await base.toBuffer()).rotate(r.rotate, { background: '#000' });
  let { data, info } = await base.raw().toBuffer({ resolveWithObject: true });

  if (r.patch) {
    const { width: W, height: H } = info;
    const [bx, by, bw, bh] = r.patch.box;
    const mask = await sharp(
      Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect x="${bx * W}" y="${by * H}" width="${bw * W}" height="${bh * H}" fill="#fff"/></svg>`,
      ),
    )
      .blur(22)
      .extractChannel(0)
      .raw()
      .toBuffer();
    const retouched = await sharp(path.join(srcDir, r.patch.src))
      .rotate()
      .resize(W, H, { fit: 'fill', kernel: 'lanczos3' })
      .joinChannel(mask, { raw: { width: W, height: H, channels: 1 } })
      .png()
      .toBuffer();
    ({ data, info } = await sharp(data, { raw: info })
      .composite([{ input: retouched }])
      .raw()
      .toBuffer({ resolveWithObject: true }));
  }

  // 2. Recorte a la proporción de destino.
  const [fx, fy, fw, fh] = r.crop;
  const region = {
    left: Math.round(fx * info.width),
    top: Math.round(fy * info.height),
    width: Math.min(Math.round(fw * info.width), info.width - Math.round(fx * info.width)),
    height: Math.min(Math.round(fh * info.height), info.height - Math.round(fy * info.height)),
  };
  let img = sharp(data, { raw: info }).extract(region);

  // 3. Color y luz.
  if (r.gains) img = img.linear(r.gains, [0, 0, 0]);
  if (r.gamma) img = img.gamma(r.gamma, 1);
  if (r.brightness || r.saturation) img = img.modulate({ brightness: r.brightness ?? 1, saturation: r.saturation ?? 1 });

  // 4. Tamaño maestro, enfoque ligero y exportación sin metadatos.
  const out = await img
    .resize({ width: LONG_SIDE, height: LONG_SIDE, fit: 'inside', withoutEnlargement: true })
    .sharpen({ sigma: 0.6 })
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(path.join(OUT, `${id}.jpg`));
  console.log(`${id}.jpg  ${out.width}x${out.height}  ${(out.size / 1024).toFixed(0)} KB`);
}
