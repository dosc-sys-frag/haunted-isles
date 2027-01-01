import numpy as np,sys,random,math
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as G,zoom,map_coordinates as mc,binary_dilation
W,H=1600,1200
def noise(r,s,o=4):
    a=np.zeros((H,W));k=1
    for i in range(o):
        n=max(2,int(H/s*2**i));g=r.random((n+3,int(n*W/H)+4));z=zoom(g,(H/(n+1),W/(g.shape[1]-2)),order=3)[:H,:W];a+=z*k;k*=.5
    a-=a.min();return a/a.max()
def branch(d,x,y,a,l,w,r,leaves=None,bend=0):
    if l<9: return
    n=5;px,py=x,y
    for i in range(n):
        a+=r.uniform(-.17,.17)+bend;nx,ny=px+math.cos(a)*l/n,py-math.sin(a)*l/n;ww=max(2,w*(1-i/n*.35));d.line([px,py,nx,ny],fill=255,width=int(ww));d.ellipse([nx-ww/2,ny-ww/2,nx+ww/2,ny+ww/2],fill=255);px,py=nx,ny
        if i>=2 and r.random()<.75: branch(d,px,py,a+r.choice([-1,1])*r.uniform(.45,1.),l*r.uniform(.42,.62),w*.5,r,leaves,bend)
    if leaves is not None: leaves.append((px,py))
    branch(d,px,py,a+r.uniform(-.4,.4),l*.66,w*.6,r,leaves,bend)
PIG=[((800,752),9),((735,752),8),((704,836),6),((728,838),6)];EYES=(668,462);FACE=[];late=[];late2=[];tass=[]
def LAMP(M,Z):
    y,x=np.where((M==5)&(Z>8));return (float(x.mean()),float(y.mean())) if len(x) else (800.,430.)
def cut(S,name,seed,V=0,moon=None):
    R=np.random.default_rng(seed);rr=random.Random(seed);v=f'_v{V}' if V else ''
    g=np.asarray(Image.open(f'g{S}{v}_0.png').convert('RGB')).astype(float)/255;N=np.asarray(Image.open(f'g{S}{v}_1.png').convert('RGB')).astype(float)/255*2-1
    L,M,Z=g[...,0].copy(),np.round(g[...,1]*8),g[...,2]*40;sky=M==0
    yy,xx=np.mgrid[0:H,0:W].astype(float)
    j1=(noise(R,160)-.5)*2;j2=(noise(R,42)-.5)*2;j3=(noise(R,12,2)-.5)*2
    # how dark
    Lb=G(L,1.6);dark=1-np.clip((Lb-.1)/.78,0,1)**.8
    fade=np.clip((Z-14)/22,0,1)*(~sky);dark=np.where(sky,0,dark*(1-.55*fade))
    dark=np.where(M==1,dark*.9+.06,dark)
    if S==4: dark=np.where(M==2,dark*.86,dark)
    if S==5: dark=np.where(M==2,np.minimum(dark*.72,.62),dark)
    mx,my,mr={0:(1130,265,88),1:(330,235,84),2:(1225,205,84),3:(1290,190,76),4:(1230,300,96),5:(1290,205,82),6:(1310,225,84),7:(1290,265,92),8:(860,330,88),9:(1230,215,84),10:(1330,190,78),11:(300,230,84),12:(-900,-900,10),13:(-900,-900,10),14:(1180,270,92),15:(800,250,104),16:(1290,250,88),17:(800,250,92),18:(430,250,88),19:(1010,235,86),20:(-900,-900,10),21:(1265,225,84),22:(-900,-900,10),23:(330,235,84),24:(420,215,86),25:(800,215,84),26:(-900,-900,10),27:(330,235,86),28:(800,215,80),29:(-900,-900,10),30:(-900,-900,10),31:(-900,-900,10),32:(-900,-900,10),33:(-900,-900,10),34:(-900,-900,10),35:(-900,-900,10),36:(-900,-900,10),37:(-900,-900,10),38:(-900,-900,10),39:(-900,-900,10),40:(-900,-900,10),41:(-900,-900,10),42:(-900,-900,10),43:(-900,-900,10)}[S] if moon is None else moon
    dm=np.hypot(xx-mx,yy-my)
    cl=noise(R,330,3);band=np.exp(-((cl-.5)/.1)**2)
    top=1-yy/H
    sd=.30+.42*top+.25*(cl-.5)+.12*j2;sd*=np.clip((dm-mr-14)/170,.0,1)**.55;sd=np.where(cl>.62,sd*.35,sd)
    # lines: each thing is cut in its own direction, and the cuts bend with its surface
    def tri(c,sp): f=(c/sp)%1;return np.abs(f-.5)*2
    nx,ny=G(N[...,0],3),G(N[...,1],3);w=9*j1+3.2*j2
    ground=yy*1.0+w*1.2+34*ny-26*nx*.5+ .04*xx
    rock=xx*.80+yy*.60+w-44*nx+30*ny
    rock2=xx*.78-yy*.62+w+36*nx+10
    skyl=yy+16*j1+46*(cl-.5)+7*np.sin(xx/170.+cl*7)
    ring=dm+7*j2
    sp=12.5
    t=np.where(M==1,tri(ground,sp+1),tri(rock,sp-1));
    ink=(t<dark*1.12-.05+.1*j3)
    if S==2:
        g2=np.asarray(Image.open(f'g2{v}_2.png').convert('RGB')).astype(float)/255;rad=G(g2[...,0]*16,1.2);ang=(np.round(g2[...,1]*255)+g2[...,2])/255*2-1
        # hachures: short cuts running down the outside of each bank, the way old maps show a slope, and a dark ditch at the foot
        n=170;hz=np.abs(((ang*n+.10*j2)%1)-.5)*2;h2=np.abs(((ang*105+.12*j2)%1)-.5)*2
        ink=np.zeros_like(ink);sh=np.clip(.55+1.25*ang+.12*j1,.2,1)      # darker on the side away from the moon
        for a0,a1 in((2.12,2.62),(3.12,3.62),(4.12,4.75)):
            q=np.clip((rad-a0)/(a1-a0),0,1);on=(rad>a0)&(rad<a1);ink|=on&(hz<(.22+.72*sh)*(1-.5*q))
            ink|=np.abs(rad-a0)<.018+.008*j2
            ink|=(np.abs(rad-a1-.03)<.035*sh+.012)
        low=(rad>4.8)&(M==1);q=np.clip((rad-4.8)/5.,0,1);ink|=low&(h2<(.55*sh+.06)*np.clip(1.15-2.1*q,0,1)*(.5+.9*noise(R,90,3)))
        ink|=low&(tri(ground,17)<.30*q*sh+.02)
        top=(rad<2.0)&(M==1);ink|=top&(tri(yy+w,15)<.16+.22*sh)
    cr=(9 if S==2 else 0)+tri(np.where(M==1,xx*.62+yy*.78+w,rock2),sp);ink|=(cr<(dark-.62)*1.75+.08*j3)&(dark>.6)&~sky
    
    if S!=2: ink|=(dark>.9)&~sky; ink&=~((dark<.17)&~sky)
    if S>=3: ink|=(M==3)|(M==7);ink&=~(M==5)
    if S in(5,6,7): ink=np.where(M==4,(tri(yy+.12*xx+w*.6,15)<.42+.5*dark)|(tri(xx+np.floor((yy+.12*xx+w*.6)/15)*11+3*j2,24)<.13),ink)
    if S in(9,17,23,24,37): ink=np.where(M==6,(tri(yy+5*j2+3*np.sin(xx/60),13+(yy-600)/70)<np.clip(.16+.75*dark+.35*(noise(R,120,2)-.5),0,.95))&(noise(R,60,2)>.33),ink)
    s_l=tri(skyl,15);near=dm<mr*3.3
    ink=np.where(sky,(s_l<sd+.05*j3)&(sd>.1),ink)
    halo=sky&near&(dm>mr+16);ink=np.where(halo,(tri(ring,17)<.32*np.clip((dm-mr)/(mr*2.2),.15,1)+.18+.08*j3),ink)
    ink=np.where(sky&(dm<mr+16),False,ink);ink|=sky&(np.abs(dm-mr-1.5*j2)<3.4)
    # the moon's face: a few cuts down one side
    ink|=sky&(dm<mr-3)&(tri(ring,11)<.42)&((xx-mx)*.8+(yy-my)*.5>mr*.42)
    if S==10:
        # yew: small dabs all over, thick in the shade and thin where the moon is on it
        lv=noise(R,15,2);ink=np.where(M==4,lv<np.clip(.30+.62*dark,0,.93),ink)
    if S==11:
        # the moon as if it had been eclipsed, and a light with nothing carrying it round the minister and the dead man
        gx,gy=560,770;gd=np.hypot((xx-gx)*.86,yy-gy)+8*j2;ray=tri(gd,19);far=np.clip((gd-230)/420,0,1)
        wall=(M==2)&(Z>9.6);ink=np.where(wall,tri(rock,sp+1)<np.clip(.16+.60*far+.42*(dark-.35),.05,.90),ink)
        ink=np.where(sky,(ray<np.clip(.10+.95*far,0,.80)),ink);ink=np.where((M==1),tri(ground,sp+2)<np.clip(.04+.75*far+.5*(dark-.3),0,.88),ink)
        ink=np.where(M==8,(dark>.45)&(tri(xx*.97+yy*.10+w*.5,11)<np.clip((dark-.42)*1.25,0,np.where(xx>1000,.34,.8))),ink)
        ink|=(M==3)|(M==7);ink&=~(M==5)
        ink|=sky&(dm<mr-7);ink&=~(sky&(np.abs(dm-mr)<7))
    if S==12:
        # sooty bricks, with some light on them from below, where the fire is
        soot=np.clip(.62-.50*np.exp(-(((xx-800)/560)**2+((yy-690)/420)**2))+.30*np.clip((500-yy)/500,0,1),0,.93)
        ink=(tri(xx*.30+yy*.95+w,11)<np.clip(soot+.55*(dark-.35),.05,.95))|((cr<(dark-.62)*1.8)&(dark>.62))
    if S==13:
        # the light has nothing carrying it: the hall is cut in lines that run out from it, and gets darker the further off it is
        gx,gy=812,560;gd=np.hypot((xx-gx)*1.0,(yy-gy)*.52)+8*j2;ray=tri(np.arctan2(yy-gy-60,xx-gx)*150+3*j2,9.5);far=np.clip((gd-70)/560,0,1)
        ink=np.where((M==2)|(M==1),ray<np.clip(.05+1.02*far+.40*(dark-.45),.03,.86),ink);ink=np.where(M==8,tri(xx+3*j2,13)<np.where((xx-gx)*N[...,0]>0,.72,.30),ink);ink|=(M==3)|(M==7);ink&=~(M==5)
    if S==16:
        sh=np.clip(.12+1.05*np.clip(nx*.95+.10,0,1)+.25*dark,0,.95);ink=np.where(M==2,(tri(xx*.35+yy*.95+w-60*nx*nx,12)<sh)|((tri(rock2,11)<(sh-.62)*1.6)),ink)
    if S==17: ink=np.where(M==4,noise(R,15,2)<np.clip(.36+.60*dark,0,.95),ink)
    if S==30:
        # one fire, and everything else in Ireland dark: the night is cut in lines that run out from it
        gx,gy=800,430;gd=np.hypot(xx-gx,(yy-gy)*1.05)+8*j2;ray=tri(np.arctan2(yy-gy,xx-gx)*165+2.5*j2,9.5);far=np.clip((gd-190)/620,0,1)
        ink=np.where(sky,ray<np.clip(.04+1.15*far,.03,.90),ink);ink=np.where(M==1,tri(ground,sp+1)<np.clip(.02+.95*np.clip((np.hypot((xx-gx)*.62,yy-640)-60)/420,0,1)+.30*(dark-.25),.02,.90),ink);ink|=(M==7);ink&=~(M==5)
    if S==39:
        # dinner time in February, and wet: rain across a pale sky, and the light on top of the dome going on and off
        gx,gy=LAMP(M,Z);gd=np.hypot(xx-gx,yy-gy)+6*j2;ray=tri(np.arctan2(yy-gy,xx-gx)*150+2*j2,11);near2=np.clip((250-gd)/150,0,1)
        rain=(tri(xx+.34*yy+5*j2,21)<np.clip(.20+.30*top+.55*(cl-.5),.06,.62))&(noise(R,70,2)>.34);ink=np.where(sky,np.where(gd<205,(ray<.40)&(gd>44),rain&(gd>225)),ink)
        ink=np.where(M==8,tri(yy+w*.35-46*ny,12)<np.clip((dark-.30)*.85,0,.52),ink);ink=np.where(M==1,ink&(noise(R,40,2)>.30),ink);ink|=(M==3)|(M==7);ink&=~(M==5)
    if S==40:
        # nothing lit in the valley but this. The night is cut in lines that run out from it, and the wet road under it is bright
        gx,gy=790,470;gd=np.hypot((xx-gx)*.62,yy-gy)+8*j2;ray=tri(np.arctan2(yy-gy,(xx-gx)*.8)*165+2.5*j2,9.5);far=np.clip((gd-120)/470,0,1)
        ink=np.where(sky,ray<np.clip(.03+1.2*far,.03,.92),ink)
        pool=np.clip((np.hypot((xx-860)*.50,(yy-740)*1.15)-80)/300,0,1);ink=np.where(M==1,tri(yy+w*.8,14)<np.clip(.02+.98*pool,.02,.93),ink)
        ink=np.where(M==4,noise(R,15,2)<np.clip(.20+.62*dark+.35*np.clip((np.abs(xx-800)-420)/380,0,1),0,.94),ink);ink|=(M==3)|(M==7);ink&=~(M==5)
    if S==29:
        # the light is the candles on the organ, and the house gets darker the further off it is
        gx,gy=400,640;gd=np.hypot((xx-gx)*.80,yy-gy)+8*j2;far=np.clip((gd-160)/760,0,1)
        ink=np.where(M==2,(tri(rock,sp)<np.clip(.10+.62*far+.42*(dark-.40),.06,.90)),ink);ink=np.where(M==1,tri(yy+w*.6,14)<np.clip(.08+.62*far+.4*(dark-.3),.03,.88),ink)
        ink=np.where(M==8,tri(rock2,14)<np.clip((dark-.55)*.8,0,.25),ink);ink|=(M==3)|(M==7);ink&=~(M==5)
    if S==31:
        # what light there is comes in at the arrow slit; the hand has nobody behind it, so its arm goes away into the dark
        gx,gy=1130,420;gd=np.hypot(xx-gx,(yy-gy))+8*j2;far=np.clip((gd-120)/760,0,1)
        ink=np.where(M==2,(tri(rock,sp)<np.clip(.34+.62*far+.35*(dark-.4),.15,.93))|(dark>.80),ink)
        ink=np.where(M==8,tri(rock2,13)<np.clip((dark-.30)*.75,0,.42),ink);arm=(M==8)&(yy<560);ink=np.where(arm,tri(xx*.55+yy*.83+w*.4,12)<np.clip((545-yy)/250,.0,1.05),ink);ink|=(M==3)|(M==7);ink&=~(M==5)
    # outlines, where one thing stops in front of another
    Zg=np.log(np.where(sky,60,Z)+1);e=np.maximum(np.abs(np.roll(Zg,2,1)-np.roll(Zg,-2,1)),np.abs(np.roll(Zg,2,0)-np.roll(Zg,-2,0)))>.075
    e|=(np.roll(M,2,1)!=np.roll(M,-2,1))|(np.roll(M,2,0)!=np.roll(M,-2,0))
    cre=(1-np.clip((N*np.roll(N,3,1)).sum(-1),0,1)+1-np.clip((N*np.roll(N,3,0)).sum(-1),0,1));e|=(cre>.62)&~sky&(M==2)&(S not in(11,12,13))
    ink|=binary_dilation(e,iterations=2)
    # what is drawn on top by hand: a bent tree, ferns, rags, ivy, tufts of grass
    A=Image.new('L',(W,H));d=ImageDraw.Draw(A);white=Image.new('L',(W,H));dw=ImageDraw.Draw(white)
    if V==0 and S==2: branch(d,300,1060,1.25,150,22,rr,None,-.045);d.polygon([(266,1072),(291,1010),(311,1010),(346,1074)],fill=255)
    if V==0 and S==3:
        tips=[];branch(d,1255,520,2.0,175,24,rr,tips,.04);d.polygon([(1216,548),(1243,478),(1266,478),(1312,552)],fill=255)
        for x,y in rr.sample(tips,min(8,len(tips))):
            l=rr.uniform(48,84);k=rr.uniform(-12,12);P=[(x-5,y),(x+5,y),(x+9+k,y+l),(x+k,y+l-9),(x-8+k,y+l)];dw.polygon(P,fill=255);d.line(P+[P[0]],fill=255,width=3)
        for x0,y0 in [(330,985),(395,1040),(1265,1010),(1330,1060),(250,1050)]:
            for i in range(9):
                a=math.pi*(.12+.76*i/8);ln=rr.uniform(75,125);px,py=x0,y0
                for q in range(9):
                    a2=a+(q/8)**2*(-.9 if a<math.pi/2 else .9);qx,qy=px+math.cos(a2)*ln/9,py-math.sin(a2)*ln/9;d.line([px,py,qx,qy],fill=255,width=4);lf=(1-q/9)*17+3
                    for s in(-1,1): d.line([qx,qy,qx+math.cos(a2+s*1.05)*lf,qy-math.sin(a2+s*1.05)*lf],fill=255,width=3)
                    px,py=qx,qy
    if V and V in TREES.get(S,{}):
        for x,y,a,l,w,b in TREES[S][V]: branch(d,x,y-l*.42,a,l,w,rr,None,b);d.polygon([(x-w*1.5,y+w*.3),(x-w*.75,y-w*.15),(x-w*.52,y-l*.2),(x-w*.45,y-l*.5),(x+w*.45,y-l*.5),(x+w*.55,y-l*.2),(x+w*.85,y-w*.1),(x+w*1.7,y+w*.35)],fill=255)
    if S==8 and V==4:
        # an orchard: old apple trees in rows, low and wide, with the heads nearly touching
        for f in range(7):
            z=6-f;k=.72**z;yb=640+370*k
            for sd in (-1,0,1):
                x=800+sd*(690*k+60)+(rr.uniform(-20,20) if sd else 230*k+40);h=300*k+22;w=46*k+4
                if sd==0 and f>4: continue
                d.polygon([(x-w*1.3,yb+w*.3),(x-w*.55,yb-h*.42),(x+w*.55,yb-h*.42),(x+w*1.35,yb+w*.35)],fill=255)
                for a in (.45,1.0,1.55,2.1,2.65): branch(d,x+math.cos(a)*w*.3,yb-h*.38,a+rr.uniform(-.12,.12),h*.62,w*.52,rr,None,.03 if a<1.5 else -.03)
                if w>16:
                    for i in range(int(w*.8)):
                        t=rr.random();yy0=yb-t*h*.36;xx0=x-w*(.1+.35*rr.random());dw.line([xx0,yy0,xx0+rr.uniform(-3,3),yy0-rr.uniform(10,26)],fill=255,width=rr.choice([2,3]))
    if S==8 and V!=4:
        # the wood: trunks each side of the road, the near ones black and the far ones thin
        for k in range(18 if V==3 else 26):
            z=1-k/26;sd=-1 if k%2 else 1;far=(k/25)**.75;x=800+(0 if V!=1 else (1-far)*60)+sd*((150 if V!=3 else 330)+610*(1-(1-far)**1.0)*1.12+rr.uniform(-30,40));yb=655+ far**1.5*390+rr.uniform(-8,8);wd=5+far**1.6*62;ht=170+far*480
            px,py=x,yb;a=math.pi/2+rr.uniform(-.07,.07)-sd*.05;P=[(px,py)]
            d.polygon([(x-wd*1.15,yb+wd*.25),(x-wd*.42,yb-wd*1.3),(x+wd*.42,yb-wd*1.3),(x+wd*1.2,yb+wd*.3)],fill=255)
            for i in range(9):
                a+=rr.uniform(-.09,.09);nx2,ny2=px+math.cos(a)*ht/9,py-math.sin(a)*ht/9;ww=wd*(1-.065*i);d.line([px,py,nx2,ny2],fill=255,width=int(max(3,ww)));d.ellipse([nx2-ww/2,ny2-ww/2,nx2+ww/2,ny2+ww/2],fill=255);px,py=nx2,ny2
                if i>=3 and rr.random()<.8: branch(d,px,py,a+rr.choice([-1,1])*rr.uniform(.6,1.15),ht*.17+20,ww*.42,rr,None,0)
            branch(d,px,py,a,ht*.2,wd*.45,rr,None,0)
            if wd>26:   # a few cuts of light down the side the moon is on
                for i in range(int(wd*1.3)):
                    t=rr.random();yy0=yb-wd-t*(ht-wd*2);xx0=x-sd*wd*(.12+.24*rr.random());dw.line([xx0,yy0,xx0+rr.uniform(-3,3),yy0-rr.uniform(16,44)],fill=255,width=rr.choice([2,3,4]))
    if V==0 and S==7: branch(d,1430,900,1.75,215,30,rr,None,.03);d.polygon([(1384,934),(1415,850),(1445,850),(1500,940)],fill=255)
    if V==0 and S==6: branch(d,190,930,1.35,235,32,rr,None,-.02);d.polygon([(140,966),(174,880),(207,880),(262,972)],fill=255)
    if V==0 and S==9: branch(d,1400,700,2.05,200,26,rr,None,.05);d.polygon([(1362,730),(1387,655),(1413,655),(1460,735)],fill=255)
    if S==12:
        # the nail, pushed into the mortar on the right, with its paper glued on and tied, and a tassel at each end of the string
        def pl(P,fill,edge=9): dw.polygon(P,fill=0);d.polygon(P,fill=255);
        def shape(P,e=8): d.line(P+[P[0],P[1]],fill=255,width=e*2,joint='curve');dw.polygon(P,fill=255)
        halo=lambda P,e=24: d.line(P+[P[0],P[1]],fill=0,width=e)
        d.polygon([(560,700),(640,665),(1130,640),(1150,720),(1010,800),(640,800)],fill=255)
        shape([(420,520),(1120,592),(1122,636),(424,588)]);shape([(372,470),(420,462),(438,520),(436,590),(410,652),(368,640),(352,560)])
        for i in range(26):
            x=446+i*8;yy1=524+(x-420)*.10;dw.line([x,yy1+20,x+4,yy1+62],fill=0);d.line([x,yy1+34,x+3,yy1+60],fill=0)
        paper=[(610,470),(700,482),(830,480),(960,510),(1010,506),(1022,600),(1006,690),(920,676),(800,684),(690,668),(604,676),(616,580)];shape(paper)
        late.append(paper)
        for cx in(748,790,830,872): late2.append([(cx+rr.uniform(-5,5),472),(cx+16,540),(cx+14,620),(cx-4+rr.uniform(-5,5),690)])
        for P in([(770,690),(752,770),(716,850),(700,905)],[(842,690),(862,790),(902,880),(910,962)]):
            d.line(P,fill=255,width=20,joint='curve');dw.line(P,fill=255,width=9,joint='curve');x,y=P[-1];shape([(x-15,y),(x+15,y),(x+20,y+34),(x+44,y+138),(x+16,y+146),(x-12,y+142),(x-42,y+134),(x-20,y+34)],7);tass.append((x,y))
    if S==14:
        # an old thorn in a hedge, leaning, with the buds showing pale on every twig, and the people who came to look
        tips=[]
        for a,l,w in((1.95,250,56),(1.35,215,44),(2.5,170,34)): branch(d,770,800,a,l,w,rr,tips,.02 if a>1.5 else -.02)
        d.polygon([(690,985),(728,890),(735,780),(790,770),(822,880),(872,990)],fill=255)
        for x,y in tips:
            for _ in range(1 if rr.random()<.55 else 0):
                q=rr.uniform(2.2,4.2);x2,y2=x+rr.uniform(-4,4),y+rr.uniform(-4,4);dw.ellipse([x2-q,y2-q*.8,x2+q,y2+q*.8],fill=255);d.ellipse([x2-q-2,y2-q*.8-2,x2+q+2,y2+q*.8+2],fill=255) if 0 else None
        for i in range(95):
            x=60+i*15.8+rr.uniform(-6,6);
            if 640<x<930: continue
            branch(d,x,985+rr.uniform(-12,10),1.57+rr.uniform(-.5,.5),rr.uniform(26,46),6,rr)
        for x,y,h,f in((1130,1075,235,-1),(1215,1085,215,-1),(1318,1070,240,-1),(455,1085,225,1),(372,1070,200,1)):
            d.polygon([(x-h*.17,y),(x-h*.13,y-h*.45),(x-h*.12,y-h*.76),(x+h*.11,y-h*.77),(x+h*.15,y-h*.42),(x+h*.19,y)],fill=255);d.ellipse([x-h*.075+f*4,y-h*.97,x+h*.075+f*4,y-h*.76],fill=255);d.polygon([(x-h*.14+f*4,y-h*.90),(x+h*.14+f*4,y-h*.92),(x+h*.075+f*4,y-h*1.01),(x-h*.075+f*4,y-h*1.0)],fill=255)
        x,y=1060,985;dw.ellipse([x-24,y-26,x+24,y+26],fill=255);d.rectangle([x-13,y-19,x+13,y+19],outline=255,width=5);d.line([x-13,y-19,x,y-34,x+13,y-19],fill=255,width=5);d.line([x,y-34,1108,y-70],fill=255,width=8)
    if S==15:
        # the oak, and the dead going round it with joined hands
        tips=[]
        for a,l,w in((2.35,215,70),(1.80,235,78),(1.25,225,72),(.70,205,60)): branch(d,800+math.cos(a)*40,640,a,l,w,rr,tips,0)
        d.polygon([(590,985),(668,925),(702,830),(706,690),(745,600),(858,600),(894,700),(900,835),(938,930),(1020,985)],fill=255)
        for i in range(46):
            t=rr.random();x=715+rr.random()*165;y=640+t*270;dw.line([x,y,x+rr.uniform(-6,6),y+rr.uniform(18,46)],fill=255,width=3)
        P=[(250,1010,1.0,-.12),(455,1065,1.08,.10),(675,1100,1.14,-.07),(925,1100,1.14,.08),(1145,1065,1.08,-.10),(1350,1010,1.0,.12)];hands=[]
        for n,(x,y,k,t) in enumerate(P):
            up=1 if n%2 else 0;R2=lambda a,b:(x+(a*math.cos(t)-b*math.sin(t))*k,y+(a*math.sin(t)+b*math.cos(t))*k)
            bone=lambda p,q,w:(d.line([p,q],fill=255,width=int((w+7)*k)),dw.line([p,q],fill=255,width=int(w*k)),[dw.ellipse([c[0]-w*.75*k,c[1]-w*.75*k,c[0]+w*.75*k,c[1]+w*.75*k],fill=255) for c in(p,q)])
            hip=R2(0,-108);sh=R2(0,-196)
            for (kx,ky,fx,fy) in(((-30,-62,-22,-4),(38,-74,54,-22)) if up else ((30,-62,24,-4),(-38,-74,-56,-24))): bone(R2(0+(8 if kx>0 else -8),-106),R2(kx,ky),7);bone(R2(kx,ky),R2(fx,fy),6);bone(R2(fx,fy),R2(fx+(14 if kx>0 else -14),fy+3),5)
            bone(hip,sh,7)
            for j in range(5):
                yy1=-188+j*13;ww=30-abs(j-1.5)*3;d.line([R2(-ww,yy1+7),R2(0,yy1),R2(ww,yy1+7)],fill=255,width=int(13*k));
            for j in range(5):
                yy1=-188+j*13;ww=30-abs(j-1.5)*3;dw.line([R2(-ww,yy1+7),R2(0,yy1),R2(ww,yy1+7)],fill=255,width=int(6*k))
            bone(R2(-15,-110),R2(15,-110),10)
            for sd in(-1,1):
                el=R2(sd*52,-176);ha=R2(sd*96,-198-12*up);bone(R2(sd*27,-192),el,6);bone(el,ha,5);hands.append(ha)
            c=R2(0,-232);r=22*k;d.ellipse([c[0]-r-5,c[1]-r-6,c[0]+r+5,c[1]+r+4],fill=255);dw.ellipse([c[0]-r,c[1]-r,c[0]+r,c[1]+r*.8],fill=255);j0=R2(0,-213);d.rectangle([j0[0]-15*k,j0[1]-9*k,j0[0]+15*k,j0[1]+9*k],fill=255);dw.rectangle([j0[0]-12*k,j0[1]-8*k,j0[0]+12*k,j0[1]+6*k],fill=255);FACE.append((c,j0,k))
        for a,b in zip(hands[1::2],hands[2::2]): d.line([a,b],fill=255,width=11);dw.line([a,b],fill=255,width=5)
    if S==41:
        # Gloddaeth Wood: a man up an oak with his gun, and what came through the wood and looked at him. No faces, only its eyes
        for x,y,h,w in((800,900,900,30),(930,880,860,22),(1420,905,900,34),(1520,930,900,40),(1290,885,860,20),(690,880,820,18)):
            px,py=x,y;a=1.57+rr.uniform(-.05,.05)
            for i in range(9):
                a+=rr.uniform(-.05,.05);nx2,ny2=px+math.cos(a)*h/9,py-math.sin(a)*h/9;d.line([px,py,nx2,ny2],fill=255,width=int(w*(1-.06*i)));px,py=nx2,ny2
                if i>=3 and rr.random()<.7: branch(d,px,py,a+rr.choice([-1,1])*rr.uniform(.6,1.1),110,w*.35,rr)
        tips=[]
        for a,l,w in((2.3,190,66),(1.75,230,72),(1.2,180,54)): branch(d,330+math.cos(a)*40,520,a,l,w,rr,tips,0)
        d.polygon([(110,1010),(196,945),(232,840),(238,640),(270,470),(400,470),(428,640),(436,850),(476,945),(560,1010)],fill=255)
        d.line([(380,560),(500,532),(640,520),(760,496)],fill=255,width=46,joint='curve');d.line([(740,498),(850,452),(930,440)],fill=255,width=22,joint='curve');branch(d,860,450,.5,90,14,rr);branch(d,700,505,-.35,80,12,rr)
        for i in range(60):
            t=rr.random();x=250+rr.random()*165;y=520+t*400;dw.line([x,y,x+rr.uniform(-6,6),y+rr.uniform(18,50)],fill=255,width=3)
        for i in range(14): x=440+rr.random()*280;dw.line([x,540-(x-440)*.11,x+rr.uniform(20,44),537-(x-440)*.11],fill=255,width=3)
        FG=Image.new('L',(W,H));fg=ImageDraw.Draw(FG);limb=lambda P,w:(fg.line(P,fill=255,width=w,joint='curve'),[fg.ellipse([q[0]-w/2,q[1]-w/2,q[0]+w/2,q[1]+w/2],fill=255) for q in P])
        # the man, sitting on the bough with his back to the trunk
        fg.polygon([(486,508),(470,440),(476,376),(506,356),(546,362),(562,410),(566,506)],fill=255);limb([(540,498),(628,486),(640,590),(662,596)],34);limb([(528,500),(606,494),(604,604),(628,612)],32)
        fg.ellipse([500,300,552,364],fill=255);fg.polygon([(484,318),(572,318),(560,306),(552,272),(504,272),(494,306)],fill=255);limb([(540,384),(596,424),(652,410)],24);limb([(520,392),(560,440),(606,430)],22)
        fg.line([(548,452),(800,366)],fill=255,width=11);fg.polygon([(500,484),(556,440),(566,458),(516,506)],fill=255)
        # and it, down on its haunches, thin, with its hands on the ground
        limb([(1106,790),(1086,868),(1120,940)],58);limb([(1106,800),(1078,860)],74);limb([(1110,930),(1214,850),(1196,1010),(1150,1026)],36);limb([(1090,934),(1010,846),(1036,1004),(990,1022)],38)
        limb([(1120,796),(1190,872),(1184,1000),(1200,1018)],22);limb([(1078,800),(966,876),(956,1000),(930,1020)],22);[limb([(930,1016),(904+i*12,1036)],7) for i in range(4)];[limb([(1200,1014),(1194+i*13,1036)],7) for i in range(4)]
        limb([(1092,790),(1066,734)],34);fg.ellipse([1004,640,1104,762],fill=255);fg.polygon([(1012,720),(1030,782),(1064,784),(1092,730)],fill=255)
        fm=np.asarray(FG)>0
    if S==4:
        for _ in range(330):
            t0=rr.random();x=IVY[V]+rr.gauss(0,26)*(1.7-t0)+t0*18;y=760-t0*330+rr.gauss(0,14);xi,yi=int(min(W-1,max(0,x))),int(min(H-1,max(0,y)))
            if M[yi,xi]!=2: continue
            q=rr.uniform(5,9);d.polygon([(x+q*math.cos(k*1.2566+rr.uniform(-.2,.2)),y+q*math.sin(k*1.2566)) for k in range(5)],fill=255)
    G1=np.where(M==1)
    for _ in range(0 if not len(G1[0]) else 60 if S==2 else 0 if S in(29,31,34,35,36,40) else 130):
        k=rr.randrange(len(G1[0]));y,x=G1[0][k],G1[1][k]
        if Z[y,x]>17: continue
        s=min(1.5,10/max(3,Z[y,x]))
        for i in range(rr.randint(3,6)): d.line([x+i*4*s,y,x+i*4*s+rr.uniform(-9,9)*s,y-rr.uniform(12,30)*s],fill=255,width=3)
    if S==11:
        # the two who were watching: living men, so they have hats, hair and small eyes
        for x,y,k in((1240,690,1.),(1409,712,.94)):
            q=lambda P:[(x+a*k,y+b*k) for a,b in P]
            dw.ellipse([x-37*k,y-38*k,x+35*k,y+52*k],fill=255)
            d.polygon(q([(-40,-34),(-47,6),(-44,40),(-33,44),(-34,10),(-30,-20),(28,-22),(33,10),(33,46),(46,42),(48,2),(42,-34)]),fill=255)
            for P in([(-74,-30),(-40,-40),(40,-44),(76,-38),(44,-24),(-38,-20),(-74,-30)],[(-34,-38),(-27,-92),(26,-96),(36,-42)]): dw.line(q(P),fill=255,width=11,joint='curve')
            d.polygon(q([(-74,-30),(-40,-40),(40,-44),(76,-38),(44,-24),(-38,-20)]),fill=255);d.polygon(q([(-34,-38),(-27,-92),(26,-96),(36,-42)]),fill=255)
            for a in(-15,15): d.ellipse([x+(a-4.5)*k,y-7*k,x+(a+4.5)*k,y+3.5*k],fill=255);d.line(q([(a-10,-13+(3 if a<0 else -3)),(a+10,-13+(-3 if a<0 else 3))]),fill=255,width=4)
            d.line(q([(1,-2),(-4,14),(4,16)]),fill=255,width=3);d.ellipse([x-6*k,y+24*k,x+7*k,y+38*k],fill=255)
    if S in(20,21,23,24,26,27,28,29,31): ink=ink if S in(29,31) else np.where(M==8,(tri(rock,15)<np.clip((dark-.70)*1.0,0,.17)),ink);ink|=(M==3)|(M==7);e8=binary_dilation(M==8,iterations=5)&(M!=8);ink=np.where(e8,True,ink)
    if S==18:
        # the stone is left pale, and two gibbets and a date are cut into it. The irons hang empty
        ink=np.where(M==8,(tri(rock,14)<np.clip(dark-.42,0,.55))|(noise(R,9,2)>.86),ink)
        F=Image.new('L',(W,H));df=ImageDraw.Draw(F);ys,xs=np.where(M==8);x0,x1,y0,y1=np.percentile(xs,1),np.percentile(xs,99),np.percentile(ys,1),np.percentile(ys,99);q=lambda u,v:(x0+u*(x1-x0),y0+v*(y1-y0))
        def cutl(P,k): df.line([q(*c) for c in P],fill=255,width=k,joint='curve')
        for u,s in((.12,1),(.88,-1)):
            cutl([(u,.90),(u+.004,.12)],15);cutl([(u-.02*s,.13),(u+.20*s,.15)],14);cutl([(u,.32),(u+.09*s,.15)],10);cutl([(u+.17*s,.15),(u+.17*s,.33)],7);cutl([(u-.06,.91),(u+.06,.90)],12)
        g=lambda P:cutl([(.375+a*.24,.46+b*.38) for a,b in P],11)
        g([(.04,.16),(.10,.02),(.10,1)]);g([(.45,.04),(.33,.18),(.25,.48),(.25,.78),(.33,.98),(.43,.92),(.46,.70),(.39,.52),(.27,.62)]);g([(.74,.42),(.59,.45),(.56,.22),(.65,.02),(.77,.10),(.78,.40),(.72,.78),(.60,1)]);g([(.90,.08),(1.04,.02),(1.10,.24),(.98,.46),(1.12,.66),(1.06,.94),(.88,.98)])
        ink|=np.asarray(F)>0
        ys,xs=np.where(M==7);tip=xs.min();ty=int(np.median(ys[xs<tip+25]));cx,cy=tip+34,ty+22;d.line([cx,cy,cx,cy+62],fill=255,width=6);cy+=60
        for r0,r1,h0 in((26,26,0),(40,44,92),(38,34,176),(24,22,250)): d.ellipse([cx-r0,cy+h0-9,cx+r1,cy+h0+9],outline=255,width=6)
        for a in(-1,-.38,.38,1): d.line([(cx,cy-24),(cx+a*26,cy),(cx+a*42,cy+92),(cx+a*36,cy+176),(cx+a*23,cy+250)],fill=255,width=6,joint='curve')
        for i in range(46):
            x=70+i*33+rr.uniform(-12,12);
            for j in range(4): d.line([x+j*5,1090+rr.uniform(-8,8),x+j*5+rr.uniform(-16,16),1090-rr.uniform(25,75)],fill=255,width=4)
    if S==22:
        # what the spirits left on the bricks: the world in two halves, and a coach and four. The bricks themselves are only their joints
        ys,xs=np.where(M==8);x0,x1=int(np.percentile(xs,.5)),int(np.percentile(xs,99.5));F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
        for k,y in enumerate(range(0,H,46)):
            df.line([x0,y+rr.uniform(-2,2),x1,y+rr.uniform(-2,2)],fill=255,width=6)
            for x in range(x0-60+(k%2)*56,x1,112): df.line([x,y,x+rr.uniform(-2,2),y+46],fill=255,width=6)
        vg=np.clip(np.hypot((xx-(x0+x1)/2)/760,(yy-420)/640)-.42,0,.5);ink=np.where(M==8,(np.asarray(F)>0)|(tri(rock,13)<vg*1.1),ink);ink&=~(M==5);ink|=(M==7)|(M==3)
        F=Image.new('L',(W,H));df=ImageDraw.Draw(F);Wh=Image.new('L',(W,H));dh=ImageDraw.Draw(Wh);cx=(x0+x1)//2;r=150
        LAND=[[(-60,-70),(-20,-98),(26,-92),(44,-60),(18,-30),(-4,-6),(-26,-24),(-52,-40)],[(2,0),(40,10),(56,40),(30,84),(10,104),(2,60),(-10,26)]],[[(-62,-52),(-18,-96),(48,-88),(104,-50),(92,-8),(60,4),(40,-14),(10,-28),(-36,-30)],[(-70,-20),(-22,-22),(6,2),(-6,40),(-30,84),(-48,46),(-60,10)],[(58,44),(96,40),(88,74),(56,72)]]
        for s,L2 in zip((-1,1),LAND):
            c=(cx+s*(r+4),232);dh.ellipse([c[0]-r,c[1]-r,c[0]+r,c[1]+r],fill=255);df.ellipse([c[0]-r,c[1]-r,c[0]+r,c[1]+r],outline=255,width=8)
            for k in(.36,.72): df.ellipse([c[0]-r*k,c[1]-r,c[0]+r*k,c[1]+r],outline=255,width=3)
            for k in(-.62,-.32,0,.32,.62): e=r*(1-k*k)**.5;df.line([c[0]-e,c[1]+k*r,c[0]+e,c[1]+k*r],fill=255,width=3)
            for P in L2: df.polygon([(c[0]+a+rr.uniform(-4,4),c[1]+b+rr.uniform(-4,4)) for a,b in P],fill=255)
        ox,oy=cx+150,520
        dh.rounded_rectangle([ox-10,oy-92,ox+200,oy+20],30,fill=255);df.rounded_rectangle([ox-6,oy-88,ox+196,oy+10],26,outline=255,width=8);df.line([ox+2,oy-40,ox+190,oy-40],fill=255,width=5)
        for a in(30,112): df.rectangle([ox+a,oy-76,ox+a+50,oy-42],fill=255);dh.ellipse([ox+a+15,oy-74,ox+a+36,oy-46],fill=0)
        for a,b in((22,34),(168,44)):
            q=(ox+a,oy+20);df.ellipse([q[0]-b,q[1]-b,q[0]+b,q[1]+b],outline=255,width=8)
            for k in range(8): df.line([q[0],q[1],q[0]+b*math.cos(k*.785),q[1]+b*math.sin(k*.785)],fill=255,width=4)
        df.ellipse([ox-34,oy-118,ox-10,oy-94],fill=255);df.polygon([(ox-44,oy-40),(ox-2,oy-40),(ox-8,oy-96),(ox-34,oy-96)],fill=255);df.line([ox-24,oy-76,ox-120,oy-120],fill=255,width=4)
        for k in range(4):
            hx,hy=ox-110-(k//2)*165-(k%2)*34,oy-8+(k%2)*10
            df.ellipse([hx-62,hy-40,hx+36,hy+4],fill=255);df.polygon([(hx-40,hy-30),(hx-64,hy-22),(hx-96,hy-72),(hx-74,hy-82)],fill=255);df.polygon([(hx-74,hy-84),(hx-94,hy-76),(hx-124,hy-50),(hx-114,hy-40),(hx-86,hy-54)],fill=255)
            for a,b in((-50,-84),(-40,-58),(16,40),(26,4)): df.line([(hx+a,hy-8),(hx+(a+b)/2-6,hy+22),(hx+b,hy+44)],fill=255,width=9,joint='curve')
            df.line([(hx+34,hy-28),(hx+58,hy-14),(hx+62,hy+8)],fill=255,width=7)
        df.line([ox,oy-14,ox-300,oy-16],fill=255,width=4)
        ink&=~(np.asarray(Wh)>0);ink|=np.asarray(F)>0
        # the fire
        Fl=Image.new('L',(W,H));dl=ImageDraw.Draw(Fl)
        for i in range(9):
            x=cx-150+i*36;h0=rr.uniform(70,170)*(1-abs(i-4)/7);dl.polygon([(x-20,1050),(x-12,1050-h0*.5),(x+rr.uniform(-10,12),1050-h0),(x+14,1050-h0*.45),(x+20,1050)],fill=255)
        ink&=~(np.asarray(Fl)>0)
    if S==26:
        # the boy, and the mist he came out of, cut by hand: bare paper for him, and his hair left as strands
        X,Y=1105,430;P=lambda L:[(X+a,Y+b) for a,b in L]
        # no legs and no feet: below the coat he's still mist, in strands that go back along the floor to the hearth
        dw.polygon(P([(-15,52),(15,52),(24,84),(62,102),(80,150),(94,236),(98,306),(86,330),(72,312),(66,236),(60,200),(64,300),(-64,300),(-60,200),(-66,236),(-72,312),(-86,330),(-98,306),(-94,236),(-80,150),(-62,102),(-24,84)]),fill=255)
        for i in range(15):
            u=-1+i/7;x0=X+u*58;L=[(x0-t*t*(.7+1.25*(14-i))*.17-16*np.sin(t*.55+i*1.1)*t/12,Y+292+t*(15.5+1.2*np.sin(i*2.1))) for t in np.linspace(0,14,24)]
            for q in range(23): dw.line([L[q],L[q+1]],fill=255,width=max(3,int(13-q*.45)))
        dw.ellipse([X-37,Y-52,X+37,Y+66],fill=255)
        for i in range(17):
            u=-1+i/8;dw.line(P([(u*14,-74+8*u*u),(u*38,-62+16*u*u),(u*49,-24+14*abs(u)),(u*47,4+10*abs(u))] if abs(u)>.55 else [(u*14,-74+8*u*u),(u*36,-58),(u*40,-30+8*np.sin(i*2.))]),fill=255,width=6,joint='curve')
        F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
        for i in range(9):
            u=-1+i/4;df.line(P([(u*22,-58),(u*34,-26+6*np.sin(i*2.3))]),fill=255,width=4)
        for a in(-15,15): df.ellipse([X+a-7,Y-4,X+a+7,Y+8],fill=255)
        for i in range(7): df.line(P([(18+i*2,12+i*7),(33-i*1.6,8+i*7)]),fill=255,width=3)
        df.line(P([(-22,86),(0,126),(22,86)]),fill=255,width=5);df.line(P([(0,128),(0,296)]),fill=255,width=4)
        for i in range(16): df.line(P([(26+3*np.sin(i),120+i*11),(56,112+i*11)]),fill=255,width=3)
        for s0 in(-1,1): df.line(P([(s0*60,204),(s0*56,142)]),fill=255,width=5)
        ink=(ink&~(np.asarray(white)>0))|(np.asarray(F)>0);white=Image.new('L',(W,H));dw=ImageDraw.Draw(white)
    if S==20:
        for (x,y),k in PIG: d.ellipse([x-k,y-k,x+k,y+k],fill=255)
    if S==19:
        # the eyes, left as bare paper in the black of its head, and the hoops of the two pails
        ex,ey=EYES
        for a in(-1,1): dw.ellipse([ex+a*25-13,ey-10,ex+a*25+13,ey+11],fill=255);d.ellipse([ex+a*25-4,ey-4,ex+a*25+4,ey+5],fill=255)
    if S==8: ink|=np.asarray(A)>0;ink&=~(np.asarray(white)>0)
    elif S in(12,14,15,41):
        ink|=np.asarray(A)>0;ink&=~(np.asarray(white)>0)
        if S==12:
            F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
            for i in range(70):
                x=rr.uniform(620,1005);y=rr.uniform(600,668);df.line([x,y,x+rr.uniform(-5,8),min(674,y+rr.uniform(16,40))],fill=255,width=4)
            for i in range(26):
                x=rr.uniform(960,1012);y=rr.uniform(516,660);df.line([x,y,x+22,y+rr.uniform(4,14)],fill=255,width=5)
            for i in range(60):
                x=rr.uniform(450,600);y=560+(x-420)*.09;df.line([x,y,x+3,y+rr.uniform(10,30)],fill=255,width=4)
            for i in range(16): y=490+i*9;df.line([362+abs(i-8),y,386+rr.uniform(0,12),y+3],fill=255,width=4)
            df.line([(420,466),(436,522),(434,592),(410,650)],fill=255,width=6)
            for P in late2: df.line(P,fill=255,width=17,joint='curve')
            for x,y in tass:
                df.line([x-20,y+34,x+20,y+34],fill=255,width=9)
                for i in range(7): df.line([x-15+i*5,y+40,x-34+i*11.5,y+132],fill=255,width=3)
            G2=Image.new('L',(W,H));dg=ImageDraw.Draw(G2)
            for P in late2: dg.line(P,fill=255,width=5,joint='curve')
            ink|=np.asarray(F)>0;ink&=~(np.asarray(G2)>0)
        if S==41:
            ink&=~(binary_dilation(fm,iterations=13)&~fm);ink|=fm;F=Image.new('L',(W,H));df=ImageDraw.Draw(F);ex,ey=1040,700
            for q in(-1,1):
                x=ex+q*21;df.polygon([(x-13,ey+3-q*4),(x-3,ey-9),(x+10,ey-6+q*3),(x+13,ey+2+q*4),(x+2,ey+9),(x-9,ey+8)],fill=255)
            for (x0,y0,x1,y1) in((1100,836,1122,846),(1098,858,1124,868),(1096,880,1122,890),(1062,836,1084,844),(1060,858,1082,866)): df.line([x0,y0,x1,y1],fill=255,width=4)
            df.line([(1206,866),(1192,990)],fill=255,width=4);df.line([(1022,866),(1040,980)],fill=255,width=4)
            ink&=~(np.asarray(F)>0)
        if S==15:
            F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
            for c,j0,k in FACE:
                for a in(-11,11): df.ellipse([c[0]+(a*.82-6.5)*k,c[1]-9*k,c[0]+(a*.82+6.5)*k,c[1]+6*k],fill=255)
                df.polygon([(c[0],c[1]+8*k),(c[0]-4*k,c[1]+16*k),(c[0]+4*k,c[1]+16*k)],fill=255);df.line([j0[0]-9*k,j0[1]-1,j0[0]+9*k,j0[1]-1],fill=255,width=3)
                for a in(-6,0,6): df.line([j0[0]+a*k,j0[1]-5*k,j0[0]+a*k,j0[1]+4*k],fill=255,width=2)
            ink|=np.asarray(F)>0
    else: ink&=~(np.asarray(white)>0);ink|=np.asarray(A)>0
    if S in(27,28,29,31):
        # faces, folds and hair, cut by hand: a living face that is modelled comes out as a skull
        F=Image.new('L',(W,H));df=ImageDraw.Draw(F);Wh=Image.new('L',(W,H));dh=ImageDraw.Draw(Wh)
        bl=lambda P,k=5: df.line(P,fill=255,width=k,joint='curve');wh=lambda P,k=5: dh.line(P,fill=255,width=k,joint='curve')
        dot=lambda d0,x,y,a,b=None: d0.ellipse([x-a,y-(b or a),x+a,y+(b or a)],fill=255)
        if S==27:
            x,y=884,325;dot(dh,x,y+4,58,74);dh.polygon([(845,400),(930,400),(965,600),(985,640),(850,640),(830,560),(812,450)],fill=255)
            # a living woman, with long black hair, smiling as widely as she can
            HA=[(x-6,y-76),(x-44,y-62),(x-64,y-22),(x-66,y+34),(x-72,y+96),(x-58,y+150),(x-46,y+96),(x-46,y+30),(x-40,y-18),(x-14,y-44),(x+16,y-46),(x+40,y-20),(x+46,y+30),(x+48,y+92),(x+76,y+160),(x+150,y+176),(x+96,y+120),(x+170,y+112),(x+92,y+66),(x+150,y+40),(x+72,y+10),(x+60,y-34),(x+36,y-66)]
            df.polygon(HA,fill=255)
            for P in([(x-30,y-62),(x-52,y-20),(x-56,y+40)],[(x+34,y-54),(x+56,y-8),(x+60,y+60),(x+104,y+150)],[(x+66,y+40),(x+112,y+88)]): wh(P,3)
            for a in(-20,20):
                df.polygon([(x+a-13,y-11),(x+a-4,y-17),(x+a+6,y-17),(x+a+13,y-11),(x+a+5,y-6),(x+a-5,y-6)],fill=255);bl([(x+a-14,y-25-(2 if a<0 else -1)),(x+a,y-31),(x+a+14,y-25+(-1 if a<0 else 2))],3)
            bl([(x,y-10),(x-5,y+7),(x+4,y+8)],3);bl([(x-34,y+54),(x-18,y+70),(x,y+75),(x+18,y+70),(x+34,y+54)],4)
            GR=[(x-40,y+8),(x-20,y+14),(x,y+16),(x+20,y+14),(x+40,y+8),(x+33,y+37),(x+17,y+50),(x,y+54),(x-17,y+50),(x-33,y+37)];df.polygon(GR,fill=255)
            TT=[[x+a-5.4,y+b,x+a+5.4,y+b+c] for a,b,c in((-28.5,14.5,15),(-14.5,18.5,21),(0,20,23),(14.5,18.5,21),(28.5,14.5,15))]
            for P in([(840,420),(826,480),(838,560),(860,650)],[(880,425),(872,520),(890,640)],[(930,420),(942,520),(972,640)],[(900,700),(980,800),(1060,850)],[(950,680),(1030,780),(1120,850)],[(690,505),(760,512),(830,500)],[(700,530),(780,540)]): bl(P,5)
            for i in range(4): bl([(1010+i*40,585+i*14),(1060+i*38,625+i*12)],4)
            wh([(196,520),(300,560),(430,520),(520,478)],5);dot(dh,276,440,9,8);dot(df,278,441,4)
            for i in range(9): u=i/8;wh([(352+u*110,392+u*150),(385+u*110,398+u*140)],5)
            for i in range(4): wh([(1190+i*14,570+i*13),(1290,572+i*16),(1370,640+i*10)],4)
        if S==28:
            ys,xs=np.where(M==8);top=ys.min();x=int(np.median(xs[ys<top+90]));k=(ys.max()-top)/640;q=lambda P:[(x+a*k,top+b*k) for a,b in P]
            df.polygon(q([(-64,52),(-58,22),(-20,2),(26,2),(58,20),(66,52),(30,44),(-30,44)]),fill=255)
            for a in(-19,19): dot(df,x+a*k,top+70*k,4*k);bl(q([(a-6,82),(a+6,82)]),2)
            bl(q([(-30,58),(-10,56)]),4);bl(q([(10,56),(30,58)]),4);bl(q([(-2,72),(-10,94),(6,96)]),4);bl(q([(-20,108),(-6,113),(10,112),(24,102)]),4);bl(q([(-26,92),(-31,104),(-27,116)]),3);bl(q([(29,90),(34,103),(29,116)]),3);[bl(q([(c,120+abs(c)*-.1),(c+2,127-abs(c)*.2)]),2) for c in range(-24,28,6)]
            bl(q([(-30,150),(0,205),(30,150)]),6);bl(q([(0,205),(0,352)]),5);bl(q([(-72,352),(72,352)]),7);bl(q([(0,356),(4,600)]),6)
            for b in(236,276,316): dot(df,x+12*k,top+b*k,4.5*k)
            for s0 in(-1,1): bl(q([(s0*30,150),(s0*46,178),(s0*18,214)]),5);bl(q([(s0*78,180),(s0*74,270),(s0*70,345)]),5);bl(q([(s0*30,392),(s0*36,470),(s0*34,570)]),4)
        if S==29:
            c=(1000,570);u=(-.78,.62);v=(.62,.78);at=lambda a,b:(c[0]+u[0]*a+v[0]*b,c[1]+u[1]*a+v[1]*b)
            for b in(-13,12): e=at(3,b);dot(df,e[0],e[1],3.6);bl([at(12,b-7),at(13,b+6)],3)
            e=at(-19,0);dot(df,e[0],e[1],6.5,8);bl([at(2,0),at(-7,3)],3)
            df.polygon([at(16,-36),at(30,-24),at(40,0),at(30,24),at(16,35),at(20,12),at(14,0),at(20,-14)],fill=255)
            for b in(-20,-8,4,16): bl([at(30,b),at(62,b*1.5-4)],5)
            bl([(1050,540),(1100,500),(1195,418)],5);bl([(1178,372),(1216,432)],7);bl([(1040,500),(1072,520),(1078,560)],4)
            for a in(0,1,2): dot(df,1092+a*30,522-a*27,4.5)
            bl([(1232,392),(1300,352)],4);bl([(1300,298),(1322,268)],6);bl([(1378,360),(1384,404)],6);bl([(925,490),(938,524)],5);bl([(1010,640),(1008,662)],4)
            for x in(222,460):
                for s0 in(-1,1):
                    wh([(x+s0*66,735),(x+s0*50,800),(x+s0*20,900)],5)
                    for j in range(4): wh([(x+s0*(10+j*15),955),(x+s0*(16+j*30),1090-j*4)],4)
                wh([(x-52,918),(x,930),(x+52,918)],5);wh([(x-26,700),(x,708),(x+26,700)],5)
                for j in range(3): wh([(x-30+j*8,640+j*14),(x,628+j*16),(x+30-j*8,640+j*14)],4)
        if S==31:
            bl([(318,640),(334,652),(354,652),(368,642)],6)
            for a,b in((322,650),(334,658),(348,660),(361,653)): bl([(a,b),(a-2,b+9)],3)
            bl([(300,634),(312,622),(330,616)],5);bl([(428,640),(446,652),(462,652)],5);bl([(392,622),(402,632),(412,622)],4)
            df.polygon([(268,744),(248,700),(262,662),(292,636),(306,634),(300,662),(312,690),(300,716),(322,744),(330,772),(296,768)],fill=255)
            for i in range(5): wh([(262+i*9,690+i*2),(276+i*8,722+i*6),(300+i*5,750+i*4)],3)
            bl([(330,776),(400,762),(452,732),(486,716)],6)
            bl([(180,758),(168,800),(190,840),(300,856),(420,840),(500,800)],6)
            for P in([(520,770),(620,800),(760,790)],[(560,850),(700,880),(860,850),(980,868)],[(820,760),(900,820),(1040,806)],[(1060,770),(1120,830),(1260,820)],[(1300,760),(1330,850),(1440,880)],[(1440,740),(1430,800),(1470,850)],[(200,910),(420,926),(700,914),(1000,930),(1300,916),(1530,924)]): bl(P,5)
            for a,b in((262,556),(306,600),(342,598),(378,590)): bl([(a-6,b-10),(a+5,b-12)],3)
        ink&=~(np.asarray(Wh)>0);ink|=np.asarray(F)>0
        if S==27:
            T2=Image.new('L',(W,H));d2=ImageDraw.Draw(T2)
            for b in TT: d2.rounded_rectangle(b,3,fill=255)
            ink&=~(np.asarray(T2)>0)
    if S in(32,33,34,35,36,37,38):
        F=Image.new('L',(W,H));df=ImageDraw.Draw(F);Wh=Image.new('L',(W,H));dh=ImageDraw.Draw(Wh)
        bl=lambda P,k=5: df.line(P,fill=255,width=k,joint='curve');wh=lambda P,k=5: dh.line(P,fill=255,width=k,joint='curve')
        dot=lambda d0,x,y,a,b=None: d0.ellipse([x-a,y-(b or a),x+a,y+(b or a)],fill=255)
        edge=lambda: binary_dilation(M==8,iterations=5)&(M!=8)
        if S==32:
            # no moon that night. Bare trees at the side of the road, where it came from
            ink=np.where(sky,tri(yy+10*j1+20*(cl-.5),13)<np.clip(.30+.45*top+.25*(cl-.5),.1,.8),ink)
            ink=np.where(M==2,tri(rock,14)<np.clip(np.where(Z>9.2,.30,(dark-.45)*1.2),0,.6),ink);ink|=binary_dilation(M==2,iterations=4)&(M!=2)&(Z>8.7)|(binary_dilation((M==2)&(Z<9.2),iterations=5)&~((M==2)&(Z<9.2))&(M!=7)&(M!=8))
            ink=np.where(M==8,tri(rock,14)<np.clip((dark-.6)*.9,0,.35),ink);ink|=edge();ink|=(M==7)
            for x,y,a,l,w0 in((1500,760,1.75,300,40),(1290,720,1.62,190,20),(330,560,1.45,210,24),(60,640,1.35,240,34)): branch(df,x,y,a,l,w0,rr,None,.0);df.polygon([(x-w0,y+w0*2.4),(x-w0*.5,y-w0*2),(x+w0*.5,y-w0*2),(x+w0,y+w0*2.4)],fill=255)
            for (x,y),r0 in(((497,428),17),((545,430),16)): dot(dh,x,y,r0,r0*.92)
            wh([(904,386),(800,372),(700,430),(610,520),(520,610),(455,700),(420,790)],13)
            for i in range(26):
                a=-2.6+i*.17;x,y=608+88*math.cos(a),545+120*math.sin(a);wh([(x,y),(x+15*math.cos(a+.7),y+15*math.sin(a+.7))],4)
            for x0 in(0,1): wh([(1000+x0*46,470),(1010+x0*44,560)],4)
            late32=[(904,386),(800,372),(700,430),(610,520),(520,610),(455,700),(420,790)]
            ink|=(np.asarray(F)>0)&sky;ink&=~(np.asarray(Wh)>0);F=Image.new('L',(W,H));df=ImageDraw.Draw(F);bl(late32,5)
            for x,y in((499,431),(546,433)): dot(df,x,y,4)
        if S==33:
            gx,gy=1000,640;gd=np.hypot(xx-gx,(yy-gy)*1.05)+8*j2;ray=tri(np.arctan2(yy-gy,xx-gx)*165+2.5*j2,9.5);far=np.clip((gd-120)/640,0,1)
            ink=np.where(sky,ray<np.clip(.10+1.0*far,.05,.90),ink);ink=np.where(M==1,ray<np.clip(.04+1.0*np.clip((gd-150)/560,0,1)+.25*(dark-.3),.02,.92),ink);ink=np.where(M==4,(noise(R,15,2)<np.clip(.25+.5*dark+.3*far,0,.94)),ink)
            ink=np.where(M==8,tri(rock,14)<np.clip((dark-.45)*.9,0,.5),ink);ink|=edge();ink|=(M==7);ink&=~(M==5)
            ys,xs=np.where((M==8)&(yy<480));x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();hx,hy=np.median(xs[ys<y0+90]),y0+78
            # the mirror: black and smooth, with one bend of light across it
            df.rounded_rectangle([hx-64,hy-34,hx+64,hy+42],32,fill=255)
            dh.polygon([(hx-50,hy-4),(hx-40,hy-20),(hx-8,hy-27),(hx+18,hy-27),(hx-14,hy-12),(hx-34,hy+8)],fill=255);wh([(hx-26,hy+30),(hx+18,hy+30),(hx+44,hy+16)],5)
            ink|=np.asarray(F)>0;ink&=~(np.asarray(Wh)>0);F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
            rim=(M==7)&(xx<720)&~(np.roll(M==7,-9,1)&np.roll(M==7,9,0));ink&=~rim;ink&=~(binary_dilation((M==7)&(xx<720),iterations=5)&(M!=7)&(np.roll(M==7,-0,1)|True)&(xx>250)&(np.roll(M==7,8,1)))
            bl([(hx,hy+92),(hx-2,hy+190)],4)
            for lx,ly,r0 in((1000,652,58),(905,690,40),(1092,690,40)): df.ellipse([lx-r0-6,ly-r0-6,lx+r0+6,ly+r0+6],fill=255)
            G2=Image.new('L',(W,H));dg=ImageDraw.Draw(G2)
            for lx,ly,r0 in((1000,652,58),(905,690,40),(1092,690,40)):
                dg.ellipse([lx-r0,ly-r0,lx+r0,ly+r0],fill=255)
                for i in range(20):
                    a=i*math.pi/10;dg.line([lx+math.cos(a)*(r0+14),ly+math.sin(a)*(r0+14),lx+math.cos(a)*(r0+40+14*(i%2)),ly+math.sin(a)*(r0+40+14*(i%2))],fill=255,width=6)
            ink|=np.asarray(F)>0;ink&=~(np.asarray(G2)>0);F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
        if S==34:
            gx,gy=888,600;gd=np.hypot(xx-gx,(yy-gy)*.86)+8*j2;far=np.clip((gd-230)/620,0,1)
            ink=np.where(M==2,(tri(rock,sp)<np.clip(.10+.72*far+.42*(dark-.45),.06,.92)),ink);ink=np.where(M==1,tri(yy+w*.6,14)<np.clip(.10+.72*far+.4*(dark-.3),.05,.90),ink);ink|=(M==3)|(M==7)
            X,Y,K2=888,520,1.32;P=lambda L:[(X+a*K2,Y+b*K2) for a,b in L]
            # from the waist up, thinning out to mist, and nothing under it
            dh.polygon(P([(-16,48),(16,48),(24,64),(56,78),(74,112),(80,168),(70,190),(56,150),(50,196),(-50,196),(-56,150),(-70,190),(-80,168),(-74,112),(-56,78),(-24,64)]),fill=255)
            Fg=np.asarray(Wh)>0;ms=np.clip((yy-(Y+92*K2))/(105*K2),0,1);Fg&=~((tri(yy+9*np.sin(xx/38.)+4*j2,15)<ms*1.02))
            hd=Image.new('L',(W,H));dq=ImageDraw.Draw(hd);dq.polygon(P([(-44,30),(-56,-6),(-54,-44),(-34,-74),(0,-86),(34,-74),(54,-44),(56,-6),(44,30),(20,54),(-20,54)]),fill=255)
            ink&=~(Fg|(np.asarray(hd)>0))
            # the bonnet, her hair coming out from under it, and a thin face
            df.polygon(P([(-31,8),(-36,-20),(-28,-46),(0,-57),(28,-46),(36,-20),(31,8),(20,34),(0,47),(-20,34)]),fill=255)
            G2=Image.new('L',(W,H));dg=ImageDraw.Draw(G2);dg.polygon(P([(-24,4),(-27,-20),(-18,-37),(0,-42),(18,-37),(27,-20),(24,4),(13,30),(0,40),(-13,30)]),fill=255)
            for q0 in([(-18,-44),(-31,-22),(-33,6),(-40,30)],[(19,-43),(31,-20),(32,8),(41,34)],[(-8,-50),(-24,-38)],[(8,-50),(23,-38)]): dg.line(P(q0),fill=255,width=4,joint='curve')
            ink|=np.asarray(F)>0;ink&=~(np.asarray(G2)>0);F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
            for a in(-36,-18,0,18,36): bl(P([(a*.9,-60+abs(a)*.25),(a*1.15,-80+abs(a)*.42)]),4)
            for a in(-11,11):
                df.polygon(P([(a-7,-9),(a-2,-13),(a+3,-13),(a+7,-9),(a+2,-6),(a-3,-6)]),fill=255);bl(P([(a-8,-19+(3 if a<0 else -2)),(a+8,-19+(-2 if a<0 else 3))]),4)
            bl(P([(1,-7),(-2,7),(3,9)]),3);bl(P([(-7,21),(0,19),(7,21)]),4);bl(P([(-15,12),(-10,26)]),3)
            bl(P([(-6,50),(-20,70),(-8,72),(0,52),(9,72),(20,69),(6,50)]),4);bl(P([(0,72),(0,120)]),4)
            for a in(-46,46): bl(P([(a,96),(a*1.12,130),(a*1.2,165)]),4)
            for a in(-24,24): bl(P([(a,86),(a*.8,130)]),3)
            ys,xs=np.where(M==7);ink=np.where(binary_dilation(M==7,iterations=7)&(M!=7)&(yy<ys.max()-6),False,ink)
            ex=xs[ys<ys.min()+70];G2=Image.new('L',(W,H));dg=ImageDraw.Draw(G2);dg.ellipse([ex.mean()+12,ys.min()+34,ex.mean()+27,ys.min()+48],fill=255);ink&=~(np.asarray(G2)>0)
        if S==35:
            gx,gy=1130,430;gd=np.hypot(xx-gx,(yy-gy))+7*j2;ray=tri(np.arctan2(yy-gy,xx-gx)*165+2*j2,9.5);far=np.clip((gd-150)/700,0,1)
            fd=np.hypot(xx-560,yy-850);far=np.minimum(far,np.clip((fd-60)/420,0,1))
            ink=np.where(M==2,(tri(rock,sp)<np.clip(.10+.80*far+.40*(dark-.5),.06,.93)),ink);ink=np.where((M==2)&(gd<330),ray<np.clip(.10+.6*far+.15,.05,.6),ink);ink=np.where(M==1,tri(yy+w*.6,14)<np.clip(.10+.7*far+.4*(dark-.3),.05,.9),ink)
            ink=np.where(M==8,tri(rock2,14)<np.clip((dark-.5)*.8,0,.4),ink);ink|=edge();ink|=(M==3)|(M==7);ink&=~(M==5)
            r0=165;df.ellipse([gx-r0-7,gy-r0-7,gx+r0+7,gy+r0+7],fill=255);dh.ellipse([gx-r0,gy-r0,gx+r0,gy+r0],fill=255);ink|=np.asarray(F)>0;ink&=~(np.asarray(Wh)>0);F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
            for x,y,k,t0 in((gx-88,gy+72,.86,.3),(gx+2,gy+96,1.0,-.2),(gx+92,gy+72,.86,.5)):
                q=lambda L:[(x+a*k,y+b*k) for a,b in L]
                df.polygon(q([(-26,0),(-22,-62),(-34,-88),(-22,-112),(22,-112),(34,-88),(22,-62),(26,0)]),fill=255);dot(df,x,y-134*k,25*k,27*k)
                for s0 in(-1,1):
                    e=(s0*(50),-92-14*s0*t0);bl(q([(s0*24,-100),e,(s0*(62),-134-24*s0*t0)]),int(12*k));dot(df,x+s0*62*k,y+(-138-24*s0*t0)*k,8*k);bl(q([(s0*13,-8),(s0*15,30)]),int(17*k));bl(q([(s0*13,30),(s0*26,32)]),int(10*k))
            ink|=np.asarray(F)>0;G2=Image.new('L',(W,H));dg=ImageDraw.Draw(G2)
            for x,y,k in((gx-88,gy+72,.86),(gx+2,gy+96,1.0),(gx+92,gy+72,.86)):
                for a in(-9,9): dg.ellipse([x+a*k-3.4,y-137*k-3.4,x+a*k+3.4,y-137*k+3.4],fill=255)
                dg.line([(x-15*k,y-104*k),(x-17*k,y-40*k)],fill=255,width=4)
            ink&=~(np.asarray(G2)>0);F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
        if S==36:
            # what light there is comes in at the window, and she takes it all
            gx,gy=430,420;gd=np.hypot(xx-gx,(yy-gy))+8*j2;far=np.clip((gd-150)/900,0,1)
            ink=np.where(M==2,(tri(yy+w*.5+.25*xx,12.5)<np.clip(.16+.74*far+.35*(dark-.5),.08,.92)),ink);ink=np.where(M==8,tri(rock2,14)<np.clip((dark-.5)*.8,0,.36),ink);ink|=edge();ink|=(M==7);ink&=~(M==5)
            K3=(M==7)&(xx>380)&(xx<965)&(yy>250)&(Z<7.3)&~((xx>800)&(yy>620));rz=(xx>400)&(xx<940)&(yy<1000)
            ink&=~(binary_dilation(K3,iterations=6)&~K3&(M!=7))
            top=int(np.where(K3.any(1))[0].min());hx=int(np.median(np.where(K3[top+40:top+90].any(0))[0]));hy=top+98
            q=lambda L:[(hx+a,hy+b) for a,b in L]
            # the edge of her hood and the folds, left as thin lines of paper
            for L in([(-60,120),(-86,260),(-112,470)],[(-20,130),(-30,300),(-44,500)],[(34,130),(48,300),(70,500)],[(66,110),(96,280),(130,470)],[(76,90),(130,150),(150,160)],[(-52,64),(-60,10),(-40,-48),(0,-70),(42,-50),(60,8),(52,66)]): wh(q(L),4)
            dh.polygon(q([(-34,-6),(-32,-34),(-16,-52),(4,-55),(24,-46),(36,-24),(34,4),(24,32),(6,48),(-10,44),(-26,24)]),fill=255)
            ink&=~(np.asarray(Wh)>0)
            for a in(-13,17):
                df.polygon(q([(a-10,-8),(a-3,-13),(a+4,-13),(a+10,-8),(a+3,-4),(a-4,-4)]),fill=255);bl(q([(a-11,-20),(a,-25),(a+11,-20)]),4)
            bl(q([(4,-6),(1,12),(7,15)]),3);bl(q([(-7,28),(3,31),(14,27)]),4);bl(q([(-3,25),(3,27),(9,25)]),3)
            # the hand
            hxs=np.where(K3&(xx>hx+120)&(yy<560));k9=np.argmax(hxs[1]-hxs[0]);tx,ty=int(hxs[1][k9]),int(hxs[0][k9]);G2=Image.new('L',(W,H));dg=ImageDraw.Draw(G2);r2=lambda L:[(tx+a-6,ty+b+6) for a,b in L]
            for L in([(-10,0),(14,-30),(4,-72)],[(18,-16),(34,-36),(28,-50)],[(24,-6),(42,-18),(40,-32)],[(0,0),(-14,-36)],[(0,0),(14,4)]): df.line(r2(L),fill=255,width=30,joint='curve')
            ink|=np.asarray(F)>0
            dg.polygon(r2([(-16,14),(-14,-14),(4,-26),(24,-20),(30,0),(18,18),(-2,24)]),fill=255)
            for L in([(8,-20),(14,-52),(4,-72)],[(18,-16),(34,-36),(28,-50)],[(24,-6),(42,-18),(40,-32)],[(-8,-16),(-14,-36)]): dg.line(r2(L),fill=255,width=10,joint='curve')
            ink&=~(np.asarray(G2)>0)
            # and Charlotte, with her hair down
            ys,xs=np.where((M==8)&(yy<640));t0=ys.min();xh=int(np.median(xs[ys<t0+60]));q=lambda L:[(xh+a,t0+b) for a,b in L]
            df.polygon(q([(-18,-4),(10,-10),(38,6),(48,50),(56,120),(66,190),(30,176),(22,110),(16,56),(2,26),(-16,14)]),fill=255)
            for L in([(20,10),(34,60),(46,150)],[(6,4),(26,50),(34,120)]): None
            dot(df,xh-20,t0+46,4);bl(q([(-30,32),(-14,30)]),3);df.ellipse([xh-30,t0+72,xh-18,t0+86],fill=255);bl(q([(-34,48),(-46,62),(-36,68)]),3)
        if S==37:
            # dusk: a little light left in the sky low down, and the valley going dark
            ink=np.where(sky,tri(yy+12*j1+22*(cl-.5),14)<np.clip(.10+.80*top-.05+.22*(cl-.5),.03,.85),ink)
            ink=np.where(M==1,tri(ground,sp+1)<np.clip(.34+.55*dark-.10*np.clip((Z-8)/14,0,1),.2,.93),ink);ink|=(M==1)&(cr<(dark-.5)*1.5)
            ink=np.where(M==6,tri(yy+6*j2+4*np.sin(xx/70),17)<np.clip(.16+.5*dark,0,.8),ink)
            ink=np.where(M==2,tri(rock,14)<np.clip((dark-.30)*1.1,0,.8),ink)
            ink|=binary_dilation(e,iterations=3)
            # the thorn, with a bird at the end of a branch, singing
            tips=[]
            for a,l,w0 in((1.15,250,46),(1.85,190,36),(.62,200,28)): branch(df,560,760,a,l,w0,rr,tips,-.012)
            df.polygon([(490,930),(520,850),(532,740),(590,730),(606,850),(660,940)],fill=255)
            rng=random.Random(5)
            for x,y in tips:
                if rng.random()<.8:
                    for _ in range(3): q1=rng.uniform(4,8);x2,y2=x+rng.uniform(-14,14),y+rng.uniform(-12,12);dot(df,x2,y2,q1,q1*.8)
            bl([(690,560),(800,500),(930,470),(1040,476)],15);bl([(930,470),(985,440),(1020,430)],7)
            ink|=np.asarray(F)>0;F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
            B=lambda L:[(985+a,425+b) for a,b in L]
            for d1,g2 in((dh,8),(df,0)):
                e2=g2;d1.ellipse([955-e2,360-e2,1050+e2,440+e2],fill=255);d1.ellipse([1012-e2,316-e2,1068+e2,374+e2],fill=255);d1.polygon(B([(-20-e2,-20),(-110-e2,34-e2),(-98,48+e2),(0,14+e2)]),fill=255);d1.polygon(B([(72,-92-e2),(118+e2,-112-e2),(76,-80)]),fill=255);d1.polygon(B([(74,-78),(112+e2,-74+e2),(70,-66+e2)]),fill=255)
            ink&=~(np.asarray(Wh)>0);G2=Image.new('L',(W,H));dg=ImageDraw.Draw(G2);dg.ellipse([1040,332,1050,342],fill=255);dg.line([(965,395),(1000,415),(1030,408)],fill=255,width=4);dg.line([(952,410),(985,430)],fill=255,width=4)
            bl([(995,435),(998,470)],5);bl([(1015,435),(1014,470)],5);ink|=np.asarray(F)>0;ink&=~(np.asarray(G2)>0);F=Image.new('L',(W,H));df=ImageDraw.Draw(F)
            ink&=~(binary_dilation((M==2)&(xx>850)&(yy>780),iterations=6)&(M==6));
        if S==38:
            # early evening in April: the light is behind him, low down
            gx,gy=560,520;gd=np.hypot(xx-gx,(yy-gy)*1.1)+8*j2;far=np.clip((gd-240)/900,0,1)
            ink=np.where(sky,tri(yy+10*j1+20*(cl-.5),14)<np.clip(.08+.95*far-.2*(cl>.6),.0,.75),ink);ink=np.where(M==1,tri(ground,sp+1)<np.clip(.10+.42*far+.45*(dark-.3),.05,.8),ink);ink=np.where((M==2),tri(rock,13)<np.clip(.40+.4*(dark-.4),.2,.75),ink)
            ink=np.where(M==8,tri(rock,14)<np.clip((dark-.35)*.95,.0,.55),ink);ink|=edge();ink|=(M==7)
            ys,xs=np.where((M==8)&(yy<560));t0=ys.min();xh=int(np.median(xs[ys<t0+50]));q=lambda L:[(xh+a,t0+b) for a,b in L]
            # his face under the brim, his coat open at the front, and his gaiters
            for a in(-13,13): dot(df,xh+a,t0+16,4);bl(q([(a-9,5),(a+9,5)]),3)
            bl(q([(0,18),(-4,34),(4,36)]),3);bl(q([(-13,50),(0,46),(13,50)]),4);bl(q([(-24,30),(-26,52),(-10,72),(10,72),(26,52),(24,30)]),4)
            bl(q([(-14,86),(-30,200),(-46,380)]),6);bl(q([(12,86),(20,200),(40,380)]),6)
            for i in range(7): bl(q([(-12-i*4,120+i*34),(12+i*3,124+i*34)]),4)
            bl(q([(-58,240),(-80,300)]),4);bl(q([(52,240),(76,300)]),4)
            K3=(M==7)&(xx>940);ink&=~(binary_dilation(K3,iterations=6)&~K3)
            # the two of them: their faces turned to him, and a line of light on their shawls
            for x0 in(0,1):
                X3=(K3&(xx>(1000 if x0==0 else 1300))&(xx<(1290 if x0==0 else 1560))&(yy<620));
                if not X3.any(): continue
                yt=int(np.where(X3.any(1))[0].min());xm=int(np.median(np.where(X3[yt+20:yt+70].any(0))[0]))
                G2=Image.new('L',(W,H));dg=ImageDraw.Draw(G2);r2=lambda L:[(xm+a,yt+b) for a,b in L]
                dg.polygon(r2([(-34,30),(-14,22),(2,36),(6,66),(-6,92),(-24,96),(-36,82),(-46,68),(-38,58)]),fill=255);dg.line(r2([(-10,112),(-44,170),(-30,230)]),fill=255,width=5);dg.line(r2([(30,120),(44,190),(30,260)]),fill=255,width=5)
                for a in(-50,-12,30): dg.line(r2([(a*.6,300),(a*1.4,460)]),fill=255,width=4)
                ink&=~(np.asarray(G2)>0);dot(df,xm-24,yt+54,4);bl([(xm-34,yt+42),(xm-18,yt+42)],3);dot(df,xm-30,yt+80,4,5)
        ink|=np.asarray(F)>0
    if S in(39,40):
        # a clean edge of light round whatever is black and near, so that it can be told from the dark behind it
        nr=(M==7)&(Z<10.2) if S==40 else (M==7)&(Z<8.0);nr|=(S==40)&(M==5)&(Z<10.2);ink=np.where(binary_dilation(nr,iterations=6)&~nr,False,ink)
    if S==42:
        # the ground under the hearth, with one jar whole and the other shown open: seventeen pins, each bent double, a hair and two bits of wood with holes in
        F=Image.new('L',(W,H));df=ImageDraw.Draw(F);Wh=Image.new('L',(W,H));dh=ImageDraw.Draw(Wh);Bk=Image.new('L',(W,H));db=ImageDraw.Draw(Bk);Pn=Image.new('L',(W,H));dn=ImageDraw.Draw(Pn)
        far=np.clip((np.hypot((xx-800)*.85,yy-430)-170)/620,0,1);ink=np.where((M==2)&(yy<470),(tri(xx*.25+yy*.97+w,11)<np.clip(.30+.62*far+.35*(dark-.4),.12,.95))|((cr<(dark-.62)*1.8)&(dark>.62)),ink);ink=np.where((M==2)&(yy>=455),(tri(yy+w*.7,12)<np.clip(.10+.35*far+.45*(dark-.3),.05,.8))|(dark>.86),ink)
        for i in range(330):
            x,y=rr.uniform(60,1540),rr.uniform(590,1140);k=rr.uniform(3,11);dh.line([x,y,x+k*rr.uniform(1,2.4),y+rr.uniform(-3,3)],fill=255,width=rr.choice([3,4,5]))
        for i in range(34):
            x,y=rr.uniform(70,1530),rr.uniform(600,1130);k=rr.uniform(8,17);P=[(x+k*math.cos(a*1.047)*rr.uniform(.8,1.3),y+k*.65*math.sin(a*1.047)) for a in range(6)];dh.polygon(P,fill=255);db.line([P[0],P[1],P[2]],fill=255,width=3)
        pr=[(0,82),(.05,96),(.10,78),(.17,76),(.27,128),(.42,168),(.58,172),(.76,146),(.93,112),(1,108)]
        J=lambda cx,y0,h,g=0:[(cx+x-(g if x>g else 0),y0+t*h) for t,x in pr]+[(cx-x+g,y0+t*h) for t,x in reversed(pr)]
        for cx in(650,1075): dh.polygon([(a+(18 if a>cx else -18),b+(14 if b>850 else -14)) for a,b in J(cx,640,440)],fill=0);db.polygon([(a+(18 if a>cx else -18),b+(14 if b>850 else -14)) for a,b in J(cx,640,440)],fill=255)
        for cx in(650,1075): dh.polygon(J(cx,640,440),fill=255);db.polygon(J(cx,640,440),fill=0)
        db.polygon(J(650,664,396,20),fill=255);dh.polygon(J(650,664,396,20),fill=0)
        def pin(x,y,a,l,o):
            c,s0=math.cos(a),math.sin(a);T=lambda u,v:(x+u*c-v*s0,y+u*s0+v*c)
            P=[T(0,0),T(l*.55,-2),T(l*.90,o*.10),T(l,o*.5),T(l*.88,o*.92),T(l*.5,o),T(l*.12,o*1.02)];dn.line(P,fill=255,width=7,joint='curve');h=T(0,0);dn.ellipse([h[0]-11,h[1]-11,h[0]+11,h[1]+11],fill=255)
        pins=[]
        for n,(y,xs) in enumerate(((1034,(600,700)),(984,(572,655,738)),(930,(552,742)),(880,(536,650,764)),(828,(530,645,760)),(778,(556,660,752)),(732,(648,)))):
            for m2,x in enumerate(xs): a=rr.uniform(-.42,.42)+(3.1416 if (n+m2)%2 else 0);pins.append((x-34*math.cos(a)+10*math.sin(a),y-34*math.sin(a)-10*math.cos(a),a,68,20))
        for q0 in pins: pin(*q0)
        for x,y,a in((648,932,.25),(0,0,0)):
            c,s0=math.cos(a),math.sin(a);T=lambda u,v:(x+u*c-v*s0,y+u*s0+v*c);dn.polygon([T(-36,-15),T(34,-17),T(38,14),T(-34,16)],fill=255);h=T(0,0);dn.ellipse([h[0]-7,h[1]-7,h[0]+7,h[1]+7],fill=0)
        dn.line([(646+26*math.sin(i*.42)*(1-i/60),664+i*1.75) for i in range(30)],fill=255,width=4,joint='curve')
        for i in range(30):
            y=742+i*10.6;t=(y-640)/440;r0=np.interp(t,[a for a,b in pr],[b for a,b in pr]);x1=1075+r0-5;n=r0*(.62+.16*math.sin(i*1.3));df.line([x1-n,y+rr.uniform(-2,2)+4,x1-n*.45,y+6,x1,y],fill=255,width=4)
        for y,k in((668,84),(716,76),(790,148)): df.line([(1075-k,y),(1075,y+9),(1075+k,y)],fill=255,width=5,joint='curve')
        for x0,h,k in((-128,92,26),(-74,150,34),(-14,205,40),(52,158,34),(104,96,26)):
            x=800+x0;b0=398;L=[(x-k,b0),(x-k*.9,b0-h*.35),(x-k*.15,b0-h*.68),(x+k*.25,b0-h),(x+k*.55,b0-h*.55),(x+k,b0-h*.28),(x+k*.8,b0)];dh.polygon(L,fill=255);df.polygon([(x-k*.25,b0),(x-k*.05,b0-h*.34),(x+k*.12,b0-h*.5),(x+k*.36,b0-h*.22),(x+k*.3,b0)],fill=255)
        ink&=~(np.asarray(Wh)>0);ink|=np.asarray(Bk)>0;ink&=~((np.asarray(Wh)>0)&(np.asarray(Bk)==0));ink|=np.asarray(F)>0;ink&=~(np.asarray(Pn)>0);lg=(M==7)&(yy<470);ink|=lg&(np.asarray(Wh)==0);ink&=~(binary_dilation(lg,iterations=5)&~lg&(yy<462));ink&=~(lg&(np.asarray(Wh)==0)&(tri(yy*1.0-xx*.06+4*j2,17)<.20)&(noise(R,60,2)>.42))
    if S==43:
        # dusk: light only low down in the sky, no shadow under him, and his beard cut by hand
        F=Image.new('L',(W,H));df=ImageDraw.Draw(F);Wh=Image.new('L',(W,H));dh=ImageDraw.Draw(Wh);bl=lambda P,k=5: df.line(P,fill=255,width=k,joint='curve')
        low=np.clip((640-yy)/600,0,1);ink=np.where(sky,tri(yy+11*j1+26*(cl-.5)+5*np.sin(xx/170.+cl*7),14)<np.clip(.02+1.02*low**.75+.22*(cl-.5)*(low>.15),0,.88),ink)
        ink=np.where(M==1,tri(ground,16)<np.clip(.26+.34*np.clip((yy-900)/260,0,1)+.20*j1,.08,.75),ink)
        ink=np.where(M==2,(tri(rock,11)<np.clip(.80+.2*dark,0,.95)),ink);ink=np.where(M==4,tri(xx*.30+yy*.95+w*.5,13)<np.clip(.62+.4*dark,0,.9),ink)
        hdz=np.hypot(xx-738,yy-560)<92;ink=np.where(M==8,~hdz&(dark>.56)&(tri(xx*.94+yy*.25+w*.5,13)<np.clip((dark-.54)*1.0,0,.40)),ink);ink|=(M==3)|(M==7)
        man=M==8;ink&=~(binary_dilation(man,iterations=5)&~man&(M!=1)&~sky)
        # the clump of trees on the top of the hill, as it was then
        for i in range(34):
            t=i/33;x=112+t*150;y=462-30*math.sin(t*3.14)-rr.uniform(0,16);k=rr.uniform(11,19);df.ellipse([x-k,y-k*.9,x+k,y+k*.9],fill=255)
        df.polygon([(106,476),(118,440),(252,440),(268,476)],fill=255)
        for i in range(17):
            x=856+i*41
            if 1085<x<1265: continue
            dh.line([(x+rr.uniform(-3,3),548+rr.uniform(0,60)),(x,690),(x+rr.uniform(-3,3),800-rr.uniform(0,70))],fill=255,width=3)
        dh.line([(1092,815),(1092,570),(1262,570),(1262,815)],fill=255,width=5)
        X,Y=738,560
        nose=[(X+44,Y+6),(X+66,Y+34),(X+70,Y+48),(X+52,Y+50),(X+34,Y+52),(X+20,Y+20)];dh.polygon(nose,fill=255)
        B=[(X+48,Y+48),(X+60,Y+74),(X+70,Y+130),(X+68,Y+200),(X+56,Y+262),(X+44,Y+300),(X+32,Y+258),(X+10,Y+190),(X-10,Y+110),(X-26,Y+58),(X-20,Y+34),(X+12,Y+46)];dh.polygon(B,fill=255)
        hb=binary_dilation(np.asarray(Wh)>0,iterations=5)&~(np.asarray(Wh)>0)&(M!=8)&~sky&(xx<822)
        bl(nose[:5]);bl(B[1:10],5)
        for i,(a,b0,c0) in enumerate(((-14,70,.55),(0,66,.72),(13,64,.9),(26,66,.95),(38,70,.9),(50,82,.7))): bl([(X+a,Y+b0),(X+a+9,Y+b0+62*c0),(X+a*.75+17,Y+b0+130*c0),(X+a*.35+30,Y+b0+205*c0)],4)
        bl([(X+28,Y+54),(X+44,Y+62),(X+54,Y+58)],4);bl([(X+22,Y+14),(X+34,Y+22),(X+45,Y+20)],5);bl([(X+20,Y-2),(X+36,Y+4),(X+50,Y+2)],6)
        for i in range(8): bl([(X-52+i*6,Y+6-i*7),(X-62+i*5,Y+34-i*4),(X-58+i*7,Y+66-i*3)],4)
        for a in range(6): bl([(338+a*34,730+abs(a-3)*3),(324+a*38,860),(296+a*46,1010-abs(a-3)*4)],4)
        bl([(300,690),(400,708),(520,690)],8)
        for a,b0 in((-22,18),(-6,26),(10,24)): bl([(740+a,856+b0-22),(744+a*1.3,856+b0)],4)
        for i in range(85):
            x,y=rr.uniform(70,1530),rr.uniform(880,1130);
            if 220<x<580 and y<1085: continue
            for a in(-.5,-.1,.35): df.line([x,y,x+a*16,y-rr.uniform(12,24)],fill=255,width=3)
        ink&=~(np.asarray(Wh)>0);ink|=np.asarray(F)>0;arm=man&(yy>650)&(xx>672);ink=np.where(arm,(dark>.55)&(tri(yy+w,11)<.3),ink);ae=binary_dilation(arm,iterations=4)&~arm;ink|=ae&((np.asarray(Wh)>0)|sky|(M==1));ink&=~hb
    # cut by hand: soften, warp, and sharpen again
    I=G(ink.astype(float),1.7);I=mc(I,[yy+2.4*j2+1.2*j3,xx+2.4*np.roll(j2,300,1)+1.2*np.roll(j3,90,0)],order=1,mode='nearest')
    I=np.clip((I-.44+.05*j3)/.12,0,1)
    # a block that isn't quite square on the sheet, with paper left round it
    m=58;eb=np.minimum.reduce([xx-m-7*j1,W-m-xx+6*j1,yy-m-6*j1,H-m-yy+7*np.roll(j1,200,0)]);I*=np.clip(eb/2.5,0,1)
    worn=noise(R,190,4);speck=noise(R,7,1);I*=np.where(speck>.80+.16*(1-worn),.0,1);I*=1-.42*np.clip((worn-.56)/.3,0,1)
    # parchment
    a,b,c=noise(R,700,5),noise(R,240,5),noise(R,14,3);fib=mc(noise(R,9,2),[yy*.28,xx*1.0],order=1,mode='wrap')
    edge=np.clip(np.minimum.reduce([xx,W-xx,yy,H-yy])/230+.55*(b-.5),0,1)
    p=np.stack([np.full((H,W),v) for v in(203.,178.,133.)],-1);k=(1+.20*(a-.5)+.13*(b-.5)+.05*(c-.5)+.05*(fib-.5));k*=.60+.40*edge**.7;p*=k[...,None];p[...,2]*=(.80+.2*edge);p[...,1]*=(.93+.07*edge)
    for _ in range(4):
        x0,y0,r0=R.uniform(0,W),R.uniform(0,H),R.uniform(120,300);q=np.hypot(xx-x0,(yy-y0)*1.15)+46*j1+15*j2;s=.07*np.exp(-((q-r0)/7)**2)+.05*(q<r0);p*=(1-s)[...,None]*np.array([1,.985,.95])
    for (ax,ay,ex,ey) in [(W*.5+R.uniform(-60,60),0,W*.5+R.uniform(-60,60),H),(0,H*.52+R.uniform(-60,60),W,H*.5+R.uniform(-60,60))]:
        nl=np.hypot(ex-ax,ey-ay);q=((ex-ax)*(yy-ay)-(ey-ay)*(xx-ax))/nl+2.2*j2;p*=(1-.15*np.exp(-(q/2.2)**2)+.08*np.exp(-((q-5)/3)**2))[...,None]
    inkc=np.array([38.,27.,19.]);al=(I*(.93-.10*c))[...,None];o=p*(1-al)+inkc*al*(.9+.2*b[...,None]);o+=R.normal(0,2.2,(H,W,1))
    im=Image.fromarray(np.clip(o,0,255).astype('uint8'));im.save(f'w_{name}.png');print(name)
K=dict(zip(range(44),'stones mound fort well tower inn house church wood bridge combwell burton charing eastry thorn oak sixhills woewater calverton gapdog hoebenham wellhouse bradfield southcote kilchreest benmore renvyle navanroad westland organ tlachtga ross manmonkey keelebank elspeth clamps bellamour coombes prestonmoore broadhaven todmorden gloddaeth charingjar chancton'.split()))
MOON={(0,1):(1180,250,82),(0,2):(1240,330,90),(0,3):(480,300,96),(1,1):(1270,215,80),(1,2):(1330,250,70),(1,3):(1210,280,96),(2,1):(360,230,82),(2,2):(800,190,74),(2,3):(1300,180,70),(3,1):(330,250,82),(3,2):(1290,260,86),(3,3):(400,330,88),(4,1):(340,300,92),(4,2):(1330,230,78),(4,3):(800,230,84),(5,1):(1370,240,76),(5,2):(760,190,68),(5,3):(330,190,64),(6,1):(360,300,98),(6,2):(330,250,80),(6,3):(1390,280,80),(7,1):(420,260,90),(7,2):(1080,260,88),(7,3):(780,280,92),(8,1):(560,290,88),(8,2):(800,250,100),(8,3):(1080,330,84),(8,4):(640,250,92),(9,1):(420,220,86),(9,2):(1180,260,100),(9,3):(820,215,80)}
# x, foot, lean, length, width, bend: the bent trees that belong in each one
TREES={0:{2:[(1330,905,1.8,210,26,.03)],3:[(300,900,1.3,170,22,-.04)]},1:{2:[(1440,900,1.9,200,26,.03)],3:[(180,950,1.2,200,28,-.03)]},2:{1:[(1380,1060,1.9,170,24,.04)],2:[(210,1010,1.3,150,22,-.04),(1400,1080,1.8,170,24,.04)],3:[(260,1080,1.2,190,26,-.04)]},3:{1:[(1330,640,2.0,190,24,.04)],2:[(230,820,1.2,230,30,-.03)],3:[(1370,860,1.9,240,32,.03)]},4:{1:[(1420,960,1.9,190,26,.04)],3:[(180,980,1.2,190,26,-.04)]},5:{1:[(150,950,1.3,220,30,-.02)],2:[(1440,960,1.8,260,34,.03)],3:[(190,960,1.25,230,30,-.03)]},6:{1:[(1370,960,1.85,260,34,.03)],2:[(190,900,1.25,240,32,-.03)],3:[(230,930,1.3,250,32,-.03)]},7:{1:[(210,900,1.3,240,32,-.03)],2:[(250,840,1.2,220,30,-.03)],3:[(1400,900,1.85,250,34,.03)]},9:{1:[(1400,700,2.0,170,22,.04)],2:[(1330,640,1.9,170,22,.04)],3:[(230,720,1.2,190,24,-.04)]}}
IVY={0:930,1:760,2:560,3:560}
if __name__=='__main__':
    # python3 cut.py church          the first one
    # python3 cut.py church.2 inn.1  further ones, from g7_v2_0.png and so on; "all" does every further one
    A=sys.argv[1:] or ['all'];ALL=[(S,V) for S,V in sorted(MOON)];B={v:k for k,v in K.items()};B['orchard']=8
    J=ALL if A==['all'] else [(B[a.split('.')[0]],4 if a=='orchard' else int((a.split('.')+[0])[1])) for a in A]
    for S,V in J: cut(S,('orchard' if (S,V)==(8,4) else K[S]+(str(V+1) if V else '')),61+S*13+V*101,V,MOON.get((S,V)))
