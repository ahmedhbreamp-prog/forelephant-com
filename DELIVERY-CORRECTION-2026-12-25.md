# تقرير تسليم — مهمة تصحيح صفحة السرسجية
## 2026-12-25 · فرع `preview/sarsageya-ndb-2026-12-23` · **لا نشر · لا دمج · لا فهرسة**

---

## 1. commit hash الجديد

| | |
|---|---|
| الفرع | `preview/sarsageya-ndb-2026-12-23` |
| **commit** | **`88e4210559790219bbb643d10bd37101807a953e`** |
| commit السابق | `92046ee` (تقرير NDB + ملف GSC) |
| `main` | **`bcdeba1…` — دون تغيير** ✅ |

---

## 2. `git status` والفرع

```
preview/sarsageya-ndb-2026-12-23
git status: (نظيف — لا تغييرات معلّقة)
```

**فحص السلامة (أولًا):**
- HEAD عند البدء = `92046ee` · **الشجرة نظيفة**
- لا تغييرات غير معروفة
- **لم أستخدم `reset`/`clean`/حذف** أي تغيير قائم

---

## 3. الملفات المتغيّرة + diff

```
 site/public/images/covers/sarsageya-posts-2024-1000.webp  | Bin 11598 -> 13146
 site/public/images/covers/sarsageya-posts-2024-630.webp   | Bin 7406  -> 8450
 site/public/images/covers/sarsageya-posts-2024-665.webp   | Bin 7816  -> 9028
 site/public/images/covers/sarsageya-posts-2024.webp       | Bin 14724 -> 17838
 site/src/content.config.ts                                |  12 +++++
 site/src/content/posts/sarsageya-posts-2024.md            |  10 ++++-
 site/src/layouts/Base.astro                               |  17 +++++-
 site/src/pages/[...path].astro                            |  29 ++++---
 8 files changed, 56 insertions(+), 12 deletions(-)
```

### 3.1 `sarsageya-posts-2024.md`

```diff
 title: "بوستات سرسجيه مكتوبة للنسخ 2026 — كلام سرسجي جامد"
+seoTitle: "بوستات سرسجيه مكتوبة للنسخ: كلام جامد وتلقيح | الفيل"
+h1: "بوستات سرسجيه مكتوبة للنسخ"
+seoTitle → <title> و og/twitter و Article.headline و BreadcrumbList name
 published: 2025-08-24
-updated: 2026-12-25
+updated: 2026-12-22
+dateModified: 2026-12-25
+lastReviewed: 2026-12-22
+utcDates: true
+dropSchemaKeywords: true
-coverAlt: "بوستات سرسجيه مكتوبة للنسخ 2026"
+coverAlt: "بوستات سرسجيه مكتوبة للنسخ"
```

### 3.2 `content.config.ts` (حقول اختيارية جديدة)

```
seoTitle, h1, lastReviewed, dateModified, utcDates, dropSchemaKeywords
```

### 3.3 `Base.astro` — استثناء زر النسخ لهذه الصفحة فقط

```js
const QUOTE_ARTICLES = ['/2025/08/sarsageya-posts-2024.html'];
const QUOTE_ONLY_SECTIONS = ['/2025/08/sarsageya-posts-2024.html'];
const inQuoteSection = (li) => { /* sec-1..sec-11 فقط */ };
```

### 3.4 `[...path].astro` — فصل SEO Title عن H1

```js
const pageTitle = seoTitle ?? `${post.data.title} — الفيل`;
const h1Text = post.data.h1 ?? post.data.title;
const headline = seoTitle ?? post.data.title;
```
- `<Base title={pageTitle}>` ← يمنع إضافة «— الفيل» مرّة أخرى
- `<h1>{h1Text}</h1>`
- `dateModified: (post.data.dateModified ?? post.data.updated)`
- `lastReviewed: (post.data.lastReviewed ?? post.data.updated)`
- `keywords` تُحجب من JSON-LD عند `dropSchemaKeywords`
- `BreadcrumbList` position 3 = `headline`

---

## 4. مقتطفات HTML الفعلية (من بناء المعاينة)

```html
<title>بوستات سرسجيه مكتوبة للنسخ: كلام جامد وتلقيح | الفيل</title>
<meta property="og:title" content="بوستات سرسجيه مكتوبة للنسخ: كلام جامد وتلقيح | الفيل">
<meta name="twitter:title" content="بوستات سرسجيه مكتوبة للنسخ: كلام جامد وتلقيح | الفيل">
<meta property="og:image:alt" content="بوستات سرسجيه مكتوبة للنسخ">
<h1>بوستات سرسجيه مكتوبة للنسخ</h1>
آخر تحديث: 25 ديسمبر 2026
```

**JSON-LD:**
```json
{ "@type": "Article",
  "headline": "بوستات سرسجيه مكتوبة للنسخ: كلام جامد وتلقيح | الفيل",
  "datePublished": "2025-08-24T00:00:00.000Z",
  "dateModified": "2026-12-25T00:00:00.000Z",
  "mainEntityOfPage": { "lastReviewed": "2026-12-22" } }

{ "@type": "BreadcrumbList",
  "itemListElement": [ "الرئيسية", "بوستات",
    "بوستات سرسجيه مكتوبة للنسخ: كلام جامد وتلقيح | الفيل" ] }
```
**لا `keywords` في JSON-LD · لا `FAQPage`.**

---

## 5. صورة الغلاف الفعلية

**`_work/cover-sarsageya-2026-12-25.webp`** (1200×630 · 17.8 KB) + الأحجام `-630` / `-665` / `-1000`.

المحتوى: **«الفيل · بوستات»** + «بوستات سرسجيه مكتوبة للنسخ: كلام جامد وتلقيح» + `forelephant.com · موقع عبارات`
**لا ForElephant · لا 2026** ✅ · نفس الهوية البصرية (تدرّج أخضر + الشريط الذهبي).

**تحقّق بالمتصفح:** الصورة الأصلية وجميع الأحجام المتجاوبة مفحوصة بصريًا.

**سبب تغيير الصورة:** كانت تُظهر `ForElephant` و`2026` — وهو ما مُنع في الأمرين.

---

## 6. نتائج البناء و QA

| | |
|---|---|
| build | **105 صفحة** · Complete |
| qa.mjs | **errors 0 · warnings 0** |
| check-content | **87/87** |
| check-copyright | **clean** |
| المعاينة | 200 · `x-robots-tag: noindex, nofollow` · meta noindex · canonical → الإنتاج |
| 301 (قصير) | **قفزة واحدة → 200** |
| الإنتاج | **لم يُمسّ** · المحتوى القديم حيّ |
| `main` | **`bcdeba1` — دون تغيير** |

---

## 7. اختبار زر النسخ — مُختبر فعلًا

| الجهاز | النتيجة |
|---|---|
| **كمبيوتر** (منفذ 1200px) | ✅ 111 زرًا · النقر → «تم نسخ العبارة» · الحافظة: `ساكت مش عشان مفيش رد، ساكت عشان الرد غالي.` — **بلا رقم** |
| **جوال** (390×844) | ✅ النقر → «تم نسخ العبارة» · الحافظة: `الأصيل يفضل أصيل حتى لو الدنيا اتغيرت حواليه.` |

| التحقق | النتيجة |
|---|---|
| أزرار في `sec-1..sec-11` | **111** ✅ |
| أزرار في `sec-12` (المعاني) | **0** ✅ |
| أزرار في `sec-13` (كيف تختار) | **0** ✅ |
| أزرار في `sec-14` (الأسئلة) | **0** ✅ |

---

## 8. إثبات بقاء `main` دون تغيير

```
origin/main = bcdeba13c8119e8765be2e089492f108c87d6984
origin/preview/sarsageya-ndb-2026-12-23 = 88e4210
```
- لم يُدفع أي شيء إلى `main`
- `git diff origin/main..origin/preview/...` = ملفات هذا التقرير فقط
- الفرع الحالي: `preview/sarsageya-ndb-2026-12-23`

---

## 9. ⚠️ أثر على 6 صفحات أخرى (يحتاج نظرك)

بالمقارنة مع بناء `main` (في worktree مؤقت): **6 صفحات** تغيّرت **ترتيب بطاقات الروابط فقط** — **نفس الروابط بالضبط، لا تغيير محتوى**:

`names.html` · `دلع-اسم-سديم.html` · `دلع-اسم-سعاد-وصفات-حامل-الاسم.html` · `دلع-اسم-غاليه.html` · `دلع-اسم-نوف.html` · `author/sara-amara.html`

**السبب:** `scoreRelated` — ترتيب «اقرأ أيضًا» يترتّب على `updated` والكلمات المفتاحية، وأي تعديل على هذه الصفحة (صورة/تواريخ/عنوان) يُغيّر وفرة الأطراف المتساوية.
**حقيقة مثبتة:** مجموعات الروابط متطابقة (multiset متساوٍ) — لا رابط حُذف أو أُضيف.

### ما جرّبته لتقليل الأثر

| المحاولة | النتيجة |
|---|---|
| إفراغ `keywords` | زاد التغيّر إلى 30 صفحة → **أُعيدت** (الكلمات باقية للفرز، تُحجب من JSON-LD فقط) |
| تغيير `title` | أزعج الترتيب كثيرًا → **أُعيد العنوان الأصلي** |
| رفع `updated` | يحرّك القوائم → **`updated` بقي 2026-12-22**، و`dateModified` صار الحقل الجديد |
| UTC للتاريخ | عامّ → **حصيرة عليه** بحقل `utcDates` |

**ملاحظة:** بما أن الترتيب في `main` حتمي (أعدت بناؤه مرتين بنفس البصمة)، فالتغيير ناتج عن تعديلاتي.

---

## 10. طريقة التراجع

```bash
# على الفرع فقط
git checkout preview/sarsageya-ndb-2026-12-23
git reset --hard 92046ee    # إرجاع ما قبل هذا الالتزام (يُفقد 88e4210 فقط)

# أو إرجاع الالتزام وحده
git revert 88e4210
```
**تحذير:** `reset --hard` يُلغي الالتزام. إن أردت الحفاظ على التاريخ → `git revert`.

---

## 11. الحالة

- **لم أنشر** · **لم أدمج** · **لم أطلب فهرسة**
- **توقّفت** — بانتظار موافقتك الصريحة (ولن تُستعمل أي كلمة نشر قبلها)
