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
        P.append({x: y for x, y in dict(id=i, u=slug(n), n=n, pl=pl, k=k, lat=la, lon=lo, led=led, g=g or ['', '', 0, 0], near=near, up=up, hi=hi, href=f'japan/{slug(n)}/').items() if y is not None}); Q[i] = dict(tag=t['tag'], story=t['see'] + '\n\n' + few(t['text'][0]), **({'im': dict(f=im['f'])} if im else {}))
        if w: G[i] = w
    for i, k, n, jp, ll in v['lines']: L.append(dict(id=i, n=n, k=k, ll=[[b, a] for a, b in ll], href=f'japan/{slug(n)}/')); QL[i] = dict(note=W[i]['tag'], story=W[i]['text'])
    for i in QL: QL[i]['story'] = [W[i]['tag'] + '.\n\n' + few(W[i]['text'][0])]
    assert not set(W) - {'open'} - set(Q) - set(QL), 'words for a place that isn\u2019t in the file'
    out(f'data/visit/{v["id"]}.json', dict(g=dict(places=P, haunts=[], leys=L), a=[], s=[], w=G, no=[])); out(f'data/visit/{v["id"]}-words.json', dict(p=Q, l=QL, s={}, h={}, a={}))
    shutil.rmtree('japan', ignore_errors=True); pages(v, W, I)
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
    keep = {k: v[k] for k in ('id', 'name', 'to', 'toname', 'abroad', 'tz', 'decl', 'door', 'reach', 'stand', 'face', 'tilt', 'up', 'far', 'fine', 'fuji', 'stops') if k in v}
    libs = ''.join(f'<link rel="later" id="{a}" href="js/{b}.js">\n' for a, b in (('kitlib', 'ghosts-kit'), ('folklib', 'ghosts-folk'), ('japanlib', 'ghosts-japan'), ('serpentlib', 'ghosts-serpent'))) if v.get('abroad') else ''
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
