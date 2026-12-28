import cv2,numpy as np
V=cv2.imread('dogp.png'); V=cv2.resize(V,(1600,550),interpolation=cv2.INTER_AREA)
B=[(18,28,402,246),(412,26,798,246),(808,26,1190,246),(1202,26,1584,244),(18,281,402,500),(412,278,798,500),(810,276,1196,500),(1206,274,1586,502)]
# by eye: the muzzle, which is dark, and where the belly line ends (x, y of nose; ear)
MZ=[(338,92,28,20),(735,78,30,20),(1132,72,30,22),(1522,76,30,24),(352,346,28,22),(748,352,28,24),(1140,340,24,20),(1516,328,24,20)]
O=[]
for n,((a,b,c,d),(mx,my,rx,ry)) in enumerate(zip(B,MZ)):
    P=cv2.resize(V[b:d,a:c],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); g=cv2.GaussianBlur(cv2.cvtColor(P,cv2.COLOR_BGR2GRAY),(9,9),0); h,w=g.shape
    base=np.median(g[:int(h*.6)]); M=np.full((h,w),cv2.GC_PR_BGD,np.uint8); M[g>base+38]=cv2.GC_PR_FGD; e=cv2.erode((g>base+48).astype(np.uint8),np.ones((9,9))); M[e>0]=cv2.GC_FGD
    M[g<base+12]=cv2.GC_BGD; M[:int(h*.04)]=0; M[int(h*.965):]=0; M[:,:6]=0
    # the light strip of ground markers and the pale ground: only where it's as bright as the dog
    s=int(h*.70); r=M[s:]; r[(g[s:]<base+70)]=cv2.GC_BGD
    cv2.ellipse(M,(int((mx-a)*2),int((my-b)*2)),(rx*2-8,ry*2-8),0,0,360,cv2.GC_FGD,-1)
    x=np.zeros((1,65));y=np.zeros((1,65)); cv2.grabCut(P,M,None,x,y,4,cv2.GC_INIT_WITH_MASK); m=((M==1)|(M==3)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8)); k,l,s_,_=cv2.connectedComponentsWithStats(m); i=1+np.argmax(s_[1:,4]); keep=np.zeros_like(m); keep[l==i]=1
    dl=cv2.dilate(keep,np.ones((25,25)))
    for j in range(1,k):
        if j!=i and s_[j,4]>150 and (dl[l==j]).any() : keep[l==j]=1
    cv2.imwrite(f'd{n+1}.png',keep*255); q=cv2.resize(P,(480,270)); q[cv2.resize(keep,(480,270))>0]=(60,60,255)
    O.append(cv2.addWeighted(q,.5,cv2.resize(P,(480,270)),.5,0))
cv2.imwrite('dm.png',np.vstack([np.hstack(O[:4]),np.hstack(O[4:])]))
