"""Trips in Japan: planned from here and from there, and trips here planned from there. One trip, one country. python3 tools/test/abroad.py [port]"""
import http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8797
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever, daemon=True).start(); B = f'http://127.0.0.1:{PORT}/'; bad = []
J = {p['id'] for p in json.load(open('data/visit/japan-list.json'))['places']}
def ok(what, yes, got=''):
    print('  ok  ' if yes else '  NO  ', what, '' if yes else got)
    if not yes: bad.append(what)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def page(wide, tokyo):
        c = b.new_context(viewport=dict(width=1280 if wide else 390, height=800), service_workers='block', timezone_id='Asia/Tokyo' if tokyo else 'Europe/London'); g = c.new_page(); g.errs = []; g.asked = []
        g.on('pageerror', lambda e: g.errs.append(str(e) + (e.stack or '')[:300])); g.on('request', lambda r: g.asked.append(r.url)); return g
    trips = lambda g: g.evaluate("JSON.parse(localStorage.getItem('hi-trips') || '[]').filter((t) => !t.gone).map((t) => t.s)")
    T = lambda g, q: ' '.join(g.inner_text(q).split())
    def find(g, w): g.fill('#pq', w); g.wait_for_timeout(700)
    for wide in (False, True):
        for tokyo in (False, True):
            tag = f'{"computer" if wide else "phone"}, {"Chigasaki" if tokyo else "here"}'; print(tag); g = page(wide, tokyo)
            g.goto(B + 'plan.html'); g.wait_for_timeout(2500)
            if not tokyo: ok('nothing of Japan is fetched for somebody here', not any('japan' in u for u in g.asked), [u for u in g.asked if 'japan' in u])
            g.click('.own-go'); g.wait_for_timeout(1200); on = lambda: g.get_attribute('#land [aria-pressed="true"]', 'data-land'); ok('it opens on the country they are in', on() == ('japan' if tokyo else 'isles'), on())
            ok('Near me only in their own', g.is_visible('#src [data-s="near"]'))
            # a trip in the other one
            g.click(f'#land [data-land="{"isles" if tokyo else "japan"}"]'); g.wait_for_timeout(1000); ok('the other can be chosen', on() != ('japan' if tokyo else 'isles')); ok('and has no Near me', not g.is_visible('#src [data-s="near"]'))
            if on() != 'japan': g.click('#land [data-land="japan"]'); g.wait_for_timeout(900)
            ok('all forty, without a search', '40 places' in T(g, '#addnote'), T(g, '#addnote')); g.screenshot(path=f'/tmp/ab_{wide}_{tokyo}_1.png')
            find(g, 'kagawa'); ok('a station finds what is near it', 'Nearest to Kagawa' in T(g, '#addnote') and 'km' in T(g, '#add'), T(g, '#addnote')); find(g, '辻堂駅'); ok('in Japanese as well', 'Nearest to Tsujido' in T(g, '#addnote'), T(g, '#addnote'))
            find(g, '河童'); n = g.locator('#add > li').count(); ok('a place by its own name', n == 1 and 'kappa' in T(g, '#add').lower(), (n, T(g, '#add')[:120]))
            find(g, 'old bridge'); g.click('#add [data-add="oldbridge"]'); g.wait_for_timeout(400); find(g, 'benkei'); g.click('#add [data-add="benkei"]'); g.wait_for_timeout(400); find(g, 'tanuki'); ok("the tanuki's grave says it's private", g.locator('#add [data-open="tanuki"] .priv').count() == 1); g.click('#add [data-add="tanuki"]'); g.wait_for_timeout(300)
            ok('a trip in Japan', trips(g) == [['oldbridge', 'benkei', 'tanuki']], trips(g))
            g.click('#add [data-open="tanuki"]'); g.wait_for_timeout(1500); t = T(g, '.ly .detail'); ok('read over the planner, with no directions', 'private garden' in t and 'Directions' not in t, t[-300:]); g.keyboard.press('Escape'); g.wait_for_timeout(500)
            # and one here, which stays apart
            g.click('#land [data-land="isles"]'); g.wait_for_timeout(600); find(g, 'oxney bottom'); g.click('#add [data-add="oxney"]'); g.wait_for_timeout(600); find(g, 'dover castle'); g.click('#add [data-add="dover"]'); g.wait_for_timeout(500)
            s = trips(g); ok('the other country makes another trip, and nothing is asked', len(s) == 2 and all(len({x in J for x in t}) == 1 for t in s) and ['oxney', 'dover'] in s, s)
            g.click('#land [data-land="japan"]'); g.wait_for_timeout(600); find(g, 'seimei'); find(g, "magician"); g.click('#add [data-add="seimei"]'); g.wait_for_timeout(400); s = trips(g); ok('going back picks up the trip there', ['oldbridge', 'benkei', 'tanuki', 'seimei'] in s, s)
            find(g, 'pluckley'); ok('a place in the other country is offered', 'Britain and Ireland' in T(g, '#add'), T(g, '#add')); g.click('[data-over]'); g.wait_for_timeout(900); ok('and found', on() == 'isles' and 'Pluckley' in T(g, '#add'), T(g, '#add')[:100])
            # switching trips follows the country
            g.evaluate("document.querySelector('#onswap').click()"); g.wait_for_timeout(300); g.locator('.ly-trips button', has_text='Japan').click(); g.wait_for_timeout(800); ok('switching trip goes to its country, and the old search has gone', on() == 'japan' and g.input_value('#pq') == '', (on(), g.input_value('#pq')))
            # the map
            g.click('#src [data-s="map"]'); g.wait_for_timeout(5000); ok('the map of Japan', g.locator('#pmapbox .pm[data-land="japan"] canvas').count() >= 2 and not g.is_visible('#pmapbox .pm[data-land="isles"]')); g.screenshot(path=f'/tmp/ab_{wide}_{tokyo}_2.png')
            g.fill('#pq', 'kappa'); g.keyboard.press('Enter'); g.wait_for_timeout(1500); ok('a search goes there', 'kappa' in T(g, '#pkcard').lower(), T(g, '#pkcard')); g.screenshot(path=f'/tmp/ab_{wide}_{tokyo}_3.png')
            g.click('#land [data-land="isles"]'); g.wait_for_timeout(4500); ok('and the map here', g.is_visible('#pmapbox .pm[data-land="isles"]') and not g.is_visible('#pkcard'))
            ok('no errors', not g.errs, g.errs); g.errs.clear()
            # the front, and the trip's own page
            g.goto(B + 'privacy.html'); g.goto(B + 'plan.html'); g.wait_for_timeout(3000); ok('the front has both, and says which is in Japan', T(g, '#mine').count('Japan') == 1 and '4 stops' in T(g, '#mine'), T(g, '#mine')); g.screenshot(path=f'/tmp/ab_{wide}_{tokyo}_4.png')
            g.goto(B + 'trip.html#s=oldbridge.tanuki.benkei.seimei&d=2027-05-01&n=Shogun'); g.wait_for_timeout(5000); t = T(g, '#trip'); ok('sunset there, in its own time', 'pm at' in t, t[:700]); ok('miles and kilometres', 'km)' in t)
            legs = T(g, '#tlegs'); url = g.get_attribute('#tlegs a', 'href'); ok('directions in their own country, a quiet link in the other', ('Directions' in legs) == tokyo and ('See the route' in legs) != tokyo, legs); ok("and the tanuki's spot isn't in the link", '139.423' not in url and url.count('35.') == 3, url)
            ok('every stop has something to say about visiting', 'Visiting. Read' not in t and "private garden" in t); g.screenshot(path=f'/tmp/ab_{wide}_{tokyo}_5.png', full_page=True)
            g.goto(B + 'privacy.html'); g.goto(B + 'trip.html#s=oxney.dover'); g.wait_for_timeout(3000); legs = T(g, '#tlegs'); ok('the same the other way round', ('Directions' in legs) != tokyo and ('See the route' in legs) == tokyo, legs)
            # adding from each map's tray
            g.goto(B + 'map-japan.html#p-gyagi'); g.wait_for_timeout(6000); g.evaluate("document.querySelector('[data-a=\"trip\"]').click()"); g.wait_for_timeout(700); t = T(g, '.ly-trips') if g.locator('.ly-trips').count() else T(g, '.ly'); ok('the tray in Japan offers only trips there', 'Oxney' not in t and 'The old bridge' in t, t); g.evaluate("document.querySelector('.ly-trips button:not([data-t=\"\"])').click()"); g.wait_for_timeout(500); s = trips(g); ok('and adds to it', any('gyagi' in x and 'oldbridge' in x for x in s), s)
            g.goto(B + 'privacy.html'); g.goto(B + 'map-japan.html#p-thinjizo'); g.wait_for_timeout(5000); t = g.evaluate("document.body.innerText"); ok('no directions to the Jizo at a house', "somebody's home" in t and 'Directions' not in t)
            g.goto(B + 'privacy.html'); g.goto(B + 'index.html#p-kitscoty'); g.wait_for_timeout(6000); g.evaluate("document.querySelector('[data-a=\"trip\"]').click()"); g.wait_for_timeout(700); t = T(g, '.ly-trips'); ok('and the tray here only trips here', 'Oxney' in t and 'old bridge' not in t, t)
            g.goto(B + 'account.html'); g.wait_for_timeout(4000); ok('both on Your Haunted Isles', T(g, '#fht').count('Japan') == 1 and '5 stops' in T(g, '#fht'), T(g, '#fht')); ok('no errors', not g.errs, g.errs); g.context.close()
print('All right' if not bad else f'{len(bad)} wrong'); sys.exit(bool(bad))
