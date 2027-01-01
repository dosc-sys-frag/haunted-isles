"""Checks the camera page (veil.html) on a bad signal, with none, and with a rough idea of where somebody is. James, 29 December 2026: "allow for a bad connection due to lack of data or being indoors".
Run: python3 tools/test/veil-signal.py [folder for the pictures]. A real train or cellar is still the real test."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/veil-signal'; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://localhost:{srv.server_port}/veil.html'
bad = 0; HELD = []
def ok(n, good, more=''):
    global bad; bad += not good; print('ok  ' if good else 'FAIL', n, more)
# the phone's location: a rough answer at once, and the accurate one when it's told to
GEO = '''(() => { const at = (la, lo, a) => ({ coords: { latitude: la, longitude: lo, accuracy: a, speed: null } }); let w = null; window.Geo = { good: (la, lo, a) => w && w(at(la, lo, a)), go: (la, lo, v) => { const p = at(la, lo, 8); p.coords.speed = v; w && w(p); } };
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition: (f, e, o) => setTimeout(() => f(at(51.3245, 0.3790, 1400)), 120), watchPosition: (f) => { w = f; return 1; }, clearWatch: () => { w = null; } } }); })()'''
with sync_playwright() as p:
    P = os.environ.get('HTTPS_PROXY'); b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'], **({'proxy': {'server': P, 'bypass': 'localhost'}} if P else {}))
    def page(sw='block', geo=False):
        x = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, is_mobile=True, has_touch=True, geolocation=dict(latitude=51.3217, longitude=.3728, accuracy=8), permissions=['geolocation', 'camera'], service_workers=sw); g = x.new_page(); g.err = []; g.on('pageerror', lambda e: g.err.append(str(e)))
        g.add_init_script("DeviceOrientationEvent.requestPermission = async () => 'granted'; setInterval(() => window.Veil && Veil.S.on && Veil.steady({ alpha: 269, beta: 84, gamma: 0, webkitCompassHeading: 89.6, webkitCompassAccuracy: 8 }), 50)")
        if geo: g.add_init_script(GEO)
        return x, g
    # it starts at 2 miles now, where there may be no lights at all, so the test looks further out
    def go(g): g.evaluate('Veil.S.far = 10'); g.click('#go'); g.wait_for_function('Veil.S.me', timeout=20000); g.evaluate('Veil.S.far = 10')
    level = 'Veil.land.level()'
    # only ever opened the veil, and then no signal
    x, g = page('allow'); g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.wait_for_function('navigator.serviceWorker.controller', timeout=20000); g.wait_for_timeout(3000); go(g); g.wait_for_function(level + ' === 15', timeout=60000); g.wait_for_timeout(1500); x.set_offline(True)
    try: g.goto(U, wait_until='commit', timeout=20000); g.wait_for_selector('#go:not([disabled])', timeout=20000); go(g); g.wait_for_function(level + ' === 15', timeout=20000); ok('one visit, then no signal: it opens, with the hills and the ground', g.evaluate('Veil.lights().length') > 3)
    except Exception as e: ok('one visit, then no signal: it opens, with the hills and the ground', False, str(e)[:200])
    g.wait_for_timeout(2500); g.screenshot(path=OUT + '/no-signal.png'); ok('and nothing goes wrong', not g.err, g.err[:2]); x.close()
    # the far-off server never answers
    x, g = page(); x.route('**/elevation-tiles-prod/**', lambda r: HELD.append(r)); g.goto(U); g.wait_for_selector('#go:not([disabled])'); go(g); g.wait_for_function(level + ' === 9', timeout=15000); g.wait_for_timeout(2500); ok('the ground never answers: the skyline is there', g.evaluate('Veil.lights().length') > 3 and not g.is_visible('#say'), g.inner_text('#say')); g.screenshot(path=OUT + '/never-answers.png'); ok('and nothing goes wrong', not g.err, g.err[:2]); x.close()
    # no hills at all, and then they come
    x, g = page(); no = lambda r: r.abort(); x.route('**/elevation-tiles-prod/**', no); x.route('**/img/hills/**', no); g.goto(U); g.wait_for_selector('#go:not([disabled])'); go(g); g.wait_for_timeout(2500); ok('no land at all: it says so once', "can't see the hills yet" in g.inner_text('#say'), g.inner_text('#say')); g.screenshot(path=OUT + '/no-land.png')
    x.unroute('**/elevation-tiles-prod/**', no); x.unroute('**/img/hills/**', no); g.evaluate("dispatchEvent(new Event('online'))"); 
    try: g.wait_for_function(level + ' === 15', timeout=40000); ok('and the land comes by itself when the signal does', True)
    except Exception: ok('and the land comes by itself when the signal does', False, g.evaluate(level))
    x.close()
    # the list of ghosts fails, and it tries again
    x, g = page(); n = [0]
    def twice(r): n[0] += 1; r.abort() if n[0] < 4 else r.continue_()
    x.route('**/data/veil.json*', twice); g.goto(U); g.wait_for_function("document.querySelector('#go').textContent === 'Try again'", timeout=20000); ok('the ghosts don\'t load: there\'s a button and a plain line', g.is_visible('#nosig') and g.is_enabled('#go'), g.inner_text('#nosig')); g.screenshot(path=OUT + '/try-again.png'); g.wait_for_function("document.querySelector('#go').textContent === 'Start'", timeout=40000); ok('and it gets there by itself', not g.query_selector('#nosig')); x.close()
    # a rough idea first
    x, g = page(geo=True); g.goto(U); g.wait_for_selector('#go:not([disabled])'); go(g); g.wait_for_function(level + ' === 9', timeout=15000); q = g.evaluate('[Veil.S.rough, Math.min(...Veil.lights().map(p => p.d)), Veil.lights().length]'); ok('a rough position: skyline and far lights only', q[0] and q[1] >= 300 and q[2] > 3, q); g.wait_for_timeout(1800); g.screenshot(path=OUT + '/rough.png')
    g.click('#closest') if g.is_visible('#closest') else None; ok('and nobody is led anywhere on the strength of it', not g.evaluate('Veil.aim() && Veil.aim().name'))
    g.evaluate('Geo.good(51.3217, 0.3728, 8)'); g.wait_for_function(level + ' === 15', timeout=60000); q = g.evaluate('[Veil.S.rough, Veil.S.me.lat, Veil.S.me.lon]'); ok('the accurate one takes over', q == [False, 51.3217, 0.3728], q); ok('and nothing goes wrong', not g.err, g.err[:2]); g.wait_for_timeout(2000); g.screenshot(path=OUT + '/settled.png')
    # the camera is asked for at the start and left off (James, 29 December, 11:40 and 11:45)
    x2, g2 = page(); g2.add_init_script("(() => { const m = navigator.mediaDevices, f = m.getUserMedia.bind(m); window.asked = 0; m.getUserMedia = (o) => { asked++; return f(o); }; })()"); g2.goto(U); g2.wait_for_selector('#go:not([disabled])'); go(g2); g2.wait_for_timeout(1500); on = "document.body.classList.contains('on-cam')"
    ok('the camera is asked for at the start, and stays off', g2.evaluate(f'asked === 1 && !{on}')); g2.wait_for_selector('#camn:not([hidden])', timeout=30000); ok('then a note by its button', 'Turn on the camera' in g2.inner_text('#camn'), g2.inner_text('#camn')); g2.wait_for_timeout(700); g2.screenshot(path=OUT + '/note.png'); g2.click('#camn'); g2.wait_for_function(on, timeout=8000); ok('and tapping it turns it on', not g2.is_visible('#camn')); g2.wait_for_timeout(1200); g2.screenshot(path=OUT + '/note-on.png')
    g2.click('#camb'); g2.wait_for_timeout(300); ok('and the button turns it off', not g2.evaluate(on)); g2.click('#find'); g2.wait_for_function(on + ' && Veil.scanned()', timeout=12000); ok('scanning the land turns the camera on first', True); ok('and nothing goes wrong', not g2.err, g2.err[:2]); x2.close()
    # on a train
    g.evaluate("(() => { for (let i = 1; i < 6; i++) setTimeout(() => Geo.go(51.3217 + i * 0.0009, 0.3728, 40), i * 1000); })()"); g.wait_for_timeout(5600); ok('going fast: no ground is fetched, only the hills', g.evaluate('Veil.S.fast === true'), g.evaluate('[Veil.S.fast, Veil.land.level(), document.querySelector("#say").textContent]')); g.evaluate("Geo.go(51.3265, 0.3728, 1)"); g.wait_for_function('!Veil.S.fast && ' + level + ' === 15', timeout=60000); ok('and it comes when they slow down', True)
    # Back, and Start again
    g.click('#stop'); g.wait_for_timeout(400); g.click('#go'); g.wait_for_timeout(700); q = g.evaluate('[!!Veil.S.me, Veil.land.level()]'); ok('Back and Start again picks up where it was', q[0] and q[1] >= 9, q); x.close(); b.close()
print(bad, 'wrong'); sys.exit(bad > 0)
