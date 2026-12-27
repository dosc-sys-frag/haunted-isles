from playwright.sync_api import sync_playwright as P
import os,sys
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    U='http://localhost:8792/'
    for o,w,h,q in [('mA',390,612,'all=1&p=50,60,190,60'),('mB',358,270,'t=coast&p=34'),('mC',780,846,'all=1&p=90'),('mD',440,330,'t=coast&p=40')]:
        if os.path.exists(o+'.png') and len(sys.argv)<2: continue
        g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2); g.on('pageerror',lambda e:print(e)); g.goto(U+'map.html?'+q); g.wait_for_function('window.done',timeout=25000); g.screenshot(path=o+'.png'); g.close()
    for f,w,h,full,o,s in [('a',390,844,1,'Q1',2),('f',390,844,1,'Q2',2),('g',390,844,0,'Q3',2),('h',390,844,1,'Q4',2),('i',1280,900,0,'E1',1.5),('j',1280,900,0,'E2',1.5),('a',1280,900,0,'E0',1.5)]:
        g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=s); g.goto(U+f+'.html'); g.wait_for_timeout(1300)
        if full: g.set_viewport_size({'width':w,'height':int(g.evaluate('document.querySelector("main").getBoundingClientRect().height'))+75}); g.wait_for_timeout(800)
        print(f,g.evaluate('document.documentElement.scrollWidth')); g.screenshot(path=o+'.png'); g.close()
    b.close()
from PIL import Image
A=[Image.open(f'Q{i}.png').convert('RGB') for i in (1,2,3,4)];S=Image.new('RGB',(3200,2900),'white')
for i,a in enumerate(A): S.paste(a,(i*805,0))
S.resize((1600,1450)).save('qj.png')
S=Image.new('RGB',(1920,2730),'white')
for i,n in enumerate(['E1','E2']): S.paste(Image.open(n+'.png').convert('RGB'),(0,i*1380))
S.resize((1280,1820)).save('ej.png')
