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
        at = "(()=>{const S=Veil.S;return [(S.me.lon-%s)*111195*Math.cos(S.me.lat*Math.PI/180)+Veil.C_[0],(S.me.lat-%s)*111195+Veil.C_[1]]})()" % tuple(g.evaluate('[Veil.S.me.lon,Veil.S.me.lat]')); g.wait_for_timeout(1500)
        # touching the ground goes to the very spot, sets off at once, and goes over the hills (James, 1 January 2027, 21:38: "I just point to a hill and it takes me to it")
        g.evaluate('Veil.S.look.el=-2'); g.wait_for_timeout(300); a = g.evaluate(at); ok('a touch on a hill is taken', g.evaluate('Visit.walk(230,(()=>{for(let y=250;y<560;y+=4)if(Visit.walk(230,y))return y+14;return 500})())')); want = g.evaluate('(()=>{const l=Veil.lay(Visit.G.to.lon,Visit.G.to.lat);return [l.e-Veil.C_[0],l.n-Veil.C_[1]]})()'); g.wait_for_timeout(350); v = g.evaluate('Visit.G.v'); ok('and it is moving within a third of a second', v > 12, round(v))
        g.evaluate("()=>{window.LOW=1e9;(function f(){const z=Visit.K().shot().z-Veil.land.seen(0,0);LOW=Math.min(LOW,z);if(Visit.G.on)requestAnimationFrame(f)})()}"); arrived(); c = g.evaluate(at); off = abs(c[0] - a[0] - want[0]) + abs(c[1] - a[1] - want[1]); ok('it gets to the spot that was touched', off < 12 + 0.02 * abs(want[0] + want[1]), [round(x) for x in want] + [round(off, 1)]); ok('and is never under the ground', g.evaluate('LOW') > 0.5, round(g.evaluate('LOW'), 1)); g.wait_for_timeout(1200)
        # what's behind a hill is worked out from where they are, however far that is from where the land was laid out (21:35: "everything is constantly glitching")
        for far_ in (150, 600): w = g.evaluate("""async(off)=>{const K=Visit.K(),L=Veil.land;K.S.fast=true;K.C_[0]=K.T_[0]=-off;await new Promise(r=>setTimeout(r,900));const ez=K.shot().z;let bad=0,n=0;for(let q=0;q<30;q++){L.eye(Math.round(ez*2)/2);for(let i=q*50;i<q*50+50;i++){const a=i*2.39996,d=60+1500*((i*.618)%1),e=d*Math.sin(a),m=d*Math.cos(a),h=L.at(e,m)+2;let top=-9;for(let s=12;s<d-15;s+=Math.max(6,s*.03))top=Math.max(top,(L.at(e*s/d,m*s/d)-ez)/s);const r=(h-ez)/d-top;if(Math.abs(r)<.006)continue;n++;if(L.hidden(e,m,h)!==(r<0))bad++}}K.C_[0]=K.T_[0]=0;K.S.fast=false;await new Promise(r=>setTimeout(r,500));return 100*bad/n}""", far_); ok(f'what a hill hides is right {far_} metres on', w < 6, f'{w:.1f}% wrong')
        # into the portal's page by accident, and back to the same spot (James, 1 January 2027, 21:21)
        w = g.evaluate('[Veil.S.me.lat,Veil.S.me.lon,Veil.S.look.az]'); g.evaluate('Visit.leave()'); g.wait_for_url('**/crossing.html**'); g.wait_for_selector('#back.on', timeout=20000); g.click('#back'); g.wait_for_url('**/visit-' + who + '.html**'); g.wait_for_function('window.Veil&&Veil.S.me', timeout=30000); g.wait_for_timeout(1500); n = g.evaluate('[Veil.S.me.lat,Veil.S.me.lon,Veil.S.look.az]'); ok('Back from the portal page is where they were', all(abs(p - q) < 2e-4 for p, q in zip(w[:2], n[:2])) and abs(w[2] - n[2]) < 2, [w, n])
    ids = g.evaluate("fetch('data/visit/chigasaki.json').then(r=>r.json()).then(d=>d.g.places.map(p=>p.href).concat(d.g.leys.map(l=>l.href)))"); miss = [h for h in ids if not x.request.get(U + h).ok]; ok('every place and road in Japan has its page', not miss and len(ids) == 48, miss)
    for h in ['japan/', 'visit-dover.html', 'crossing.html'] + ids[:2]: ok('not for search engines: ' + h, 'noindex' in x.request.get(U + h).text())
    ok('no errors', not E, E[:3]); b.close()
sys.exit(bool(bad))
