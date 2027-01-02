"""Wander: going off round the country from ordinary Second sight and coming back (js/veil-wander.js), in Chrome as a phone. python3 tools/test/wander.py [folder for pictures]. Smoothness, sound and a real compass need a real phone."""
import os, sys, urllib.request, threading, http.server
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/wander'; T = '/tmp/veil-tiles'; os.makedirs(OUT, exist_ok=True); os.makedirs(T, exist_ok=True); bad = 0
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
def ok(t, c, x=''):
    global bad; bad += not c; print('ok  ' if c else 'FAIL', t, x)
def tiles(r):
    f = T + '/' + '_'.join(r.request.url.split('/')[-3:])
    try:
        if not os.path.exists(f):
            with urllib.request.urlopen(urllib.request.Request(r.request.url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as x: open(f, 'wb').write(x.read())
        r.fulfill(path=f, headers={'access-control-allow-origin': '*', 'content-type': 'application/json' if f.endswith('planet') else 'application/x-protobuf' if 'openfreemap' in r.request.url else 'image/png'})
    except Exception: r.abort()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']); E = []
    def ctx(**k):
        x = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, is_mobile=True, has_touch=True, service_workers='block', timezone_id='Europe/London', **k); x.route('**/elevation-tiles-prod/**', tiles); x.route('https://tiles.openfreemap.org/planet**', tiles); g = x.new_page(); g.on('pageerror', lambda e: E.append((str(e) + ' ' + (e.stack or '').split(chr(10))[1].strip())[:200])); return x, g
    HOME = (51.3217, 0.3728); x, g = ctx(geolocation=dict(latitude=HOME[0], longitude=HOME[1], accuracy=8), permissions=['geolocation', 'camera']); pic = lambda n: g.screenshot(path=f'{OUT}/{n}.png'); me = lambda: g.evaluate('[Veil.S.me.lat,Veil.S.me.lon]'); there = lambda: g.wait_for_function('!Visit.G.on', timeout=90000)
    g.goto(U + 'veil.html'); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_function('Veil.S.me && Veil.land.level() === 15', timeout=60000); g.wait_for_timeout(2500); pic('1-home')
    r = g.evaluate("(() => { const q = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }; return [q('#wan'), q('.dl'), q('.dl+.dl'), q('#closest'), document.querySelector('#foot').offsetHeight]; })()"); ok('the switch is between the two dials, over the buttons, and under neither', r[0][0] >= r[1][2] - 1 and r[0][2] <= r[2][0] + 1 and r[0][3] <= r[3][1], [[round(v) for v in q] if isinstance(q, list) else q for q in r]); up0 = g.evaluate("document.querySelector('#up').value"); z0 = g.evaluate('Veil.KIT.shot().z')
    g.tap('#wan'); g.wait_for_function('Veil.wandering()', timeout=20000); z1 = g.evaluate('Veil.KIT.shot().z'); ok('they go up softly from where they were', abs(z1 - z0) < 12, [round(z0), round(z1)]); g.wait_for_timeout(5000); ok('the switch says Return', g.inner_text('#wan span') == 'Return'); ok('and they are where they were standing', abs(me()[0] - HOME[0]) < 1e-3); g.wait_for_timeout(4000); ok('the small map is up, and says where', g.evaluate("!document.querySelector('#chart').classList.contains('away') && document.querySelector('#wanat').textContent").startswith('Wandering near '), g.inner_text('#wanat')); pic('2-wandering')
    a = g.evaluate('Veil.KIT.lay(%s,%s)' % (HOME[1], HOME[0])); g.evaluate("Veil.here({coords:{latitude:51.33,longitude:.38,accuracy:6,speed:0}})"); g.wait_for_timeout(300); ok("the phone's own position doesn't move them", abs(me()[0] - HOME[0]) < 2e-3)
    g.evaluate('Veil.S.look.el=-3'); g.wait_for_timeout(400); g.touchscreen.tap(190, 520); g.wait_for_timeout(400); ok('a touch on the ground sets off', g.evaluate('Visit.G.on || !document.querySelector("#card").hidden')); there(); g.evaluate('Veil.shut()')
    g.tap('#closest'); g.wait_for_timeout(1500); n = g.evaluate('[Veil.aim().name,Veil.aim().k,Math.round(Veil.aim().d)]'); ok('Nearest ghost goes to a ghost', n[1] == 'haunt', n); pic('3-on-the-way'); there(); g.wait_for_timeout(4500); ok('and gets there', g.evaluate('Veil.aim().d') < 60); pic('4-there')
    had = g.evaluate("localStorage.getItem('hi-favs')"); g.wait_for_function("document.querySelector('#find').textContent==='Scan ghost'", timeout=15000); k0 = g.evaluate('Veil.raw(Veil.aim())')
    for _ in range(40):
        if not g.evaluate('!!Veil.tagged()') and not g.evaluate('!!Veil.probe()'): g.evaluate('Veil.facing_()'); g.wait_for_timeout(1500); g.evaluate('Veil.find()')
        g.wait_for_timeout(1000)
        if g.evaluate('!!Veil.tagged()'): break
    ok('it can be scanned', g.evaluate('!!Veil.tagged()')); f = g.evaluate("JSON.parse(localStorage.getItem('hi-favs')||'{}')"); ok('and is kept as glimpsed, not caught', 'glimpse' + k0 in f and 'scan' + k0 not in f, list(f)); pic('5-scanned'); g.wait_for_function("!document.querySelector('#card').hidden", timeout=15000); g.wait_for_timeout(700); t = g.inner_text('#card'); ok('its card tells the story, and how to catch it', 'To catch it' in t and 'supernatural activity' not in t, t[:220].replace('\n', ' | ')); ok('with a way to put it on a trip, and no directions or coin', 'Add to a road trip' in t and 'Directions' not in t and not g.query_selector('#gd-fare')); pic('6-card')
    g.evaluate('Veil.leave();Veil.shut()'); far = g.evaluate("(() => { const p = Veil.place('glamis') || Veil.places().find(q => q.lat > 56 && q.k === 'haunt'); Veil.lead(Veil.KIT.goal(p)); return [p.n,p.lat,p.lon]; })()"); g.wait_for_timeout(900); pic('7-far'); g.wait_for_function("document.querySelector('#waft') && !document.querySelector('#waft').classList.contains('on')", timeout=30000); g.wait_for_timeout(1500); there(); g.wait_for_timeout(5000); q = me(); ok('hundreds of miles off is a moment in the dark', abs(q[0] - far[1]) < .02 and abs(q[1] - far[2]) < .03, [far, q]); pic('8-far-there'); ok('the small map knows', g.inner_text('#wanat') != 'Wandering', g.inner_text('#wanat'))
    g.evaluate('Veil.shut()'); g.tap('#wan'); g.wait_for_function('!Veil.wandering()', timeout=8000); g.wait_for_timeout(2500); q = me(); ok('Return puts them where the phone says it is now', abs(q[0] - 51.33) < 1e-3, q); ok('with everything as it was', g.evaluate("[document.querySelector('#up').value, Veil.S.fake, document.querySelector('#wan span').textContent, !!document.querySelector('#wanat'), getComputedStyle(document.querySelector('#chart')).visibility]") == [up0, False, 'Wander', False, 'hidden']); pic('9-back')
    g.evaluate("Veil.here({coords:{latitude:51.3305,longitude:.381,accuracy:5,speed:1}})"); g.wait_for_timeout(1500); ok('and walking works again', g.evaluate('Math.hypot(...Veil.C_)') > 5 or abs(me()[0] - 51.3305) < 1e-3)
    # caught in person
    at = g.evaluate("id => { const p = Veil.places().find(q => id.startsWith(q.id)); return [p.id, p.lat, p.lon]; }", k0); g.goto(U + f'veil.html?at={at[1] - .0001},{at[2]}&face=0'); g.wait_for_function('Veil.S.me', timeout=40000); g.wait_for_timeout(3000); g.evaluate('id => Veil.lead(Veil.KIT.goal(Veil.place(id)))', at[0]); g.wait_for_timeout(4000)
    for _ in range(40):
        if not g.evaluate('!!Veil.tagged()') and not g.evaluate('!!Veil.probe()'): g.evaluate('Veil.facing_()'); g.wait_for_timeout(1200); g.evaluate('Veil.find()')
        g.wait_for_timeout(1000)
        if g.evaluate('!!Veil.tagged()'): break
    f = g.evaluate("[Reading.has('%s'),Reading.saw('%s')]" % (k0, k0)); ok('scanned in person, it is caught and no longer only glimpsed', f == [True, False], f)
    # the switch again, twice, and Back while away
    g.goto(U + 'veil.html'); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_function('Veil.S.me', timeout=30000); g.wait_for_timeout(2000)
    for _ in range(2): g.tap('#wan'); g.wait_for_function('Veil.wandering()', timeout=20000); g.wait_for_timeout(1200); g.tap('#wan'); g.wait_for_function('!Veil.wandering()', timeout=8000); g.wait_for_timeout(1200)
    g.tap('#wan'); g.wait_for_function('Veil.wandering()'); g.wait_for_timeout(1000); g.click('#stop'); g.wait_for_timeout(800); ok('Back while away stops Second sight, and it can begin again', g.is_visible('#start') and not g.evaluate('Veil.wandering()')); g.click('#go'); g.wait_for_timeout(2500); ok('where they really are', g.evaluate('!!Veil.S.me && !Veil.S.fake'))
    # from a place's card
    g.goto(U + 'index.html#p-ghosthill'); g.wait_for_timeout(6000); ok('the full entry has it', g.evaluate("!!document.querySelector('#sheet a.wander[href=\"veil.html?wander=ghosthill\"]')")); pic('10-entry'); g.goto(U + 'about.html'); g.goto(U + 'index.html'); g.wait_for_timeout(500)
    g.goto(U + 'index.html#p-ghosthill'); g.wait_for_timeout(5000); g.evaluate("document.querySelector('#sheet a.wander').click()"); g.wait_for_url('**/veil.html?wander=ghosthill'); g.wait_for_function('window.Veil && Veil.wandering()', timeout=40000); ok('from a card it goes straight there and asks nothing', not g.is_visible('#start')); g.wait_for_function('Veil.aim()', timeout=15000); there(); g.wait_for_timeout(4000); pic('11-from-card'); ok('it is the right place', g.evaluate('Veil.aim().gid') == 'ghosthill'); g.tap('#wan'); g.wait_for_url('**/index.html#p-ghosthill', timeout=10000); ok('and Return goes back to the card', True)
    g.goto(U + 'visit-dover.html'); g.wait_for_function('window.Veil&&Veil.S.me', timeout=30000); ok('the two ends of the portal have no switch', not g.query_selector('#wan')); x.close()
    # a phone that won't say where it is
    x, g = ctx(permissions=[]); g.goto(U + 'veil.html'); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_timeout(3000); pic('12-no-location'); g.tap('#wan'); g.wait_for_function('Veil.wandering() && Veil.S.me', timeout=20000); g.wait_for_timeout(5000); pic('13-no-location-wandering'); ok('with no location, it starts them somewhere', True, g.evaluate("document.querySelector('#say').textContent")); g.tap('#wan'); g.wait_for_function('!Veil.wandering()'); g.wait_for_timeout(1500); ok('and Return says again that it needs to know', g.evaluate("!Veil.S.me && /location|where you are/.test(document.querySelector('#say').textContent)")); x.close()
    ok('no errors', not E, E[:4]); b.close()
sys.exit(bool(bad))
