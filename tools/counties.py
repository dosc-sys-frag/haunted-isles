"""One page for each county that has a file in content/counties/: counties/<id>/index.html. Everything on it but the opening is made from what is on the map, so a new place turns up by itself, in the group it is nearest to until somebody puts it in one by name. Run by build.py, after places.py."""
import functools, glob, html, json, math, os, re
import head
from places import G, BY, e, pic
J = lambda f: json.load(open(f, encoding='utf8'))
PLAIN = (('haunt', 'Hauntings'), ('folk', 'Folklore'), ('strange', 'Strange places'), ('stones', 'Stones and tombs'))
@functools.lru_cache(None)
def all_(): return [_full(J(f)) for f in sorted(glob.glob('content/counties/*.json')) if not f.endswith('.shape.json')]
def _full(c):
    """A county can start with an opening of one paragraph and nothing else. Until somebody groups its places by hand they go by kind, and its lines are the ones that cross it."""
    mine = lambda pl: pl.split(',')[-1].strip() in c['ends']; c.setdefault('trail', None); c.setdefault('trails', []); c.setdefault('tales', [s['id'] for s in G['stories'] if mine(s['pl'])])
    if 'groups' not in c: c['plain'] = 1; c['groups'] = [dict(n=n, s=n, ids=i) for k, n in PLAIN for i in [[p['id'] for p in G['places'] if mine(p['pl']) and p['k'] == k]] if i]
    if 'lines' not in c: A = J(f'content/counties/{c["id"]}.shape.json')['area']; c['lines'] = [l['id'] for l in G['leys'] if _crosses(l, A)]
    return c
def bulk(A):
    """The parts of a county that matter to its shape. A place made of islands, such as Orkney, has a good many. A speck such as Lundy isn't one."""
    size = lambda r: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))); top = max(map(size, A)); return [r for r in A if size(r) >= .03 * top]
def _in(A, x, y):
    k = False
    for r in A:
        for a, b in zip(r, r[1:] + r[:1]):
            if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: k = not k
    return k
def _crosses(l, A):
    L = l['ll'] if l['id'] == 'apollo' or l.get('bend') else [l['ll'][0], l['ll'][-1]]; A = bulk(A); X = [q[0] for r in A for q in r]; Y = [q[1] for r in A for q in r]
    if max(q[0] for q in L) < min(X) or min(q[0] for q in L) > max(X) or max(q[1] for q in L) < min(Y) or min(q[1] for q in L) > max(Y): return False
    return any(_in(A, a[0] + (b[0] - a[0]) * t / 40, a[1] + (b[1] - a[1]) * t / 40) for a, b in zip(L, L[1:]) for t in range(41))
def of(p):
    """The county page that a place belongs to, if there is one."""
    end = p['pl'].split(',')[-1].strip()
    return next((c for c in all_() if end in c['ends']), None)
def groups(c):
    P = [p for p in G['places'] if p['pl'].split(',')[-1].strip() in c['ends']]; g = [[BY[i] for i in x['ids'] if i in BY] for x in c['groups']]; named = {i for x in c['groups'] for i in x['ids']}
    mid = [(sum(p['lat'] for p in x) / len(x), sum(p['lon'] for p in x) / len(x)) for x in g]
    for p in P:
        if p['id'] not in named: g[min(range(len(g)), key=lambda n: (mid[n][0] - p['lat']) ** 2 + ((mid[n][1] - p['lon']) * .63) ** 2)].append(p)
    return g
KINDS = (('haunt', 'Hauntings', '#a9d8d2'), ('folk', 'Folklore', '#a3cf7a'), ('strange', 'Strange places', '#ff9a62'), ('stones', 'Stones and tombs', '#e8c868'), ('ley', 'Ley lines', '#cfba5c'), ('road', 'Old roads', '#b99bd8'), ('crop', 'Crop circles', '#f0d27a'))
def themap(c, S, g, T):
    """The same map as the front page (js/light.js), kept to the county. js/county.js draws it."""
    box = lambda P: [round(v, 4) for v in (min(p['lon'] for p in P), min(p['lat'] for p in P), max(p['lon'] for p in P), max(p['lat'] for p in P))]
    whole = box([p for x in g for p in x]); trails = ([c['trail']] if c['trail'] else []) + c['trails']
    if c.get('plain'):   # the whole of the county, unless its places are all in one corner of it, as they are in Edinburgh
        B = bulk(S['area']); X = [q[0] for r in B for q in r]; Y = [q[1] for r in B for q in r]
        if whole[2] - whole[0] > .2 * (max(X) - min(X)): whole = [round(v, 4) for v in (min(whole[0], *X), min(whole[1], *Y), max(whole[2], *X), max(whole[3], *Y))]
    m = lambda la: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(la) / 2))); tall = round(max(310, min(440, 346 * (m(whole[3]) - m(whole[1])) / (whole[2] - whole[0]) + 96)))   # on a phone the map is as tall as the county needs, and no taller
    data = dict(ends=c['ends'], lines=c['lines'], ids=[p["id"] for x in g for p in x], box=whole, groups=[box(x) for x in g], trails=trails, area=S['area'])
    mine = lambda pl: pl.split(',')[-1].strip() in c['ends']; L = {l['id']: l['k'] in ('road', 'path') for l in G['leys']}   # only what the county has goes in the key
    has = {p['k'] for x in g for p in x} | ({'haunt'} if any(mine(h[7]) for h in G['haunts']) else set()) | ({'stones'} if any(mine(a[7]) for a in J('data/ancient.json')) else set()) | {'road' if L[i] else 'ley' for i in c['lines'] if i in L} | ({'crop'} if any(mine(x[3]) for x in J('data/crops.json')['c']) else set())
    kinds = ''.join(f'<button type="button" class="kd" data-k="{k}" aria-pressed="false" style="--c:{col}"><i class="lt {"ley" if k in ("ley", "road") else k}"></i>{n}</button>' for k, n, col in KINDS if k in has)
    return f'''<div class="co-map" id="comap" style="--h:{tall}px"><picture id="costill"><source media="(min-width:700px)" srcset="img/map_{c["id"]}_w.webp"><img src="img/map_{c["id"]}.webp" alt="A map of {e(c["n"])} at night, with a light on every haunted and strange place, and the old roads between them" fetchpriority="high"></picture><div id="map" role="region" aria-label="A map of {e(c["n"])}"></div><button type="button" class="co-all" id="coall" hidden>&larr; All of {e(c["n"])}</button><button type="button" class="co-big" id="cobig" aria-label="Fill the screen with the map"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="o" d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/><path class="x" d="M5 5l14 14M19 5L5 19"/></svg></button><div class="co-card" id="cocard" aria-live="polite" hidden></div></div>
<div class="co-key" id="cokinds" role="group" aria-label="Show one kind of thing on the map">{kinds}</div>
<script type="application/json" id="codata">{json.dumps(data, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>'''
def page(c):
    S = J(f'content/counties/{c["id"]}.shape.json'); g = groups(c); url = f'counties/{c["id"]}/'; P = [p for x in g for p in x]; T = {t['id']: t for t in J('data/trails.json')}; L = {l['id']: l for l in G['leys']}
    card = lambda p: f'<li><a href="places/{p["u"]}/" data-p="{p["id"]}">{pic(p["im"])}<span class="sh"></span><span class="tx"><b>{e(p["n"])}</b><small>{e(re.sub(", (" + "|".join(c["ends"]) + ")$", "", p["pl"]))}</small><small>{e(p["tag"])}</small></span></a></li>'
    secs = ''.join(f'<section class="co-g" id="g{n}"><div class="rowhead"><h2>{e(x["n"])}</h2>{"" if c.get("plain") else f'<button type="button" class="co-on" data-g="{n}">On the map</button>'}</div><ol class="reel">{"".join(card(p) for p in g[n])}</ol></section>' for n, x in enumerate(c['groups']))
    t = T.get(c['trail']); st = [BY[i] for i in t['stops']] if t else []
    trip = '' if not t else f'''<section class="co-trip"><h2>A day out: {e(t["n"].split(": ")[-1])}</h2><p>{e(t["intro"])}</p><ol class="co-stops">{"".join(f'<li><a href="places/{p["u"]}/" data-p="{p["id"]}"><img loading="lazy" src="img/{p["im"]["f"]}_t.jpg" alt=""' + (f' style="object-position:{p["im"]["p"]}"' if p["im"].get("p") else '') + f'><span>{e(p["n"])}</span></a></li>' for p in st)}</ol><p class="co-go"><a class="btn go" href="plan.html#from={t["id"]}" data-from="{t["id"]}">Make this a road trip</a><button type="button" class="co-on" data-t="{t["id"]}">See it on the map</button>{"".join(f'<a href="trails.html#{i}">Another day out: {e(T[i]["n"].split(": ")[-1])}</a>' for i in c["trails"])}</p></section>'''
    tale = ''.join(f'<a class="tale" href="story-{s["id"]}.html"><img loading="lazy" src="img/{s["img"]}.jpg" alt=""><span><small>Fireside tale</small><b>{e(s["n"])}</b><em>{e(s["tag"])}</em><i>Read the tale</i></span></a>' for s in G['stories'] if s['id'] in c['tales'])
    import customs; tale += ''.join(customs.card(x) for x in customs.all_() if any(p['id'] == x['event']['place'] for p in P))
    first = lambda s: re.split(r'(?<=[.!?])\s+(?=[A-Z])', s)[0]
    fold = lambda n, k, body: f'<details><summary><h2>{n}</h2><small>{k}</small></summary>{body}</details>'
    def ways(n, road):
        X = [i for i in c['lines'] if i in L and (L[i]['k'] in ('road', 'path')) == road]
        return fold(n, len(X), '<ul class="co-lines">' + ''.join(f'<li><a href="index.html#l-{i}"><b>{e(L[i]["n"])}</b><span>{e(first(L[i]["note"]))}</span></a></li>' for i in X) + '</ul>') if X else ''
    ids = {p['id'] for p in P}; C = sorted((x for x in J('content/calendar.json') if x['link'] in ids and x['kind'] != 'was'), key=lambda x: (x['month'], x['day']))
    nights = '<section class="co-n"><h2>Nights and gatherings</h2><ul class="cal">' + ''.join(f'<li data-k="{x["kind"]}"><a href="places/{BY[x["link"]]["u"]}/" data-p="{x["link"]}"><span class="cd">{e(x["label"])}</span><b>{e(BY[x["link"]]["n"])}</b><small>{e(BY[x["link"]]["pl"])}</small><span>{e(x["text"])}</span></a></li>' for x in C) + '</ul></section>' if C else ''
    mine = lambda pl: pl.split(',')[-1].strip() in c['ends']; it = lambda u, n, pl, s: f'<li><b><a href="index.html#{u}">{e(n)}</a></b><span class="pl2">{e(pl[0].upper() + pl[1:])}</span> {e(s)}</li>'
    more = [it('s-' + h[6], h[2], h[7], h[3]) for h in G['haunts'] if mine(h[7])] + [it('a-' + a[6], a[2], a[7], a[4]) for a in J('data/ancient.json') if mine(a[7])]
    crops = [f'<li><a href="index.html#c-{x[0]},{x[1]}"><b>{e(x[2])}</b><span>{"Photographs of the one" if any(len(q) > 2 and q[2] for q in x[5]) else "The one"} from {e(" and ".join(q[0] for q in x[5]))}</span></a></li>' for x in J('data/crops.json')['c'] if mine(x[3])]
    lines = '<section class="acc co-acc">' + ways('Old roads', True) + ways('Ley lines', False) + (fold('More hauntings', len(more), '<ul class="srcs">' + ''.join(more) + '</ul>') if more else '') + (fold('Crop circles', len(crops), '<ul class="co-lines">' + ''.join(crops) + '</ul>') if crops else '') + '</section>'
    where = {'@type': 'AdministrativeArea', 'name': c['n'], 'containedInPlace': {'@type': 'Country', 'name': c['nat']}}
    ld = head.ld({'@type': 'CollectionPage', '@id': head.SITE + url, 'url': head.SITE + url, 'name': c['title'], 'description': c['desc'], 'inLanguage': 'en-GB', 'isPartOf': head.HOME, 'about': where, 'mainEntity': {'@type': 'ItemList', 'numberOfItems': len(P), 'itemListElement': [{'@type': 'ListItem', 'position': n, 'name': p['n'], 'url': head.SITE + f'places/{p["u"]}/'} for n, p in enumerate(P, 1)]}}, head.trail(('Places', 'places.html'), (c['n'], url)))
    im = next(p['im'] for p in G['places'] if p['im']['f'] == c['img']); h = head.head(url, f'Haunted places in {c["n"]}', c['desc'], c['img'], f'{next(p["n"] for p in G["places"] if p["im"]["f"] == c["img"])}, {c["n"]}').replace('content="1200"', f'content="{im["w"]}"').replace('content="630"', f'content="{im["h"]}"')
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(c["title"])}</title>
<meta name="description" content="{e(c["desc"])}">
<meta name="theme-color" content="#0d100f">
{h}{ld}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Spectral:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link href="css/base.css" rel="stylesheet">
<link href="css/read.css" rel="stylesheet">
<link rel="preconnect" href="https://tiles.openfreemap.org" crossorigin>
<link href="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet" media="print" onload="this.media='all'">
<link href="css/county.css" rel="stylesheet">
</head>
<body class="page" data-page="places" data-back="{e(c["n"])}">
<main>
<section class="view co"><div class="wrap">
<p class="co-back"><a href="places.html">&larr; Places</a></p>
<h1>{e(c["n"])}</h1>
<p class="co-count">{len(P)} haunted and strange places</p>
<div class="co-top"><p class="co-lead{" plain" if c.get("plain") else ""}">{e(c["open"][0])}</p>
<div class="co-mapw">{themap(c, S, g, T)}</div>{'<div class="co-open">' + "".join(f"<p>{e(x)}</p>" for x in c["open"][1:]) + "</div>" if c["open"][1:] else ""}</div>
{trip}{secs}{tale}{nights}{lines}
<p class="onward"><a href="places.html">See every place</a></p>
<p class="cred">The outline of {e(c["n"])}: {e(S["credit"][0].lower() + S["credit"][1:])}.</p>
</div></section>
</main>
{head.NOSCRIPT}
<script src="js/pics.js"></script>
<script src="js/ui.js"></script>
<script src="js/nav.js"></script>
<script src="js/trips.js"></script>
<script src="js/account.js"></script>
<script src="js/featured.js"></script>
<script src="js/mist.js"></script>
<script src="js/light.js"></script>
<script src="js/county.js"></script>
</body>
</html>
'''
def write():
    for c in all_(): os.makedirs(f'counties/{c["id"]}', exist_ok=True); open(f'counties/{c["id"]}/index.html', 'w', encoding='utf8').write(page(c))
    return len(all_())
