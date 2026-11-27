# -*- coding: utf-8 -*-
"""Add one contextual internal link where an article has only two.

Each insertion is a sentence a reader could plausibly want at that point, and the
target exists. Nothing else in the body changes.
"""
import os, re

POSTS = 'src/content/posts'

INSERTS = {
 'birthday-wishes-for-friend': ('/occasions/birthday-wishes-for-daughter/',
   'وإذا كانت التهنئة لابنة صديق أو قريبة، فالصياغات المناسبة لها في <a href="/occasions/birthday-wishes-for-daughter/">تهنئة عيد ميلاد ابنتي</a>.'),
 'duas-for-relief': ('/duas/',
   'ولمن يريد أدعية أخرى مضبوطة، يجدها في <a href="/duas/">قسم الأدعية والأذكار</a>.'),
 'fakhamah-replies-posts-2026': ('/posts/fakhamah-short-posts-2026/',
   'ولمن يكتفي بجملة واحدة في الستوري، فهذه <a href="/posts/fakhamah-short-posts-2026/">بوستات فخامة قصيرة</a>.'),
 'friends-quotes': ('/quotes/instagram-captions/',
   'ومن أراد كتابة إحداها على صورة، فـ<a href="/quotes/instagram-captions/">عبارات صور انستقرام</a> تجمع الصيغ القصيرة.'),
 'maana-ism-ahmad': ('/names/maana-ism-omar/',
   'ولمن يقارن بين الأسماء قبل الاختيار، فـ<a href="/names/maana-ism-omar/">معنى اسم عمر</a> على الطريقة نفسها.'),
 'maana-ism-fatima': ('/names/maana-ism-noura/',
   'ولمن يبحث عن أسماء بنات قريبة في الطابع، فـ<a href="/names/maana-ism-noura/">معنى اسم نورة</a> يفصّل الأمر نفسه.'),
 'maana-ism-maryam': ('/names/maana-ism-sara/',
   'ولمن يبحث في أسماء البنات ذات الأصل المختلف، فـ<a href="/names/maana-ism-sara/">معنى اسم سارة</a> يوضّح الخلاف في الأصل.'),
 'maana-ism-muhammad': ('/names/maana-ism-abdullah/',
   'ومع كثرة الأسماء المركبة، يفيد أن ترى <a href="/names/maana-ism-abdullah/">معنى اسم عبدالله</a> للفرق بين الاسم والتركيب.'),
 'maana-ism-noura': ('/names/maana-ism-maryam/',
   'ولمن يقارن بين صيغ البنات، فـ<a href="/names/maana-ism-maryam/">معنى اسم مريم</a> يشرح أصلًا مختلفًا.'),
 'replies-common': ('/messages/messages-good-morning/',
   'وكثيرًا ما يُسأل عن الرد على رسالة صباحية، وقد جمعناها في <a href="/messages/messages-good-morning/">رسائل صباح الخير</a>.'),
}

changed = []
for slug, (url, sentence) in INSERTS.items():
    path = os.path.join(POSTS, slug + '.md')
    raw = open(path, encoding='utf-8', newline='').read()
    fm, body = raw.split('---', 2)[1], raw.split('---', 2)[2]
    if url in body:
        print('already linked:', slug)
        continue
    # insert before the FAQ heading if present, otherwise before the last <h2>
    m = re.search(r'<h2[^>]*>(?=[^<]*أسئلة)', body)
    if not m:
        idxs = [x.start() for x in re.finditer(r'<h2', body)]
        pos = idxs[-1] if idxs else len(body)
    else:
        pos = m.start()
    body = body[:pos] + f'<p>{sentence}</p>\n' + body[pos:]
    open(path, 'w', encoding='utf-8', newline='').write('---' + fm + '---' + body)
    changed.append(slug)

print('inserted into', len(changed), 'articles')
