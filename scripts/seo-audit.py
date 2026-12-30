"""Static SEO audit of the built site in ./dist."""
import json, os, re, sys, unicodedata
from collections import defaultdict, Counter
from html.parser import HTMLParser
from difflib import SequenceMatcher
from urllib.parse import urlparse

DIST = sys.argv[1] if len(sys.argv) > 1 else 'dist'
SITE = 'https://photo-collage.github.io'

class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []; self.meta = {}; self.links = []; self.alts = []; self.hreflang = {}; self.canonical = None
        self.title = ''; self._in = []; self.headings = []; self.jsonld = []; self._buf = ''; self.html_lang = None
        self.text = []; self.robots = None; self.imgs = []; self.scripts = 0; self.dir = None
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag == 'html': self.html_lang = a.get('lang'); self.dir = a.get('dir')
        if tag == 'meta':
            k = a.get('name') or a.get('property')
            if k: self.meta[k] = a.get('content', '')
            if a.get('name') == 'robots': self.robots = a.get('content')
        if tag == 'link':
            if a.get('rel') == 'canonical': self.canonical = a.get('href')
            if a.get('rel') == 'alternate' and a.get('hreflang'): self.hreflang[a['hreflang']] = a['href']
        if tag == 'a' and a.get('href'): self.links.append(a['href'])
        if tag == 'img': self.imgs.append(a)
        if tag == 'script' and a.get('type') == 'application/ld+json': self._in.append('ld'); self._buf = ''
        elif tag in ('script', 'style'): self._in.append('skip')
        if tag in ('h1', 'h2', 'h3', 'h4', 'title'): self._in.append(tag); self._buf = ''
    def handle_endtag(self, tag):
        if not self._in: return
        top = self._in[-1]
        if top == 'ld' and tag == 'script': self.jsonld.append(self._buf); self._in.pop()
        elif top == 'skip' and tag in ('script', 'style'): self._in.pop()
        elif top == tag:
            self._in.pop()
            if tag == 'title': self.title = self._buf.strip()
            else: self.headings.append((tag, re.sub(r'\s+', ' ', self._buf).strip()))
    def handle_data(self, d):
        if self._in and self._in[-1] in ('ld', 'title', 'h1', 'h2', 'h3', 'h4'): self._buf += d
        if not self._in or self._in[-1] not in ('ld', 'skip'): self.text.append(d)

def width(s):  # display width: CJK counts double, like Google's pixel truncation roughly
    return sum(2 if unicodedata.east_asian_width(c) in 'WF' else 1 for c in s)

pages = {}
for root, _, files in os.walk(DIST):
    for f in files:
        if f.endswith('.html'):
            path = os.path.join(root, f)
            rel = '/' + os.path.relpath(path, DIST).replace('index.html', '').replace(os.sep, '/')
            if rel.endswith('.html'): pass
            p = P(); p.feed(open(path, encoding='utf-8').read()); p.size = os.path.getsize(path)
            pages[rel] = p

issues = defaultdict(list)
def issue(sev, kind, msg): issues[(sev, kind)].append(msg)

exists = lambda url: (url.split('#')[0].split('?')[0] in pages) or os.path.exists(os.path.join(DIST, url.split('?')[0].lstrip('/')))
indexable = {u: p for u, p in pages.items() if not (p.robots and 'noindex' in p.robots) and u != '/404.html'}

titles = defaultdict(list); descs = defaultdict(list)
for u, p in pages.items():
    if u == '/404.html': continue
    if u not in indexable:
        # noindex pages (the editor and the app shell) only need working links
        for href in p.links:
            target = href.split('#')[0]
            if target and not href.startswith(('http', 'mailto:', '#')) and not exists(target): issue('high', 'broken internal link', f'{u} -> {href}')
        continue
    t, d = p.title, p.meta.get('description', '')
    titles[t].append(u); descs[d].append(u)
    if not t: issue('high', 'missing title', u)
    if width(t) > 70: issue('low', 'title longer than ~70 chars (may be truncated)', f'{u} ({width(t)}): {t}')
    if not d: issue('high', 'missing description', u)
    elif width(d) > 170: issue('low', 'description longer than ~160 chars', f'{u} ({width(d)})')
    elif width(d) < 70: issue('low', 'description shorter than 70 chars', f'{u} ({width(d)})')
    h1 = [h for h in p.headings if h[0] == 'h1']
    if len(h1) != 1: issue('high', 'not exactly one h1', f'{u}: {len(h1)}')
    levels = [int(h[0][1]) for h in p.headings]
    for a, b in zip(levels, levels[1:]):
        if b > a + 1: issue('low', 'heading level skipped', f'{u}: h{a} -> h{b}'); break
    exp = SITE + u
    if p.canonical != exp: issue('high', 'canonical not self-referencing', f'{u}: {p.canonical}')
    for k in ('og:title', 'og:description', 'og:image', 'og:url', 'twitter:card'):
        if k not in p.meta: issue('med', f'missing {k}', u)
    for raw in p.jsonld:
        try: json.loads(raw)
        except Exception as e: issue('high', 'invalid JSON-LD', f'{u}: {e}')
    for href in p.links:
        if href.startswith(('http', 'mailto:')): continue
        if href.startswith('#'): continue
        target = href.split('#')[0]
        if target and not exists(target): issue('high', 'broken internal link', f'{u} -> {href}')
        if target and not target.endswith('/') and '.' not in target.split('/')[-1] and '?' not in target:
            issue('low', 'internal link without trailing slash', f'{u} -> {href}')
    for img in p.imgs:
        if 'alt' not in img: issue('med', 'img without alt', f'{u}: {img.get("src")}')

for u, p in indexable.items():
    hl = p.hreflang
    if 'x-default' not in hl: issue('med', 'missing x-default', u)
    for code, href in hl.items():
        path = urlparse(href).path
        if path not in pages: issue('high', 'hreflang target missing', f'{u} -> {href}'); continue
        back = pages[path].hreflang
        if SITE + u not in back.values(): issue('high', 'hreflang not reciprocal', f'{u} <-> {path}')
    lang_for_self = [c for c, h in hl.items() if h == SITE + u and c != 'x-default']
    if p.html_lang not in lang_for_self: issue('med', 'html lang differs from own hreflang', f'{u}: {p.html_lang} vs {lang_for_self}')

for t, us in titles.items():
    if len(us) > 1: issue('high', 'duplicate title', f'{len(us)}× "{t}"')
for d, us in descs.items():
    if len(us) > 1 and d: issue('med', 'duplicate description', f'{len(us)}× {us[:4]}')

# sitemap
sm = open(os.path.join(DIST, 'sitemap.xml'), encoding='utf-8').read()
locs = re.findall(r'<loc>(.*?)</loc>', sm)
locpaths = {urlparse(l).path for l in locs}
for u in indexable:
    if u not in locpaths: issue('med', 'indexable page missing from sitemap', u)
for l in locpaths:
    if l not in indexable: issue('high', 'sitemap lists non-indexable or missing page', l)
rb = open(os.path.join(DIST, 'robots.txt')).read()
if 'Sitemap:' not in rb: issue('med', 'robots.txt has no Sitemap line', '')
if not os.path.exists(os.path.join(DIST, '404.html')): issue('med', 'no 404.html page (GitHub Pages shows a generic one)', '')

# content: word counts and duplication between tool pages of the same language
def words(p):
    txt = ' '.join(p.text)
    txt = re.sub(r'\s+', ' ', txt)
    cjk = sum(1 for c in txt if unicodedata.east_asian_width(c) in 'WF')
    return len(re.findall(r'[^\W\d_]+', txt)) + cjk // 2, txt
wc = {}
for u, p in indexable.items():
    n, txt = words(p); wc[u] = n; p.plain = txt
en_tools = [u for u in indexable if u.count('/') == 2 and len(u.split('/')[1]) > 3]
for u in sorted(en_tools):
    if wc[u] < 600: issue('med', 'tool page under ~600 words (thin unique content)', f'{u}: ~{wc[u]} words')
# similarity between two English tool pages
if len(en_tools) >= 2:
    a, b = sorted(en_tools)[:2]
    r = SequenceMatcher(None, pages[a].plain, pages[b].plain, autojunk=False).ratio()
    issue('med', 'tool pages share most of their text', f'{a} vs {b}: {r:.0%} identical')

# weight
assets = defaultdict(int)
for root, _, files in os.walk(os.path.join(DIST, '_astro')):
    for f in files: assets[f.rsplit('.', 1)[-1]] += os.path.getsize(os.path.join(root, f))

print(f'Pages: {len(pages)}, indexable: {len(indexable)}, in sitemap: {len(locs)}')
print('HTML size (KB) min/max:', min(p.size for p in pages.values()) // 1024, max(p.size for p in pages.values()) // 1024)
print('Assets KB by type:', {k: v // 1024 for k, v in assets.items()})
print('Words en landing / tool:', wc.get('/'), wc.get('/9-photo-collage/'), ' ru:', wc.get('/ru/'), wc.get('/ru/9-photo-collage/'))
order = {'high': 0, 'med': 1, 'low': 2}
for (sev, kind), msgs in sorted(issues.items(), key=lambda x: order[x[0][0]]):
    print(f'\n[{sev}] {kind} — {len(msgs)}')
    for m in msgs[:6]: print('   ', m)
