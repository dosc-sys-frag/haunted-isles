"""Presses the runic star into the ghost diary's leather cover (img/diary_cover3.webp). Run by hand, from the top folder; the plain cover is tools/cover-plain.webp. Phones keep pictures by name, so a change needs a new number here and in js/diary.js."""
import cairocffi as cairo, numpy as np, cv2, math
from PIL import Image
SRC='tools/cover-plain.webp'
im=Image.open(SRC).convert('RGBA'); L,_,R_,_=im.getbbox(); MID=(L+R_)/2/im.width   # the middle of the whole cover, spine and all: by eye, that is where it looks central (James, 26 December)
im=im.resize((im.width*2,im.height*2),Image.LANCZOS); W,H=im.size; rgba=np.array(im); 
# runes on a 1 x 2 grid (x 0..1, y 0..2)
R={'d':[[(0,0),(0,2)],[(1,0),(1,2)],[(0,.35),(1,1.65)],[(1,.35),(0,1.65)]],
   'r':[[(0,0),(0,2)],[(0,0),(.85,.45),(0,1),(.95,2)]],
   'a':[[(0,0),(0,2)],[(0,0),(.9,.6)],[(0,.7),(.9,1.3)]],
   'u':[[(0,2),(0,0),(.95,.65),(.95,2)]],
   'g':[[(0,.1),(1,1.9)],[(1,.1),(0,1.9)]], '.':None}
def seal(cx,cy,r):
    s=cairo.ImageSurface(cairo.FORMAT_A8,W,H); c=cairo.Context(s); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_MITER)
    def circ(q,w): c.set_line_width(w*r); c.arc(cx,cy,q*r,0,7); c.stroke()
    circ(1,.022); circ(.955,.009); circ(.735,.014)
    n=14; word='draugr.draugr.'
    for i,k in enumerate(word):
        a=-math.pi/2+(i-2.5)*2*math.pi/n; c.save(); c.translate(cx+math.cos(a)*.845*r,cy+math.sin(a)*.845*r); c.rotate(a+math.pi/2)
        if k=='.': 
            c.move_to(0,-.045*r); c.line_to(.032*r,0); c.line_to(0,.045*r); c.line_to(-.032*r,0); c.close_path(); c.fill()
        else:
            h=.072*r; w=.09*r; c.set_line_width(.025*r)
            for L in R[k]:
                for j,(x,y) in enumerate(L): (c.line_to if j else c.move_to)((x-.5)*w,(y-1)*h)
                c.stroke()
        c.restore()
    P=[(cx+math.cos(-math.pi/2+i*2*math.pi/7)*.72*r,cy+math.sin(-math.pi/2+i*2*math.pi/7)*.72*r) for i in range(7)]
    c.set_line_width(.017*r); i=0; c.move_to(*P[0])
    for _ in range(6): i=(i+3)%7; c.line_to(*P[i])
    c.close_path(); c.stroke()
    c.set_line_width(.008*r); i=0; c.move_to(*P[0])
    for _ in range(6): i=(i+2)%7; c.line_to(*P[i])
    c.close_path(); c.stroke()
    circ(.185,.014); circ(.13,.007)
    for i in range(7):   # short rays, ticks and small moons in the gaps
        a=-math.pi/2+(i+.5)*2*math.pi/7; c.set_line_width(.012*r); c.move_to(cx+math.cos(a)*.2*r,cy+math.sin(a)*.2*r); c.line_to(cx+math.cos(a)*.3*r,cy+math.sin(a)*.3*r); c.stroke()
        c.arc(cx+math.cos(a)*.635*r,cy+math.sin(a)*.635*r,.026*r,0,7); c.fill()
    c.arc(cx,cy,.04*r,0,7); c.fill()
    s.flush(); return np.frombuffer(s.get_data(),np.uint8).reshape(H,s.get_stride())[:,:W].astype(np.float32)/255
def press(cyf,out):
    r=W*.335; m=seal(W*MID,H*cyf,r); rng=np.random.default_rng(4)
    wear=cv2.GaussianBlur(rng.random((H,W)).astype(np.float32),(0,0),26); wear=(wear-wear.min())/(wear.max()-wear.min()); fine=cv2.GaussianBlur(rng.random((H,W)).astype(np.float32),(0,0),2.2); fine=(fine-.5)*6
    depth=cv2.GaussianBlur(m,(0,0),2.4)*(.72+.45*wear); gx=cv2.Sobel(depth,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(depth,cv2.CV_32F,0,1,ksize=3)
    lit=-(gx*.55+gy*.85)                     # light from the top left: the far lip of a groove catches it, the near one is in shade
    soft=cv2.GaussianBlur(m,(0,0),7)
    a=rgba.astype(np.float32); rgb=a[...,:3]*.82
    inside=cv2.GaussianBlur(m,(0,0),1.3); rgb*=(1-.60*inside*(.75+.35*wear)-.16*soft)[...,None]
    hi=np.clip(lit,0,None)[...,None]; sh=np.clip(-lit,0,None)[...,None]
    rgb+=hi*np.array([120,84,46],np.float32)*.95; rgb*=np.clip(1-sh*.42,.25,1)
    gold=np.clip(inside*(wear*1.25-.38+fine*.10),0,1)[...,None]*.62; rgb=rgb*(1-gold)+np.array([214,160,84],np.float32)*gold
    o=np.dstack([np.clip(rgb,0,255),a[...,3]]).astype(np.uint8); Image.fromarray(o).resize((480,round(480*H/W)),Image.LANCZOS).save(out,quality=86,method=6)
if __name__ == '__main__': press(.485, 'img/diary_cover3.webp')
