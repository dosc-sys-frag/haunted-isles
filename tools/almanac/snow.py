"""The snow for dusk, night and dawn, made from the one painted snow picture (day) by laying each hour's light over it."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
L=lambda n:np.asarray(Image.open(f'pic/{n}.png').convert('RGB')).astype(float)
S,D=L('snowday'),L('day')
H,W,_=S.shape;yy,xx=np.mgrid[0:H,0:W]
wat=np.clip((yy-600)/60,0,1)
for n,tint,k,g in(('snownight',(78,104,142),.62,1.12),('snowdusk',(128,104,134),.62,1.1),('snowdawn',(176,168,186),.8,1.02)):
    N=L(n[4:]);lum=lambda I:I.mean(-1)
    lit=np.stack([gf(N[...,c]+4,26)/gf(D[...,c]+4,26) for c in range(3)],-1)      # how each part is lit, softly
    base=np.array(tint)/225.
    m=k*base+(1-k)*np.clip(lit,.08,1.3)*1.25                                    # snow takes the colour of the sky and keeps the light on the land
    O=255*np.power(np.clip(S/255*m,0,1),g)
    # the water keeps the hour's own reflection
    water=(np.abs(S-S.mean(-1,keepdims=True)).max(-1)<16)&(lum(S)<150)&(lum(S)>55)&(yy>675)&(yy<905)&(xx>250)&(xx<1400)
    w=gf(water.astype(float),2.2)[...,None];w=np.clip((w-.35)/.4,0,1);O=O*(1-w)+(N*.92)*w
    O=np.where(yy[...,None]<350,N,O)
    Image.fromarray(np.clip(O,0,255).astype('uint8')).save(f'pic/{n}.png')
