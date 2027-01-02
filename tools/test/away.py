"""What is still sounding, and what has piled up, after 25 seconds in another app. Each row should hardly change. python3 tools/test/away.py"""
import sys, os, json, glob, threading, http.server, urllib.request
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); T='/tmp/veil-tiles'; os.makedirs(T,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/'
def tiles(r):
    f=T+'/'+'_'.join(r.request.url.split('/')[-3:])
    try:
        if not os.path.exists(f):
            with urllib.request.urlopen(urllib.request.Request(r.request.url,headers={'User-Agent':'Mozilla/5.0'}),timeout=60) as x: open(f,'wb').write(x.read())
        r.fulfill(path=f,headers={'access-control-allow-origin':'*','content-type':'application/json' if f.endswith('planet') else 'application/x-protobuf' if 'openfreemap' in r.request.url else 'image/png'})
    except Exception: r.abort()
H="""(()=>{window.LIVE_=new Set();window.CTX=[];window.AUD=[];for(const K of [AudioBufferSourceNode,OscillatorNode]){const s=K.prototype.start,e=K.prototype.stop;K.prototype.start=function(...a){const o=this;LIVE_.add(o);o.addEventListener('ended',()=>LIVE_.delete(o));return s.apply(o,a)}}
const A=AudioContext;window.AudioContext=function(...a){const c=new A(...a);CTX.push(c);return c};window.AudioContext.prototype=A.prototype;const C=document.createElement.bind(document);document.createElement=(t,...r)=>{const e=C(t,...r);if(t==='audio')AUD.push(e);return e};
let hid=false;Object.defineProperty(document,'hidden',{get:()=>hid});Object.defineProperty(document,'visibilityState',{get:()=>hid?'hidden':'visible'});window.HIDE=(v)=>{hid=v;document.dispatchEvent(new Event('visibilitychange'))}})()"""
ST="({sounds:[...LIVE_].filter(o=>o.context.state!=='closed').length,engines:CTX.map(c=>c.state),silentTrack:AUD.map(a=>a.paused?'paused':'PLAYING'),workers:performance.now()|0})"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    x=b.new_context(viewport=dict(width=390,height=844),device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block',timezone_id='Europe/London',geolocation=dict(latitude=51.1290,longitude=1.3330,accuracy=8),permissions=['geolocation','camera']); x.add_init_script(H)
    x.route('**/elevation-tiles-prod/**',tiles); x.route('https://tiles.openfreemap.org/planet**',tiles); g=x.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); S=lambda t:print(f'{t:44}',{k:v for k,v in g.evaluate(ST).items() if k!='workers'})
    for name,url in (('Second sight',U+'veil.html'),('Chigasaki',U+'visit-chigasaki.html'),('the map',U+'index.html'),('a Fireside tale',U+'stories.html')):
        g.goto(url); g.wait_for_timeout(2500)
        if 'veil' in url: g.wait_for_selector('#go:not([disabled])'); g.click('#go'); g.wait_for_function('Veil.S.me',timeout=60000); g.wait_for_timeout(5000); g.tap('#wan'); g.wait_for_timeout(18000)
        else: g.touchscreen.tap(195,420); g.wait_for_timeout(1500); g.touchscreen.tap(195,600); g.wait_for_timeout(16000 if 'visit' in url else 9000)
        C=lambda:g.evaluate(ST)['sounds']; g.evaluate('HIDE(true)'); g.wait_for_timeout(300); a=C(); g.wait_for_timeout(25000); b_=C(); g.evaluate('HIDE(false)'); g.wait_for_timeout(250); d=C(); print(f'{name:18} as they leave {a:3}   after 25 s away {b_:3}   as they come back {d:3}')
    print(E); b.close()
