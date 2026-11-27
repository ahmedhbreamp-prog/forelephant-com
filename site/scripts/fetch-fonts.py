# -*- coding: utf-8 -*-
"""Self-host Readex Pro (Arabic + Latin subsets) so Cloudflare serves the font
from the same origin: no third-party DNS/TLS, no render-blocking cross-origin
request, and full control over caching headers.

Writes public/fonts/*.woff2 and prints the measured weight of each file.
"""
import os, re, urllib.request

ROOT = r'C:\Users\Administrator\Desktop\Hermes-Shared\forelephant.com\site'
OUT = os.path.join(ROOT, 'public', 'fonts')
os.makedirs(OUT, exist_ok=True)

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'}
CSS_URL = "https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;500;700&display=swap"

css = urllib.request.urlopen(urllib.request.Request(CSS_URL, headers=UA), timeout=40).read().decode()

blocks = css.split('@font-face')
saved = []
for b in blocks:
    if 'U+0600-06FF' in b:
        subset = 'arabic'
    elif 'U+0000-00FF' in b:
        subset = 'latin'
    else:
        continue
    w = re.search(r'font-weight:\s*(\d+)', b)
    u = re.search(r'url\((https://[^)]+\.woff2)\)', b)
    if not (w and u):
        continue
    name = f'readex-pro-{subset}-{w.group(1)}.woff2'
    path = os.path.join(OUT, name)
    data = urllib.request.urlopen(urllib.request.Request(u.group(1), headers=UA), timeout=60).read()
    open(path, 'wb').write(data)
    saved.append((name, len(data)))

total = sum(s for _, s in saved)
for n, s in saved:
    print(f'  {n:34} {s/1024:6.1f} KB')
print(f'total: {total/1024:.1f} KB in {len(saved)} files')
