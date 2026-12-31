"""What kind of country each place on the site is in: by the sea (s), by a river or a lake (r), in a wood (w), near the top of a hill (h) or in a town or village (t). An x means that nobody is sent there for food, because it's above a steep drop. For the spirit guide's food (js/veil-land.js): it names the nearest place of a kind that somebody hasn't been to, and a place that's been read about leaves the right food.
Run it by itself when places are added: python3 tools/lands.py. It asks OpenFreeMap and the height tiles, so it isn't part of build.py. Needs mapbox-vector-tile and Pillow. Writes data/lands.json, one entry for each place that is any of them. It's looser than js/veil-land.js about water and woods, because it only says where to head for. The spot itself has to be found."""
import json, math, os, io, urllib.request, concurrent.futures as cf
import mapbox_vector_tile as mvt
from PIL import Image
KEEP = os.environ.get('KEEP', '/tmp/w/t12'); os.makedirs(KEEP, exist_ok=True); Z = 12; N = 2 ** Z
def get(u, f):
    f = f'{KEEP}/{f}'
    if not os.path.exists(f): d = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read(); open(f, 'wb').write(d)
    return open(f, 'rb').read()
TPL = json.loads(get('https://tiles.openfreemap.org/planet', 'planet'))['tiles'][0]
X = lambda lo: (lo + 180) / 360; Y = lambda la: (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2
T = {}
def tile(x, y):
    if (x, y) not in T:
        out = []
        try: d = mvt.decode(get(TPL.replace('{z}', str(Z)).replace('{x}', str(x)).replace('{y}', str(y)), f'{x}_{y}.pbf'), default_options={'y_coord_down': True})
        except Exception as e: print('no tile', x, y, e); d = {}
        for l in ('water', 'waterway', 'landcover', 'place'):
            L = d.get(l) or {}; ext = L.get('extent', 4096)
            for f in L.get('features', []):
                k = f['properties'].get('class'); g = f['geometry']; c = g['coordinates']
                rings = {'Polygon': lambda: c, 'MultiPolygon': lambda: [r for p in c for r in p], 'LineString': lambda: [c], 'MultiLineString': lambda: c, 'Point': lambda: [[c]]}.get(g['type'], lambda: [])()
                out.append((l, k, [[(x + a / ext, y + b / ext) for a, b in r] for r in rings]))
        T[x, y] = out
    return T[x, y]
def inside(rings, x, y):
    n = False
    for r in rings:
        for (ax, ay), (bx, by) in zip(r, r[1:] + r[:1]):
            if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax: n = not n
    return n
def far(rings, x, y, shut):
    m = 9e9
    for r in rings:
        P = r + r[:1] if shut else r
        for (ax, ay), (bx, by) in zip(P, P[1:]):
            dx, dy = bx - ax, by - ay; u = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / ((dx * dx + dy * dy) or 1))); m = min(m, math.hypot(x - ax - u * dx, y - ay - u * dy))
    return m
H = {}; TOWN = {'city': 3000, 'town': 1300, 'village': 450}
def height(la, lo):
    z = 11; n = 2 ** z; x, y = X(lo) * n, Y(la) * n; k = (int(x), int(y))
    if k not in H: H[k] = Image.open(io.BytesIO(get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{k[0]}/{k[1]}.png', f'h{k[0]}_{k[1]}.png'))).convert('RGB')
    r, g, b = H[k].getpixel((min(255, int((x % 1) * 256)), min(255, int((y % 1) * 256)))); return r * 256 + g + b / 256 - 32768
def lands(la, lo):
    x, y = X(lo) * N, Y(la) * N; m = 40075016 * math.cos(math.radians(la)) / N; out = ''; F = []; r = 1300 / m
    for i in range(int(x - r), int(x + r) + 1):
        for j in range(int(y - r), int(y + r) + 1): F += tile(i, j)
    def near(ok, d): return any(ok(l, k) and ((l != 'waterway' and inside(R, x, y)) or far(R, x, y, l != 'waterway') * m < d) for l, k, R in F)
    if near(lambda l, k: l == 'water' and k == 'ocean', 400): out += 's'
    if near(lambda l, k: (l == 'water' and k in ('river', 'lake')) or (l == 'waterway' and k in ('river', 'canal')), 260): out += 'r'
    W = [R for l, k, R in F if l == 'landcover' and k == 'wood']; pts = [(0, 0)] + [(math.cos(a) * d / m, math.sin(a) * d / m) for d in (90, 200) for a in [i * math.pi / 4 for i in range(8)]]
    if sum(any(inside(R, x + a, y + b) for R in W) for a, b in pts) >= 8: out += 'w'
    h = height(la, lo); ring = [height(la + d * math.cos(a) / 111195, lo + d * math.sin(a) / (111195 * math.cos(math.radians(la)))) for d in (1000, 2000) for a in [i * math.pi / 4 for i in range(8)]]
    if (h > 280 and h > sum(ring) / 16) or (h > 90 and h - sorted(ring)[4] > 55 and h > sorted(ring)[11]): out += 'h'
    if any(l == 'place' and k in TOWN and R and math.hypot(R[0][0][0] - x, R[0][0][1] - y) * m < TOWN[k] for l, k, R in F): out += 't'
    steep = min(height(la + d * math.cos(a) / 111195, lo + d * math.sin(a) / (111195 * math.cos(math.radians(la)))) for d in (70, 140) for a in [i * math.pi / 4 for i in range(8)])
    if out and h - steep > 40: out += 'x'
    return out
if __name__ == '__main__':
    P = json.load(open('data/veil.json', encoding='utf8'))['g']['places']; need = {(int(X(p['lon']) * N), int(Y(p['lat']) * N)) for p in P}
    with cf.ThreadPoolExecutor(6) as ex: list(ex.map(lambda k: tile(*k), need))
    out = {p['id']: k for p in P if (k := lands(p['lat'], p['lon']))}
    json.dump(out, open('data/lands.json', 'w'), separators=(',', ':'), sort_keys=True); import collections
    print(len(P), len(out), collections.Counter(''.join(out.values())))
