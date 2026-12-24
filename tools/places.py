"""One page for each place, places/<address>/index.html, with the same words, picture and gradings as the panel on the map. Also the lists written into places.html. Run by build.py."""
import glob, html, json, os, re, shutil, unicodedata
import head
e = lambda s: html.escape(str(s), quote=True)
G = json.load(open('data/guide.json', encoding='utf8')); P = G['places']; BY = {p['id']: p for p in P}
KIND = dict(haunt='Haunting', stones='Stones', strange='Strange place')
_g = open('js/grades.js', encoding='utf8').read()
TEMPER, NERVE = (json.loads(re.search(rf'const {k} = (\[.*?\]);', _g)[1]) for k in ('TEMPER', 'NERVE'))
bare = lambda n: re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFKD', re.sub('^The ', '', n)).encode('ascii', 'ignore').decode().lower())
def credit(c):
    w = e('maker not known' if not c.get('a') or c['a'] in ('Unknown', 'See file page') else c['a'])
    return (f'<a href="{e(c["u"])}" rel="noopener">{w}</a>' if c.get('u') else w) + (', ' + e(c['l']) if c.get('l') else '')
def miles(km):
    m = km * .6214; return 'under a mile' if m < .95 else '1 mile' if round(m) == 1 else f'{round(m)} miles'
# ---- the lists on places.html, the same as js/places.js draws
def _a(p, inner): return f'<li><a href="places/{p["u"]}/" data-p="{p["id"]}">{inner}</a></li>'
def reels():
    rows = re.findall(r'"#(r-\w+)": (\[.*?\])', open('js/places.js', encoding='utf8').read())
    return {i: ''.join(_a(p, f'<img loading="lazy" src="img/{p["im"]["f"]}.jpg" alt=""><span class="sh"></span><span class="tx"><b>{e(p["n"])}</b><small>{e(p["pl"])}</small><small>{e(p["tag"])}</small></span>') for p in (BY[x] for x in json.loads(l) if x in BY)) for i, l in rows}
def cards(): return ''.join(_a(p, f'<span class="ph"><img loading="lazy" src="img/{p["im"]["f"]}_t.jpg" alt=""></span><span><b>{e(p["n"])}</b><span class="pl">{e(p["pl"])}</span><span class="tg">{e(p["tag"])}</span></span>') for p in sorted(P, key=lambda p: bare(p['n'])))
def shorter(): return ''.join(f'<li><b><a href="{e(h[4])}" rel="noopener">{e(h[2])}</a></b>' + (f'<span class="pl2">{e(h[5][0].upper() + h[5][1:])}</span> ' if h[5] else '') + e(h[3]) + '</li>' for h in sorted((h for h in G['haunts'] if h[3]), key=lambda h: bare(h[2])))
# ---- the title and description a search result shows
LOW = set("the a an he he's they she there there's something somebody someone nobody two three four five seven nine ten twelve fourteen seventeen one it it's on what you every when where who if all some no her visitors drivers monks people music bells footsteps water stones knights rooms".split())
def county(p):
    c = re.sub('^in old ', '', p['pl'].split(',')[-1].strip()); return '' if c.lower() in p['n'].lower() else c
def title(p):
    t = p['tag'].rstrip('.'); w = t.split()[0]
    if w.lower() in LOW: t = t[0].lower() + t[1:]
    c = county(p); return p['n'] + (', ' + c if c else '') + ': ' + t
def desc(p):
    """The opening of the story, as far as the last whole sentence that fits."""
    s = (p['story'] or p['rec']).replace('\n\n', ' '); out = ''
    for x in re.split(r'(?<=[.!?])\s+(?=[A-Z"\u201c\u2018\'])', s):
        if len(out) + len(x) + 1 > 165: break
        out = (out + ' ' + x).strip()
    return out if len(out) >= 60 else s[:150].rsplit(' ', 1)[0].rstrip(',;:') + '\u2026'
def data(p):
    url = head.SITE + f'places/{p["u"]}/'; im = p['im']; c = im['c']; who = c.get('a') if c.get('a') not in (None, '', 'Unknown', 'See file page') else None
    pic = {'@type': 'ImageObject', 'contentUrl': head.SITE + f'img/{im["f"]}.jpg', 'width': im['w'], 'height': im['h']}
    if who: pic.update(creator={'@type': 'Person', 'name': who}, creditText=who)
    if c.get('u'): pic['acquireLicensePage'] = c['u']
    where = {'@type': 'Place', 'name': p['n'], 'address': {'@type': 'PostalAddress', 'addressLocality': p['pl'], 'addressCountry': {'Ireland': 'IE', 'Isle of Man': 'IM'}.get(p['nat'], 'GB')}, 'geo': {'@type': 'GeoCoordinates', 'latitude': p['lat'], 'longitude': p['lon']}}
    art = {'@type': 'Article', '@id': url, 'url': url, 'headline': f'{p["n"]}: {p["tag"]}', 'description': desc(p), 'image': pic, 'inLanguage': 'en-GB', 'author': head.JAMES, 'isPartOf': head.HOME, 'about': where, 'citation': [x[1] for x in p['src'] if x[1]]}
    return head.ld(art, head.trail(('Places', 'places.html'), (p['n'], f'places/{p["u"]}/')))
def page(p, stories):
    im = p['im']; g = p['g']; pic = im['f']; url = f'places/{p["u"]}/'
    h = head.head(url, f'{p["n"]}, {p["pl"]}', p['tag'], pic, p['n'], 'article').replace('content="1200"', f'content="{im["w"]}"').replace('content="630"', f'content="{im["h"]}"')
    strip = '' if not g[0] else '<div class="gr-strip">' + (f'<i class="pf" data-t="{g[2]}"></i><b>{TEMPER[g[2]]}</b>' if g[2] else '') + f'<i class="pc" data-n="{g[3]}"></i><b>{e(NERVE[g[3]])}</b></div>'
    facts = '' if not g[0] else f'<dl class="gr-dl"><div><dt>Last seen</dt><dd>{e(g[0])}</dd></div><div><dt>Seen by</dt><dd>{e(g[1])}</dd></div></dl>'
    f = p.get('file'); files = ''
    if f:
        inner = f'<img loading="lazy" src="img/{f["f"]}.jpg" alt="{e(f["alt"])}"><span class="fd">{e(f["when"])} &middot; {e(f["where"])}</span><b>{e(f["title"])}</b><span>{e(f["line"])}</span>'
        files = '<h2>From the files</h2>' + (f'<a class="filecard" href="{f["to"]}">{inner}</a>' if f.get('to') else f'<figure class="filecard">{inner}' + (f'<small>{credit(f["c"])}</small>' if f.get('c') else '') + '</figure>')
    x = p.get('ex')
    if x and not (f and f['f'] == x['f']): files += f'<figure class="ex"><img loading="lazy" src="img/{x["f"]}.webp" width="{x["w"]}" height="{x["h"]}" alt="{e(x["cap"])}"><figcaption>{e(x["cap"])}. {credit(x["c"])}</figcaption></figure>'
    told = ''.join(f'<a href="story-{s["id"]}.html"><span><b>{e(s["title"])}</b>{e(s["tag"])}</span></a>' for s in stories if s['place'] == p['id'])
    v = p['visit']; v += ' Check times before you travel.' if re.search(r'ticket|\btours?\b|opening|visitor centre|open days|set days', v, re.I) and not re.search(r'\bcheck\b', v, re.I) else ''
    near = ''.join(f'<a href="places/{BY[i]["u"]}/"><span>{e(BY[i]["n"])}</span><small>{miles(k)}</small></a>' for i, k in p['near'])
    src = ''.join('<li>' + (f'<a href="{e(s[1])}" rel="noopener">{e(s[0])}</a>' if s[1] else e(s[0])) + '</li>' for s in p['src']) or '<li>Source not known</li>'
    text = ''.join(f'<p>{e(t)}</p>' for t in (p['story'] + '\n\n' + p['rec']).split('\n\n'))
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title(p))} | {head.NAME}</title>
<meta name="description" content="{e(desc(p))}">
<meta name="theme-color" content="#0d100f">
{h}{data(p)}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Spectral:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link href="css/base.css" rel="stylesheet">
<link href="css/place.css" rel="stylesheet">
</head>
<body class="page" data-page="places">
<main>
<article class="pp">
<p class="pp-back"><a href="places.html">&larr; Places</a></p>
<figure class="pp-img"><img src="img/{pic}.webp" width="{im['w']}" height="{im['h']}" alt="{e(p['n'])}" fetchpriority="high"><figcaption class="cred">{im['c'].get('p') or 'Photo'}: {credit(im['c'])}</figcaption></figure>
<div class="pp-main">
<header><div class="eyebrow">{KIND[p['k']]}{' &middot; ' + e(p['era']) if p['era'] else ''}</div><h1>{e(p['n'])}</h1><p class="pl">{e(p['pl'])}</p><p class="tag">{e(p['tag'])}</p></header>
{strip}
{text}
<p class="pp-go"><a class="btn" href="index.html#p-{p['id']}">See it on the map</a><a class="pp-dir" href="https://www.google.com/maps/dir/?api=1&amp;destination={p['lat']},{p['lon']}" target="_blank" rel="noopener">Directions</a></p>
{files}</div>
<aside class="pp-side">
{facts}
{'<h2>Stories</h2><div class="near told">' + told + '</div>' if told else ''}
<h2>Visiting</h2><p>{e(v)}</p>
<h2>Nearby</h2><div class="near">{near}</div>
<h2>Read more</h2><ul class="links">{src}</ul>
</aside>
</article>
</main>
{head.NOSCRIPT}
<script src="js/pics.js"></script>
<script src="js/nav.js"></script>
<script src="js/grades.js"></script>
<script>document.querySelectorAll(".pf").forEach((i) => {{ i.outerHTML = Grades.face(+i.dataset.t); }}); document.querySelectorAll(".pc").forEach((i) => {{ i.outerHTML = Grades.candles(+i.dataset.n); }});</script>
</body>
</html>
'''
def write():
    S = sorted((json.load(open(f, encoding='utf8')) for f in glob.glob('content/stories/*.json')), key=lambda s: s['order'])
    os.makedirs('places', exist_ok=True)
    for d in os.listdir('places'):
        if os.path.isdir('places/' + d) and d not in {p['u'] for p in P}: shutil.rmtree('places/' + d)
    for p in P:
        os.makedirs(f'places/{p["u"]}', exist_ok=True); open(f'places/{p["u"]}/index.html', 'w', encoding='utf8').write(page(p, S))
    open('places/index.html', 'w').write('<!DOCTYPE html>\n<html lang="en-GB"><meta charset="utf-8"><title>Places | The Haunted Isles</title><meta http-equiv="refresh" content="0; url=/places.html"><link rel="canonical" href="https://thehauntedisles.co.uk/places.html"><a href="/places.html">Places</a></html>\n')
    return len(P)
