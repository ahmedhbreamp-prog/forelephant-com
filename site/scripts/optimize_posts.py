# -*- coding: utf-8 -*-
"""Single editorial pass over the migrated posts (runs after migrate_blogger.py).

- title changes only where the data shows a defect
- a unique meta description for every page (Blogger shipped none)
- structural normalisation: numbering prefixes, empty spans, in-body TOC,
  heading level when a page has no H2, and a rebuilt table of contents.
Idempotent and CRLF-safe.
"""
import json, os, re

P = r'C:\Users\Administrator\Desktop\Hermes-Shared\forelephant.com\site\src\content\posts'


def yq(s):
    return json.dumps(s, ensure_ascii=False)


TITLES = {
    'sarsageya-posts-2024.md': 'بوستات سرسجيه جامده 2026 — كلام سرسجي جاهز للنسخ',
    'fakhamah-kebrya-posts-2025.md': 'بوستات فخامه وكبرياء 2026 — كلام فخم جاهز للنسخ',
    'cute-girls-best-posts-2025.md': 'بوستات بنات كيوت 2026 — كلام كيوت جاهز للنسخ',
    'best-phrases-about-my-kid-2025.md': 'عبارات عن ابني الصغير — كلام جميل عن طفلي',
    'moon-night-quotes-2025.md': 'كلام عن القمر والليل — عبارات وشعر تويتر',
    'mother-to-son-graduation-quotes.md': 'عبارات تخرج ابني — كلام الأم في حفل التخرج',
    'dal3-sara-ar-en-tr-posts-2025.md': 'دلع اسم سارة — بالعربي والإنجليزي والتركي',
    'ray2a-posts-2025.md': 'كلام بوستات رايق — بوستات رايقة 2026 للنسخ',
    'loving-sister-faraway-posts-2025.md': 'كلام عن أختي البعيدة — عبارات الشوق للمسافرة',
    'dal3-mahmoud-posts-2025.md': 'دلع اسم محمود — ألقاب دلع ومعنى الاسم',
    'beautiful-posts-to-share.md': 'منشورات رائعة للنشر — بوستات جميلة جاهزة',
    'islamic-birthday-wishes-for-husband.md': 'تهنئة عيد ميلاد زوجي إسلامية — رسائل وأدعية',
}

DESCRIPTIONS = {
    'sarsageya-posts-2024.md': 'بوستات سرسجيه جامدة 2026 جاهزة للنسخ: كلام سرسجي قوي عن الصحاب والغدر والثقة، مقسّم بحسب المزاج لتنشره مباشرة على فيسبوك.',
    'ray2a-posts-2025.md': 'بوستات رايقة وكلام بوستات رايق للنسخ: أكثر من 100 منشور هادئ يخطف القلوب، مناسب للواتساب وانستقرام والستوري، مقسّم بحسب الحالة.',
    'fakhamah-kebrya-posts-2025.md': 'بوستات فخامة وكبرياء للنسخ: كلام فخم عن عزة النفس والثقة، عبارات تناسب منشورات الرجال والنساء والستوري، جاهزة للنسخ فورًا.',
    'love-jokes-posts-2025.md': 'نكت غزل وعشق مضحكة 2026: نكت حب قصيرة للواتساب والجروبات، تجمع بين الرومانسية والضحك، مكتوبة وجاهزة للنسخ بلا إساءة، مع بدائل للأزواج والعشاق.',
    'best-phrases-about-my-kid-2025.md': 'عبارات عن ابني الصغير وكلام جميل عن طفلي: أكثر من 150 عبارة للأم والأب تُقال في المنشورات والستوري، مقسّمة بحسب العمر والمناسبة.',
    'funny-atban-jokes.md': 'نكت عن العتبان مضحكة 2026: نكت قبلية خفيفة بلا إساءة تُقال في الجروبات والمنشورات، مع صيغ قصيرة وطويلة جاهزة للنسخ ومقسّمة بحسب الموقف.',
    'why-jokes-posts-2025.md': 'نكت ليش ونكت قول ليش: أكثر من 60 نكتة سؤال وجواب مضحكة للأصدقاء والجروبات، بصياغة قصيرة تُقرأ في ثوانٍ وتُنسخ مباشرة.',
    'mother-to-son-graduation-quotes.md': 'عبارات تخرج ابني وكلام الأم في حفل التخرج: كلمة مؤثرة تُلقى في الحفل، وتهنئة للابن المتخرج من الجامعة، جاهزة للنسخ والتويتر.',
    'moon-night-quotes-2025.md': 'كلام عن القمر والليل وعبارات وشعر عن جمالهما: أكثر من 300 عبارة قصيرة للتويتر والستوري والواتساب، بين الرومانسي والحزين والهادئ.',
    'islamic-birthday-wishes-for-wife.md': 'تهنئة عيد ميلاد زوجتي إسلامية: أدعية ورسائل مكتوبة للزوجة في يوم ميلادها، قصيرة وطويلة، جاهزة للواتساب والمنشورات، مع دعاء ختامي يمكن إضافته للرسالة.',
    'beautiful-posts-to-share.md': 'منشورات رائعة للنشر وبوستات جميلة جاهزة: كلام وخواطر عن الحياة والتفاؤل، تُنسخ وتُنشر على فيسبوك وانستقرام في ثوانٍ، ومقسّمة بحسب الحالة.',
    'dal3-sharif-posts-2025.md': 'دلع اسم شريف: أشهر ألقاب الدلع لاسم شريف بالعربي، مع طريقة كتابته بالإنجليزي ومعناه، جاهزة للاستخدام في المنشورات والرسائل.',
    'loving-sister-faraway-posts-2025.md': 'كلام عن أختي البعيدة وعبارات الشوق للمسافرة: رسائل مؤثرة تُرسل للأخت المغتربة في واتساب والمنشورات، قصيرة وطويلة، مع أدعية للغائب.',
    'dal3-sara-ar-en-tr-posts-2025.md': 'دلع اسم سارة بالعربي والإنجليزي والتركي: ألقاب الدلع ومعنى الاسم وطريقة كتابته بثلاث لغات، مع زخرفة عربية وفرانكو، جاهز للنسخ في الرسائل والمنشورات.',
    'dal3-sajad-posts-2025.md': 'دلع اسم سجاد: ألقاب الدلع ومعنى الاسم وحكم التسمية عند السنة والشيعة، مع طريقة كتابته بالإنجليزي، جاهز للنسخ والاستخدام.',
    'dal3-wad-posts-2025.md': 'دلع اسم ود: ألقاب الدلع ومعنى الاسم في اللغة وعلم النفس وحكم التسمية به، مع كتابة الاسم بالإنجليزي وأسماء تشبهه في المعنى.',
    'dal3-ghalya-posts-2025.md': 'دلع اسم غالية ومعناه: ألقاب دلع قصيرة وجميلة للاسم، مع أصل التسمية وحكمها وطريقة الكتابة بالإنجليزي، وأسماء قريبة منه في المعنى.',
    'dal3-taghrid-posts.md': 'دلع اسم تغريد وصفات حاملة الاسم: ألقاب الدلع ومعنى الاسم وشخصيته، مع طريقة كتابته بالعربي والإنجليزي، وأسماء قريبة منه في النطق.',
    'cute-girls-best-posts-2025.md': 'بوستات بنات كيوت وجميلة للنسخ: كلام كيوت للبنات للواتساب والستوري والمنشورات، قصير وطويل، جاهز للنشر فورًا، ومقسّم بحسب المناسبة والمنصة.',
    'dal3-mahmoud-posts-2025.md': 'دلع اسم محمود وألقاب الدلع ومعنى الاسم: أكثر من 20 لقبًا للاسم، مع طريقة كتابته بالإنجليزي وحكم التسمية به، وأسماء مشابهة يمكن الاختيار بينها.',
    'islamic-birthday-wishes-for-husband.md': 'تهنئة عيد ميلاد زوجي إسلامية: أدعية ورسائل مؤثرة للزوج في يوم ميلاده، قصيرة للواتساب وطويلة للمنشورات، مكتوبة وجاهزة للنسخ، مع دعاء ختامي مناسب.',
}

NUM_PREFIX = re.compile(r'^\s*(?:[٠-٩0-9]{1,2})\s*[\.\-\)–]\s*')
EMPTY_SPAN = re.compile(r'<span>\s*</span>')

CR = chr(13)
LF = chr(10)


def strip_cr(s):
    return s.replace(CR + LF, LF).replace(CR, LF)


def clean_headings(body):
    def fix(m):
        tag, attrs, text = m.group(1), m.group(2), m.group(3)
        text = EMPTY_SPAN.sub('', text)
        text = NUM_PREFIX.sub('', text)
        text = re.sub(r'[ \t]+', ' ', text).strip()
        return '<%s%s>%s</%s>' % (tag, attrs, text, tag)
    return re.sub(r'<(h2|h3)([^>]*)>(.*?)</\1>', fix, body, flags=re.I | re.S)


def drop_inbody_toc(body):
    return re.sub(r'<h2[^>]*>\s*جدول المحتويات\s*</h2>\s*(?:<ul>.*?</ul>)?', '', body, flags=re.I | re.S)


def promote_h3(body):
    if re.search(r'<h2\b', body, re.I) or not re.search(r'<h3\b', body, re.I):
        return body
    return re.sub(r'<h3\b([^>]*)>(.*?)</h3>', r'<h2\1>\2</h2>', body, flags=re.I | re.S)


def renumber(body):
    toc = []
    state = {'i': 0}

    def sub(m):
        state['i'] += 1
        hid = 'sec-%d' % state['i']
        text = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', m.group(1))).strip()
        toc.append({'id': hid, 'text': text})
        return '<h2 id="%s">%s</h2>' % (hid, m.group(1))

    body = re.sub(r'<h2\b[^>]*>(.*?)</h2>', sub, body, flags=re.I | re.S)
    return body, toc


def set_field(lines, key, value):
    for i, ln in enumerate(lines):
        if ln.startswith(key + ':'):
            lines[i] = '%s: %s' % (key, yq(value))
            return True
    return False


def rebuild_toc(lines, toc):
    out, i = [], 0
    while i < len(lines):
        ln = lines[i]
        if ln.startswith('toc:'):
            if not toc:
                out.append('toc: []')
            else:
                out.append('toc:')
                for t in toc:
                    out.append('  - id: ' + t['id'])
                    out.append('    text: ' + yq(t['text']))
            i += 1
            while i < len(lines) and (lines[i].startswith('  - ') or lines[i].startswith('    ')):
                i += 1
            continue
        out.append(ln)
        i += 1
    return out


done = []
for fn in sorted(os.listdir(P)):
    if not fn.endswith('.md'):
        continue
    path = os.path.join(P, fn)
    raw = strip_cr(open(path, encoding='utf-8').read())
    parts = raw.split('---')
    fm_lines = parts[1].strip('\n').split('\n')
    body = '---'.join(parts[2:])

    old_title = ''
    for l in fm_lines:
        if l.startswith('title:'):
            old_title = l.split(':', 1)[1].strip().strip('"')
            break
    new_title = TITLES.get(fn, old_title)
    if new_title != old_title:
        set_field(fm_lines, 'title', new_title)
    for l in (x.strip() for x in fm_lines):
        if l.startswith('description:'):
            cur_desc = l.split(':', 1)[1].strip().strip('"')
            break
    else:
        cur_desc = ''
    set_field(fm_lines, 'description', DESCRIPTIONS.get(fn, cur_desc))

    body = drop_inbody_toc(body)
    body = clean_headings(body)
    body = promote_h3(body)
    body, toc = renumber(body)
    body = re.sub(r'\n{3,}', '\n\n', body).strip() + '\n'

    fm_lines = rebuild_toc(fm_lines, toc)
    open(path, 'w', encoding='utf-8', newline='\n').write('---\n' + '\n'.join(fm_lines) + '\n---\n' + body)
    done.append((fn, len(toc), new_title != old_title))

print('processed', len(done), '| titles changed', sum(1 for d in done if d[2]))

# Titles/descriptions are owned by title_targeting.py (Search-Console-derived).
# Run it last so this script's editorial-title pass can never silently revert them.
try:
    import subprocess, sys
    subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'title_targeting.py')], check=True)
except Exception as e:
    print('title_targeting step skipped:', e)
