/**
 * Canonical URL of an article = the URL it had on Blogger.
 *
 * Every page that existed in Google must answer at exactly the same path, with the
 * .html suffix. New pages follow the same shape (/YYYY/MM/slug.html) so the site has
 * one URL pattern, not two.
 */
import type { CollectionEntry } from 'astro:content';

export const SITE_ORIGIN = 'https://www.forelephant.com';

/** "2025/08/dal3-taghrid-posts.html" — no leading slash. */
export function postPath(post: CollectionEntry<'posts'>): string {
  const legacy = post.data.legacyUrl;
  if (legacy) {
    try {
      const u = new URL(legacy);
      let p = u.pathname.replace(/^\//, '');
      // The file on disk always carries .html (build.format: 'file'), and the
      // bare path 301s to it. Canonical MUST be the URL that answers 200 —
      // pointing at the bare path made every Arabic page declare a redirect
      // as its canonical (33 pages, GSC showed them as redirect/duplicate).
      if (!p.endsWith('.html')) p += '.html';
      return p;
    } catch {
      /* fall through */
    }
  }
  const slug = post.id.split('/').pop() as string;
  const d = post.data.published;
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${yyyy}/${mm}/${slug}.html`;
}

/** "/2025/08/dal3-taghrid-posts.html" — with leading slash, for href/canonical. */
export const postHref = (post: CollectionEntry<'posts'>) => '/' + postPath(post);

export const absolute = (path: string) =>
  SITE_ORIGIN + (path.startsWith('/') ? path : '/' + path);
