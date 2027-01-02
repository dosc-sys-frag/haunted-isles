"""The sea in Second sight (js/veil-sea.js), in Chrome as a phone. python3 tools/test/sea.py [address]. Needs the site served, python3 -m http.server 8123, and OpenFreeMap. How it looks and sounds needs a real phone."""
import os, sys, urllib.request
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123/'; T = '/tmp/veil-tiles'; os.makedirs(T, exist_ok=True); bad = 0
def ok(t, c, x=''):
    global bad; bad += not c; print('ok  ' if c else 'FAIL', t, x)
def heights(r):
    f = T + '/' + '_'.join(r.request.url.split('/')[-3:])
    if not os.path.exists(f):
        with urllib.request.urlopen(urllib.request.Request(r.request.url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as x: open(f, 'wb').write(x.read())
    r.fulfill(path=f, headers={'access-control-allow-origin': '*'})
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required']); x = b.new_context(viewport=dict(width=390, height=760), device_scale_factor=2, is_mobile=True, has_touch=True, service_workers='block', ignore_https_errors=True); x.route('**/elevation-tiles-prod/**', heights); g = x.new_page(); E = []; g.on('pageerror', lambda e: E.append(str(e)))
    for who, az in (('chigasaki', 190), ('dover', 150)):
        g.goto(U + f'visit-{who}.html'); g.wait_for_function('window.Sea&&Sea.at()', timeout=60000); g.wait_for_timeout(4000); ok(who + ': they start on dry land', g.evaluate('Sea.off()') > 50, round(g.evaluate('Sea.off()'))); ok('the lights are on, so the water was made', g.evaluate('Veil.land.lights.on()'))
        g.evaluate(f"Veil.S.look.az={az};Veil.S.look.el=-4;document.querySelector('#up').value=60;document.querySelector('#up').oninput()"); g.wait_for_timeout(2500); hops = 0
        for _ in range(6):
            if g.evaluate('Sea.off()') < 30: break
            g.evaluate('(()=>{for(let y=250;y<600;y+=5)if(Visit.walk(195,y))return 1})()'); hops += 1; g.wait_for_timeout(500); g.wait_for_function('!Visit.G.on||Sea.off()<5', timeout=90000)
        ok('the water can be reached by touching the ground', g.evaluate('Sea.off()') < 30, [f'{hops} touches', round(g.evaluate('Sea.off()'))]); g.wait_for_timeout(2500); ok('and heard', g.evaluate('VeilSound.state().on===false||VeilSound.surfing()'), g.evaluate('[VeilSound.state().on,VeilSound.surfing()]'))
        h = g.evaluate(f"(()=>{{const a={az}*Math.PI/180,L=[];for(let d=500;d<3000;d+=150)L.push(Veil.land.at(Math.sin(a)*d,Math.cos(a)*d)+d*d*6.83e-8);return Math.max(...L)-Math.min(...L)}})()"); ok('and it is level', h < 1, round(h, 2)); g.screenshot(path=f'/tmp/sea-{who}.png')
    g.goto(U + 'veil.html?at=52.9,-1.5&face=90'); g.wait_for_timeout(12000); ok('inland there is none', g.evaluate('window.Sea&&Sea.off()') > 1e8); ok('no errors', not E, E[:3]); b.close()
sys.exit(bool(bad))
