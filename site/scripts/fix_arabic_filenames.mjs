// Astro percent-encodes non-ASCII route params on disk (dist/%D8%AF...html).
// Cloudflare Pages resolves the decoded URL, so the file must carry the Arabic name.
import { readdirSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) { walk(full); continue; }
    if (!name.includes('%')) continue;
    let decoded;
    try { decoded = decodeURIComponent(name); } catch { continue; }
    if (decoded === name) continue;
    renameSync(full, join(dir, decoded));
  }
}

walk('dist');
const left = readdirSync('dist').filter((f) => f.includes('%'));
console.log(`arabic filenames decoded; encoded left at root: ${left.length}`);
