// Review of legacy URLs and internal links on the live host.
const B = 'https://forelephant-com.pages.dev';

const legacySample = [
  '/2025/08/dal3-sharif-posts-2025.html',
  '/2025/08/sarsageya-posts-2024.html',
  '/2025/08/why-jokes-posts-2025.html',
  '/2025/10/islamic-birthday-wishes-for-husband.html',
  '/2025/08/ray2a-posts-2025.html',
  '/p/pageredirect.html',
  '/search?q=test',
  '/?m=1',
  '/feeds/posts/default',
];

(async () => {
  console.log('=== LEGACY → TARGET ===');
  for (const p of legacySample) {
    const r = await fetch(B + p, { redirect: 'manual' });
    let loc = r.headers.get('location') || '';
    if (loc && loc.startsWith('/')) loc = B + loc;
    let final = '-';
    if (loc) {
      const r2 = await fetch(loc, { redirect: 'manual' });
      final = String(r2.status);
      // one more hop, to prove there is no chain longer than 2
      const l2 = r2.headers.get('location');
      if (l2) final += ' → ' + (l2.startsWith('/') ? l2 : l2.replace(B, ''));
    }
    console.log(String(r.status).padEnd(4), p.padEnd(52), '→', (loc || '-').replace(B, ''), '→', final);
  }

  console.log('\n=== CANONICAL ON LIVE ===');
  for (const p of ['/', '/names/dal3-sharif-posts-2025/', '/posts/sarsageya-posts-2024/']) {
    const html = await (await fetch(B + p)).text();
    const c = (html.match(/rel="canonical" href="([^"]+)/) || [])[1] || '-';
    const og = (html.match(/property="og:url" content="([^"]+)/) || [])[1] || '-';
    console.log(p.padEnd(36), 'canonical:', c, '| og:url:', og);
  }
})();
