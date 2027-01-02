"""The suggested trips and the themes: content/themes.json. On the page, one with "near" is a suggested trip, which can be taken whole, and one without is a theme, which is picked from (James, 27 December, 15:19). In the files they are all themes.
 Writes data/themes.json, which the Trips page and "Find a theme" read, and a page for each one, themes/<id>/index.html. Run by build.py, after places.py.
A theme is a way into a trip and never a trip itself: somebody takes whichever of its places they like. "near" is on the ones whose places are close enough to do together. "order" is on the ones whose places are in the order you'd come to them, and those have a line between them on the map. The numbers on the map are the numbers in the list."""
import html, json, math, os, re, shutil
import head
from places import G, BY, e, pic
J = lambda f: json.load(open(f, encoding='utf8'))
def miles(a, b): return math.hypot((a['lat'] - b['lat']) * 69.1, (a['lon'] - b['lon']) * 69.1 * math.cos(math.radians((a['lat'] + b['lat']) / 2)))
def all_():
    T = J('content/themes.json')
    for t in T: t['P'] = [BY[i] for i in t['places'] if i in BY]; t['bed'] = any(p['g'][3] == 3 for p in t['P'])
    return T
many = lambda n: f'{n} place{"" if n == 1 else "s"}'
def facts(t): return many(len(t['P'])) + ' &middot; ' + (e(t['time'][0].lower() + t['time'][1:]) if t.get('time') else 'all over the country')
def tile(t, big=''): return f'<li{big}><a href="themes/{t["id"]}/">{pic(BY[t["img"]]["im"], wide=bool(big))}<b>{e(t["n"])}</b>' + (f'<span>{e(t["line"])}</span>' if big else '') + f'<small>{facts(t) if big else many(len(t["P"]))}</small></a></li>'
def front(near):
    """The few on the Trips page: the suggested trips with one of them large, and the themes in a row."""
    F = sorted((t for t in all_() if t.get('front') and bool(t.get('near')) == near), key=lambda t: t['front']); return '<ul class="th-tiles">' + ''.join(tile(t, ' class="w"' if near and not n else '') for n, t in enumerate(F)) + '</ul>'
def row(t): im = BY[t['img']]['im']; return f'<li><a href="themes/{t["id"]}/"><img loading="lazy" src="img/{im["f"]}_t.jpg" alt=""' + (f' style="object-position:{im["p"]}"' if im.get('p') else '') + f'><span><b>{e(t["n"])}</b><i>{e(t["line"])}</i><small>{facts(t)}</small></span></a></li>'
def rows(T): return '<ul class="th-rows">' + ''.join(row(t) for t in T) + '</ul>'
def of(ids):
    """The themes to go on a county's page: the ones you can do together, with two or more of their places in it."""
    return [t for t in all_() if t.get('near') and sum(p['id'] in ids for p in t['P']) >= 2]
def data():
    out = []
    for t in all_():
        im = BY[t['img']]['im']; out.append({k: t[k] for k in ('id', 'n', 'line', 'near', 'time', 'tags', 'order') if t.get(k)} | dict(ids=[p['id'] for p in t['P']], im=dict(f=im['f'], **({'p': im['p']} if im.get('p') else {})), **({'bed': 1} if t['bed'] else {})))
    json.dump(out, open('data/themes.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
SCRIPTS = ('js/pics.js', 'js/ui.js', 'js/nav.js', 'js/grades.js', 'js/trips.js', 'js/diary.js', 'js/account.js', 'js/entry.js', 'js/order.js', 'js/light.js', 'js/threads.js', 'js/tripmap.js', 'js/panel.js', 'js/pickmap.js', 'js/theme.js')
def place(p, n, at='places'):
    ph = f'<img loading="lazy" src="img/{p["im"]["f"]}_t.jpg" alt=""' + (f' style="object-position:{p["im"]["p"]}"' if p['im'].get('p') else '') + '>' if p.get('im') else f'<i class="glyph {p["k"]}"></i>'
    return f'<li id="s-{p["id"]}"><a class="op" href="{at}/{p["u"]}/" data-open="{p["id"]}"><span class="ph">{ph}</span><span class="tx"><b><i class="tn">{n}</i>{e(p["n"])}</b><span class="pl">{e(p["pl"])}</span><span class="tg">{e(p["tag"])}</span>' + ('<span class="priv">Private. Leave it be</span>' if p.get('shut') or (p['g'][0] and p['g'][3] == 0) else '') + f'<span class="rd">Read about it</span></span></a><button type="button" class="add" data-add="{p["id"]}">Add</button></li>'
def page(t, by=BY, land=''):
    """land is another country, whose places aren't in the lists here (japan() below). Its pages are kept away from search engines."""
    P = t['P']; url = f'themes/{t["id"]}/'; im = by[t['img']]['im']; title = t['title'] if t.get('title') else f'{t["n"]}: ' + ('haunted places to visit' if t.get('near') else 'haunted places in Britain and Ireland'); desc = t['line'] + '. ' + ('A haunted road trip with ' if t.get('near') else '') + many(len(P)) + (' to choose from.' if t.get('near') else ' in Britain and Ireland to put on a haunted road trip.')
    h = head.head(url, html.escape(t['n'], False), e(desc), im['f'], f'{by[t["img"]]["n"]}, {by[t["img"]]["pl"]}').replace('content="1200"', f'content="{im["w"]}"').replace('content="630"', f'content="{im["h"]}"')
    ld = head.ld({'@type': 'CollectionPage', '@id': head.SITE + url, 'url': head.SITE + url, 'name': t['n'], 'description': desc, 'inLanguage': 'en-GB', 'isPartOf': head.HOME, 'mainEntity': {'@type': 'ItemList', 'numberOfItems': len(P), 'itemListElement': [{'@type': 'ListItem', 'position': n, 'name': p['n'], 'url': head.SITE + f'places/{p["u"]}/'} for n, p in enumerate(P, 1)]}}, head.trail(('Trips', 'plan.html'), ('Suggested trips and themes', 'themes.html'), (t['n'], url)))
    if land: ld = '<meta name="robots" content="noindex, nofollow">\n'; h = re.sub(r'<link rel="canonical"[^>]*>\n?', '', h)
    back = 'plan.html#choose=themes' if land else 'themes.html'
    full = html.escape(title, False) + (' | ' + head.NAME if len(title) + len(head.NAME) + 3 <= 60 else '')
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{full}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#0d100f">
{h}{ld}
<link href="css/base.css" rel="stylesheet">
<link href="css/read.css" rel="stylesheet">
<link rel="preconnect" href="https://tiles.openfreemap.org" crossorigin>
<link href="css/trip.css" rel="stylesheet">
<link href="css/themes.css" rel="stylesheet">
</head>
<body class="page" data-page="theme" data-back="{e(t["n"])}" data-theme="{t["id"]}"{f' data-land="{land}"' if land else ""}>
<main>
<section class="view"><div class="wrap">
<p class="th-back"><a href="{back}">&larr; Suggestions</a></p>
<div class="th-two"><div class="th-l"><div class="eyebrow">{"a suggested trip" if t.get("near") else "a theme"}</div><h1>{e(t["n"])}</h1><p class="th-facts">{facts(t)}</p></div>
<div class="th-map" id="thmap"><div class="tp-map" id="tmap" role="region" aria-label="A map of the places"></div><button type="button" class="th-fs" id="thfs" hidden>Open the map</button><div class="pk-card" id="pkcard" aria-live="polite" hidden></div><p class="cred tp-mapcred">Map: <a href="https://openfreemap.org" rel="noopener">OpenFreeMap</a>, <a href="https://www.openmaptiles.org/" rel="noopener">OpenMapTiles</a>, <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a></p></div>
<div class="th-m"><p class="th-open">{e(t["open"])}</p>
<div class="th-ph"><h2>The places</h2><button type="button" id="thall" hidden></button></div><ol class="pl-add" id="add">{"".join(place(p, n, land or "places") for n, p in enumerate(P, 1))}</ol><p class="pl-quiet"><a href="{back}">More suggestions</a><a href="plan.html#choose" id="thany">{"Choose from everywhere in " + land.title() if land else "Choose from everywhere"}</a></p></div>
<div class="th-side" id="side"></div><button type="button" class="pn-go" id="thtake" hidden>Make this a trip</button></div>
</div></section>
</main>
{head.NOSCRIPT}
''' + ''.join(f'<script src="{s}"></script>\n' for s in SCRIPTS) + '</body>\n</html>\n'
def faults():
    """For check.py: what is wrong with content/themes.json, and what might be."""
    E, W, seen = [], [], set()
    for t in J('content/themes.json'):
        i = t.get('id', '?')
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', i) or i in seen: E.append(f'theme {i}: its id is its address, so it has to be plain and nobody else\'s')
        seen.add(i); E += [f'theme {i}: no {k}' for k in ('n', 'line', 'open', 'img', 'places') if not t.get(k)] + [f'theme {i}: no place called {x}' for x in t.get('places', []) if x not in BY]
        if t.get('img') not in BY or not BY[t['img']].get('im'): E.append(f'theme {i}: {t.get("img")} has no picture')
        if len(set(t.get('places', []))) != len(t.get('places', [])): E.append(f'theme {i}: a place is in it twice')
        if len(t.get('places', [])) < 3: E.append(f'theme {i}: has fewer than three places')
        if len(t.get('places', [])) > 24: W.append(f'theme {i}: more places than a trip can hold')
        P = [BY[x] for x in t.get('places', []) if x in BY]
        if t.get('near') and (far := max((miles(a, b) for a in P for b in P), default=0)) > 95: W.append(f'theme {i}: is marked near, and its places are {round(far)} miles apart')
        if t.get('near') and not (t.get('time') and t.get('tags')): E.append(f'theme {i}: needs a time and its tags')
    return E, W
def japan(v):
    """The suggested trips in Japan, from "trips" in content/visit/chigasaki.json. Called by visit.py, once Japan's list is made. On the test site only."""
    by = {p['id']: p for p in J('data/visit/japan-list.json')['places']}; out = []
    for p in by.values():
        if p.get('im'): p['im'] = J(f'data/visit/more/{p["id"]}.json')['im']
    for t in v.get('trips', []):
        lost = [i for i in t['places'] + [t['img']] if i not in by]; assert not lost, f'{t["id"]}: no such place in Japan as {lost}'
        assert t['id'].startswith('japan-'), f'{t["id"]}: a trip in Japan has an address that begins japan-'
        t = dict(t, P=[by[i] for i in t['places']]); im = by[t['img']]['im']; out.append({k: t[k] for k in ('id', 'n', 'line', 'near', 'time', 'tags', 'order') if t.get(k)} | dict(ids=t['places'], im={k: im[k] for k in ('f', 'p') if im.get(k)}))
        os.makedirs(f'themes/{t["id"]}', exist_ok=True); open(f'themes/{t["id"]}/index.html', 'w', encoding='utf8').write(page(t, by, 'japan'))
    json.dump(out, open('data/visit/japan-themes.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
def write():
    data(); T = all_(); keep = {t['id'] for t in T}
    for d in os.listdir('themes') if os.path.isdir('themes') else []:
        if d not in keep: shutil.rmtree('themes/' + d)
    for t in T: os.makedirs(f'themes/{t["id"]}', exist_ok=True); open(f'themes/{t["id"]}/index.html', 'w', encoding='utf8').write(page(t))
    return len(T)
