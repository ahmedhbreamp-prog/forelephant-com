/**
 * Build a trial/preview copy of dist/ that search engines must not index.
 *
 * Why a transform instead of a flag in the layout: the trial runs on *.pages.dev
 * where an indexable copy would compete with the live Blogger site that still
 * owns every one of these URLs. Keeping the mutation in a separate output
 * directory means there is no code path by which the production build inherits it.
 *
 *   robots.txt      crawl allowed (no Disallow) + no Sitemap: line
 *   every .html     <meta name="robots" content="noindex,nofollow">
 *   sitemap.xml     empty <urlset>
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, statSync, existsSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';

const SRC = 'dist';
const OUT = 'dist-preview';

if (!existsSync(join(SRC, 'index.html'))) {
  console.error('dist/index.html missing — run the build first');
  process.exit(1);
}
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const META = '<meta name="robots" content="noindex,nofollow">';
let html = 0;
let injected = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = relative(SRC, full);
    if (statSync(full).isDirectory()) {
      mkdirSync(join(OUT, rel), { recursive: true });
      walk(full);
      continue;
    }
    if (name.endsWith('.html')) {
      let doc = readFileSync(full, 'utf8');
      html++;
      if (!doc.includes('name="robots"')) {
        doc = doc.replace(/<head>/i, `<head>\n    ${META}`);
        injected++;
      }
      writeFileSync(join(OUT, rel), doc);
      continue;
    }
    copyFileSync(full, join(OUT, rel));
  }
}

walk(SRC);

writeFileSync(
  join(OUT, 'robots.txt'),
  '# Trial deployment — do not index. Production robots.txt ships with the real build.\nUser-agent: *\nAllow: /\n'
);
writeFileSync(
  join(OUT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n'
);

console.log(`preview build: ${html} html pages, ${injected} got noindex, output ${OUT}/`);
