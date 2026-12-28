"""Checks veil.html (the camera test) without a phone: it feeds the page made-up iPhone and Android readings and compares where it thinks the camera points, then takes pictures.
Run: python3 tools/test/veil.py [folder for the pictures]. It can't check a real compass or camera."""
import sys, os, json, urllib.request, subprocess, threading, http.server, functools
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
TILES = '/tmp/veil-tiles'; os.makedirs(TILES, exist_ok=True)
def heights(route):   # the browser here may not be able to reach the heights itself, so they're fetched for it
    f = TILES + '/' + '_'.join(route.request.url.split('/')[-3:])
    if not os.path.exists(f):
        with urllib.request.urlopen(route.request.url, timeout=60) as x: open(f, 'wb').write(x.read())
    route.fulfill(path=f, headers={'access-control-allow-origin': '*', 'content-type': 'image/png'})
VIEW = '/tmp/veil-view.mjpeg'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-i', os.environ.get('VIEW', 'img/kits-coty-behind-railings-1907.webp'), '-t', '1', '-r', '10', '-vf', 'scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,format=yuvj420p', '-q:v', '3', VIEW], check=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-video-capture=' + VIEW, '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'])
    x = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, is_mobile=True, has_touch=True, geolocation=dict(latitude=51.3217, longitude=0.3728, accuracy=8), permissions=['geolocation', 'camera']); x.route('**/elevation-tiles-prod/**', heights); g = x.new_page(); E = []; g.on('pageerror', lambda e: E.append(str(e))); g.on('console', lambda m: m.type == 'error' and E.append(m.text))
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
    # a tap says what a thing is, and leads to the site
    k = g.evaluate("(() => { const b = Veil.hit().find(h => /Kit/.test(h[4].name)); return b && [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; })()"); ok("Kit's Coty is there to be tapped", bool(k), k); g.touchscreen.tap(*k); g.wait_for_timeout(500); q = g.evaluate("[document.querySelector('#card h2')?.textContent, document.querySelector('#card a')?.getAttribute('href'), Veil.S.held]"); ok('and a tap opens its card', q[0] and 'Kit' in q[0] and os.path.exists(q[1] + 'index.html'), q); g.screenshot(path=f'{OUT}/card.png'); g.click('.v-x')
    # tapped, and then led there from its own card (James, 28 December, 22:49)
    g.touchscreen.tap(*k); g.wait_for_timeout(300); ok('the first button on the card is Lead me there', g.evaluate("document.querySelector('#card .v-end').firstElementChild.textContent") == 'Lead me there'); g.tap('[data-c=lead]'); g.wait_for_timeout(1500); ok('and it leads there', g.evaluate("/Kit/.test(Veil.aim().name) && document.querySelector('#card').hidden")); g.screenshot(path=f'{OUT}/led-by-tap.png'); g.evaluate('Veil.leave()')
    g.evaluate("Veil.card(Object.assign({}, Veil.lights()[0], { noled: true, d: 900 }))"); ok('nowhere private gets a path, and the card says why', 'No path' in g.inner_text('#card') and not g.query_selector('[data-c=lead]')); g.click('.v-x')
    # being led to a place: it points the right way and grows as they get nearer
    g.evaluate("Veil.lead(Veil.lights().find(p => /Kit/.test(p.name)))"); g.wait_for_timeout(3000); q = g.evaluate("[document.querySelector('#aim small').textContent, VeilSound.state()]"); print('led:', q); g.screenshot(path=f'{OUT}/lead-far.png'); lv = [q[1]['level']]
    for lon, n in ((.4900, 'lead-mid'), (.5015, 'lead-near')):
        g.evaluate("lon => Veil.here({ coords: { latitude: 51.3201, longitude: lon, accuracy: 5, speed: 0 } })", lon); g.wait_for_timeout(6000); q = g.evaluate("[document.querySelector('#aim small').textContent, VeilSound.state()]"); print('led:', q); lv.append(q[1]['level']); g.screenshot(path=f'{OUT}/{n}.png')
    ok('its sound grows on the way', lv[0] < lv[1] < lv[2], lv)
    g.evaluate("Veil.here({ coords: { latitude: 51.32001, longitude: .5025, accuracy: 5, speed: 1.3 } })"); g.evaluate("Veil.here({ coords: { latitude: 51.32001, longitude: .5025, accuracy: 5, speed: 1.3 } })"); g.wait_for_timeout(700); ok('walking says nothing, and sinks the lights', g.evaluate("document.body.classList.contains('walking')") and not g.is_visible('#say')); g.wait_for_timeout(5500); ok('and it knows when they are there', g.evaluate("!document.querySelector('#card').hidden && Veil.aim().there")); g.screenshot(path=f'{OUT}/there.png'); g.evaluate("document.querySelector('.v-x').click(); Veil.leave()"); g.wait_for_timeout(300)
    # the scan, on a real photograph, and with no location at all
    for i in range(3):
        g.evaluate('Veil.scan()'); g.wait_for_timeout(1100); i == 0 and g.screenshot(path=f'{OUT}/scan-a.png'); g.wait_for_timeout(1500 if i else 1400); g.wait_for_function('Veil.scanned() && Veil.scanned().done', timeout=40000); print('scan:', g.evaluate("[Veil.scanned().P.length, Veil.scanned().r && Veil.scanned().r.kind, document.querySelector('#card h2').textContent]")); g.screenshot(path=f'{OUT}/scan-{i}.png')
    with g.expect_download() as dl: g.evaluate("(() => { navigator.canShare = undefined; Veil.keep(); })()")
    dl.value.save_as(f'{OUT}/kept.jpg'); ok('the picture can be saved', os.path.getsize(f'{OUT}/kept.jpg') > 20000)
    for n, at, face, tilt, w, h in (('coldrum', '51.3217,0.3728', 82, -8, 390, 844), ('avebury', '51.4262,-1.8528', 352, -14, 390, 844), ('maiden', '50.6972,-2.4672', 200, -12, 390, 844), ('dover', '51.119,1.3035', 54, -8, 390, 844), ('coldrum-wide', '51.3217,0.3728', 80, -8, 1280, 800), ('coldrum-side', '51.3217,0.3728', 91, -8, 844, 390)):
        g.set_viewport_size(dict(width=w, height=h)); g.goto(f'{U}?at={at}&face={face}&tilt={tilt}'); g.wait_for_function("Veil.S.on"); g.wait_for_function('Veil.land.level() === 15 || Veil.land.failed', timeout=60000); g.wait_for_timeout(2500); g.screenshot(path=f'{OUT}/{n}.png')
    ms = g.evaluate("new Promise(r => { let n = 0, t = performance.now(); const f = () => ++n < 60 ? requestAnimationFrame(f) : r((performance.now() - t) / 60); requestAnimationFrame(f); })"); print('ms a frame', round(ms, 1))
    # a ghost of one's own: put in a room, still there next time, and growing on the way back to it
    g.set_viewport_size(dict(width=390, height=844)); IOS = "Veil.steady({alpha:269,beta:84,gamma:0,webkitCompassHeading:89.6,webkitCompassAccuracy:8})"
    def back(): g.goto(U + '?ghost=1'); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_function('Veil.S.me'); g.evaluate(IOS); g.wait_for_timeout(1500)
    back(); ok('it offers to put one there', g.is_visible('#put')); g.click('#put'); g.wait_for_timeout(5000); q = g.evaluate("[document.querySelector('#aim small').textContent, VeilSound.state().level]"); ok('and it is in the room', 'yards off, in front' in q[0], q); g.screenshot(path=f'{OUT}/room.png')
    for _ in range(3): g.evaluate("Veil.here({ coords: { latitude: 51.3217, longitude: .3728, accuracy: 9, speed: 1.4 } })")
    g.wait_for_timeout(500); ok('a jumpy location indoors changes nothing', not g.evaluate("document.body.classList.contains('walking')"))
    back(); ok('it is still there next time', g.evaluate('!!Veil.aim() && Veil.aim().inside')); g.touchscreen.tap(195, 500); g.wait_for_timeout(500); ok('and can be tapped', 'Nan Tally' in g.inner_text('#card')); g.screenshot(path=f'{OUT}/room-card.png'); g.click('.v-x')
    g.evaluate("Veil.here({ coords: { latitude: 51.3217, longitude: .3700, accuracy: 6, speed: 0 } })"); g.wait_for_timeout(2500); q = g.evaluate("[document.querySelector('#aim small').textContent, Veil.aim().inside]"); ok('from down the road it leads back', 'yards east' in q[0] and not q[1], q)
    # the extra layers: the sun over the real hills, sunken ways where the survey is fine, and two stops one after the other
    g.goto(f'{U}?at=51.1014,-0.9573&face=118'); g.wait_for_function('Veil.S.on'); g.wait_for_function('Veil.land.level() === 15', timeout=60000); g.wait_for_timeout(1500); ok('Selborne has its sunken lanes', g.evaluate('Veil.ways().length') > 5); ok('the sun has its places on the skyline', g.evaluate('Veil.suns().length') > 7); g.screenshot(path=f'{OUT}/lanes.png')
    q = g.evaluate("[...document.querySelectorAll('#lay button')].map(b => b.textContent)"); ok('eight switches', len(q) == 8, q); g.evaluate("document.querySelectorAll('#lay button')[0].click()"); ok('switching the places off takes them away', g.evaluate("!Veil.lights().some(p => !p.rank)")); g.evaluate("document.querySelectorAll('#lay button')[0].click()")
    y0 = lambda g: g.expect_popup()
    g.goto(f'{U}?at=51.3217,0.3728&face=90'); g.wait_for_function('Veil.S.on'); g.wait_for_timeout(2500); ok('the compass has east at the top', 'rotate(-90' in g.evaluate("document.querySelector('#rose canvas').style.transform") or 'rotate(-89' in g.evaluate("document.querySelector('#rose canvas').style.transform"), g.evaluate("document.querySelector('#rose canvas').style.transform")); g.evaluate("Veil.lead(Veil.lights().find(p => p.d < 9000 && p.az > 60 && p.az < 120))"); g.wait_for_timeout(1500); g.screenshot(path=f'{OUT}/way.png')
    q = g.evaluate("(() => { const n = Veil.steps(); for (let i = 0; i < 400; i++) { const p = performance.now; performance.now = () => 3e7 + i * 20; Veil.jolt({ accelerationIncludingGravity: { x: 0.15 * Math.sin(i * 0.9), y: 9.7 + 0.12 * Math.sin(i * 1.7) + 0.1 * Math.sin(i * 0.31), z: 1 } }); delete performance.now; } return Veil.steps() - n; })()"); ok('a shaky hand is not walking', q < 2, q)
    # Dover Castle has come through, and its two ghosts are in their own places
    g.goto(f'{U}?at=51.1283,1.3222&face=330&tilt=6'); g.wait_for_function('Veil.S.on'); g.wait_for_function('Veil.land.level() === 15 && Veil.big() && Veil.aim() && Veil.aim().who', timeout=60000); g.wait_for_timeout(1500); ok('the castle has come through', g.evaluate('Veil.land.wall()[0]') > 800); g.screenshot(path=f'{OUT}/castle.png')
    a_ = g.evaluate('Veil.aim().who'); g.click('#find'); g.wait_for_timeout(400); b_ = g.evaluate('Veil.aim().who'); g.click('#find'); g.wait_for_timeout(400); ok('Nearest ghost goes from one of them to the other', {a_, b_} == {'The drummer boy', 'The man in the tunnels'} and g.evaluate('Veil.aim().who') == a_, [a_, b_])
    g.goto(f'{U}?at=51.1266,1.3226&face=200'); g.wait_for_function('Veil.S.on'); g.wait_for_function('Veil.aim() && Veil.aim().there', timeout=60000); g.wait_for_timeout(2200); q = g.inner_text('#card'); ok('the man in the tunnels has his own card, and it goes on to the drummer', 'checking the equipment' in q and 'On to the drummer boy' in q and 'object' not in q, q); g.screenshot(path=f'{OUT}/tunnels.png'); g.click('[data-c=spot]'); g.wait_for_timeout(400); ok('and that button does', g.evaluate('Veil.aim().who') == 'The drummer boy')
    g.goto(f'{U}?at=51.3217,0.3728&face=90'); g.wait_for_function('Veil.S.on'); g.wait_for_timeout(900); ok('and there is no castle at Coldrum', not g.evaluate('Veil.land.walled()'))
    g.goto(f'{U}?at=51.128797,1.32121&face=248'); g.wait_for_function("Veil.S.on && Veil.aim() && Veil.aim().who === 'The drummer boy'", timeout=60000); g.touchscreen.tap(200, 300); g.wait_for_function('VeilSound.beats() > 5', timeout=60000); ok('the drummer drums, and there is no radio', not g.evaluate('VeilSound.radioing()'))
    # a real tap on every kind of button, because a taller bar at the foot once covered the row of ghosts
    for w_, h_ in ((390, 844), (320, 568), (430, 932)):
        g.set_viewport_size(dict(width=w_, height=h_)); g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.tap('#ex'); g.wait_for_timeout(500); g.tap('#try button:nth-child(2)', timeout=4000); g.wait_for_timeout(300); ok(f'the ghosts can be chosen at {w_}', g.inner_text('#aim b') == 'A man'); g.tap('#camb', timeout=4000); g.tap('#camb', timeout=4000); g.tap('#stop', timeout=4000)
        g.goto(f'{U}?at=51.3217,0.3728&face=90'); g.wait_for_function('Veil.S.on'); g.wait_for_timeout(900)
        for q in ('#lay button:nth-child(2)', '#lay button:nth-child(2)', '#find', '#scan'): g.tap(q, timeout=4000)
        ok(f'and the rest of the buttons at {w_}', True)
    g.set_viewport_size(dict(width=390, height=844))
    # indoors, a real place: the phone's position is thirty yards out and never moves, and walking still gets them there
    g.context.set_geolocation(dict(latitude=51.3213, longitude=.3728, accuracy=28))
    g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_function('Veil.S.me'); g.evaluate("Veil.here({ coords: { latitude: 51.3213, longitude: .3728, accuracy: 28, speed: 0 } })"); g.wait_for_timeout(600); g.evaluate("Veil.lead({ gid: 'coldrum', lon: .3728, lat: 51.3217, name: 'Coldrum', k: 'stones', rank: 0, d: 1e6, az: 0 })"); g.wait_for_timeout(500); w0 = g.evaluate('Veil.aim().d')
    for _ in range(24): g.evaluate("(() => { const a = Veil.aim(), f = Veil.view().f, h = Math.hypot(f[0], f[1]); Veil.stride(.66 / Math.cos(0)); Veil.here({ coords: { latitude: 51.3213, longitude: .3728, accuracy: 28, speed: 0 } }); })()"); g.wait_for_timeout(60)
    g.wait_for_timeout(1500); f_ = g.evaluate('(() => { const f = Veil.view().f; return Math.atan2(f[0], f[1]); })()'); import math; w1 = g.evaluate('Veil.aim().d'); want = math.hypot(24 * .66 * math.sin(f_), w0 - 24 * .66 * math.cos(f_)); ok('walking indoors gets them nearer to a real place', abs(w1 - want) < 2, [w0, w1, want])
    g.context.set_geolocation(dict(latitude=51.3217, longitude=.3728, accuracy=8))
    # the wartime radio: near Dover Castle, tuned by turning, and gone in Selborne
    r = {}
    for n_, q_ in (('at', '51.12672,1.3226&face=200'), ('away', '51.12672,1.3226&face=20'), ('far', '51.1286,1.3222&face=330')): g.goto(f'{U}?at={q_}'); g.wait_for_function('Veil.S.on'); g.wait_for_timeout(3500); r[n_] = g.evaluate('VeilSound.radioing()')
    ok('the radio is heard by the man in the tunnels, turning tunes it, and it can't be heard from the keep', r['at'] and r['away'] and r['at']['word'] == 'DOVER' and r['at']['clear'] > r['away']['clear'] + .2 and not r['far'], r)
    # a shape stays when its words are put away, and can be wiped off
    g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.tap('#ex'); g.wait_for_timeout(500); g.evaluate("Veil.trying(Veil.TRY.find(x => x[0] === 'root'))"); g.wait_for_selector('#card:not([hidden])', timeout=20000); g.evaluate("document.querySelector('#card').scrollTop = 900"); g.evaluate("document.querySelector('.v-x').click()"); g.wait_for_timeout(900); ok('the shape stays when its words are shut', g.evaluate('!!Veil.left() && !Veil.scanned()')); g.screenshot(path=f'{OUT}/left.png')
    q = g.evaluate("(() => { const h = Veil.hit().find(x => x[4] === Veil.left()); return h && [(h[0] + h[2]) / 2, (h[1] + h[3]) / 2]; })()"); g.evaluate('([x, y]) => Veil.tap(x, y)', q); g.wait_for_timeout(300); ok('and a tap brings them back, from the top', g.is_visible('#card') and g.evaluate("document.querySelector('#card').scrollTop") == 0); ok('with nothing lying over them', not g.is_visible('#try')); g.evaluate("document.querySelector('#card').scrollTop = 900"); g.screenshot(path=f'{OUT}/shapecard.png'); g.tap('#card [data-c=wipe]'); g.wait_for_timeout(300); ok('and it can be wiped off', g.evaluate('!Veil.left()') and not g.is_visible('#card'))
    # the finder: her first, when she's in the house, and otherwise the nearest that it's right to lead to
    g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_function('Veil.S.me'); g.evaluate("Veil.here({ coords: { latitude: 51.3217, longitude: .3728, accuracy: 9, speed: 0 } })"); g.evaluate(IOS); g.wait_for_timeout(1200); ok('she keeps out of sight at first', not g.evaluate('!!Veil.aim()')); g.click('#find'); g.wait_for_timeout(500); w0 = g.evaluate('[Veil.aim().d, Veil.aim().az]'); g.wait_for_timeout(14000); w1 = g.evaluate('[Veil.aim().d, Veil.aim().az]'); ok('she wanders', w0 != w1 and abs(w0[0] - w1[0]) < 2.6, [w0, w1]); d0 = g.evaluate('Veil.aim().d'); g.evaluate("for (let i = 0, n = performance.now.bind(performance); i < 260; i++) { performance.now = () => 1e7 + i * 20; Veil.jolt({ accelerationIncludingGravity: { x: 0, y: 9.8 + (i < 230 ? 0.55 * Math.sin(i * 20 / 560 * 6.283) + 0.12 * Math.sin(i * 1.9) : 0), z: 0 } }); performance.now = n; }; delete performance.now"); g.wait_for_timeout(1500); d1 = g.evaluate('Veil.aim().d'); ok('walking brings her nearer', abs(d1 - d0) > 0.3, [d0, d1]); ok('but never on top of anybody', d1 > 2.2, d1); [(g.evaluate('Veil.stride(.66)'), g.wait_for_timeout(480)) for _ in range(9)]; g.wait_for_timeout(900); d2 = g.evaluate('Veil.aim().d'); ok('and walking on, she is never nearer than that', d2 > 2.1, d2); g.click('#aim button'); g.wait_for_timeout(300); g.screenshot(path=f'{OUT}/finder.png'); g.click('#find'); g.wait_for_timeout(700); ok('the finder finds her', g.evaluate('Veil.aim().own'))
    g.evaluate("localStorage.removeItem('hi-own-ghost')"); g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_function('Veil.S.me'); g.evaluate(IOS); g.wait_for_timeout(1200); g.click('#find'); g.wait_for_timeout(500); g.evaluate("Veil.card(Veil.lines().find(l => l.href && l.href.startsWith('index')))"); 
    with y0(g) as pop: g.click('#card a.v-go')
    q = pop.value; q.wait_for_selector('[data-a=back]', timeout=20000); ok('what is read goes back to the camera', 'The veil' in q.inner_text('[data-a=back]'), q.inner_text('[data-a=back]')); q.evaluate("document.querySelector('[data-a=back]').click()"); g.wait_for_timeout(700); ok('and shuts', q.is_closed()); ok('and the camera is still going', g.evaluate('Veil.S.on'))
    print('nearest:', g.evaluate("[Veil.aim() && Veil.aim().name, document.querySelector('#say').textContent]"))
    # the live address has none of the things for trying it out
    v = b.new_context(viewport=dict(width=390, height=844), is_mobile=True, has_touch=True); lv = v.new_page(); lv.route('https://thehauntedisles.co.uk/**', lambda r: r.fulfill(response=lv.request.get(U.rsplit('/', 1)[0] + '/' + r.request.url.split('.co.uk/')[1])))
    lv.goto('https://thehauntedisles.co.uk/veil.html'); lv.wait_for_selector('#go:not([disabled])'); ok('live: no trying them one by one, and no ghost of your own', not lv.is_visible('#ex') and not lv.is_visible('#from') and not lv.evaluate("[...document.querySelectorAll('#lay button')].some(b => b.textContent === 'Your own ghost')")); v.close()
    # from a trip: miles off, near a later stop, and near enough
    for at, to, want in (((51.3217, .3728), 'whitehorsebearsted', 'away'), ((51.2760, .5792), 'dover,whitehorsebearsted', 'White Horse')):
        y = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, is_mobile=True, has_touch=True, geolocation=dict(latitude=at[0], longitude=at[1], accuracy=8), permissions=['geolocation', 'camera']); y.route('**/elevation-tiles-prod/**', heights); q = y.new_page(); q.on('pageerror', lambda e: E.append(str(e)))
        q.goto(U + '?to=' + to); q.wait_for_selector('#go:not([disabled])'); q.wait_for_timeout(400); q.screenshot(path=f'{OUT}/trip-start-{want[:4]}.png'); q.click('#go'); q.wait_for_function('Veil.S.me'); q.wait_for_timeout(2500); q.screenshot(path=f'{OUT}/trip-{want[:4]}.png')
        ok('from a trip: ' + want, want in q.inner_text('#card' if want == 'away' else '#aim') and (want != 'away' or 'maps/dir' in q.get_attribute('#card a', 'href')))
        if want != 'away': # and close by, something that isn't being gone to can still be tapped
            q.evaluate('Veil.leave()'); q.wait_for_timeout(300); r = q.evaluate("Veil.lights().filter(p => p.d < 200).map(p => p.name)"); ok('a place 170 yards off still has its light', any('White Horse' in n for n in r), r)
        y.close()
    # each question refused
    y = b.new_context(has_touch=True, is_mobile=True, viewport=dict(width=390, height=844)); g = y.new_page(); g.add_init_script("navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(Error(), { name: 'NotAllowedError' })); DeviceOrientationEvent.requestPermission = () => Promise.resolve('denied'); navigator.geolocation.watchPosition = (a, no) => { no({ code: 1 }); return 1; }")
    g.goto(U); g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_timeout(600); ok('a refusal says what is missing', 'Motion is switched off' in g.inner_text('#say')); g.screenshot(path=f'{OUT}/refused.png')
    ok('no errors on the page', not [e for e in E if 'fonts' not in e and 'ERR_' not in e], E[:3])
print('\n%d wrong' % bad); sys.exit(bool(bad))
