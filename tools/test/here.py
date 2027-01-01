"""Where am I, on the map: asked for only when it's pressed, the lantern, moving, being refused, and what's passed to Second sight. python3 tools/test/here.py [folder for pictures]"""
import os, sys, functools, http.server, threading, json
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
out = sys.argv[1] if len(sys.argv) > 1 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
bad = 0
def ok(n, good, more=''):
    global bad; bad += not good; print('ok  ' if good else 'FAIL', n, more)
SPY = '''(() => { window.__asked = 0; const g = navigator.geolocation; for (const k of ['getCurrentPosition', 'watchPosition']) { const f = g[k].bind(g); g[k] = (...a) => { window.__asked++; return f(...a); }; } try { sessionStorage.setItem('hi-cover', '1'); } catch (e) {} const r = Storage.prototype.removeItem; Storage.prototype.removeItem = function (k) { if (k === 'hi-here') window.__here = this.getItem(k); return r.call(this, k); }; })()'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    def page(at=None, allow=True, w=390, h=844):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 900, is_mobile=w < 900, device_scale_factor=2 if w < 900 else 1, service_workers='block', geolocation=at, permissions=['geolocation'] if allow else []); c.add_init_script(SPY); g = c.new_page(); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e)))
        g.goto(U + 'index.html'); g.wait_for_function('window.__map && window.__map.loaded()', timeout=90000); g.wait_for_timeout(2500); return c, g
    def shot(g, n):
        if out: g.screenshot(path=f'{out}/{n}.png')
    LAMP = "(() => { const e = document.querySelector('.melamp'); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)]; })()"
    W = {'latitude': 51.3600, 'longitude': 1.0262, 'accuracy': 30}
    c, g = page(W); ok('nothing is asked before the press', g.evaluate('__asked') == 0); shot(g, '1-before')
    g.click('#b-here'); g.wait_for_timeout(5500); a = g.evaluate(LAMP); z = g.evaluate('__map.getZoom()'); shot(g, '2-here')
    ok('one question, the lantern is up and the map is there', g.evaluate('__asked') == 1 and a and abs(a[0] - 195) < 30 and z > 10.9, (a, z)); ok('no list', g.evaluate("document.querySelector('#sheet').dataset.snap") == 'peek')
    c.set_geolocation({'latitude': 51.3650, 'longitude': 1.0362, 'accuracy': 30}); g.wait_for_timeout(2500); a2 = g.evaluate(LAMP); ok('it moves', a2 != a, (a, a2))
    g.click('#b-here'); g.wait_for_timeout(400); c.set_geolocation({'latitude': 51.3660, 'longitude': 1.0362, 'accuracy': 30}); g.wait_for_timeout(1500); ok('a second press takes it away, and it stays away', not g.evaluate(LAMP) and not g.evaluate("document.querySelector('#b-here').classList.contains('on')"))
    g.click('#b-here'); g.wait_for_timeout(2500); ok('a third brings it back', bool(g.evaluate(LAMP)))
    g.evaluate('__map.jumpTo({center:[-4.35,55.2],zoom:4.4})'); g.wait_for_timeout(500); q = g.evaluate('(() => { const q = __map.project([1.0362,51.366]); return [q.x, q.y]; })()'); a = g.evaluate(LAMP); w = g.evaluate("document.querySelector('.melamp svg').getBoundingClientRect().height"); ok('and is 30% smaller there', 30 < w < 35, w); ok('from far out it stands on the spot', abs(a[0] - q[0]) < 2 and abs(a[1] - q[1]) < 2, (a, q))
    ok('nothing is kept on the phone meanwhile', g.evaluate("sessionStorage.getItem('hi-here')") is None)
    g.click('.site-nav a[href*="veil.html"]'); g.wait_for_timeout(5000); h = json.loads(g.evaluate('window.__here') or 'null'); ok('Second sight is told, once', h and abs(h['lo'] - 1.0362) < .001 and g.evaluate("sessionStorage.getItem('hi-here')") is None, h); ok('no errors', not g.errs, g.errs)
    c, g = page(None, False); c.clear_permissions(); g.click('#b-here'); g.wait_for_timeout(1500); shot(g, '3-refused'); ok('refused: says so', 'switched off' in g.evaluate("(document.querySelector('.toast:last-of-type')||{}).textContent||''") and not g.evaluate(LAMP), g.errs)
    c, g = page({'latitude': 35.33, 'longitude': 139.4, 'accuracy': 30}); g.click('#b-here'); g.wait_for_timeout(1500); shot(g, '4-japan'); ok('a long way off: says so', 'too far' in g.evaluate("[...document.querySelectorAll('.toast')].map((t) => t.textContent).join()") and not g.evaluate(LAMP), g.errs)
    c, g = page(dict(W, accuracy=4000)); g.evaluate("location.hash = 'p-oxney'"); g.wait_for_timeout(3000); g.evaluate("document.querySelector('#b-here').click()"); g.wait_for_timeout(5000); shot(g, '5-rough'); ok('a place was open: it lowers, and nothing breaks', not g.errs and g.evaluate("document.querySelector('#sheet').dataset.snap") in ('slim', 'peek'), g.errs)
    c, g = page(W); g.evaluate("document.querySelector('#fd-near').click()"); g.wait_for_timeout(3500); shot(g, '6-near'); ok('Near me has the lantern and its list', bool(g.evaluate(LAMP)) and g.evaluate("document.querySelector('#sheet').dataset.snap") == 'half', g.errs); g.click('#b-here'); g.wait_for_timeout(500); ok('and the button puts that one out too', not g.evaluate(LAMP) and not g.errs, g.errs)
    c, g = page(W, w=1440, h=900); g.click('#b-here'); g.wait_for_timeout(5000); shot(g, '7-computer'); ok('a computer', bool(g.evaluate(LAMP)) and not g.errs, g.evaluate(LAMP))
print('all well' if not bad else f'{bad} wrong'); sys.exit(bool(bad))
