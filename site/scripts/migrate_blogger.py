# -*- coding: utf-8 -*-
"""Migrate the 21 Blogger posts into Astro content files.

Source is read-only (Blogger feed snapshot in _work/feed_all.json).
Images are kept only when the URL actually returns 200 — the live Blogger pages
still hotlink several dead WordPress uploads, which we drop and log.
"""
import json, re, os, html, subprocess

W = r'C:\Users\Administrator\Desktop\Hermes-Shared\forelephant.com\_work'
OUT = r'C:\Users\Administrator\Desktop\Hermes-Shared\forelephant.com\site\src\content\posts'
os.makedirs(OUT, exist_ok=True)

SEC = {'دلع الاسماء': 'names', 'بوستات': 'posts', 'نكت': 'jokes', 'تهنئة': 'occasions', 'عبارات': 'quotes'}

BOILER = [
    r'السلام عليكم[^.؟]*[.؟]?',
    r'أحبتي متابعينا[^.؟]*[.؟]?',
    r'أحبتي[^.؟]*[.؟]?',
    r'لذا[^.؟]{0,40}[.؟]',
    r'بمنتديات صقور الإبداع[^.؟]*[.؟]?',
    r'اليوم سوف نقدم لكم[^.؟]*[.؟]?',
    r'موضوع جديد وهو[^.؟]*[.؟]?',
]

IMG_DROPPED = []


def strip_tags(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    return re.sub(r'\s+', ' ', s).strip()


def check_url(u):
    try:
        r = subprocess.run(
            ['curl', '-sS', '-o', os.devnull, '-m', '25', '-A', 'Mozilla/5.0', '-w', '%{http_code}', u],
            capture_output=True, text=True, timeout=40)
        return r.stdout.strip() == '200'
    except Exception:
        return False


def sanitize(c, slug, allowed):
    c = re.sub(r'<!DOCTYPE[^>]*>', '', c, flags=re.I)
    c = re.sub(r'<head\b.*?</head>', '', c, flags=re.I | re.S)
    c = re.sub(r'<script\b.*?</script>', '', c, flags=re.I | re.S)
    c = re.sub(r'<style\b.*?</style>', '', c, flags=re.I | re.S)
    c = re.sub(r'<title\b.*?</title>', '', c, flags=re.I | re.S)
    c = re.sub(r'<meta\b[^>]*>', '', c, flags=re.I)
    c = re.sub(r'<header\b.*?</header>', '', c, flags=re.I | re.S)
    c = re.sub(r'<ins\b[^>]*adsbygoogle[^>]*>.*?</ins>', '', c, flags=re.I | re.S)
    c = re.sub(r'<section\b[^>]*>', '<div>', c, flags=re.I)
    c = re.sub(r'</section>', '</div>', c, flags=re.I)
    c = re.sub(r'\s(?:data-start|data-end|style|class|id|ez-toc-data-id)="[^"]*"', '', c, flags=re.I)

    def fix_a(m):
        tag = m.group(0)
        if 'href="http' in tag:
            tag = re.sub(r'\s(?:target|rel)="[^"]*"', '', tag)
            tag = tag[:-1] + ' rel="nofollow noopener" target="_blank">'
        return tag
    c = re.sub(r'<a\b[^>]*>', fix_a, c, flags=re.I)

    def fix_img(m):
        tag = m.group(0)
        src = re.search(r'src="([^"]*)"', tag, flags=re.I)
        url = src.group(1) if src else ''
        if url not in allowed:
            IMG_DROPPED.append([slug, url])
            return ''
        tag = re.sub(r'\s(?:srcset|sizes|decoding|loading|width|height)="[^"]*"', '', tag, flags=re.I)
        return re.sub(r'\s*/?>$', ' loading="lazy" decoding="async">', tag)
    c = re.sub(r'<img\b[^>]*>', fix_img, c, flags=re.I)

    # escaped markup left over from copy-paste (<p>, </div>, ...) — strip, keep the text
    c = re.sub(r'&lt;/?[a-zA-Z][a-zA-Z0-9]{0,12}(?:\s[^&]{0,200})?&gt;', '', c)
    c = re.sub(r'&lt;!--.*?--&gt;', '', c, flags=re.S)
    # indentation would turn lines into markdown code blocks
    c = re.sub(r'(?m)^[ \t]+', '', c)
    c = re.sub(r'\n{3,}', '\n\n', c)
    return c.strip()


def add_heading_ids(c):
    toc, idx = [], [0]

    def sub(m):
        idx[0] += 1
        hid = 'sec-%d' % idx[0]
        toc.append({'id': hid, 'text': strip_tags(m.group(1))})
        return '<h2 id="%s">%s</h2>' % (hid, m.group(1))

    return re.sub(r'<h2\b[^>]*>(.*?)</h2>', sub, c, flags=re.I | re.S), toc


def make_desc(c, title):
    text = ''
    for p in re.findall(r'<p\b[^>]*>(.*?)</p>', c, flags=re.I | re.S):
        t = strip_tags(p)
        for b in BOILER:
            t = re.sub(b, ' ', t)
        t = re.sub(r'\s+', ' ', t).strip()
        if len(t) > 80:
            text = t
            break
    if not text:
        text = strip_tags(c)
        for b in BOILER:
            text = re.sub(b, ' ', text)
    text = text.replace(title, '').strip(' -–—،,.:')
    text = re.sub(r'\s+', ' ', text)
    if len(text) > 155:
        text = text[:155]
        text = text[:text.rfind(' ')] + '…'
    return text


def yq(s):
    return json.dumps(s, ensure_ascii=False)


d = json.load(open(os.path.join(W, 'feed_all.json'), encoding='utf-8'))

# pass 1 — verify every image URL once
urls = set()
for e in d['feed']['entry']:
    urls |= set(re.findall(r'<img[^>]+src="(https?://[^"]+)"', e['content']['$t'], flags=re.I))
allowed = {u for u in urls if check_url(u)}
print('image urls:', len(urls), '| alive:', len(allowed), '| dead:', len(urls) - len(allowed))

n = 0
for e in d['feed']['entry']:
    url = [l['href'] for l in e['link'] if l['rel'] == 'alternate'][0]
    title = html.unescape(e['title']['$t']).strip()
    labels = [c['term'] for c in e.get('category', [])]
    section = SEC.get(labels[0] if labels else '', 'quotes')
    slug = url.rstrip('/').split('/')[-1].replace('.html', '')
    body, toc = add_heading_ids(sanitize(e['content']['$t'], slug, allowed))
    desc = make_desc(body, title)
    if len(desc) < 40:
        desc = (desc + ' — صفحة من موقع الفيل: ' + (labels[0] if labels else 'عبارات') + ' جاهزة للنسخ.').strip()
    fm = ['---',
          'title: %s' % yq(title),
          'description: %s' % yq(desc),
          'section: %s' % section,
          'keywords: [%s]' % ', '.join(yq(k) for k in [labels[0] if labels else 'عبارات', title]),
          'intent: lists',
          'published: %s' % e['published']['$t'][:10],
          'updated: %s' % e['updated']['$t'][:10],
          'reviewedBy: "فريق تحرير الفيل"',
          'sources: []']
    if toc:
        fm.append('toc:')
        for t in toc:
            fm.append('  - id: %s' % t['id'])
            fm.append('    text: %s' % yq(t['text']))
    else:
        fm.append('toc: []')
    fm.append('legacyUrl: %s' % yq(url))
    fm.append('---')
    with open(os.path.join(OUT, slug + '.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(fm) + '\n\n' + body + '\n')
    n += 1

print('written', n, '| images dropped:', len(IMG_DROPPED))
json.dump(IMG_DROPPED, open(os.path.join(W, 'dropped_images.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
from collections import Counter
print(Counter(SEC.get((e.get('category') or [{'term': ''}])[0]['term'], 'quotes') for e in d['feed']['entry']))
