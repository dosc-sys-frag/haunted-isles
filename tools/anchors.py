"""Is every ley, old road and shape tied to the right places? Run it on anything new, and on anything that has been moved.
    python3 tools/anchors.py ID --why "whose line it is, why it starts and ends where it does, and the source"
    python3 tools/anchors.py ID --say "Name of the point" "why ours is right"      where the open map has it somewhere else, or hasn't got it
    python3 tools/anchors.py                                                       everything that is still to do, and what doesn't sit right
James, 30 December 2026: the check that was run over all of them "also needs to be a rule for any ley or road or, you know, any of those kind of geometric pieces", and before that, "if somebody messaged us about this and wanted to know technically why".
For each named point it asks the open map (OpenStreetMap, slowly) where that place is, and keeps the answer in content/anchors.json. check.py stops while a point has no answer, has been moved since, or is more than half a kilometre out with nobody having said why. It never asks the open map itself."""
import json, math, os, re, subprocess, sys, time, urllib.parse
BOOK = 'content/anchors.json'; NEAR = .5; PLAIN = re.compile(r'^(barrow|standing stone|longstone|two barrows|castle|camp|church)\b.{0,3}$|^(standing stone by|midwinter|midsummer|sunrise|western end|the elbow|below |near |the top of )', re.I)
J = lambda p: json.load(open(p, encoding='utf8'))
def km(a, b): return math.hypot((a[0] - b[0]) * 111.32 * math.cos(math.radians((a[1] + b[1]) / 2)), (a[1] - b[1]) * 111.2)
def book(): return J(BOOK) if os.path.exists(BOOK) else {}
def save(B): open(BOOK, 'w', encoding='utf8').write(json.dumps(B, ensure_ascii=False, indent=0, sort_keys=True) + '\n')
def everything():
    """id: (name, kind, [(name of the point, (lon, lat))])"""
    D = {}
    for l in J('content/site.json')['leys']: D[l['id']] = (l['n'], l['k'], list(zip(l['m'], map(tuple, l['ll']))))
    for s in J('content/shapes.json'): D['g-' + s['id']] = (s['n'], 'shape', [(q['n'], (q['lon'], q['lat'])) for q in s.get('pts', [])])
    return D
def ask(n, q, d=.14):
    """the nearest thing of that name on the open map: [km away, what it is, its lon, its lat], [] if there's none, None if it wouldn't answer"""
    u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&bounded=1&viewbox=%f,%f,%f,%f&q=%s' % (q[0] - d * 1.6, q[1] + d, q[0] + d * 1.6, q[1] - d, urllib.parse.quote(re.sub(r'\s*\(.*\)', '', n)))
    for _ in range(3):
        try: R = json.loads(subprocess.run(['curl', '-s', '-m', '30', '-A', 'thehauntedisles.co.uk map check', u], capture_output=True, text=True).stdout); break
        except ValueError: time.sleep(12)
    else: return None
    time.sleep(1.4); A = sorted([round(km((float(x['lon']), float(x['lat'])), q), 2), x['display_name'][:60], round(float(x['lon']), 4), round(float(x['lat']), 4)] for x in R); return A[0] if A else []
def points():
    """what stops the site: a point nobody has looked up, one that has moved since, or one that's out with no reason given"""
    B, E, later, old = book(), [], 0, 0
    for i, (n, k, P) in everything().items():
        b = B.get(i)
        if not b: E.append(f'{n} hasn\'t been checked against the map: python3 tools/anchors.py {i} --why "..."'); continue
        if not b.get('why'): E.append(f'{n}: nobody has said why it starts and ends where it does: python3 tools/anchors.py {i} --why "..."')
        elif b['why'] == 'before': later += 1
        for m, q in P:
            a = b['at'].get(f'{m} {q[0]},{q[1]}')
            if a is None: E.append(f"{n}: {m} is new or has moved, and hasn't been looked up: python3 tools/anchors.py {i}")
            elif a.get('old') and not a.get('say'): old += 1   # from before the rule, and the open map can't settle it
            elif not a.get('say') and (a.get('km') is None or a['km'] > NEAR): E.append(f"{n}: {m} is " + (f"{a['km']} km from {a['map']} on the open map" if a.get('km') is not None else "not on the open map") + f'. Move it, or: python3 tools/anchors.py {i} --say "{m}" "why ours is right"')
    return E, later, old
def agree():
    """and what has to be true between them"""
    B = book(); said = lambda i, m, q: B.get(i, {}).get('at', {}).get(f'{m} {q[0]},{q[1]}', {}).get('say'); L = J('content/site.json')['leys']; E = []; G = {p['n'].lower(): (p['lon'], p['lat']) for p in J('data/guide.json')['places']}; seen = {}
    for i, (n, k, P) in everything().items():
        for m, q in P:
            if PLAIN.search(m) or said(i, m, q): continue
            if m.lower() in G and km(q, G[m.lower()]) > .3: E.append(f"{n}: {m} is {km(q, G[m.lower()]):.1f} km from its own light on the map")
            for o, r in seen.get(m.lower(), []):
                if .3 < km(q, r) < 25 and not (k in ('road', 'path') and km(q, r) < .8): E.append(f"{m} is in one place on {o} and {km(q, r):.1f} km away on {n}")
            seen.setdefault(m.lower(), []).append((n, q))
    for l in L:
        a, b = l['ll'][0], l['ll'][-1]
        if l['k'] == 'ley':   # a ruled line goes through its places, or very nearly
            c = 111.32 * math.cos(math.radians((a[1] + b[1]) / 2)); f = lambda q: ((q[0] - a[0]) * c, (q[1] - a[1]) * 111.2); X, Y = f(b); D = math.hypot(X, Y)
            for m, q in list(zip(l['m'], l['ll']))[1:-1]:
                d = abs(f(q)[0] * Y - f(q)[1] * X) / D
                if d > .65 and not said(l['id'], m, q): E.append(f"{l['n']}: {m} is {d:.2f} km off the straight line between its ends")
    R = [l for l in L if l['k'] in ('ley', 'long')]
    for x, l in enumerate(R):
        for o in R[x + 1:]:
            if o['id'] in l.get('apart', {}) or l['id'] in o.get('apart', {}): continue
            a, long = (l['ll'][0], l['ll'][-1]), min(km(l['ll'][0], l['ll'][-1]), km(o['ll'][0], o['ll'][-1])); n = (l['m'][0], l['m'][-1])
            for b, m in (((o['ll'][0], o['ll'][-1]), (o['m'][0], o['m'][-1])), ((o['ll'][-1], o['ll'][0]), (o['m'][-1], o['m'][0]))):
                (u, _), (v, w) = sorted([(km(a[0], b[0]), 0), (km(a[1], b[1]), 1)])
                if u < .3 and .05 < v < min(6, long / 5): E.append(f"{l['n']} and {o['n']} start together and end {v:.1f} km apart. If they're two lines, say why in \"apart\"")
    return E
def main(A):
    if not A:
        E, later, old = points()
        for e in E + agree(): print(e)
        print(f'{len(E)} to do. {later} lines and shapes from before 30 December 2026 have nobody\'s reason written down yet, and the open map can\'t settle {old} of their points.'); return
    i, D, B = A[0], everything(), book()
    if i not in D and 'g-' + i in D: i = 'g-' + i
    n, k, P = D[i]; b = B.setdefault(i, {'why': '', 'at': {}})
    if '--why' in A: b['why'] = A[A.index('--why') + 1]
    says = {A[x + 1]: A[x + 2] for x, a in enumerate(A) if a == '--say'}; at = {}
    for m, q in P:
        key = f'{m} {q[0]},{q[1]}'; a = b['at'].get(key)
        if a is None:
            r = ask(m, q)
            if r is None: print('the open map won\'t answer. Try again later'); continue
            a = dict(km=r[0], map=r[1], at=r[2:]) if r else {}
        if m in says: a['say'] = says[m]
        at[key] = a; print(f"  {m}: " + (f"{a['km']} km from {a['map']} {a.get('at', '')}" if a.get('km') is not None else 'not on the open map') + (f". {a['say']}" if a.get('say') else ' <-- LOOK' if a.get('km') is None or a['km'] > NEAR else ''))
    b['at'] = at; save(B)
    if not b['why']: print('Now say whose line it is and why it starts and ends where it does, with --why')
    for e in agree():
        if n in e: print('LOOK', e)
if __name__ == '__main__': main(sys.argv[1:])
