// Build brand assets from the supplied logo pack (150x150 PNG, black line art on transparent).
// Source of truth: ../_work/incoming/موقع عبارات/image.png  (read-only, never modified)
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const SRC = 'C:/Users/Administrator/Desktop/Hermes-Shared/forelephant.com/_work/incoming/موقع عبارات/image.png';
const OUT = 'public/brand';
const TEAL = '#0f7a63';
const CREAM = '#fbfaf7';

await mkdir(OUT, { recursive: true });

// measured bands inside the 150x150 canvas
const ELEPHANT = { left: 52, top: 41, width: 46, height: 33 };
const LOCKUP = { left: 34, top: 41, width: 82, height: 70 };

/** Black elephant, scaled and padded to a square canvas. */
async function mark(size, color) {
  let img = sharp(SRC).extract(ELEPHANT).resize(size, size, {
    fit: 'contain',
    background: { r: 0, g: 0, b: 0, alpha: 0 },
    kernel: 'lanczos3',
  });
  if (color) {
    // recolour the artwork: keep alpha, paint solid colour
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    for (let i = 0; i < data.length; i += 4) {
      data[i] = r; data[i + 1] = g; data[i + 2] = b;
    }
    return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  }
  return img.png().toBuffer();
}

const markBlack = await mark(128);
await sharp(markBlack).toFile(`${OUT}/mark.png`);
await sharp(await mark(128, '#ffffff')).toFile(`${OUT}/mark-white.png`);

// favicon / app icon: teal rounded square + white elephant
async function icon(size, padding) {
  const inner = Math.round(size * (1 - padding * 2));
  const white = await mark(inner, '#ffffff');
  const radius = Math.round(size * 0.22);
  const bg = Buffer.from(
    `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
       <rect width="${size}" height="${size}" rx="${radius}" fill="${TEAL}"/>
     </svg>`);
  return sharp(bg)
    .composite([{ input: white, gravity: 'center' }])
    .png()
    .toBuffer();
}

// header chip: extra padding so the elephant breathes at 40px, exported at 2x
await sharp(await icon(160, 0.28)).png().toFile(`${OUT}/chip-80.png`);
await sharp(await icon(64, 0.18)).resize(32, 32).png().toFile('public/favicon.png');
await sharp(await icon(512, 0.18)).resize(192, 192).png().toFile(`${OUT}/icon-192.png`);
await sharp(await icon(512, 0.18)).resize(180, 180).png().toFile('public/apple-touch-icon.png');

// full lockup for trust pages (small inline use only — source is 150px)
await sharp(SRC).extract(LOCKUP).resize({ width: 160, kernel: 'lanczos3' }).png().toFile(`${OUT}/logo-lockup.png`);

// social card 1200x630 — Latin wordmark only (Arabic shaping inside SVG rasterisers is unreliable)
const ogSvg = `
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="${CREAM}"/>
  <rect x="0" y="0" width="1200" height="10" fill="${TEAL}"/>
</svg>`;
const ogBase = await sharp(Buffer.from(ogSvg)).png().toBuffer();
const ogMark = await mark(300);
const ogText = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <text x="600" y="500" font-family="Segoe UI, Arial, sans-serif" font-size="64" font-weight="700"
        fill="#0f1f1b" text-anchor="middle">ForElephant</text>
  <text x="600" y="552" font-family="Segoe UI, Arial, sans-serif" font-size="28" letter-spacing="3"
        fill="#5c6b65" text-anchor="middle">forelephant.com</text>
</svg>`);
await sharp(ogBase)
  .composite([
    { input: ogMark, left: 468, top: 96 },
    { input: ogText, left: 0, top: 0 },
  ])
  .jpeg({ quality: 88 })
  .toFile('public/og-default.jpg');

console.log('brand assets written to public/brand + favicon/apple-touch/og');
