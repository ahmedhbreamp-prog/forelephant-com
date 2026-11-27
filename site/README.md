# ForElephant — موقع الفيل

موقع static عربي (RTL) مبني بـ **Astro 5** ونشر على **Cloudflare Pages**.
المحتوى: عبارات، بوستات، نكت، دلع أسماء، تهاني ومناسبات.

## المتطلبات

- Node.js 20+ (مُختبر على 26)
- Python 3.11+ (لسكربتات الترحيل فقط)

## التشغيل

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # dist/
npm run preview    # معاينة dist
npm run qa         # فحص ما بعد البناء
```

## خط توليد المحتوى

```bash
python scripts/migrate_blogger.py    # 21 مقالًا من لقطة Blogger (_work/feed_all.json)
python scripts/optimize_posts.py     # العناوين + 21 وصفًا + تطبيع الهيكل والفهرس
python scripts/build_redirects.py    # _redirects + middleware من REDIRECT-MAP.csv
node scripts/build-brand-assets.mjs  # أصول الهوية من حزمة الشعار (favicon/og/شارة الرأس)
```

`migrate_blogger.py` يعيد توليد ملفات `src/content/posts/*.md` (يعيد كل تحرير يدوي).
الترتيب المعتمد: migrate → optimize_posts → build. أي تحرير يدوي على المحتوى يجب أن ينتقل
إلى `optimize_posts.py` حتى لا يُفقد عند التوليد التالي.

## بنية المحتوى

`src/content/posts/<slug>.md` مع frontmatter يتحقق منه `src/content.config.ts`:

```yaml
title / description / section / keywords / intent
published / updated / reviewedBy / sources / toc / legacyUrl
```

الأقسام التسعة معرّفة في `src/lib/sections.ts` (المصدر الوحيد). إضافة قسم = إدخال جديد هناك
+ مجلد محتوى + قالب إن لزم.

## الهوية البصرية

الأصول المصدر في `../_work/incoming/موقع عبارات/` (حزمة العميل، لا تُعدَّل).
المولَّد في `public/brand/` + `favicon.png` + `apple-touch-icon.png` + `og-default.jpg`.
تفاصيل القياسات وما ينقص: `../FORELEPHANT-STRATEGY-REPORT/BRAND-ASSETS.md`.

## SEO

- `canonical` + `hreflang` (ar + x-default) على كل صفحة.
- JSON-LD: `Organization` + `WebSite` + `CollectionPage` + `Article` + `BreadcrumbList`.
- `sitemap-index.xml` تلقائي، `robots.txt` يمنع `/search`.
- 301 داخل النطاق في `public/_redirects`؛ apex→www و410 في `functions/_middleware.js`.
- التحويلات عبر النطاقات (من `article.alshammil.com`) تُطبَّق على المصدر:
  `../FORELEPHANT-STRATEGY-REPORT/REDIRECTS-ALSHAMMIL-HANDOVER.txt`.

## قواعد ثابتة

- لا JavaScript للعميل (لا إطار عمل، لا خطوط خارجية).
- لا إعلانات قبل بوابة النشر G5.
- كل صفحة تمرّ ببوابة الجودة في `../FORELEPHANT-STRATEGY-REPORT/00-WORK-CHARTER.md`.
