"""Draws the picture on each story's door from its own scenery, using "door" in its file. Needs Chrome, playwright and the site on port 8765."""
import base64, glob, json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_page(viewport=dict(width=400, height=520))
    for f in sorted(glob.glob('content/stories/*.json')):
        s = json.load(open(f)); g.goto('http://localhost:8765/about.html'); g.add_script_tag(url='js/scenes.js'); g.add_script_tag(path='tools/snow.js')
        d = g.evaluate("""([n, st, t, snow]) => { const c = document.createElement('canvas'); c.width = 840; c.height = 1080; const s = Scenes[n](c); s.size(840, 1080); return new Promise((r) => setTimeout(r, 1500)).then(() => { for (let i = 0; i < 70; i++) s.draw(st, t + i / 30); if (snow) snowOver(c, 840, 1080, 77, 1); return c.toDataURL('image/jpeg', .84); }); }""", [s['scene'], s['door'], s.get('door_t', 8.4), s.get('door_snow', 0)])
        open(f"img/st_{s['id']}.jpg", 'wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
