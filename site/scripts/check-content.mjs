/**
 * Content standard checker — runs against src/content/posts/*.md.
 *
 * Rules come from CONTENT-STANDARD.md. The point is not to score prose; it is to
 * catch the two things that regress silently: AI-slop phrasing that survived a
 * migration, and thin pages with no internal links.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { scan as copyrightScan } from './check-copyright.mjs';

const DIR = 'src/content/posts';

const BANNED = [
  'دليلك المتكامل', 'دليل شامل', 'في عالم اليوم', 'في عالمنا', 'ليس مجرد', 'ليست مجرد',
  'تجدر الإشارة', 'لا شك أن', 'في ختام', 'نسيج', 'رحلة', 'فسيفساء', 'يُعد منارة',
  'صُمم ليعكس', 'صممت لتعكس', 'حضورك الطاغي', 'أحدث التريندات', 'في هذه المقالة سوف نتعرف',
  'في السطور التالية', 'عزيزي القارئ', 'لا يفوتك',
];

// floor follows the kind of page, not an intent label: a name page answers one
// question, a list page has to carry the whole inventory
// Floors catch thin pages, not long ones. They follow the editorial policy: length
// is set by search intent, so a short-format page (captions, short posts) is not
// "thin" at 950 words, and nothing is padded to reach a number.
const MIN_WORDS = { names: 900, jokes: 950, posts: 950, quotes: 900, occasions: 950, replies: 800, poetry: 900, messages: 850, duas: 900, legacy: 500 };
// صفحات الأرشيف: مسار قديم أُعيد، والطول يخدم نية البحث لا حشوًا
const LEGACY_MIN = 420;

// Dialect policy: explanation pages must be Modern Standard Arabic. Colloquial is
// allowed where the page *is* the dialect (boستات، نكت، كلام الشارع) — never in the
// section that explains a name, a ruling or a supplication.
const COLLOQUIAL = new Set(['دي','مش','اللي','بيفكر','بتحب','عشان','كده','إيه','هتلاقي','بتاع','حاجة','دلوقتي','زي','يعني','بقى','لسه']);
const MSA_SECTIONS = ['names', 'duas', 'poetry', 'occasions'];

const rows = [];
for (const f of readdirSync(DIR).filter((x) => x.endsWith('.md'))) {
  const raw = readFileSync(join(DIR, f), 'utf8');
  const parts = raw.split(/^---$/m);
  const fm = parts[1] || '';
  const body = parts.slice(2).join('---');
  const section = (fm.match(/^section:\s*(\S+)/m) || [])[1] || 'posts';
  const text = body.replace(/<[^>]+>/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  const h2 = (body.match(/<h2/g) || []).length;
  const faq = /أسئلة|بتتكرر|شائعة/.test(body);
  const links = (body.match(/href="\/(?:\d{4}\/\d{2}\/[^"]+\.html|[a-z]+\.html)"/g) || []).length;
  const banned = BANNED.filter((p) => text.includes(p));
  const isLegacy = /^legacyUrl:/m.test(raw);
  const isCompact = /^compact: true/m.test(raw);
  const minWords = isCompact ? 260 : (isLegacy ? LEGACY_MIN : (MIN_WORDS[section] ?? 1000));

  const problems = [];
  if (words < minWords) problems.push(`${words}<${minWords} كلمة`);
  if (h2 < (isCompact ? 3 : isLegacy ? 4 : 6)) problems.push(`${h2} عناوين H2`);
  if (!faq && !isLegacy) problems.push('لا أسئلة شائعة');
  if (links < (isLegacy ? 0 : 3)) problems.push(`${links} روابط داخلية`);
  if (banned.length) problems.push(`صيغ AI: ${banned.join(' / ')}`);
  if (MSA_SECTIONS.includes(section)) {
    const hits = text.split(/\s+/).filter((w) => COLLOQUIAL.has(w.replace(/[.,،؛:!؟"'»«()]/g, ''))).length;
    if (hits > 6) problems.push(`عامية في صفحة فصحى (${hits})`);
  }

  rows.push({ f, words, h2, links, faq, problems });
}

rows.sort((a, b) => b.problems.length - a.problems.length);
console.log('file'.padEnd(46), 'words  h2  links  status');
for (const r of rows) {
  console.log(
    r.f.replace('.md', '').padEnd(46),
    String(r.words).padStart(5),
    String(r.h2).padStart(3),
    String(r.links).padStart(5),
    '  ',
    r.problems.length ? r.problems.join(' · ') : 'OK'
  );
}
const bad = rows.filter((r) => r.problems.length);
console.log(`\n${rows.length} article(s) · ${rows.length - bad.length} pass · ${bad.length} need work`);

// بوابة حقوق النشر — لا تُتجاوز أبدًا، وتُشغَّل مع كل بناء
const copyright = copyrightScan(['src/content']);
if (copyright.length) {
  console.log('\n❌ copyright gate:');
  for (const f of copyright) console.log(`  ${f.file} · ${f.rule} · «${f.hit}»`);
} else {
  console.log('✅ copyright gate clean');
}
process.exit(bad.length || copyright.length ? 1 : 0);
