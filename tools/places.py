"""One page for each place, places/<address>/index.html, with the same words, picture and gradings as the panel on the map. Also the lists written into places.html. Run by build.py."""
import glob, html, json, os, re, shutil, subprocess, unicodedata
import head
e = lambda s: html.escape(str(s), quote=True)
G = json.load(open('data/guide.json', encoding='utf8')); P = G['places']; BY = {p['id']: p for p in P}
SAY = json.loads(subprocess.run(['node', 'tools/entry.js'], check=True, capture_output=True, text=True).stdout)   # what the panel on the map says, from js/entry.js itself
KIND = dict(haunt='Haunting', stones='Stones', strange='Strange place', folk='Folklore')
bare = lambda n: re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFKD', re.sub('^The ', '', n)).encode('ascii', 'ignore').decode().lower())
def miles(km):
    m = km * .6214; return 'under a mile' if m < .95 else '1 mile' if round(m) == 1 else f'{round(m)} miles'
# ---- the lists on places.html, the same as js/places.js draws
def _a(p, inner): return f'<li><a href="places/{p["u"]}/" data-p="{p["id"]}">{inner}</a></li>'
TONE = {}
def tone(f):
    """A dark, quiet colour from the picture itself, for the card to have until the picture comes. It costs nothing to fetch."""
    if f not in TONE:
        from PIL import Image
        r = Image.open(f'img/{f}_t.jpg').convert('RGB').resize((1, 1), Image.BOX).getpixel((0, 0)); TONE[f] = '#%02x%02x%02x' % tuple(round(c * .42) for c in r)
    return TONE[f]
def pic(im, wide=False):
    """The picture on a card. One picture, not two: a small copy used to sit behind each one, and the browser fetched all of those before the first real picture (James's speed plan, 29 December 2026). A phone gets the 640 copy. A sharp screen on a computer gets the full one, because a tall card cut from a wide picture needs it. js/places.js draws the same.
    wide: the big card at the top of a list."""
    f = im['f']; big = f'img/{f}.webp' if os.path.exists(f'img/{f}.webp') else ''
    return f'<img loading="lazy" src="img/{f}_m.webp"' + (f' srcset="img/{f}_m.webp 640w, {big} 1000w" sizes="(min-width:900px) {"680" if wide else "480"}px, 200px"' if big else '') + f' style="background:{tone(f)}{";object-position:" + im["p"] if im.get("p") else ""}" alt="">'
def shorter(): return ''.join(f'<li><b><a href="index.html#s-{e(h[6])}">{e(h[2])}</a></b>' + (f'<span class="pl2">{e(h[5][0].upper() + h[5][1:])}</span> ' if h[5] else '') + e(h[3]) + '</li>' for h in sorted((h for h in G['haunts'] if h[3]), key=lambda h: bare(h[2])))
# ---- the title and description a search result shows: content/search.json, written by hand for each place. check.py stops if one is missing
SEARCH = json.load(open('content/search.json', encoding='utf8'))
def title(p): return SEARCH.get(p['id'], {}).get('title') or f'{p["n"]}, {p["pl"]}'
def desc(p): return SEARCH.get(p['id'], {}).get('desc') or p['tag']
def seasonal():
    """The row for the time of year at the top of Places, written into the page so that nothing moves when it comes. It shows only between its own dates (js/featured.js)."""
    r = json.loads(subprocess.run(['node', '-e', "global.window={};global.document={getElementById:()=>null,body:{dataset:{}}};const s=require('fs').readFileSync('js/featured.js','utf8');eval(s.slice(0,s.indexOf('(function ()')));console.log(JSON.stringify(window.HI_FEATURED||null))"], check=True, capture_output=True, text=True).stdout)
    if not r or not r.get('row'): return ''
    li = ''.join(f'<li><a href="places/{p["u"]}/" data-p="{p["id"]}">' + pic({'f': x[3]} if len(x) > 3 else p['im']) + f'<span class="sh"></span><span class="tx"><i class="when">{e(x[1])}</i><b>{e(p["n"])}</b><small>{e(p["pl"])}</small><small>{e(x[2])}</small></span></a></li>' for x in r['row']['list'] for p in [BY.get(x[0])] if p)
    return f'''<div class="sect listhead seasonal" hidden><h3>{e(r["row"]["title"])}</h3><ol class="reel">{li}</ol></div><script>(function(){{var d=new Date(),t=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);if(t>="{r["from"]}"&&t<="{r["until"]}"){{var s=document.querySelector(".seasonal");s.hidden=false;for(var i=0,m=s.querySelectorAll("img");i<2&&m[i];i++){{m[i].fetchPriority="high";m[i].loading="eager"}}}}}})()</script>'''
def data(p):
    url = head.SITE + f'places/{p["u"]}/'; im = p['im']; c = im.get('c') or {}; who = c.get('a') if c.get('a') not in (None, '', 'Unknown', 'See file page') else None
    pic = {'@type': 'ImageObject', 'contentUrl': head.SITE + f'img/{im["f"]}.jpg', 'width': im['w'], 'height': im['h'], 'caption': im.get('a') or p['n']}
    if who: pic.update(creator={'@type': 'Person', 'name': who}, creditText=who)
    if c.get('u'): pic['acquireLicensePage'] = c['u']
    where = {'@type': 'Place', 'name': p['n'], 'address': {'@type': 'PostalAddress', 'addressLocality': p['pl'], 'addressCountry': {'Ireland': 'IE', 'Isle of Man': 'IM'}.get(p['nat'], 'GB')}, 'geo': {'@type': 'GeoCoordinates', 'latitude': p['lat'], 'longitude': p['lon']}}
    art = {'@type': 'Article', '@id': url, 'url': url, 'headline': f'{p["n"]}: {p["tag"]}', 'description': desc(p), 'image': pic, 'inLanguage': 'en-GB', 'author': head.JAMES, 'isPartOf': head.HOME, 'about': where, 'citation': [x[1] for x in p['src'] if x[1]]}
    return head.ld(art, head.trail(('Places', 'places.html'), (p['n'], f'places/{p["u"]}/')))
def up(p):
    import counties; c = counties.of(p); return f'<p class="pp-up"><a href="counties/{c["id"]}/">Everything in {e(c["n"])}</a></p>' if c else ''
# the five places with a coin lying on the page: js/coins.js, and ADDING.md, "The ferryman's star"
FIVE = {'knucker', 'brigidwell', 'scarborough', 'shovell', 'carabrownie'}
COIN = ('\n<link href="css/coins.css" rel="stylesheet">', '\n<script src="js/coins.js"></script>')
def line_head(K):
    # says what is really there, as lineHead in js/app.js does
    s = 's' if len(K) > 1 else ''; K = set(K)
    return f'The old road{s} through here' if K <= {'road', 'path'} else f'The ley line{s} through here' if K <= {'ley', 'long'} else f'The line{s} through here' if K <= {'ley', 'long', 'built', 'sky'} else ('Lines' if K & {'built', 'sky'} else 'Ley lines') + ' and old roads through here'
def page(p):
    im = p['im']; pic = im['f']; url = f'places/{p["u"]}/'
    h = head.head(url, f'{p["n"]}, {p["pl"]}', p['tag'], pic, im.get('a') or p['n'], 'article').replace('content="1200"', f'content="{im["w"]}"').replace('content="630"', f'content="{im["h"]}"')
    S = {k: v.replace('<h3>', '<h2>').replace('</h3>', '</h2>') for k, v in SAY[p['id']].items()}
    near = ''.join(f'<a href="places/{BY[i]["u"]}/"><span>{e(BY[i]["n"])}</span><small>{miles(k)}</small></a>' for i, k in p['near'])
    LK = dict(ley='Ley line', long='Ley line', built='Built alignment', sky='Sun line', path='Corpse road', road='Old road')
    on = '<h2>' + line_head([k for _, _, k in p['on']]) + '</h2><div class="near">' + ''.join(f'<a href="index.html#l-{i}"><span>{e(n)}</span><small>{LK[k]}</small></a>' for i, n, k in p['on']) + '</div>' if p.get('on') else ''
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title(p))}</title>
<meta name="description" content="{e(desc(p))}">
<meta name="theme-color" content="#0d100f">
{h}{data(p)}
<link href="css/base.css" rel="stylesheet">
<link href="css/place.css" rel="stylesheet">{COIN[0] if p["id"] in FIVE else ""}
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
<p class="pp-go"><a class="btn" href="index.html#p-{p['id']}">See it on the map</a><a class="pp-dir" href="https://www.google.com/maps/dir/?api=1&amp;travelmode=walking&amp;destination={p['lat']},{p['lon']}" target="_blank" rel="noopener">Directions</a></p>
</div>
<aside class="pp-side">
{S['facts']}
{S['visit']}
{on}<h2>Nearby</h2><div class="near">{near}</div>{up(p)}
{S['src']}
</aside>
</article>
</main>
{head.NOSCRIPT}
<script src="js/pics.js"></script>
<script src="js/ui.js"></script>
<script src="js/nav.js"></script>{COIN[1] if p["id"] in FIVE else ""}
</body>
</html>
'''
NATS = ('England', 'Scotland', 'Wales', 'N. Ireland', 'Ireland', 'Isle of Man')
OF = json.load(open('content/county-of.json', encoding='utf8'))
def county(p):
    """The county a place is listed under, and its page if it has one. Some say where they are another way ("near Perth", "Dartmoor"): content/county-of.json has the county for those."""
    import counties; c = counties.of(p); n = c['n'] if c else p['pl'].split(',')[-1].strip(); n = OF.get(n, n); c = c or next((x for x in counties.all_() if x['n'] == n), None); n = n[0].upper() + n[1:]
    assert not re.match(r'(?:Near|On|In|Off|Between|North of|South of|East of|West of|\d|\w+ miles)\b', n), f'{p["id"]} says it is at "{p["pl"]}", which has no county at the end: put "{p["pl"].split(",")[-1].strip()}" in content/county-of.json'
    return n, c['id'] if c else ''
def every():
    """places/: a plain page with a link to every place, by county. Places draws its own list from data/list.json, so this is the page that search engines follow to reach them all, and the one for anybody whose scripts don't run. Never take it away without giving every place a link from somewhere else."""
    T = {}
    for p in P: T.setdefault(p['nat'], {}).setdefault(county(p), []).append(p)
    assert set(T) <= set(NATS), f'a country that places/ has no heading for: {set(T) - set(NATS)}'
    li = lambda p: f'<li><a href="places/{p["u"]}/"><span>{e(p["n"])}</span> <small>{e(p["pl"] if p["pl"].split(",")[-1].strip() in OF else p["pl"].rsplit(",", 1)[0]) if "," in p["pl"] or p["pl"] in OF else ""}</small></a></li>'
    body = ''.join(f'<h2>{dict([("N. Ireland", "Northern Ireland")]).get(t, t)}</h2>' + ''.join(f'<h3>' + (f'<a href="counties/{i}/">{e(n)}</a>' if i else e(n)) + '</h3><ul class="isl-names">' + ''.join(li(p) for p in sorted(L, key=lambda p: bare(p['n']))) + '</ul>' for (n, i), L in sorted(T[t].items(), key=lambda x: bare(re.sub('^County ', '', x[0][0])))) for t in NATS if t in T)
    d = 'Every haunting, legend, old stone and strange place on The Haunted Isles map, listed by county across England, Scotland, Wales and Ireland.'
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Every place on the map, by county | The Haunted Isles</title>
<meta name="description" content="{d}">
<meta name="theme-color" content="#0d100f">
{head.head('places/', 'Every place, by county', d)}{head.ld(head.trail(('Places', 'places.html'), ('Every place, by county', 'places/')))}
<link href="css/base.css" rel="stylesheet">
<link href="css/read.css" rel="stylesheet">
</head>
<body class="page" data-page="places">
<main>
<section class="view"><div class="wrap"><p class="pback"><a href="places.html">&larr; Places</a></p><h1>Every place, by county</h1><div class="ev-all">{body}</div></div></section>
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
    open('places/index.html', 'w', encoding='utf8').write(every())
    return len(P)
