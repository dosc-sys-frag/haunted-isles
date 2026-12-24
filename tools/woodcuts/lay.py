# a real old print, laid on the same parchment as the drawn ones: lay.py IN OUT SEED
import numpy as np,sys
from PIL import Image,ImageOps
from scipy.ndimage import zoom,map_coordinates as mc,gaussian_filter as G
def noise(r,s,o,H,W):
    a=np.zeros((H,W));k=1
    for i in range(o):
        n=max(2,int(H/s*2**i));g=r.random((n+3,int(n*W/H)+4));z=zoom(g,(H/(n+1),W/(g.shape[1]-2)),order=3)[:H,:W];a+=z*k;k*=.5
    a-=a.min();return a/a.max()
def paper(R,H,W):
    yy,xx=np.mgrid[0:H,0:W].astype(float);n=lambda s,o:noise(R,s,o,H,W);a,b,c=n(700,5),n(240,5),n(14,3);j1=(n(160,4)-.5)*2;j2=(n(42,4)-.5)*2;fib=mc(n(9,2),[yy*.28,xx],order=1,mode='wrap')
    edge=np.clip(np.minimum.reduce([xx,W-xx,yy,H-yy])/230+.55*(b-.5),0,1);p=np.stack([np.full((H,W),v) for v in(203.,178.,133.)],-1);k=(1+.2*(a-.5)+.13*(b-.5)+.05*(c-.5)+.05*(fib-.5))*(.60+.40*edge**.7);p*=k[...,None];p[...,2]*=.8+.2*edge;p[...,1]*=.93+.07*edge
    for _ in range(4):
        x0,y0,r0=R.uniform(0,W),R.uniform(0,H),R.uniform(120,300);q=np.hypot(xx-x0,(yy-y0)*1.15)+46*j1+15*j2;p*=(1-.07*np.exp(-((q-r0)/7)**2)-.05*(q<r0))[...,None]*np.array([1,.985,.95])
    for ax,ay,ex,ey in[(W*.5+R.uniform(-60,60),0,W*.5+R.uniform(-60,60),H),(0,H*.52+R.uniform(-60,60),W,H*.5+R.uniform(-60,60))]:
        q=((ex-ax)*(yy-ay)-(ey-ay)*(xx-ax))/np.hypot(ex-ax,ey-ay)+2.2*j2;p*=(1-.15*np.exp(-(q/2.2)**2)+.08*np.exp(-((q-5)/3)**2))[...,None]
    return p,b,c
def lay(src,out,seed,m=62):
    R=np.random.default_rng(seed);im=ImageOps.autocontrast(Image.open(src).convert('L'),cutoff=(2,12));w,h=im.size;r=w/h
    W,H=(1600,1200) if r>1.02 else (1200,1500) if r<.92 else (1400,1400)
    k=min((W-2*m)/w,(H-2*m)/h);nw,nh=int(w*k),int(h*k)
    if nw<W-2*m-6: W=nw+2*m
    if nh<H-2*m-6: H=nh+2*m
    p,b,c=paper(R,H,W);I=np.zeros((H,W));a=1-np.asarray(im.resize((nw,nh),Image.LANCZOS)).astype(float)/255;x0,y0=(W-nw)//2,(H-nh)//2;I[y0:y0+nh,x0:x0+nw]=np.clip((a-.10)/.74,0,1)
    worn=noise(R,190,4,H,W);I*=1-.34*np.clip((worn-.6)/.3,0,1);al=(I*(.93-.1*c))[...,None];o=p*(1-al)+np.array([38.,27.,19.])*al*(.9+.2*b[...,None])+R.normal(0,2.2,(H,W,1))
    Image.fromarray(np.clip(o,0,255).astype('uint8')).save(out)
if __name__=='__main__':
    J=[('cb1_036','witchdance'),('cb1_037a','witchcat'),('cb1_091a','witchflight'),('cb1_037b','devil'),('cb1_052','faustus'),('cb1_155a','dragon'),('cb1_186','giant'),('cb1_459','death'),('bg10','fairyring'),('bg20','fairystone'),('bg01','oldwoman'),('bg05','pwca'),('bg09','fairycrowd')]
    import os,glob
    for i,(a,b) in enumerate(J): lay(glob.glob(a+'.*')[0],f'old_{b}.png',200+i);print(b)
