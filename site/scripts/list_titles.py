# -*- coding: utf-8 -*-
"""List every built page's full title (and H1 + description lengths) from dist."""
import csv
import os
import re
from html import unescape

DIST = 'dist'
rows = []

for dirpath, _, files in os.walk(DIST):
    for f in files:
        if not f.endswith('.html'):
            continue
        path = os.path.join(dirpath, f)
        rel = os.path.relpath(path, DIST).replace(os.sep, '/')
        if rel.endswith('index.html'):
            url = '/' + rel[:-len('index.html')]
            url = url.rstrip('/') or '/'
            if url != '/':
                url += '/'
        else:
            url = '/' + rel
        html = open(path, encoding='utf-8').read()
        title = unescape((re.search(r'<title[^>]*>([^<]*)', html) or ['', ''])[1]).strip()
        h1 = unescape(re.sub(r'<[^>]+>', '', (re.search(r'<h1[^>]*>([\s\S]*?)</h1>', html) or ['', ''])[1])).strip()
        desc = unescape((re.search(r'name="description" content="([^"]*)', html) or ['', ''])[1])
        rows.append((url, title.replace(' — الفيل', '').strip(), h1, desc))

ORDER = {'/': 0, '/posts/': 1, '/quotes/': 2, '/jokes/': 3, '/names/': 4, '/occasions/': 5,
         '/replies/': 6, '/poetry/': 7, '/messages/': 8, '/duas/': 9}


def key(r):
    u = r[0]
    sec = '/' + u.strip('/').split('/')[0] + '/' if u != '/' else '/'
    return (ORDER.get(sec, 20), u.count('/'), u)


rows.sort(key=key)

out = os.path.join('..', 'FORELEPHANT-STRATEGY-REPORT', 'PAGE-TITLES.csv')
with open(out, 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(['URL', 'العنوان', 'طول العنوان', 'H1', 'طول الوصف'])
    for url, t, h1, d in rows:
        w.writerow([url, t, len(t) + 8, h1, len(d)])

print('pages:', len(rows))
for url, t, h1, d in rows:
    print(f'{url:54} {t}')
print('\ncsv →', out)
