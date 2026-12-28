"""The one way in. Takes a draft, checks it, adds it, rebuilds everything joined to it and checks the lot again.
If anything fails, nothing is changed.
usage: python3 tools/add.py inbox/DRAFT.json [--photo PICTURE.jpg] [--dry]
A draft is one entry or a list of them. Each has a "type": place, haunt, crop, calendar or edit. See ADDING.md."""
import json, os, re, shutil, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import J, km, build, ROOT
import check, glob
os.chdir(ROOT)
KEEP = ['content', 'data', 'patterns.html', 'about.html', 'places.html', 'themes', 'calendar.html', 'almanac.html', 'sightings.html', 'gradings.html', 'scariest.html']
def save(f, d): json.dump(d, open(f, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
def photo(src, i):
    from PIL import Image
    I = Image.open(src).convert('RGB'); I.thumbnail((900, 900)); I.save(f'img/{i}.jpg', quality=80, progressive=True); I.save(f'img/{i}.webp', quality=66, method=6); w, h = I.size; a = 4 / 3
    I.crop(((w - min(w, h * a)) / 2, (h - min(h, w / a)) / 2, (w + min(w, h * a)) / 2, (h + min(h, w / a)) / 2)).resize((360, 270)).save(f'img/{i}_t.jpg', quality=74)
    return w, h
def cal_errors(e):
    miss = [k for k in ('month', 'day', 'label', 'kind', 'where', 'link', 'text') if k not in e]
    return [f'calendar entry is missing {miss}'] if miss else []
def add(d, pic):
    """returns errors, warnings, what it touched"""
    t = d.pop('type', None); P = [J(f) for f in sorted(glob.glob('content/places/*.json'))]; T = []
    if t == 'place':
        cal = d.pop('calendar', []); d.setdefault('im', None); d.setdefault('ex', None)
        if pic:
            w, h = photo(pic, d['id']); d['im'] = dict(f=d['id'], w=w, h=h, c=dict(dict(a='Unknown', l='', u=''), **(d.get('credit') or {})))
        d.pop('credit', None); E, W = check.place(d, P, new=True)
        for e in cal: E += cal_errors(e)
        if E: return E, W, T
        save(f"content/places/{d['id']}.json", d); T.append(f"places: {len(P) + 1} now")
        T.append('heat map: one more point' if d['k'] != 'stones' else 'heat map: unchanged, because stones are left out')
        T.append('gradings: ' + check.TEMPER[d['grade']['temper']] + f", {check.PLACE[d['grade']['place']]}")
        moved = [p['n'] for p in P if sum(km(p, q) < km(p, d) for q in P if q is not p) < 3]; T.append('nearby places change for: ' + (', '.join(moved) or 'nobody'))
        if cal: save('content/calendar.json', J('content/calendar.json') + cal); T.append(f'calendar: {len(cal)} added')
        I = {p['id']: p for p in P}; near = {t['n'] for t in J('content/themes.json') if t.get('near') for s in t['places'] if s in I and km(I[s], d) < 25}
        if near: T.append('could go in a theme (content/themes.json), as well as any that fits what it's about: ' + ', '.join(sorted(near)))
        import lines; S = J('content/site.json')['leys']; M = J('content/lines.json'); [l.update(M.get(l['id'], {})) for l in S]; on = lines.join(S, [['p', d['id'], d['n'], d['lon'], d['lat']]]).get(d['id'], [])
        T.append('leys and old roads: ' + ('now on ' + ', '.join(x[1] for x in on) + '. Built by itself; if it is not truly on one, name it in that line\'s "off" in content/lines.json' if on else 'not on any'))
        hs = [h['n'] for h in J('content/haunts.json') if km(h, d) < .35]
        if hs: W.append(f'already there as a shorter haunting, which should come out: {hs}')
        if not d['im']: T.append('no picture yet')
        return [], W, T
    if t == 'haunt':
        H = J('content/haunts.json'); E = [f'missing {k}' for k in ('n', 'lat', 'lon', 'line', 'what') if k not in d]
        W = [] if check.URL.match(d.setdefault('src', '')) else ['credit: no link for the source']
        if W and not d.get('looked'): E.append('credit is missing something, so say in "looked" where it was searched for')
        if E: return E, [], T
        if any(km(h, d) < .2 or h['n'] == d['n'] for h in H) or any(km(p, d) < .35 for p in P): E.append('already on the map, or right beside something that is')
        if not 10 <= len(d['line'].split()) <= 55: E.append('the line should be 10 to 55 words')
        m = re.search(check.META, d['line'], re.I)
        if m: E.append(f'talks about itself or judges the story: "{m[0]}"')
        if not (check.BOX[0] < d['lon'] < check.BOX[2] and check.BOX[1] < d['lat'] < check.BOX[3]): E.append('outside Britain and Ireland')
        if E: return E, [], T
        save('content/haunts.json', H + [{k: d[k] for k in ('n', 'lat', 'lon', 'line', 'src', 'what', 'looked', 'cty', 'nat', 'ask') if k in d}]); return [], W, ['shorter hauntings: one more', 'heat map: one more point']
    if t == 'crop':
        E = [f'missing {k}' for k in ('n', 'cty', 'lat', 'lon', 'date') if k not in d]
        W = [] if check.URL.match(d.setdefault('src', '')) else ['credit: no link for the source']
        if E: return E, [], T
        if not re.fullmatch(r'(\d{1,2} )?[A-Z][a-z]+ \d{4}', d['date']): E.append('date should read like 21 June 2026')
        C = J('data/crops.json'); hit = next((x for x in C['c'] if x[4] and km(dict(lon=x[0], lat=x[1]), d) < .35), None)
        if hit and any(x[0] == d['date'] for x in hit[5]): E.append('already there')
        if E: return E, [], T
        if hit: hit[5].append([d['date'], d['src']])
        else: C['c'].append([round(d['lon'], 4), round(d['lat'], 4), d['n'], d['cty'], 1, [[d['date'], d['src']]]])
        json.dump(C, open('data/crops.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); return [], W, ['crop circles: one more', 'totals on Patterns and About']
    if t == 'calendar':
        E = cal_errors(d)
        if not E: save('content/calendar.json', J('content/calendar.json') + [d])
        return E, [], ['calendar: one more']
    if t == 'edit':
        f = f"content/places/{d['id']}.json"
        if not os.path.exists(f): return [f"no place called {d['id']}"], [], T
        c = J(f); ch = d['changes']; bad = [k for k in ch if k not in c]
        if bad: return [f'no such field: {bad}'], [], T
        if 'text' in ch and 'checked' not in ch: c['checked'] = None; T.append('the text changed, so it is marked as not re-checked')
        c.update(ch); E, W = check.place(c, P)
        if not E: save(f, c)
        return E, W, T + [f"{d['id']}: {', '.join(ch)} changed"]
    return [f'type is {t}, not place, haunt, crop, calendar or edit'], [], T
def main():
    a = sys.argv[1:]; f = a[0]; dry = '--dry' in a; pic = a[a.index('--photo') + 1] if '--photo' in a else None
    D = J(f); D = D if isinstance(D, list) else [D]
    tmp = tempfile.mkdtemp(); [shutil.copytree(k, f'{tmp}/{k}') if os.path.isdir(k) else shutil.copy(k, tmp) for k in KEEP]; imgs = set(os.listdir('img')); bad = False
    try:
        for d in D:
            who = d.get('id') or d.get('n') or d.get('label'); E, W, T = add(dict(d), pic)
            print(f'\n{who}: ' + ('REFUSED' if E else 'fits'))
            for x in E: print('  stop:', x)
            for x in W: print('  look at:', x)
            if not E: [print('  ', x) for x in T]
            bad |= bool(E)
        if not bad:
            print('\nrebuilt:', build()); E, W = check.connected(); [print('  stop:', x) for x in E]; [print('  look at:', x) for x in W if any((d.get('id') or '~') + ':' in x for d in D)]; bad = bool(E)
    except Exception as e: bad = True; print('stopped:', type(e).__name__, e)
    if bad or dry:
        for k in KEEP:
            if os.path.isdir(k): shutil.rmtree(k); shutil.copytree(f'{tmp}/{k}', k)
            else: shutil.copy(f'{tmp}/{k}', k)
        for x in set(os.listdir('img')) - imgs: os.remove(f'img/{x}')
        print('\nNothing was changed.' if bad else '\nDry run. Nothing was changed.')
    else: print('\nAdded. It is not finished yet. Next: python3 tools/ready.py ' + ' '.join({'haunt': 'haunt:'}.get(d.get('type'), '') + d['id'] for d in D if d.get('id')))
    shutil.rmtree(tmp); return bad
if __name__ == '__main__': sys.exit(1 if main() else 0)
