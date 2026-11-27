// Full-site audit over dist/. Facts only — no assumptions about what "should" be there.
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const pages = [];
function walk(d) {
  for (const n of fs.readdirSync(d)) {
    const f = path.join(d, n);
    if (fs.statSync(f).isDirectory()) walk(f);
    else if (n.endsWith('.html')) pages.push(f);
  }
}
walk(DIST);

const urlOf = (f) => '/' + path.relative(DIST, f).replace(/\\/g, '/').replace(/index\.html$/, '');
const all = new Map();
const rows = [];

for (const f of pages) {
  const html = fs.readFileSync(f, 'utf8');
  const url = urlOf(f);
  const body = html.slice(html.indexOf('<article'), html.indexOf('</article>') > 0 ? html.indexOf('</article>') : undefined);
  const title = (html.match(/<title[^>]*>([^<]*)/) || [])[1] || '';
  const desc = (html.match(/name="description" content="([^"]*)/) || [])[1] || '';
  const canon = (html.match(/rel="canonical" href="([^"]*)/) || [])[1] || '';
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '';
  const h2 = (body.match(/<h2/g) || []).length;
  const imgs = [...body.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
  const noAlt = imgs.filter((t) => !/alt="[^"]+"/.test(t)).length;
  const links = [...html.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]);
  const schema = [...html.matchAll(/"@type":"([A-Za-z]+)"/g)].map((m) => m[1]);
  const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

  all.set(url, { f, title, desc, canon, links: [...new Set(links)] });
  rows.push({ url, title, desc, canon, h1n: (html.match(/<h1/g) || []).length, h2, imgs: imgs.length, noAlt, schema: [...new Set(schema)], words, bytes: html.length });
}

// dead internal links
const dead = new Map();
for (const r of rows) {
  for (const l of all.get(r.url).links) {
    const target = l.endsWith('/') ? l : l + '/';
    const hit = [...all.keys()].some((k) => k === l || k === target) ||
      fs.existsSync(path.join(DIST, l.replace(/^\//, ''))) ||
      fs.existsSync(path.join(DIST, l.replace(/^\//, ''), 'index.html'));
    if (!hit && !l.startsWith('/_astro')) {
      if (!dead.has(l)) dead.set(l, []);
      dead.get(l).push(r.url);
    }
  }
}

console.log('=== PAGES ===');
console.log('url'.padEnd(44), 'w'.padStart(5), 'H2'.padStart(3), 'img'.padStart(4), 'alt✗'.padStart(5), 'KB'.padStart(5), 'schema');
for (const r of rows.sort((a, b) => a.url.localeCompare(b.url))) {
  console.log(r.url.padEnd(44), String(r.words).padStart(5), String(r.h2).padStart(3), String(r.imgs).padStart(4), String(r.noAlt).padStart(5), String(Math.round(r.bytes / 1024)).padStart(5), r.schema.join(','));
}

console.log('\n=== DUPLICATE TITLES ===');
const byTitle = {};
for (const r of rows) (byTitle[r.title] ||= []).push(r.url);
Object.entries(byTitle).filter(([, v]) => v.length > 1).forEach(([t, v]) => console.log(' ', t.slice(0, 60), '→', v.join(' , ')));

console.log('\n=== DEAD INTERNAL LINKS ===');
if (!dead.size) console.log('  none');
for (const [l, from] of dead) console.log(' ', l, '← from', from.slice(0, 3).join(', '), from.length > 3 ? `+${from.length - 3}` : '');

console.log('\n=== H1 COUNT ≠ 1 ===');
rows.filter((r) => r.h1n !== 1).forEach((r) => console.log(' ', r.url, r.h1n));

console.log('\n=== MISSING CANONICAL ===');
rows.filter((r) => !r.canon).forEach((r) => console.log(' ', r.url));

console.log('\n=== PAGES WITH 0 IMAGES ===');
console.log(' ', rows.filter((r) => r.imgs === 0).length, 'of', rows.length);

console.log('\n=== ORPHANS (no inbound internal link) ===');
const inbound = new Set();
for (const r of rows) for (const l of all.get(r.url).links) inbound.add(l);
rows.filter((r) => r.url !== '/' && !inbound.has(r.url)).forEach((r) => console.log(' ', r.url));

console.log('\n=== TOTAL WEIGHT ===');
console.log('  html pages:', rows.length, '| avg KB:', Math.round(rows.reduce((a, r) => a + r.bytes, 0) / rows.length / 1024));
