"""One page for each place, places/<address>/index.html, with the same words, picture and gradings as the panel on the map. Also the lists written into places.html. Run by build.py."""
import glob, html, json, os, re, shutil, subprocess, unicodedata
import head
e = lambda s: html.escape(str(s), quote=True)
G = json.load(open('data/guide.json', encoding='utf8')); P = G['places']; BY = {p['id']: p for p in P}
SAY = json.loads(subprocess.run(['node', 'tools/entry.js'], check=True, capture_output=True, text=True).stdout)   # what the panel on the map says, from js/entry.js itself
KIND = dict(haunt='Haunting', stones='Stones', strange='Strange place')
bare = lambda n: re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFKD', re.sub('^The ', '', n)).encode('ascii', 'ignore').decode().lower())
def miles(km):
    m = km * .6214; return 'under a mile' if m < .95 else '1 mile' if round(m) == 1 else f'{round(m)} miles'
# ---- the lists on places.html, the same as js/places.js draws
def _a(p, inner): return f'<li><a href="places/{p["u"]}/" data-p="{p["id"]}">{inner}</a></li>'
def pic(im): return f'<img loading="lazy" src="img/{im["f"]}.webp" style="background:url(img/{im["f"]}_t.jpg) center/cover{";object-position:" + im["p"] if im.get("p") else ""}" alt="">'
def reels():
    rows = re.findall(r'"#(r-\w+)": (\[.*?\])', open('js/rows.js', encoding='utf8').read())
    return {i: ''.join(_a(p, pic(p['im']) + f'<span class="sh"></span><span class="tx"><b>{e(p["n"])}</b><small>{e(p["pl"])}</small><small>{e(p["tag"])}</small></span>') for p in (BY[x] for x in json.loads(l) if x in BY)) for i, l in rows}
def cards(): return ''.join(_a(p, f'<span class="ph"><img loading="lazy" src="img/{p["im"]["f"]}_t.jpg"' + (f' style="object-position:{p["im"]["p"]}"' if p['im'].get('p') else '') + f' alt=""></span><span><b>{e(p["n"])}</b><span class="pl">{e(p["pl"])}</span><span class="tg">{e(p["tag"])}</span></span>') for p in sorted(P, key=lambda p: bare(p['n'])))
def shorter(): return ''.join(f'<li><b><a href="index.html#s-{e(h[6])}">{e(h[2])}</a></b>' + (f'<span class="pl2">{e(h[5][0].upper() + h[5][1:])}</span> ' if h[5] else '') + e(h[3]) + '</li>' for h in sorted((h for h in G['haunts'] if h[3]), key=lambda h: bare(h[2])))
# ---- the title and description a search result shows
LOW = set("the a an he he's they she there there's something somebody someone nobody two three four five seven nine ten twelve fourteen seventeen one it it's on what you every when where who if all some no her visitors drivers monks people music bells footsteps sleep water stones knights rooms".split())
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
    url = head.SITE + f'places/{p["u"]}/'; im = p['im']; c = im.get('c') or {}; who = c.get('a') if c.get('a') not in (None, '', 'Unknown', 'See file page') else None
    pic = {'@type': 'ImageObject', 'contentUrl': head.SITE + f'img/{im["f"]}.jpg', 'width': im['w'], 'height': im['h']}
    if who: pic.update(creator={'@type': 'Person', 'name': who}, creditText=who)
    if c.get('u'): pic['acquireLicensePage'] = c['u']
    where = {'@type': 'Place', 'name': p['n'], 'address': {'@type': 'PostalAddress', 'addressLocality': p['pl'], 'addressCountry': {'Ireland': 'IE', 'Isle of Man': 'IM'}.get(p['nat'], 'GB')}, 'geo': {'@type': 'GeoCoordinates', 'latitude': p['lat'], 'longitude': p['lon']}}
    art = {'@type': 'Article', '@id': url, 'url': url, 'headline': f'{p["n"]}: {p["tag"]}', 'description': desc(p), 'image': pic, 'inLanguage': 'en-GB', 'author': head.JAMES, 'isPartOf': head.HOME, 'about': where, 'citation': [x[1] for x in p['src'] if x[1]]}
    return head.ld(art, head.trail(('Places', 'places.html'), (p['n'], f'places/{p["u"]}/')))
def page(p):
    im = p['im']; pic = im['f']; url = f'places/{p["u"]}/'
    h = head.head(url, f'{p["n"]}, {p["pl"]}', p['tag'], pic, p['n'], 'article').replace('content="1200"', f'content="{im["w"]}"').replace('content="630"', f'content="{im["h"]}"')
    S = {k: v.replace('<h3>', '<h2>').replace('</h3>', '</h2>') for k, v in SAY[p['id']].items()}
    near = ''.join(f'<a href="places/{BY[i]["u"]}/"><span>{e(BY[i]["n"])}</span><small>{miles(k)}</small></a>' for i, k in p['near'])
    LK = dict(ley='Ley', long='Long line', built='Built alignment', sky='Sun line', path='Corpse road', road='Old road')
    on = '<h2>This place is on</h2><div class="near">' + ''.join(f'<a href="index.html#l-{i}"><span>{e(n)}</span><small>{LK[k]}</small></a>' for i, n, k in p['on']) + '</div>' if p.get('on') else ''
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
{S['photo']}
<div class="pp-main">
<header><div class="eyebrow">{KIND[p['k']]}{' &middot; ' + e(p['era']) if p['era'] else ''}</div><h1>{e(p['n'])}</h1><p class="pl">{e(p['pl'])}</p><p class="tag">{e(p['tag'])}</p></header>
{S['strip']}
{S['story']}{S['old']}
<p class="pp-go"><a class="btn" href="index.html#p-{p['id']}">See it on the map</a><a class="pp-dir" href="https://www.google.com/maps/dir/?api=1&amp;destination={p['lat']},{p['lon']}" target="_blank" rel="noopener">Directions</a></p>
</div>
<aside class="pp-side">
{S['facts']}
{S['visit']}
{on}<h2>Nearby</h2><div class="near">{near}</div>
{S['src']}
</aside>
</article>
</main>
{head.NOSCRIPT}
<script src="js/pics.js"></script>
<script src="js/ui.js"></script>
<script src="js/nav.js"></script>
</body>
</html>
'''
def write():
    os.makedirs('places', exist_ok=True)
    for d in os.listdir('places'):
        if os.path.isdir('places/' + d) and d not in {p['u'] for p in P}: shutil.rmtree('places/' + d)
    for p in P:
        os.makedirs(f'places/{p["u"]}', exist_ok=True); open(f'places/{p["u"]}/index.html', 'w', encoding='utf8').write(page(p))
    open('places/index.html', 'w').write('<!DOCTYPE html>\n<html lang="en-GB"><meta charset="utf-8"><title>Places | The Haunted Isles</title><meta http-equiv="refresh" content="0; url=/places.html"><link rel="canonical" href="https://thehauntedisles.co.uk/places.html"><a href="/places.html">Places</a></html>\n')
    return len(P)
