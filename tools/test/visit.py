"""Going round Chigasaki and Dover from a chair (visit-*.html, js/veil-visit.js), in Chrome as a phone. python3 tools/test/visit.py [address]. Needs the site served: python3 -m http.server 8123. Smoothness, sound and a finger need a real phone."""
import os, sys, urllib.request
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123/'; T = '/tmp/veil-tiles'; os.makedirs(T, exist_ok=True); bad = 0; SENT = []
def ok(t, c, x=''):
    global bad; bad += not c; print('ok  ' if c else 'FAIL', t, x)
def heights(r):
    f = T + '/' + '_'.join(r.request.url.split('/')[-3:])
    if not os.path.exists(f):
        with urllib.request.urlopen(urllib.request.Request(r.request.url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as x: open(f, 'wb').write(x.read())
    SENT.append(os.path.getsize(f)); r.fulfill(path=f, headers={'access-control-allow-origin': '*'})
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']); x = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, is_mobile=True, has_touch=True, service_workers='block'); x.route('**/elevation-tiles-prod/**', heights); x.route('https://tiles.openfreemap.org/planet**', lambda r: r.abort()); g = x.new_page(); E = []; GOT = []; g.on('pageerror', lambda e: E.append(str(e))); g.on('request', lambda r: GOT.append(r.url))
    arrived = lambda: g.wait_for_function('!Visit.G.on', timeout=90000)
    for who, far in (('chigasaki', 'Portal to Dover'), ('dover', 'Portal to Chigasaki')):
        GOT.clear(); SENT.clear(); g.goto(U + f'visit-{who}.html'); g.wait_for_function('window.Veil&&Veil.S.me', timeout=30000); ok(f'{who}: no ghosts of Japan fetched before the land is up', not any('ghosts-' in u for u in GOT)); ok('and not the whole country', not any(u.split('?')[0].endswith('data/veil.json') for u in GOT)); g.wait_for_timeout(8000); print('     heights', len(SENT), 'squares,', sum(SENT) // 1024, 'KB')
        ok('the light to the other end is there', g.evaluate("Veil.lights().some(l=>l.k==='door'&&l.name===" + repr(far) + ')')); ok('it never asks where they are', g.evaluate('Veil.S.fake'))
        a = g.evaluate('[Veil.S.me.lat,Veil.S.me.lon]'); g.evaluate('Veil.nearest()'); g.wait_for_timeout(600); ok('Nearest ghost sets off', g.evaluate('Visit.G.on')); arrived(); ok('and gets there', g.evaluate('Veil.aim().d<60'), g.evaluate('[Veil.aim().name,Math.round(Veil.aim().d)]')); one = g.evaluate('Veil.aim().name')
        g.evaluate('Veil.leave();Veil.nearest()'); g.wait_for_timeout(600); arrived(); ok('the next is somewhere else', g.evaluate('Veil.aim().name') != one, g.evaluate('Veil.aim().name')); g.evaluate('Veil.leave();Veil.shut()'); g.wait_for_timeout(1500)
        ok('a touch on the ground goes there', g.evaluate('Visit.walk(200,560)&&Visit.G.free')); arrived()
    ids = g.evaluate("fetch('data/visit/chigasaki.json').then(r=>r.json()).then(d=>d.g.places.map(p=>p.href).concat(d.g.leys.map(l=>l.href)))"); miss = [h for h in ids if not x.request.get(U + h).ok]; ok('every place and road in Japan has its page', not miss and len(ids) == 48, miss)
    for h in ['japan/', 'visit-dover.html', 'crossing.html'] + ids[:2]: ok('not for search engines: ' + h, 'noindex' in x.request.get(U + h).text())
    ok('no errors', not E, E[:3]); b.close()
sys.exit(bool(bad))
