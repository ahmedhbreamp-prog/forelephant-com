// ForElephant — image optimisation pass.
// 1) Emits responsive WebP variants for every PNG in public/images.
// 2) After `astro build`, rewrites <img src="/images/*.png"> in dist HTML into
//    <picture> with a WebP srcset (480/800/1200) and the original PNG as fallback.
// Run automatically from astro.config.mjs via the `astro:build:done` hook.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const WIDTHS = [480, 800, 1200];
const WEBP_Q = 80;

function ffmpegExists() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

export function buildVariants(publicDir) {
  const dir = path.join(publicDir, 'images');
  if (!fs.existsSync(dir)) return [];
  if (!ffmpegExists()) {
    console.warn('[images] ffmpeg not found — skipping WebP variants');
    return [];
  }
  const made = [];
  for (const file of fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.png'))) {
    const src = path.join(dir, file);
    const base = file.replace(/\.png$/i, '');
    for (const w of WIDTHS) {
      const out = path.join(dir, `${base}-${w}.webp`);
      if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) continue;
      execFileSync('ffmpeg', [
        '-y', '-v', 'error', '-i', src,
        '-vf', `scale=${w}:-2:flags=lanczos`,
        '-c:v', 'libwebp', '-quality', String(WEBP_Q), '-compression_level', '6',
        out,
      ]);
      made.push(path.basename(out));
    }
  }
  return made;
}

// <img src="/images/foo.png" ...> -> <picture><source webp srcset><img ...></picture>
function rewriteHtml(html) {
  let first = true;
  return html.replace(/<img\b[^>]*src="\/images\/([\w.-]+)\.png"[^>]*>/g, (tag, base) => {
    const srcset = WIDTHS.map((w) => `/images/${base}-${w}.webp ${w}w`).join(', ');
    const sizes = '(max-width: 700px) 92vw, 700px';
    let stripped = tag.replace(/\s*\/?>$/, '>');
    // first content image is the LCP candidate on phones — load it eagerly, the rest stay lazy
    if (first) {
      first = false;
      stripped = stripped.replace(/\s+loading="lazy"/, ' loading="eager"').replace(/<img\b/, '<img fetchpriority="high"');
    }
    const withSrcset = stripped.replace(
      /<img\b/,
      `<img srcset="${srcset}" sizes="${sizes}"`
    );
    return `<picture><source type="image/webp" srcset="${srcset}" sizes="${sizes}">${withSrcset}</picture>`;
  });
}

export function optimizeDist(distDir) {
  let files = 0;
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.html')) {
        const before = fs.readFileSync(p, 'utf8');
        const after = rewriteHtml(before);
        if (after !== before) {
          fs.writeFileSync(p, after);
          files++;
        }
      }
    }
  };
  walk(distDir);
  return files;
}

// CLI use: node scripts/optimize_images.mjs [siteRoot]
if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('optimize_images.mjs')) {
  const root = process.argv[2] || process.cwd();
  const made = buildVariants(path.join(root, 'public'));
  const n = optimizeDist(path.join(root, 'dist'));
  console.log(`[images] variants: ${made.length} · html rewritten: ${n}`);
}
