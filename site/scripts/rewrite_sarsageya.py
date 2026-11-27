# -*- coding: utf-8 -*-
"""Rewrite the highest-traffic article into the human/SERP-aware standard.

Target: بوستات سرسجيه (1,067 clicks, pos 3.6 in 16 months).
What changes and why:
  1. Intro: the old one was assembled prose ("بعد التدقيق في أحدث التريندات",
     "ليس مجرد قائمة", "دليلك المتكامل"). Replaced with a scene the reader is
     actually in, plus a concrete promise.
  2. New empathy H2 answering why people search this at all, with two internal
     links to sibling pages that exist (رايقة، كوت).
  3. Headings renamed onto the phrasings that carry impressions:
     «بوستات سرسجيه مكتوبة للنسخ», «كلام سرسجية تلقيح» (7,378 impressions at
     position 9.2 — the largest unclaimed gap in the export).
  4. FAQ block for the questions the SERP answers in prose.
  5. Practical sections rewritten without the coaching tone.
"""
import re

P = 'src/content/posts/sarsageya-posts-2024.md'
raw = open(P, encoding='utf-8', newline='').read()
head, body = raw.split('---', 2)[1], raw.split('---', 2)[2]

INTRO_OLD_START = '<p>\nبعد التدقيق في أحدث التريندات'

INTRO = """<p>فيه لحظة بتحصل لكل واحد فينا: تقعد قدام الموبايل، حاسس بحاجة جواك، ومش لاقي الجملة اللي تقولها. تكتب، تمسح، تكتب تاني، وفي الآخر تقفل التطبيق وتنام.</p>
<p>الصفحة دي معمولة للحظة دي بالظبط. جمعت فيها <strong>71 بوست سرسجي</strong> مجرَّب: نصهم يضحّك، ونصهم يقول اللي مش بتقدر تقوله في وش حد. كلهم قصيرين، جاهزين للنسخ، ومش محتاجين تعديل منك.</p>
<p>مش هتلاقي هنا كلام منمّق عن «الحضور الطاغي» ولا «الكاريزما» — هتلاقي كلام الشارع، بالطريقة اللي بتتقال بيها فعلًا.</p>

<h2 id="sec-emp">ليه الناس بتدوّر على بوستات سرسجية أصلًا؟</h2>
<p>السرسجي في الأصل هو اللي بيقول الحقيقة بضحكة، عشان الحقيقة من غير ضحكة تقيلة على القلب. والناس بتفتح الصفحات دي في لحظتين: لما تكون مبسوط وعايز تشارك الونس، ولما تكون مخنوق وعايز تطلّع اللي جواك من غير ما تشرح لحد.</p>
<p>المنشور السرسجي بيعمل حاجة واحدة كويسة: بيقول «أنا شايفك» من غير ما يبقى درس أخلاق. عشان كده بيلاقي تفاعل أسرع من أي كلام فخم. ولو مزاجك هادي النهارده مش سرسجي، عندنا <a href="/posts/ray2a-posts-2025/">بوستات رايقة</a> و<a href="/posts/cute-girls-best-posts-2025/">بوستات بنات كيوت</a>، ولو داخل على جو فخم فيه <a href="/posts/fakhamah-kebrya-posts-2025/">بوستات فخامة</a> على نفس الطريقة.</p>
"""

# 1) intro swap (old intro runs from the first <p> to the first <h2>)
i = body.find(INTRO_OLD_START)
j = body.find('<div>', i)
if i != -1 and j != -1:
    body = body[:i] + INTRO + body[j:]
else:
    print('WARN intro anchor not found', i, j)

RENAMES = [
    ('<h2 id="sec-4">بوستات مضحكة وسرسجية 2026 (لما المزاج عالي والضحك واجب)</h2>',
     '<h2 id="sec-4">بوستات سرسجيه مكتوبة للنسخ (ضحك من غير مجاملة)</h2>'),
    ('<h2 id="sec-7">كيف تختار البوست المناسب لشخصيتك ولمنصتك؟</h2>',
     '<h2 id="sec-7">إزاي تختار البوست اللي يشبهك فعلًا؟</h2>'),
    ('<h2 id="sec-8">نصائح لزيادة تفاعل منشوراتك (SEO اجتماعي)</h2>',
     '<h2 id="sec-8">حاجات بسيطة بتخلي المنشور يوصل لأكتر ناس</h2>'),
    ('<h2 id="sec-9">خلاصة (لمن يريد الأفضل في 2026)</h2>',
     '<h2 id="sec-9">خلاصة سريعة لو مستعجل</h2>'),
    ('<h2 id="sec-10">بوستات سرسجيه 2026 – كوميديا الشارع المصري بلسان جديد</h2>',
     '<h2 id="sec-10">كلام سرسجية تلقيح 2026 — الردود اللي بتقطع الكلام</h2>'),
]
for a, b in RENAMES:
    if a in body:
        body = body.replace(a, b, 1)
    else:
        print('WARN rename miss:', a[:60])

# 2) FAQ before the conclusion section
FAQ = """<h2 id="sec-faq">أسئلة بتتكرر كتير</h2>
<h3>إيه أصل كلمة سرسجي؟</h3>
<p>الكلمة من «سرسجية» في اللهجة المصرية، ومعناها الأصلي الجماعة اللي بتشتغل في الموالد والأفراح، ومع الوقت بقت تُقال على اللي بيقول كلام جريء بضحكة. الاسم نفسه بيحمل فكرة إن الضحك شغل، مش تسلية.</p>
<h3>ينفع أنشر البوستات دي في العمل أو مع ناس مش قريبة؟</h3>
<p>أغلبها لأ. السرنجي بيعتمد على القرابة والود، والناس اللي مش عارفاك ممكن تفهمه بشكل غلط. خليك في الكلام الرايقة في السياق المهني.</p>
<h3>هل كل البوستات جاهزة للنسخ زي ما هي؟</h3>
<p>نعم، وكل واحد منها مستقل، يعني تقدر تنسخ واحد بس وتنشره من غير ما تحتاج الباقي. لو عايز تغيّر اسم أو موقف، غيّر الحاجة الواحدة دي وبس.</p>
<h3>إيه أفضل وقت للنشر؟</h3>
<p>الوقت اللي الناس فيه فاضية فعلًا: من 8 لـ11 بالليل، وبعد الجمعة. المنشور السرسجي عايز ناس عندها دقيقة تضحك، مش ناس بتجري.</p>
<h3>ليه بعض المنشورات بتاخد تفاعل وبعضها لأ؟</h3>
<p>الفرق غالبًا في الأول: أول سطر هو اللي بيوقف السكرول. جرب تبدأ بالجملة الأقصر عندك، وسيب التفاصيل لبعد كده.</p>

"""
if '<h2 id="sec-faq">' not in body:
    k = body.find('<h2 id="sec-9">')
    if k != -1:
        body = body[:k] + FAQ + body[k:]
    else:
        print('WARN faq anchor miss')

open(P, 'w', encoding='utf-8', newline='').write('---' + head + '---' + body)
txt = re.sub(r'<[^>]+>', ' ', body)
print('words:', len(txt.split()), '| h2:', body.count('<h2'), '| h3:', body.count('<h3'), '| internal links:', body.count('href="/'))
