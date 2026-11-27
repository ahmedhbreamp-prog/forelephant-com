// Verifies DOCS/01-CURRENT-STATE.md still matches the disk. Run before and after any task.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('..');
const docsFile = path.join(root, 'DOCS', '01-CURRENT-STATE.md');
const postsDir = 'src/content/posts';
const distDir = 'dist';

const posts = fs.readdirSync(postsDir).filter((f) => f.endsWith('.md')).length;
let pages = 0;
const walk = (d) => {
  for (const n of fs.readdirSync(d)) {
    const p = path.join(d, n);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (n.endsWith('.html')) pages++;
  }
};
walk(distDir);

const doc = fs.readFileSync(docsFile, 'utf8');
const num = (label) => {
  const m = doc.match(new RegExp(`${label}[^\\n|]*\\|\\s*\\**\\s*(\\d+)`));
  return m ? Number(m[1]) : null;
};
const docPosts = num('عدد المقالات');
const docPages = num('صفحات HTML مبنية');

const rows = fs.readFileSync(path.join(root, 'FORELEPHANT-STRATEGY-REPORT', 'ARABIC-RESTORE-TABLE.csv'), 'utf8')
  .split(/\r?\n/).slice(1).filter(Boolean);
const live = rows.filter((r) => r.includes(',200,')).length;

const problems = [];
if (docPosts !== posts) problems.push(`عدد المقالات في DOCS=${docPosts} والقرص=${posts}`);
if (docPages !== pages) problems.push(`عدد الصفحات في DOCS=${docPages} والقرص=${pages}`);
const claimed = doc.match(/(\d+)\s*من\s*57/);
if (claimed && Number(claimed[1]) !== live) {
  problems.push(`جدول الاستعادة: DOCS/02 يقول ${claimed[1]}/57 وCSV يقول ${live}/57`);
}

console.log(`articles=${posts} pages=${pages} restore=${live}/57  (docs: ${docPosts}/${docPages})`);
if (problems.length) {
  console.log('DOCS OUT OF SYNC:');
  for (const p of problems) console.log('  •', p);
  process.exitCode = 1;
} else {
  console.log('DOCS IN SYNC ✔');
}
