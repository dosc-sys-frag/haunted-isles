import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as gf,binary_dilation as bd
n=sys.argv[1];sn=n.startswith('snow');Z=np.asarray(Image.open(f'pic/{n}.png').convert('RGB')).astype(float);I=np.asarray(Image.open('pic/snowday.png' if sn else f'pic/{n}.png').convert('RGB')).astype(float);H,W,_=I.shape;print(W,H)
yy,xx=np.mgrid[0:H,0:W];u=xx/W*2-1;v=yy/620*2-1
F=np.stack([u**i*v**j for i in range(6) for j in range(10) if i+j<11],-1)
m=(yy<545);
for x0,x1,y0 in((0,275,435),(375,455,445),(1125,W,355),(750,1140,535)):m&=~((xx>=x0)&(xx<=x1)&(yy>y0))
idx=np.flatnonzero(m.ravel());idx=np.random.default_rng(1).choice(idx,60000);S=np.zeros_like(I)
for c in range(3):
    k,*_=np.linalg.lstsq(F.reshape(-1,F.shape[-1])[idx],I[...,c].ravel()[idx],rcond=None);S[...,c]=F@k
S=np.clip(S,0,255);d=np.abs(I-S).max(-1);print('sky err',np.percentile(d[m],[50,95,99]))
if sn:m&=(yy<520)
# hill line: below it everything is ground
hill=np.interp(np.arange(W),[0,180,280,380,640,740,800,1000,1140,1300,1400,1536],[557,552,556,560,574,581,588,590,585,592,592,594])
al=np.clip((d-7)/14,0,1);al[yy>hill[None]]=1
box=np.zeros((H,W),bool)
for x0,x1,y0 in((0,285,430),(372,460,445),(430,650,540),(750,1140,530),(1120,W,350)):box|=(xx>=x0)&(xx<=x1)&(yy>y0)
al[~box&(yy<=hill[None])]=0
sol=Image.new('L',(W,H));D=ImageDraw.Draw(sol);D.polygon([(383,492),(449,490),(450,553),(575,551),(586,606),(634,590),(642,670),(380,670)],fill=255);al=np.maximum(al,np.asarray(sol)/255.)
S0=S
if sn and n!='snowday':
    b=n[4:];p=Image.open(f'img/alm/{b}_sky.webp').convert('RGB');P0=np.asarray(p).astype(float);S=np.vstack([P0,np.repeat(P0[-1:],H-P0.shape[0],0)])
    r=(S+3)/(S0+3);I2=Z.copy()
else:I2=I
plate=S if sn and n!='snowday' else np.where((al[...,None]>.02)|(yy[...,None]>560),S,I);sm=gf(al,1.5)[...,None]>.01;plate=np.where(sm,S,plate)
Image.fromarray(plate.astype('uint8')).crop((0,0,W,700)).save(f'img/alm/{n}_sky.webp',quality=86)
# take the old sky out of the edges of the branches
ea=np.clip(al,.18,1)[...,None];C_=np.where((al[...,None]<.99)&(yy[...,None]<=hill[None,:,None]+2),np.clip((I-(1-ea)*S0)/ea,0,255),I)
if sn and n!='snowday':
    q=np.clip(gf(Z.mean(-1),3)/np.maximum(gf(I.mean(-1),3),1),0,2)[...,None];C_=np.where(al[...,None]>.98,Z,np.clip(C_*(Z+2)/(I+2),0,255))
def out(a,name):
    im=np.dstack([C_,a*255]).astype('uint8');Image.fromarray(im,'RGBA').save(f'img/alm/{n}_{name}.webp',quality=84,alpha_quality=90,method=6)
out(al,'land')
# church and its rise, in front of the far mist
r=Image.new('L',(W,H));D=ImageDraw.Draw(r);D.polygon([(383,488),(449,488),(452,550),(577,549),(588,603),(636,588),(645,668),(760,668),(900,680),(1030,718),(860,735),(600,745),(400,790),(0,790),(0,660),(230,655),(260,645),(380,645)],fill=255);R=np.asarray(r.filter(ImageFilter.GaussianBlur(1.6)))/255.;out(R*al,'mid')
# the near bank, the post, the stones and both trees
q=Image.new('L',(W,H));D=ImageDraw.Draw(q);D.polygon([(0,800),(60,790),(180,800),(330,830),(480,858),(520,868),(700,885),(860,892),(950,900),(1240,890),(1330,850),(1410,800),(1536,790),(1536,1024),(0,1024)],fill=255)
D.polygon([(525,703),(558,701),(561,712),(600,712),(612,720),(611,745),(624,768),(621,812),(604,819),(589,811),(586,768),(599,750),(600,722),(575,722),(562,738),(561,890),(522,890)],fill=255)
for p in([(950,840),(975,818),(1002,830),(1010,935),(948,935)],[(1096,870),(1130,850),(1163,870),(1168,940),(1092,940)],[(1240,850),(1275,818),(1291,840),(1295,940),(1234,940)],[(1400,585),(1475,585),(1480,650),(1475,760),(1520,820),(1330,850),(1408,780)],[(62,600),(74,618),(88,640),(110,600),(118,606),(108,655),(104,800),(66,800)]):D.polygon(p,fill=255)
near=np.asarray(q.filter(ImageFilter.GaussianBlur(1.1)))/255.
# the tops of the trees stand clear of the mist, and their trunks come up out of it: both fade, so that nothing is cut off at a line
trunk=np.clip((yy-640)/110,0,1);near=np.where((yy<780)&((xx<290)|(xx>1300)),near*trunk,near)
near=np.maximum(near,np.where(((xx<290)|(xx>1125))&(yy<=hill[None]),al*np.clip((575-yy)/95,0,1)**.8,0));out(near,'near')
