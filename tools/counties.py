"""One page for each county that has a file in content/counties/: counties/<id>/index.html. Everything on it but the opening is made from what is on the map, so a new place turns up by itself, in the group it is nearest to until somebody puts it in one by name. Run by build.py, after places.py."""
import glob, html, json, math, os, re
import head
from places import G, BY, e, pic
J = lambda f: json.load(open(f, encoding='utf8'))
def all_(): return [J(f) for f in sorted(glob.glob('content/counties/*.json')) if not f.endswith('.shape.json')]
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
def svg(c, S, g):
    kx, top = S['k']; at = lambda lon, lat: (lon * kx, (top - lat) * 111.32); P = [p for x in g for p in x]; xy = {p['id']: at(p['lon'], p['lat']) for p in P}
    X = [a for a, _ in xy.values()]; Y = [b for _, b in xy.values()]; box = lambda ids, pad: (min(xy[i][0] for i in ids) - pad, min(xy[i][1] for i in ids) - pad, max(xy[i][0] for i in ids) + pad, max(xy[i][1] for i in ids) + pad)
    a = box(xy, 7); w, h = a[2] - a[0], a[3] - a[1]; L = {l['id']: l for l in G['leys']}
    line = lambda l: 'M' + 'L'.join('%.2f %.2f' % at(*q[:2]) for q in l['ll'])
    roads = ''.join(f'<path class="{"rd" if L[i]["k"] == "road" else "ly"}" d="{line(L[i])}"/>' for i in c['lines'] if i in L)
    towns = ''.join(f'<g class="tw" data-x="{x:.2f}" data-y="{y:.2f}" transform="translate({x:.2f} {y:.2f})"><circle r=".55"/><text x="{1.3 if s == "r" else -1.3}" y=".95" text-anchor="{"start" if s == "r" else "end"}">{e(n)}</text></g>' for n, lo, la, s in c['towns'] for x, y in [at(lo, la)])
    dots = ''.join(f'<a class="dt {p["k"]}" href="places/{p["u"]}/" data-id="{p["id"]}" data-g="{n}" data-x="{xy[p["id"]][0]:.2f}" data-y="{xy[p["id"]][1]:.2f}" transform="translate({xy[p["id"]][0]:.2f} {xy[p["id"]][1]:.2f})" aria-label="{e(p["n"])}"><circle class="hit" r="4.2"/><circle class="gl" r="3.4" style="animation-delay:-{(k * 1.37) % 5:.1f}s"/><circle class="co" r=".85"/><text>{e(c.get("short", {}).get(p["id"], p["n"]))}</text></a>' for n, x in enumerate(g) for k, p in enumerate(x))
    boxes = json.dumps([[round(v, 2) for v in a]] + [[round(v, 2) for v in box([p['id'] for p in x], 3.4)] for x in g])
    return f'''<div class="co-map" id="comap" data-box="{e(boxes)}"><svg viewBox="{a[0]:.2f} {a[1]:.2f} {w:.2f} {h:.2f}" preserveAspectRatio="xMidYMid slice" role="group" aria-label="A map of {e(c["n"])} with its haunted and strange places">
<defs><radialGradient id="cg"><stop offset="0" stop-color="currentColor" stop-opacity=".85"/><stop offset=".3" stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient><linearGradient id="cl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2723"/><stop offset="1" stop-color="#25342e"/></linearGradient></defs>
<path class="sh3" d="{S["area"]}"/><path class="sh2" d="{S["area"]}"/><path class="land" d="{S["land"]}"/><path class="old" d="{S["old"]}"/><path class="area" d="{S["area"]}"/>{roads}{towns}{dots}</svg></div>'''
def page(c):
    S = J(f'content/counties/{c["id"]}.shape.json'); g = groups(c); url = f'counties/{c["id"]}/'; P = [p for x in g for p in x]; T = {t['id']: t for t in J('data/trails.json')}; L = {l['id']: l for l in G['leys']}
    card = lambda p: f'<li><a href="places/{p["u"]}/" data-p="{p["id"]}">{pic(p["im"])}<span class="sh"></span><span class="tx"><b>{e(p["n"])}</b><small>{e(re.sub(", (" + "|".join(c["ends"]) + ")$", "", p["pl"]))}</small><small>{e(p["tag"])}</small></span></a></li>'
    secs = ''.join(f'<section class="co-g" id="g{n}"><h2>{e(x["n"])}</h2><ol class="reel">{"".join(card(p) for p in g[n])}</ol></section>' for n, x in enumerate(c['groups']))
    chips = '<div class="fchips" id="cochips" role="group" aria-label="Part of the map"><button type="button" data-g="-1" aria-pressed="true">All of ' + e(c['n']) + '</button>' + ''.join(f'<button type="button" data-g="{n}" aria-pressed="false">{e(x["s"])}</button>' for n, x in enumerate(c['groups'])) + '</div>'
    t = T[c['trail']]; st = [BY[i] for i in t['stops']]
    trip = f'''<section class="co-trip"><h2>A day out: {e(t["n"].split(": ")[-1])}</h2><p>{e(t["intro"])}</p><ol class="co-stops">{"".join(f'<li><a href="places/{p["u"]}/" data-p="{p["id"]}"><img loading="lazy" src="img/{p["im"]["f"]}_t.jpg" alt=""' + (f' style="object-position:{p["im"]["p"]}"' if p["im"].get("p") else '') + f'><span>{e(p["n"])}</span></a></li>' for p in st)}</ol><p class="co-go"><a class="btn go" href="plan.html#from={t["id"]}" data-from="{t["id"]}">Make this a road trip</a>{"".join(f'<a href="trails.html#{i}">Another day out: {e(T[i]["n"].split(": ")[-1])}</a>' for i in c["trails"])}</p></section>'''
    tale = ''.join(f'<a class="tale" href="story-{s["id"]}.html"><img loading="lazy" src="img/{s["img"]}.jpg" alt=""><span><small>Fireside tale</small><b>{e(s["n"])}</b><em>{e(s["tag"])}</em><i>Read the tale</i></span></a>' for s in G['stories'] if s['id'] in c['tales'])
    first = lambda s: re.split(r'(?<=[.!?])\s+(?=[A-Z])', s)[0]
    kind = dict(ley='Ley', long='Long line', built='Built alignment', sky='Sun line', path='Corpse road', road='Old road')
    lines = '<section class="co-l"><h2>Old roads and ley lines</h2><ul class="co-lines">' + ''.join(f'<li><a href="index.html#l-{i}"><b>{e(L[i]["n"])}</b><small>{kind[L[i]["k"]]}</small><span>{e(first(L[i]["note"]))}</span></a></li>' for i in c['lines'] if i in L) + '</ul></section>'
    ids = {p['id'] for p in P}; C = sorted((x for x in J('content/calendar.json') if x['link'] in ids and x['kind'] != 'was'), key=lambda x: (x['month'], x['day']))
    nights = '<section class="co-n"><h2>Nights and gatherings</h2><ul class="cal">' + ''.join(f'<li data-k="{x["kind"]}"><a href="places/{BY[x["link"]]["u"]}/" data-p="{x["link"]}"><span class="cd">{e(x["label"])}</span><b>{e(x["where"])}</b><span>{e(x["text"])}</span></a></li>' for x in C) + '</ul></section>' if C else ''
    H = [h for h in G['haunts'] if h[6] in c['haunts']]; more = '<section class="co-l"><h2>More hauntings</h2><ul class="srcs">' + ''.join(f'<li><b><a href="index.html#s-{h[6]}">{e(h[2])}</a></b><span class="pl2">{e(h[7][0].upper() + h[7][1:])}</span> {e(h[3])}</li>' for h in H) + '</ul></section>' if H else ''
    where = {'@type': 'AdministrativeArea', 'name': c['n'], 'containedInPlace': {'@type': 'Country', 'name': c['nat']}}
    ld = head.ld({'@type': 'CollectionPage', '@id': head.SITE + url, 'url': head.SITE + url, 'name': c['title'], 'description': c['desc'], 'inLanguage': 'en-GB', 'isPartOf': head.HOME, 'about': where, 'mainEntity': {'@type': 'ItemList', 'numberOfItems': len(P), 'itemListElement': [{'@type': 'ListItem', 'position': n, 'name': p['n'], 'url': head.SITE + f'places/{p["u"]}/'} for n, p in enumerate(P, 1)]}}, head.trail(('Places', 'places.html'), (c['n'], url)))
    im = next(p['im'] for p in G['places'] if p['im']['f'] == c['img']); h = head.head(url, f'Haunted places in {c["n"]}', c['desc'], c['img'], f'{next(p["n"] for p in G["places"] if p["im"]["f"] == c["img"])}, {c["n"]}').replace('content="1200"', f'content="{im["w"]}"').replace('content="630"', f'content="{im["h"]}"')
    cards = {p['id']: [p['n'], p['pl'], p['tag'], p['im']['f'], p['im'].get('p', ''), p['u']] for p in P}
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
<link href="css/county.css" rel="stylesheet">
</head>
<body class="page" data-page="places" data-back="{e(c["n"])}">
<main>
<section class="view co"><div class="wrap">
<p class="co-back"><a href="places.html">&larr; Places</a></p>
<h1>{e(c["n"])}</h1>
<div class="co-top"><p class="co-lead">{e(c["open"][0])}</p>
<div class="co-mapw">{chips}{svg(c, S, g)}<div class="co-card" id="cocard" aria-live="polite"><p>Tap a light to see what's there.</p></div><p class="cred">{e(S["credit"])}</p></div><div class="co-open">{"".join(f"<p>{e(x)}</p>" for x in c["open"][1:])}</div></div>
{trip}{secs}{tale}{nights}{lines}{more}
<p class="onward"><a href="places.html">See every place</a></p>
</div></section>
</main>
{head.NOSCRIPT}
<script type="application/json" id="codata">{json.dumps(cards, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>
<script src="js/pics.js"></script>
<script src="js/ui.js"></script>
<script src="js/nav.js"></script>
<script src="js/trips.js"></script>
<script src="js/account.js"></script>
<script src="js/county.js"></script>
</body>
</html>
'''
def write():
    for c in all_(): os.makedirs(f'counties/{c["id"]}', exist_ok=True); open(f'counties/{c["id"]}/index.html', 'w', encoding='utf8').write(page(c))
    return len(all_())
