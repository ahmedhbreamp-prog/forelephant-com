// Prove the .html URL space on Cloudflare Pages: exact path 200, no 308 hop.
const B = 'https://forelephant-tests.pages.dev';
const probes = [
  '/2025/08/dal3-taghrid-posts.html',
  '/2025/08/dal3-sharif-posts-2025.html',
  '/2025/09/beautiful-posts-to-share.html',
  '/2026/11/duas-for-relief.html',
  '/posts.html',
  '/names.html',
  '/about.html',
  '/',
];
const redirects = [
  '/posts/dal3-taghrid-posts/',
  '/names/dal3-sharif-posts-2025/',
  '/search/label/بوستات',
];

(async () => {
  console.log('=== exact paths (expect 200, no redirect) ===');
  for (const p of probes) {
    const r = await fetch(B + encodeURI(p), { redirect: 'manual' });
    console.log(String(r.status).padEnd(4), p);
  }
  console.log('\n=== old pretty URLs (expect 301 -> .html) ===');
  for (const p of redirects) {
    const r = await fetch(B + encodeURI(p), { redirect: 'manual' });
    const loc = (r.headers.get('location') || '').replace(B, '');
    console.log(String(r.status).padEnd(4), p.padEnd(38), '→', loc || '-');
  }
  console.log('\n=== rendered page check ===');
  const html = await (await fetch(B + '/2025/08/dal3-taghrid-posts.html')).text();
  const t = (html.match(/<title>([^<]*)/) || [])[1];
  const c = (html.match(/rel="canonical" href="([^"]*)"/) || [])[1];
  const links = (html.match(/href="\/\d{4}\/\d{2}\/[^"]+"/g) || []).length;
  const pretty = (html.match(/href="\/(?:posts|quotes|jokes|names|occasions)\/[^"]+"/g) || []).length;
  console.log('title', t);
  console.log('canonical', c);
  console.log('legacy-shaped internal links', links, '| pretty links left', pretty);
})();
