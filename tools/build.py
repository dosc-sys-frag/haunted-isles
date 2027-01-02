"""Rebuilds everything the site reads from the files in content/. Nothing else should write to data/guide.json.
usage: python3 tools/build.py"""
import json, glob, math, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
J = lambda f: json.load(open(f, encoding='utf8'))
def km(a, b):
    p1, p2 = math.radians(a['lat']), math.radians(b['lat']); dl = math.radians(b['lon'] - a['lon'])
    h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))
def woodcut(kind, i):
    # there are four of each kind, wood_stones and wood_stones2 to 4. Which one a place gets goes by its id, so it never changes. A name with a number, or one with no others, is used as it is
    n = 1 + sum(map(ord, i)) % 4 if os.path.exists(f'img/wood_{kind}2.jpg') else 1
    return f'wood_{kind}' + (str(n) if n > 1 else '')

def middle(names):
    """A 640-wide copy of each picture for the rows of cards, img/<name>_m.webp, made again when the picture it comes from has changed."""
    import hashlib; from PIL import Image
    f = 'content/middle.json'; was = J(f) if os.path.exists(f) else {}; now = {}
    for n in sorted(set(names)):
        if not os.path.exists(f'img/{n}.jpg'): continue
        now[n] = hashlib.md5(open(f'img/{n}.jpg', 'rb').read()).hexdigest()[:8]
        if was.get(n) != now[n] or not os.path.exists(f'img/{n}_m.webp'): i = Image.open(f'img/{n}.jpg').convert('RGB'); i.thumbnail((640, 800), Image.LANCZOS); i.save(f'img/{n}_m.webp', quality=66, method=6)
    json.dump(now, open(f, 'w', encoding='utf8'), indent=0, sort_keys=True)
def slugs():
    """Every place's address, places/<this>/. Once given it is never changed, even if the name is, because other sites link to it."""
    import re, unicodedata
    f = 'content/slugs.json'; S = J(f) if os.path.exists(f) else {}
    for p in sorted(glob.glob('content/places/*.json')):
        c = J(p)
        if c['id'] in S: continue
        s = b = re.sub(r'[^a-z0-9]+', '-', re.sub("['\u2019]", '', unicodedata.normalize('NFKD', c['n']).encode('ascii', 'ignore').decode().lower())).strip('-').removeprefix('the-')
        if s in S.values(): s = b + '-' + c['id']
        S[c['id']] = s
    json.dump(S, open(f, 'w', encoding='utf8'), ensure_ascii=False, indent=0, sort_keys=True); return S
def few(t):
    """The first few sentences, as many as a card shows."""
    o = ''; t = (t or '').split('\n\n')[0]
    for z in re.findall(r'[^.!?]+[.!?]+["\u201d\u2019\']?\s*', t) or [t]:
        if o and len(o + z) > 210: break
        o += z
    return o.strip()
def galleries(g):
    """The two galleries on Pictures, written into the page itself, so that nothing has to be fetched before they're there and nothing on the page moves when they arrive (James's speed plan, 29 December 2026). A phone and a computer get the same full-size picture, as webp."""
    import html
    from PIL import Image
    e = lambda t: html.escape(str(t), quote=True); s = open('pictures.html', encoding='utf8').read(); n = 0
    def credit(c): w = e('maker not known' if not c.get('a') or c['a'] in ('Unknown', 'See file page') else c['a']); return (f'<a href="{e(c["u"])}" rel="noopener">{w}</a>' if c.get('u') else w) + (', ' + e(c['l']) if c.get('l') else '')
    for ul, L in (('gal', g['gal']), ('gal2', g['prints'])):
        o = ''
        for x in L:
            f = f'img/{x["f"]}'
            if not os.path.exists(f + '.webp'): Image.open(f + '.jpg').convert('RGB').save(f + '.webp', quality=82, method=6)
            o += f'\n<li><figure><div class="im"><img {"loading=" + chr(34) + "lazy" + chr(34) if n else "fetchpriority=" + chr(34) + "high" + chr(34)} src="{f}.webp" width="{x["w"]}" height="{x["h"]}" alt="{e(x["t"])}"></div><figcaption><b>{e(x["t"])}</b><span class="yr">{e(x["y"])}</span><p>{e(x["cap"])}</p><div class="cred" style="margin-top:8px">{credit(x["c"])}</div></figcaption></figure></li>'; n += 1
        s, k = re.subn(rf'(<ul class="gal" id="{ul}">).*?(</ul>)', lambda m: m[1] + o + '\n' + m[2], s, flags=re.S); assert k == 1, f'pictures.html has no list called {ul}'
    open('pictures.html', 'w', encoding='utf8').write(s)
def split(g):
    """What the pages read in place of data/guide.json, which holds everything and is only for these tools and for the credits on About. js/pics.js puts them back together.
    data/list.json: every place, with what a list, a card or the map shows. data/more/<id>.json: the rest of one place, fetched when it's opened. data/near/<square>.json: the same for every place in one square of the country, a degree by a degree and a half, which the map fetches for where somebody's looking (James, 2 January 2027: "loading stories by area"). data/words.json: every place's story and visiting note, only for a search.
    A new field on a place goes in the list by itself. One that's long and only shows when the place is open goes in LONG."""
    LONG = ('story', 'rec', 'src', 'visit', 'near', 'ex', 'hear', 'site', 'file', 'tale', 'custom')
    on = {o[1] for s in J('data/shapes.json') for o in s.get('on', []) if o[0] == 'p'}; W = lambda f, o: open(f, 'w', encoding='utf8').write(json.dumps(o, ensure_ascii=False, separators=(',', ':')))
    def light(p):
        q = {k: v for k, v in p.items() if k not in LONG and k not in ('im', 'et') and v is not None}
        if p.get('im'): q['im'] = {k: p['im'][k] for k in ('f', 'p') if p['im'].get(k)}
        if p.get('et'): q['et'] = {k: p['et'][k] for k in ('f', 'w', 'h')}
        if p['id'] in on: q['say'] = few(p['story'])
        return q
    W('data/list.json', dict({k: v for k, v in g.items() if k not in ('witches', 'gal', 'prints')}, places=[light(p) for p in g['places']]))
    W('data/words.json', {p['id']: [p['story'], p['rec'], p['visit']] for p in g['places']})
    os.makedirs('data/more', exist_ok=True); ids = {p['id'] for p in g['places']}
    for f in glob.glob('data/more/*.json'):
        if os.path.basename(f)[:-5] not in ids: os.remove(f)
    full = lambda p: {k: p[k] for k in LONG + ('im', 'et') if p.get(k) is not None}; near = {}
    for p in g['places']: W(f'data/more/{p["id"]}.json', full(p)); near.setdefault(f"{math.floor(p['lat'])}_{math.floor(p['lon'] / 1.5)}", {})[p['id']] = full(p)   # the same sum as square() in js/pics.js
    os.makedirs('data/near', exist_ok=True)
    for f in glob.glob('data/near/*.json'):
        if os.path.basename(f)[:-5] not in near: os.remove(f)
    for s, o in near.items(): W(f'data/near/{s}.json', o)
    if os.path.exists('data/rest.json'): os.remove('data/rest.json')
def veil(g):
    """data/veil.json: what the camera page needs and nothing more, in two files: see below. Each place's words are cut to the few sentences that a card shows (few() in js/veil.js, which gives the same again). A new field on a place goes in by itself: only the long ones in HEAVY are left out."""
    HEAVY = {'src', 'visit', 'near', 'rec', 'ex', 'hear', 'site', 'file', 'tale', 'custom', 'on', 'era', 'nat'}
    def place(p): q = {k: v for k, v in p.items() if k not in HEAVY and v is not None}; q['story'] = few(p['story'] or p['rec']); q.update({k: {x: p[k][x] for x in ('f', 'p') if p[k].get(x)} for k in ('im', 'et') if p.get(k)}); return q
    def line(l): q = {k: l[k] for k in ('id', 'n', 'k', 'll', 'm', 'who') if l.get(k)}; q['note'] = few(l.get('note')); q.update({'story': [few(l['story'][0])]} if l.get('story') else {}); return q
    d = dict(g=dict(places=[place(p) for p in g['places']], haunts=[list(h) for h in g['haunts']], leys=[line(l) for l in g['leys']]), a=[list(x) for x in J('data/ancient.json')], s=J('data/shapes.json'), w=J('data/ghosts.json'))
    # Two waves (James, 29 December 2026: "loads the names etc. in the first wave and then after that it starts loading stories"). data/veil.json has what's needed to press Start and see what's there. data/veil-words.json has what a card says, its picture and the gradings, and js/veil.js puts them back into the same places when they land
    NOT = re.compile(r"private|cliff|railway|can't go in", re.I)   # the same as NOT in js/veil.js: nobody is led to these
    take = lambda x, K: {k: x.pop(k) for k in K if k in x}; bare = lambda x, K: {i: x[i] for i in K if i < len(x) and x[i]}
    W = dict(p={p['id']: take(p, ('tag', 'story', 'im', 'et', 'g')) for p in d['g']['places']}, l={l['id']: take(l, ('note', 'story')) for l in d['g']['leys']}, s={x['id']: take(x, ('story', 'src')) for x in d['s']}, h={h[6]: bare(h, (3, 8, 9)) for h in d['g']['haunts']}, a={x[6]: bare(x, (4, 8, 9)) for x in d['a']})
    for p in d['g']['places']:
        g3 = W['p'][p['id']].get('g'); p.update({'g': ['', 0, g3[2]]} if g3 else {})   # how it behaves is part of what a scan says
    d['no'] = [h[6] for h in d['g']['haunts'] if NOT.search(h[3] or '')] + [x[6] for x in d['a'] if NOT.search(x[4] or '')]
    for h in d['g']['haunts']: h[3:] = ['', '', h[5], h[6], h[7]]
    for x in d['a']: x[4:] = ['', '', x[6], x[7]]
    for f, x in (('data/veil.json', d), ('data/veil-words.json', W)): json.dump(x, open(f, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
def build():
    order = {i: n for n, i in enumerate(J('content/order.json'))}
    P = []; SLUG = slugs()
    for f in glob.glob('content/places/*.json'):
        c = J(f); g = c['grade']
        P.append(dict(id=c['id'], u=SLUG[c['id']], n=c['n'], pl=c['pl'], nat=c['nat'], k=c['k'], era=c['era'], tag=c['tag'], story='\n\n'.join(c['text'][:-1]), rec=c['text'][-1], visit=c['visit'],
                      src=c['src'], lat=c['lat'], lon=c['lon'], im=c.get('im'), ex=c.get('ex'), g=['' if g['last'] == 'Never' else g['last'], g['by'], g['temper'], g['place']], **({'hear': c['hear']} if c.get('hear') else {}), **({'site': c['site']} if c.get('site') else {}), **({'shut': 1} if c.get('private') else {})))
    for x in J('content/files.json'):
        for p in P:
            if p['id'] == x.get('place') and 'file' not in p:
                to = 'story-' + x['story'] + '.html' if x.get('story') else x['href'] if str(x.get('href', '')).startswith('story-') else None
                p['file'] = dict(f=x['f'], alt=x['alt'], when=x['when'], where=x['where'], title=x['title'], line=x['line'], to=to, c=x['c'] if x.get('c') else (p.get('ex') or {}).get('c') if (p.get('ex') or {}).get('f') == x['f'] else None)
    old = {e['place']: {k: e[k] for k in ('f', 'w', 'h', 'cap', 'by', 'when', 'book', 'u')} for e in J('content/etchings.json')}
    for p in P:
        if p['id'] in old: p['et'] = old.pop(p['id'])
    for f in glob.glob('content/stories/*.json'):
        t = J(f)
        for p in P:
            if p['id'] == t['place']: p['tale'] = dict(id=t['id'], n=t['title'])
    # an old custom with a page of its own (tools/customs.py), on the places where it's done
    for f in glob.glob('content/customs/*.json'):
        t = J(f)
        for p in P:
            if p['id'] in t['places']: p['custom'] = dict(id=t['id'], n=t['title'], k=t['kind'], go=t['begin'])
    # a place with a tale has one way into it, the picture card. Its document opens large instead of going to the same tale
    for p in P:
        if p.get('tale') and p.get('file') and p['file']['to'] == 'story-' + p['tale']['id'] + '.html': p['file']['to'] = None
    ANCIENT = J('content/ancient.json'); assert len({x['id'] for x in ANCIENT} | {p['id'] for p in P}) == len(ANCIENT) + len(P), 'an ancient site has no id of its own'
    anc_et = {a['id']: old.pop(a['id']) for a in ANCIENT if a['id'] in old}
    hs_et = {h['id']: old.pop(h['id']) for h in J('content/haunts.json') if h['id'] in old}
    assert not old, f'etchings for places that are not on the map: {list(old)}'
    # photographs of the ancient sites and the short hauntings, which have no file of their own: content/photos.json
    ph = {x['place']: {k: x[k] for k in ('f', 'w', 'h', 'c', 'x') if k in x} for x in J('content/photos.json')}; wood = lambda k, i: dict(f=woodcut(k, i), w=960, h=720)   # a plain woodcut of the kind of place, until a real picture turns up (tools/woodcuts)
    more = lambda i, e, k: [e.get(i) or 0, ph.pop(i)] if i in ph else [e[i], 0] if i in e else [0, wood(k, i)]
    # where each picture is cropped when it is shown square (tools/focus.py)
    ALT = J('content/alt.json'); foc = J('content/focus.json'); at = lambda im: im.update(p='%d%% %d%%' % tuple(foc[im['f']])) if im['f'] in foc and foc[im['f']] != [50, 50] else None
    for p in P:
        if p.get('im'): at(p['im']); p['im'].update({'a': ALT[p['im']['f']]} if p['im']['f'] in ALT else {})   # what is in the picture, for search engines and for anybody who can't see it: content/alt.json
        for x in (p.get('im') or {}).get('x') or []: at(x)
    for im in ph.values(): at(im)
    middle([p['im']['f'] for p in P if p.get('im')] + [im['f'] for im in ph.values()] + [os.path.basename(f)[:-4] for f in glob.glob('img/wood_*.jpg') if not f.endswith('_t.jpg')] + re.findall(r'"([a-z0-9_]+)"\]', open('js/featured.js', encoding='utf8').read()))
    P.sort(key=lambda p: (order.get(p['id'], 1e9), p['id']))
    for p in P: p['near'] = [[q['id'], round(km(p, q))] for q in sorted((q for q in P if q is not p), key=lambda q: km(p, q))[:6]]
    towns = J('data/towns.json')
    def beside(a):   # the nearest town or village, for the line under the name
        t = min(towns, key=lambda t: km(a, dict(lon=t[1], lat=t[2]))); return (t[0] if km(a, dict(lon=t[1], lat=t[2])) < 1.3 else 'near ' + t[0]) + (', ' + a['cty'] if a.get('cty') and a['cty'] != t[0] else '')
    HS = J('content/haunts.json'); H = [[h['lon'], h['lat'], h['n'], h['line'], h['src'], h['what'], h['id'], beside(h)] + more(h['id'], hs_et, h.get('wood', 'tower')) + [h.get('nat', ''), h.get('ask') or h['n']] for h in HS]
    # where the camera page may lead somebody (Beyond the veil): it points straight at a place, so never to one that's private or dangerous, or whose visiting note says anything of the kind
    NOT = re.compile(r"private|dangerous|cliff|not open to|don't go|ask first|military|railway|motorway|by boat|under water|out at sea", re.I)
    for p in P:
        if not ((p.get('g') or [0, 0, 0, 1])[3:4] or [1])[0] in (0, 5) and not NOT.search(p.get('visit') or ''): p['led'] = 1
    # what the ghost at each haunted place looks like when a phone finds it (js/veil-ghosts.js): content/ghosts.json. A place that isn't in it has nobody to see, only the feet
    GH = J('content/ghosts.json'); lost = set(GH) - {p['id'] for p in P} - {h['id'] for h in HS}; assert not lost, f'content/ghosts.json has places that are not on the map: {lost}'
    # a fourth thing, 1, where real people were killed by other people. Those have no gradings, and a scan gives them no type and makes no joke of them (js/veil-reading.js). A fifth, its name, or nothing if nobody knows it
    GR = {p['id'] for p in P if p.get('g') and not p['g'][0] and not p['g'][2]}; GH = {k: v[:3] + [int(k in GR), v[3]] for k, v in GH.items()}
    json.dump(GH, open('data/ghosts.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    # the hollow ways that have a name and something to say (content/holloways.json), for the map and the veil. Never the ones the veil finds for itself
    HW = J('content/holloways.json'); [at(m) for w in HW if w.get('im') for m in [w['im']] + w['im'].get('x', [])]; assert len({w['id'] for w in HW}) == len(HW); json.dump(HW, open('data/holloways.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    # the sunken lanes that were measured in one go (content/hollow-lanes.json): a name, a depth and no story yet. In a file of their own, so that the veil, which measures for itself, doesn't list them
    HL = J('content/hollow-lanes.json'); assert not {w['id'] for w in HL} & {w['id'] for w in HW} and len({w['id'] for w in HL}) == len(HL); json.dump(HL, open('data/hollow-lanes.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    # the few buildings that come through the veil (js/veil-walls.js): content/walls/ID.json, made by tools/walls.py
    os.makedirs('data/walls', exist_ok=True)
    for f in sorted(glob.glob('content/walls/*.json')):
        if f.endswith('.src.json'): continue
        i = os.path.basename(f)[:-5]; q = [p for p in P if p['id'] == i]; assert q, f'{f} is for a place that is not on the map'; q[0]['wl'] = 1; q[0]['sp'] = [dict(id=s['id'], n=s['who'], gk=s['gk'], cl=s['cl'], lon=c[0], lat=c[1], tag=s['tag'], t=s['text'], a=s.get('after', '')) for s in J(f)['spots'] for c in [s['go'][len(s['go']) // 2] if 'go' in s else s['ll']]]; json.dump(J(f), open('data/walls/' + i + '.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    ids = [p['id'] for p in P] + [a['id'] for a in ANCIENT] + [h['id'] for h in HS]; assert len(set(ids)) == len(ids), 'two places have the same id'
    glow = [[h[0], h[1]] for h in H] + [[p['lon'], p['lat']] for p in P if p['k'] != 'stones']
    S = J('content/site.json')
    # what stands on each ley and old road, and which of them each place is on (tools/lines.py)
    # each line's own words, picture, further reading and what to leave off it: content/lines.json, by the line's id
    MORE = J('content/lines.json'); known = {l['id'] for l in S['leys']}; assert not set(MORE) - known, f'content/lines.json has lines that are not on the map: {set(MORE) - known}'
    for l in S['leys']: l.update(MORE.get(l['id'], {}))
    import lines; ON = lines.join(S['leys'], [['p', p['id'], p['n'], p['lon'], p['lat']] for p in P] + [['a', a['id'], a['n'], a['lon'], a['lat']] for a in ANCIENT] + [['h', h['id'], h['n'], h['lon'], h['lat']] for h in HS])
    for p in P:
        if p['id'] in ON: p['on'] = ON[p['id']]
    # the shapes of Secret geometry, and which places stand on each: content/shapes.json
    import shapes; shapes.make(S['leys'], [['p', p['id'], p['n'], p['lon'], p['lat'], p['k']] for p in P] + [['a', a['id'], a['n'], a['lon'], a['lat'], 'stones'] for a in ANCIENT] + [['h', h['id'], h['n'], h['lon'], h['lat'], 'haunt'] for h in HS])
    out = dict(places=P, haunts=H, glow=glow, witches=S['witches'], leys=S['leys'], wdec=S['wdec'], types=S['types'], gal=S['gal'], prints=[dict(f=x['f'], w=x['w'], h=x['h'], t=x['t'], y=x['when'], cap=x['say'], c=dict(a='Unknown' if x['by'] == 'maker not known' else x['by'], l=x['book'], u=x['u'])) for x in J('content/oldprints.json')], hero=S['hero'], crop=S['crop'], stories=[dict(id=s['id'], n=s['title'], tag=s['tag'], pl=s['where'], img=s.get('still', 'st_' + s['id'])) for s in sorted((J(f) for f in glob.glob('content/stories/*.json')), key=lambda s: s['order'])])
    # the counties that have a page of their own, for the map's search box when it's opened (js/app.js, finder)
    out['cty'] = sorted(([c['id'], c['n'][0].upper() + c['n'][1:]] for c in (J(f) for f in glob.glob('content/counties/*.json') if not f.endswith('.shape.json'))), key=lambda c: re.sub(r'^(county|the) ', '', c[1].lower()))
    # the county for the last words of where a place is, [its name, its page], for the list on Places (js/places.js, countyOf). Any that aren't here are a county as they're written
    CT = [J(f) for f in glob.glob('content/counties/*.json') if not f.endswith('.shape.json')]; up = lambda n: n[0].upper() + n[1:]; out['co'] = {e: [up(c['n']), c['id']] for c in sorted(CT, key=lambda c: c['id']) for e in c['ends']}
    for t, n in J('content/county-of.json').items(): out['co'].setdefault(t, [up(n), next((c['id'] for c in CT if c['n'] == n), '')])
    json.dump(out, open('data/guide.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    KIND = ['circle', 'stone', 'tomb', 'well', 'fort', 'mound']
    json.dump([[a['lon'], a['lat'], a['n'], KIND.index(a['g']), a['text'], a['src'], a['id'], a.get('pl') or beside(a)] + more(a['id'], anc_et, dict(circle='stones', stone='stones', tomb='mound', mound='mound', fort='fort', well='well')[a['g']]) + [a.get('nat', '')] for a in ANCIENT], open('data/ancient.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    assert not ph, f'photographs for places that are not on the map: {list(ph)}'
    nights = {}; AT = {p['id']: p for p in P}
    for e in J('content/calendar.json'):
        if not e['link'].startswith('h:'): nights.setdefault(e['link'], []).append([e['month'], e['day'], e['label'], e['text'], e['kind'], AT[e['link']]['lat'], AT[e['link']]['lon']])
    json.dump(nights, open('data/nights.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    veil(out); split(out); galleries(out)
    subprocess.run([sys.executable, 'tools/pages.py'], check=True, stdout=subprocess.DEVNULL)
    import stories; stories.write()
    import customs; customs.write()
    import places; places.write()
    import themes; themes.write()
    import counties; counties.write()
    import visit; visit.write()   # the two ends of the crossing, to go round in Second sight
    import head; head.fixed(); head.sitemap()
    import stamp; stamp.stamp()
    import ja; ja.write()   # the Japanese pages, made from the finished English ones
    return dict(places=len(P), haunts=len(H), glow=len(glow), on=ON)
if __name__ == '__main__': print(build())
