"""measure named lanes in Wales and Scotland on the governments' own 1 m and 50 cm surveys"""
import json,glob,os,math,threading,re,sys
import numpy as np,rasterio,pyproj
from rasterio.windows import from_bounds
from scipy.ndimage import map_coordinates
from shapely.geometry import LineString
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif',VSI_CACHE='TRUE',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='2',GDAL_HTTP_TIMEOUT='60',CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt',GDAL_HTTP_CAINFO='/root/.ccr/ca-bundle.crt')
T=pyproj.Transformer.from_crs(4326,27700,always_xy=True);I=pyproj.Transformer.from_crs(27700,4326,always_xy=True)
W='https://dmwproductionblob.blob.core.windows.net/cogs/lidar/wales_dtm_32bit_cog.tif';S='https://srsp-open-data.s3.eu-west-2.amazonaws.com/'
KEY={}
for k,_ in json.load(open('../scotkeys.json')):
    m=re.match(r'([A-Z]{2})(\d+)([NS][EW])?_',k.split('/')[-1])
    if m:KEY.setdefault(m.group(1)+m.group(2)+(m.group(3) or ''),k)
L='ABCDEFGHJKLMNOPQRSTUVWXYZ'
def sq(e,n):
    a,b=int(e//100000),int(n//100000);c=(19-b)-(19-b)%5+(a+10)//5;d=(19-b)*5%25+a%5;return L[c]+L[d]
def files(e,n):
    s=sq(e,n);x,y=int(e%100000),int(n%100000);o=[f"{s}{x//1000:02d}{y//1000:02d}",f"{s}{x//10000}{y//10000}"+('N' if y%10000>=5000 else 'S')+('E' if x%10000>=5000 else 'W'),f"{s}{x//10000}{y//10000}"]
    return [KEY[k] for k in o if k in KEY]
loc=threading.local()
def op(u):
    if not hasattr(loc,'d'):loc.d={}
    if u not in loc.d:
        if len(loc.d)>12:loc.d.pop(next(k for k in loc.d if k!=W)).close()
        loc.d[u]=rasterio.open('/vsicurl/'+u)
    return loc.d[u]
def grid(x0,y0,x1,y1,u):
    d=op(u);a=d.read(1,window=from_bounds(x0,y0,x1,y1,d.transform),boundless=True,fill_value=-9999,out_shape=(int(y1-y0),int(x1-x0))).astype('f4');a[(a<-50)|(a>1400)]=np.nan;return a
CA=dict(GDAL_CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt',CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt')
def one(w):
    with rasterio.Env(**CA):return one_(w)
def one_(w):
    try:
        t=w['tags'];g=[(p['lon'],p['lat']) for p in w['geometry'] if p]
        if t.get('tunnel','no')!='no' or t.get('bridge','no')!='no':return[]
        X=[T.transform(*p) for p in g];l=LineString(X)
        if l.length<40 or l.length>6000:return[]
        s=np.arange(0,l.length,5.);P=np.array([l.interpolate(a).coords[0] for a in s]);D=np.full(len(P),np.nan);wales=g[0][0]>-5.6 and g[0][1]<53.5
        for i in range(0,len(P),60):
            q=P[max(0,i-1):i+61];x0,y0=np.floor(q.min(0)-30);x1,y1=np.ceil(q.max(0)+30);H=None
            for u in([W] if wales else [S+k for k in dict.fromkeys(sum([files(*c) for c in q[::12]],[]))]):
                try:h=grid(x0,y0,x1,y1,u)
                except Exception:continue
                H=h if H is None else np.where(np.isnan(H),h,H)
            if H is None:continue
            dx,dy=np.gradient(q[:,0]),np.gradient(q[:,1]);m=np.hypot(dx,dy)+1e-9;nx,ny=-dy/m,dx/m;r=np.arange(-20,20.1,1)
            px=q[:,0:1]+nx[:,None]*r-x0;py=y1-(q[:,1:2]+ny[:,None]*r)
            Z=map_coordinates(np.where(np.isnan(H),-9e3,H),[py-.5,px-.5],order=1,mode='nearest');Z[Z<-100]=np.nan
            c=np.abs(r)<=5
            for k in range(len(q)):
                z=Z[k]
                if np.isnan(z).mean()>.2:continue
                j=np.nanargmin(np.where(c,z,np.nan));b=z[j];v=0
                for a in(4,6,8,10,12):
                    lo,hi=int(j-a),int(j+a)
                    if lo>=0 and hi<len(z) and not np.isnan(z[lo]+z[hi]):v=max(v,min(z[lo],z[hi])-b)
                kk=max(0,i-1)+k
                if kk<len(D):D[kk]=v
        ok=~np.isnan(D);out=[]
        if ok.sum()<5:return[('none',1)]
        f=np.convolve(np.nan_to_num(D),np.ones(5)/5,'same')>=1.;a=0
        while a<len(f):
            if not f[a]:a+=1;continue
            b=a
            while b<len(f) and f[b:b+6].any():b+=1
            if (b-a)*5>=45:
                lo,la=I.transform(P[a:b,0],P[a:b,1]);dd=np.nan_to_num(D[a:b]);out.append(dict(way=w['id'],name=t['name'],hw=t['highway'],tags={k:v for k,v in t.items() if k in('surface','foot','access','designation','old_name','alt_name','name:cy','name:en')},long=(b-a)*5,deep=round(float(dd.mean()),1),max=round(float(np.percentile(dd,90)),1),ll=[[round(float(u),5),round(float(v),5)] for u,v in zip(lo,la)]))
            a=b+1
        return out or[('ok',1)]
    except Exception as e:return[('err',str(e)[:80])]
if __name__=='__main__':
    A={}
    for f in glob.glob('b*.json'):
        for w in json.load(open(f)):A[w['id']]=w
    A=list(A.values());print(len(A),flush=True);R=[];c={'none':0,'ok':0,'err':0};er=set()
    with ThreadPoolExecutor(24) as ex:
        for n,o in enumerate(ex.map(one,A)):
            for x in o:
                if isinstance(x,tuple):c[x[0]]+=1;x[0]=='err' and er.add(x[1])
                else:R.append(x)
            if n%400==0:print(n,len(R),c,flush=True);json.dump(R,open('meas_scot.json','w'))
    json.dump(R,open('meas_scot.json','w'));print('done',len(R),c,list(er)[:5],flush=True)
