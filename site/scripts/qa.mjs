// Static build QA — runs after `astro build`, no network needed.
import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const SITE = 'https://www.forelephant.com';

async function walk(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else out.push(p);
  }
  return out;
}

const files = await walk(DIST);
const html = files.filter((f) => f.endsWith('.html'));
const problems = [];
const warn = [];

const titles = new Map();
const descs = new Map();
const pages = [];

for (const f of html) {
  const rel = '/' + path.relative(DIST, f).split(path.sep).join('/');
  const s = await readFile(f, 'utf8');
  const url = rel.replace(/index\.html$/, '').replace(/\/$/, '') || '/';
  pages.push({ rel, url, bytes: Buffer.byteLength(s) });

  const title = (s.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1].trim();
  const desc = (s.match(/<meta name="description" content="([^"]*)"/i) || [, ''])[1].trim();
  const canonical = (s.match(/<link rel="canonical" href="([^"]*)"/i) || [, ''])[1];
  const h1s = s.match(/<h1[\s>]/gi) || [];
  const lang = (s.match(/<html[^>]*lang="([^"]*)"/i) || [, ''])[1];
  const dir = (s.match(/<html[^>]*dir="([^"]*)"/i) || [, ''])[1];
  const noindex = /name="robots" content="noindex/i.test(s);

  if (!title) problems.push(`${rel}: لا يوجد title`);
  if (title.length > 65) warn.push(`${rel}: title طويل (${title.length})`);
  if (!desc) problems.push(`${rel}: لا يوجد meta description`);
  else if (desc.length < 40 || desc.length > 200) warn.push(`${rel}: description ${desc.length} حرفًا`);
  if (!canonical.startsWith(SITE)) problems.push(`${rel}: canonical غير مطلق/خاطئ (${canonical})`);
  if (h1s.length !== 1) problems.push(`${rel}: عدد H1 = ${h1s.length}`);
  if (lang !== 'ar' || dir !== 'rtl') problems.push(`${rel}: lang/dir غير صحيح (${lang}/${dir})`);
  // 404 and the offline shell are the only pages allowed to say noindex
  const NOINDEX_OK = ['/404.html', '/offline.html', '/offline/index.html'];
  if (!NOINDEX_OK.includes(rel) && noindex) problems.push(`${rel}: noindex غير متوقع`);

  // JSON-LD
  const blocks = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (blocks.length === 0 && !NOINDEX_OK.includes(rel)) problems.push(`${rel}: لا يوجد JSON-LD`);
  for (const b of blocks) {
    try { JSON.parse(b[1]); } catch { problems.push(`${rel}: JSON-LD غير صالح`); }
  }
  // third-party JS
  const ext = [...s.matchAll(/<script[^>]+src="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  if (ext.length) problems.push(`${rel}: سكربت خارجي (${ext.join(', ')})`);

  // duplicate detection
  if (title) titles.set(title, [...(titles.get(title) ?? []), rel]);
  if (desc) descs.set(desc, [...(descs.get(desc) ?? []), rel]);

  // internal links
  for (const m of s.matchAll(/href="(\/[^"#?]*)/g)) {
    const target = decodeURI(m[1]);
    const candidates = [
      path.join(DIST, target),
      path.join(DIST, target, 'index.html'),
      path.join(DIST, target.replace(/\/$/, '') + '.html'),
    ];
    if (!candidates.some((c) => existsSync(c) && !c.endsWith(path.sep))) {
      problems.push(`${rel}: رابط داخلي مكسور ${target}`);
    }
  }
}

for (const [t, list] of titles) if (list.length > 1) problems.push(`title مكرر (${list.length}): ${t.slice(0, 50)} → ${list.join(', ')}`);
for (const [d, list] of descs) if (list.length > 1) warn.push(`description مكرر (${list.length}): ${list.join(', ')}`);

// sitemap
let sitemapCount = 0;
const sitemapIndex = path.join(DIST, 'sitemap-index.xml');
if (!existsSync(sitemapIndex)) problems.push('sitemap-index.xml غير موجود');
else {
  const idx = await readFile(sitemapIndex, 'utf8');
  const maps = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const m of maps) {
    const p = path.join(DIST, new URL(m).pathname);
    if (!existsSync(p)) { problems.push(`sitemap مفقود: ${m}`); continue; }
    const xml = await readFile(p, 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]);
    sitemapCount += locs.length;
    for (const loc of locs) {
      const u = decodeURIComponent(new URL(loc).pathname);
      // الروابط كلها تنتهي بـ .html؛ البناء يخرجه ملفًا حرفيًا
      const f = path.join(DIST, u.endsWith('/') ? path.join(u, 'index.html')
        : u.endsWith('.html') ? u : u + '.html');
      if (!existsSync(f)) problems.push(`sitemap يشير لصفحة غير مبنية: ${loc}`);
    }
  }
}

// redirects/robots sanity
const red = await readFile(path.join(DIST, '_redirects'), 'utf8');
// every 301 target must resolve to a built page — a redirect to a 404 is worse than a 404
const NL = String.fromCharCode(10);
for (const line of red.split(NL)) {
  const t = line.trim();
  if (!t || t.startsWith('#')) continue;
  const parts = t.split(/\s+/);
  if (parts.length < 3 || parts[2] !== '301') continue;
  const target = parts[1];
  if (/^https?:\/\//.test(target) || target.includes('*')) continue;
  const p = decodeURI(target).replace(/^\//, '');
  const ok = existsSync(path.join(DIST, p, 'index.html'))
    || existsSync(path.join(DIST, p))
    || existsSync(path.join(DIST, p.replace(/\/$/, '') + '.html'));
  if (!ok) problems.push(`تحويل 301 إلى صفحة غير موجودة: ${parts[0]} → ${target}`);
}
const redCount = red.split('\n').filter((l) => /\s301$/.test(l.trim())).length;
if (!existsSync(path.join(DIST, '_middleware.js')) && !existsSync('functions/_middleware.js')) problems.push('middleware مفقود');
for (const need of ['robots.txt', 'favicon.png', 'apple-touch-icon.png', 'og-default.jpg']) if (!existsSync(path.join(DIST, need))) problems.push(`${need} مفقود`);

// Blogger label pages must 301 to a hub — middleware runs before _redirects on Pages,
// so a bare `/search` -> 410 rule silently swallows them. Assert parity here.
try {
  const redFile = readFileSync(path.join(DIST, '_redirects'), 'utf8');
  const mw = existsSync('functions/_middleware.js') ? readFileSync('functions/_middleware.js', 'utf8') : '';
  const NL = String.fromCharCode(10);
  for (const line of redFile.split(NL)) {
    const parts = line.trim().split(/\s+/);
    if (parts.length >= 3 && parts[0].includes('/search/label/') && parts[2] === '301') {
      const decoded = decodeURI(parts[0]);
      if (!mw.includes(decoded)) problems.push(`label 301 not protected from the 410 rule: ${parts[0]}`);
    }
  }
} catch (e) {
  problems.push('label/410 parity check failed: ' + e.message);
}

const weights = pages.map((p) => p.bytes).sort((a, b) => a - b);
const total = pages.reduce((a, p) => a + p.bytes, 0);

console.log('=== QA — ForElephant static build ===');
console.log(`pages html        : ${html.length}`);
console.log(`avg html (gz est.): ${(total / pages.length / 1024).toFixed(1)} KB raw`);
console.log(`max html          : ${(weights[weights.length - 1] / 1024).toFixed(1)} KB`);
console.log(`sitemap urls      : ${sitemapCount}`);
console.log(`301 rules         : ${redCount}`);
console.log(`errors            : ${problems.length}`);
console.log(`warnings          : ${warn.length}`);
if (problems.length) {
  console.log('\n--- ERRORS');
  for (const p of problems.slice(0, 60)) console.log(' •', p);
}
if (warn.length) {
  console.log('\n--- WARNINGS');
  for (const w of warn.slice(0, 40)) console.log(' ·', w);
}
process.exit(problems.length ? 1 : 0);
