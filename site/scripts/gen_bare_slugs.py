# -*- coding: utf-8 -*-
"""Shared helper: bare Blogger permalink (/{slug} and /{slug}/) → the article page.

Why this exists
---------------
Blogger served some posts at /{slug}/ (no year/month). Google indexed those
URLs and they carried real clicks. After the migration they returned 404.

Cloudflare Pages does NOT match a `_redirects` source that ends with a slash,
so the slashed variant can only be handled in functions/_middleware.js, which
runs before _redirects and sees the raw pathname. This module keeps the map in
sync for BOTH generators (build_redirects.py and build_redirects_final.py) and
is idempotent: the JS constant is rewritten in place every run.
"""
import glob, json, os, re

BARE_LINE = re.compile(r'^const BARE = \{.*\};.*$', re.M)
MARK = '// <<BARE-MAP>>'
# Slugs that Google reports as 404 but that map to a page we already ship
# (measured from the GSC 404 drilldown export). Stored outside dist/ so the
# fix survives a rebuild; missing file is fine.
EXTRA = 'scripts/bare-extra.json'


def bare_pairs(dist='dist'):
    """[(slug, '/YYYY/MM/slug.html')] for every dated article page in dist,
    plus the measured 404 slugs from EXTRA that resolve to a real page."""
    pairs = []
    for f in glob.glob(f'{dist}/**/*.html', recursive=True):
        rel = os.path.relpath(f, dist).replace(os.sep, '/')
        m = re.match(r'^(\d{4})/(\d{2})/(.+)\.html$', rel)
        if m:
            pairs.append((m.group(3), '/' + rel))
    extra = {}
    if os.path.exists(EXTRA):
        try:
            extra = json.load(open(EXTRA, encoding='utf-8'))
        except Exception:
            extra = {}
    for k, v in extra.items():
        slug = k.lstrip('/')
        # A key that is already a full path (contains a slash or ends .html) is
        # NOT a bare slug: emitting it made the middleware 301 a page to itself
        # (50-hop loop, 8 pages unreachable on 2026-12-22). A self-redirect is
        # never a valid rule.
        if not slug or not v:
            continue
        if '/' in slug or slug.endswith('.html'):
            continue
        # only a genuine self-redirect is invalid: same path, not a .html twin
        if ('/' + slug) == v:
            continue
        pairs.append((slug, v))
    return sorted(set(pairs), key=lambda x: x[0])



def js_const(pairs):
    body = ', '.join(f'"/{s}": "/{p.lstrip("/")}"' for s, p in pairs)
    return f'const BARE = {{{body}}}; {MARK}'


def upsert_middleware(path='functions/_middleware.js', dist='dist'):
    src = open(path, encoding='utf-8').read()
    line = js_const(bare_pairs(dist))
    if BARE_LINE.search(src):
        src = BARE_LINE.sub(lambda m: line, src)
    else:
        anchor = 'export async function onRequest'
        i = src.index(anchor)
        src = src[:i] + line + '\n\n' + src[i:]
    open(path, 'w', encoding='utf-8', newline='\n').write(src)
    return len(bare_pairs(dist))


def strip_block(text):
    """Remove a previously generated bare-URL section from _redirects."""
    out, skip = [], False
    for ln in text.splitlines():
        if 'رابط Blogger المجرّد' in ln:
            skip = True
            continue
        if skip and (ln.startswith('#') or not ln.strip()):
            continue
        skip = False
        out.append(ln)
    return '\n'.join(out)
