# 03 — دليل البناء والنشر

> يُقرأ قبل أي بناء أو نشر. كل أمر موثّق هنا مُجرَّب فعليًا على هذا الجهاز.

## المتطلبات على هذا الجهاز

```bash
export XDG_CONFIG_HOME="C:/Users/Administrator/AppData/Roaming/xdg.config"
```

بدون هذا المتغيّر يقول wrangler «not authenticated» رغم وجود التوكن في
`%APPDATA%/xdg.config/.wrangler/config/default.toml`.

## دورة النشر الكاملة

```bash
cd site

# 1) بناء
npx astro build                       # → dist/

# 2) أسماء عربية (إلزامي بعد كل بناء)
node scripts/fix_arabic_filenames.mjs

# 3) البوابات
node scripts/check-content.mjs        # يجب: 0 مشاكل
node scripts/qa.mjs                   # يجب: 0 errors / 0 warnings

# 4) نشر
export XDG_CONFIG_HOME="C:/Users/Administrator/AppData/Roaming/xdg.config"
npx wrangler pages deploy dist --project-name forelephant-com --branch main --commit-dirty=true

# 5) إثبات حي
node scripts/verify-live.mjs
```

## بعد النشر: الكاش

Cloudflare يخزّن HTML على الحافة ويستمر في خدمة النسخة القديمة حتى بعد النشر (رأيت `Age` يتجاوز ساعة). الحل:

- **لوحة Cloudflare** → `forelephant.com` → Caching → Configuration → **Purge Everything**، أو
- افحص بنسخة متجاوزة للكاش: `?v=2` — هذا يثبت أن البناء وصل، والقديم مسألة كاش.

توكن wrangler **لا يملك** `Zone.DNS` ولا `Cache Purge` — لا تحاول، استخدم اللوحة.

## مزالق Pages المسجّلة

| المزلق | التفصيل |
|---|---|
| Pages يحذف `.html` ويعيد 308 | الحل: قاعدة `200`-proxy لكل ملف: `/<path>.html  /<path>  200` (67 قاعدة مولّدة بـ`build_redirects_final.py`) |
| middleware يعمل قبل `_redirects` | أي مسار يمنعه middleware لا تصله قاعدة `_redirects` |
| `_redirects` لا يطابق مصدرًا منتهيًا بشرطة مائلة | عالجه في middleware |
| ملفات Astro العربية تُخرج `%D8…` | `fix_arabic_filenames.mjs` بعد كل بناء |
| sitemap يضيف `.html` للمسارات المُرمَّزة | تخطَّ أي URL يحتوي `%` في `serialize` |
| توكن OAuth قصير العمر | جدّده: `npx wrangler whoami`، أو `wrangler login --device` ووافق من المتصفح |
| `Authentication error [code: 10000]` | غالبًا الحساب الخطأ في `CLOUDFLARE_ACCOUNT_ID`؛ مرّر `CLOUDFLARE_ACCOUNT_ID=<id>` صراحة |

## سكربتات لا يُستغنى عنها

| السكربت | الوظيفة |
|---|---|
| `scripts/build_redirects_final.py` | يولّد `public/_redirects`: 67 proxy + ~100 تحويل 301 |
| `scripts/fix_arabic_filenames.mjs` | يفك ترميز أسماء ملفات المسارات العربية في `dist` |
| `scripts/check-content.mjs` | بوابة المحتوى (كلمات، H2، روابط، لهجة، صيغ AI) |
| `scripts/qa.mjs` | canonical · H1 · JSON-LD · sitemap · تحويلات · روابط مكسورة |
| `scripts/verify-live.mjs` | كل صفحة وكل قاعدة تحويل على الموقع الحيّ |
| `scripts/check-links-html.py` | تدقيق الروابط الداخلية على `dist` |
| `scripts/optimize-covers.mjs` | يولّد 630/665/1000 من كل غلاف |
| `scripts/build_restore_table.py` | جدول الـ57 رابطًا |

## التراجع

قبل كل تغيير كبير: `tar -czf ../forelephant-BACKUP-<ts>.tar.gz site/src site/public site/scripts`.
نسخ `_redirects` و`_middleware.js` تحمل طابعًا زمنيًا في جذر المشروع (`_backup-*`).
