"""The one way in for anything new, whatever kind it is: a place, a short haunting, an old stone, a ley or road, a told story, a Patterns piece, a trail, a date, an old print.
Get it into content/ first (tools/add.py for places, short hauntings, crop circles and dates; by hand for the rest), then:

    python3 tools/ready.py                    what is new or changed, and what each still needs
    python3 tools/ready.py ID                 rebuild, check the site, look at its pictures everywhere they are used, print it to be read
    python3 tools/ready.py ID --pictures      only the pictures (--all in place of ID does every photograph, and takes a while)
    python3 tools/ready.py ID --read "..."    say it has been read by somebody coming to it fresh, and what they said
    python3 tools/ready.py ID --looked        say the sheet of pictures has been looked at

What has been done is kept in content/ready.json beside a mark of the words and the pictures. Change either, and that one needs doing again.
ID is a place's id, or kind:id for the others, such as haunt:cloisters, stone:arthursstonedorstone, line:stmichael, story:oxney, piece:leys, trail:kent."""
import glob, hashlib, http.server, json, os, re, socket, sys, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import J, ROOT, build
import check, nights
os.chdir(ROOT)
BOOK = 'content/ready.json'; OUT = '/tmp/ready'
PHONE, DESK = (390, 664), (1280, 800)
strip = lambda h: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', h)).strip()
mark = lambda x: hashlib.sha1(json.dumps(x, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:10]
def pics(x):
    """Every picture named anywhere inside a piece of content."""
    F = set()
    def go(v):
        if isinstance(v, dict):
            if isinstance(v.get('f'), str) and re.fullmatch(r'[\w-]+', v['f']): F.add(v['f'])
            [go(k) for k in v.values()]
        elif isinstance(v, list): [go(k) for k in v]
    go(x); return sorted(f for f in F if glob.glob(f'img/{f}.*'))
def everything():
    """{key: the lines to read in the order they are met, its pictures, where it opens}"""
    D = {}; slug = J('content/slugs.json'); photo, etch = {}, {}
    for p in J('content/photos.json'): photo.setdefault(p['place'], []).append(p)
    for p in J('content/etchings.json'): etch.setdefault(p['place'], []).append(p)
    for f in glob.glob('content/places/*.json'):
        p = J(f); i = p['id']; D[i] = ([p['n'], p['tag']] + p['text'] + [p['visit']], [p.get('im'), p.get('ex'), etch.get(i)], [f'index.html#p-{i}', f'places/{slug.get(i)}/', f'trip.html#s={i}.' + ('dover' if i != 'dover' else 'rochester')])
    for h in J('content/haunts.json'): D['haunt:' + h['id']] = ([h['n'], h['line']], [photo.get(h['id']), etch.get(h['id'])], ['index.html#s-' + h['id']])
    for a in J('content/ancient.json'): D['stone:' + a['id']] = ([a['n'], a.get('text', '')], [photo.get(a['id']), etch.get(a['id'])], ['index.html#a-' + a['id']])
    M = J('content/lines.json')
    for l in J('content/site.json')['leys']: m = M.get(l['id'], {}); s = m.get('story') or []; D['line:' + l['id']] = ([l['n'], l['note']] + (s if isinstance(s, list) else [s]), [m.get('im')], ['index.html#l-' + l['id']])
    for f in glob.glob('content/stories/*.json'):
        s = J(f); D['story:' + s['id']] = ([s['title'], s['tag'], 'BUTTON: ' + s['begin']] + [b['x'] for x in s['beats'] for b in x['b'] if b['t'] == 'p'], [s['beats']], [f"story-{s['id']}.html"])
    h = open('patterns.html', encoding='utf8').read()
    for i, x in enumerate(re.split(r'(?=<div class="find(?: wide)?")', h)[1:]):
        x = x.split('<div class="acts"')[0]; t = strip(re.search(r'<h3>(.*?)</h3>', x, re.S)[1]); k = re.match(r'<div class="find[^>]*id="(\w+)"', x)
        D['piece:' + (k[1] if k else re.sub(r'\W+', '-', t.lower())[:28].strip('-'))] = ([t] + [strip(p) for p in re.findall(r'<(?:p|figcaption)[^>]*>(.*?)</(?:p|figcaption)>', x, re.S)], [{'f': f} for f in re.findall(r'src="img/([\w-]+)\.', x)], ['patterns.html'])
    for t in J('data/trails.json'): D['trail:' + t['id']] = ([t['n'], t['intro']], [(J(f"content/places/{t['lead']}.json") or {}).get('im')], ['trails.html'])
    for c in J('content/calendar.json'): D['date:' + re.sub(r'\W+', '-', f"{c['month']}-{c.get('day', '')}-{c['label']}".lower())[:40].strip('-')] = ([c['label'], c['text']], [], ['calendar.html'])
    return {k: (w, pics(p), o) for k, (w, p, o) in D.items()}
def file_mark(F): return mark([[f, [hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10] for p in sorted(glob.glob(f'img/{f}.*') + glob.glob(f'img/{f}_t.*'))]] for f in F] + [J('content/focus.json').get(f) for f in F])
def needs(D, B, k):
    w, F, _ = D[k]; b = B.get(k, {}); N = []
    if b.get('words') != mark(w): N.append('to be read')
    if F and b.get('pictures') != file_mark(F): N.append('its pictures to be looked at')
    if ':' not in k: N += nights.wants(k)
    return N
# ---------- pictures ----------
LISTS = ['places.html', 'trails.html', 'patterns.html', 'stories.html', 'pictures.html', 'scariest.html', 'about.html']
FIND = '''async(F)=>{const hit=(s)=>F.find(f=>new RegExp('/'+f+'(_t)?\\\\.(webp|jpg|png)').test('/'+s));
const L=[...document.images].filter(i=>hit(i.getAttribute('src')||''));L.forEach(i=>i.loading='eager');await Promise.all(L.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,6000)})));await new Promise(r=>setTimeout(r,500));
return L.map((i,n)=>{i.dataset.rdy=n;const c=getComputedStyle(i),w=i.offsetWidth,h=i.offsetHeight,a=w/h,m=i.naturalWidth/i.naturalHeight,p=c.objectPosition.split(' ').map(parseFloat);
return {n,f:hit(i.getAttribute('src')),small:/_t\\./.test(i.getAttribute('src')),ok:i.naturalWidth>0,w,h,nw:i.naturalWidth,nh:i.naturalHeight,fit:c.objectFit,lost:Math.round(100*(1-Math.min(a,m)/Math.max(a,m))),tall:m<a,p,where:(i.closest('[class]:not(img)')||{}).className||''}})}'''
def flat_edge(f):
    """A strip of one flat colour down one side, such as the white left under a badly cut scan."""
    import numpy as np
    from PIL import Image
    g = sorted(glob.glob(f'img/{f}.jpg') + glob.glob(f'img/{f}.webp') + glob.glob(f'img/{f}.png'))
    a = np.asarray(Image.open(g[0]).convert('L')).astype(float); n = max(4, int(min(a.shape) * .04)); mid = a[n:-n, n:-n].mean()
    return [s for s, e in dict(top=a[:n], bottom=a[-n:], left=a[:, :n], right=a[:, -n:]).items() if e.std() < 3 and abs(e.mean() - mid) > 90 and e.mean() > 225 and s != 'top']
def pictures(keys, D, sheet=True):
    from playwright.sync_api import sync_playwright
    from PIL import Image, ImageDraw
    import io
    os.makedirs(OUT, exist_ok=True); s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    H = type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}); srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    foc = J('content/focus.json'); bad = []; tiles = {k: [] for k in keys}; F = sorted({f for k in keys for f in D[k][1]})
    for f in F:
        for e in flat_edge(f): bad.append(f'{f}: a flat pale strip along the {e}. Cut it off')
    with sync_playwright() as p:
        exe = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(x)), None); b = p.chromium.launch(executable_path=exe, args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        for size, (w, h) in (('phone', PHONE), ('desktop', DESK)):
            for url, ks in [(u, [k]) for k in keys for u in D[k][2] if u not in LISTS and (sheet or u.startswith('places/'))] + [(u, keys) for u in LISTS]:
                fs = sorted({f for k in ks for f in D[k][1]})
                if not fs: continue
                own = url not in LISTS; g = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', reduced_motion='reduce').new_page()
                try:
                    g.goto(f'http://127.0.0.1:{port}/{url}', wait_until='load'); g.wait_for_timeout(3500 if 'index.html' in url or 'trip.html' in url else 900 if sheet else 150)
                    if url.startswith('story-') and g.locator('#go').count(): g.locator('#go').click(); g.wait_for_timeout(500)
                    R = g.evaluate(FIND, fs); at = f'{size}, {url.split("#")[0]}'
                    if own and not R and 'story' not in url: bad.append(f'{ks[0]}: no picture shows ({at})')
                    if own and g.evaluate('document.documentElement.scrollWidth>innerWidth+1'): bad.append(f'{ks[0]}: the page is wider than the screen ({at})')
                    seen = set()
                    for r in R:
                        if not r['ok']: bad.append(f"{r['f']}: does not load ({at})"); continue
                        if not r['w'] or not r['h']: continue
                        if r['fit'] == 'fill' and r['lost'] > 4: bad.append(f"{r['f']}: squashed or stretched ({at}, {r['where'][:30]})")
                        if r['fit'] == 'cover' and r['lost'] > 12 and not r['small'] and r['f'] in foc and r['tall'] == (r['nh'] > r['nw']) and abs(foc[r['f']][1 if r['tall'] else 0] - r['p'][1 if r['tall'] else 0]) > 12: bad.append(f"{r['f']}: cut in the wrong place, {r['lost']}% of it is lost ({at}, {r['where'][:30]})")
                        if r['fit'] == 'cover' and r['lost'] > 12 and own and 'd-img' in r['where']: bad.append(f"{r['f']}: should be shown whole and {r['lost']}% of it is lost ({at})")
                        if r['w'] > 1.8 * r['nw']: bad.append(f"{r['f']}: too small for where it is shown, {r['nw']} pixels across for {r['w']} ({at})")
                        way = (r['f'], r['where'], round(r['w'] / r['h'], 1))
                        if sheet and way not in seen and r['w'] > 30:
                            seen.add(way); e = g.locator(f"[data-rdy='{r['n']}']")
                            try: im = Image.open(io.BytesIO(e.screenshot(timeout=4000))).convert('RGB')
                            except Exception: continue
                            for k in ks:
                                if r['f'] in D[k][1]: tiles[k].append((im, f"{size[:5]} {url.split('#')[0].split('.')[0][:14]} {r['where'].split(' ')[0][:9]}", r['f']))
                except Exception as x: bad.append(f'{url}: {type(x).__name__} {str(x)[:90]}')
                g.context.close()
        b.close()
    srv.shutdown(); made = []
    for k, T in tiles.items():
        if not T: continue
        c = 6; S = Image.new('RGB', (c * 250, -(-len(T) // c) * 280), '#15191a'); d = ImageDraw.Draw(S)
        for n, (im, l, f) in enumerate(T): im.thumbnail((240, 240)); x, y = n % c * 250 + 5, n // c * 280 + 5; S.paste(im, (x, y)); d.text((x, y + 243), l, fill='white'); d.text((x, y + 256), f, fill='#9ab')
        o = f"{OUT}/{k.replace(':', '-')}.png"; S.save(o); made.append((o, len(T)))
    return bad, made
def night_sheets(ids):
    from playwright.sync_api import sync_playwright
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    H = type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}); srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        exe = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(x)), None); b = p.chromium.launch(executable_path=exe, args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        def page(u):
            c = b.new_context(viewport={'width': 390, 'height': 780}, device_scale_factor=2, service_workers='block'); c.add_init_script("sessionStorage.setItem('hi-cover','1')"); g = c.new_page(); g.goto(f'http://127.0.0.1:{port}/{u}'); return g
        out = nights.sheet(ids, page); b.close()
    srv.shutdown(); return out
# ---------- reading ----------
READ = """Read it once from the top, in the order a visitor meets it, as somebody who knows nothing about it. Then answer in your own words:
  1. What did it make you want to find out, and where were you told? If you knew before the end, what gave it away: the line at the top, a name, a caption, the button?
  2. Did any part tell you something that you'd already been told?
  3. What did the last sentence leave you with? Would it have been stronger if it had stopped sooner?
  4. Was there an "it", "they" or "there" that you couldn't place?
These are questions, not rules. Plenty of good ones say a thing twice on purpose, or tell you the ending first. If something was spoiled, the cure is usually to take a few words out or move them. Don't rewrite a piece that works."""
def main():
    a = sys.argv[1:]; B = J(BOOK) if os.path.exists(BOOK) else {}; D = everything()
    say = lambda o, n: a[a.index(o) + n] if o in a else None
    if '--start' in a:   # once only: everything that was here before this began
        json.dump({k: dict(words=mark(w), pictures=file_mark(F), said='here before 25 December 2026, not read this way') for k, (w, F, _) in sorted(D.items())}, open(BOOK, 'w', encoding='utf8'), ensure_ascii=False, indent=0); return 0
    if not a:
        N = {k: needs(D, B, k) for k in D}; N = {k: v for k, v in N.items() if v}
        for k, v in sorted(N.items()): print(f"  {k:34} {' and '.join(v)}")
        old = sum('not read this way' in b.get('said', '') for k, b in B.items() if k in D); print(f'\n{len(N)} new or changed and not finished. {old} of the {len(D)} older ones have not been read this way.'); return len(N) > 0
    keys = [k for k in D if ':' not in k] if '--all' in a else [x for i, x in enumerate(a) if not x.startswith('--') and a[i - 1] != '--read']; miss = [k for k in keys if k not in D]
    if miss: print('Nothing called', ', '.join(miss)); return 1
    if '--read' in a or '--looked' in a:
        for k in keys:
            b = B.setdefault(k, {})
            if '--read' in a: b['words'] = mark(D[k][0]); b['said'] = say('--read', 1)
            if '--looked' in a: b['pictures'] = file_mark(D[k][1])
        json.dump(dict(sorted(B.items())), open(BOOK, 'w', encoding='utf8'), ensure_ascii=False, indent=0); print('kept'); return 0
    stop = 0
    if '--pictures' not in a:
        print('1. Built and checked'); R = build(); stop = check.main(); D = everything()
        print('\n2. What it is joined to'); on = R.get('on', {})
        for k in keys: print(f'  {k}:', 'on ' + ', '.join(x[1] for x in on[k.split(':')[-1]]) if k.split(':')[-1] in on else 'not on a ley or an old road')
        print('  The table "What is joined to what" in ADDING.md has the parts done by hand: trails, themed rows, an older short haunting at the same spot.')
    bad, made = pictures(keys, D, '--all' not in a); print('\n3. Pictures'); [print('  PUT RIGHT:', x) for x in sorted(set(bad))] or print('  nothing wrong that can be measured')
    for o, n in made: print(f'  LOOK AT {o}: {n} ways it is shown. Has anybody lost a head, or a tower its top?')
    dated = [k for k in keys if ':' not in k and nights.of(k)]
    if '--pictures' not in a:
        print('\n   A date of its own')
        for k in keys:
            if k.startswith('date:'): print('  ' + k + ': run this for the place it belongs to as well'); continue
            if ':' in k: continue
            for x in nights.wants(k): print(f'  STILL NEEDS {x} ({k})'); stop = 1
            if nights.loose(k): print(f"  {k} says {', '.join(nights.loose(k))} and isn't on the calendar. Does something come back then, or did it happen on that day? If so, add it to content/calendar.json. If the date is only passing, leave it")
        if dated:
            for o in night_sheets(dated): print(f'  LOOK AT {o}: the wheel, the map and the words, as they will be on the night. Would somebody who knows the place know the drawing?')
        else: print('  none')
        print('\n4. ' + READ)
        for k in keys: print(f'\n--- {k}'); [print('  ' + x) for x in D[k][0]]
    return 1 if stop or bad else 0
if __name__ == '__main__': sys.exit(main())
