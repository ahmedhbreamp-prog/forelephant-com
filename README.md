# forelephant-com — الفيل · ForElephant

> الموقع الحي: **https://www.forelephant.com**
> منصة النشر: Cloudflare Pages (مشروع `forelephant-com`)
> آخر تحديث: **2026-11-26**

موقع عربي للعبارات والبوستات ودلع الأسماء والتهاني. هذا المستودع هو **المصدر الأساسي** للموقع: الكود، والمحتوى، والتوثيق الملزم، والتقارير التنفيذية.

---

## اقرأ هذا أولًا — `START-HERE.md`

أي عمل على هذا المشروع يبدأ من `START-HERE.md`، ثم `DOCS/` بالترتيب. الملفات تحمل قرارات ملزمة سابقة (مسارات لا تُغيَّر، قسم مخفي، بوابات جودة، مزالق Cloudflare Pages) — وتجاهلها يُعيد إنتاج أخطاء سبق إصلاحها.

```
START-HERE.md              ← البروتوكول الملزم (يُقرأ أولًا دائمًا)
DOCS/00-INDEX.md           ← خريطة التوثيق
DOCS/01-CURRENT-STATE.md   ← الحالة الحيّة: الأرقام والبوابات
DOCS/02-ARABIC-RESTORE.md  ← استعادة المسارات العربية
DOCS/03-DEPLOY-RUNBOOK.md  ← أوامر البناء والنشر
DOCS/04-DECISIONS-LOG.md   ← القرارات الملزمة ولماذا اتُّخذت
DOCS/05-CONTENT-RULES.md   ← دستور الكتابة
```

## الحالة الراهنة (مقيسة من `site/dist`)

| البند | القيمة |
|---|---:|
| عدد المقالات | **87** |
| صفحات HTML مبنية | **105** |
| روابط في sitemap | **103** |
| قواعد 200-proxy | 103 |
| قواعد 301 | 271 |
| بوابة المحتوى | 87/87 · 0 مشاكل |
| بوابة الجودة | 0 errors · 0 warnings |
| بوابة الحقوق | نظيفة |
| اتساق التوثيق | `DOCS IN SYNC` |

## الخطة والتقارير

| الملف | المحتوى |
|---|---|
| `COVERAGE-FIX-AR-2026-11-26.md` | **التشخيص الحالي**: تقرير تغطية Google، الخلل الجذري، ما أُصلح، والقرارات المفتوحة |
| `COVERAGE-ACTION-2026-11-26.csv` | جدول إجراء لـ**2,608** مسارًا عربيًا مفقود (1,047 → 301 إلى hub · 1,561 → 410) |
| `PROJECT-ASSESSMENT-AR-2026-11-20.md` | التقييم التنفيذي السابق |
| `PROJECT-STATUS-REPORT-AR-2026-11-19.md` | تقرير الحالة السابق |
| `FORELEPHANT-STRATEGY-REPORT/` | ميثاق المشروع، دراسة SEO، `REDIRECT-MAP.csv`، `ARABIC-RESTORE-TABLE.csv` |

### الخلاصة الاستراتيجية
الموقع كان WordPress عربيًا بآلاف المقالات. أرشيف Wayback يحمل **2,625** مسارًا عربيًا؛ ما نُشر منه **17**. Google لم يعاقب الموقع على 198 صفحة غير مفهرسة، بل على **موقع استُبدل محتواه**. الإصلاح الحقيقي هو إعادة بناء المحتوى على مساراته القديمة — لا تحويلات إلى الرئيسية.

## البنية

```
site/                     ← تطبيق Astro 5
├── src/content/posts/    ← المقالات (frontmatter + HTML headings)
├── src/lib/urls.ts       ← المصدر الوحيد لـpostHref()
├── src/pages/[...path].astro  ← المسار الشامل: كل مقال على مساره القديم
├── functions/_middleware.js   ← توحيد النطاق، حذف معاملات، 410، خريطة المسارات المجردة
├── scripts/              ← البناء، مولّد التحويلات، بوابات الجودة
└── public/_redirects     ← 200-proxy لكل ملف .html + 301
```

المسارات مُلزمة حرفيًا: مقال Blogger = `/YYYY/MM/slug.html`، مقال عربي مستعاد = `/مسار-عربي` بلا امتداد.

## البناء والتحقق

```bash
cd site
npx astro build                      # → dist/
node scripts/fix_arabic_filenames.mjs  # إلزامي: Astro يُرمّز أسماء الملفات العربية
python scripts/build_redirects_final.py
node scripts/qa.mjs                    # يجب أن يكون 0 errors
node scripts/check-content.mjs         # يجب أن يكون 0 مشاكل
node scripts/check-copyright.mjs --dist
node scripts/docs-check.mjs            # يجب أن يكون DOCS IN SYNC
```

## النشر

```bash
cd site
export XDG_CONFIG_HOME="C:/Users/Administrator/AppData/Roaming/xdg.config"
npx wrangler pages deploy dist --project-name=forelephant-com --branch=main --commit-dirty=true
```

**النشر يحتاج موافقة صريحة من المالك.** بعد النشر: purge لـzone cache قبل الحكم على النتيجة.

## ما لا تجده في هذا المستودع

| المستبعد | السبب |
|---|---|
| `WordPress.2026-11-17.xml` (402 ميجا) | أرشيف `article.alshammil.com` — **لا يحتوي أي مسار من مسارات forelephant** |
| `site/node_modules/` · `site/dist/` | يُعاد توليدهما |
| `_backup-*/` | هذا المستودع هو سجل الإصدارات الآن |
| `wrangler.toml` · `.wrangler/` | بيانات اعتماد |

## محظورات لا تُناقش

1. لا تغيير لمسار أي مقال بعد النشر.
2. **لا 301 إلى الصفحة الرئيسية.**
3. لا حذف رابط قبل تجهيز بديله.
4. لا نشر إنتاجي ولا تغيير DNS بدون موافقة المالك.
5. المحتوى يُراجَع صفحاتُه بحسب بوابة الحقوق — لا اقتباس شعراء محميين، ولا ادعاء إذن غير موجود.
