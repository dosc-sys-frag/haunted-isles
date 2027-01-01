"""An iPhone that leaves the page shifted after its keyboard has gone: the bar and the lantern still end up in their places. The phone is pretended. python3 tools/test/keyboard.py [folder for pictures]"""
import os, sys, functools, http.server, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
out = sys.argv[1] if len(sys.argv) > 1 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
bad = 0
def ok(n, good, more=''):
    global bad; bad += not good; print('ok  ' if good else 'FAIL', n, more)
# the numbers a phone gives, and ours to set
FAKE = """(() => { const V = new EventTarget(); Object.assign(V, { height: 844, width: 390, offsetTop: 0, offsetLeft: 0, scale: 1 }); window.__V = V; Object.defineProperty(window, 'visualViewport', { value: V }); Object.defineProperty(navigator, 'standalone', { value: true });
  window.__set = (o) => { Object.assign(V, o); V.dispatchEvent(new Event('resize')); V.dispatchEvent(new Event('scroll')); }; })()"""
FIVE = "Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });"   # as an iPhone says
UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
BAR = "Math.round(document.querySelector('.site-nav').getBoundingClientRect().bottom)"; LAMP = "Math.round(document.querySelector('.sn-more').getBoundingClientRect().top)"; ADR = "document.documentElement.classList.contains('adrift')"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    def page(path, fake=FAKE, w=390):
        c = b.new_context(viewport={'width': w, 'height': 844}, has_touch=True, is_mobile=w < 900, user_agent=UA, service_workers='block'); c.add_init_script(FIVE + (fake or '')); g = c.new_page(); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e))); g.goto(U + path, wait_until='domcontentloaded'); g.wait_for_selector('.site-nav', state='attached'); g.wait_for_load_state('load'); g.wait_for_timeout(1800); return g
    g = page('places.html'); top = g.evaluate(LAMP); ok('at rest', g.evaluate(BAR) == 844 and not g.evaluate(ADR))
    g.focus('#pq'); g.evaluate('__set({height:520,offsetTop:324})'); g.wait_for_timeout(200); ok('the keyboard is up: nothing is moved', not g.evaluate(ADR))
    y = g.evaluate('scrollY'); g.evaluate("document.activeElement.blur(); __set({height:844,offsetTop:324})"); g.wait_for_timeout(1000)
    ok('the keyboard went and the page stayed shifted: the bar is at the foot of what can be seen', g.evaluate(BAR) == 844 + 324, g.evaluate(BAR)); ok('the lantern too', g.evaluate(LAMP) == top + 324, g.evaluate(LAMP)); ok('the page has not moved', g.evaluate('scrollY') == y)
    g.evaluate('__set({offsetTop:100})'); g.wait_for_timeout(100); ok('it follows', g.evaluate(BAR) == 944)
    g.evaluate('__set({offsetTop:0})'); g.wait_for_timeout(100); ok('the phone puts itself right: so does the bar', g.evaluate(BAR) == 844 and not g.evaluate(ADR))
    g.evaluate('__set({offsetTop:200,scale:2,height:422})'); g.wait_for_timeout(100); ok('zoomed in with two fingers: left alone', not g.evaluate(ADR)); g.evaluate('__set({offsetTop:0,scale:1,height:844})')
    g.set_viewport_size({'width': 390, 'height': 520}); g.evaluate('__set({height:520})'); g.wait_for_timeout(150); ok('opened from the home screen and every number is short: the bar still goes to the foot', g.evaluate(BAR) == 844, g.evaluate(BAR)); g.set_viewport_size({'width': 390, 'height': 844}); g.evaluate('__set({height:844})'); g.wait_for_timeout(150); ok('and back', not g.evaluate(ADR) and g.evaluate(BAR) == 844)
    ok('no errors', not g.errs, g.errs)
    g = page('places.html', FAKE.replace('offsetTop: 0', 'offsetTop: 324')); ok('it had already happened on the page before', g.evaluate(BAR) == 1168, g.evaluate(BAR))
    for f in ('index.html', 'almanac.html', 'plan.html', 'veil.html', 'account.html', 'stories.html'):
        g = page(f); ok(f + ': nothing moved, no errors', not g.evaluate(ADR) and not g.errs, g.errs)
    g = page('places.html', None); g.focus('#pq'); g.evaluate('document.activeElement.blur()'); g.evaluate('scrollTo(0,700)'); g.wait_for_timeout(1000); ok('a phone without the fault', g.evaluate(BAR) == 844 and g.evaluate('scrollY') == 700 and not g.evaluate(ADR)); out and g.screenshot(path=out + '/places.png')
    g = page('places.html', None, 1280); ok('a computer', not g.evaluate(ADR))
print('all well' if not bad else f'{bad} wrong'); sys.exit(bool(bad))
