"""Wander to places of every kind, close the card, press Stop, and see that each is still there to be tapped. Both ends. python3 tools/test/stays.py"""
import sys, os, json, glob, threading, http.server, urllib.request
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); T='/tmp/veil-tiles'; os.makedirs(T,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/'
def tiles(r):
    f=T+'/'+'_'.join(r.request.url.split('/')[-3:])
    try:
        if not os.path.exists(f):
            with urllib.request.urlopen(urllib.request.Request(r.request.url,headers={'User-Agent':'Mozilla/5.0'}),timeout=60) as x: open(f,'wb').write(x.read())
        r.fulfill(path=f,headers={'access-control-allow-origin':'*','content-type':'application/json' if f.endswith('planet') else 'application/x-protobuf' if 'openfreemap' in r.request.url else 'image/png'})
    except Exception: r.abort()
SEEN="""(id)=>{const h=Veil.hit().filter(q=>q[4]&&q[4].gid===id),l=Veil.lights().find(p=>p.gid===id);return [h.length,l?Math.round(l.d):null,!!document.querySelector('#card:not([hidden])')]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    x=b.new_context(viewport=dict(width=390,height=844),device_scale_factor=1,is_mobile=True,has_touch=True,service_workers='block',timezone_id='Europe/London'); x.route('**/elevation-tiles-prod/**',tiles); x.route('https://tiles.openfreemap.org/planet**',tiles); g=x.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200]))
    pl=json.load(open('data/veil.json')); P=pl['g']['places'] if 'g' in pl else pl['places']; W=pl.get('w',{}); bad=0
    pick={}
    for q in P: pick.setdefault(q['k'],[]).append(q['id'])
    import random; random.seed(4); L=[]
    for k,v in pick.items(): L+= [(k,i) for i in random.sample(v,min(4,len(v)))]
    for i in ('longmeg','long-meg'): 
        if any(q['id']==i for q in P): L.insert(0,('reported',i))
    print({k:len(v) for k,v in pick.items()},[q['id'] for q in P if 'Meg' in q['n']])
    L=[('UK '+k,U+'veil.html?wander='+i,i) for k,i in L]
    g.goto(U+'visit-chigasaki.html'); g.wait_for_function('window.Veil&&Veil.S.me',timeout=60000); J=g.evaluate("Veil.places().map(p=>[p.k,p.id])"); D={}
    for k,i in J: D.setdefault(k,[]).append(i)
    for k,v in D.items(): L+=[('Chigasaki '+k,U+'visit-chigasaki.html?go='+i,i) for i in v[:3]]
    for n,u,i in L:
        try:
            g.goto(u); g.wait_for_function('window.Veil&&Veil.S.me&&window.Visit&&Visit.K&&Veil.aim()',timeout=40000); g.wait_for_function('!Visit.G.on',timeout=60000); g.wait_for_timeout(1500); d=g.evaluate('Math.round(Veil.aim().d)')
            g.evaluate("Veil.shut()"); g.wait_for_timeout(300); g.evaluate("(document.querySelector('#aim button')||{click(){Veil.leave()}}).click()"); g.evaluate('Veil.aim()&&Veil.leave()'); g.wait_for_timeout(2200); s=g.evaluate(SEEN,i); okk=s[0]>0
            if okk: g.evaluate("(id)=>{const q=Veil.hit().filter(h=>h[4]&&h[4].gid===id).pop();Veil.tap((q[0]+q[2])/2,(q[1]+q[3])/2)}",i); g.wait_for_timeout(700); s=g.evaluate(SEEN,i)
            bad+=not okk; print('ok  ' if okk else 'GONE',f'{n:20}{i:28} arrives {d} m off, then',s,flush=True)
        except Exception as e: print('????',n,i,str(e)[:90].replace('\n',' '),flush=True)
    print('vanished:',bad,'of',len(L),E[:3]); b.close()
