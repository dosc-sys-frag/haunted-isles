"""The ghosts that travel (js/veil-roam.js) go over the real land and never to and fro on one spot, and they're there when they're scanned, in Japan and here. python3 tools/test/roam.py [address]. Needs the site served: python3 -m http.server 8123. About six minutes."""
import os, sys, urllib.request
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123/'; T = '/tmp/veil-tiles'; os.makedirs(T, exist_ok=True); bad = 0
def ok(t, c, x=''):
    global bad; bad += not c; print('ok  ' if c else 'FAIL', t, '' if c else x)
def heights(r):
    f = T + '/' + '_'.join(r.request.url.split('/')[-3:])
    if not os.path.exists(f):
        with urllib.request.urlopen(urllib.request.Request(r.request.url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as x: open(f, 'wb').write(x.read())
    r.fulfill(path=f, headers={'access-control-allow-origin': '*'})
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']); x = b.new_context(viewport=dict(width=390, height=844), is_mobile=True, has_touch=True, service_workers='block'); x.route('**/elevation-tiles-prod/**', heights); g = x.new_page(); E = []; g.on('pageerror', lambda e: E.append(str(e)))
    for who, at in (('seimei', None), ('amanuma', None), ('prestbury', (51.9139, -2.0417)), ('whirlypit', (52.1605, -0.703)), ('leeds', (51.248888888, 0.63))):
        if at: g.goto(U + f'veil.html?at={at[0] - 10 / 111195},{at[1]}&face=0'); g.wait_for_function('window.Veil&&Veil.S.me&&Veil.places().length', timeout=60000); g.wait_for_timeout(2500); g.evaluate('Veil.nearest()'); g.wait_for_function("window.Roam&&Roam.state('" + who + "')", timeout=20000)
        else: g.goto(U + f'visit-chigasaki.html?go={who}'); g.wait_for_function('window.Veil&&Veil.S.me', timeout=60000); g.wait_for_function('Veil.aim()&&!Visit.G.on&&window.Roam', timeout=90000)
        g.evaluate("()=>{const r=Roam.step;window.LOG=[];Roam.step=(...a)=>{const q=r(...a);if(a[0]!=='%s')return q;window.R=q;if(q)LOG.push([performance.now()/1000,q.e,q.n,q.v,q.away?1:0,a[4]?1:0]);return q}}" % who); g.wait_for_timeout(2500)
        run = bool(at); L = g.evaluate('LOG')
        if run: ok(who + ': it is going by already when they get there, and is not standing', L and abs(L[0][1]) + abs(L[0][2]) < 8 and not L[0][4] and sum(abs(a[1] - c[1]) + abs(a[2] - c[2]) for a, c in zip(L, L[1:])) > 1, L[-1:])
        else: ok(who + ': it is standing at its place when they get there', L and all(abs(q[1]) + abs(q[2]) < 0.1 and not q[3] for q in L), L[-1:])
        g.wait_for_function('R.away', timeout=60000); L = g.evaluate('LOG'); far = max((q[1] ** 2 + q[2] ** 2) ** .5 for q in L); ok('it goes off a good way before it goes', far > (2.4 if run else 9), far); ok('and never jumps', all(abs(a[1] - c[1]) + abs(a[2] - c[2]) < 0.5 for a, c in zip(L, L[1:]) if not c[4]))
        # Scan, while it's away
        g.click('#find'); g.wait_for_function('!R.away&&Math.hypot(R.e,R.n)<12', timeout=5000); g.wait_for_timeout(7000); ok('Scan brings it back, and it is scanned', g.evaluate("!document.querySelector('#tag').hidden&&!document.querySelector('#tag').disabled"), g.evaluate("document.querySelector('#tag').innerText")); n = g.evaluate('LOG.length'); g.wait_for_timeout(18000); L = g.evaluate('LOG')[n:]
        if run: w = [q for q in L if q[4]]; ok('it keeps moving while its tag is up, and is never gone for long', len(w) < len(L) * 0.35 and max(q[1] for q in L) - min(q[1] for q in L) > 2, (len(w), len(L))); ok('the tag is still there', g.evaluate("!document.querySelector('#tag').hidden"))
        else: ok('and it stays while its tag is up', all(q[3] == 0 for q in L[len(L) // 3:]) and not L[-1][4], L[-1])
        g.screenshot(path=f'/tmp/fox_{who}.png')
        ok('no errors', not E, E)
print('All right' if not bad else f'{bad} wrong'); sys.exit(bool(bad))
