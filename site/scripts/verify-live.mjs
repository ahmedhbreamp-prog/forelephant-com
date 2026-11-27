// Live verification of the trial deployment: every built page, plus every 301 rule.
import fs from 'node:fs';
import path from 'node:path';

const B = process.env.BASE || 'https://forelephant-com.pages.dev';

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, out);
    else if (name === 'index.html' || (name.endsWith('.html') && path.basename(path.dirname(full)) !== name)) out.push(full);
  }
  return out;
}

const files = walk('dist-preview')
  .map((f) => f.split(path.sep).slice(1).join('/'))
  .map((r) => (r === 'index.html' ? '/' : '/' + r));

const urls = [...new Set(files)].sort();
const rules = fs
  .readFileSync('dist-preview/_redirects', 'utf8')
  .split('\n')
  .map((l) => l.trim().split(/\s+/))
  .filter((p) => p.length >= 3 && !p[0].startsWith('#'))
  .map(([from, to, code]) => ({ from, to, code }));

(async () => {
  let pass = 0;
  const bad = [];
  console.log('--- PAGES ---');
  for (const u of urls) {
    const url = B + encodeURI(u);
    const r = await fetch(url, { redirect: 'manual' });
    const html = r.status === 200 ? await r.text() : '';
    const title = (html.match(/<title[^>]*>([^<]*)/) || [])[1] || '';
    const noindex = /name="robots"[^>]*noindex/.test(html);
    const canonical = (html.match(/rel="canonical" href="([^"]*)/) || [])[1] || '';
    const good = r.status === 200 && noindex && title && canonical.startsWith('https://www.forelephant.com');
    if (good) pass++; else bad.push([u, r.status, noindex, title]);
    console.log(String(r.status).padEnd(4), (noindex ? 'noindex' : 'INDEX!').padEnd(8), title.slice(0, 56).padEnd(58), u);
  }

  console.log('\n--- REDIRECTS (' + rules.length + ') ---');
  let rok = 0;
  const rbad = [];
  for (const { from, to, code } of rules) {
    if (from.includes('*') || from.includes(':')) continue;
    const r = await fetch(B + from, { redirect: 'manual' });
    const loc = r.headers.get('location') || '';
    const want = String(code);
    const good = String(r.status) === want && (loc === '' || loc.endsWith(to) || loc === to);
    if (good) rok++; else rbad.push([from, r.status, want, loc, to]);
    if (!good) console.log('FAIL', String(r.status).padEnd(4), from, '->', loc, '(want', want, to + ')');
  }
  console.log(`redirect rules checked: ${rok}/${rules.length}`);

  console.log('\n--- SUMMARY ---');
  console.log('pages pass      :', pass + '/' + urls.length);
  console.log('pages fail      :', bad.length);
  if (bad.length) console.log(JSON.stringify(bad, null, 1));
  console.log('redirects pass  :', rok + '/' + rules.length);
  if (rbad.length) console.log(JSON.stringify(rbad, null, 1));
})();
