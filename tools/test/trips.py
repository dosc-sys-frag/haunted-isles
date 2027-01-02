"""A trip with stops that this page doesn't know (here, ones that don't exist) keeps every one of them, whatever is done to it, and only what's really private says so. James, 1 January 2027. python3 tools/test/trips.py [port]"""
import http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8791
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever, daemon=True).start(); B = f'http://127.0.0.1:{PORT}/'
MIX = ['dover', 'nowhereone', 'oxney', 'nowheretwo', 'coininghouse']; FAR = ['nowhereone', 'nowheretwo', 'nowherethree']; bad = []
def ok(what, yes, got=''):
    print('  ok  ' if yes else '  NO  ', what, '' if yes else got)
    if not yes: bad.append(what)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def page(wide=False):
        c = b.new_context(viewport=dict(width=1280 if wide else 390, height=800), service_workers='block'); g = c.new_page(); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e)))
        g.goto(B + 'privacy.html'); T = [dict(k='mixed001', n='Mixed', d='', w='', s=MIX, t=2), dict(k='japan001', n='Chigasaki', d='', w='', s=FAR, t=1)]
        g.evaluate("(T) => localStorage.setItem('hi-trips', JSON.stringify(T))", T); return g
    trips = lambda g: {t['k']: t['s'] for t in g.evaluate("JSON.parse(localStorage.getItem('hi-trips'))")}
    for wide in (False, True):
        print('computer' if wide else 'phone'); g = page(wide)
        g.goto(B + 'plan.html'); g.wait_for_timeout(2500); ok('the front says how many stops', '5 stops' in g.inner_text('#last') and '3 stops' in g.inner_text('#oth'), g.inner_text('#mine'))
        g.goto(B + 'plan.html#k=japan001'); g.reload(); g.wait_for_timeout(2000); ok('opening one where it knows none of them', trips(g)['japan001'] == FAR, trips(g))
        if not wide: g.click('#barsum'); g.wait_for_timeout(500)
        ok('it says that they are not on this map', "3 of the stops aren't on this map" in g.inner_text('#pcount'), g.inner_text('#pcount'))
        g.click('.pl-det summary'); g.fill('#pn', 'Renamed'); g.wait_for_timeout(200); ok('a new name', trips(g)['japan001'] == FAR, trips(g)); g.screenshot(path=f'/tmp/far_{wide}.png')
        g.click('#swap'); g.wait_for_timeout(300); g.click('.ly-trips [data-t="mixed001"]'); g.wait_for_timeout(600); ok('switching to another', trips(g) == dict(mixed001=MIX, japan001=FAR), trips(g))
        if not g.is_visible('#stops'): g.click('#barsum'); g.wait_for_timeout(500)
        g.evaluate("document.querySelector('#stops [data-dn=\"0\"]').click()"); g.wait_for_timeout(300); want = ['oxney', 'nowhereone', 'dover', 'nowheretwo', 'coininghouse']; ok('moving a stop', trips(g)['mixed001'] == want, trips(g))
        g.evaluate("document.querySelector('#sort').click()"); g.wait_for_timeout(300); s = trips(g)['mixed001']; ok('the shortest order', sorted(s) == sorted(MIX) and s[1] == 'nowhereone' and s[3] == 'nowheretwo', s)
        g.evaluate("document.querySelector('#stops [data-out=\"0\"]').click()"); g.wait_for_timeout(300); s2 = trips(g)['mixed001']; ok('taking one out', len(s2) == 4 and {'nowhereone', 'nowheretwo'} <= set(s2), s2)
        ok('no errors', not g.errs, g.errs)
        # the trip's own page
        g = page(wide); g.goto(B + 'trip.html#s=' + '.'.join(MIX) + '&n=Mixed'); g.wait_for_timeout(3500); ok('the trip says so too', "2 of the stops aren't on this map" in g.inner_text('#trip'))
        g.click('#tedits'); g.click('#tstops [data-out="0"]'); g.wait_for_timeout(500); s = trips(g)['mixed001']; ok('taking one out there', len(s) == 4 and {'nowhereone', 'nowheretwo'} <= set(s), s)
        g.click('#tundo button'); g.wait_for_timeout(500); ok('and undo', sorted(trips(g)['mixed001']) == sorted(MIX), trips(g)['mixed001'])
        g.goto(B + 'privacy.html'); g.goto(B + 'trip.html#s=dover.nowhereone.oxney&n=Sent'); g.wait_for_timeout(3000); g.click('#tkeep'); g.wait_for_timeout(400); ok('keeping one that was sent', ['dover', 'nowhereone', 'oxney'] in trips(g).values(), trips(g))
        g.goto(B + 'privacy.html'); g.goto(B + 'trip.html#s=pendle.combwell.beaghmore'); g.wait_for_timeout(3000); priv = g.evaluate("[...document.querySelectorAll('.tp-private')].map((x) => x.closest('li').dataset.stop)"); ok('only Combwell is private', priv == ['combwell'], priv)
        g.goto(B + 'plan.html#choose=find:pendle'); g.wait_for_timeout(2500); ok('Pendle Hill is not private in the planner', 'Pendle Hill' in g.inner_text('#add') and not g.query_selector('#add [data-open="pendle"] .priv'), g.inner_text('#add')[:200])
        ok('no errors', not g.errs, g.errs); g.context.close()
print('All right' if not bad else f'{len(bad)} wrong'); sys.exit(bool(bad))
