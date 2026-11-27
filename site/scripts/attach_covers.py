# -*- coding: utf-8 -*-
"""Attach a generated cover to every article that has none (idempotent)."""
import os, re

POSTS = 'src/content/posts'
covers_dir = 'public/images/covers'
have = {f.replace('.webp', '') for f in os.listdir(covers_dir) if f.endswith('.webp') and '-630' not in f}

added, missing = 0, []
for fn in sorted(os.listdir(POSTS)):
    if not fn.endswith('.md'):
        continue
    slug = fn[:-3]
    path = os.path.join(POSTS, fn)
    raw = open(path, encoding='utf-8', newline='').read()
    if 'cover:' in raw:
        continue
    if slug not in have:
        missing.append(slug)
        continue
    fm, body = raw.split('---', 2)[1], raw.split('---', 2)[2]
    title = (re.search(r'^title:\s*"([^"]+)"', fm, re.M) or [None, slug])[1]
    alt = re.sub(r'\s+—\s+.*$', '', title).strip()
    fm2 = fm.rstrip('\n') + f'\ncover: "/images/covers/{slug}.webp"\ncoverAlt: "{alt}"\n'
    open(path, 'w', encoding='utf-8', newline='').write('---' + fm2 + '---' + body)
    added += 1

print('covers attached:', added)
if missing:
    print('missing cover files for:', ', '.join(missing))
