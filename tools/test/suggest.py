"""The suggested trips in Japan: found from either end, opened, and taken whole. python3 tools/test/suggest.py [port]"""
import http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8799
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever, daemon=True).start(); B = f'http://127.0.0.1:{PORT}/'; bad = []
T = json.load(open('data/visit/japan-themes.json'))
def ok(what, yes, got=''):
    print('  ok  ' if yes else '  NO  ', what, '' if yes else got)
    if not yes: bad.append(what)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for wide in (False, True):
        for tokyo in (False, True):
            print(f'{"computer" if wide else "phone"}, {"Chigasaki" if tokyo else "here"}'); c = b.new_context(viewport=dict(width=1280 if wide else 390, height=800), service_workers='block', timezone_id='Asia/Tokyo' if tokyo else 'Europe/London'); c.add_init_script("localStorage.setItem('hi-stats', JSON.stringify({a: 'no', t: Date.now()}))"); g = c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e))); W = lambda q: ' '.join(g.inner_text(q).split()); shot = lambda n: g.screenshot(path=f'/tmp/su_{wide}_{tokyo}_{n}.png')
            g.goto(B + 'plan.html'); g.wait_for_timeout(2500); ok('the front has them for somebody there, and only there', ('foxes of Chigasaki' in W('#home')) == tokyo)
            if tokyo: ok('and Dover is the second of the ones here', g.get_attribute('.th-tiles li:nth-child(2) a', 'href') == 'themes/dover/')
            shot(1); g.click('.own-go'); g.wait_for_timeout(1200)
            g.click('#land [data-land="isles"]'); g.wait_for_timeout(400); g.click('#src [data-s="themes"]'); g.wait_for_timeout(1500); first = g.get_attribute('#thlist li', 'data-th'); ok('Dover first for somebody there', (first == 'dover') == tokyo, first); ok('none of Japan among them', 'Chigasaki' not in W('#thlist'))
            g.click('#land [data-land="japan"]'); g.wait_for_timeout(1500); ok('the same tab has the ones in Japan', g.locator('#thlist li').count() == len(T) and not g.is_visible('#thmore'), W('#thlist')); shot(2)
            for t in T:
                g.goto(B + 'plan.html#choose=themes'); g.wait_for_timeout(200); g.reload(); g.wait_for_timeout(2500); g.click(f'#thlist [data-th="{t["id"]}"] a'); g.wait_for_timeout(5000); ok(t['n'], W('h1') == t['n'] and g.locator('#add > li').count() == len(t['ids'])); ok('its map is drawn', g.locator('#tmap canvas').count() >= 1 and not g.locator('.th-map.lost').count()); shot(3 if t is T[0] else 4)
                g.click('#add [data-open]'); g.wait_for_timeout(1500); ok('a place can be read', g.locator('.ly .detail').count() == 1); g.keyboard.press('Escape'); g.wait_for_timeout(600)
                btn = '.pl-bar .btn' if not wide else '#thtake'; g.click(btn); g.wait_for_timeout(1500)
                if g.locator('.ly-trips').count(): g.click('.ly-trips button'); g.wait_for_timeout(700)
                s = g.evaluate("JSON.parse(localStorage.getItem('hi-trips') || '[]').filter((t) => !t.gone).map((t) => [t.n, t.s])"); ok('the whole of it is a trip', [t['n'], t['ids']] in s, s)
            g.goto(B + f'themes/{T[0]["id"]}/'); g.wait_for_timeout(3000); g.click('.th-back a'); g.wait_for_timeout(2500); ok('the arrow goes back to the ones in Japan', T[0]['n'] in W('#thlist'), W('body')[:200])
            g.goto(B + f'themes/{T[0]["id"]}/'); g.wait_for_timeout(3000); g.click('#thany'); g.wait_for_timeout(2500); ok('and choosing from everywhere stays in Japan', g.get_attribute('#land [aria-pressed="true"]', 'data-land') == 'japan'); g.goto(B + 'themes/dover/'); g.wait_for_timeout(3500); ok('one here is as it was', g.locator('#add > li').count() == 6)
            ok('no errors', not errs, errs); c.close()
print('All right' if not bad else f'{len(bad)} wrong'); sys.exit(bool(bad))
