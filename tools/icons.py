"""Every small icon on one sheet, and a check that each fills its tile to the foot. A dark strip under the ground looks like a mistake (James, 27 December 2026, on the Hackney bear).
usage: python3 tools/icons.py [ids...]      writes draft/out/icons.png and names any with a strip. To mend one, lower the middle number of its line in TILE (js/drawn.js), which moves the drawing down.
Two that are named and are right: jinglinggeordie and widecombe, where the foot is a dark step and dark grass."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.makedirs('draft/out', exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=S.serve_forever, daemon=True).start()
JS = """(ids)=>{const all=Object.keys(Drawn.D).filter(k=>k!='ghost'&&(!ids.length||ids.includes(k))),strip=[];for(const id of all){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');Drawn.icon(x,id,64,64,128,1);const d=x.getImageData(0,0,128,128).data;let n=0;for(let y=122;y>60;y--){let m=0;for(let q=20;q<108;q++){const i=(y*128+q)*4;m=Math.max(m,d[i],d[i+1],d[i+2])}if(m<62)n++;else break}if(n>3)strip.push(id)}
document.body.innerHTML='';document.body.style.cssText='background:#0d100f;margin:0;display:grid;grid-template-columns:repeat(10,1fr);gap:8px;padding:8px;color:#ccc;font:12px Arial;text-align:center';for(const id of all){const d=document.createElement('div');d.append(Night.tile(id,110),document.createElement('br'),Night.tile(id,20),' '+id);document.body.append(d)}return [all.length,strip]}"""
with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {})); g = b.new_page(viewport={'width': 1400, 'height': 800}); g.goto(f'http://127.0.0.1:{S.server_port}/almanac.html'); g.wait_for_function('window.Drawn'); n, s = g.evaluate(JS, sys.argv[1:]); g.screenshot(path='draft/out/icons.png', full_page=True); b.close()
print(n, 'icons on draft/out/icons.png'); print('a dark strip at the foot:', ', '.join(s) or 'none')
