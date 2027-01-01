"""The coast and the towns of these islands as loose points, for the flight to the portal (js/veil-beacon.js): data/doors/coast.json. Run by hand when a county's shape changes: python3 tools/coast.py
The coast is every county's edge but for the parts that it shares with another. Each point is thousandths of a degree from the one before."""
import glob, json, math
KX = 69 * 1.609 * .6; KY = 111.2; STEP = 1.7; P = []
for c, f in enumerate(sorted(glob.glob('content/counties/*.shape.json'))):
    for r in json.load(open(f, encoding='utf8'))['area']:
        r = [(q[0], q[1]) for q in r]; left = 0
        for a, b in zip(r, r[1:] + r[:1]):
            L = math.hypot((b[0] - a[0]) * KX, (b[1] - a[1]) * KY)
            while left < L: u = left / L; P.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, c)); left += STEP
            left -= L
G = {}
for p in P: G.setdefault((int(p[0] * KX // 2), int(p[1] * KY // 2)), []).append(p)
def own(p):
    x, y = int(p[0] * KX // 2), int(p[1] * KY // 2)
    return not any(q[2] != p[2] and math.hypot((q[0] - p[0]) * KX, (q[1] - p[1]) * KY) < 1.7 for i in (-1, 0, 1) for j in (-1, 0, 1) for q in G.get((x + i, y + j), []))
def pack(L):
    o = []; a = b = 0
    for x, y in L: x, y = round(x * 1000), round(y * 1000); o += [x - a, y - b]; a, b = x, y
    return o
C = [p[:2] for p in P if own(p)]; T = sorted((t[1], t[2]) for t in json.load(open('data/towns.json', encoding='utf8')))
json.dump(dict(c=pack(C), t=pack(T)), open('data/doors/coast.json', 'w'), separators=(',', ':')); print(len(C), 'on the coast,', len(T), 'towns')
