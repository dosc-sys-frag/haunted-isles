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
        g.wait_for_function('window.Visit.radar&&!Visit.radar.shut()', timeout=20000); ok('the radar is up, with its ground', g.evaluate("fetch(document.querySelector('#radarfile').href).then(r=>r.json()).then(d=>d.sea.length>0&&d.coast.length>0)"))
        g.evaluate("Veil.card(Veil.lights().find(l=>l.gid))"); g.wait_for_timeout(900); ok('it goes when a card comes up', g.evaluate('Visit.radar.shut()')); g.evaluate('Veil.shut()'); g.wait_for_timeout(1100); ok('and comes back after', not g.evaluate('Visit.radar.shut()'))
        # an arrow held (James, 1 January 2027, 19:25: "it needs to do it faster and more responsively when you press it")
        at = "(()=>{const S=Veil.S;return [(S.me.lon-%s)*111195*Math.cos(S.me.lat*Math.PI/180)+Veil.C_[0],(S.me.lat-%s)*111195+Veil.C_[1]]})()" % tuple(g.evaluate('[Veil.S.me.lon,Veil.S.me.lat]')); g.wait_for_timeout(1500)
        el, high = g.evaluate('Veil.S.look.el'), g.evaluate('Visit.K().shot().z-Veil.land.at(0,0)'); g.evaluate('Visit.drive(true)'); g.wait_for_timeout(350); ok('an arrow held: moving within a third of a second', g.evaluate('Visit.G.v') > 15, round(g.evaluate('Visit.G.v')))
        g.evaluate('Veil.S.look.az=(Veil.S.look.az+90)%360'); g.wait_for_timeout(500); a = g.evaluate(at); g.wait_for_timeout(700); c = g.evaluate(at); way = __import__('math').degrees(__import__('math').atan2(c[0] - a[0], c[1] - a[1])) % 360; az = g.evaluate('Veil.S.look.az'); ok('turning the view steers', abs((way - az + 180) % 360 - 180) < 8, [round(way), round(az)])
        ok('the view isn\'t tipped for them, and they keep their height', abs(g.evaluate('Veil.S.look.el') - el) < 0.01 and -3 < g.evaluate('Visit.K().shot().z-Veil.land.at(0,0)') - high < 25)   # it rises for a hill that's coming, and never sinks
        g.evaluate('Visit.drive(false)'); g.wait_for_timeout(450); a = g.evaluate(at); ok('it stops when they let go', not g.evaluate('Visit.G.on')); g.wait_for_timeout(1500); c = g.evaluate(at); ok('and stays stopped while the land is laid out again', abs(c[0] - a[0]) + abs(c[1] - a[1]) < 1 and g.evaluate('Math.hypot(Veil.C_[0],Veil.C_[1])<1'))
        # the radar turns them and never moves them (James, 1 January 2027, 21:17 and 21:18)
        a = g.evaluate(at); az = g.evaluate('Veil.S.look.az'); q = g.locator('#radar canvas').bounding_box(); cx, cy = q['x'] + q['width'] / 2, q['y'] + q['height'] / 2; g.mouse.move(cx, cy - 36); g.mouse.down(); [g.mouse.move(cx + 36 * __import__('math').sin(k / 10), cy - 36 * __import__('math').cos(k / 10)) for k in range(1, 11)]; g.mouse.up(); t = (g.evaluate('Veil.S.look.az') - az + 180) % 360 - 180; ok('a finger taken round the radar turns them with it', abs(t + 57.3) < 3, round(t))
        g.touchscreen.tap(cx + 10, cy - 30); g.wait_for_timeout(700); c = g.evaluate(at); ok('and a touch on it goes nowhere', not g.evaluate('Visit.G.on') and abs(c[0] - a[0]) + abs(c[1] - a[1]) < 1)
        g.evaluate('Veil.nearest()'); g.wait_for_timeout(600); ok('Nearest ghost still sets off after it', g.evaluate('Visit.G.on&&!Visit.G.drive')); arrived(); g.evaluate('Veil.leave();Veil.shut()')
        # into the portal's page by accident, and back to the same spot (James, 1 January 2027, 21:21)
        w = g.evaluate('[Veil.S.me.lat,Veil.S.me.lon,Veil.S.look.az]'); g.evaluate('Visit.leave()'); g.wait_for_url('**/crossing.html**'); g.wait_for_selector('#back.on', timeout=20000); g.click('#back'); g.wait_for_url('**/visit-' + who + '.html**'); g.wait_for_function('window.Veil&&Veil.S.me', timeout=30000); g.wait_for_timeout(1500); n = g.evaluate('[Veil.S.me.lat,Veil.S.me.lon,Veil.S.look.az]'); ok('Back from the portal page is where they were', all(abs(p - q) < 2e-4 for p, q in zip(w[:2], n[:2])) and abs(w[2] - n[2]) < 2, [w, n])
    ids = g.evaluate("fetch('data/visit/chigasaki.json').then(r=>r.json()).then(d=>d.g.places.map(p=>p.href).concat(d.g.leys.map(l=>l.href)))"); miss = [h for h in ids if not x.request.get(U + h).ok]; ok('every place and road in Japan has its page', not miss and len(ids) == 48, miss)
    for h in ['japan/', 'visit-dover.html', 'crossing.html'] + ids[:2]: ok('not for search engines: ' + h, 'noindex' in x.request.get(U + h).text())
    ok('no errors', not E, E[:3]); b.close()
sys.exit(bool(bad))
