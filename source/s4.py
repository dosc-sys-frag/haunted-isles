from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']); U='http://localhost:8792/'
    for o,w,h,q in [('mE',390,786,'c=1.36,51.17&z=9.0'),('mF',860,846,'c=1.28,51.2&z=9.6')]:
        for t in range(4):
            if os.path.exists(o+'.png'): break
            g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2); g.on('pageerror',lambda e:print(e)); g.goto(U+'pick.html?'+q)
            try: g.wait_for_function('window.done',timeout=20000); g.screenshot(path=o+'.png')
            except Exception as e: print('again')
            g.close()
    for f,w,h,full,o,s in [('k',390,844,0,'Q7',2),('n',390,844,1,'Q8',2),('l',1280,900,0,'E5',1.5),('o',1280,1100,0,'E6',1.5)]:
        g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=s); g.goto(U+f+'.html'); g.wait_for_timeout(1300)
        if full: g.set_viewport_size({'width':w,'height':int(g.evaluate('document.querySelector("main").getBoundingClientRect().height'))+75}); g.wait_for_timeout(800)
        print(f,g.evaluate('document.documentElement.scrollWidth')); g.screenshot(path=o+'.png'); g.close()
    b.close()
from PIL import Image
S=Image.new('RGB',(3500,2300),'white');x=0
for n in ('Q7','Q8'): S.paste(Image.open(n+'.png').convert('RGB').crop((0,0,780,2300)),(x,0));x+=790
S.paste(Image.open('E5.png').convert('RGB'),(1580,0));S.paste(Image.open('E6.png').convert('RGB').resize((1440,1238)),(1580,1370));S.resize((1750,1150)).save('z.png')
