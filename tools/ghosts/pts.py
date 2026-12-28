import cv2,numpy as np,json
from scipy.optimize import linear_sum_assignment as LSA
rng=np.random.default_rng(3)
# ---------- the dog, with what the outline missed put in by eye
A={1:([((340,95),(380,75),40),((180,145),(135,165),14),((135,165),(138,215),12),((190,175),(212,218),10),((265,180),(238,215),14),((238,215),(240,250),12),((270,180),(262,215),13),((262,215),(285,225),10),((110,88),(85,135),8),((85,135),(50,118),7)],[(395,75,38,22)],[]),
2:([((345,95),(375,60),45),((205,145),(200,185),18),((262,215),(290,222),8),((110,100),(75,142),8),((75,142),(35,118),7)],[],[]),
3:([((330,85),(370,45),45),((180,160),(172,215),16),((172,215),(195,248),12)],[(395,50,42,24)],[]),
4:([((335,80),(365,50),40),((170,180),(165,215),16),((165,215),(195,250),12),((100,200),(75,225),12),((75,225),(85,248),9),((370,165),(385,205),12)],[],[(440,180,480,205)]),
5:([((345,85),(375,75),45),((365,145),(410,185),16),((410,185),(460,208),13),((100,215),(80,235),12),((80,235),(90,258),9),((65,195),(35,208),8)],[],[]),
6:([((345,85),(370,75),50),((410,225),(440,245),10)],[],[(280,243,400,270),(405,230,480,270)]),
7:([((320,90),(360,65),45),((300,150),(295,200),13),((295,200),(320,245),12),((160,170),(170,210),8)],[(390,75,36,24)],[]),
8:([((320,85),(355,60),45),((270,205),(250,222),10),((60,140),(50,115),7)],[(385,65,36,26)],[])}
dog=[]
for n in range(1,9):
    m=(cv2.resize(cv2.imread(f'd{n}.png',0),(480,270))>99).astype(np.uint8); L,E,S=A[n]
    for a,b,c,d in S: m[b:d,a:c]=0
    for a,b,w in L: cv2.line(m,a,b,1,w)
    for x,y,a,b in E: cv2.ellipse(m,(x,y),(a,b),8,0,360,1,-1)
    dog.append(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)))
rid=[];hor=[]
for n in range(1,16):
    m=(cv2.resize(cv2.imread(f'm{n}.png',0),(800,600))>99).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    hx=int(np.mean(np.nonzero(m[80:125,380:560])[1]))+380; q=m.copy(); by=int(np.nonzero(m[:,hx-150])[0][0])
    z=q[by-70:by+60,hx-90:hx+30]; z[:]=cv2.morphologyEx(z,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
    w=14*np.sin(n/15*2*np.pi); cv2.fillPoly(q,[np.array([[hx-20,by-98],[hx-70,by-72],[hx-128,by-66+int(w)],[hx-196,by-40-int(w)],[hx-176,by-22],[hx-110,by-14],[hx-60,by-10],[hx-10,by-50]])],1)   # a cloak, blowing out behind
    rid.append((q,hx))
    h=m.copy(); top=np.array([[hx-170,by+2],[hx-60,by+10],[hx+10,by+8],[hx+60,by-20],[hx+105,by-52],[hx+105,0],[hx-170,0]]); k=np.zeros_like(h); cv2.fillPoly(k,[top],1); h[k>0]=0
    z=h[by:by+110,hx-120:hx+70]; z[:]=cv2.morphologyEx(z,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61))); hor.append((h,hx))
def cloud(m,N):
    dt=cv2.distanceTransform(m,cv2.DIST_L2,5); y,x=np.nonzero(m); d=dt[y,x]; X=np.stack([x,y],1).astype(float); w=1/(d+3)**.75; C=X[rng.choice(len(X),N,False,w/w.sum())]
    for _ in range(14):
        j=np.argmin(((X[:,None,:]-C[None])**2).sum(2),1) if len(X)<14000 else np.concatenate([np.argmin(((X[i:i+6000,None,:]-C[None])**2).sum(2),1) for i in range(0,len(X),6000)])
        W=np.bincount(j,w,N)+1e-9; C=np.stack([np.bincount(j,w*X[:,0],N)/W,np.bincount(j,w*X[:,1],N)/W],1)
    ar=np.bincount(j,minlength=N); r=np.sqrt(ar/np.pi); e=dt[np.clip(C[:,1].astype(int),0,m.shape[0]-1),np.clip(C[:,0].astype(int),0,m.shape[1]-1)]
    return C,r,e
def make(F,N,unit,ground,cx):
    out=[]; prev=None; first=None; R=[]
    for f,(m,x0) in enumerate(F):
        if m.shape[1]>500: m=cv2.resize(m,None,fx=.5,fy=.5,interpolation=cv2.INTER_NEAREST); s=2
        else: s=1
        C,r,e=cloud(m,N); C=C*s; r=r*s; e=e*s; P=np.stack([(C[:,0]-x0+cx)/unit,(ground-C[:,1])/unit],1); Q=np.stack([P[:,0],P[:,1],r/unit,np.minimum(e/unit,.2)],1)
        if prev is not None: a,b=LSA(((prev[:,None,:2]-P[None])**2).sum(2)); Q=Q[b]
        else: first=Q
        prev=Q; R.append(Q)
    a,b=LSA(((prev[:,None,:2]-first[None,:,:2])**2).sum(2))
    return {'n':N,'turn':b.tolist(),'f':[np.round(q[:,:3]*1000).astype(int).flatten().tolist() for q in R]}
G={}
G['rider']=make(rid,190,440,530,70)
G['horse']=make(hor,130,440,530,70)
G['hound']=make([(m,240) for m in dog],150,215,252,0)
json.dump(G,open('shapes.json','w'),separators=(',',':'))
import os;print(os.path.getsize('shapes.json'))
def show(k,s=300):
    T=[]
    for f in G[k]['f'][::2]:
        c=np.zeros((330,480),np.float32)
        for i in range(0,len(f),3):
            x,y,r=[v/1000 for v in f[i:i+3]]; t=np.zeros_like(c); cv2.circle(t,(int(240+x*s*.75),int(310-y*s*.75)),max(1,int(r*s*.75*1.1)),1,-1); c+=t*90
        T.append(np.clip(cv2.GaussianBlur(c,(0,0),2),0,255))
    while len(T)%4: T.append(T[0]*0)
    return np.vstack([np.hstack(T[i:i+4]) for i in range(0,len(T),4)])
cv2.imwrite('sh.png',np.vstack([show('rider'),show('horse')[:330],show('hound')]))
