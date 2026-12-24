"""Rebuilds everything the site reads from the files in content/. Nothing else should write to data/guide.json.
usage: python3 tools/build.py"""
import json, glob, math, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
J = lambda f: json.load(open(f, encoding='utf8'))
def km(a, b):
    p1, p2 = math.radians(a['lat']), math.radians(b['lat']); dl = math.radians(b['lon'] - a['lon'])
    h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))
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
def build():
    order = {i: n for n, i in enumerate(J('content/order.json'))}
    P = []; SLUG = slugs()
    for f in glob.glob('content/places/*.json'):
        c = J(f); g = c['grade']
        P.append(dict(id=c['id'], u=SLUG[c['id']], n=c['n'], pl=c['pl'], nat=c['nat'], k=c['k'], era=c['era'], tag=c['tag'], story='\n\n'.join(c['text'][:-1]), rec=c['text'][-1], visit=c['visit'],
                      src=c['src'], lat=c['lat'], lon=c['lon'], im=c.get('im'), ex=c.get('ex'), g=[g['last'], g['by'], g['temper'], g['nerve']]))
    for x in J('content/files.json'):
        for p in P:
            if p['id'] == x.get('place') and 'file' not in p:
                to = 'story-' + x['story'] + '.html' if x.get('story') else x['href'] if str(x.get('href', '')).startswith('story-') else None
                p['file'] = dict(f=x['f'], alt=x['alt'], when=x['when'], where=x['where'], title=x['title'], line=x['line'], to=to, c=(p.get('ex') or {}).get('c') if (p.get('ex') or {}).get('f') == x['f'] else None)
    P.sort(key=lambda p: (order.get(p['id'], 1e9), p['id']))
    for p in P: p['near'] = [[q['id'], round(km(p, q))] for q in sorted((q for q in P if q is not p), key=lambda q: km(p, q))[:3]]
    H = [[h['lon'], h['lat'], h['n'], h['line'], h['src'], h['what']] for h in J('content/haunts.json')]
    glow = [[h[0], h[1]] for h in H] + [[p['lon'], p['lat']] for p in P if p['k'] != 'stones']
    S = J('content/site.json')
    out = dict(places=P, haunts=H, glow=glow, witches=S['witches'], leys=S['leys'], wdec=S['wdec'], types=S['types'], gal=S['gal'], hero=S['hero'], crop=S['crop'])
    json.dump(out, open('data/guide.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    KIND = ['circle', 'stone', 'tomb', 'well', 'fort', 'mound']
    json.dump([[a['lon'], a['lat'], a['n'], KIND.index(a['g']), a['text'], a['src']] for a in J('content/ancient.json')], open('data/ancient.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    nights = {}
    for e in J('content/calendar.json'):
        if not e['link'].startswith('h:'): nights.setdefault(e['link'], []).append([e['month'], e['day'], e['label'], e['text']])
    json.dump(nights, open('data/nights.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    subprocess.run([sys.executable, 'tools/pages.py'], check=True, stdout=subprocess.DEVNULL)
    import stories; stories.write()
    import places; places.write()
    import head; head.fixed(); head.sitemap()
    return dict(places=len(P), haunts=len(H), glow=len(glow))
if __name__ == '__main__': print(build())
