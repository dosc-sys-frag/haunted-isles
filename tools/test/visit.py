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
        # from a chair: the phone looks, a finger moves, and the dial always says how high they are (1 January 2027, 21:52 and 22:40)
        EV = "([a,b])=>dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:a,beta:b,gamma:0}))"
        for held, beta in (('upright', 85), ('in a lap', 35), ('over their head in bed', 150)):
            for _ in range(3): g.evaluate(EV, [100, beta]); g.wait_for_timeout(40)
            g.wait_for_timeout(500); g.evaluate('Veil.S.look.el=0'); q = g.evaluate('Veil.S.look.az')
            for i in range(21): g.evaluate(EV, [100 - 2 * i, beta]); g.wait_for_timeout(30)
            for i in range(16): g.evaluate(EV, [60, beta + i]); g.wait_for_timeout(30)
            g.wait_for_timeout(500); w = g.evaluate('[Veil.S.look.az,Veil.S.look.el]'); ok('held ' + held + ', turning looks round and tipping looks up', abs((w[0] - q + 540) % 360 - 180 - 40) < 4 and abs(w[1] - 15) < 3, w)
        # sitting up: from a lap to upright the view tips up, and levels by itself once it's held still. In a lap or lying down it's left alone (James, 2 January 2027, 09:12)
        def held(frm, to, ms):
            n = max(1, abs(to - frm) // 3)
            for i in range(n + 1): g.evaluate(EV, [60, frm + (to - frm) * i / n]); g.wait_for_timeout(30)
            for _ in range(ms // 60): g.evaluate(EV, [60, to]); g.wait_for_timeout(60)
        g.wait_for_timeout(700); held(35, 35, 200); g.evaluate('Veil.S.look.el=0'); held(35, 88, 300); hi = g.evaluate('Veil.S.look.el'); held(88, 88, 7000); w = g.evaluate('Veil.S.look.el'); ok('sitting up, the view levels by itself', hi > 35 and abs(w) < 6, [hi, w])
        held(88, 125, 4000); w = g.evaluate('Veil.S.look.el'); ok('and looking up afterwards is left alone', w > 28, w)
        g.evaluate('Veil.S.look.el=60'); held(150, 150, 3500); w = g.evaluate('Veil.S.look.el'); ok('and so is lying down', w > 50, w); g.evaluate('Veil.S.look.el=0')
        g.wait_for_timeout(1600); g.evaluate("Veil.S.look.el=-2;document.querySelector('#up').value=80;document.querySelector('#up').oninput();Veil.nearest()"); g.wait_for_timeout(400); arrived(); ok('Nearest ghost goes to a ghost', g.evaluate("Veil.aim().k") == 'haunt', g.evaluate('Veil.aim().name')); g.wait_for_timeout(5000); z = "Visit.K().shot().z-Visit.K().land.seen(0,0)"; a = g.evaluate(z); g.evaluate('Veil.leave()'); g.wait_for_timeout(2500); ok('Stop leaves them where they are', abs(g.evaluate(z) - a) < 1.5, [a, g.evaluate(z)])
        ok('the small map is there', g.evaluate('!!Visit.chart')); ok('everything is inside the edge', g.evaluate("Veil.places().every(p=>{const k=Math.PI/180,e=(p.lon-VISIT.door[1])*111195*Math.cos(VISIT.door[0]*k),n=(p.lat-VISIT.door[0])*111195;return Visit.edge()[((Math.atan2(e,n)/k+360)%360)|0]>Math.hypot(e,n)+150})"))
        g.evaluate("()=>{const K=Visit.K(),a=200*Math.PI/180,m=Visit.edge()[200]-300,o=Visit.out();[m*Math.sin(a)-o[0],m*Math.cos(a)-o[1]].forEach((v,i)=>{K.C_[i]+=v;K.T_[i]=K.C_[i]});K.S.look.az=200;K.S.look.el=-1;K.relay()}"); g.wait_for_timeout(5000); g.evaluate('(()=>{for(let y=300;y<600;y+=5)if(Visit.walk(195,y)&&Visit.target().d>400)return 1})()'); arrived(); g.wait_for_timeout(300); ok('the mist stops them', g.evaluate('Visit.room()') > 20 and g.evaluate('Edge.thick()') > 0.1, g.evaluate('[Visit.room(),Edge.thick()]'))
        g.evaluate("Visit.walk(195,500)"); g.wait_for_timeout(300); ok('and carries them back a little', g.evaluate('Visit.room()') > 50, g.evaluate('Visit.room()')); arrived()
        # a pinch goes both ways, and out past the ordinary view (James, 2 January 2027, 08:12)
        c = x.new_cdp_session(g); g.evaluate('Veil.zoom(1)')
        def two(k, d): c.send('Input.dispatchTouchEvent', dict(type=k, touchPoints=[] if d is None else [dict(x=195 - d / 2, y=400, id=0), dict(x=195 + d / 2, y=400, id=1)])); g.wait_for_timeout(30)
        two('touchStart', 300); [two('touchMove', d) for d in range(285, 90, -15)]; g.wait_for_timeout(500); w = g.evaluate('Veil.S.zoom'); two('touchMove', 140); g.wait_for_timeout(500); w2 = g.evaluate('Veil.S.zoom'); two('touchEnd', None); ok('a pinch goes wider, and back at once', w < 0.6 and w2 > w + 0.1, [w, w2]); g.evaluate('Veil.zoom(1)')
        if who == 'dover':   # the drummer boy: on top of the wall, walking, seen from the side of it, with a drum that never stops when he's near (James, 1 January 2027, 21:33)
            g.evaluate("(()=>{window.BT=[];const d=VeilSound.drum;VeilSound.drum=(w,k,v,s)=>{BT.push([performance.now()/1000+w,w]);return d(w,k,v,s)};const K=Visit.K(),l=K.lay(1.3196,51.1284);K.C_[0]=K.T_[0]=l.e;K.C_[1]=K.T_[1]=l.n;K.relay()})()"); g.wait_for_timeout(6000); g.evaluate("(()=>{const K=Visit.K(),p=K.data().g.places.find(x=>x.id==='dover');K.lead(K.goal(p))})()"); g.wait_for_timeout(16000); g.evaluate('BT.length=0'); q = g.evaluate("[Veil.aim().who,Veil.aim().lat]"); g.wait_for_timeout(24000)
            r = g.evaluate("(()=>{const a=Veil.aim(),K=Visit.K(),l=K.lay(a.lon,a.lat),e=l.e-K.C_[0],n=l.n-K.C_[1];return {who:a.who,d:a.d,off:Math.abs(K.wrap(l.az-K.S.look.az)),top:K.land.walltop(e,n)-K.soil(e,n)-a.up,t:BT}})()"); H = [x[0] for x in r['t']]; ok('the drummer boy is on the wall, and they go with him', q[0] == r['who'] == 'The drummer boy' and abs(r['top'] - 1.25) < .05 and r['d'] < 18, [r['who'], r['d'], r['top']]); ok('and his drum never stops or comes late', len(H) > 30 and max(b - a for a, b in zip(H, H[1:])) < 1.6 and all(x[1] > 0 for x in r['t']), len(H)); g.evaluate('Visit.K().leave()')
        # the portal from a good way off: one portal, the land beside it is for going to, and a touch on it opens it and never sets off on a journey to it (James, 2 January 2027, 08:05)
        g.evaluate("()=>{const K=Visit.K(),o=Visit.out(),a=110*Math.PI/180;[420*Math.sin(a)-o[0],420*Math.cos(a)-o[1]].forEach((v,i)=>{K.C_[i]+=v;K.T_[i]=K.C_[i]});K.S.look.az=290;K.S.look.el=-2;K.relay()}"); g.wait_for_timeout(5000)
        for X, Y in ((345, 520), (40, 560), (330, 560)):
            g.evaluate('Veil.shut()'); g.wait_for_timeout(400); g.touchscreen.tap(X, Y); g.wait_for_timeout(500); ok(f'the land beside the portal goes there {X},{Y}', g.evaluate('Visit.G.on||!document.querySelector("#card").hidden') and 'visit-' in g.url); g.wait_for_timeout(3500)
        g.evaluate('Veil.shut()'); g.evaluate("()=>{const K=Visit.K(),o=Visit.out(),a=110*Math.PI/180;[420*Math.sin(a)-o[0],420*Math.cos(a)-o[1]].forEach((v,i)=>{K.C_[i]+=v;K.T_[i]=K.C_[i]});K.S.look.az=290;K.S.look.el=-2;K.relay()}"); g.wait_for_timeout(5000)
        # every part of the swirl goes to the portal, whatever's behind it, and never opens a card (James, 2 January 2027, 09:40)
        g.evaluate("window.CR_=Visit.cross;Visit.cross=()=>{window.WENT=1}"); miss = []
        for f in (-.35, -.2, -.05, .1, .25, .4):
            for h in (-.08, 0, .08): B = g.evaluate('Beacon.box()'); g.evaluate('window.WENT=0'); g.touchscreen.tap(B[0] + h * B[2], B[1] + f * B[2]); g.wait_for_timeout(200); g.evaluate('WENT') or miss.append([f, h, g.evaluate("document.querySelector('#card').innerText.slice(0,30)")]); g.evaluate('Veil.shut()'); g.wait_for_timeout(300)
        ok('all of the swirl goes to the portal', not miss, miss); g.evaluate('Visit.cross=CR_')
        B = g.evaluate('Beacon.box()'); g.touchscreen.tap(B[0], B[1]); g.wait_for_timeout(300); ok('and no journey to the portal', not g.evaluate('Visit.K().aim()')); g.wait_for_url('**/crossing.html**', timeout=20000); g.wait_for_selector('#back.on', timeout=20000); g.click('#back'); g.wait_for_url('**/visit-*'); g.wait_for_function('window.Veil&&Veil.S.me', timeout=30000); g.wait_for_timeout(5000)
        # into the portal's page by accident, and back to the same spot (James, 1 January 2027, 21:21)
        w = g.evaluate('[Veil.S.me.lat,Veil.S.me.lon,Veil.S.look.az]'); g.evaluate('Visit.leave()'); g.wait_for_url('**/crossing.html**'); g.wait_for_selector('#back.on', timeout=20000); g.click('#back'); g.wait_for_url('**/visit-' + who + '.html**'); g.wait_for_function('window.Veil&&Veil.S.me', timeout=30000); g.wait_for_timeout(1500); n = g.evaluate('[Veil.S.me.lat,Veil.S.me.lon,Veil.S.look.az]'); ok('Back from the portal page is where they were', all(abs(p - q) < 2e-4 for p, q in zip(w[:2], n[:2])) and abs(w[2] - n[2]) < 2, [w, n])
    ids = g.evaluate("fetch('data/visit/chigasaki.json').then(r=>r.json()).then(d=>d.g.places.map(p=>p.href).concat(d.g.leys.map(l=>l.href)))"); miss = [h for h in ids if not x.request.get(U + h).ok]; ok('every place and road in Japan has its page', not miss and len(ids) == 48, miss)
    for h in ['japan/', 'visit-dover.html', 'crossing.html'] + ids[:2]: ok('not for search engines: ' + h, 'noindex' in x.request.get(U + h).text())
    ok('no errors', not E, E[:3]); b.close()
sys.exit(bool(bad))
