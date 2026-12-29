"""Measure every lane, track and path: how far it sits below the ground on BOTH sides. scan.py NAME W S E N"""
import sys,os,math,json,io,threading
import numpy as np,requests,mapbox_vector_tile as mvt
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from shapely.geometry import LineString,MultiLineString,Point
from shapely.ops import linemerge
name,W,S,E,N=sys.argv[1],*map(float,sys.argv[2:6])
os.makedirs('dem',exist_ok=True);os.makedirs('vt',exist_ok=True)
loc=threading.local()
def fetch(u,f):
    if os.path.exists(f):return open(f,'rb').read()
    if not hasattr(loc,'s'):loc.s=requests.Session()
    for i in range(5):
        try:
            r=loc.s.get(u,timeout=40)
            if r.status_code==200:open(f+'.p','wb').write(r.content);os.replace(f+'.p',f);return r.content
            if r.status_code in(404,204,403):return b''
        except Exception:pass
        import time;time.sleep(1+i)
    return b''
Z=15;n15=2**15;P=256
def px(lon,lat): # global pixel coords z15
    x=(lon+180)/360*n15*P;s=np.sin(np.radians(lat));y=(0.5-np.log((1+s)/(1-s))/(4*math.pi))*n15*P;return x,y
def ll(x,y):
    return x/(n15*P)*360-180,np.degrees(np.arctan(np.sinh(math.pi*(1-2*y/(n15*P)))))
TPL=json.loads(fetch('https://tiles.openfreemap.org/planet','planet.json'))['tiles'][0]
class DEM:
    def __init__(s):s.c={}
    def tile(s,tx,ty):
        k=(tx,ty)
        if k not in s.c:
            b=fetch(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/{tx}/{ty}.png',f'dem/{tx}_{ty}.png')
            a=np.zeros((P,P),np.float32)*np.nan
            if b:
                q=np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(np.float32);a=q[...,0]*256+q[...,1]+q[...,2]/256-32768
            if len(s.c)>400:s.c.pop(next(iter(s.c)))
            s.c[k]=a
        return s.c[k]
    def at(s,x,y):
        x=np.asarray(x)-.5;y=np.asarray(y)-.5;i=np.floor(x).astype(int);j=np.floor(y).astype(int);u=x-i;v=y-j
        def g(i,j):
            o=np.empty(i.shape,np.float32);T=np.stack([i//P,j//P],-1).reshape(-1,2)
            for t in np.unique(T,axis=0):
                m=(i//P==t[0])&(j//P==t[1]);o[m]=s.tile(*t)[j[m]%P,i[m]%P]
            return o
        return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
D=DEM()
def measure(x,y,m):
    """x,y: points every ~6 m along; m metres/pixel. returns depth per point (lower of two shoulders above the bed)"""
    dx=np.gradient(x);dy=np.gradient(y);h=np.hypot(dx,dy)+1e-9;nx,ny=-dy/h,dx/h
    off=np.arange(-24,24.1,2)/m
    H=D.at(x[:,None]+nx[:,None]*off,y[:,None]+ny[:,None]*off);r=np.arange(-24,24.1,2)
    c=np.abs(r)<=6;b=H[:,c].min(1)  # the bed: the map's line can be a few metres out
    bi=r[c][H[:,c].argmin(1)]
    d=np.zeros(len(x))
    for w in(8,10,12,14):
        L=np.array([np.interp(bi[k]-w,r,H[k]) for k in range(len(x))])-b;R=np.array([np.interp(bi[k]+w,r,H[k]) for k in range(len(x))])-b
        q=np.minimum(L,R);d=np.maximum(d,np.nan_to_num(q))
    # broad valleys: compare with 24 m out; a hollow way's sides stop rising
    return d,H,r
def main():
    x0,y0=px(W,N);x1,y1=px(E,S)
    k=P*2;tiles=[(i,j) for i in range(int(x0//k),int(x1//k)+1) for j in range(int(y0//k),int(y1//k)+1)]
    print(len(tiles),'tiles',flush=True)
    def vt(t):return t,fetch(TPL.format(z=14,x=t[0],y=t[1]),f'vt/{t[0]}_{t[1]}.pbf')
    with ThreadPoolExecutor(16) as ex:V=list(ex.map(vt,tiles))
    with ThreadPoolExecutor(24) as ex:list(ex.map(lambda t:fetch(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/{t[0]}/{t[1]}.png',f'dem/{t[0]}_{t[1]}.png'),[(2*i+a,2*j+b) for i,j in tiles for a in(0,1) for b in(0,1)]))
    out=[]
    for (tx,ty),b in V:
        if not b:continue
        try:t=mvt.decode(b,default_options={'y_coord_down':True})
        except Exception:continue
        ext=4096;sc=512/ext;NM=[]
        def geoms(f):
            g=f['geometry'];return [g['coordinates']] if g['type']=='LineString' else g['coordinates'] if g['type']=='MultiLineString' else []
        for f in t.get('transportation_name',{}).get('features',[]):
            q=f['properties']
            for c in geoms(f):
                if len(c)>1 and(q.get('name')):NM.append((LineString(c),q['name']))
        wat=[LineString(c) for f in t.get('waterway',{}).get('features',[]) for c in geoms(f) if len(c)>1]
        for f in t.get('transportation',{}).get('features',[]):
            q=f['properties'];c_=q.get('class')
            if c_ not in('path','track','minor','service','tertiary') or q.get('brunnel') in('tunnel','bridge') or q.get('subclass') in('steps','platform'):continue
            for c in geoms(f):
                if len(c)<2:continue
                l=LineString(c);L=l.length*sc
                lat=ll(0,(ty+.5)*512)[1];m=156543.03392/2**15*math.cos(math.radians(lat))
                if L*m<40:continue
                s=np.arange(0,l.length,6/m/sc);p=np.array([l.interpolate(a).coords[0] for a in s]);x=tx*512+p[:,0]*sc;y=ty*512+p[:,1]*sc
                ok=(p[:,0]>=0)&(p[:,0]<=ext)&(p[:,1]>=0)&(p[:,1]<=ext)
                if ok.sum()<6:continue
                x,y=x[ok],y[ok];d,H,r=measure(x,y,m)
                if np.isnan(H).all() or (d>=1.0).sum()<5:continue
                # runs that are at least 1 m down, small gaps allowed
                g=np.convolve(d,np.ones(5)/5,'same')>=1.0;i=0
                while i<len(g):
                    if not g[i]:i+=1;continue
                    j=i
                    while j<len(g) and g[j:j+6].any():j+=1
                    if (j-i)*6>=48:
                        X,Y=x[i:j],y[i:j];lo,la=ll(X,Y);mid=LineString([((a/512-tx)*ext,(b_/512-ty)*ext) for a,b_ in zip(X,Y)])
                        nm=[n for z,n in NM if z.distance(mid.interpolate(.5,normalized=True))<6/m/sc]
                        w=any(z.distance(mid.interpolate(.5,normalized=True))<8/m/sc for z in wat)
                        h=H[i:j,len(r)//2]
                        out.append(dict(cls=c_,sub=q.get('subclass',''),name=nm[0] if nm else '',long=int((j-i)*6),deep=round(float(np.mean(d[i:j])),1),max=round(float(np.percentile(d[i:j],90)),1),climb=int(abs(h[-1]-h[0])),water=w,ll=[[round(float(a),5),round(float(b_),5)] for a,b_ in zip(lo[::2],la[::2])]))
                    i=j+1
    # join bits of the same lane that meet
    out.sort(key=lambda o:-o['long']*o['deep']);json.dump(out,open(f'scan_{name}.json','w'));print(len(out),'stretches')
main()
