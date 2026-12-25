"""The surveyed course of each Roman road on the map, for measuring what stands beside it. The roads are drawn town to town, which can be a mile or two off the real line.
Run by hand when a Roman road is added: python3 tools/course.py PATH/results_itinere_gb_corrected.geojson
Source: Itiner-e (de Soto, Pazout, Brughmans and others, 2025, CC BY 4.0), Britain subset with its datum put right by Tristan Hotham (Zenodo 23673516, 2026). Writes content/courses.json, which build.py reads and the site never downloads."""
import json, math, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
def xy(p, lat0): return ((p[0]) * 111.32 * math.cos(math.radians(lat0)), p[1] * 110.57)
def seg(p, a, b):
    lat0 = p[1]; px, py = xy(p, lat0); ax, ay = xy(a, lat0); bx, by = xy(b, lat0); dx, dy = bx - ax, by - ay
    t = 0 if dx == dy == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy), i_bear(a, b)
def i_bear(a, b):
    x1, y1 = xy(a, a[1]); x2, y2 = xy(b, a[1]); return math.degrees(math.atan2(x2 - x1, y2 - y1)) % 180
def near(p, ll):
    return min((seg(p, ll[i], ll[i + 1]) for i in range(len(ll) - 1)), key=lambda x: x[0])
def main(src):
    F = json.load(open(src))['features']; S = json.load(open('content/site.json', encoding='utf8')); out = {}
    for l in S['leys']:
        if l['k'] != 'road' or 'Roman' not in l['who']: continue
        keep = []
        for f in F:
            for part in f['geometry']['coordinates']:
                run = []
                for i in range(len(part) - 1):
                    mid = [(part[i][0] + part[i + 1][0]) / 2, (part[i][1] + part[i + 1][1]) / 2]; d, b = near(mid, l['ll']); db = abs(i_bear(part[i], part[i + 1]) - b); db = min(db, 180 - db)
                    if d < 3.0 and db < 35:
                        if not run: run = [part[i]]
                        run.append(part[i + 1])
                    elif run: keep.append(run); run = []
                if run: keep.append(run)
        if keep: out[l['id']] = [[[round(x, 4), round(y, 4)] for x, y in r] for r in keep]
    json.dump(out, open('content/courses.json', 'w'), separators=(',', ':'))
    for l in S['leys']:
        if l['id'] in out:
            n = sum(math.hypot(*[a - b for a, b in zip(xy(r[i], r[i][1]), xy(r[i + 1], r[i][1]))]) for r in out[l['id']] for i in range(len(r) - 1)); print(f"{l['n']:32} drawn {l['km']:>5} km, surveyed {round(n):>5} km")
        elif l['k'] == 'road' and 'Roman' in l['who']: print(f"{l['n']:32} NO surveyed course found")
if __name__ == '__main__': main(sys.argv[1])
