"""The way in to the county pages, at the top of Places: a map of the isles with every county that has a page lit up. A tap picks the nearest one, and its own shape comes up beside it with a light for each place.
A county turns up here by itself as soon as it has its two files in content/counties/. The names underneath are ordinary links, so nobody has to hit a small county, and search engines can follow them."""
import json, math, re
import counties
from places import G, e
B = json.load(open('content/isles.json', encoding='utf8'))
def xy(lon, lat): return B['kx'] * lon + B['cx'], B['ky'] * math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))) + B['cy']
def thin(P, t):
    """Leaves out the points that make no difference at this size."""
    if len(P) < 3: return P
    (x, y), (u, v) = P[0], P[-1]; L = math.hypot(u - x, v - y); far = [abs((u - x) * (y - b) - (x - a) * (v - y)) / L if L > 1e-9 else math.hypot(a - x, b - y) for a, b in P[1:-1]]; m = max(far)
    if m < t: return [P[0], P[-1]]
    i = far.index(m) + 1; return thin(P[:i + 1], t)[:-1] + thin(P[i:], t)
def path(R, d):
    """Each point as how far it is from the one before, which is the same drawing in about half the letters."""
    def num(v): s = f'{v:.{d}f}'.rstrip('0').rstrip('.') or '0'; s = '0' if s == '-0' else s; return s.replace('0.', '.', 1) if s.startswith(('0.', '-0.')) else s
    out = ''
    for r in R:
        if len(r) <= 3: continue
        r = [(round(x, d), round(y, d)) for x, y in r]; out += f'M{num(r[0][0])} {num(r[0][1])}l'; bits = []
        for (a, b), (x, y) in zip(r, r[1:]):
            for v in (num(x - a), num(y - b)): bits.append(v if not bits or v[0] == '-' else ' ' + v)
        out += ''.join(bits) + 'z'
    return out
COL = dict(haunt='a9d8d2', strange='ff9a62', folk='7fa9ee', stones='e8c868')
def html():
    C = sorted(counties.all_(), key=lambda c: c['n']); out, cards, names = [], [], []; later = {}
    n = {c['id']: [p for p in G['places'] if p['pl'].split(',')[-1].strip() in c['ends']] for c in C}; first = max(C, key=lambda c: len(n[c['id']]))['id']
    dots = ''.join(f'<path d="{"".join("M%.1f %.1fh0" % xy(p["lon"], p["lat"]) for p in G["places"] if p["k"] == k)}" stroke="#{c}"/>' for k, c in COL.items())
    for c in C:
        i = c['id']; A = [[xy(*q) for q in r] for r in json.load(open(f'content/counties/{i}.shape.json', encoding='utf8'))['area']]; B2 = counties.bulk(A); X = [q[0] for r in B2 for q in r]; Y = [q[1] for r in B2 for q in r]
        d = path([thin(r, .12) for r in A[:max(6, len(B2))]], 1); mx, my = (min(X) + max(X)) / 2, (min(Y) + max(Y)) / 2; out.append(f'<path class="co" data-c="{i}" data-x="{mx:.1f}" data-y="{my:.1f}" d="{d}"/>')
        k = 100 / max(max(X) - min(X), max(Y) - min(Y)); f = lambda q: (50 + (q[0] - mx) * k, 50 + (q[1] - my) * k); s = path([thin([f(q) for q in r], .3) for r in A], 1)
        at = [['%.1f' % v for v in f(xy(p['lon'], p['lat']))] + [p['k']] for p in n[i]]; later[i] = dict(s=s, p=[[float(x), float(y), k_] for x, y, k_ in at])
        # only the first card has its shape in the page. The rest are fetched once the page is up (js/places.js, fill), because all of them together were more than everything else on Places
        pic = f'<path class="g1" d="{s}"/><path class="g2" d="{s}"/><path class="sh" d="{s}"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="url(#i-{k_})"/>' for x, y, k_ in at) + '<path class="pt" d="' + ''.join(f'M{x} {y}h0' for x, y, _ in at) + '"/>' if i == first else ''
        cards.append(f'<a class="isl-card" id="isl-{i}" data-n="{e(c["n"])}" href="counties/{i}/"{"" if i == first else " hidden"}><svg viewBox="-9 -9 118 118" aria-hidden="true">{pic}</svg><b style="--l:{max(len(w) for w in c["n"].split())}">{e(c["n"])}</b><small>{len(n[i])} places</small><span class="btn go">See them</span></a>')
        names.append((n[i][0]['nat'], f'<li><a href="counties/{i}/"><span>{e(re.sub("^(the |County )", lambda m: "" if m[1] == "the " else m[1], c["n"]))}</span> <small>{len(n[i])}<span class="vh"> places</span></small></a></li>'))
    json.dump(later, open('data/isles.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    grad = ''.join(f'<radialGradient id="i-{k}"><stop offset="0" stop-color="#{c}" stop-opacity=".95"/><stop offset=".28" stop-color="#{c}" stop-opacity=".45"/><stop offset=".62" stop-color="#{c}" stop-opacity=".12"/><stop offset="1" stop-color="#{c}" stop-opacity="0"/></radialGradient>' for k, c in COL.items())
    return f'''<link rel="later" id="islfile" href="data/isles.json"><div class="sect byco"><h2>Places by county</h2><p>Tap one on the map, or open a country to see its counties.</p><div class="isl" id="isl" data-first="{first}"><svg class="isl-map" viewBox="-3 -3 {B["w"] + 6:.1f} {B["h"] + 6:.1f}" aria-hidden="true"><defs>{grad}</defs><path class="edge" d="{B["p"]}"/><path class="land" d="{B["p"]}"/><g class="dots">{dots}</g>{"".join(out)}<circle class="ring" r="8.5"/></svg><div class="isl-side" aria-live="polite">{"".join(cards)}</div></div><div class="acc isl-acc">''' + ''.join(f'<details data-t="{t}"><summary><h3 class="isl-nat">{dict([("N. Ireland", "Northern Ireland")]).get(t, t)}</h3><small>{(lambda q: str(q) + (" county" if q == 1 else " counties"))(sum(k == t for k, _ in names))}</small></summary><ul class="isl-names">{"".join(x for k, x in sorted(names, key=lambda y: re.sub("<[^>]+>|^County ", "", re.sub("<li><a[^>]*><span>(County )?", "", y[1]))) if k == t)}</ul></details>' for t in ('England', 'Scotland', 'Wales', 'N. Ireland', 'Ireland', 'Isle of Man') if any(k == t for k, _ in names)) + f'''</div><p class="isl-more">We're adding more counties every week.</p><p class="p-all"><a class="btn" href="places/" data-every="1">See all {len(G["places"])} places</a></p></div>'''
