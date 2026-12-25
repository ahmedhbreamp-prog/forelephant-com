import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SECTION_SLUGS } from './lib/sections';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().min(8).max(140),
    /** عنوان SEO منفصل عن H1 — اختياري، يُستخدم حين يختلف العنوان الظاهر عن عنوان المشاركة */
    seoTitle: z.string().optional(),
    /** H1 مستقل عن title — اختياري */
    h1: z.string().optional(),
    description: z.string().min(40).max(260),
    section: z.enum(SECTION_SLUGS as [string, ...string[]]),
    subsection: z.string().optional(),
    keywords: z.array(z.string()).default([]),
    intent: z.enum(['lists', 'howto', 'meaning', 'names', 'reply', 'occasion']).default('lists'),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    /** تاريخ آخر مراجعة بشرية موثقة؛ إن غاب يُستخدم updated */
    lastReviewed: z.coerce.date().optional(),
    /** تاريخ تعديل صريح لـ JSON-LD والتاريخ الظاهر؛ لا يحرّك ترتيب القوائم (يبقى updated للفرز) */
    dateModified: z.coerce.date().optional(),
    /** اعرض التاريخ بتوقيت UTC ليطابق dateModified بالضبط */
    utcDates: z.boolean().default(false),
    /** لا تُخرج keywords في JSON-LD (تبقى في البيانات لترتيب الروابط ذات الصلة) */
    dropSchemaKeywords: z.boolean().default(false),
    reviewedBy: z.string().default('سارة عمارة'),
    author: z.string().default('سارة عمارة'),
    sources: z.array(z.string()).default([]),
    toc: z.array(z.object({ id: z.string(), text: z.string() })).default([]),
    draft: z.boolean().default(false),
    legacyUrl: z.string().optional(),
    /** رابطة الصورة الرئيسية داخل public/ — تُستخدم في المقال وog:image */
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    /** صفحة مقصودة الطول: عناصر قصيرة بنية مكتملة (لا حشو) */
    compact: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    heading: z.string(),
    updated: z.coerce.date(),
  }),
});

export const collections = { posts, pages };
