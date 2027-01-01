"""The ground on the radar, for going round a place from a chair (js/veil-radar.js): the coast, rivers, railways, main roads, harbour walls and the names of towns, for six and a half miles round. One small file for each place, data/visit/ID-radar.json, in metres east and north of where they start. Run it by hand when a place is added: python3 tools/radar.py. It asks OpenFreeMap, so it isn't part of build.py. Needs mapbox-vector-tile and shapely.
James, 1 January 2027, 20:30: "I think you should have the coastline showing on the radar or something architecturally to show you roughly where you are on it geographically"."""
import glob, gzip, json, math, os, urllib.request
import mapbox_vector_tile as mvt
from shapely.geometry import shape, box, LineString, MultiLineString
from shapely.ops import unary_union, linemerge
from shapely.affinity import affine_transform
Z = 12; N = 2 ** Z; HALF = 10500; KEEP = '/tmp/radar-tiles'; os.makedirs(KEEP, exist_ok=True)
def get(u, f):
    f = f'{KEEP}/{f}'
    if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read())
    return open(f, 'rb').read()
TPL = json.loads(get('https://tiles.openfreemap.org/planet', 'planet'))['tiles'][0]; X = lambda lo: (lo + 180) / 360 * N; Y = lambda la: (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * N
def pack(g, tol, least):
    """as short lists of steps: x, y, then how far on to the next, in metres"""
    out = []
    for l in getattr(g, 'geoms', [g]):
        if l.is_empty or l.length < least: continue
        P = [(round(a), round(b)) for a, b in l.simplify(tol).coords]; f = list(P[0])
        for (a, b), (c, d) in zip(P, P[1:]): f += [c - a, d - b]
        out.append(f)
    return out
def one(v):
    la, lo = v['stand']; per = 40075016 * math.cos(math.radians(la)) / N; cx, cy = X(lo), Y(la); r = HALF / per; edge = box(-HALF, -HALF, HALF, HALF); G = {k: [] for k in ('sea', 'river', 'rail', 'road', 'pier')}; names = []
    for tx in range(int(cx - r), int(cx + r) + 1):
        for ty in range(int(cy - r), int(cy + r) + 1):
            d = mvt.decode(get(TPL.replace('{z}', str(Z)).replace('{x}', str(tx)).replace('{y}', str(ty)), f'{tx}_{ty}.pbf'), default_options={'y_coord_down': True}); mine = box((tx - cx) * per, -(ty + 1 - cy) * per, (tx + 1 - cx) * per, -(ty - cy) * per)
            for layer in ('water', 'waterway', 'transportation', 'place'):
                L = d.get(layer) or {}; e = L.get('extent', 4096)
                for f in L.get('features', []):
                    p = f['properties']; k = p.get('class'); g = affine_transform(shape(f['geometry']), [per / e, 0, 0, -per / e, (tx - cx) * per, -(ty - cy) * per])
                    if layer == 'place':
                        if k in ('city', 'town', 'suburb', 'village') and mine.contains(g): names.append((p.get('rank', 20), p.get('name:en') or p.get('name_en') or p.get('name:latin') or p.get('name'), k, g.x, g.y))
                        continue
                    to = 'sea' if layer == 'water' and k == 'ocean' else 'river' if (layer == 'water' and k == 'river') or (layer == 'waterway' and k == 'river') else 'rail' if layer == 'transportation' and k == 'rail' and not p.get('service') else 'road' if layer == 'transportation' and k in ('motorway', 'trunk', 'primary') and not p.get('ramp') else 'pier' if layer == 'transportation' and k == 'pier' else None
                    if not to: continue
                    g = g.buffer(0) if 'Polygon' in g.geom_type else g; g = g.intersection(mine.buffer(1))
                    if to == 'river' and 'Polygon' in g.geom_type: to = 'wide'; G.setdefault('wide', [])
                    if not g.is_empty: G[to].append(g)
    sea = unary_union(G['sea']).buffer(4).buffer(-4).intersection(edge) if G['sea'] else None; out = {'at': [la, lo], 'half': HALF}
    if sea and not sea.is_empty:
        P = [p for p in getattr(sea, 'geoms', [sea]) if p.geom_type == 'Polygon' and p.area > 3e4]; out['sea'] = [[pack(LineString(r.coords), 14, 0)[0] for r in [p.exterior] + [i for i in p.interiors if i.length > 260]] for p in P]
        line = unary_union([LineString(r.coords) for p in P for r in [p.exterior] + [i for i in p.interiors if i.length > 260]]).intersection(edge.buffer(-20)); out['coast'] = pack(linemerge(line) if line.geom_type == 'MultiLineString' else line, 14, 100)
    for k, tol, least in (('river', 22, 500), ('rail', 30, 900), ('road', 30, 700), ('pier', 10, 120)):
        if G[k]: u = unary_union([g for g in G[k] if 'Line' in g.geom_type]); u = linemerge(u) if u.geom_type == 'MultiLineString' else u; out[k] = pack(u.simplify(tol), tol, least)
    if G.get('wide'): w = unary_union(G['wide']).buffer(3).buffer(-3).intersection(edge); out['wide'] = [pack(LineString(p.exterior.coords), 16, 0)[0] for p in getattr(w, 'geoms', [w]) if p.geom_type == 'Polygon' and p.area > 2e4]
    seen = []; order = {'city': 0, 'town': 1, 'suburb': 2, 'village': 3}
    for rank, n, k, x, y in sorted(names, key=lambda q: (order[q[2]], q[0])):
        if n and all(math.hypot(x - a, y - b) > (1500 if k in ('village', 'suburb') else 900) for _, a, b, _ in seen): seen.append((n, x, y, order[k]))
    out['names'] = [[n, round(x), round(y), k] for n, x, y, k in seen][:40]; f = f"data/visit/{v['id']}-radar.json"; s = json.dumps(out, ensure_ascii=False, separators=(',', ':')); open(f, 'w', encoding='utf8').write(s)
    print(f, len(s) // 1024, 'KB,', round(len(gzip.compress(s.encode())) / 1024, 1), 'squeezed |', {k: len(out.get(k, [])) for k in ('sea', 'coast', 'river', 'wide', 'rail', 'road', 'pier')}, '|', [n[0] for n in out['names'][:14]])
if __name__ == '__main__':
    for f in sorted(glob.glob('content/visit/*.json')):
        v = json.load(open(f, encoding='utf8'))
        if isinstance(v, dict) and 'stand' in v: one(v)
