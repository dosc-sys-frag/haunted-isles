import http.server,threading,sys
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
P=int(sys.argv[1]); S=http.server.ThreadingHTTPServer(('127.0.0.1',P),H); threading.Thread(target=S.serve_forever,daemon=True).start(); B=f'http://127.0.0.1:{P}/'
STUB=open('/tmp/stub_account.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':800},device_scale_factor=2,service_workers='block'); c.route('**/js/account.js*',lambda r:r.fulfill(status=200,content_type='application/javascript',body=STUB))
    g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e))); g.on('dialog',lambda d:d.accept())
    T=lambda n=170: ' '.join(g.evaluate("document.querySelector('#fyin').innerText").split())[:n]
    favs=lambda: g.evaluate("[...document.querySelectorAll('.fh-favs b')].map(x=>x.textContent)")
    foot=lambda: ' '.join(g.evaluate("(document.querySelector('.fh-end')||{innerText:''}).innerText").split())
    menu=lambda: g.evaluate("[...document.querySelectorAll('#sn-menu a')].map(a=>a.textContent.trim()).join(' | ')")
    print('A. keep one, then sign in from the page')
    g.goto(B+'index.html#p-steddyhole'); g.wait_for_timeout(4500); g.click('[data-a="fav"]'); g.click('.toast a'); g.wait_for_timeout(3000); print('  page:',favs(),'|',foot())
    g.click('#fi2'); g.wait_for_timeout(400); print('  form:',T(60)); g.fill('#fe','james@example.com'); g.click('.fy-in .btn'); g.wait_for_timeout(700); print('  code screen:',T(70))
    g.fill('#fc','000000'); g.click('.fy-in .btn'); g.wait_for_timeout(700); print('  wrong code:',g.evaluate("document.querySelector('#fym').textContent"))
    g.fill('#fc','123456'); g.wait_for_timeout(200); 
    try: g.click('.fy-in form .btn',timeout=1500)
    except Exception: pass
    g.wait_for_timeout(3500); print('  signed in:',T(60),'| favs',favs(),'|',foot()); g.screenshot(path='/tmp/s_in.png',full_page=True)
    print('B. signed in: heart on the map, then take one off on the page')
    g.goto(B+'index.html#p-templarchurch'); g.wait_for_timeout(4500); g.click('[data-a="fav"]'); g.wait_for_timeout(300); print('  toast:',g.evaluate("document.querySelector('.toast').innerText")); g.click('.toast a'); g.wait_for_timeout(3000); print('  favs',favs())
    g.click('[data-off="oxney"]'); g.wait_for_timeout(2500); print('  after x:',favs(),'|',g.evaluate("(document.querySelector('.fh-undo')||{}).innerText"),'| still signed in:',foot()[:28])
    print('C. signed in, opening the sign-in link'); g.goto(B+'places.html'); g.wait_for_timeout(1200); g.goto(B+'account.html#in'); g.wait_for_timeout(3000); print('  shows:',T(40))
    print('D. menu and diary'); g.goto(B+'diary.html'); g.wait_for_timeout(2500); g.click('.sn-more'); g.wait_for_timeout(300); print('  menu:',menu(),'| diary says:',' '.join(g.evaluate("(document.querySelector('.dy-where')||{innerText:''}).innerText").split())[:110])
    print('E. sign out'); g.goto(B+'account.html'); g.wait_for_timeout(3000); g.click('#fo'); g.wait_for_timeout(3000); print('  after:',T(150),'| favs',favs(),'|',foot()); g.screenshot(path='/tmp/s_out.png')
    print('F. sign in again from Places favourites, and come back'); g.goto(B+'places.html#fav'); g.wait_for_timeout(2500); print('  link shown:',g.evaluate("!document.querySelector('#favin').hidden"), g.evaluate("document.querySelector('#favin a').getAttribute('href')")); g.click('#favin a'); g.wait_for_timeout(2500); print('  lands on:',T(40)); g.fill('#fe','james@example.com'); g.click('.fy-in .btn'); g.wait_for_timeout(600); g.fill('#fc','123456'); g.wait_for_timeout(200)
    try: g.click('.fy-in form .btn',timeout=1500)
    except Exception: pass
    g.wait_for_timeout(3500); print('  back at:',g.url.replace(B,''))
    print('G. delete the account'); g.goto(B+'account.html'); g.wait_for_timeout(3000); g.click('#fd'); g.wait_for_timeout(3500); print('  after:',T(120),'| favs',favs(),'|',foot())
    print('errors',E)
