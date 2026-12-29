"""sharp.py LIST.json OUT.png : the Environment Agency's 1 m hillshade, small pictures one at a time, with the map's ways over it"""
import sys,time,subprocess,json,os,math
src=open('scan.py').read().split('def main')[0].replace("name,W,S,E,N=sys.argv[1],*map(float,sys.argv[2:6])","");exec(src)
import pyproj
from PIL import ImageDraw,ImageFont,ImageOps
T=pyproj.Transformer.from_crs(4326,27700,always_xy=True);I=pyproj.Transformer.from_crs(27700,4326,always_xy=True)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
def pic(i,lo,la,h,S=760):
    e,n=T.transform(lo,la);f=f'hs_{i}_{int(e)}_{int(n)}_{h}.png'
    for k in range(4):
        if os.path.exists(f) and open(f,'rb').read(4)==b'\x89PNG':break
        subprocess.run(['curl','-s','-m','90','-o',f,f'https://environment.data.gov.uk/spatialdata/lidar-composite-digital-terrain-model-dtm-1m/wms?service=WMS&version=1.3.0&request=GetMap&layers=Lidar_Composite_Hillshade_DTM_1m&styles=&crs=EPSG:27700&bbox={e-h},{n-h},{e+h},{n+h}&width={S}&height={S}&format=image/png']);time.sleep(4+k*15)
    im=Image.open(f).convert('L');im=ImageOps.autocontrast(im,1).convert('RGB');d=ImageDraw.Draw(im);q=2*h/S
    seen=set();x,y=px(lo,la);r=h*1.5/2.99
    for tx in range(int((x-r)//512),int((x+r)//512)+1):
        for ty in range(int((y-r)//512),int((y+r)//512)+1):
            b=fetch(TPL.format(z=14,x=tx,y=ty),f'vt/{tx}_{ty}.pbf')
            if not b:continue
            t=mvt.decode(b,default_options={'y_coord_down':True})
            for lay,col in(('transportation','#ff9020'),('transportation_name','#ff5')):
                for ft in t.get(lay,{}).get('features',[]):
                    g=ft['geometry'];cs=[g['coordinates']] if g['type']=='LineString' else g['coordinates'] if g['type']=='MultiLineString' else []
                    for c in cs:
                        P=[]
                        for a,b_ in c:
                            lo_,la_=ll(tx*512+a/8,ty*512+b_/8);E_,N_=T.transform(lo_,la_);P.append(((E_-e+h)/q,(n+h-N_)/q))
                        if lay=='transportation':
                            for A,B in zip(P,P[1:]):  # dotted, so the ground shows
                                L=math.dist(A,B);
                                for s in np.arange(0,L,9):d.point((A[0]+(B[0]-A[0])*s/L,A[1]+(B[1]-A[1])*s/L),fill=col);d.point((A[0]+(B[0]-A[0])*s/L+1,A[1]+(B[1]-A[1])*s/L),fill=col)
                        else:
                            nm=ft['properties'].get('name');p=P[len(P)//2]
                            if nm and 0<p[0]<S and 0<p[1]<S and (nm,int(p[0]/200)) not in seen:seen.add((nm,int(p[0]/200)));d.text(p,nm,fill=col,font=F,stroke_width=2,stroke_fill='black')
    d.text((8,6),f'{i} {2*h} m',fill='#f44',font=F,stroke_width=2,stroke_fill='black')
    for k in range(1,8):
        lo_,la_=I.transform(e-h+2*h*k/8,n+h-2*h*k/8);d.text((S*k/8-24,S-18),f'{lo_:.4f}',fill='#6f6',font=F,stroke_width=2,stroke_fill='black');d.text((2,S*k/8-7),f'{la_:.4f}',fill='#6f6',font=F,stroke_width=2,stroke_fill='black')
    return im
A=json.load(open(sys.argv[1]));O=[pic(*a) for a in A];c=min(3,len(O));W=Image.new('RGB',(c*770,((len(O)+c-1)//c)*770))
for k,i in enumerate(O):W.paste(i,((k%c)*770,(k//c)*770))
W.save(sys.argv[2])
