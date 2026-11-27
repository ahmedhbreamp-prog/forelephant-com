import type { CollectionEntry } from 'astro:content';
import { postHref } from './urls';

const STOP = new Set([
  'في','من','على','عن','إلى','الى','مع','هذا','هذه','ذلك','التي','الذي','كل','بعد','قبل','بين',
  'بوستات','عبارات','كلام','اجمل','أجمل','صور','مقال','موقع','عام','جديد','جديدة','افضل','أفضل',
  'the','and','for','with','your','you','are','هو','هي','ما','لا','أن','إن','قد','كان','كانت',
]);

function tokens(text: string): Set<string> {
  return new Set(
    text
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .map((w) => w.replace(/^(ال|وال|بال|كال|فال)/, ''))
      .filter((w) => w.length > 2 && !STOP.has(w))
  );
}

export interface RelatedLink {
  href: string;
  title: string;
  section: string;
  score: number;
  reason: 'same-section' | 'shared-topic' | 'fallback';
}

/**
 * Related-post scoring a reader would recognise as related.
 *
 * Section affinity beats a shared keyword; a shared keyword beats "recently
 * updated". Recency is a tiebreaker only, because the previous version sorted
 * purely by date and produced rows like "كلام عن القمر" beside "تهنئة عيد ميلاد
 * الزوجة" on every page.
 */
export function scoreRelated(
  current: CollectionEntry<'posts'>,
  all: CollectionEntry<'posts'>[],
  limit = 4
): RelatedLink[] {
  const curKw = new Set((current.data.keywords ?? []).map((k) => k.trim()));
  const curTok = tokens(`${current.data.title} ${(current.data.keywords ?? []).join(' ')}`);

  const links: RelatedLink[] = all
    .filter((p) => p.id !== current.id)
    .map((p) => {
      const kw = p.data.keywords ?? [];
      const sharedKw = kw.filter((k) => curKw.has(k)).length;
      const sharedTok = [...tokens(`${p.data.title} ${kw.join(' ')}`)].filter((t) => curTok.has(t)).length;
      const sameSection = p.data.section === current.data.section;

      const score =
        (sameSection ? 4 : 0) +
        sharedKw * 3 +
        Math.min(sharedTok * 0.5, 4) +
        Math.min(0.4, (p.data.updated.valueOf() - current.data.updated.valueOf()) / 3.2e11);

      const reason: RelatedLink['reason'] = sameSection
        ? 'same-section'
        : sharedKw > 0 || sharedTok >= 2
          ? 'shared-topic'
          : 'fallback';

      return {
        href: postHref(p),
        title: p.data.title,
        section: p.data.section,
        score: Number(score.toFixed(2)),
        reason,
      };
    })
    .sort((a, b) => b.score - a.score);

  // Never pad with an unrelated article: prefer fewer, honest links.
  const topical = links.filter((l) => l.reason !== 'fallback');
  return (topical.length >= 2 ? topical : links).slice(0, limit);
}
