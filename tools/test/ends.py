"""Who's where: the portal, the fare, and what each end allows (js/nav.js), in Chrome as a phone. python3 tools/test/ends.py. Needs the site served: python3 -m http.server 8123"""
import json, sys, time
from playwright.sync_api import sync_playwright
U='http://localhost:8123/'; bad=0
def ok(t,c,x=''):
    global bad; bad+=not c; print('ok  ' if c else 'FAIL',t,x if not c else '')
J=json.dumps
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    def who(tz='Europe/London',**st):
        c=b.new_context(viewport=dict(width=390,height=844),device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block',timezone_id=tz); g=c.new_page(); g.E=[]; g.on('pageerror',lambda e:g.E.append(str(e))); g.goto(U+'404.html'); g.evaluate('s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])}',st); return g
    now=lambda h=0:str(int((time.time()-h*3600)*1000)); D=lambda d,**k:J({d:[5,1],**{x:[1,1] for x in k}})
    bar=lambda g:g.evaluate("[...document.querySelectorAll('.sn-links>a:not(.sn-wide)')].map(a=>a.getAttribute('href'))")
    vis=lambda g,s:g.evaluate("s=>[...document.querySelectorAll(s)].some(e=>e.getClientRects().length)",s)
    def go(g,u,w=3500): g.goto(U+u); g.wait_for_timeout(w)
    # somebody here, at home
    g=who(); go(g,'index.html',7000); ok('all five in the bar here',len(bar(g))==5,bar(g)); ok('the lantern is here',vis(g,'#b-here')); ok('the portal turns on the map',vis(g,'.portal-go')); g.screenshot(path='/tmp/uk.png')
    go(g,'map-japan.html',7000); ok("looking at Japan doesn't move them",len(bar(g))==5 and bar(g)[0]=='index.html'); ok('no lantern on the other map',not vis(g,'#b-here')); ok('the portal is on that map too, and goes to Dover',g.evaluate("document.querySelector('.portal-go').getAttribute('href')")=='crossing.html?from=chigasaki')
    # somebody from here, across
    K={'hi-favs':D('doorchigasaki',nandoki=1,oxney=1,scannandoki=1),'hi-crossed':'1','hi-at':'japan','hi-on':now()}
    g=who(**K); go(g,'map-japan.html',8000); ok('three in the bar there',bar(g)==['map-japan.html','visit-chigasaki.html','plan.html'],bar(g)); ok('no lantern across',not vis(g,'#b-here')); ok('the portal turns there',vis(g,'.portal-go')); ok('and goes to Dover',g.evaluate("document.querySelector('.portal-go').getAttribute('href')")=='crossing.html?from=chigasaki'); g.screenshot(path='/tmp/jp.png')
    go(g,'map-japan.html#p-nandoki',7000); ok('a road trip in the tray, and no directions',vis(g,'[data-a="trip"]') and not vis(g,'a[href*="maps/dir"]')); ok('no errors on the map',not g.E,g.E)
    go(g,'index.html#p-oxney',7000); ok('the map here brings them home, with all five in the bar',g.evaluate('Island.at')=='isles' and len(bar(g))==5,bar(g)); ok('and Where am I',vis(g,'#b-here')); ok('the portal is on the map here, and goes to Chigasaki',g.evaluate("document.querySelector('.portal-go').getAttribute('href')")=='crossing.html?from=dover')
    g=who(**K); go(g,'story-oxney.html'); ok('the tale has no way out to the map',not vis(g,'a.go[href*="index.html#p-"]'))
    go(g,'places/oxney-bottom/'); ok("nor has a place's page",not vis(g,'.pp-go a[href*="index.html#p-"]'))
    go(g,'scariest.html'); h=g.evaluate("(document.querySelector('main a[data-p]')||{}).href"); g.evaluate("document.querySelector('main a[data-p]').click()"); g.wait_for_timeout(2000); ok('a place here opens its own page','/places/' in g.url,(h,g.url))
    go(g,'account.html',5000); t=g.evaluate("document.querySelector('#fyin').innerText"); ok('the account page offers the way back','Portal to Dover' in t and 'instead' not in t); ok("the ghost from a chair is listed",'1 of 19' in t and 'What-Time' in t,t[-700:]); g.evaluate("document.querySelector('#fhg').scrollIntoView()"); g.wait_for_timeout(600); g.screenshot(path='/tmp/acc2.png')
    g.evaluate("[...document.querySelectorAll('.fh-favs a')].find(a=>/Oxney/.test(a.textContent)).click()"); g.wait_for_timeout(2500); ok('a favourite from here opens its page','/places/oxney' in g.url,g.url)
    go(g,'plan.html'); ok('no Near me on Trips',not vis(g,'[data-s="near"]')); ok('no errors',not g.E,g.E)
    # somebody here whose account says they start from Chigasaki, as James's phone had on 2 January 2027
    g=who(**{**K,'hi-favs':D('doordover')}); go(g,'index.html',7000); ok('a saved start at Chigasaki leaves the map here alone',len(bar(g))==5 and bar(g)[2]=='veil.html' and vis(g,'#b-here'),bar(g)); go(g,'account.html',5000); ok('and nothing offers to start from the other side',not vis(g,'[data-door]'))
    g=who(**K); go(g,'map-japan.html#p-nandoki',7000); ok('Wander here on a card in Japan',vis(g,'a.wander[href="visit-chigasaki.html?go=nandoki"]')); g=who(); go(g,'map-japan.html#p-nandoki',7000); ok('but not for somebody who has not crossed',not vis(g,'a.wander'))
    # next day
    g=who(**{**K,'hi-on':now(9)}); go(g,'about.html',1500); ok('the next day they are back at their own end',g.evaluate('Island.at')=='isles' and len(bar(g))==5)
    # somebody from Chigasaki
    g=who('Asia/Tokyo'); go(g,'map-japan.html',7000); ok('at home in Japan: the lantern works',vis(g,'#b-here')); ok('and directions',g.evaluate("Island.far")==False)
    g=who('Asia/Tokyo',**{'hi-favs':D('doordover'),'hi-crossed':'1','hi-at':'isles','hi-on':now()}); go(g,'index.html',6000); ok('from Japan, here: all five',len(bar(g))==5 and bar(g)[2]=='visit-dover.html',bar(g)); ok('and no lantern',not vis(g,'#b-here'))
    # the fare
    for c in list(b.contexts): c.close()   # all of those maps are still drawing, and the crossing can't load beside them
    def light(g,f): g.goto(U+'crossing.html?from='+f); g.wait_for_timeout(5500); g.evaluate("document.querySelector('#door').click()"); g.wait_for_timeout(600); return vis(g,'#fare')
    ok('the first crossing is free',not light(who(),'dover')); g=who(**K); ok('the way back is free',not light(g,'chigasaki')); g=who(**{**K,'hi-at':'isles'}); ok('the second time he wants his fare',light(g,'dover')); g.screenshot(path='/tmp/fare.png'); g.click('#pay'); g.wait_for_timeout(3000); ok('and it goes to joining',vis(g,'#fe') and 'once for nothing' in g.evaluate('document.body.innerText'),g.evaluate('document.body.innerText')[:300]); ok('and remembers to come back',g.evaluate("sessionStorage.getItem('hi-back')")==U+'crossing.html?from=dover')
    ok('with an account it just goes',not light(who(**{**K,'hi-auth':'{}'}),'dover')); ok('from Chigasaki too',light(who('Asia/Tokyo',**{'hi-favs':D('doordover'),'hi-crossed':'1'}),'chigasaki'))
    # a real crossing, then a scan. The other pages are shut first: they're all drawing, and it can't keep up
    for c in list(b.contexts): c.close()
    g=who(); g.goto(U+'crossing.html'); g.wait_for_timeout(5000); g.evaluate("document.querySelector('#door').click()"); g.wait_for_function("localStorage.getItem('hi-crossed')",timeout=150000); ok('crossing moves them',g.evaluate("localStorage.getItem('hi-at')")=='japan')
    for u,isle,want in (('visit-chigasaki.html','japan',True),('visit-dover.html','isles',False)):
        g=who(**{'hi-favs':D('doorchigasaki'),'hi-crossed':'1'}); g.goto(U+u); g.wait_for_function('window.Veil',timeout=30000); ok(f'scans {"count" if want else "do not count"} at {u}',g.evaluate("(Island.own!==VISIT.isle)")==want)
    b.close()
print('bad',bad); sys.exit(bool(bad))
