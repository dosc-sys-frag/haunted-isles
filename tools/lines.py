"""Which places stand on which ley, sun line, old road or corpse road. Run by build.py every time, so anything added to the map joins its line by itself.
A ley is a ruled line, so a place has to be within 250 m of it. A Roman road is measured from its surveyed course (content/courses.json, see tools/course.py), within 500 m, and nothing counts where the course has not been surveyed; the trackways, the roads of Tara and other roads with no survey are measured within 800 m of the line as drawn. A corpse road is a path: 200 m.
Where the sums put something on a line that is not truly on it (a beast that roams a whole moor, a theatre two streets from the road), name its id in the line's "off" in content/lines.json."""
import json, math, os
REACH = dict(ley=.25, long=.25, sky=.25, built=.25, path=.2, road=.8); SURVEYED = .5
def _xy(p, lat0): return (p[0] * 111.32 * math.cos(math.radians(lat0)), p[1] * 110.57)
def off(p, ll):
    """how far a point is from a line, in km, and how far along the line that is"""
    best = (9e9, 0); run = 0
    for i in range(len(ll) - 1):
        px, py = _xy(p, p[1]); ax, ay = _xy(ll[i], p[1]); bx, by = _xy(ll[i + 1], p[1]); dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy)
        t = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (L * L))); d = math.hypot(px - ax - t * dx, py - ay - t * dy)
        if d < best[0]: best = (d, run + t * L)
        run += L
    return best
def join(leys, places):
    """places: [kind letter, id, name, lon, lat]. Gives each line 'on' (what stands on it, in order along it) and returns what each place is on."""
    C = json.load(open('content/courses.json')) if os.path.exists('content/courses.json') else {}; back = {}
    for l in leys:
        on = []
        for t, i, n, lon, lat in places:
            if i in l.get('off', []): continue
            d, along = off((lon, lat), l['ll']); ok = d <= REACH[l['k']]
            if l['id'] in C: ok = d < 6 and min(off((lon, lat), r)[0] for r in C[l['id']]) <= SURVEYED
            if ok: on.append((along, [t, i, n]))
        l['on'] = [x for _, x in sorted(on, key=lambda x: x[0])]; l.pop('off', None)
        for t, i, n in l['on']: back.setdefault(i, []).append([l['id'], l['n'], l['k']])
    return back
