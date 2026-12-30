"""Secret geometry: the shapes that people have seen in the land. Run by build.py every time. content/shapes.json holds each one, and this writes data/shapes.json for js/shapes.js.
A straight line isn't one of these: it's a ley line, and it goes in content/site.json (James, 28 December 2026). A shape has a "ring", a "poly" (a triangle, with "lines" for anything else drawn) or a "path" (a curve that doesn't close).
Each place with a light on a shape is [kind letter, id, name, lon, lat, kind, 1 if it's only close by]. "on" in the file names the ones that the shape is made of (x- is a point of the shape's own, with a few words and no entry). Every full place within "near" miles is added by itself. "beside" names one that belongs with the shape and is further off: it counts as nearby, and never as part of it."""
import json, math
def _mi(a, b): return math.hypot((a[0] - b[0]) * 69.17 * math.cos(math.radians((a[1] + b[1]) / 2)), (a[1] - b[1]) * 69.05)
def _seg(p, ll):
    import lines; d, along = lines.off(p, ll); return d * .6214, along
def make(leys, everything):
    """everything: [letter, id, name, lon, lat, kind]"""
    S = json.load(open('content/shapes.json', encoding='utf8')); E = {e[1]: e for e in everything}; full = [e for e in everything if e[0] == 'p']; seen = set()
    for s in S:
        assert s['id'] not in seen, f"two shapes called {s['id']}"; seen.add(s['id']); own = {q['id']: q for q in s.get('pts', []) if 'id' in q}
        for q in own.values():
            assert q['id'].startswith('x-') and q['id'] not in E, f"{q['id']}: a shape's own point starts with x- and isn't a place"
            # the live site hasn't got every place that the test site has, so a story that isn't there gives way to the nearest one that is
            if E.get(q['near'], ' ')[0] != 'p': q['near'] = min(full, key=lambda e: _mi(e[3:5], (q['lon'], q['lat'])))[1]
        on = s['on']; ll = s.get('path') or s.get('poly', []) + s.get('poly', [])[:1]
        if True:
            if 'ring' in s: r = s['ring']; far = (lambda e: max(0, _mi(e[3:5], r['o']) - r['mi'])) if r.get('signs') else (lambda e: abs(_mi(e[3:5], r['o']) - r['mi']))
            else: far = lambda e: _seg(e[3:5], ll)[0]
        miss = [i for i in on if i not in E and i not in own]
        if miss: print(f"  {s['n']}: {', '.join(miss)} isn't on the map, so it has no light"); on = [i for i in on if i not in miss]
        got = [(['x', i, own[i]['n'], own[i]['lon'], own[i]['lat'], 'x'] if i in own else E[i]) + [0] for i in on]
        reach = 0 if s.get('ring', {}).get('signs') else s['near']; got += [e + [1] for e in full if e[1] not in on and (far(e) <= reach or e[1] in s.get('beside', []))]
        # in order along a line, or round the middle of a ring, so that the arrows go somewhere
        if 'path' in s: got.sort(key=lambda e: _seg(e[3:5], ll)[1])
        else: o = s['ring']['o'] if 'ring' in s else [sum(q[k] for q in s['poly']) / len(s['poly']) for k in (0, 1)]; got.sort(key=lambda e: -1 if e[1] == 'x-oak' else math.atan2((e[3] - o[0]) * .62, e[4] - o[1]) % (2 * math.pi))
        s['on'] = [[*e[:3], round(e[3], 5), round(e[4], 5), *e[5:]] for e in got]
    json.dump(S, open('data/shapes.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    return S
