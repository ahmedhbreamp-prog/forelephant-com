// App icons + PWA manifest for install-on-device.
import sharp from 'sharp';
import { writeFileSync, existsSync } from 'node:fs';

const SRC = 'public/brand/mark.png'; // line-art elephant on transparent
const sizes = [
  { file: 'public/icon-192.png', px: 192, pad: 0.16 },
  { file: 'public/icon-512.png', px: 512, pad: 0.16 },
  { file: 'public/icon-maskable-512.png', px: 512, pad: 0.26 },
  { file: 'public/apple-touch-icon.png', px: 180, pad: 0.14 },
];

for (const { file, px, pad } of sizes) {
  const inner = Math.round(px * (1 - pad * 2));
  const mark = await sharp(SRC).resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp({
    create: { width: px, height: px, channels: 4, background: '#0f7a63' },
  })
    .composite([{ input: mark, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(file);
  console.log('icon', file, px);
}

const manifest = {
  name: 'الفيل — موقع عبارات',
  short_name: 'الفيل',
  description: 'عبارات وبوستات وتهاني عربية جاهزة للنسخ، مع دلع الأسماء والنكت.',
  lang: 'ar',
  dir: 'rtl',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  orientation: 'portrait-primary',
  background_color: '#fbfaf7',
  theme_color: '#0f7a63',
  categories: ['lifestyle', 'entertainment'],
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [
    { name: 'بوستات', url: '/posts/' },
    { name: 'عبارات', url: '/quotes/' },
    { name: 'دلع الأسماء', url: '/names/' },
  ],
};
writeFileSync('public/manifest.webmanifest', JSON.stringify(manifest, null, 2));
console.log('manifest written');
