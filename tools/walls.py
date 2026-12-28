"""A building that comes through the veil (js/veil-walls.js). Reads content/walls/ID.src.json, fetches the outlines it names from OpenStreetMap (ODbL, credited on veil.html), and writes content/walls/ID.json.
Run by hand, once for each building: python3 tools/walls.py dover. build.py copies what it makes into data/."""
import sys, os, json, math, urllib.request
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); ID = sys.argv[1]
S = json.load(open(f'content/walls/{ID}.src.json', encoding='utf8'))
with urllib.request.urlopen('https://api.openstreetmap.org/api/0.6/map.json?bbox=' + ','.join(map(str, S['box'])), timeout=90) as r: D = json.load(r)['elements']
N = {e['id']: [round(e['lon'], 7), round(e['lat'], 7)] for e in D if e['type'] == 'node'}; W = {e['id']: e['nodes'] for e in D if e['type'] == 'way'}
gone = [p['n'] for p in S['parts'] if p['id'] not in W]; assert not gone, f'not in OpenStreetMap any more: {gone}'
out = dict(parts=[dict(ll=[N[i] for i in W[p['id']]][p.get('from', 0):p.get('to', 9999) + 1], ends=p.get('ends', 0), h=p['h'], w=p['w'], c=p.get('c', 0), flat=p.get('flat', 0)) for p in S['parts']], spots=[])
# the turrets at the corners of a keep: squares standing up out of the top of it
for p in S['parts']:
    T = p.get('turrets')
    for lo, la in (T or {}).get('at', []):
        q = [T['turn'] + 45 + 90 * i for i in range(5)]; r = T['wide'] / 2 ** .5
        out['parts'].append(dict(ll=[[round(lo + r * math.sin(math.radians(a)) / 111320 / math.cos(math.radians(la)), 7), round(la + r * math.cos(math.radians(a)) / 110570, 7)] for a in q], h=p['h'] + T['up'], b=p['h'] - 1, w=p['w'], c=p.get('c', 0), flat=1))
for s in S['spots']:
    q = {k: v for k, v in s.items() if k not in ('way', 'from', 'to')}
    if 'way' in s: q['go'] = [N[i] for i in W[s['way']]][s['from']:s['to'] + 1]; q['ll'] = q['go'][0]
    out['spots'].append(q)
json.dump(out, open(f'content/walls/{ID}.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); print(ID, len(out['parts']), 'pieces,', len(out['spots']), 'ghosts,', os.path.getsize(f'content/walls/{ID}.json'), 'bytes')
