/**
 * Genera el icono de la app con las caras (o avatares) de TODOS los integrantes.
 *
 * Uso:
 *   1) Con fotos:   pon las fotos (png/jpg, cuadradas o no) en assets/team/ y ejecuta
 *                   node tools/make-icon.js
 *   2) Con avatares (sin fotos): node tools/make-icon.js --names "Ana Pérez,Luis Gómez,Marta Díaz"
 *
 * Requiere:  npm install --save-dev sharp
 * Salida:    assets/icon.png (1024) y assets/adaptive-icon.png (primer plano con fondo transparente)
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const BG = '#14213D';
const COLORS = ['#0F766E', '#C77D0A', '#B42318', '#1D4ED8', '#7C3AED', '#15803D'];
const TEAM_DIR = path.join(__dirname, '..', 'assets', 'team');
const OUT_DIR = path.join(__dirname, '..', 'assets');

const namesArg = process.argv.indexOf('--names');
const names = namesArg > -1 ? process.argv[namesArg + 1].split(',').map((s) => s.trim()).filter(Boolean) : [];

const circle = (d) => Buffer.from(`<svg width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}" fill="#fff"/></svg>`);

async function faceFromPhoto(file, d) {
  return sharp(file).rotate().resize(d, d, { fit: 'cover', position: 'attention' })
    .composite([{ input: circle(d), blend: 'dest-in' }]).png().toBuffer();
}

async function faceFromName(name, i, d) {
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const svg = `<svg width="${d}" height="${d}" xmlns="http://www.w3.org/2000/svg">
    <circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}" fill="${COLORS[i % COLORS.length]}"/>
    <text x="50%" y="50%" dy=".35em" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${d * 0.42}" fill="#fff">${initials}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function render({ size, area, background, faces }) {
  const n = faces.length;
  const cols = n === 1 ? 1 : n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const cell = Math.floor(area / Math.max(cols, rows));
  const d = Math.floor(cell * 0.88);
  const layers = [];
  for (let r = 0; r < rows; r += 1) {
    const inRow = r === rows - 1 ? n - cols * (rows - 1) : cols;
    const rowWidth = inRow * cell;
    for (let c = 0; c < inRow; c += 1) {
      const idx = r * cols + c;
      const input = await sharp(faces[idx]).resize(d, d).png().toBuffer();
      layers.push({
        input,
        left: Math.round((size - rowWidth) / 2 + c * cell + (cell - d) / 2),
        top: Math.round((size - rows * cell) / 2 + r * cell + (cell - d) / 2),
      });
    }
  }
  return sharp({ create: { width: size, height: size, channels: 4, background } }).composite(layers).png().toBuffer();
}

(async () => {
  const photos = fs.existsSync(TEAM_DIR)
    ? fs.readdirSync(TEAM_DIR).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort().map((f) => path.join(TEAM_DIR, f))
    : [];
  if (!photos.length && !names.length) {
    console.error('No hay fotos en assets/team/ ni nombres. Usa --names "Ana,Luis,Marta" o agrega fotos.');
    process.exit(1);
  }
  const D = 400;
  const faces = photos.length
    ? await Promise.all(photos.map((p) => faceFromPhoto(p, D)))
    : await Promise.all(names.map((nm, i) => faceFromName(nm, i, D)));
  if (faces.length > 6) console.warn('Más de 6 integrantes: las caras quedarán pequeñas.');

  await sharp(await render({ size: 1024, area: 900, background: BG, faces })).toFile(path.join(OUT_DIR, 'icon.png'));
  // Primer plano del icono adaptable: contenido dentro de la zona segura (~66%) y fondo transparente.
  await sharp(await render({ size: 1024, area: 640, background: { r: 0, g: 0, b: 0, alpha: 0 }, faces }))
    .toFile(path.join(OUT_DIR, 'adaptive-icon.png'));
  console.log(`Listo: assets/icon.png y assets/adaptive-icon.png con ${faces.length} integrante(s).`);
})();
