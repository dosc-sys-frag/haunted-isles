"""Your Haunted Isles with hundreds of ghosts scanned: a few show, the rest are in folds, and only what's open is drawn. python3 tools/test/folds.py [port]"""
import http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8793
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever, daemon=True).start(); B = f'http://127.0.0.1:{PORT}/'; bad = []
def ok(what, yes, got=''):
    print('  ok  ' if yes else '  NO  ', what, '' if yes else got)
    if not yes: bad.append(what)
W = json.load(open('data/ghosts.json')); ALL = [p['id'] for p in json.load(open('data/list.json'))['places'] if p['id'] in W][:300]; JV = json.load(open('data/visit/chigasaki.json')); JW = list(JV['w']); JP = [p['id'] for p in JV['g']['places']]
def go(b, wide, here, there, favs, tracks):
    c = b.new_context(viewport=dict(width=1280 if wide else 390, height=800), service_workers='block'); g = c.new_page(); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e) + (e.stack or '')[:400])); g.goto(B + 'privacy.html')
    t = int(time.time() * 1000); f = {'scan' + x: [t - i * 1000, 1] for i, x in enumerate(ALL[:here] + JW[:there])} | {x: [t - i, 1] for i, x in enumerate(JP[:favs])}
    sw = dict(at=t, pet=dict(name='Barry'), runs={f'track{i}, road': dict(n=f'Track {i}', t=i, r=[[40 + i, 2, 20000, 'Barry']]) for i in range(tracks)})
    g.evaluate("([f, s]) => { localStorage.setItem('hi-favs', JSON.stringify(f)); if (s) localStorage.setItem('hi-swimmer', JSON.stringify(s)); }", [f, sw if tracks else None]); g.goto(B + 'account.html'); g.wait_for_selector('#fhg .fh-ghosts', timeout=20000); g.wait_for_timeout(2500); return g
n = lambda g, q: g.evaluate("(q) => document.querySelectorAll(q).length", q)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for wide in (False, True):
        print('computer' if wide else 'phone'); g = go(b, wide, 300, 12, 11, 9)
        ok('six ghosts show, and six from Chigasaki', n(g, '#fhg .fh-ghosts li') == 12, n(g, '#fhg .fh-ghosts li')); ok('twelve drawings, Japan too', n(g, '#fhg canvas') == 12, n(g, '#fhg canvas'))
        ok('best scores: five, and four folded', n(g, '#fhb section > .fh-sc > details, #fhb > .fh-sc > details') == 5 and 'Show the other 4' in g.inner_text('#fhb'), g.inner_text('#fhb')[:300])
        ok('favourites in Chigasaki: eight, and three folded', 'Show the other 3' in g.inner_text('#fhf'), g.inner_text('#fhf')[-200:])
        g.locator('#fhg').screenshot(path=f'/tmp/fold_shut_{wide}.png')
        g.click('[data-fold="g-all"] > summary'); g.wait_for_timeout(400); k = n(g, '[data-fold="g-all"] .fh-fold'); ok('all of them open into counties, shut', k > 10 and n(g, '#fhg canvas') == 12, (k, n(g, '#fhg canvas')))
        sizes = g.evaluate("[...document.querySelectorAll('[data-fold=\"g-all\"] .fh-fold > summary span')].map((x) => +x.textContent)"); ok('and the counties add up', sum(sizes) == 300, sum(sizes))
        g.click('[data-fold="g-Kent"] > summary'); g.wait_for_timeout(900); c = n(g, '[data-fold="g-Kent"] canvas'); ok('Kent opens, and its ghosts are drawn', c > 0 and g.evaluate("(() => { const v = document.querySelector('[data-fold=\"g-Kent\"] canvas'), d = v.getContext('2d').getImageData(0, 0, v.width, v.height).data; return d.some((x) => x > 30); })()"), c)
        g.locator('[data-fold="g-Kent"]').scroll_into_view_if_needed(); g.screenshot(path=f'/tmp/fold_open_{wide}.png')
        g.evaluate("document.querySelector('#fhg').was = 1; document.querySelector('#fhf [data-off]').click()"); g.wait_for_timeout(2500); ok('the page was drawn again', not g.evaluate("document.querySelector('#fhg').was")); ok('still open after the page is drawn again', n(g, '[data-fold="g-Kent"] canvas') == c, n(g, '[data-fold="g-Kent"] canvas'))
        g.click('[data-fold="g-Kent"] > summary'); g.wait_for_timeout(300); ok('shut again, and its drawings have gone', n(g, '#fhg canvas') == 12, n(g, '#fhg canvas'))
        ok('nothing wider than the page', g.evaluate('document.documentElement.scrollWidth <= innerWidth')); E = [e for e in g.errs if 'GuidePet' not in e]; ok('no errors', not E, E)   # the guide here is a pretend one, with only a name and his scores
        g.context.close()
        g = go(b, wide, 5, 0, 0, 0); ok('with five ghosts there is no fold', n(g, '.fh-fold') == 0 and n(g, '#fhg li') == 5, n(g, '#fhg li')); g.context.close()
print('All right' if not bad else f'{len(bad)} wrong'); sys.exit(bool(bad))
