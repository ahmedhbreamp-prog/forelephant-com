// Verify EVERY legacy Blogger URL answers 200 at its exact path, content intact.
import fs from 'node:fs';

const B = 'https://forelephant-tests.pages.dev';
const raw = JSON.parse(fs.readFileSync('../_work/forelephant_posts.json', 'utf8'));
const posts = Array.isArray(raw) ? raw : raw.items || raw.posts || [];

const urls = posts.map((p) => {
  const link = p.url || p.link || p.href || '';
  return link.replace(/^https?:\/\/[^/]+/, '');
}).filter(Boolean);

console.log('legacy posts in Blogger export:', urls.length);

let ok = 0;
const bad = [];
for (const u of urls) {
  const r = await fetch(B + encodeURI(u), { redirect: 'manual' });
  const html = r.status === 200 ? await r.text() : '';
  const title = (html.match(/<title>([^<]*)/) || [])[1] || '';
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '';
  if (r.status === 200 && h1.length > 2) ok++;
  else bad.push([u, r.status, title.slice(0, 40)]);
}
console.log('200 with rendered body:', ok, '/', urls.length);
if (bad.length) {
  console.log('FAILING:');
  for (const b of bad) console.log('  ', b.join('  '));
}
