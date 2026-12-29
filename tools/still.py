"""Takes the still of each county's map that shows while the live one loads: img/map_<county>.webp for phones and img/map_<county>_w.webp for wide screens.
Run by hand after a county's places or outline change, with the site served at the address given: python3 tools/still.py http://localhost:8140/ [county]. Needs playwright and Chrome.
"isles" for the county takes the one of the whole country that shows while the main map loads: img/isles.webp and img/isles_w.webp. Its edges are 16 W, 7 E, 63 N and 46.5 N, the same as in index.html."""
import glob, io, math, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
at = sys.argv[1]; ids = sys.argv[2:] or sorted(os.path.basename(f)[:-5] for f in glob.glob('content/counties/*.json') if not f.endswith('.shape.json'))
# Asked for less movement, the lights come up at once. A slow computer never got as far as lighting them. And the picture is of the screen, because waiting for the map to keep still sometimes never ended.
HIDE = '.site-nav,.co-all,.co-big,.co-card,#costill,.maplibregl-control-container{display:none!important}'
BOX = "() => { const e = document.getElementById('comap'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--use-gl=swiftshader', '--ignore-gpu-blocklist'])
    if 'isles' in ids:
        ids.remove('isles'); X = lambda l: (l + 180) / 360; Y = lambda l: (1 - math.log(math.tan(math.pi / 4 + math.radians(l) / 2)) / math.pi) / 2; x, y, x2, y2 = X(-16), Y(63), X(7), Y(46.5)
        # the zoom is what a phone, and an ordinary computer, open at
        for z, d, n, q in ((4.38, 2, '', 62), (4.9, 1.6, '_w', 66)):
            s = 512 * 2 ** z; w, h = round(s * (x2 - x)), round(s * (y2 - y)); g = b.new_context(viewport=dict(width=w, height=h), device_scale_factor=d, reduced_motion='reduce', service_workers='block').new_page(); g.goto(at + 'index.html#map')
            g.add_style_tag(content='body>*:not(#map):not(#light):not(#mist),.maplibregl-control-container{display:none!important}'); g.wait_for_function('window.__map && __map.isStyleLoaded()', timeout=60000); g.wait_for_timeout(6000)
            lat = math.degrees(math.atan(math.sinh(math.pi * (1 - (y + y2)))))
            g.evaluate(f'__map.resize();__map.jumpTo({{center:[{(x + x2) / 2 * 360 - 180},{lat}],zoom:{z}}})'); g.wait_for_timeout(16000)
            im = Image.open(io.BytesIO(g.screenshot(timeout=90000))).convert('RGB'); im.save(f'img/isles{n}.webp', quality=q, method=6); print('isles', n or 'phone', im.size, os.path.getsize(f'img/isles{n}.webp'))
    for i in ids:
        for w, h, d, n in ((390, 844, 2, ''), (1280, 1000, 1.5, '_w')):
            g = b.new_context(viewport=dict(width=w, height=h), device_scale_factor=d, reduced_motion='reduce').new_page(); g.route('**/js/featured.js*', lambda r: r.fulfill(body='', content_type='text/javascript')); g.goto(f'{at}counties/{i}/')
            g.add_style_tag(content=HIDE); g.mouse.wheel(0, 1)
            for _ in range(4):   # the map hides itself, or stays black, if the map server didn't answer, so ask again
                g.evaluate(BOX); g.wait_for_timeout(14000)
                if g.evaluate(BOX)['width'] and g.evaluate('() => !!window.__cmap && !!document.getElementById("light") && __cmap.isStyleLoaded()'): break
                g.reload(); g.add_style_tag(content=HIDE)
            im = Image.open(io.BytesIO(g.screenshot(clip=g.evaluate(BOX), timeout=90000))).convert('RGB')
            if sum(im.convert('L').histogram()[40:]) < .012 * im.size[0] * im.size[1]:   # nothing but snow
                print(i, n or 'phone', 'CAME OUT BLACK, so the old one is kept. Run it again'); continue
            im.save(f'img/map_{i}{n}.webp', quality=72, method=6); print(i, n or 'phone', im.size, os.path.getsize(f'img/map_{i}{n}.webp'))
