"""Draws the picture on each story's door from its own scenery, using "door" in its file: a tall one for phones (st_ID.jpg) and a wide one for computers (st_ID_w.jpg, using "door_wide" where the wide one wants something different). "python3 tools/posters.py wide" draws only the wide ones. Needs Chrome, playwright and the site on port 8765."""
import base64, glob, json, os, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(**(dict(executable_path='/usr/bin/google-chrome') if os.path.exists('/usr/bin/google-chrome') else {}), args=['--no-sandbox']); g = b.new_page(viewport=dict(width=400, height=520))
    for f in sorted(glob.glob('content/stories/*.json')):
        s = json.load(open(f)); g.goto('http://localhost:8765/about.html'); g.add_script_tag(url='js/scenes.js'); g.add_script_tag(path='tools/snow.js')
        for tail, w, h, st in (('', 840, 1080, s['door']), ('_w', 1200, 760, {**s['door'], **s.get('door_wide', {})})):
            if 'wide' in sys.argv and not tail: continue
            d = g.evaluate("""([n, st, t, snow, w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const s = Scenes[n](c); s.size(w, h); return new Promise((r) => setTimeout(r, 1500)).then(() => { for (let i = 0; i < 70; i++) s.draw(st, t + i / 30); if (snow) snowOver(c, w, h, 77, 1); return c.toDataURL('image/jpeg', .84); }); }""", [s['scene'], st, s.get('door_t', 8.4), s.get('door_snow', 0), w, h])
            open(f"img/st_{s['id']}{tail}.jpg", 'wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
