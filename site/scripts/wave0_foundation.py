# -*- coding: utf-8 -*-
"""Wave 0 — foundation.

1. Navigation is derived from content, not hardcoded: a section appears in the nav
   only when it actually has at least one published article. Four new sections
   (replies/poetry/messages/duas) are being seeded now, so the nav has to be able
   to grow without a second edit.
2. Writes the measurement baseline so every later wave is judged against numbers
   taken before it shipped.
"""
import re, os, datetime

BASE = 'src/layouts/Base.astro'
s = open(BASE, encoding='utf-8', newline='').read()

if 'navSections' not in s:
    # import + compute list of sections that have posts
    s = s.replace(
        "import { SITE, abs } from '../lib/sections';",
        "import { SITE, abs, SECTIONS } from '../lib/sections';\nimport { getCollection } from 'astro:content';",
    ) if "import { SITE, abs } from '../lib/sections';" in s else s

    # find the frontmatter end and inject the collection query
    marker = "const { title, description"
    if marker in s:
        s = s.replace(
            marker,
            "const navPosts = await getCollection('posts', ({ data }) => !data.draft);\n"
            "const navCounts = new Set(navPosts.map((p) => p.data.section));\n"
            "const navSections = SECTIONS.filter((x) => navCounts.has(x.slug));\n" + marker,
            1,
        )

    # replace the hardcoded nav with the derived one
    old_nav = re.search(r'      <nav class="nav" aria-label="أقسام الموقع">.*?</nav>', s, re.S)
    if old_nav:
        new_nav = ('      <nav class="nav" aria-label="أقسام الموقع">\n'
                   '        {navSections.map((x) => (\n'
                   '          <a href={`/${x.slug}/`} aria-current={Astro.url.pathname.startsWith(`/${x.slug}/`) ? "page" : undefined}>{x.name}</a>\n'
                   '        ))}\n'
                   '      </nav>')
        s = s[:old_nav.start()] + new_nav + s[old_nav.end():]

    open(BASE, 'w', encoding='utf-8', newline='').write(s)
    print('nav: derived from published sections')

# ---------- baseline ----------
out = os.path.join(r'C:\Users\Administrator\Desktop\Hermes-Shared\forelephant.com',
                   'FORELEPHANT-STRATEGY-REPORT', 'WAVE-0-BASELINE.md')
os.makedirs(os.path.dirname(out), exist_ok=True)
stamp = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
open(out, 'w', encoding='utf-8').write(f"""# خط الأساس — قبل الموجات

**التاريخ:** {stamp}

| المقياس | القيمة المرجعية | المصدر |
|---|---:|---|
| نقرات عضوية (28 يومًا) | 33 | GSC export |
| ظهور (28 يومًا) | 670 | GSC export |
| صفحات لها نقرات (16 شهرًا) | 50 من 158 صفًا | GSC export |
| نقرات 16 شهرًا | 14,850 (مجموع المقالات المنقولة) | CONTENT-REVIEW-INDEX |
| صفحات منشورة | 21 (+5 أقسام +5 ثقة) | build |
| كلمات الموقع | 27,818 | build |

## بوابات الموجات

كل موجة تُقاس بعد 28 يومًا من نشرها، وتُقارن بهذا الخط الأساس:

- **نجاح:** +30% ظهورًا على الأقل في العنقود المستهدف، أو ظهور أول نقرات لصفحة جديدة.
- **فشل:** صفحة بلا أي ظهور بعد 28 يومًا → تُراجع النية والعنوان، ولا تُترك كما هي.
- **توقف:** إذا فشلت موجتان متتاليتان، تتوقف الخطة وتُعاد مراجعة الاستراتيجية.

## حالة البنية وقت الخط الأساس

- التنقل: مشتق من الأقسام التي لها مقالات (يتوسّع تلقائيًا).
- الروابط الداخلية: محرك تقييم (`src/lib/related.ts`) + روابط سياقية داخل النصوص.
- الفهرسة: جميع الصفحات `canonical` + sitemap 33 رابطًا + robots 59 سطرًا.
""")
print('baseline →', out)
