import cv2,numpy as np
T=[]
for n in range(1,17):
    g=cv2.imread(f'h{n}.jpg',0)
    if g is None: print('none',n); continue
    H,W=g.shape; g=cv2.GaussianBlur(g,(5,5),0); bg=cv2.morphologyEx(cv2.resize(g,(W//4,H//4)),cv2.MORPH_CLOSE,np.ones((61,61),np.uint8)); bg=cv2.resize(bg,(W,H)); m=((bg.astype(int)-g)>52).astype(np.uint8)
    m[:int(H*.07)]=0; m[int(H*.885):]=0; m[:,:int(W*.04)]=0; m[:,int(W*.975):]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); k,l,s,_=cv2.connectedComponentsWithStats(m); b=np.zeros_like(m)
    for i in range(1,k):
        if s[i,4]>900: b[l==i]=1
    T.append(cv2.cvtColor(cv2.resize(b*255,(400,300)),cv2.COLOR_GRAY2BGR)); cv2.imwrite(f'm{n}.png',b*255)
cv2.imwrite('masks.png',np.vstack([np.hstack(T[i:i+4]) for i in range(0,16,4)]))
