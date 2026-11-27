import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SECTION_SLUGS } from './lib/sections';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().min(8).max(140),
    description: z.string().min(40).max(260),
    section: z.enum(SECTION_SLUGS as [string, ...string[]]),
    subsection: z.string().optional(),
    keywords: z.array(z.string()).default([]),
    intent: z.enum(['lists', 'howto', 'meaning', 'names', 'reply', 'occasion']).default('lists'),
    published: z.coerce.date(),
    updated: z.coerce.date(),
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
