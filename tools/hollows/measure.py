"""Measure every fetched lane with a telling name. One record per lane: joined up by name, within 400 m"""
import sys,json,glob,math,re,os
sys.argv=['x','m','0','0','0','0'];exec(open('../scan.py').read().split('def main')[0])
W={}
for f in glob.glob('b*.json'):
    for w in json.load(open(f)):
        g=[(p['lon'],p['lat']) for p in w.get('geometry',[]) if p]
        if len(g)>1 and w['tags'].get('tunnel','no')=='no' and w['tags'].get('bridge','no')=='no':W[w['id']]=(w['tags'],g)
print(len(W),'ways')
R=[]
# fetch the heights first, in parallel
need=set()
for t,g in W.values():
    for (a,b),(c,d) in zip(g,g[1:]):
        n=max(1,int(math.hypot((c-a)*70000,(d-b)*111000)//150))
        for k in range(n+1):
            x,y=px(a+(c-a)*k/n,b+(d-b)*k/n)
            for ox in(-40,40):
                for oy in(-40,40):need.add((int((x+ox)//256),int((y+oy)//256)))
need=[t for t in need if not os.path.exists(f'dem/{t[0]}_{t[1]}.png')];print(len(need),'height tiles to fetch',flush=True)
with ThreadPoolExecutor(32) as ex:list(ex.map(lambda t:fetch(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/{t[0]}/{t[1]}.png',f'dem/{t[0]}_{t[1]}.png'),need))
print('heights in',flush=True)
for i,(t,g) in W.items():
    X=np.array([px(*p) for p in g]);m=156543.03392/2**15*math.cos(math.radians(g[0][1]));l=LineString(X)
    if l.length*m<30:continue
    s=np.arange(0,l.length,6/m);p=np.array([l.interpolate(a).coords[0] for a in s])
    if len(p)<5:continue
    try:d,H,r=measure(p[:,0],p[:,1],m)
    except Exception:continue
    if np.isnan(H).all():continue
    k=np.convolve(d,np.ones(5)/5,'same')>=1.0;a=0
    while a<len(k):
        if not k[a]:a+=1;continue
        b=a
        while b<len(k) and k[b:b+6].any():b+=1
        if (b-a)*6>=40:
            lo,la=ll(p[a:b,0],p[a:b,1]);R.append(dict(way=i,name=t['name'],hw=t['highway'],tags={k_:v for k_,v in t.items() if k_ in('surface','foot','access','designation','old_name','alt_name','layer','cutting')},long=int((b-a)*6),deep=round(float(np.mean(d[a:b])),1),max=round(float(np.percentile(d[a:b],90)),1),ll=[[round(float(u),5),round(float(v),5)] for u,v in zip(lo,la)]))
        a=b+1
json.dump(R,open('meas.json','w'));print(len(R),'sunk stretches',flush=True)
