// Covers: PNG (1x) → WebP for the page, plus keep a 1200x630 JPEG-quality WebP for OG.
import sharp from 'sharp';
import { readdirSync, statSync, unlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'public/images/covers';
const files = readdirSync(DIR).filter((f) => f.endsWith('.png'));
let before = 0, after = 0;

for (const f of files) {
  const src = join(DIR, f);
  const out = src.replace(/\.png$/, '.webp');
  before += statSync(src).size;
  await sharp(src).resize(1200, 630, { fit: 'cover' }).webp({ quality: 78, effort: 6 }).toFile(out);
  after += statSync(out).size;
  unlinkSync(src);
  for (const w of [630, 665, 1000]) {
    await sharp(out).resize(w).webp({ quality: 78, effort: 6 }).toFile(out.replace('.webp', `-${w}.webp`));
  }
}

console.log(`covers: ${files.length} · ${(before / 1024).toFixed(0)} KB PNG → ${(after / 1024).toFixed(0)} KB WebP`);
