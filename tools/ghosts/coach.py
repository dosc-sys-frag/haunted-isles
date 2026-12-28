exec(open('pts.py').read().split("G={}")[0].split("# ---------- the dog")[0]); src=open('pts.py').read(); exec(src[src.index('def cloud'):src.index('G={}')])
from PIL import Image,ImageDraw,ImageFilter
# an old travelling coach from the side, 200 dots to the metre. x from the middle of the body, going right
S=200; W_,H_=900,600; im=Image.new('L',(W_,H_),0); d=ImageDraw.Draw(im); p=lambda x,y:(W_*.46+x*S, H_-20-y*S); P=lambda *a:[p(x,y) for x,y in a]
def curve(pts,n=20):
    out=[]; k=len(pts)
    for i in range(k):
        a,b,c_,e=[np.array(pts[(i+j-1)%k],float) for j in range(4)]
        for t in np.linspace(0,1,n,False): out.append(tuple(.5*((2*b)+(-a+c_)*t+(2*a-5*b+4*c_-e)*t*t+(-a+3*b-3*c_+e)*t**3)))
    return out
body=curve([(-.86,2.1),(-.3,2.17),(.3,2.17),(.8,2.1),(.84,1.6),(.72,1.12),(.36,.84),(0,.78),(-.4,.84),(-.76,1.12),(-.9,1.6)]); d.polygon([p(*q) for q in body],fill=255)
d.polygon(P((-.98,2.12),(.92,2.12),(.86,2.2),(-.9,2.2)),fill=255)
d.rounded_rectangle([*p(-.62,1.95),*p(-.12,1.5)],14,fill=0); d.rounded_rectangle([*p(.12,1.95),*p(.6,1.5)],14,fill=0)
for a in [[(-1.5,.78),(-1.42,1.25),(-1.15,1.42),(-.88,1.2)],[(1.35,.82),(1.3,1.2),(1.05,1.36),(.8,1.15)]]: d.line(P(*a),fill=255,width=15,joint='curve')
d.line(P((-1.5,.66),(1.55,.62)),fill=255,width=17); d.polygon(P((.95,1.35),(1.55,1.35),(1.5,1.5),(1.0,1.55)),fill=255); d.line(P((1.5,1.4),(1.6,.95),(1.75,.9)),fill=255,width=14)
# the coachman: a great coat and a hat
d.polygon(P((1.05,1.5),(1.02,1.95),(1.12,2.18),(1.3,2.2),(1.42,2.0),(1.62,1.88),(1.64,1.8),(1.45,1.82),(1.42,1.62),(1.62,1.52),(1.62,1.42)),fill=255); x,y=p(1.24,2.33); d.ellipse([x-22,y-27,x+22,y+27],fill=255); d.polygon(P((1.04,2.42),(1.44,2.42),(1.36,2.47),(1.33,2.62),(1.15,2.62),(1.12,2.47)),fill=255)
m=(np.array(im)>120).astype(np.uint8); cv2.imwrite('co.png',m*255); C,r,e=cloud(m,170); u=S*2.35
Q=np.stack([(C[:,0]-W_*.46)/u,(H_-20-C[:,1])/u,r/u],1); G=json.load(open('shapes.json')); G['coach']={'n':170,'f':[np.round(Q*1000).astype(int).flatten().tolist()]}; json.dump(G,open('shapes.json','w'),separators=(',',':'))
