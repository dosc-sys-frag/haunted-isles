"""Going fast over the land in Wander: how much of the ground in front of them is black on the way (js/veil-lights.js, js/veil-ground.js), in Chrome as a phone. python3 tools/test/fly.py [folder for pictures]. How smooth it is needs a real phone."""
import os, sys, urllib.request, threading, http.server
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fly'; T = '/tmp/veil-tiles'; os.makedirs(OUT, exist_ok=True); os.makedirs(T, exist_ok=True); bad = 0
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
# thirty pieces of the ground in front of them, at every drawing, and how many dots of light are in each
REC = """()=>{const K=Veil.KIT,L=Veil.land,d0=L.draw;window.F_=[];const cv=document.querySelector('#ground'),t=document.createElement('canvas');t.width=390;t.height=844;const g=t.getContext('2d',{willReadFrequently:true});
L.draw=function(V,F,W,H,z,...a){const r=d0.call(L,V,F,W,H,z,...a);if(window.GO_){g.clearRect(0,0,390,844);g.drawImage(cv,0,0,390,844);const C=[];for(let j=0;j<5;j++)for(let i=0;i<6;i++){const q=g.getImageData(i*65,430+j*48,65,48).data;let n=0;for(let k=0;k<q.length;k+=4)if(q[k]+q[k+1]+q[k+2]>75)n++;C.push(n)}F_.push({v:Visit.G.v,c:Math.hypot(...K.C_),C})}return r}}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']); x = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, is_mobile=True, has_touch=True, service_workers='block', timezone_id='Europe/London'); x.route('**/elevation-tiles-prod/**', tiles); x.route('https://tiles.openfreemap.org/planet**', tiles); g = x.new_page(); E = []; g.on('pageerror', lambda e: E.append(str(e)))
    g.goto(U + 'veil.html?wander=muncaster'); g.wait_for_function('window.Veil&&Veil.wandering()&&Veil.aim()', timeout=60000); g.wait_for_function('!Visit.G.on', timeout=90000); g.evaluate('Veil.leave()'); g.evaluate(REC)
    for n, la, lo, az in (('the western fells', 54.44, -3.10, 200), ('the Peak', 53.35, -1.82, 90)):
        g.evaluate("([a,b,z])=>{Veil.KIT.stand({lat:a,lon:b,az:z,el:-9});const u=document.querySelector('#up');u.value=62;u.oninput()}", [la, lo, az]); g.wait_for_timeout(9000)
        g.evaluate("()=>{F_=[];GO_=1;for(let y=150;y<640;y+=3)if(Visit.walk(195,y))return}"); g.wait_for_timeout(1500); g.screenshot(path=f'{OUT}/{n}.png'); g.wait_for_function('!Visit.G.on', timeout=90000); g.wait_for_timeout(1500); f = g.evaluate('(()=>{GO_=0;return F_})()'); dark = [sum(c < 12 for c in q['C']) for q in f if q['v'] > 15]
        # the first few are left out: they're still turning off the spot they were on
        later = dark[max(3, len(dark) // 8):]; ok(f'over {n} the ground stays lit', sum(later) / len(later) < 6.5 and sum(d > 18 for d in later) < len(later) * .08, 'black pieces of 30: %.1f on average, %d at worst' % (sum(later) / len(later), max(later))); ok('and they are never far from the middle of it', max(q['c'] for q in f) < 330, round(max(q['c'] for q in f)))
    ok('no errors', not E, E[:3]); b.close()
sys.exit(bool(bad))
