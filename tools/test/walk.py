"""Walking indoors, js/veil-walk.js: a photograph is made to come nearer, slide, turn and shake as a phone would see it, and then the beat of a soft walk and a shaky hand. python3 tools/test/walk.py"""
import os, sys, functools, http.server, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
bad = 0
def ok(n, good, more=''):
    global bad; bad += not good; print('ok  ' if good else 'FAIL', n, more)
# speed: metres a second towards a wall 3.2 metres off. slide: how far the picture jogs. spin: degrees a second. dark, noise: the camera's grain
RUN = '''async ([img, speed, slide, spin, noise, light, secs]) => { const i = new Image(); i.src = img; await i.decode(); const c = document.createElement('canvas'); c.width = 360; c.height = 640; const g = c.getContext('2d'); Walk.blank(); let got = 0, t = 1e6 + Math.random() * 1e6, Z = 3.2, r = 5; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
  const g2 = document.createElement('canvas'); g2.width = 90; g2.height = 160; const n = g2.getContext('2d'); const b = Math.max(360 / i.width, 640 / i.height) * 1.5;
  for (let f = 0; f < secs * 10; f++) { t += 100; const T = f / 10; Z = 3.2 - speed * T * 0.6; const k = 3.2 / Z * b; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 360, 640); g.globalAlpha = light; g.translate(180 + slide * Math.sin(T * 11) + spin * T * 6, 320 + slide * 0.7 * Math.sin(T * 12.6 + 1)); g.rotate(slide * 0.0012 * Math.sin(T * 5)); g.scale(k, k); g.drawImage(i, -i.width / 2, -i.height / 2); g.globalAlpha = 1;
    if (noise) { const d = n.createImageData(90, 160); for (let q = 0; q < d.data.length; q += 4) { d.data[q] = d.data[q + 1] = d.data[q + 2] = R() * 255; d.data[q + 3] = noise * 255; } n.putImageData(d, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(g2, 0, 0, 360, 640); }
    got += Walk.see(c, t, Math.abs(spin)); } return [got, 3.2 - Z]; }'''
BEAT = '''([amp, hz, jitter, secs]) => { let r = 9, t = 5e6 + Math.random() * 1e7, on = 0, n = 0, sum = 0; const R = () => (r = r * 16807 % 2147483647) / 2147483647 - 0.5; let slow = 0; for (let i = 0; i < secs * 60; i++) { t += 1000 / 60; slow += (R() - slow) * 0.25; const T = i / 60, up = amp * Math.sin(T * hz * 6.2832 + 0.35 * Math.sin(T * 0.9)) + amp * 0.35 * Math.sin(T * hz * 12.566 + 1) + jitter * (R() * 0.6 + slow * 2); Walk.sway(up, t); if (T > 3) { n++; if (Walk.rate()) { on++; sum += Walk.rate(); } } } return [on / n, on ? sum / on : 0]; }'''
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.goto(U + 'privacy.html'); g.add_script_tag(url=U + 'js/veil-walk.js')
    for img in ('img/kits-coty-behind-railings-1907.webp', 'img/oxney_court_m.webp', 'img/an_suttonhoo_ship.webp'):
        P = U + img; run = lambda *a: g.evaluate(RUN, [P, *a]); n = img[4:20]
        a = run(0.8, 10, 0, .06, 1, 3); ok(n + ' forward', 0.5 * a[1] < a[0] < 1.9 * a[1], [round(x, 2) for x in a])
        a = run(0.4, 8, 0, .06, 1, 4); ok(n + ' slowly', 0.35 * a[1] < a[0] < 1.9 * a[1], [round(x, 2) for x in a])
        a = run(-0.7, 10, 0, .06, 1, 3); ok(n + ' back', a[0] < 0.4 * a[1], [round(x, 2) for x in a])
        a = run(0, 14, 0, .06, 1, 6); ok(n + ' standing, with a shaky hand', abs(a[0]) < .25, round(a[0], 2))
        a = run(0, 3, 14, .06, 1, 4); ok(n + ' turning round', abs(a[0]) < .35, round(a[0], 2))
        a = run(0, 6, 0, .16, .12, 5); ok(n + ' standing in a dark room', abs(a[0]) < .3, round(a[0], 2))
    for amp, hz in ((.25, 1.7), (.4, 1.4), (.9, 1.9)):
        a = g.evaluate(BEAT, [amp, hz, .12, 12]); ok(f'a walk of {amp}, {hz} a second', a[0] > .75 and abs(a[1] - hz) < .35, [round(x, 2) for x in a])
    for j in (.1, .4, 1.2):
        a = g.evaluate(BEAT, [0, 1, j, 40]); ok(f'a shaky hand of {j} keeps no beat', a[0] < .06, round(a[0], 3))
    print('ms a look', g.evaluate('''async (u) => { const i = new Image(); i.src = u; await i.decode(); let t = 9e6; const s = performance.now(); for (let k = 0; k < 40; k++) Walk.see(i, t += 100, 0); return (performance.now() - s) / 40; }''', U + 'img/oxney_court_m.webp'))
print(bad, 'wrong'); sys.exit(bool(bad))
