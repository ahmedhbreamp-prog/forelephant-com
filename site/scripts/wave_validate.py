# -*- coding: utf-8 -*-
"""Independent gate on the 31 wave bodies before anything is merged."""
import os, re, json
from html import unescape

POSTS = 'src/content/posts'
WAVE = '_work/wave'
BANNED = ['دليلك المتكامل','دليل شامل','في عالم اليوم','في عالمنا','ليس مجرد','ليست مجرد',
          'تجدر الإشارة','لا شك أن','في ختام','نسيج','رحلة','فسيفساء','يُعد منارة',
          'صُمم ليعكس','صممت لتعكس','حضورك الطاغي','أحدث التريندات','في هذه المقالة سوف نتعرف',
          'في السطور التالية','عزيزي القارئ','لا يفوتك']

real = set()
for f in os.listdir(POSTS):
    if f.endswith('.md'):
        fm = open(os.path.join(POSTS, f), encoding='utf-8').read().split('---', 2)[1]
        sec = re.search(r'^section:\s*(\S+)', fm, re.M).group(1)
        real.add(f'/{sec}/{f[:-3]}/')
for s in ['posts','quotes','jokes','names','occasions','replies','poetry','messages','duas']:
    real.add(f'/{s}/')

rows = []
for fn in sorted(os.listdir(WAVE)):
    if not fn.endswith('.html'):
        continue
    slug = fn[:-5]
    body = open(os.path.join(WAVE, fn), encoding='utf-8').read()
    text = unescape(re.sub(r'<[^>]+>', ' ', body))
    words = len(text.split())
    h2 = len(re.findall(r'<h2', body)); h3 = len(re.findall(r'<h3', body))
    faq = bool(re.search(r'أسئلة|بتتكرر|شائعة', body))
    links = re.findall(r'href="(/[^"]*)"', body)
    dead = [l for l in links if l not in real]
    banned = [b for b in BANNED if b in text]
    probs = []
    if words < 850: probs.append(f'{words}w')
    if h2 < 7: probs.append(f'{h2}H2')
    if not faq: probs.append('بلاFAQ')
    if len(set(links)) < 3: probs.append(f'{len(set(links))}links')
    if dead: probs.append('ميت:' + ','.join(dead[:2]))
    if banned: probs.append('AI:' + '،'.join(banned[:2]))
    rows.append((slug, words, h2, h3, len(set(links)), probs))

for r in sorted(rows, key=lambda x: -len(x[5])):
    print(f'{r[0]:34} {r[1]:>5}w {r[2]:>3}H2 {r[3]:>3}H3 {r[4]:>2}ln  {"OK" if not r[5] else " | ".join(r[5])}')
bad = [r for r in rows if r[5]]
print(f'\nchecked {len(rows)} · pass {len(rows)-len(bad)} · fail {len(bad)}')
json.dump([{'slug': r[0], 'words': r[1], 'problems': r[5]} for r in rows],
          open('_work/wave-validation.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
