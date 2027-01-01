"""What every sound button says before the page is touched, after, and when it's turned off (SoundSign in js/nav.js). python3 tools/test/sound_signs.py. Needs the site served: python3 -m http.server 8123"""
import sys
from playwright.sync_api import sync_playwright
# Chrome lets a page under test play by itself. An iPhone doesn't, so nothing sounds here either until there has been a touch
IPHONE='''try{sessionStorage.setItem('hi-cover','1')}catch(e){} let touched=false; for(const n of ['touchend','click'])addEventListener(n,()=>{touched=true},true);
const A=window.AudioContext; window.AudioContext=window.webkitAudioContext=class extends A{constructor(...a){super(...a);if(!touched)super.suspend()}resume(){return touched?super.resume():new Promise(()=>{})}};'''
U='http://localhost:8123/'; bad=0
def ok(t,c,x=''):
    global bad; bad+=not c; print('ok  ' if c else 'FAIL',t,'' if c else x)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=user-gesture-required'])
    for n,u,s,w in (('map','index.html','#b-sound',6000),('map of Japan','map-japan.html','#b-sound',6000),('tales','stories.html','#snd',2500),('a tale','story-oxney.html','#snd',2500),('Chigasaki','visit-chigasaki.html','#snd',7000),('the crossing','crossing.html?from=dover','#snd',5000),('account','account.html','#site-snd',3000)):
        c=b.new_context(viewport=dict(width=390,height=844),device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block'); c.add_init_script(IPHONE); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e))); g.goto(U+u); g.wait_for_timeout(w)
        st=lambda: g.evaluate("s=>{const b=document.querySelector(s),t={'Tap for sound':'wait','Sound on':'play','Sound off':'off'};return b.dataset.now||t[b.textContent.trim()]}",s)
        if n=='a tale': g.evaluate("scrollTo(0,innerHeight*.9)"); g.wait_for_timeout(900)
        ok(n+': waiting',st()=='wait',st()); g.screenshot(path='/tmp/snd_%s.png'%n.replace(' ','_')); q=g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",s)
        g.touchscreen.tap(*q); g.wait_for_timeout(1800); ok(n+': a touch on it starts the sound',st()=='play',st()); g.touchscreen.tap(*q); g.wait_for_timeout(900); ok(n+': another turns it off',st()=='off',st()); g.touchscreen.tap(*q); g.wait_for_timeout(1800); ok(n+': and on again',st()=='play',st()); ok(n+': no errors',not E,E[:2]); c.close()
    b.close()
print('bad',bad); sys.exit(bool(bad))
