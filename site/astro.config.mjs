import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { buildVariants, optimizeDist } from './scripts/optimize_images.mjs';

// ForElephant — static build for Cloudflare Pages.
// Canonical host is www (all GSC history lives there); apex 301 → www is handled in _redirects.
const imageOptimizer = {
  name: 'forelephant-image-optimizer',
  hooks: {
    // variants are generated before the HTML is written, so nothing ships unoptimised
    'astro:build:start': () => {
      const made = buildVariants('./public');
      if (made.length) console.log(`[images] generated ${made.length} webp variants`);
    },
    'astro:build:done': ({ dir }) => {
      const n = optimizeDist(new URL(dir).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
      console.log(`[images] rewrote <img> -> <picture> in ${n} html file(s)`);
    },
  },
};

export default defineConfig({
  site: 'https://www.forelephant.com',
  trailingSlash: 'ignore',
  // CSS يبقى ملفًا خارجيًا مُجزّأً (fingerprinted) بكاش سنة كاملة.
  // تجربة ضمنية: تضمينه كاملًا ('always') رفع LCP على 4G من ~312ms إلى ~740ms
  // لأن HTML تضخّم من 22KB إلى 35KB — أي أن "render-blocking" أرخص من حمولة أكبر.
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [
    imageOptimizer,
    sitemap({
      filter: (page) => !page.includes('/search') && !page.includes('/offline'),
      changefreq: 'weekly',
      priority: 0.7,
      // الصفحات كلها تنتهي بـ .html — يجب أن تطابق الخريطة الروابط الفعلية
      serialize: (item) => {
        const u = item.url;
        if (u.endsWith('/') || u.endsWith('.html') || u.endsWith('.xml')) return item;
        // Arabic (percent-encoded) pages ship as "<slug>.html" — the bare path
        // 301s to it, so the sitemap must list the .html URL too. The old
        // "skip anything with %" rule is what left 33 Arabic URLs listed as
        // redirecting paths.
        return { ...item, url: u + '.html' };
      },
    }),
  ],
  devToolbar: { enabled: false },
});
