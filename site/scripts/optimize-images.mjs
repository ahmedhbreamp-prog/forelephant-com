// Convert the article card PNGs to WebP (they were 380 KB each — the heaviest
// asset on a site whose whole point is page weight).
import sharp from 'sharp';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'public/images';
const files = readdirSync(DIR).filter((f) => f.endsWith('.png'));

for (const f of files) {
  const src = join(DIR, f);
  const out = src.replace(/\.png$/, '.webp');
  const before = statSync(src).size;
  const info = await sharp(src).webp({ quality: 82, effort: 5 }).toFile(out);
  const after = statSync(out).size;
  const meta = await sharp(src).metadata();
  console.log(
    `${f.padEnd(34)} ${(before / 1024).toFixed(0).padStart(4)} KB → ${(after / 1024).toFixed(0).padStart(4)} KB  (${meta.width}×${meta.height})`
  );
}
