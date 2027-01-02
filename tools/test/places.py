"""A place stays where it is when it's touched, in Spirit flight and at both ends of the portal: one of each kind, with and without a ghost. In Chrome as a phone. python3 tools/test/places.py. ADDING.md, "A place with no ghost stays where it is as well"."""
import os, sys, threading, http.server
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); bad = 0
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
def ok(t, c, x=''):
    global bad; bad += not c; print('ok  ' if c else 'FAIL', t, '' if c else x, flush=True)
W, J, D = 'veil.html?wander=', 'visit-chigasaki.html?go=', 'visit-dover.html?go='
ALL = [(W, 'steddyhole'), (W, 'rendlesham'), (W, 'warminster'), (W, 'chanctonbury'), (W, 'coldrum'), (W, 'bredenstone'), (W, 'ghosthill'), (D, 'steddyhole'), (J, 'omoyo'), (J, 'seimei'), (J, 'yabataserpent'), (J, 'tenguards'), (J, 'nandoki')]
ST = """id=>{const a=Veil.aim(),d=document.querySelector('#card');return {aim:a&&a.gid,card:d.hidden?'':(d.querySelector('h2')||{}).textContent,going:Visit.G.on,hit:Veil.hit().filter(q=>q[4]&&q[4].gid===id).map(q=>q.slice(0,4)),light:Veil.lights().some(p=>p.gid===id)}}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'])
    for page, id in [a for a in ALL if len(sys.argv) < 2 or a[1] in sys.argv[1:]]:
        x = b.new_context(viewport=dict(width=390, height=844), is_mobile=True, has_touch=True, service_workers='block', locale='en-GB', timezone_id='Europe/London'); g = x.new_page(); g.on('pageerror', lambda e: ok('no faults', False, str(e))); n = f'{page.split(".")[0]} {id}: '
        try:
            g.goto(U + page + id); g.wait_for_function('window.Veil&&Veil.aim&&Veil.aim()', timeout=60000); g.wait_for_function('!Visit.G.on&&!(window.Flight&&Flight.on())', timeout=90000); g.wait_for_timeout(5000); g.evaluate('Veil.shut()'); g.wait_for_timeout(900)
            ghost = g.evaluate("id=>!!Veil.KIT.ghostly(Veil.place(id)||{})&&!Veil.ghost(id)?0:!!Veil.ghost(id)", id); s = g.evaluate(ST, id); at = g.evaluate('Veil.C_.slice()'); ok(n + 'there is something to touch', bool(s['hit']), s)
            for turn in (1, 2):
                h = s['hit'] and s['hit'][0]
                if not h: break
                g.evaluate('([a,b,c,d])=>Veil.tap((a+c)/2,(b+d)/2)', h); g.wait_for_timeout(1200); s = g.evaluate(ST, id); c = g.evaluate('Veil.C_.slice()'); ok(n + f'touch {turn} leaves them where they are, still at it' + ('' if ghost else ', with its card open'), s['aim'] == id and not s['going'] and abs(c[0] - at[0]) + abs(c[1] - at[1]) < 4 and (ghost or bool(s['card'])), s); g.evaluate('Veil.shut()'); g.wait_for_timeout(700); s = g.evaluate(ST, id)
            g.evaluate('Veil.leave()'); g.wait_for_timeout(1500); s = g.evaluate(ST, id); ok(n + 'after Stop it is still there, and can be touched', bool(s['hit']), s)
            if s['hit'] and not ghost:
                h = s['hit'][-1 if id == 'bredenstone' else 0]; g.evaluate('([a,b,c,d])=>Veil.tap((a+c)/2,(b+d)/2)', h); g.wait_for_timeout(900); s = g.evaluate(ST, id); ok(n + 'and that opens its card', bool(s['card']) and not s['going'], s)   # a touch on the portal's swirl goes to the portal, so at the Bredenstone it's the name under it
        except Exception as e: ok(n + 'got there', False, str(e)[:160])
        x.close()
print('\n' + ('all well' if not bad else f'{bad} wrong')); sys.exit(1 if bad else 0)
