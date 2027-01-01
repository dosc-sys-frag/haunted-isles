"""The map's tray on a phone, frame by frame: it's flicked up and down, and nothing in it may go from there to gone in one frame. python3 tools/test/tray.py [folder for pictures]"""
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
STATE = '''() => { const s = document.querySelector('#sheet'), b = document.querySelector('#shbody'); return { snap: s.dataset.snap, was: document.querySelectorAll('.sh-was').length, name: (document.querySelector('#shhead b') || {}).textContent, card: !!b.querySelector('.cd-row'), seen: getComputedStyle(b).visibility, going: s.getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations !== Infinity && a.playState !== 'finished').length }; }'''
WATCH = '''() => { window.__f = []; const t0 = performance.now(); const s = document.querySelector('#sheet'); (function f() { const p = document.querySelector('#shbody .pics-f,#shbody .d-img:not(.pics),#shbody .cd-row .ph'), w = document.querySelector('.sh-was'), g = document.querySelector('#shbody .tag,#shbody .cd-tag'), r = p && p.getBoundingClientRect(); const op = (e) => { let o = 1; for (; e && e !== s; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; }; window.__f.push([Math.round(performance.now() - t0), r ? Math.round(r.width) : 0, w ? +(+getComputedStyle(w).opacity).toFixed(2) : -1, g ? +op(g).toFixed(2) : -1]); if (performance.now() - t0 < 900) requestAnimationFrame(f); })(); }'''
with sync_playwright() as p:
    try: b = p.chromium.launch()
    except Exception: b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def page(reduced=False):
        c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, reduced_motion='reduce' if reduced else 'no-preference', service_workers='block'); g = c.new_page(); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e))); g.cdp = c.new_cdp_session(g); return g
    def flick(g, dy, y=None):
        r = g.evaluate("(() => { const r = document.querySelector('#grab').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 12]; })()"); x, y0 = r; y0 = y or y0; T = lambda t, y: g.cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if t == 'touchEnd' else [{'x': x, 'y': y}]})
        T('touchStart', y0)
        for i in range(1, 6): T('touchMove', y0 + dy * i / 5); g.wait_for_timeout(12)
        g.evaluate(WATCH); T('touchEnd', 0)
    def go(g, dy, name, want, card):
        flick(g, dy)
        if out:
            for i in range(5): g.screenshot(path=f'{out}/{name}-{i}.png')
        g.wait_for_timeout(1000); s = g.evaluate(STATE); f = g.evaluate('window.__f'); ok(name, s['snap'] == want and s['card'] == card and not s['was'] and not s['going'], s); return f, s
    for h in (sys.argv[2:] or ['#p-oxney', '#p-borley']):
        g = page(); g.goto(U + 'index.html' + h); g.wait_for_timeout(6000); print(h, g.evaluate(STATE))
        if g.evaluate(STATE)['snap'] == 'half': go(g, -120, 'half to full', 'full', False)
        f, s = go(g, 150, 'full to card', 'card', True); print('  picture', [x[1] for x in f][:26:2], 'old', [x[2] for x in f][:16:2], 'words', [x[3] for x in f][:26:2])
        f, s = go(g, -150, 'card to full', 'full', False); print('  picture', [x[1] for x in f][:26:2], 'old', [x[2] for x in f][:16:2], 'words', [x[3] for x in f][:26:2])
        ok('the picture grows, and does not jump', len(set(x[1] for x in f)) > 4)
        go(g, 150, 'full to card again', 'card', True); f, s = go(g, 120, 'card to low', 'slim', True); ok('low hides the words', s['seen'] == 'hidden')
        go(g, -120, 'low to card', 'card', True)
        n = g.evaluate(STATE)['name']; g.evaluate(WATCH); g.tap('#shhead [data-by="1"]'); g.wait_for_timeout(60); g.tap('#shhead [data-by="1"]'); g.wait_for_timeout(1000); s = g.evaluate(STATE); ok('two quick arrows', s['name'] != n and not s['was'] and not s['going'], s)
        flick(g, -150, 700); g.wait_for_timeout(70); flick(g, 90, 700); g.wait_for_timeout(70); flick(g, -150, 700); g.wait_for_timeout(1000); s = g.evaluate(STATE); ok('three flicks, each before the last had finished', s['snap'] == 'full' and not s['was'] and not s['going'], s)
        g.tap('#sh-x'); g.wait_for_timeout(60); 
        if out: g.screenshot(path=f'{out}/shut.png')
        g.wait_for_timeout(900); s = g.evaluate(STATE); ok('shut', s['snap'] == 'peek' and not s['was'], s); ok('no errors', not g.errs, g.errs[:3])
    g = page(True); g.goto(U + 'index.html' + (sys.argv[2:] or ['#p-oxney'])[0]); g.wait_for_timeout(6000)
    if g.evaluate(STATE)['snap'] == 'half': go(g, -120, 'reduced: up', 'full', False)
    flick(g, 150); s = g.evaluate(STATE); ok('no movement for those who have asked for none', not s['was'] and not s['going'], s)
print(bad, 'wrong'); sys.exit(bool(bad))
