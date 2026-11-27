# -*- coding: utf-8 -*-
"""Internal-link audit for the .html URL space (runs on dist, no network)."""
import glob, os, re
from collections import Counter
from html import unescape

DIST = 'dist'
pages = set()
for f in glob.glob(f'{DIST}/**/*.html', recursive=True):
    rel = os.path.relpath(f, DIST).replace(os.sep, '/')
    pages.add('/' if rel=='index.html' else '/' + rel)

dead, inbound = Counter(), Counter()
checked = 0
for f in glob.glob(f'{DIST}/**/*.html', recursive=True):
    rel = '/' + os.path.relpath(f, DIST).replace(os.sep, '/')
    html = open(f, encoding='utf-8').read()
    for href in re.findall(r'href="(/[^"#?]*)"', html):
        if href.startswith(('/_astro', '/fonts', '/images', '/brand')):
            continue
        if href.endswith(('.css', '.js', '.png', '.webp', '.jpg', '.ico', '.xml', '.txt', '.json', '.svg', '.woff2')):
            continue
        checked += 1
        target = href if href in pages else href.rstrip('/') + '.html'
        if target in pages:
            if target != rel:
                inbound[target] += 1
        else:
            dead[href] += 1

print('pages:', len(pages))
print('internal links checked:', checked)
print('DEAD:', len(dead))
for h, n in dead.most_common(12):
    print('  ', n, h)
articles = sorted(p for p in pages if re.search(r'^/\d{4}/\d{2}/', p))
weak = [(p, inbound.get(p, 0)) for p in articles]
weak.sort(key=lambda x: x[1])
print('articles:', len(articles), '| zero inbound:', sum(1 for _, n in weak if n == 0))
print('weakest:', weak[:5])
