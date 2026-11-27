import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { postHref } from '../lib/urls';

/**
 * Client-side search index. Generated at build time so the search box needs no
 * server, no API key and no third-party script; the whole index is one JSON file
 * of a few KB that the service worker caches after the first open.
 */
export const GET: APIRoute = async () => {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  const items = posts.map((p) => {
    const slug = p.id.split('/').pop();
    return {
      u: postHref(p),
      t: p.data.title,
      d: p.data.description,
      s: p.data.section,
      k: (p.data.keywords ?? []).join(' '),
    };
  });
  return new Response(JSON.stringify(items), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};
