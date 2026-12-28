"""Checks veil.html (the camera test) without a phone: it feeds the page made-up iPhone and Android readings and compares where it thinks the camera points, then takes pictures.
Run: python3 tools/test/veil.py [folder for the pictures]. It can't check a real compass or camera."""
import sys, os, json, threading, http.server, functools
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/veil'; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/veil.html'
bad = 0
def ok(n, good, more=''):
    global bad; bad += not good; print('ok  ' if good else 'FAIL', n, more)
# a phone held at a true heading, tilt and roll, as each kind of phone would report it. drift: where the steady reading happens to start
SIM = '''([os, az, el, roll, drift, secs, noise]) => { const V = Veil, R = Math.PI/180, dec = V.decl(V.S.me.lat, V.S.me.lon);
  const mul=(a,b)=>[0,1,2].map(i=>[0,1,2].map(j=>a[i][0]*b[0][j]+a[i][1]*b[1][j]+a[i][2]*b[2][j]));
  const a=az*R,e=el*R,r=roll*R, f=[Math.sin(a)*Math.cos(e),Math.cos(a)*Math.cos(e),Math.sin(e)], r0=[Math.cos(a),-Math.sin(a),0], u0=[-Math.sin(a)*Math.sin(e),-Math.cos(a)*Math.sin(e),Math.cos(e)];
  const rt=r0.map((x,i)=>x*Math.cos(r)+u0[i]*Math.sin(r)), up=u0.map((x,i)=>x*Math.cos(r)-r0[i]*Math.sin(r));
  const euler=(tw)=>{ const C=Math.cos(tw*R),S=Math.sin(tw*R),T=[[C,S,0],[-S,C,0],[0,0,1]], m=mul(T,[0,1,2].map(i=>[rt[i],up[i],-f[i]]));   // turned clockwise by tw
    let z,x,y; if(m[2][2]>0){z=Math.atan2(-m[0][1],m[1][1]);x=Math.asin(m[2][1]);y=Math.atan2(-m[2][0],m[2][2]);} else {z=Math.atan2(m[0][1],-m[1][1]);x=-Math.asin(m[2][1]);x+=x>=0?-Math.PI:Math.PI;y=Math.atan2(m[2][0],-m[2][2]);} return {alpha:(z/R+360)%360,beta:x/R,gamma:y/R}; };
  const real=performance.now.bind(performance); let t=real(); performance.now=()=>t; const n=secs*60; let seed=1; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647*2-1;}; const seen=[];
  for(let i=0;i<n;i++){ t+=1000/60; const w=noise*rnd(), E=euler(drift);
    if(os==='ios') V.steady({...E,webkitCompassHeading:((az-dec+w)%360+360)%360,webkitCompassAccuracy:10}); else { V.steady({...E,absolute:false}); if(i%3===0) V.absolute({...euler(-dec+w),absolute:true}); }
    if(i>n/2){const q=V.view().f;seen.push(Math.atan2(q[0],q[1])/R);} }
  performance.now=real; const v=V.view(), d=(x,y)=>Math.max(...x.map((q,i)=>Math.abs(q-y[i]))); const b=seen[0], sp=seen.map(x=>((x-b+540)%360+360)%360-180);
  return {az:(Math.atan2(v.f[0],v.f[1])/R+360)%360, el:Math.asin(v.f[2])/R, r:d(v.r,rt), u:d(v.u,up), swing:Math.max(...sp)-Math.min(...sp)}; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    x = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, is_mobile=True, has_touch=True, geolocation=dict(latitude=51.3217, longitude=0.3728, accuracy=8), permissions=['geolocation', 'camera']); g = x.new_page(); E = []; g.on('pageerror', lambda e: E.append(str(e))); g.on('console', lambda m: m.type == 'error' and E.append(m.text))
    def start(): g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_function('Veil.S.me')
    g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.wait_for_timeout(500); g.screenshot(path=f'{OUT}/start.png')
    start(); ok('camera, position and lines all start from one tap', g.evaluate("document.body.classList.contains('on-cam') && Veil.lines().length > 0"))
    k = g.evaluate("(() => { const p = Veil.lights().find(x => /Kit/.test(x.name)); return [p.az, p.d / 1609.344]; })()"); ok("Kit's Coty from Coldrum is 91.1 degrees, 5.6 miles", abs(k[0] - 91.1) < .2 and abs(k[1] - 5.61) < .05, k)
    for os_ in ('ios', 'android'):
        for az, el, roll, drift, noise in ((91, -4, 0, 123, 0), (0, 0.5, 3, 300, 0), (261, -30, -10, 47, 0), (359.5, 12, 5, 200, 0), (54, -85, 0, 10, 0), (91, -4, 0, 123, 6)):
            start(); r = g.evaluate(SIM, [os_, az, el, roll, drift, 8, noise]); w = abs((r['az'] - az + 540) % 360 - 180); lim = .15 if not noise else 1
            ok(f'{os_:7} facing {az}, tilt {el}, leaning {roll}' + (f', compass wandering by {noise}' if noise else ''), (w < lim or el < -80) and abs(r['el'] - el) < .2 and r['r'] < .02 and r['u'] < .02, f"{r['az']:.2f} {r['el']:.2f}, moved {r['swing']:.2f}")
    # on its side, the screen's right and up still have to be the right way round
    start(); g.evaluate("Object.defineProperty(screen.orientation, 'angle', { get: () => 90, configurable: true })"); r = g.evaluate(SIM, ['android', 91, -4, -90, 20, 8, 0]); v = g.evaluate('Veil.view()'); ok('on its side, the skyline is level', abs(v['r'][2]) < .02 and v['u'][2] > .9, [round(q, 2) for q in v['r'] + v['u']])
    # lining it up by hand
    start(); g.evaluate(SIM, ['ios', 91, -4, 0, 123, 4, 0]); g.mouse.move(200, 300); g.mouse.down(); g.mouse.move(250, 300, steps=5); g.mouse.up(); s = g.evaluate('[Veil.S.hand, Veil.S.held]'); ok('dragging moves it and leaves the compass out', s[1] and s[0] < -1, s); g.wait_for_timeout(400); g.screenshot(path=f'{OUT}/camera.png')
    for n, at, face, w, h in (('coldrum', '51.3217,0.3728', 91, 390, 844), ('coldrum-line', '51.3217,0.3728', 79, 390, 844), ('bluebell', '51.335,0.4965', 260, 390, 844), ('dover', '51.119,1.3035', 54, 390, 844), ('coldrum-wide', '51.3217,0.3728', 80, 1280, 800), ('coldrum-side', '51.3217,0.3728', 91, 844, 390)):
        g.set_viewport_size(dict(width=w, height=h)); g.goto(f'{U}?at={at}&face={face}&tilt=-8'); g.wait_for_function("Veil.S.on"); g.wait_for_timeout(700); n == 'bluebell' and g.click('#fold'); g.wait_for_timeout(400); g.screenshot(path=f'{OUT}/{n}.png')
    ms = g.evaluate("new Promise(r => { let n = 0, t = performance.now(); const f = () => ++n < 60 ? requestAnimationFrame(f) : r((performance.now() - t) / 60); requestAnimationFrame(f); })"); print('ms a frame', round(ms, 1))
    # each question refused
    y = b.new_context(viewport=dict(width=390, height=844)); g = y.new_page(); g.add_init_script("navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(Error(), { name: 'NotAllowedError' })); DeviceOrientationEvent.requestPermission = () => Promise.resolve('denied'); navigator.geolocation.watchPosition = (a, no) => { no({ code: 1 }); return 1; }")
    g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_timeout(600); ok('a refusal says what is missing', 'Motion is switched off' in g.inner_text('#say')); g.screenshot(path=f'{OUT}/refused.png')
    ok('no errors on the page', not [e for e in E if 'fonts' not in e and 'ERR_' not in e], E[:3])
print('\n%d wrong' % bad); sys.exit(bool(bad))
