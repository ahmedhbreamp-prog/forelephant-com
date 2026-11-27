# -*- coding: utf-8 -*-
"""Replace bodies with the MSA-normalised versions (structure preserved)."""
import os, re

POSTS = 'src/content/posts'
SRC = '_work/wave_msa'

done, missing = [], []
if not os.path.isdir(SRC):
    print('no _work/wave_msa yet')
    raise SystemExit(0)

for fn in sorted(os.listdir(SRC)):
    if not fn.endswith('.html'):
        continue
    slug = fn[:-5]
    path = os.path.join(POSTS, slug + '.md')
    if not os.path.exists(path):
        missing.append(slug)
        continue
    new_body = open(os.path.join(SRC, fn), encoding='utf-8').read().strip()
    if len(re.sub(r'<[^>]+>', ' ', new_body).split()) < 400:
        missing.append(slug + ' (thin)')
        continue
    new_body = re.sub(r'<h([23])\s+id="[^"]*"', r'<h\1', new_body)
    raw = open(path, encoding='utf-8', newline='').read()
    fm = raw.split('---', 2)[1]
    fm2 = re.sub(r'^updated:.*$', 'updated: 2026-11-19', fm, count=1, flags=re.M)
    open(path, 'w', encoding='utf-8', newline='').write('---' + fm2 + '---\n' + new_body + '\n')
    done.append(slug)

print('replaced', len(done), 'bodies')
for d in done:
    print('  ', d)
if missing:
    print('skipped:', ', '.join(missing))
