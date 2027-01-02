"""The coast, rivers, lakes and woods at the two ends of the portal, kept on our own site like the ground there (tools/ground.py): img/water/<zoom>_<x>_<y>.pbf. James, 2 January 2027, 10:58: "Get a copy of the coast and water at Dover and Chigasaki to match the ground."
From OpenFreeMap, which is OpenStreetMap's map (credited in the same place), and in its own form, but with only the four layers that js/veil-land.js reads. Anything outside these squares still comes from there, and so does one of these if ours doesn't answer.
Run: python3 tools/water.py, when a new end is added, or now and then to take up changes to the map. It writes which squares there are into js/veil-land.js (OURS), and the ones wanted first on to the end of data/visit/<id>-ground.json, so run tools/ground.py before it if both are wanted. Then build."""
import gzip, json, math, os, re, time, urllib.request
from ground import ENDS
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('img/water', exist_ok=True)
WANT = {b'water', b'waterway', b'landcover', b'place'}; HALF = 10000   # metres each way, as in js/veil-sea.js
def ask(u):
    for k in range(7):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Encoding': 'gzip'}), timeout=60) as r: d = r.read(); return gzip.decompress(d) if d[:2] == b'\x1f\x8b' else d
        except Exception:
            if k == 6: raise
            time.sleep(1 + 2 * k)
def num(b, p):
    r = s = 0
    while True:
        x = b[p]; p += 1; r |= (x & 127) << s; s += 7
        if x < 128: return r, p
def layers(b):
    p = 0
    while p < len(b):
        s = p; k, p = num(b, p); assert k == 26, k; n, p = num(b, p); e = p + n; q = p; name = b''
        while q < e:
            t, q = num(b, q)
            if t & 7 == 2:
                m, q = num(b, q)
                if t >> 3 == 1: name = b[q:q + m]
                q += m
            elif t & 7 == 0: _, q = num(b, q)
            else: q += 4 if t & 7 == 5 else 8
        yield name, b[s:e]; p = e
def spot(z, la, lo): n = 2 ** z; return (lo + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n
if __name__ == '__main__':
    T = json.loads(ask('https://tiles.openfreemap.org/planet'))['tiles'][0]; OURS, every = [], set(); was = now = 0
    for i, (la, lo, _) in ENDS.items():
        first = []
        for z, more in ((11, 1), (12, 1)):
            x, y = spot(z, la, lo); r = HALF / (40075016 * math.cos(math.radians(la)) / 2 ** z) if z == 11 else .5
            x0, x1, y0, y1 = math.floor(x - r), math.floor(x + r), math.floor(y - r), math.floor(y + r)
            if z == 11: first = [f'img/water/11_{a}_{b}.pbf' for a in range(x0, x1 + 1) for b in range(y0, y1 + 1)]
            OURS.append([z, x0 - more, y0 - more, x1 + more, y1 + more]); every |= {(z, a, b) for a in range(x0 - more, x1 + more + 1) for b in range(y0 - more, y1 + more + 1)}
        f = f'data/visit/{i}-ground.json'; L = [q for q in json.load(open(f)) if '/water/' not in q]; json.dump(L + first, open(f, 'w'), separators=(',', ':')); print(i, len(first), 'wanted first')
    for z, a, b in sorted(every):
        d = ask(T.replace('{z}', str(z)).replace('{x}', str(a)).replace('{y}', str(b))); o = b''.join(l for n, l in layers(d) if n in WANT); was += len(gzip.compress(d)); now += len(gzip.compress(o)); open(f'img/water/{z}_{a}_{b}.pbf', 'wb').write(o)
    for f in os.listdir('img/water'):
        if tuple(map(int, f[:-4].split('_'))) not in every: os.remove('img/water/' + f)
    print(len(every), 'squares', was // 1024, 'KB there,', now // 1024, 'KB here squeezed,', sum(os.path.getsize('img/water/' + f) for f in os.listdir('img/water')) // 1024, 'KB as they lie')
    f = 'js/veil-land.js'; t = open(f, encoding='utf8').read(); n = re.sub(r'const OURS = \[.*?\];', 'const OURS = ' + json.dumps(OURS) + ';', t, count=1); assert 'const OURS' in n; open(f, 'w', encoding='utf8').write(n)
