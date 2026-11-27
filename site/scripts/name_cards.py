# -*- coding: utf-8 -*-
"""Replace "personality traits" sections with a factual name card.

The card answers the four things a reader actually needs (pronunciation, English
spelling, usage/meaning, nicknames) and states nothing about the person carrying
the name. Traits are removed, not reworded, because no evidence links a name to a
character.
"""
import os, re

POSTS = 'src/content/posts'

# name -> (pronunciation, english, usage, nicknames, دلع-page-url-or-None)
CARDS = {
 'dal3-sharif-posts-2025': (
   'شَرِيف: بفتح الشين وكسر الراء، ومدّ خفيف في آخره.',
   'Sharif · Shareef · Shereif',
   'اسم عربي مذكر من مادة (ش-ر-ف) التي تدور على العلو والرفعة؛ فالشريف صاحب القدر النبيل والمكانة العالية.',
   'شروفي · شريفو · ريفو · شيفو · شوشو', None),
 'dal3-sajad-posts-2025': (
   'سَجَّاد: بفتح السين وتشديد الجيم وفتحها.',
   'Sajjad · Sajad',
   'اسم عربي من (س-ج-د)، ومنه السجود؛ ويُستعمل اسمًا للذكور في العربية الحديثة.',
   'سجّو · سجودة · جوجو · سوسو', None),
 'dal3-sara-ar-en-tr-posts-2025': (
   'سَارَة: بفتح السين وسكون الألف وفتح الراء والتاء المربوطة.',
   'Sara · Sarah · Sare',
   'اسم مشترك بين العربية والعبرية؛ ويُذكر في العربية بمعنى «المرأة النبيلة» عند بعض المصادر، وهي مسألة خلافية.',
   'سوسو · سارونة · ريفو · شيفا', None),
 'dal3-taghrid-posts': (
   'تَغْرِيد: بفتح التاء وسكون الغين وكسر الراء.',
   'Taghrid · Tagreed',
   'مصدر عربي من (غ-ر-د)، والغَرَد هو الصوت الحسن؛ ويُسمّى به للإناث.',
   'توتو · توتي · غدير · بلبلة', None),
 'dal3-wad-posts-2025': (
   'وُدّ: بضم الواو وتشديد الدال، أو وَدّ بفتحها.',
   'Wad · Wudd',
   'من مادة (و-د-د) الدالة على المحبة؛ ويُستعمل اسمًا للذكور والإناث بحسب العُرف المحلي.',
   'دودو · دودة · ودود · ودي', None),
 'dal3-ghalya-posts-2025': (
   'غَالِيَة: بفتح الغين وكسر اللام وفتح الياء.',
   'Ghalia · Ghaliya',
   'من (غ-ل-و) بمعنى العلوّ والارتفاع والسعر المرتفع؛ ومعناها في الاستخدام: النفيسة العزيزة.',
   'غلو · غلوي · غاغو · لولو', None),
 'dal3-mahmoud-posts-2025': (
   'مَحْمُود: بفتح الميم وسكون الحاء وضم الميم الثانية.',
   'Mahmoud · Mahmud',
   'على وزن «مفعول» من (ح-م-د)؛ ومعناه: المحمود، أي الذي يُحمد على فعله.',
   'محمودو · حمو · ميمي · مودي', None),
 'maana-ism-muhammad': (
   'مُحَمَّد: بضم الميم وفتح الحاء وتشديد الميم الثانية وفتح الدال.',
   'Muhammad · Mohammed · Mohamed',
   'على وزن «مُفَعَّل» من (ح-م-د)؛ ومعناه: المحمود الذي كثُر حمد الناس له.',
   'محمدو · حمو · ميدو', '/names/dal3-mahmoud-posts-2025/'),
 'maana-ism-ahmad': (
   'أَحْمَد: بفتح الهمزة وسكون الحاء وفتح الميم.',
   'Ahmed · Ahmad',
   'على وزن «أفعل» للتفضيل من (ح-م-د)؛ ومعناه: الأكثر حمدًا.',
   'أحمّود · أحمدو · ميدو', None),
 'maana-ism-maryam': (
   'مَرْيَم: بفتح الميم وسكون الراء وفتح الياء.',
   'Maryam · Mariam · Maria',
   'اسم ورد في القرآن، واختلفت المصادر في أصله: عربي أو عبري أو سرياني؛ ولا يوجد قول حاسم واحد.',
   'مريوم · ميمي · ميرو', '/names/dal3-sara-ar-en-tr-posts-2025/'),
 'maana-ism-fatima': (
   'فَاطِمَة: بفتح الفاء وكسر الطاء وفتح الميم.',
   'Fatima · Fathima',
   'من (ف-ط-م) بمعنى القطع والفصل؛ ومعناه المتداول: التي تفطم صغيرها، أو المميزة.',
   'فطوم · فطومة · توتو', None),
 'maana-ism-khaled': (
   'خَالِد: بفتح الخاء وكسر اللام.',
   'Khaled · Khalid',
   'اسم فاعل من (خ-ل-د) بمعنى البقاء وعدم الفناء.',
   'خالدو · خالودي · لولو', None),
 'maana-ism-abdullah': (
   'عَبْدُالله: بفتح العين وسكون الباء، ثم «الله».',
   'Abdullah · Abdulla · Abd Allah',
   'تركيب إضافي: «عبد» مضاف إلى لفظ الجلالة؛ ومعناه العبودية لله وحده. والتركيب هنا ليس اسمًا مفردًا.',
   'عبود · عبدو · عبّادي', None),
 'maana-ism-noura': (
   'نُورَة: بضم النون وسكون الواو وفتح الراء.',
   'Noura · Noora · Nura',
   'من (ن-و-ر) بمعنى الضوء والإضاءة؛ ويُستعمل اسمًا للإناث في الخليج والشام ومصر.',
   'نونو · نونة · نوري', None),
 'maana-ism-sara': (
   'سَارَة: بفتح السين وسكون الألف وفتح الراء.',
   'Sara · Sarah',
   'اسم مشترك بين العربية والعبرية؛ ويُذكر في العربية بمعنى «المرأة النبيلة» عند بعض المصادر، وهي مسألة خلافية.',
   'سوسو · سارونة · ريفو', '/names/dal3-sara-ar-en-tr-posts-2025/'),
 'maana-ism-yousef': (
   'يُوسُف: بضم الياء وسكون الواو وضم السين.',
   'Yousef · Yusuf · Youssef',
   'اسم ورد في القرآن، وأصله غير عربي على الأرجح عند كثير من الباحثين؛ ومعناه المتداول: يزيد أو يضاعف.',
   'يوسفوة · سيف · يويو', None),
 'maana-ism-omar': (
   'عُمَر: بضم العين وفتح الميم.',
   'Omar · Umar',
   'من (ع-م-ر) بمعنى الحياة والبقاء والعمارة؛ ويُفرَّق عن «عمرو» بواو في آخره في الكتابة.',
   'عموري · عمورة · موري', None),
}

CARD = """<h2>بطاقة الاسم</h2>
<div class="namecard">
<p><strong>النطق:</strong> {pron}</p>
<p><strong>English Spelling:</strong> <span dir="ltr">{en}</span></p>
<p><strong>Usage:</strong> {usage}</p>
<p><strong>Nicknames:</strong> {nick}{link}</p>
</div>

"""

changed, removed_traits = [], []
for slug, (pron, en, usage, nick, link) in CARDS.items():
    path = os.path.join(POSTS, slug + '.md')
    if not os.path.exists(path):
        print('MISSING', slug)
        continue
    raw = open(path, encoding='utf-8', newline='').read()
    fm, body = raw.split('---', 2)[1], raw.split('---', 2)[2]

    # 1. drop the traits section (from its H2 up to the next H2)
    m = re.search(r'<h2[^>]*>[^<]*صفات[^<]*</h2>', body)
    if m:
        nxt = body.find('<h2', m.end())
        body = body[:m.start()] + (body[nxt:] if nxt != -1 else '')
        removed_traits.append(slug)

    if 'بطاقة الاسم' in body:
        continue

    card = CARD.format(pron=pron, en=en, usage=usage, nick=nick,
                       link=(f' · <a href="{link}">صفحة الألقاب</a>' if link else ''))

    # 2. insert after the first meaning section, before the nickname section
    anchor = re.search(r'<h2[^>]*>[^<]*(?:دلع|الألقاب|ألقاب)[^<]*</h2>', body)
    pos = anchor.start() if anchor else body.find('<h2', body.find('<h2') + 1)
    if pos == -1:
        pos = len(body)
    body = body[:pos] + card + body[pos:]

    open(path, 'w', encoding='utf-8', newline='').write('---' + fm + '---' + body)
    changed.append(slug)

print('cards added:', len(changed))
print('traits sections removed:', len(removed_traits), '→', ', '.join(removed_traits))
