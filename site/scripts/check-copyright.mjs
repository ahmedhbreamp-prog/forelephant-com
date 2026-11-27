/**
 * Copyright gate — the one check that must never regress.
 *
 * Why it exists: a migrated page carried verbatim verses of a poet who died in
 * 1998 (protected for ~70 years). A single DMCA notice is enough to kill ads on
 * the domain, so the rule is enforced at build time, not remembered by a human.
 *
 * Rules
 *  1. Names of protected/modern poets must not appear anywhere in content.
 *  2. Phrases that present copied text as "widely circulated" are banned.
 *  3. A claim of written permission ("بإذن كتابي") is only allowed when a
 *     permission document exists in forelephant-audit/.
 *  4. Every poem line on the site must be unattributed editorial work, so
 *     "قال الشاعر / للشاعر / ديوان" are flagged.
 *
 * Usage: node scripts/check-copyright.mjs [--dist]
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Poets whose work is still (or recently was) under copyright in major markets.
// 1953+70 => public domain from 2024, but a name on the page is a review risk,
// so it stays banned until a written source is on file.
export const PROTECTED_NAMES = [
  'نزار قباني', 'إبراهيم ناجي', 'أحمد شوقي', 'محمود درويش', 'إليا أبو ماضي',
  'جبران خليل جبران', 'بدر شاكر السياب', 'أمل دنقل', 'صلاح جاهين', 'فاروق جويدة',
  'محمد الماغوط', 'عبد الوهاب البياتي', 'بلند الحيدري', 'نازك الملائكة',
];

// Phrasing that turns a page into an admission of copying.
export const BANNED_PHRASES = [
  'مما يُتناقل', 'مما يتناقل', 'من شعر ', 'قال الشاعر', 'للشاعر ',
  'منسوبة إلى أصحابها', 'الاقتباس المحدود', 'مقتبس من ديوان', 'من ديوان ',
];

const PERMISSION_GLOB_DIR = join('..', 'forelephant-audit');

function permissionOnFile() {
  try {
    return readdirSync(PERMISSION_GLOB_DIR).some(
      (f) => /^copyright-permission.*\.(pdf|eml|msg|txt)$/i.test(f)
    );
  } catch {
    return false;
  }
}

function collect(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) collect(p, out);
    else if (/\.(md|html)$/.test(e)) out.push(p);
  }
  return out;
}

export function scan(dirs) {
  const findings = [];
  const hasPermission = permissionOnFile();
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    for (const file of collect(dir)) {
      const raw = readFileSync(file, 'utf8');
      const rel = relative('.', file);
      for (const name of PROTECTED_NAMES) {
        if (raw.includes(name)) findings.push({ file: rel, rule: 'شاعر محمي', hit: name });
      }
      for (const phrase of BANNED_PHRASES) {
        if (raw.includes(phrase)) findings.push({ file: rel, rule: 'صياغة نقل', hit: phrase.trim() });
      }
      if (/بإذن كتابي|بإذن من صاحب الحق/.test(raw) && !hasPermission) {
        findings.push({ file: rel, rule: 'ادعاء إذن بلا مستند', hit: 'بإذن كتابي' });
      }
    }
  }
  return findings;
}

const invokedDirectly = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('check-copyright.mjs');
if (invokedDirectly) {
  const dirs = ['src/content'];
  if (process.argv.includes('--dist')) dirs.push('dist');
  const findings = scan(dirs);
  if (findings.length) {
    console.log('❌ copyright gate failed:\n');
    for (const f of findings) console.log(`  ${f.file} · ${f.rule} · «${f.hit}»`);
    console.log(`\n${findings.length} finding(s). No deploy.`);
    process.exit(1);
  }
  console.log(`✅ copyright gate clean — ${dirs.join(' + ')} (permission file: ${permissionOnFile() ? 'present' : 'none'})`);
}
