"""The two ends of the crossing, as places to go round in Second sight: visit-chigasaki.html and visit-dover.html, what they fetch (data/visit/), and the pages of the places in Japan (japan/). A pilot, on the test site only: nothing links to any of it from the rest of the site, and every page tells search engines to stay away. Run by build.py. How it works is in ADDING.md, "Going round from a chair".

Each end is one file in content/visit/. One in the isles (`from: veil`) takes its places from data/veil.json, for so many miles round its door. One abroad has its own, with its words in ID-1.md, ID-2.md and its pictures in ID-pictures.json. None of them goes in data/guide.json or data/veil.json, so they're never counted, listed or searched with the places here."""
import glob, html, json, math, os, re, shutil
import head
e = lambda s: html.escape(str(s), quote=True); J = lambda f: json.load(open(f, encoding='utf8')); out = lambda f, d: json.dump(d, open(f, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
KIND = dict(haunt='Haunting', stones='Old stones', strange='Strange place', folk='Folklore'); HEADS = [('haunt', 'Hauntings'), ('folk', 'Folklore'), ('strange', 'Strange places'), ('stones', 'Old stones')]
def few(t):
    o = ''
    for z in re.findall(r'[^.!?]+[.!?]+["\u201d\u2019\']?\s*', t.split('\n\n')[0]) or [t]:
        if o and len(o + z) > 210: break
        o += z
    return o.strip()
def words(i):
    W = {}
    for f in sorted(glob.glob(f'content/visit/{i}-[0-9].md')):
        for k, t in re.findall(r'^# (\S+)\n(.*?)(?=^# |\Z)', open(f, encoding='utf8').read(), re.M | re.S):
            tag = re.search(r'^\*(.+)\*$', t, re.M); see = re.search(r'^~(.+)$', t, re.M); W[k] = dict(tag=tag and tag[1], see=see and see[1], text=[q.strip() for q in re.sub(r'^(\*.+\*|~.+)$', '', t, flags=re.M).strip().split('\n\n')])
    return W
slug = lambda n: re.sub(r'[^a-z0-9]+', '-', n.lower().replace("'", '')).strip('-')
def far(a, b): return math.hypot((a[0] - b[0]) * 69.05, (a[1] - b[1]) * 69.17 * math.cos(math.radians(a[0])))
def japan(v):
    W = words(v['id']); I = J(f'content/visit/{v["id"]}-pictures.json'); P = []; G = {}; Q = {}; L = []; QL = {}
    for p in v['places']:
        i, k, la, lo, led, n, jp, pl, w, g, near, up, hi = (p + [None] * 5)[:13]; t = W[i]; im = (I.get(i) or [None])[0]
        P.append({x: y for x, y in dict(id=i, u=slug(n), n=n, pl=pl, k=k, lat=la, lon=lo, led=led, g=g or ['', '', 0, 0], near=near, up=up, hi=hi, href=f'{MAP}#p-{i}', jp=jp, tag=t['tag'], noway=1 if i in v.get('noway', {}) else None, shut=1 if len(v.get('noway', {}).get(i, [])) > 1 else None).items() if y is not None}); Q[i] = dict(tag=t['tag'], story=t['see'] + '\n\n' + few(t['text'][0]), g=g or ['', '', 0, 0], **({'im': dict(f=im['f'])} if im else {}))
        if w: G[i] = w
    for i, k, n, jp, ll in v['lines']: L.append(dict(id=i, n=n, k=k, ll=[[b, a] for a, b in ll], href=f'{MAP}#l-{i}', jp=jp)); QL[i] = dict(note=W[i]['tag'], story=W[i]['text'])
    for i in QL: QL[i]['story'] = [W[i]['tag'] + '.\n\n' + few(W[i]['text'][0])]
    assert not set(W) - {'open'} - set(Q) - set(QL), 'words for a place that isn\u2019t in the file'
    first = [dict({k: x for k, x in q.items() if k not in ('tag', 'jp', 'noway', 'shut')}, g=['', 0, q['g'][2]]) for q in P]   # as veil() in build.py leaves them: the gradings come with the words, and a scan reads them from there
    out(f'data/visit/{v["id"]}.json', dict(g=dict(places=first, haunts=[], leys=[{k: x for k, x in l.items() if k != 'jp'} for l in L]), a=[], s=[], w=G, no=[])); out(f'data/visit/{v["id"]}-words.json', dict(p=Q, l=QL, s={}, h={}, a={}))
    chart(v, W, I, P, L); shutil.rmtree('japan', ignore_errors=True); pages(v, W, I); import themes; themes.japan(v)
MAP = 'map-japan.html'
def chart(v, W, I, P, L):
    """The map of Japan: index.html itself, with Japan's places in place of the ones here (window.ISLE, which js/pics.js, js/app.js and js/nav.js read). The same engine, lights, trays and bar. Its list is data/visit/japan-list.json, in the form of data/list.json, and each place's own file is in data/visit/more/, in the form of data/more/, so the tray needs nothing new. Never edited by hand."""
    here = {q['id'] for q in J('data/list.json')['places']}; clash = {q['id'] for q in P} & here; assert not clash, f'a place in Japan has the same id as one here: {clash}'
    os.makedirs('data/visit/more', exist_ok=True)
    B = v['books']; at = {q['id']: (q['lat'], q['lon']) for q in P}
    def pic(m): return {k: x for k, x in dict(f=m['f'], w=m['w'], h=m['h'], cap=m['cap'], a=m['cap'], c=m.get('c'), own=m.get('own')).items() if x}
    out('data/visit/japan-list.json', dict(places=[{k: x for k, x in dict(q, nat='Japan', era=q['g'][0], **({'im': dict(f=I[q['id']][0]['f'])} if I.get(q['id']) else {})).items() if k not in ('href', 'near', 'up', 'hi')} for q in P], haunts=[], glow=[[q['lon'], q['lat']] for q in P],
        leys=[dict(id=l['id'], n=l['n'], jp=l['jp'], k=l['k'], note=W[l['id']]['tag'], story=W[l['id']]['text'], who='', y=0, km=round(sum(far((a[1], a[0]), (b[1], b[0])) for a, b in zip(l['ll'], l['ll'][1:])) * 1.609, 1), ll=l['ll'], src=B[v['src'][l['id']].split()[0]], m=[], on=[]) for l in L], wdec=[], types=[], hero={}, crop=[], stories=[], cty=[], co={}))
    # for the planner: a town or a district by either of its names. The stations first, and then the districts that the places are in, each in the middle of its own
    T = [[t[0], t[3], t[2], t[1]] for t in v['towns']]; D = {}
    for q in P: D.setdefault(q['pl'].split(',')[0], []).append(q)
    out('data/visit/japan-towns.json', T + [[n, round(sum(q['lon'] for q in L_) / len(L_), 5), round(sum(q['lat'] for q in L_) / len(L_), 5), ''] for n, L_ in D.items() if n not in {t[0] for t in T} and not re.search(r'^(the|off|between) ', n)])
    for q in P:
        i = q['id']; im = I.get(i) or []; m = dict(story='\n\n'.join(W[i]['text']), rec='', visit=v['noway'][i][0] if i in v.get('noway', {}) else v['visit'][i], src=[B[x] for x in v['src'][i].split()], near=[[j, round(far(at[i], at[j]))] for j in sorted((j for j in at if j != i), key=lambda j: far(at[i], at[j]))[:6]])
        if im: m['im'] = dict(pic(im[0]), **({'x': [pic(x) for x in im[1:]]} if im[1:] else {}))
        out(f'data/visit/more/{i}.json', m)
    # it opens on the town, where nearly everything is: the few places further out are found by moving the map. Opened on all of them, the middle is one white blur
    N = [q for q in P if far(v['door'], (q['lat'], q['lon'])) < 1.5]; xs = [q['lon'] for q in N]; ys = [q['lat'] for q in N]
    # How far this map shows: the four main islands, Okinawa and the small islands close in. Its edge runs down the middle of the straits, and it's only a rough line to hide the mainland, not a border
    HOLE = [[122.6, 23.9], [124.5, 23.7], [128.5, 25.0], [131.6, 26.5], [131.6, 30.2], [136.0, 32.4], [140.6, 32.2], [141.5, 34.8], [142.6, 38.5], [144.5, 41.2], [146.3, 42.9], [145.9, 43.42], [145.42, 43.62], [145.37, 43.95], [145.42, 44.1], [145.45, 44.5], [143.8, 45.0], [141.9, 45.75], [140.7, 45.4], [139.0, 42.0], [138.7, 39.5], [136.2, 38.0], [134.0, 36.9], [131.2, 36.0], [130.0, 35.0], [129.45, 34.95], [129.0, 34.6], [128.9, 34.1], [128.3, 32.5], [128.8, 31.0], [129.2, 29.5], [127.0, 27.5], [126.0, 26.0], [123.3, 25.2], [122.6, 24.6], [122.6, 23.9]]
    my = lambda la: (1 - math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) / math.pi) / 2; cx = (sum(q['lon'] for q in P) / len(P) + 180) / 360; cy = my(sum(q['lat'] for q in P) / len(P)); fw = 6 / 360 / 2; fh = fw * 0.075 / 0.048   # the mist's picture: wide enough that it lies round a place for about as many miles as it does here, and the same shape as the one of these islands
    f = 'data/visit/japan-list.json'; J_ = J(f); J_['isle'] = dict(open=[[min(xs) - .01, min(ys) - .01], [max(xs) + .01, max(ys) + .01]], crowd=[10.6, 12.8, 8e-5, 5, 0.35]); out(f, J_)   # where the planner's map of it opens
    isle = dict(hole=HOLE, parts='boundary_state', crowd=[10.6, 12.8, 8e-5, 5, 0.35], fog=[round(x, 6) for x in (cx - fw, cx + fw, cy - fh, cy + fh)], door=[v['doorat'], f'crossing.html?from={v["id"]}', 'Cross to ' + v['toname']], isle='japan', name='Japan', town=v['short'], list='data/visit/japan-list.json', more='data/visit/more/', open=[[min(xs) - .01, min(ys) - .01], [max(xs) + .01, max(ys) + .01]], max=[[118, 20], [156, 50]], veil=f'visit-{v["id"]}.html')
    s = open('index.html', encoding='utf8').read(); s = re.sub(r'\?v=\w+', '', s)
    s = re.sub(r'<link rel="canonical".*?(?=<link rel="preconnect")', '<meta name="robots" content="noindex, nofollow">\n', s, flags=re.S); s = re.sub(r'<title>.*?</title>', '<title>The map of Japan | The Haunted Isles</title>', s); s = re.sub(r'<meta name="description"[^>]*>\n', '', s); s = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', '', s, flags=re.S)
    s = re.sub(r'<link rel="preload" as="fetch"[^>]*data/list\.json[^>]*>', f'<link rel="preload" as="fetch" fetchpriority="low" href="{isle["list"]}" crossorigin>', s)
    a = s.index('<div id="cover"'); b = s.index('<script src="js/featured.js"'); c = s.index('</script>', s.index('/* The cover:', b)) + 9; s = s[:a] + f'<script>window.ISLE={json.dumps(isle, separators=(",", ":"))};try{{sessionStorage.setItem("hi-cover","1")}}catch(e){{}}</script>\n' + s[b:s.index('<script>', b)] + s[c:]
    s = re.sub(r'<script>\s*/\* where the picture of the isles goes.*?</script>\n?', '', s, count=1, flags=re.S); assert 'HI_STILL' not in s.split('<body')[1], 'the picture of the isles is still on the map of Japan'
    k = 'if (location.hash.length < 2 || location.hash === "#map") { HI_STILL'; s = s.replace(k, 'if (0) { HI_STILL'); assert k not in s
    k = 'Search a place, a ghost, a county'; assert k in s; s = s.replace(k, 'Search a place or a ghost')
    open(MAP, 'w', encoding='utf8').write(s)
def home(v):
    """Only what's within so many miles, so that the phone fetches a few KB and not the whole country."""
    D = J('data/veil.json'); W = J('data/veil-words.json'); near = lambda la, lo: far(v['door'], (la, lo)) < v['miles']
    g = D['g']; P = [p for p in g['places'] if near(p['lat'], p['lon'])]; H = [h for h in g['haunts'] if near(h[1], h[0])]; L = [l for l in g['leys'] if any(near(q[1], q[0]) for q in l['ll'])]; A = [a for a in D['a'] if near(a[1], a[0])]; ids = {p['id'] for p in P} | {h[6] for h in H}
    lost = set(v['stops']) - ids; assert not lost, f'{v["id"]}: no such place as {lost}'
    out(f'data/visit/{v["id"]}.json', dict(g=dict(places=P, haunts=H, leys=L), a=A, s=[], w={k: x for k, x in D['w'].items() if k in ids}, no=D['no'])); out(f'data/visit/{v["id"]}-words.json', dict(p={p['id']: W['p'][p['id']] for p in P}, l={l['id']: W['l'][l['id']] for l in L}, s={}, h={h[6]: W['h'][h[6]] for h in H}, a={a[6]: W['a'][a[6]] for a in A}))
def second(v):
    """Second sight itself, opened at one end. It's veil.html with its own list of places to fetch first in place of the whole country's, and js/veil-visit.js. Never edited by hand."""
    s = open('veil.html', encoding='utf8').read(); s = re.sub(r'\?v=\w+', '', s); i = v['id']
    s = re.sub(r'<link rel="canonical".*?(?=<link rel="preconnect")', '<meta name="robots" content="noindex, nofollow">\n', s, flags=re.S); s = re.sub(r'<title>.*?</title>', f'<title>{e(v["name"])}, in Second sight</title>', s); s = re.sub(r'<meta name="description"[^>]*>\n', '', s)
    s = s.replace('data/veil.json', f'data/visit/{i}.json').replace('data/veil-words.json', f'data/visit/{i}-words.json')
    keep = {k: v[k] for k in ('id', 'isle', 'map', 'name', 'to', 'toname', 'abroad', 'tz', 'decl', 'door', 'reach', 'stand', 'face', 'tilt', 'up', 'far', 'fine', 'fuji', 'stops', 'rim', 'doorat') if k in v}
    s = re.sub(r'<link rel="later" id="(?:wanderlib|roundlib|minilib|flightlib)"[^>]*>\n', '', s); s = re.sub(r'<button type="button" id="wan".*?</button>', '<button type="button" id="wan" class="to-door" aria-label="Go back to the portal" hidden><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12c0-1.500 2.200-1.500 2.200.4 0 2.300-3.900 2.600-4.500-.2C9 8.600 13 7 15.400 8.900c3 2.400 2 7.300-1.600 8.500C9 19 5.300 15.400 5.600 11"/></svg></i><span>Portal</span></button>', s, flags=re.S)   # here they're wandering from the start, so there's nothing to switch: it goes back to the portal. home() in js/veil-visit.js
    libs = ''.join(f'<link rel="later" id="{a}" href="js/{b}.js">\n' for a, b in (('kitlib', 'ghosts-kit'), ('folklib', 'ghosts-folk'), ('japanlib', 'ghosts-japan'), ('serpentlib', 'ghosts-serpent'), ('cartisle', 'veil-cart-' + v['isle']))) if v.get('abroad') else ''
    libs += f'<link rel="later" id="chartlib" href="js/veil-chart.js">\n<link rel="later" id="chartfile" href="data/visit/{i}-radar.json">\n<link rel="later" id="edgelib" href="js/veil-edge.js">\n'
    a = '<script src="js/veil.js"></script>'; assert a in s and '<section id="start">' in s; s = s.replace(a, '<script src="js/veil-visit.js"></script>\n' + a).replace('<link rel="later" id="desklib"', libs + '<link rel="later" id="desklib"').replace('<body class="veil"', '<body class="veil visiting"')
    s = s.replace('<section id="start">', f'<script>window.VISIT={json.dumps(keep, ensure_ascii=False, separators=(",", ":"))}</script>\n<div id="hold" role="status"><b>{e(v["name"])}</b></div>\n<section id="start" hidden>')
    open(f'visit-{i}.html', 'w', encoding='utf8').write(s)
def credit(m): return e(m['cap']) + ('. Drawn for The Haunted Isles' if m.get('own') else f'. <a href="{e(m["c"]["u"])}" rel="noopener">{e(m["c"]["a"])}</a>, {e(m["c"]["l"])}')
def shell(url, title, body, css='place'): return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>{e(title)}</title>
<meta name="theme-color" content="#0d100f">
{head.ICON}
{head.FONTS}
<link href="css/base.css" rel="stylesheet">
<link href="css/{css}.css" rel="stylesheet">
</head>
<body class="page" data-page="places">
<main>
{body}
</main>
{head.NOSCRIPT}
<script src="js/pics.js"></script>
<script src="js/ui.js"></script>
<script>window.ISLE={{isle:"japan"}}</script>
<script src="js/nav.js"></script>
</body>
</html>
'''
def pages(v, W, I):
    B = v['books']; A = [(p[0], KIND[p[1]], p[5], p[6], p[7], (p[2], p[3])) for p in v['places']] + [(l[0], 'Line to the sun' if l[1] == 'sky' else 'Old road', l[2], l[3], v['name'], None) for l in v['lines']]
    for i, k, n, jp, pl, at in A:
        im = I.get(i) or []; m = im[0] if im else None; t = W[i]['text']
        pic = f'''<div class="d-img" style="background-image:url(img/{m["f"]}_t.jpg);--w:{m["w"]};--h:{m["h"]}"><img fetchpriority="high" src="img/{m["f"]}.webp" srcset="img/{m["f"]}_m.webp 640w, img/{m["f"]}.webp 1000w" sizes="(max-width:640px) 50vw, 1000px" width="{m["w"]}" height="{m["h"]}" alt="{e(m["cap"])}"></div><p class="cred under">{credit(m)}</p>''' if m else ''
        rest = ''.join(f'<figure class="ex"><img loading="lazy" src="img/{x["f"]}_m.webp" width="{x["w"]}" height="{x["h"]}" alt="{e(x["cap"])}"><figcaption>{credit(x)}</figcaption></figure>' for x in im[1:]); q = [f'<p>{e(x)}</p>' for x in t]; cut = max(1, len(q) - 1)
        near = '<h2>Nearby</h2><div class="near">' + ''.join(f'<a href="japan/{slug(p[5])}/"><span>{e(p[5])}</span><small>{"under a mile" if (d := far(at, (p[2], p[3]))) < .95 else "1 mile" if round(d) == 1 else f"{round(d)} miles"}</small></a>' for p in sorted((p for p in v['places'] if p[0] != i), key=lambda p: far(at, (p[2], p[3])))[:5]) + '</div>' if at else ''
        src = '<h2>Read more</h2><ul class="links">' + ''.join(f'<li><a href="{e(B[x][1])}" rel="noopener">{e(B[x][0])}</a></li>' for x in v['src'][i].split()) + '</ul>'
        os.makedirs(f'japan/{slug(n)}', exist_ok=True); open(f'japan/{slug(n)}/index.html', 'w', encoding='utf8').write(shell('', f'{n}, {pl}', f'''<article class="pp">
<p class="pp-back"><a href="japan/">&larr; {e(v["short"])}</a></p>
{pic}
<div class="pp-main">
<header><div class="eyebrow">{k}</div><h1>{e(n)}</h1><p class="pl"><span lang="ja">{jp}</span>{"" if pl == v["name"] else " &middot; " + e(pl)}</p><p class="tag">{e(W[i]["tag"])}</p></header>
{"".join(q[:cut])}{rest}{"".join(q[cut:])}
<p class="pp-go"><a class="btn" href="visit-{v["id"]}.html?go={i}">See it in Second sight</a></p>
</div>
<aside class="pp-side">
{near}
{src}
</aside>
</article>'''))
    row = lambda i, n, jp: f'<li><a href="japan/{slug(n)}/"><span>{e(n)}</span> <small>{e(W[i]["tag"])}</small></a></li>'
    body = ''.join(f'<h2>{h}</h2><ul class="isl-names">' + ''.join(row(p[0], p[5], p[6]) for p in v['places'] if p[1] == k) + '</ul>' for k, h in HEADS) + '<h2>Old roads and lines</h2><ul class="isl-names">' + ''.join(row(l[0], l[2], l[3]) for l in v['lines']) + '</ul>'
    open('japan/index.html', 'w', encoding='utf8').write(shell('', v['name'], f'<section class="view"><div class="wrap"><h1>{e(v["name"])}</h1><p class="lede">{e(W["open"]["text"][0])}</p><p><a class="btn" href="visit-{v["id"]}.html">See it in Second sight</a></p><div class="ev-all jp">{body}</div></div></section>', 'read'))
def write():
    os.makedirs('data/visit', exist_ok=True)
    for f in sorted(glob.glob('content/visit/*.json')):
        v = J(f)
        if not isinstance(v, dict) or 'door' not in v: continue
        japan(v) if v.get('abroad') else home(v); second(v)
if __name__ == '__main__': os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); write(); import stamp; stamp.stamp()
