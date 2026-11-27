// Re-encode existing covers at q78 and build the 630/665/1000 width set.
import sharp from 'sharp';
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'public/images/covers';
const base = readdirSync(DIR).filter((f) => f.endsWith('.webp') && !/-(480|630|665|800|1000|1200)\.webp$/.test(f));
let before = 0, after = 0, made = 0;

for (const f of base) {
  const p = join(DIR, f);
  before += statSync(p).size;
  const buf = readFileSync(p);
  await sharp(buf).resize(1200, 630, { fit: 'cover' }).webp({ quality: 78, effort: 6 }).toFile(p);
  after += statSync(p).size;
  for (const w of [630, 665, 1000]) {
    await sharp(p).resize(w).webp({ quality: 78, effort: 6 }).toFile(p.replace('.webp', `-${w}.webp`));
    made++;
  }
}
console.log(`covers ${base.length} · ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB · variants ${made}`);
