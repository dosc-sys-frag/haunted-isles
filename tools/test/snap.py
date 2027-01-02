"""Does the sound snap when a page is left or hidden? It records the very end of what comes out and looks at the last of it before it stops. Near nothing is right. python3 tools/test/snap.py. ADDING.md, "It fades before it stops"."""
import os, sys, threading, http.server
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); bad = 0
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
# a steady note through the page's own engine, tapped at the real output
H = """(()=>{const C=AudioNode.prototype.connect,D=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'destination').get;AudioNode.prototype.connect=function(d,...r){const c=this.context;if(c instanceof AudioContext&&d===D.call(c)&&!this.tap_){if(!c.an_){c.an_=c.createAnalyser();c.an_.fftSize=2048;c.an_.tap_=1;C.call(c.an_,D.call(c));window.AN=c.an_}return C.call(this,c.an_,...r)}return C.call(this,d,...r)};
let hid=false;Object.defineProperty(document,'hidden',{get:()=>hid});window.HIDE=v=>{hid=v;document.dispatchEvent(new Event('visibilitychange'))};window.END=()=>{const d=new Float32Array(256);AN.getFloatTimeDomainData(d);return Math.max(...d.map(Math.abs))}})()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); x = b.new_context(service_workers='block'); x.add_init_script(H); g = x.new_page()
    for how in ('hidden', 'left'):
        g.goto(U + 'stories.html'); g.wait_for_function('window.SACore'); g.evaluate("()=>{const c=SACore.ctx(),o=c.createOscillator(),v=c.createGain();v.gain.value=.5;o.frequency.value=180;o.connect(v).connect(c.destination);o.start();return c.resume()}"); g.wait_for_timeout(900)
        loud = g.evaluate('END()'); g.evaluate("h=>h==='hidden'?HIDE(true):dispatchEvent(new PageTransitionEvent('pagehide'))", how); g.wait_for_timeout(300); end = g.evaluate('END()'); st = g.evaluate('SACore.ctx()&&0||AN.context.state'); g.evaluate("h=>h==='hidden'?HIDE(false):dispatchEvent(new PageTransitionEvent('pageshow'))", how); g.evaluate('SACore.ctx()&&SACore.ctx().resume()'); g.wait_for_timeout(700); back = g.evaluate('END()')
        good = loud > .2 and end < .03 and back > .2 and st == 'suspended'; bad += not good; print('ok  ' if good else 'FAIL', f'{how}: playing at {loud:.3f}, the last of it {end:.4f} ({st}), and back at {back:.3f}')
    b.close()
sys.exit(1 if bad else 0)
