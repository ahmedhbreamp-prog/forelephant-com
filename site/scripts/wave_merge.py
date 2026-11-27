# -*- coding: utf-8 -*-
"""Merge wave bodies into the page skeletons and promote them from draft.

Rules:
  - a page is promoted only if a non-empty body file exists for it
  - frontmatter keeps title/description/section/keywords; body is replaced
  - the TOC is rebuilt later by optimize_posts.py (it owns ids)
"""
import os, re, json

ROOT = r'C:\Users\Administrator\Desktop\Hermes-Shared\forelephant.com\site'
POSTS = os.path.join(ROOT, 'src', 'content', 'posts')
WAVE = os.path.join(ROOT, '_work', 'wave')

merged, waiting = [], []
for fn in sorted(os.listdir(POSTS)):
    if not fn.endswith('.md'):
        continue
    path = os.path.join(POSTS, fn)
    raw = open(path, encoding='utf-8', newline='').read()
    parts = raw.split('---', 2)
    if len(parts) < 3:
        continue
    fm, body = parts[1], parts[2]
    if 'draft: true' not in fm:
        continue
    slug = fn[:-3]
    src = os.path.join(WAVE, slug + '.html')
    if not os.path.exists(src):
        waiting.append(slug)
        continue
    new_body = open(src, encoding='utf-8').read().strip()
    words = len(re.sub(r'<[^>]+>', ' ', new_body).split())
    if words < 400:
        waiting.append(slug + f' (body {words}w — too thin)')
        continue
    new_body = re.sub(r'<h([23])\s+id="[^"]*"', r'<h\1', new_body)
    fm2 = fm.replace('draft: true', 'draft: false')
    fm2 = re.sub(r'^updated:.*$', 'updated: 2026-11-19', fm2, count=1, flags=re.M)
    open(path, 'w', encoding='utf-8', newline='').write('---' + fm2 + '---\n' + new_body + '\n')
    merged.append((slug, words))

print(f'promoted {len(merged)} pages')
for s, w in merged:
    print(f'  {s:34} {w:>5}w')
if waiting:
    print(f'still waiting ({len(waiting)}):')
    for s in waiting:
        print('  ', s)
