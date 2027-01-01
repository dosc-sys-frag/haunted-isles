const {chromium}=require('playwright');const fs=require('fs');
const FS=`#version 300 es
precision highp float;uniform int S;uniform int V;uniform int PASS;uniform vec2 R;out vec4 o;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+3.1;a*=.5;}return s;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
#define FR (V==1?vec2(.92,1.):V==2?vec2(.44,1.):V==3?vec2(.72,.8):vec2(.62,1.))
float ter(vec2 p){float b=.16*(fb(vec3(p*.7,1.))-.5);
 if(S==2){float r=length((p-vec2(0,9.))*FR),h=4.9/(1.+pow(r/5.2,2.6));h=min(h,4.5+.02*r);h+=.62*exp(-pow((r-2.1)/.2,2.))-.4*exp(-pow((r-2.6)/.2,2.))+.6*exp(-pow((r-3.1)/.2,2.))-.4*exp(-pow((r-3.6)/.2,2.))+.6*exp(-pow((r-4.1)/.2,2.))-.4*exp(-pow((r-4.6)/.22,2.));return h+b*1.4;}
 if(S==3&&V==3)return b+.25*smoothstep(4.,20.,p.y);if(S==3&&V==2)return b+1.6*smoothstep(.6,5.,p.y);
 if(S==3){return b+(2.75-.13*p.x*p.x*.5)*smoothstep(-.55,1.5,p.y+.25*sin(p.x*1.1))+.35*smoothstep(1.4,4.,abs(p.x));}
 if(S==4){return b-.2;}
 if(S==5||S==6||S==7)return .5*b+.5*smoothstep(8.,30.,p.y);
 if(S==8){float c=V==1?-1.5*sin(p.y*.2+.2)+.5:V==2?.12*sin(p.y*.6):V==3?1.9*sin(p.y*.16-.5)+.6:1.1*sin(p.y*.23+.4)-.3;float w=smoothstep(.55,1.25,abs(p.x-c));return b*.8+w*.42+.5*smoothstep(1.4,5.,abs(p.x-c));}
 if(S==9){float bank=smoothstep(2.3,3.5,abs(p.x+.25*sin(p.y)));return b*.6-1.05+1.25*bank+4.2*smoothstep(9.,24.,p.y)*(.55+.45*sin(p.x*.21+1.));}
 return b+.25*smoothstep(6.,30.,p.y);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float roof(vec3 p,vec3 h,float t){vec2 n=normalize(vec2(h.y,h.x));return max(max(dot(vec2(abs(p.x),p.y-h.y),n),-p.y),abs(p.z)-h.z);}
float win(vec3 q,vec2 b){return bx(q,vec3(b,.09),0.);}
vec2 map0(vec3 p){vec2 d=vec2((p.y-ter(p.xz))*(S==2?.3:.8),1.);
 if(S==0){for(int i=0;i<8;i++){float f=float(i),a=f*.7854+.32,k=fract(sin(f*7.3)*91.7);bool T=i==5;vec3 q=p-vec3(3.7*cos(a),0,3.2*sin(a)+1.);if(T)q=p-vec3(-1.15,0,-1.7);float H=T?2.15:.72+.42*k;q.y-=H*.86;q.xy=rt(T?.17:(k-.5)*.35)*q.xy;q.xz=rt(a+k*2.)*q.xz;float w=(T?.52:.42+.16*k)*(1.-.24*q.y/H);float e=bx(q,vec3(w,H,.27+.1*k),.13)-.26*(fb(q*1.7+f*5.)-.5);d=U(d,vec2(e*.62,2.));}}
 if(S==1){vec3 q=p-vec3(.3,-.3,3.4);float m=(length(q/vec3(5.6,2.55,3.7))-1.)*2.3-.16*(fb(p*1.2)-.5);float cut=bx(p-vec3(0,.5,.1),vec3(.62,1.05,1.5),.05);m=max(m,-cut);d=U(d,vec2(m*.7,1.));
  vec3 a=p-vec3(-.92,.75,-.42);a.xy=rt(-.07)*a.xy;vec3 b=p-vec3(.95,.72,-.42);b.xy=rt(.1)*b.xy;vec3 c=p-vec3(.03,1.82,-.38);c.xy=rt(.05)*c.xy;
  float e=bx(a,vec3(.3,1.05,.34),.12);e=min(e,bx(b,vec3(.33,1.03,.34),.12));e=min(e,bx(c,vec3(1.62,.29,.62),.14));
  for(int i=0;i<4;i++){float f=float(i),s=i<2?-1.:1.;vec3 q=p-vec3(s*(1.75+.75*mod(f,2.)),.36,-.25+.25*mod(f,2.));e=min(e,bx(q,vec3(.3,.62-.17*mod(f,2.),.2),.12));}
  e-=.2*(fb(p*2.1)-.5);d=U(d,vec2(e*.65,2.));}
 if(S==3){vec2 c2=p.xy-vec2(0,.78);float R1=length(c2),out1=max(p.y<.78?abs(p.x)-1.12:R1-1.12,abs(p.z+.35)-.5);float hole=max(p.y<.78?abs(p.x)-.6:R1-.6,abs(p.z+.6)-.95);float e=max(out1,-hole);
  float an=atan(c2.x,c2.y)*3.35,g1=p.y>.78?abs(fract(an+.5)-.5)*2.:max(abs(fract(p.y*2.75)-.5)*2.,0.);float g2=p.y>.78?abs(fract(an+.5)-.5)*2.:abs(fract(p.y*2.75)-.5)*2.;e+=.06*smoothstep(.80,1.,g2)-.12*(fb(p*2.8)-.5);d=U(d,vec2(e*.6,2.));
  for(int i=0;i<5;i++){float f=float(i),sd=i<3?-1.:1.,k=fract(sin(f*5.1)*47.);vec3 q=p-vec3(sd*(1.45+.42*mod(f,3.)),.12+.1*k,-.75-.25*k);q.xy=rt(k)*q.xy;d=U(d,vec2((bx(q,vec3(.24+.1*k,.2+.12*k,.22),.1)-.14*(fb(q*3.+f)-.5))*.65,2.));}
  float st=bx(p-vec3(0,-.02,-1.35),vec3(1.0,.13,.3),.06)-.07*(fb(p*3.)-.5);d=U(d,vec2(st*.7,2.));d=U(d,vec2(max(p.y-.17,bx(p-vec3(0,0,-.3),vec3(.6,.5,.8),0.)),3.));}
 if(S==4){vec3 r=p-vec3(.1,-.5,1.6);float k=(length(r/vec3(4.6,2.2,3.2))-1.)*1.9-1.25*(fb(p*.75+2.)-.5);d=U(d,vec2(k*.5,4.));
  vec3 q=p-vec3(0,1.2,1.7);float a=atan(q.x,-q.z),rr=length(q.xz);float top=3.5-1.7*smoothstep(.2,1.5,a)+.35*sin(a*5.+1.)+.9*(n3(vec3(a*3.,2.,1.))-.5)-1.2*smoothstep(2.2,3.1,abs(a));
  float t=abs(rr-1.5)-.27;t=max(t,q.y-top);t=max(t,-q.y-1.5);
  float win=min(bx(vec3(a*1.5+.62,q.y-1.95,0),vec3(.21,.42,2.),0.),length(vec2(a*1.5+.62,q.y-2.35))-.21);t=max(t,-win);
  float dr=min(bx(vec3(a*1.5-.35,q.y+.35,0),vec3(.36,.75,2.),0.),length(vec2(a*1.5-.35,q.y-.4))-.36);t=max(t,-dr);
  float row=q.y*3.6,c1=abs(fract(row)-.5)*2.,c2=abs(fract(a*2.9+floor(row)*.5)-.5)*2.;t+=.045*smoothstep(.8,1.,max(c1,c2))-.12*(fb(p*2.4)-.5);
  d=U(d,vec2(t*.55,2.));
  for(int i=0;i<6;i++){float f=float(i),k2=fract(sin(f*3.7)*53.);vec3 z=p-vec3(1.2+f*.55,ter(vec2(1.2+f*.55,-1.5))+.2,-1.55+1.1*k2);z.xy=rt(k2*3.)*z.xy;d=U(d,vec2((bx(z,vec3(.3+.12*k2,.2,.24),.05)-.1*(fb(z*4.)-.5))*.7,2.));}}

 if(S==5){vec3 q=p-vec3(.35,0,1.);q.xz=rt(.34)*q.xz;float w=.035*(fb(q*2.)-.5);
  float e=bx(q-vec3(0,.85,0),vec3(2.7,.95,1.15),.02)+w;float u=bx(q-vec3(0,1.5,-.06),vec3(2.74,.42,1.28),.02);e=min(e,u);
  float rf=roof((q-vec3(0,1.88,0)).zyx,vec3(1.55,1.45,2.95),0.)+.05*(fb(q*3.)-.5)+.05*sin(q.x*.9);
  float ch=min(bx(q-vec3(-1.9,3.2,.1),vec3(.26,.75,.3),.02),bx(q-vec3(1.5,3.25,.2),vec3(.3,.8,.3),.02));
  d=U(d,vec2(e*.8,2.));d=U(d,vec2(rf*.7,4.));d=U(d,vec2(ch*.8,2.));
  for(int i=0;i<4;i++){float f=float(i),x=-2.0+1.33*f;float a=win(q-vec3(x,1.52,-1.36),vec2(.3,.24)),c=win(q-vec3(x+(i==1?9.:0.),.78,-1.16),vec2(.34,.3));d=U(d,vec2(a,i==2?5.:3.));d=U(d,vec2(c,i==0||i==3?5.:3.));}
  d=U(d,vec2(win(q-vec3(-.67,.55,-1.16),vec2(.27,.58)),3.));
  for(int i=0;i<9;i++){float x=-2.66+.665*float(i);d=U(d,vec2(bx(q-vec3(x,1.5,-1.35),vec3(.05,.42,.03),0.),7.));}d=U(d,vec2(bx(q-vec3(0,1.1,-1.36),vec3(2.76,.055,.05),0.),7.));
  vec3 g=p-vec3(-3.35,0,-1.2);float po=max(length(g.xz)-.07,abs(g.y-1.4)-1.4);po=min(po,bx(g-vec3(.4,2.62,0),vec3(.45,.04,.04),0.));d=U(d,vec2(po,7.));vec3 sg=g-vec3(.45,2.12,0);sg.xy=rt(.09)*sg.xy;d=U(d,vec2(bx(sg,vec3(.34,.38,.035),.02),2.));}
 if(S==6){vec3 q=p-vec3(0,.1,3.);q.xz=rt(-.3)*q.xz;float w=.03*(fb(q*2.)-.5);
  float e=bx(q-vec3(0,1.6,0),vec3(3.1,1.7,1.4),.02);e=min(e,bx(q-vec3(-2.5,1.75,-.75),vec3(.95,1.85,1.2),.02));e=min(e,bx(q-vec3(2.5,1.75,-.75),vec3(.95,1.85,1.2),.02));e=min(e,bx(q-vec3(0,1.1,-1.55),vec3(.62,1.2,.4),.02));e+=w;
  float rf=roof((q-vec3(0,3.28,0)).zyx,vec3(1.6,1.15,3.2),0.);for(int i=-1;i<2;i+=2)rf=min(rf,roof(q-vec3(2.5*float(i),3.56,-.7),vec3(1.12,1.35,1.42),0.));rf=min(rf,roof(q-vec3(0,2.28,-1.5),vec3(.8,.75,.5),0.));
  float ch=9.;for(int i=0;i<5;i++){float f=float(i);ch=min(ch,bx(q-vec3(-2.9+1.45*f,4.75+.2*mod(f,2.),.35),vec3(.19,.85,.22),.02));}
  d=U(d,vec2(e*.8,2.));d=U(d,vec2(rf*.7,4.));d=U(d,vec2(ch*.8,2.));
  for(int j=0;j<2;j++)for(int i=0;i<7;i++){float x=-2.75+.917*float(i),y=.95+1.55*float(j);bool wing=i<2||i>4;float z=wing?-1.96:-1.41;x+=i==1?.1:i==5?-.1:0.;if(i==3&&j==0)continue;d=U(d,vec2(win(q-vec3(x,y,z),vec2(.2,.42)),(i==4&&j==1)?5.:3.));}
  d=U(d,vec2(min(win(q-vec3(0,.75,-1.96),vec2(.26,.6)),max(length((q-vec3(0,1.35,-1.96)).xy)-.26,abs(q.z+1.96)-.09)),3.));
  for(int i=-1;i<2;i+=2){vec3 g=p-vec3(2.3*float(i)+.3,.75,-3.);d=U(d,vec2(min(bx(g,vec3(.26,.95,.26),.03),length(g-vec3(0,1.2,0))-.27),2.));for(int k=0;k<4;k++){d=U(d,vec2(bx(g-vec3(float(i)*(1.05+1.6*float(k)),-.35,.1),vec3(.82,.5,.12),.02)-.05*(fb(p*2.)-.5),2.));}}}
 if(S==7){vec3 q=p-vec3(.5,.05,2.4);q.xz=rt(-.5)*q.xz;float w=.05*(fb(q*2.)-.5);
  float e=bx(q-vec3(.9,1.1,0),vec3(2.4,1.2,1.15),.02)+w;float tw=bx(q-vec3(-2.3,2.1,0),vec3(1.,2.4,1.),.03)+w;float cr=max(bx(q-vec3(-2.3,4.72,0),vec3(1.08,.3,1.08),.01),-bx(q-vec3(-2.3,4.9,0),vec3(.86,.5,.86),0.));cr=max(cr,-max(4.72-q.y,min(abs(mod(q.x+2.3+.27,.54)-.27),abs(mod(q.z+.27,.54)-.27))-.13));
  tw=min(tw,cr);tw=min(tw,bx(q-vec3(-3.25,1.3,-.95),vec3(.22,1.5,.22),.03));tw=min(tw,bx(q-vec3(-1.35,1.3,-.95),vec3(.2,1.5,.22),.03));
  float rf=roof((q-vec3(.95,2.28,0)).zyx,vec3(1.4,1.35,2.5),0.);d=U(d,vec2(min(e,tw)*.75,2.));d=U(d,vec2(rf*.7,4.));
  for(int i=0;i<3;i++){vec3 v=q-vec3(-.3+1.15*float(i),1.15,-1.16);float a=min(win(v,vec2(.19,.45)),max(length(v.xy-vec2(0,.45))-.19,abs(v.z)-.09));d=U(d,vec2(a,i==1?5.:3.));}
  {vec3 v=q-vec3(-2.3,3.6,-1.01);d=U(d,vec2(min(win(v,vec2(.2,.35)),max(length(v.xy-vec2(0,.35))-.2,abs(v.z)-.09)),3.));v=q-vec3(-2.3,.7,-1.01);d=U(d,vec2(min(win(v,vec2(.34,.6)),max(length(v.xy-vec2(0,.6))-.34,abs(v.z)-.09)),3.));}
  for(int i=0;i<9;i++){float f=float(i),k=fract(sin(f*9.1)*77.),k2=fract(sin(f*4.7)*31.);vec3 g=p-vec3(-3.1+.82*f+.3*k,0.,-4.2+1.9*k2);g.y-=ter(p.xz)*.0+.02;g.xy=rt((k-.5)*.42)*g.xy;g.xz=rt((k2-.5)*.7)*g.xz;float H=.3+.2*k;float gs=max(min(bx(g-vec3(0,H*.5,0),vec3(.23,H,.07),.01),max(length(g.xy-vec2(0,H*1.5))-.23,abs(g.z)-.07)),-1.);d=U(d,vec2(gs-.03*(fb(g*5.)-.5),2.));}}
 if(S==8){for(int i=0;i<3;i++){float f=float(i);vec3 g=p-vec3(-2.1+1.9*f*1.3,.5,-1.5+5.*f);d=U(d,vec2((bx(g,vec3(.4,.3,.35),.12)-.25*(fb(g*2.)-.5))*.6,2.));}}
 if(S==9){vec3 q=p-vec3(0,0,1.6);float hum=1.35-.045*q.x*q.x;float b2=max(q.y-hum,abs(q.z)-.85);b2=max(b2,abs(q.x)-5.6);b2=max(b2,-q.y-1.4);
  float ar=length((q.xy-vec2(-.0,-.75))*vec2(1.,1.12))-1.72;b2=max(b2,-ar);float a2=atan(q.x,q.y+.75)*4.6,rr=length((q.xy-vec2(0,-.75))*vec2(1.,1.12));
  bool v=rr<2.12;float g=v?abs(fract(a2)-.5)*2.:max(abs(fract(q.y*2.6)-.5)*2.,abs(fract(q.x*1.35+floor(q.y*2.6)*.5)-.5)*2.);b2+=.05*smoothstep(.84,1.,g)-.09*(fb(p*2.2)-.5);if(abs(rr-2.12)<.03)b2+=.04;d=U(d,vec2(b2*.6,2.));
  float par=max(abs(q.y-hum-.1)-.13,abs(abs(q.z)-.76)-.12);par=max(par,abs(q.x)-5.6);d=U(d,vec2(par*.7,2.));
  d=U(d,vec2(p.y+.98,6.));}
 return d;}

float cy(vec3 p,float h,float r){return max(length(p.xz)-r,abs(p.y)-h);}
float brk(vec2 u){float row=u.y*3.4,a=abs(fract(row)-.5)*2.,b=abs(fract(u.x*1.7+floor(row)*.5)-.5)*2.;return .05*smoothstep(.82,1.,max(a,b));}
float arch(vec2 u,float w,float h){return u.y<h?abs(u.x)-w:length(u-vec2(0,h))-w;}
float goth(vec2 u,float w,float h){return u.y<h?abs(u.x)-w:max(length(u-vec2(w*.75,h)),length(u-vec2(-w*.75,h)))-w*1.75;}
vec2 mapV(vec3 p){vec2 d=vec2((p.y-ter(p.xz))*(S==2?.3:.8),1.);
 if(S==0){
  if(V==1){for(int i=0;i<6;i++){float f=float(i),k=fract(sin(f*7.3)*91.7);float x=i==0?-3.1:i==1?-1.15:i==2?1.35:i==3?3.2:i==4?-.1:4.6,z=i<2?-.4:i<4?1.6:i==4?4.2:4.;float H=i<2?1.75:i<4?1.6:1.2;vec3 q=p-vec3(x,H*.9,z);q.xz=rt((k-.5)*.5)*q.xz;d=U(d,vec2((bx(q,vec3(.48+.1*k,H,.36),.13)-.24*(fb(q*1.7+f*5.)-.5))*.6,2.));}
   vec3 q=p-vec3(-2.1,3.52,-.4);q.xy=rt(.03)*q.xy;d=U(d,vec2((bx(q,vec3(1.75,.32,.45),.12)-.2*(fb(q*1.9)-.5))*.6,2.));q=p-vec3(2.3,.28,-1.7);q.xz=rt(.5)*q.xz;q.xy=rt(.09)*q.xy;d=U(d,vec2((bx(q,vec3(1.45,.33,.42),.12)-.2*(fb(q*1.9+3.)-.5))*.6,2.));}
  if(V==2)for(int i=0;i<9;i++){float f=float(i),k=fract(sin(f*5.7)*71.3);vec3 q=p-vec3(-3.+1.02*f+.3*sin(f*.8),0,-3.3+2.*f);float H=1.25-.03*f+.45*k;q.y-=H*.86;q.xy=rt((k-.5)*.42)*q.xy;q.xz=rt(k*2.)*q.xz;float w=(.4+.2*k)*(1.-.3*q.y/H);d=U(d,vec2((bx(q,vec3(w,H,.26),.12)-.26*(fb(q*1.7+f*3.)-.5))*.6,2.));}
  if(V==3){vec3 q=p-vec3(.75,2.35,-.6);q.xy=rt(-.09)*q.xy;q.xz=rt(.4)*q.xz;float w=.82*(1.-.22*q.y/2.6-.12*smoothstep(1.4,2.6,q.y));d=U(d,vec2((bx(q,vec3(w,2.6,.42),.16)-.34*(fb(q*1.3+2.)-.5))*.55,2.));for(int i=0;i<4;i++){float f=float(i),k=fract(sin(f*3.9)*47.);q=p-vec3(-2.9+1.9*f+.5*k,.2,.7+1.7*k);q.xy=rt((k-.5)*1.2)*q.xy;d=U(d,vec2((bx(q,vec3(.5+.3*k,.3+.25*k,.35),.14)-.22*(fb(q*2.+f)-.5))*.6,2.));}}
 }
 if(S==1){
  if(V==1){vec3 q=p-vec3(.2,-.2,2.4);float m=(length(q/vec3(4.4,3.1,3.6))-1.)*2.4-.14*(fb(p*1.2)-.5);d=U(d,vec2(m*.7,1.));for(int i=0;i<13;i++){float f=float(i),a=-2.95+f*.225*1.02,k=fract(sin(f*4.1)*63.);vec3 c=p-vec3(.2+4.5*cos(a),.3+.12*k,2.4+3.75*sin(a));c.xz=rt(a+1.57)*c.xz;c.xy=rt((k-.5)*.3)*c.xy;d=U(d,vec2((bx(c,vec3(.42,.5+.22*k,.2),.12)-.16*(fb(c*2.+f)-.5))*.6,2.));}}
  if(V==2){for(int i=0;i<4;i++){float f=float(i);vec3 q=p-vec3(i==0?-1.75:i==1?1.55:i==2?-.5:.9,1.,i<2?-.6:1.5);q.xy=rt(i==0?-.09:i==1?.12:.03)*q.xy;d=U(d,vec2((bx(q,vec3(.44,1.35,.36),.14)-.24*(fb(q*1.8+f*4.)-.5))*.6,2.));}vec3 q=p-vec3(-.05,2.75,.25);q.xy=rt(-.13)*q.xy;q.yz=rt(.06)*q.yz;float e=bx(q,vec3(2.75-.25*q.z,.5-.08*abs(q.x)*.6,1.6),.24)-.42*(fb(q*1.1+7.)-.5);d=U(d,vec2(e*.55,2.));}
  if(V==3){vec3 q=p-vec3(1.9,-.35,3.);float m=(length(q/vec3(7.2,2.2,2.9))-1.)*2.-.14*(fb(p*1.2)-.5);vec3 c=p-vec3(-2.1,.5,.9);m=max(m,-bx(c,vec3(.5,.85,1.6),.05));d=U(d,vec2(m*.7,1.));for(int i=0;i<5;i++){float f=float(i),k=fract(sin(f*9.1)*37.);vec3 a=p-vec3(i==0?-2.95:i==1?-1.25:i==2?-3.95:i==3?-.35:-4.85,i<2?.9:.62,i<2?-.15:.15);a.xy=rt((k-.5)*.25)*a.xy;d=U(d,vec2((bx(a,vec3(.36,i<2?1.15:.8,.26),.12)-.2*(fb(a*2.+f)-.5))*.6,2.));}vec3 a=p-vec3(-2.1,2.05,-.1);a.xy=rt(.06)*a.xy;d=U(d,vec2((bx(a,vec3(1.3,.24,.45),.12)-.18*(fb(a*2.)-.5))*.6,2.));}
 }
 if(S==3){float n=.12*(fb(p*2.8)-.5);
  if(V==1){vec2 u=p.xy;float o1=max(goth(u,1.15,.55),abs(p.z+.4)-.5),ho=max(goth(u,.62,.5),abs(p.z+.7)-.95);float e=max(o1,-ho);e+=brk(p.xy*vec2(.9,.8))-n;d=U(d,vec2(e*.6,2.));vec3 q=p-vec3(0,2.75,-.5);d=U(d,vec2(min(bx(q,vec3(.09,.42,.08),.02),bx(q-vec3(0,.1,0),vec3(.28,.08,.08),.02)),2.));for(int i=0;i<3;i++){float f=float(i);d=U(d,vec2((bx(p-vec3(0,.12-.14*f,-1.2-.42*f),vec3(1.+.22*f,.12,.3),.04)-.06*(fb(p*3.)-.5))*.7,2.));}d=U(d,vec2(max(p.y-.17,bx(p-vec3(0,0,-.3),vec3(.6,.5,.8),0.)),3.));}
  if(V==2){vec3 q=p-vec3(0,0,.2);q.xz=rt(.32)*q.xz;float e=bx(q-vec3(0,.85,0),vec3(1.25,.95,1.25),.03);e=max(e,-max(arch(q.xy-vec2(0,0),.5,.85),abs(q.z+1.25)-1.1));e+=brk(vec2(q.x+q.z,q.y))-n;float r=roof(q-vec3(0,1.72,0),vec3(1.55,1.25,1.5),0.)+brk(vec2(q.z*1.4,length(q.xy)*1.1));d=U(d,vec2(e*.6,2.));d=U(d,vec2(r*.6,2.));vec3 c=q-vec3(0,3.2,-1.3);d=U(d,vec2(min(bx(c,vec3(.07,.36,.07),.01),bx(c-vec3(0,.08,0),vec3(.24,.07,.07),.01)),2.));d=U(d,vec2((bx(p-vec3(-.5,.02,-1.75),vec3(1.2,.12,.42),.05)-.07*(fb(p*3.)-.5))*.7,2.));d=U(d,vec2(max(q.y-.2,bx(q-vec3(0,0,-.5),vec3(.5,.5,.8),0.)),3.));for(int i=0;i<4;i++){float f=float(i),k=fract(sin(f*5.1)*47.);vec3 z=p-vec3(i<2?-2.4-.7*f:1.1+.75*f,.15,-.5+k);z.xy=rt(k)*z.xy;d=U(d,vec2((bx(z,vec3(.3,.26,.26),.1)-.14*(fb(z*3.+f)-.5))*.65,2.));}}
  if(V==3){vec3 q=p-vec3(0,.55,0);float a=atan(q.x,q.z),e=abs(length(q.xz)-1.05)-.2;e=max(e,abs(q.y)-.72);e+=brk(vec2(a*1.6,q.y))-n;d=U(d,vec2(e*.6,2.));d=U(d,vec2(cy(q-vec3(0,.72,0),.09,1.34)+.05-n*.5+max(0.,.9-length(q.xz)),2.));d=U(d,vec2(cy(q-vec3(0,.3,0),.02,.95),3.));for(int i=-1;i<2;i+=2)d=U(d,vec2(bx(p-vec3(1.12*float(i),1.75,0),vec3(.09,1.2,.1),.02),2.));vec3 r=p-vec3(0,2.75,0);r.xy=r.yx;d=U(d,vec2(cy(r,1.3,.13),2.));vec3 k=p-vec3(1.36,2.5,0);d=U(d,vec2(min(bx(k,vec3(.045,.3,.045),.01),bx(k-vec3(.14,-.27,0),vec3(.16,.04,.04),.01)),7.));d=U(d,vec2(cy(p-vec3(-.1,2.15,0),.5,.03),7.));d=U(d,vec2(max(length((p-vec3(-.1,1.5,0)).xz)-.27+.06*(1.8-p.y),abs(p.y-1.5)-.27),2.));for(int i=0;i<4;i++){float f=float(i),j=fract(sin(f*5.1)*47.);vec3 z=p-vec3(-2.8+1.9*f,.1,-1.3+j);z.xz=rt(j*3.)*z.xz;d=U(d,vec2((bx(z,vec3(.55,.12,.4),.06)-.08*(fb(z*3.+f)-.5))*.65,2.));}}
 }
 if(S==4){vec3 r=p-vec3(.1,-.6,1.6);float k=(length(r/vec3(V==2?6.2:5.,V==2?1.7:1.9,3.3))-1.)*1.9-1.1*(fb(p*.75+2.+float(V))-.5);d=U(d,vec2(k*.5,4.));float n=.12*(fb(p*2.4)-.5);
  if(V==1){vec3 q=p-vec3(.2,1.1,1.8);q.xz=rt(.5)*q.xz;float top=3.9+.5*sin(q.x*2.6+1.)-1.9*smoothstep(-.2,1.4,q.x-.4*q.z)+.8*(n3(q*2.)-.5);float t=max(bx(q-vec3(0,1.6,0),vec3(1.65,3.2,1.65),.03),-bx(q-vec3(0,2.,0),vec3(1.2,4.,1.2),0.));t=max(t,q.y-top);t=max(t,-max(arch(q.xy-vec2(-.35,1.7),.24,.45),1.35-q.y));t=max(t,-max(arch(q.xy-vec2(-.1,-.9),.42,.75),-9.));t=max(t,-max(arch(q.zy-vec2(0,1.2),.2,.4),.9-q.y));t+=brk(vec2(q.x+q.z,q.y))-n;d=U(d,vec2(t*.5,2.));}
  if(V==2){vec3 q=p-vec3(-.2,.7,1.4);q.xz=rt(.16)*q.xz;float top=4.5-1.05*abs(q.x+.2)+.5*sin(q.x*3.)+.7*(n3(q*2.3)-.5);float t=bx(q-vec3(0,2.,0),vec3(3.3,3.2,.36),.03);t=max(t,q.y-top);t=max(t,-goth(q.xy-vec2(-.1,.6),.95,1.));float mu=min(abs(q.x+.1)-.07,min(abs(length(q.xy-vec2(-.55,1.9))-.5)-.05,abs(length(q.xy-vec2(.35,1.9))-.5)-.05));mu=max(mu,max(goth(q.xy-vec2(-.1,.6),1.,1.),abs(q.z)-.12));t=min(t,mu);t=max(t,-goth(q.xy-vec2(2.3,.0),.36,.6));t+=.8*brk(q.xy)-n;d=U(d,vec2(t*.5,2.));vec3 c=q-vec3(-3.5,.8,-1.3);d=U(d,vec2((max(cy(c,1.5,.36),c.y-1.1-.4*sin(c.x*9.))+brk(vec2(0.,c.y*1.4))-n)*.6,2.));c=q-vec3(3.7,.3,-1.4);d=U(d,vec2((max(cy(c,1.,.36),c.y-.5-.4*sin(c.x*9.))+brk(vec2(0.,c.y*1.4))-n)*.6,2.));}
  if(V==3){for(int i=-1;i<2;i+=2){float s=float(i);vec3 q=p-vec3(1.75*s+.1,1.2,1.7);float a=atan(q.x,-q.z),top=(i<0?3.4:2.3)+.45*sin(a*4.+s)+.7*(n3(vec3(a*3.,s,1.))-.5);float t=max(length(q.xz)-1.12,q.y-top);t=max(t,-max(length(q.xz)-.78,-q.y+.2));t=max(t,-q.y-2.);t=max(t,-max(arch(vec2(a*1.1-.2*s,q.y-1.5),.12,.4),q.z));t+=brk(vec2(a*1.3,q.y))-n;d=U(d,vec2(t*.5,2.));}vec3 q=p-vec3(.1,1.2,1.7);float w=bx(q-vec3(0,.4,.1),vec3(1.2,1.5,.6),.02);w=max(w,q.y-1.7-.25*sin(q.x*4.));w=max(w,-arch(q.xy-vec2(0,-.9),.62,.75));w+=brk(q.xy)-n;d=U(d,vec2(w*.5,2.));}
  for(int i=0;i<6;i++){float f=float(i),k2=fract(sin(f*3.7+float(V))*53.);vec3 z=p-vec3(-2.6+f*1.05,ter(vec2(0,-1.5))+.2,-1.7+1.1*k2);z.xy=rt(k2*3.)*z.xy;d=U(d,vec2((bx(z,vec3(.26+.12*k2,.2,.24),.05)-.1*(fb(z*4.)-.5))*.7,2.));}
 }
 if(S==5){float w=.035*(fb(p*2.)-.5);vec3 q=p-vec3(V==1?.5:.2,0,1.);q.xz=rt(V==1?-.42:V==2?.2:.24)*q.xz;
  if(V==1){float e=bx(q-vec3(0,1.5,0),vec3(1.65,1.6,2.),.02);e=min(e,bx(q-vec3(0,2.1,-.1),vec3(1.72,.95,2.12),.02));e=min(e,bx(q-vec3(2.7,.8,.5),vec3(1.2,.9,1.3),.02));float r=roof(q-vec3(0,3.,-.1),vec3(2.05,1.9,2.35),0.);r=min(r,roof((q-vec3(2.8,1.68,.5)).zyx,vec3(1.65,1.05,1.4),0.));d=U(d,vec2((e+w)*.8,2.));d=U(d,vec2(r*.7,4.));d=U(d,vec2(bx(q-vec3(1.1,4.5,.6),vec3(.28,1.,.3),.02)*.8,2.));for(int i=-1;i<2;i+=2){d=U(d,vec2(win(q-vec3(.82*float(i),2.05,-2.24),vec2(.32,.34)),i<0?5.:3.));d=U(d,vec2(win(q-vec3(.95*float(i),.85,-2.02),vec2(.34,.36)),i>0?5.:3.));}d=U(d,vec2(win(q-vec3(0,3.55,-2.4),vec2(.22,.26)),3.));d=U(d,vec2(win(q-vec3(0,.6,-2.02),vec2(.28,.62)),3.));d=U(d,vec2(win(q-vec3(2.9,.85,-.82),vec2(.36,.3)),5.));for(int i=0;i<7;i++)d=U(d,vec2(bx(q-vec3(-1.62+.54*float(i),2.1,-2.24),vec3(.05,.93,.03),0.),7.));d=U(d,vec2(bx(q-vec3(0,1.18,-2.25),vec3(1.74,.06,.05),0.),7.));}
  if(V==2){float e=bx(q-vec3(0,.7,0),vec3(3.2,.85,1.2),.03);float r=roof((q-vec3(0,1.3,0)).zyx,vec3(1.75,1.9,3.5),0.)-.12+.1*(fb(q*2.)-.5)+.07*sin(q.x*1.3);for(int i=-1;i<2;i+=2){vec3 z=q-vec3(1.45*float(i),1.55,-.95);e=min(e,bx(z,vec3(.5,.55,.6),.02));r=min(r,roof(z-vec3(0,.45,0),vec3(.72,.62,.72),0.)-.06);d=U(d,vec2(win(z-vec3(0,.05,-.61),vec2(.26,.26)),i<0?5.:3.));}d=U(d,vec2((e+w)*.8,2.));d=U(d,vec2(r*.6,4.));d=U(d,vec2(min(bx(q-vec3(-3.,2.6,.1),vec3(.34,1.5,.4),.03),bx(q-vec3(.1,3.5,.1),vec3(.28,.6,.3),.02))*.8,2.));for(int i=0;i<4;i++){float x=-2.4+1.6*float(i);d=U(d,vec2(win(q-vec3(x,.72,-1.22),vec2(.32,.27)),i==0||i==2?5.:3.));}d=U(d,vec2(win(q-vec3(.02,.5,-1.22),vec2(.27,.58)),3.));}
  if(V==3){float e=bx(q-vec3(0,1.6,.3),vec3(3.3,1.7,1.2),.02);e=max(e,-max(arch(q.xy,.62,1.05),abs(q.z)-3.));float r=roof((q-vec3(0,3.2,.3)).zyx,vec3(1.6,1.3,3.5),0.);d=U(d,vec2((e+w)*.8,2.));d=U(d,vec2(r*.7,4.));float c=9.;for(int i=0;i<3;i++)c=min(c,bx(q-vec3(-2.9+2.9*float(i),4.6,.35),vec3(.24,.8,.26),.02));d=U(d,vec2(c*.8,2.));for(int i=0;i<5;i++){float x=-2.5+1.25*float(i);d=U(d,vec2(win(q-vec3(x,2.3,-.92),vec2(.27,.38)),i==1||i==4?5.:3.));if(i!=2)d=U(d,vec2(win(q-vec3(x,.85,-.92),vec2(.3,.38)),i==3?5.:3.));}d=U(d,vec2(bx(q-vec3(0,.9,1.4),vec3(.7,1.2,.1),0.),3.));vec3 l=q-vec3(-.95,1.75,-1.15);d=U(d,vec2(bx(l,vec3(.12,.17,.12),.02),5.));}
  vec3 g=p-vec3(V==1?-2.9:V==2?-3.9:3.9,0,-1.6);float po=max(length(g.xz)-.07,abs(g.y-1.4)-1.4);float sd=V==3?-1.:1.;po=min(po,bx(g-vec3(.4*sd,2.62,0),vec3(.45,.04,.04),0.));d=U(d,vec2(po,7.));vec3 sg=g-vec3(.45*sd,2.12,0);sg.xy=rt(.12*sd)*sg.xy;float bd=V==1?max(length(sg.xy)-.38,abs(sg.z)-.035):bx(sg,vec3(.36,.32,.035),.02);d=U(d,vec2(bd,2.));}
 if(S==6){float w=.03*(fb(p*2.)-.5);vec3 q=p-vec3(0,.1,3.);
  if(V==1){q.x-=.4;q.xz=rt(.5)*q.xz;float e=bx(q-vec3(0,2.6,0),vec3(1.75,2.8,1.6),.03);e=min(e,bx(q-vec3(1.7,1.9,1.4),vec3(1.3,2.1,1.5),.03));float r=roof(q-vec3(0,5.35,0),vec3(1.6,1.5,1.45),0.);r=min(r,roof((q-vec3(1.9,3.95,1.4)).zyx,vec3(1.6,1.2,1.4),0.));for(int i=0;i<3;i++){vec3 t=q-vec3(i==1?1.75:-1.75,4.6,i==2?1.6:-1.6);e=min(e,max(length(t.xz)-.52+.12*smoothstep(-.6,-1.1,t.y),abs(t.y)-1.1));r=min(r,max((length(t.xz)-.62*(1.-(t.y-1.05)/1.35))*.7,1.05-t.y));}d=U(d,vec2((e+w)*.75,2.));d=U(d,vec2(r*.6,4.));d=U(d,vec2(bx(q-vec3(.5,6.6,.9),vec3(.3,.9,.26),.02)*.8,2.));for(int j=0;j<4;j++)for(int i=0;i<2;i++)if(!(j==0&&i==0))d=U(d,vec2(win(q-vec3(-.65+1.3*float(i),1.+1.25*float(j),-1.62),vec2(.17,.28)),j==2&&i==1?5.:3.));d=U(d,vec2(max(arch(q.xy-vec2(-.6,.1),.32,.75),abs(q.z+1.62)-.09),3.));}
  if(V==2){q.xz=rt(-.2)*q.xz;float e=bx(q-vec3(0,2.2,0),vec3(3.4,2.4,1.6),.02);e=min(e,bx(q-vec3(0,4.65,0),vec3(3.55,.14,1.75),.01));float r=max(max(dot(vec2(abs(q.z)-1.6,q.y-4.7),normalize(vec2(.9,1.2)))-.0,dot(vec2(abs(q.x)-3.4,q.y-4.7),normalize(vec2(.9,1.2)))),4.7-q.y);r=max(r,q.y-5.7);float pd=roof(q-vec3(0,4.75,-1.55),vec3(1.35,.75,.25),0.);e=min(e,pd);for(int i=0;i<4;i++)e=min(e,cy(q-vec3(-.9+.6*float(i),1.2,-2.25),1.25,.11));e=min(e,bx(q-vec3(0,2.52,-2.),vec3(1.15,.14,.5),.01));d=U(d,vec2((e+w*.6)*.8,2.));d=U(d,vec2(r*.7,4.));d=U(d,vec2(min(bx(q-vec3(-2.3,6.1,.1),vec3(.5,.7,.3),.02),bx(q-vec3(2.3,6.1,.1),vec3(.5,.7,.3),.02))*.8,2.));for(int j=0;j<3;j++)for(int i=0;i<7;i++){if(i==3&&j==0)continue;float x=-2.85+.95*float(i);d=U(d,vec2(win(q-vec3(x,j==0?1.05:j==1?2.75:4.05,-1.62),vec2(.21,j==2?.24:.44)),(i==1&&j==1)||(i==5&&j==2)?5.:3.));}d=U(d,vec2(win(q-vec3(0,.85,-1.62),vec2(.28,.75)),3.));}
  if(V==3){q.xz=rt(.22)*q.xz;float e=bx(q-vec3(0,1.6,.3),vec3(3.3,1.8,1.3),.02),r=roof((q-vec3(0,3.35,.3)).zyx,vec3(1.6,1.3,3.45),0.);for(int i=-1;i<2;i++){float f=float(i),z=i==0?-.95:-1.15;e=min(e,bx(q-vec3(2.3*f,1.85,z),vec3(.85,2.,.7),.02));r=min(r,roof(q-vec3(2.3*f,3.8,z+.35),vec3(1.05,1.55,1.15),0.));d=U(d,vec2(win(q-vec3(2.3*f,3.,z-.72),vec2(.42,.36)),i==1?5.:3.));if(i!=0)d=U(d,vec2(win(q-vec3(2.3*f,1.3,z-.72),vec2(.5,.45)),i<0?5.:3.));d=U(d,vec2(win(q-vec3(2.3*f,4.35,z-.72),vec2(.13,.22)),3.));}d=U(d,vec2((e+w)*.8,2.));d=U(d,vec2(r*.65,4.));d=U(d,vec2(max(arch(q.xy-vec2(0,.1),.38,.85),abs(q.z+1.67)-.09),3.));float c=9.;for(int i=0;i<4;i++)c=min(c,cy(q-vec3(i<2?-1.35+.36*float(i):.8+.36*float(i-1),5.3,.4),1.05,.15));d=U(d,vec2(c*.8,2.));}
  for(int k=0;k<9;k++){float f=float(k);vec3 g=p-vec3(-4.4+1.1*f,.55,-3.);if(k==4||k==5)continue;float b=V==1?bx(g,vec3(.6,.42,.16),.02)-.1*(fb(p*2.)-.5):min(bx(g,vec3(.035,.7,.035),0.),bx(g-vec3(0,.35,0),vec3(.56,.035,.03),0.));if(V!=1){for(int j=-1;j<2;j++)b=min(b,bx(g-vec3(.28*float(j),.05,0),vec3(.025,.62,.025),0.));}d=U(d,vec2(b,V==1?2.:7.));}}
 if(S==7){float w=.05*(fb(p*2.)-.5);vec3 q=p-vec3(.4,.05,2.4);
  if(V==1){q.xz=rt(.45)*q.xz;float e=bx(q-vec3(-1.,1.1,0),vec3(2.4,1.2,1.15),.02);float tw=bx(q-vec3(2.2,1.7,0),vec3(.85,2.,.85),.03);vec3 s=q-vec3(2.2,3.7,0);float an=max(abs(s.x),abs(s.z)),sp=max((max(an,(abs(s.x)+abs(s.z))*.75)-.95*(1.-s.y/3.7))*.75,-s.y);d=U(d,vec2((min(e,tw)+w)*.75,2.));d=U(d,vec2(min(roof((q-vec3(-1.05,2.28,0)).zyx,vec3(1.4,1.35,2.5),0.),sp)*.65,4.));for(int i=0;i<3;i++)d=U(d,vec2(max(goth(q.xy-vec2(-2.4+1.2*float(i),.75),.19,.55),abs(q.z+1.16)-.09),i==0?5.:3.));d=U(d,vec2(max(goth(q.xy-vec2(2.2,2.6),.2,.4),abs(q.z+.86)-.09),3.));d=U(d,vec2(max(goth(q.xy-vec2(2.2,.1),.32,.7),abs(q.z+.86)-.09),3.));}
  if(V==2){q.xz=rt(-.75)*q.xz;float e=bx(q-vec3(0,1.,0),vec3(1.3,1.1,2.3),.03);float r=roof(q-vec3(0,2.05,0),vec3(1.6,1.6,2.4),0.);vec3 b=q-vec3(0,3.95,-2.25);float bc=bx(b,vec3(.42,.6,.2),.02);bc=max(bc,-max(arch(b.xy-vec2(0,-.35),.2,.35),-9.));bc=min(bc,roof(b-vec3(0,.58,0),vec3(.55,.45,.28),0.));e=min(e,max(roof(q-vec3(0,2.05,-2.2),vec3(1.45,1.75,.18),0.),-9.));d=U(d,vec2((min(e,bc)+w)*.7,2.));d=U(d,vec2(r*.65,4.));d=U(d,vec2(max(length(b.xy-vec2(0,-.12))-.13,abs(b.z)-.06),7.));d=U(d,vec2(max(goth(q.xy-vec2(0,.05),.36,.75),abs(q.z+2.32)-.12),3.));d=U(d,vec2(max(length(q.xy-vec2(0,2.45))-.24,abs(q.z+2.38)-.09),3.));for(int i=0;i<3;i++)d=U(d,vec2(max(goth(q.zy-vec2(-1.3+1.3*float(i),.8),.16,.5),abs(q.x+1.31)-.09),i==1?5.:3.));vec3 c=p-vec3(2.7,1.05,-1.9);c.xy=rt(-.06)*c.xy;float x=min(bx(c,vec3(.17,1.25,.13),.03),bx(c-vec3(0,.62,0),vec3(.55,.15,.12),.03));x=min(x,max(abs(length(c.xy-vec2(0,.62))-.4)-.08,abs(c.z)-.09));x=min(x,bx(c-vec3(0,-1.05,0),vec3(.42,.2,.36),.04));d=U(d,vec2(x*.8,2.));}
  if(V==3){q.xz=rt(-.38)*q.xz;float n=.14*(fb(p*2.4)-.5);float top=2.4+.5*sin(q.x*2.3)+.8*(n3(q*2.)-.5);float e=max(max(bx(q-vec3(0,1.5,0),vec3(3.2,2.4,1.3),.03),-bx(q-vec3(0,2.,0),vec3(2.85,4.,.95),0.)),q.y-top);e=max(e,-max(goth(vec2(mod(q.x+.6,1.7)-.85,q.y-.7),.3,.7),-9.));vec3 g=q-vec3(-3.,0,0);float ga=max(max(bx(g-vec3(0,2.6,0),vec3(.22,3.,1.4),.02),g.y-4.7+1.25*abs(g.z)),-goth(g.zy-vec2(0,1.),.55,1.1));vec3 h=q-vec3(3.1,0,0);float gb=max(bx(h-vec3(0,2.4,0),vec3(.24,3.,1.4),.02),h.y-4.2+1.1*abs(h.z)-.6*n3(h*3.));e=min(e,min(ga,gb));e+=.8*brk(vec2(q.x+q.z,q.y))-n;d=U(d,vec2(e*.5,2.));}
  for(int i=0;i<9;i++){float f=float(i),k=fract(sin(f*9.1+float(V)*2.)*77.),k2=fract(sin(f*4.7+float(V))*31.);vec3 g=p-vec3(-3.3+.82*f+.3*k,.02,-4.1+1.9*k2);if(V==2&&f>5.)continue;g.xy=rt((k-.5)*.42)*g.xy;g.xz=rt((k2-.5)*.7)*g.xz;float H=.3+.2*k,gs;if(k>.72)gs=min(bx(g-vec3(0,H*1.4,0),vec3(.09,H*1.5,.07),.01),bx(g-vec3(0,H*2.,0),vec3(.27,.08,.07),.01));else gs=min(bx(g-vec3(0,H*.5,0),vec3(.23,H,.07),.01),max(length(g.xy-vec2(0,H*1.5))-.23,abs(g.z)-.07));d=U(d,vec2(gs-.03*(fb(g*5.)-.5),2.));}}
 if(S==8){if(V==3){vec3 g=p-vec3(1.75,1.3,-1.6);d=U(d,vec2(bx(g,vec3(.08,1.5,.08),.01),7.));vec3 a=g-vec3(.42,1.05,0);a.xy=rt(-.06)*a.xy;d=U(d,vec2(bx(a,vec3(.62,.16,.035),.01),2.));a=g-vec3(-.42,.65,0);a.xy=rt(.08)*a.xy;d=U(d,vec2(bx(a,vec3(.58,.15,.035),.01),2.));}else if(V<4)for(int i=0;i<3;i++){float f=float(i);vec3 g=p-vec3(V==1?2.2-2.1*f:-1.9+1.2*f*f,.45,-1.2+4.6*f);d=U(d,vec2((bx(g,vec3(.42,.26,.35),.12)-.25*(fb(g*2.+f)-.5))*.6,2.));}}
 if(S==9){float n=.09*(fb(p*2.2)-.5);vec3 q=p-vec3(0,0,1.6);
  if(V==1){float hum=1.25-.02*q.x*q.x,b=max(max(q.y-hum,abs(q.z)-.8),max(abs(q.x)-6.2,-q.y-1.4));vec2 u=vec2(abs(q.x)-1.55,q.y+.85);float rr=length(u*vec2(1.,1.05));b=max(b,-(rr-1.18));b=min(b,max(bx(q-vec3(0,-.3,-.95),vec3(.3,1.35,.5),.02),abs(q.x)+(-q.z-1.)*.8-.35));float a=atan(u.x,u.y)*3.6;b+=(rr<1.5?.05*smoothstep(.84,1.,abs(fract(a)-.5)*2.):brk(q.xy))-n;d=U(d,vec2(b*.6,2.));d=U(d,vec2(max(max(abs(q.y-hum-.12)-.15,abs(abs(q.z)-.72)-.11),abs(q.x)-6.2)*.7,2.));}
  if(V==2){for(int i=0;i<5;i++){float f=float(i),k=fract(sin(f*6.1)*39.);vec3 z=q-vec3(-4.+2.*f,-.45,0);d=U(d,vec2((bx(z,vec3(.38,.75+.1*k,.8),.1)-.2*(fb(z*2.+f)-.5))*.6,2.));if(i<4){z=q-vec3(-3.+2.*f,.48+.06*k,0);z.xy=rt((k-.5)*.07)*z.xy;d=U(d,vec2((bx(z,vec3(1.12,.17,.62),.07)-.13*(fb(z*2.4+f*3.)-.5))*.6,2.));}}}
  if(V==3){float hum=2.35-.17*q.x*q.x,b=max(max(q.y-hum,abs(q.z)-.6),max(abs(q.x)-4.4,-q.y-1.4));vec2 u=q.xy-vec2(0,-.8);float rr=length(u*vec2(1.,.86));b=max(b,-(rr-1.95));b+=(rr<2.3?.05*smoothstep(.84,1.,abs(fract(atan(u.x,u.y)*4.8)-.5)*2.):brk(q.xy))-n;d=U(d,vec2(b*.55,2.));}
  d=U(d,vec2(p.y+.98,6.));}
 return d;}
float smn(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.))-r;}
float ell(vec3 p,vec3 r){return (length(p/r)-1.)*min(r.x,min(r.y,r.z));}
float cone(vec3 p,float h,float r0,float r1){float k=clamp(p.y/h,0.,1.);return max((length(p.xz)-mix(r0,r1,k))*.9,abs(p.y-h*.5)-h*.5);}
/* places with a drawing of their own: 10 the statue at Combwell, 11 St Mark's Eve at Burton */
vec2 mapO(vec3 p){vec2 d=vec2((p.y-(.10*(fb(vec3(p.xz*.7,1.))-.5)))*.8,1.);
 if(S==10){
  float lf=.50*(fb(p*2.1)-.5)+.16*(n3(p*9.)-.5);
  float he=bx(p-vec3(0,1.45,2.2),vec3(6.5,1.5,1.5),.25);he=smn(he,ell(p-vec3(-1.75,2.9,1.9),vec3(1.0,.95,1.1)),.5);he=smn(he,ell(p-vec3(1.8,2.85,1.9),vec3(1.,.95,1.1)),.5);he=smn(he,ell(p-vec3(0.,3.35,2.),vec3(1.35,.62,1.)),.6);
  float al=max((p.y<2.15?abs(p.x)-1.12:length(p.xy-vec2(0,2.15))-1.12),abs(p.z-.6)-1.75);
  he=max(he+lf,-(al+.35*lf));d=U(d,vec2(he*.55,4.));
  d=U(d,vec2(max(al+.02,abs(p.z-2.3)-.06),3.));
  float w=.05*(fb(p*4.)-.5);
  vec3 q=p-vec3(.02,0,.15);
  float pl=bx(q-vec3(0,.12,0),vec3(.66,.16,.56),.03);pl=min(pl,bx(q-vec3(0,.42,0),vec3(.5,.3,.42),.03));pl=min(pl,bx(q-vec3(0,.74,0),vec3(.6,.06,.5),.02));d=U(d,vec2((pl+w)*.75,2.));
  vec3 b=q-vec3(0,.8,0);float a=atan(b.x,b.z);
  float sk=cone(b,1.02,.46,.30)-.035*sin(a*9.+1.5*sin(b.y*3.))*smoothstep(1.05,.2,b.y);
  float to=ell(b-vec3(0,1.22,.02),vec3(.36,.46,.25));float bd=smn(sk,to,.12);bd=min(bd,max(length(b.xz*vec2(1.,1.25))-.335,abs(b.y-.96)-.045));
  bd=smn(bd,cap(b,vec3(-.32,1.48,0),vec3(-.47,1.08,-.08),.115),.06);bd=smn(bd,cap(b,vec3(.32,1.48,0),vec3(.47,1.10,-.08),.115),.06);
  bd=smn(bd,cap(b,vec3(-.47,1.08,-.08),vec3(-.10,1.10,-.36),.085),.04);bd=smn(bd,cap(b,vec3(.47,1.10,-.08),vec3(.12,1.20,-.36),.085),.04);
  bd=min(bd,ell(b-vec3(.0,1.06,-.40),vec3(.17,.16,.14)));bd=min(bd,cap(b,vec3(.04,1.12,-.42),vec3(.11,1.38,-.40),.045));
  d=U(d,vec2((bd+w*.7)*.7,2.));
  vec3 r=b-vec3(0,1.70,-.02);r.yz=rt(.18)*r.yz;float ra=atan(r.x,r.z);d=U(d,vec2((max(length(r.xz)-.37-.02*sin(ra*22.),abs(r.y+.02*sin(ra*22.))-.06)+w*.4)*.6,2.));
  /* a head that was never his: a bit too big, and it isn't looking where the rest of him looks */
  vec3 h=b-vec3(.05,2.10,-.05);h.xz=rt(-.30)*h.xz;h.xy=rt(.13)*h.xy;
  float hd=ell(h,vec3(.225,.31,.25));hd=smn(hd,ell(h-vec3(0,-.17,-.06),vec3(.15,.16,.16)),.08);hd=smn(hd,cap(h,vec3(0,.05,-.235),vec3(0,-.055,-.285),.032),.03);
  for(int i=-1;i<2;i+=2)hd=max(hd,-ell(h-vec3(.092*float(i),.055,-.245),vec3(.068,.058,.095)));hd=max(hd,-bx(h-vec3(0,-.155,-.225),vec3(.07,.011,.05),0.));
  d=U(d,vec2(hd*.7,2.));
  for(int i=0;i<2;i++){float sd=float(i)*2.-1.;vec3 g=p-vec3(sd*3.05,.0,-1.2+.5*float(i));float c=max((length(g.xz)-.62*(1.-g.y/2.5))*.8,-g.y);d=U(d,vec2((c+.5*lf)*.6,4.));}
 }
 if(S==11){
  float w=.05*(fb(p*2.)-.5);vec3 q=p-vec3(1.15,0,2.4);q.xz=rt(-.16)*q.xz;
  float e=bx(q-vec3(0,3.2,1.2),vec3(2.35,3.7,1.4),.03);e=min(e,bx(q-vec3(0,.2,1.15),vec3(2.5,.42,1.5),.03));e=min(e,bx(q-vec3(-2.35,1.8,-.05),vec3(.3,2.1,.34),.03));e=min(e,bx(q-vec3(2.35,1.8,-.05),vec3(.3,2.1,.34),.03));e=min(e,bx(q-vec3(0,4.05,1.15),vec3(2.45,.09,1.48),.01));
  vec2 u=q.xy;float ar=arch(u,.72,1.55);e=max(e,-max(ar,abs(q.z+.2)-1.1));
  e+=.7*brk(vec2(q.x+q.z,q.y)*vec2(.85,.8))*step(.75,ar)+w;d=U(d,vec2(e*.65,2.));
  for(int i=0;i<3;i++){float f=float(i),k=arch(u,.80+.2*f,1.55);float an=u.y<1.55?u.y*3.2:atan(u.x,u.y-1.55)*3.6+20.;float zz=.055*(abs(fract(an+f*.5)-.5)*2.);float o=max(max(abs(k)-.07-(i==1?zz:0.),abs(q.z+.24+.05*f)-.12),-q.y);d=U(d,vec2((o+w*.4)*.6,2.));}
  d=U(d,vec2(max(ar,abs(q.z-.75)-.05),3.));
  d=U(d,vec2(max(max(arch(q.xy-vec2(0,5.),.2,.4),4.9-q.y),abs(q.z+.2)-.09),3.));
  /* the minister, with his book */
  vec3 m=p-vec3(-.85,0,-.35);float a=atan(m.x,m.z);float g=cone(m,1.35,.50,.23)-.028*sin(a*8.+2.*m.y)*smoothstep(1.3,.2,m.y);g=smn(g,ell(m-vec3(0,1.28,0),vec3(.29,.2,.2)),.1);g=smn(g,cap(m,vec3(-.05,1.3,-.16),vec3(.33,1.08,-.33),.085),.05);g=smn(g,cap(m,vec3(.25,1.3,.05),vec3(.42,1.08,-.22),.08),.05);d=U(d,vec2((g+w*.4)*.7,2.));
  d=U(d,vec2(max(length(m.xz)-.21,abs(m.y-1.48)-.03),5.));vec3 mh=m-vec3(.03,1.68,0);d=U(d,vec2(ell(mh,vec3(.135,.18,.155)),2.));d=U(d,vec2(min(max(length(mh.xz)-.33,abs(mh.y-.12)-.018),max(length(mh.xz)-.155+.12*(mh.y-.12),abs(mh.y-.25)-.14)),7.));
  vec3 bk=m-vec3(.47,1.15,-.32);bk.xy=rt(-.35)*bk.xy;bk.x=abs(bk.x);bk.xy=rt(.22)*bk.xy;d=U(d,vec2(bx(bk-vec3(.11,0,0),vec3(.11,.016,.14),0.),5.));
  /* the neighbour in his winding sheet, tied over the head and at the feet, as they were buried then */
  vec3 s=p-vec3(-2.25,.04,-.65);s.xy=rt(-.05)*s.xy;float sa=atan(s.x,s.z);float rr=.23+.13*smoothstep(0.,.45,s.y)-.02*smoothstep(.6,1.15,s.y)-.15*smoothstep(1.28,1.52,s.y);float sh=max((length(s.xz)-rr-.028*sin(sa*7.+3.*s.y))*.7,abs(s.y-.76)-.76);sh=smn(sh,ell(s-vec3(0,1.62,-.02),vec3(.19,.24,.2))+.012*sin(sa*9.),.10);
  float kn=smn(cone(s-vec3(0,1.80,0),.12,.09,.05),max((length(s.xz)-.05-.75*max(s.y-1.92,0.)-.03*sin(sa*6.))*.6,abs(s.y-2.03)-.13),.03);sh=min(sh,kn);sh=min(sh,max(length(s.xz)-.26-.05*sin(sa*8.),abs(s.y-.03)-.04));d=U(d,vec2((sh+w*.3)*.7,8.));
  vec3 sf=s-vec3(.03,1.63,-.2);sf.xz=rt(.25)*sf.xz;for(int i=-1;i<2;i+=2)d=U(d,vec2(ell(sf-vec3(.068*float(i),.04,0),vec3(.036,.042,.06)),7.));d=U(d,vec2(ell(sf-vec3(0,-.085,.0),vec3(.032,.05,.06)),7.));
  /* the two who were watching, and couldn't move a foot */
  for(int i=0;i<2;i++){float f=float(i);vec3 v=p-vec3(2.12+.72*f,0,-1.6+.1*f);v.xz=rt(.25)*v.xz;float c=cone(v,.98-.12*f,.48,.26)-.025*sin(atan(v.x,v.z)*7.);c=smn(c,ell(v-vec3(-.04,.95-.1*f,-.05),vec3(.33,.27,.27)),.12);c=smn(c,cap(v,vec3(-.2,.95,-.2),vec3(-.36,1.12-.2*f,-.33),.075),.05);d=U(d,vec2((c+w*.4)*.7,2.));vec3 hh=v-vec3(-.15,1.38-.1*f,-.16);hh.xz=rt(-.30)*hh.xz;hh.xy=rt(.10)*hh.xy;hh/=1.22;d=U(d,vec2(smn(ell(hh,vec3(.17,.225,.18)),cap(hh,vec3(0,.02,-.17),vec3(0,-.045,-.21),.022),.03),8.));d=U(d,vec2(max(ell(hh-vec3(0,.05,.045),vec3(.185,.215,.19)),-(hh.z+.05+1.35*(hh.y-.075)+.25*abs(hh.x))),7.));;}
  for(int i=0;i<7;i++){float f=float(i),k=fract(sin(f*9.1+3.)*77.),k2=fract(sin(f*4.7+1.)*31.);vec3 g2=p-vec3(f<2.?-4.6+.9*f:f<4.?-3.6+.75*(f-2.):.15+.8*(f-4.),-.16,f<2.?1.6+k2:-3.5+.5*k2);g2.xy=rt((k-.5)*.4)*g2.xy;float H=.26+.16*k;float gs=min(bx(g2-vec3(0,H*.5,0),vec3(.25,H,.07),.01),max(length(g2.xy-vec2(0,H*1.5))-.25,abs(g2.z)-.07));if(f<2.)gs-=.02;d=U(d,vec2(gs-.03*(fb(g2*5.)-.5),2.));}
 }

 if(S==12){ /* Charing: the inside of the chimney. The nail is drawn in cut.py */
  vec3 q=p-vec3(0,1.6,1.);float row=floor(q.y*2.1);vec2 c=vec2(q.x*1.15+mod(row,2.)*.5,q.y*2.1);vec2 e=abs(fract(c)-.5);float mo=max(smoothstep(.40,.47,e.x),smoothstep(.36,.45,e.y));
  float bow=.10*q.x*q.x;float w=(q.z+bow+.09*mo-.16*(fb(p*2.6)-.5)-.05*(n3(p*7.)-.5))*.6;d=vec2(-w,2.);
 }
 if(S==13){ /* Eastry: the King's hall, his chair, and what stood up over it */
  float w=.05*(fb(p*2.)-.5);float bk=p.z*-1.+6.2;d=U(d,vec2((bk-.05*smoothstep(.36,.5,abs(fract(p.x*1.1)-.5))+w)*.7,2.));
  for(int i=0;i<3;i++)for(int k=0;k<2;k++){float sd=float(k)*2.-1.;vec3 q=p-vec3(sd*3.05,2.6,-1.6+2.9*float(i));d=U(d,vec2((bx(q,vec3(.24,2.7,.24),.04)+w*.6)*.8,2.));vec3 b=q-vec3(-sd*.62,1.75,0);b.xy=rt(sd*.75)*b.xy;d=U(d,vec2((bx(b,vec3(.12,.95,.12),.02)+w*.4)*.8,2.));d=U(d,vec2((bx(p-vec3(0,4.95,-1.6+2.9*float(i)),vec3(3.5,.20,.2),.03)+w*.5)*.8,2.));}
  float st=bx(p-vec3(0,.10,4.3),vec3(1.9,.14,1.2),.02);st=min(st,bx(p-vec3(0,.32,4.5),vec3(1.4,.14,.95),.02));d=U(d,vec2((st+w*.5)*.8,2.));
  vec3 c=p-vec3(0,.46,4.6);float ch=bx(c-vec3(0,.42,0),vec3(.62,.10,.5),.03);ch=min(ch,bx(c-vec3(0,1.15,.45),vec3(.62,1.15,.08),.03));for(int i=0;i<2;i++){float sd=float(i)*2.-1.;ch=min(ch,bx(c-vec3(sd*.60,.55,-.05),vec3(.08,.55,.5),.02));ch=min(ch,length(c-vec3(sd*.6,2.4,.45))-.14);}d=U(d,vec2((ch+w*.3)*.8,7.));
  d=U(d,vec2(max(length((p-vec3(0,0,3.6)).xz)-.30-.03*sin(p.y*3.)-.12*smoothstep(1.1,0.,p.y),-p.y)*.8,5.));
  for(int i=0;i<3;i++){float f=float(i);vec3 v=p-(i==0?vec3(-1.75,0,-1.1):i==1?vec3(-2.35,0,-.3):vec3(2.0,0,-1.5));v.xz=rt(i==2?-.5:.5)*v.xz;v.xy=rt(i==2?-.16:.16)*v.xy;float b=cone(v,1.12-.1*f,.46,.24)-.025*sin(atan(v.x,v.z)*7.);b=smn(b,ell(v-vec3(0,1.12-.1*f,0),vec3(.31,.22,.24)),.1);b=smn(b,cap(v,vec3(.12,1.1-.1*f,.05),vec3(.10,1.48-.1*f,.34),.08),.05);b=smn(b,cap(v,vec3(-.2,1.1-.1*f,.05),vec3(-.08,1.50-.1*f,.32),.08),.05);d=U(d,vec2((b+w*.4)*.7,8.));d=U(d,vec2(ell(v-vec3(0,1.52-.1*f,.06),vec3(.165,.2,.175)),7.));}
 }
 if(S==16){ /* Stevenage: six hills in a row beside the road */
  for(int i=0;i<6;i++){float f=float(i);vec3 q=p-vec3(-3.3+1.75*f,-.35,-.6+2.15*f);float r=1.12+.06*sin(f*2.3);d=U(d,vec2((length(q/vec3(r*1.12,2.0+.12*sin(f*4.),r*1.1))-1.)*.9-.07*(fb(p*1.6)-.5),2.));}
 }
 if(S==17){ /* the woe-water: yews, and a stream that isn't always there */
  float c=1.0*sin(p.z*.42+.5)-.2;float bank=smoothstep(.55,1.35,abs(p.x-c));d=vec2((p.y-(.12*(fb(vec3(p.xz*.8,1.))-.5)+.42*bank-.42+1.1*smoothstep(3.,9.,abs(p.x-c))))*.7,1.);d=U(d,vec2(p.y+.18,6.));
  for(int i=0;i<9;i++){float f=float(i),k=fract(sin(f*7.7)*53.),sd=mod(f,2.)*2.-1.;vec3 q=p-vec3(sin((-1.+1.9*f)*.42+.5)-.2+sd*(2.5+.9*k),.2,-1.+1.9*f);float h=2.3+.9*k;float y=ell(q-vec3(0,h*.62,0),vec3(1.25+.35*k,h*.72,1.2))+.62*(fb(p*1.9+f)-.5)+.16*(n3(p*8.)-.5);d=U(d,vec2(y*.5,4.));d=U(d,vec2((cone(q+vec3(0,.3,0),1.6,.34,.22)+.07*(fb(p*3.)-.5))*.7,7.));}
 }
 if(S==18){ /* Calverton: the wall along Gib Lane, the stone with the two gibbets on it, and the gibbet itself behind. The carving, the date and the irons are drawn in cut.py */
  vec3 q=p-vec3(0,.72,1.2);float hum=1.22+.05*sin(p.x*1.3)+.04*sin(p.x*3.1);float w=max(max(q.y-hum,abs(q.z)-.34),-q.y-1.4)-.05*(fb(p*2.4)-.5)+brk(q.xy);w=min(w,max(max(abs(q.y-hum-.06)-.10,abs(q.z)-.46),-9.)-.04*(fb(p*3.)-.5));
  float st=bx(q-vec3(.05,.12,-.40),vec3(.98,.66,.12),.05)-.02*(fb(p*3.)-.5);d=U(d,vec2(w*.55,2.));d=U(d,vec2(st*.8,8.));
  vec3 g=p-vec3(2.55,0,2.3);float b=bx(g-vec3(0,2.5,0),vec3(.12,2.6,.12),.01);b=min(b,bx(g-vec3(-.62,4.92,0),vec3(.95,.10,.10),.01));vec3 k=g-vec3(-.40,4.52,0);k.xy=rt(.78)*k.xy;b=min(b,bx(k,vec3(.07,.55,.07),.01));d=U(d,vec2(b*.8,7.));
 }
 if(S==19){ /* near Aylesbury: the black dog standing in the gap in the hedge, and the milk pails put down in front of it. Its eyes and the pail handles are drawn in cut.py */
  float gp=1.72+.18*sin(p.y*3.)+.12*sin(p.y*7.+1.);vec3 q=p-vec3(0,1.0,1.4);float h=max(max(abs(q.z)-.62,abs(q.y)-1.30-.14*sin(p.x*1.7)-.1*sin(p.x*4.1)),gp-abs(p.x));h+=.75*(fb(p*2.1)-.5)+.22*(n3(p*9.)-.5);d=U(d,vec2(h*.45,4.));
  for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec3 v=p-vec3(s*1.86,0,1.05);v.xy=rt(s*.07)*v.xy;d=U(d,vec2((cap(v,vec3(0,-.2,0),vec3(0,2.05,0),.11)-.03*(fb(p*5.)-.5))*.8,7.));}
  vec3 g=p-vec3(.14,.04,.55);g.xz=rt(-.98)*g.xz;
  float b=ell(g-vec3(0,1.16,.30),vec3(.34,.37,.80));b=smn(b,ell(g-vec3(0,1.17,-.38),vec3(.36,.47,.42)),.18);b=smn(b,cap(g,vec3(0,1.38,-.55),vec3(0,1.74,-.86),.22),.16);
  for(int i=0;i<2;i++){float s=float(i)*2.-1.;b=smn(b,cap(g,vec3(s*.19,1.0,-.46),vec3(s*.21,.08,-.50-.10*s),.095),.09);b=smn(b,ell(g-vec3(s*.21,.05,-.58-.10*s),vec3(.11,.07,.17)),.05);
   b=smn(b,cap(g,vec3(s*.18,1.05,.92),vec3(s*.21,.62,1.06+.12*s),.15),.10);b=smn(b,cap(g,vec3(s*.21,.62,1.06+.12*s),vec3(s*.21,.08,.98+.12*s),.08),.06);b=smn(b,ell(g-vec3(s*.21,.05,.90+.12*s),vec3(.11,.07,.16)),.05);}
  b=smn(b,cap(g,vec3(0,1.28,1.05),vec3(0,.98,1.52),.075),.1);b=smn(b,cap(g,vec3(0,.98,1.52),vec3(0,.80,1.78),.06),.06);
  vec3 e=p-vec3(-.60,1.92,.02);b=smn(b,ell(e,vec3(.27,.25,.28)),.12);b=smn(b,cap(e,vec3(0,-.07,-.18),vec3(-.02,-.13,-.40),.135),.08);
  for(int i=0;i<2;i++){float s=float(i)*2.-1.;b=smn(b,cap(e,vec3(s*.17,.17,.03),vec3(s*.33,.24,.02),.075),.05);b=smn(b,cap(e,vec3(s*.33,.24,.02),vec3(s*.40,.02,-.04),.06),.04);}
  b-=.07*(n3(g*vec3(10.,6.,10.))-.5);d=U(d,vec2(b*.65,7.));
  for(int i=0;i<2;i++){float s=float(i);vec3 v=p-vec3(-1.75+.92*s,.27,-1.75-.34*s);float r=.25+.10*v.y;float e=max(abs(length(v.xz)-r)-.02,abs(v.y)-.27);e=min(e,max(length(v.xz)-r,abs(v.y+.22)-.03));e=min(e,max(abs(length(v.xz)-r-.012)-.022,min(abs(v.y-.15),abs(v.y+.14))-.022));d=U(d,vec2(e*.7,2.));}
  {vec3 v=p-vec3(-.95,.10,-2.75);v.xz=rt(.16)*v.xz;v.y-=.16*exp(-v.x*v.x*7.);float y=max(length(v.yz)-.085+.02*abs(v.x),abs(v.x)-1.05);d=U(d,vec2(y*.6,2.));}
 }
 if(S==20||S==21){ /* the lane at Hoe Benham, and the one near Well House: banks, hedges, and the road going away */
  float c=.5*sin(p.z*.22+(S==21?2.:0.));float b=smoothstep(1.55,2.25,abs(p.x-c));d=vec2((p.y-(.10*(fb(vec3(p.xz*.8,1.))-.5)+.62*b))*.7,1.);
  float hz=S==20?-1.6:.6;float he=max(max(abs(abs(p.x-c)-3.3)-1.0,p.y-2.35-.22*sin(p.z*1.3)-.12*sin(p.z*3.1)),hz-p.z)+.75*(fb(p*1.9)-.5)+.2*(n3(p*8.)-.5);d=U(d,vec2(he*.42,4.));
 }
 if(S==20){ /* a painter's pupil with her easel under her arm, and what was behind her. The eyes are drawn in cut.py */
  vec3 b=p-vec3(-.62,.02,-1.35);float a=atan(b.x,b.z);float g=cone(b,1.12,.42,.17)-.025*sin(a*11.)*smoothstep(1.,.1,b.y);g=smn(g,ell(b-vec3(0,1.33,0),vec3(.235,.33,.17)),.08);g=smn(g,cap(b,vec3(-.2,1.52,0),vec3(-.36,1.05,-.05),.075),.05);g=smn(g,cap(b,vec3(.2,1.52,0),vec3(.34,1.12,-.12),.075),.05);g=smn(g,cap(b,vec3(0,1.6,0),vec3(0,1.75,0),.06),.04);d=U(d,vec2(g*.75,2.));
  float hd=ell(b-vec3(0,1.84,-.02),vec3(.125,.155,.135));d=U(d,vec2(hd*.8,8.));float ht=min(ell(b-vec3(0,1.955,0),vec3(.31,.045,.29)),ell(b-vec3(0,2.03,0),vec3(.155,.11,.155)));d=U(d,vec2(ht*.7,7.));
  float e=9.;for(int i=0;i<3;i++){float k=float(i);e=min(e,cap(b,vec3(-.30+.03*k,.55+.05*k,-.52-.05*k),vec3(.62+.10*k,1.62-.07*k,.10),.028));}d=U(d,vec2(e*.8,7.));d=U(d,vec2(bx(b-vec3(-.40,.86,-.06),vec3(.08,.12,.2),.02)*.8,7.));
  vec3 q=p-vec3(.72,.04,.35);q.xz=rt(-.62)*q.xz;float m=ell(q-vec3(0,.74,.20),vec3(.38,.41,.95));m=smn(m,ell(q-vec3(0,.72,-.72),vec3(.30,.32,.36)),.20);m=smn(m,ell(q-vec3(0,.74,-1.02),vec3(.225,.25,.26)),.12);m=smn(m,cap(q,vec3(0,.70,-1.15),vec3(0,.62,-1.70),.078),.07);m=smn(m,ell(q-vec3(0,.615,-1.77),vec3(.105,.10,.04)),.02);
  for(int i=0;i<2;i++){float s=float(i)*2.-1.;m=smn(m,cap(q,vec3(s*.18,.50,-.48),vec3(s*.19,.06,-.52-.12*s),.075),.08);m=smn(m,cap(q,vec3(s*.18,.52,.80),vec3(s*.19,.06,.86+.12*s),.085),.09);vec3 r=q-vec3(s*.20,.99,-1.08);r.yz=rt(-.7)*r.yz;r.xy=rt(s*.35)*r.xy;m=smn(m,ell(r,vec3(.10,.17,.03)),.03);}
  {float k=q.z-1.12;m=min(m,cap(q,vec3(0,.90,1.10),vec3(.07,1.02,1.27),.028));m=min(m,cap(q,vec3(.07,1.02,1.27),vec3(-.04,.92,1.36),.024));}
  d=U(d,vec2(m*.7,8.));
 }
 if(S==21){ /* the lady's horse, a stile, and the man on it with his tinderbox */
  vec3 q=p-vec3(-.75,.05,.55);q.xz=rt(-.72)*q.xz;float m=ell(q-vec3(0,1.38,.12),vec3(.36,.43,.92));m=smn(m,ell(q-vec3(0,1.44,-.62),vec3(.31,.43,.38)),.15);m=smn(m,cap(q,vec3(0,1.62,-.78),vec3(0,2.18,-1.22),.20),.16);m=smn(m,cap(q,vec3(0,2.25,-1.24),vec3(0,1.86,-1.66),.125),.09);
  for(int i=0;i<2;i++){float s=float(i)*2.-1.;m=smn(m,cap(q,vec3(s*.17,1.15,-.66),vec3(s*.18,.62,-.74-.16*s),.095),.08);m=smn(m,cap(q,vec3(s*.18,.62,-.74-.16*s),vec3(s*.18,.05,-.66-.10*s),.065),.04);m=smn(m,cap(q,vec3(s*.17,1.2,.78),vec3(s*.19,.66,.94+.10*s),.12),.08);m=smn(m,cap(q,vec3(s*.19,.66,.94+.10*s),vec3(s*.19,.05,.86+.12*s),.068),.04);m=smn(m,cap(q,vec3(s*.07,2.33,-1.18),vec3(s*.10,2.50,-1.18),.04),.03);}
  m=smn(m,cap(q,vec3(0,1.55,1.0),vec3(0,.72,1.26),.10),.09);
  vec3 b=q-vec3(0,1.72,.0);float g=ell(b-vec3(0,.48,0),vec3(.21,.36,.18));g=smn(g,cap(b,vec3(0,.72,0),vec3(0,.90,0),.06),.05);g=smn(g,ell(b-vec3(0,1.02,0),vec3(.13,.16,.14)),.03);g=smn(g,cap(b,vec3(0,.12,0),vec3(-.36,-.05,-.12),.18),.10);g=smn(g,cap(b,vec3(-.36,-.05,-.10),vec3(-.42,-.80,-.04),.20),.12);g=smn(g,cap(b,vec3(.0,.66,-.10),vec3(0,.28,-.46),.06),.05);g=smn(g,cap(b,vec3(0,1.12,.06),vec3(.0,.50,.40),.10),.10);
  m=min(m,g);d=U(d,vec2(m*.7,8.));
  float f=9.;for(int i=0;i<2;i++){float s=float(i);f=min(f,cap(p,vec3(1.05+1.35*s,-.2,-1.5+.25*s),vec3(1.05+1.35*s,1.72,-1.5+.25*s),.10));}for(int i=0;i<3;i++){float k=float(i);f=min(f,cap(p,vec3(.98,.45+.42*k,-1.5),vec3(2.5,.45+.42*k,-1.25),.055));}f=min(f,bx(p-vec3(1.7,.42,-1.62),vec3(.24,.05,.55),.02));d=U(d,vec2((f-.02*(fb(p*5.)-.5))*.8,2.));
  vec3 h=p-vec3(1.72,1.36,-1.46);float w=ell(h-vec3(0,.36,0),vec3(.27,.42,.20));w=smn(w,cap(h,vec3(-.1,.05,.0),vec3(-.36,-.05,.30),.13),.08);w=smn(w,cap(h,vec3(-.36,-.05,.30),vec3(-.40,-.62,.28),.10),.05);w=smn(w,cap(h,vec3(-.22,.60,0),vec3(-.42,.38,.16),.08),.05);w=smn(w,cap(h,vec3(-.42,.38,.16),vec3(-.26,.62,.26),.06),.04);w=smn(w,ell(h-vec3(-.03,.92,.03),vec3(.15,.18,.16)),.05);w=min(w,min(ell(h-vec3(-.03,1.03,.03),vec3(.30,.045,.30)),ell(h-vec3(-.03,1.12,.03),vec3(.17,.12,.17))));d=U(d,vec2(w*.72,7.));
 }
 if(S==22){ /* Bradfield: a brick chimney breast, by firelight. The pictures on the bricks are drawn in cut.py */
  d=vec2(p.y,2.);float wl=1.9-p.z;d=U(d,vec2(wl,2.));vec3 q=p-vec3(0,2.3,1.35);float c=bx(q,vec3(2.45,3.6,.75),.01);c=max(c,-max(arch(vec2(p.x,p.y),1.15,.62)+.0,abs(p.z-.9)-.75));d=U(d,vec2(c*.7,8.));
  d=U(d,vec2(bx(p-vec3(0,1.98,.48),vec3(2.62,.10,.28),.03)*.8,7.));d=U(d,vec2(bx(p-vec3(0,.05,.35),vec3(1.9,.08,.55),.02),2.));d=U(d,vec2(max(arch(vec2(p.x,p.y),1.15,.62),abs(p.z-1.5)-.1),3.));
  for(int i=0;i<3;i++){float k=float(i);d=U(d,vec2((cap(p,vec3(-.62+.2*k,.22+.10*k,.75),vec3(.55-.1*k,.20+.12*k,.95-.1*k),.10)-.05*(fb(p*4.)-.5))*.7,2.));}
  for(int i=0;i<2;i++){float s=float(i)*2.-1.;d=U(d,vec2((cone(p-vec3(s*2.3,2.08,.38),.42,.045,.045))*.8,5.));d=U(d,vec2(cone(p-vec3(s*2.3,2.08,.38),.06,.13,.13)*.8,7.));}
 }
 if(S==23){ /* Southcote: a gabled house with water all round it, and somebody on the bridge */
  float mo=smoothstep(1.2,.7,abs(p.z+.9+.12*sin(p.x*.9)));d=vec2((p.y-(.10*(fb(vec3(p.xz*.7,1.))-.5)-.75*mo))*.65,1.);d=U(d,vec2(p.y+.30,6.));
  vec3 q=p-vec3(.2,.1,3.2);q.xz=rt(-.2)*q.xz;float w=.03*(fb(p*2.)-.5);float e=bx(q-vec3(0,1.5,.3),vec3(3.1,1.7,1.2),.02),r=roof((q-vec3(0,3.15,.3)).zyx,vec3(1.5,1.25,3.25),0.);
  for(int i=-1;i<2;i++){float f=float(i),z=i==0?-1.05:-1.2;e=min(e,bx(q-vec3(2.15*f,1.6,z),vec3(.80,1.8,.62),.02));r=min(r,roof(q-vec3(2.15*f,3.38,z+.32),vec3(1.0,1.4,1.05),0.));d=U(d,vec2(win(q-vec3(2.15*f,2.55,z-.64),vec2(.38,.32)),3.));if(i!=0)d=U(d,vec2(win(q-vec3(2.15*f,1.1,z-.64),vec2(.42,.36)),i<0?3.:5.));}
  d=U(d,vec2((e+w)*.8,2.));d=U(d,vec2(r*.65,4.));d=U(d,vec2(max(arch(q.xy-vec2(0,.0),.36,.85),abs(q.z+1.68)-.09),3.));float c=9.;for(int i=0;i<3;i++)c=min(c,bx(q-vec3(-1.1+1.1*float(i),4.9,.4),vec3(.2,.9,.22),.02));d=U(d,vec2(c*.8,2.));
  float br=bx(p-vec3(-.35,.02,-.9),vec3(.62,.07,1.75),.02);for(int i=0;i<2;i++){float s=float(i)*2.-1.;br=min(br,cap(p,vec3(-.35+s*.62,.72,-2.6),vec3(-.35+s*.62,.72,.8),.045));for(int k=0;k<4;k++)br=min(br,cap(p,vec3(-.35+s*.62,-.6,-2.6+1.13*float(k)),vec3(-.35+s*.62,.78,-2.6+1.13*float(k)),.055));}d=U(d,vec2(br*.8,7.));
  vec3 b=p-vec3(-.35,.10,-1.75);float a=atan(b.x,b.z);float g=cone(b,1.35,.40,.23)-.03*sin(a*8.)*smoothstep(1.3,.2,b.y);g=smn(g,ell(b-vec3(0,1.36,0),vec3(.29,.26,.19)),.08);g=smn(g,cap(b,vec3(.24,1.42,0),vec3(.62,1.58,-.12),.075),.05);g=smn(g,cap(b,vec3(-.26,1.42,0),vec3(-.36,.95,-.10),.08),.05);g=min(g,max(length(b.xz)-.24,abs(b.y-1.63)-.04));g=smn(g,ell(b-vec3(0,1.82,0),vec3(.14,.18,.15)),.03);g=min(g,min(ell(b-vec3(0,1.97,0),vec3(.30,.04,.30)),cone(b-vec3(0,1.96,0),.26,.17,.13)));d=U(d,vec2(g*.72,8.));
 }
 if(S==24){ /* Kilchreest: a small bridge on the Loughrea road, a man hurrying over it, and his wife under the arch */
  float bank=smoothstep(1.9,3.1,abs(p.x+.2*sin(p.z)));d=vec2((p.y-(.10*(fb(vec3(p.xz*.7,1.))-.5)-1.05+1.25*bank))*.65,1.);
  float n=.09*(fb(p*2.2)-.5);vec3 q=p-vec3(0,0,1.6);float hum=1.62-.05*q.x*q.x,b=max(max(q.y-hum,abs(q.z)-.85),max(abs(q.x)-6.2,-q.y-1.4));vec2 u=q.xy-vec2(0,-.75);float rr=length(u*vec2(1.,.94));b=max(b,-(rr-1.72));b+=(rr<2.12?.05*smoothstep(.84,1.,abs(fract(atan(u.x,u.y)*4.6)-.5)*2.):brk(q.xy))-n;if(abs(rr-2.12)<.03)b+=.04;d=U(d,vec2(b*.55,2.));
  d=U(d,vec2(max(max(abs(q.y-hum-.12)-.15,abs(abs(q.z)-.76)-.12),abs(q.x)-6.2)*.7,2.));d=U(d,vec2(p.y+.95,6.));d=U(d,vec2(max(abs(p.x)-1.9,abs(p.z-2.6)-.05)+max(p.y-.95,0.),3.));
  vec3 m=p-vec3(-.12,-1.0,1.15);float a=atan(m.x,m.z);float g=cone(m,1.32,.36,.17)-.024*sin(a*7.+2.*m.y)*smoothstep(1.25,.2,m.y);g=smn(g,ell(m-vec3(0,1.22,0),vec3(.21,.18,.16)),.08);g=smn(g,cap(m,vec3(.12,1.24,-.05),vec3(.46,1.50,-.24),.055),.05);g=smn(g,cap(m,vec3(.46,1.50,-.24),vec3(.60,1.74,-.28),.045),.03);g=smn(g,ell(m-vec3(0,1.50,-.01),vec3(.135,.18,.145)),.05);g=smn(g,cap(m,vec3(0,1.60,.07),vec3(-.05,1.05,.13),.12),.07);d=U(d,vec2(g*.7,8.));
  vec3 h=p-vec3(1.72,1.50,1.05);float w=ell(h-vec3(0,1.02,0),vec3(.21,.36,.18));w=smn(w,cap(h,vec3(-.02,.78,0),vec3(.27,.42,-.03),.10),.07);w=smn(w,cap(h,vec3(.27,.42,-.03),vec3(.22,.02,-.03),.07),.04);w=smn(w,cap(h,vec3(-.04,.78,.05),vec3(-.24,.42,.05),.10),.07);w=smn(w,cap(h,vec3(-.24,.42,.05),vec3(-.50,.20,.05),.065),.04);w=smn(w,cap(h,vec3(.05,1.22,-.12),vec3(.34,.96,-.20),.06),.05);w=smn(w,cap(h,vec3(-.05,.95,0),vec3(-.32,.62,.10),.10),.08);w=smn(w,ell(h-vec3(.10,1.50,0),vec3(.12,.15,.13)),.05);w=min(w,min(ell(h-vec3(.10,1.60,0),vec3(.24,.035,.24)),ell(h-vec3(.09,1.70,0),vec3(.13,.11,.13))));d=U(d,vec2(w*.7,7.));
 }
 if(S==25){ /* Benmore: the coach with nobody's head on, and none on the horses, by a ruined house */
  float ru=.10*(fb(vec3(p.x*1.5,2.,p.z*1.5))-.5);d=vec2((p.y-(.10*(fb(vec3(p.xz*.7,1.))-.5)+ru+.5*smoothstep(1.4,3.,p.z)+.5*smoothstep(8.,30.,p.z)))*.7,1.);
  vec3 z=p-vec3(-6.4,1.5,17.);float hs=bx(z-vec3(0,1.6,0),vec3(1.9,2.0,1.2),.02);hs=min(hs,max(roof(z-vec3(0,3.6,0),vec3(1.25,1.25,1.9),0.),abs(abs(z.x)-1.7)-.2));vec3 zr=z;zr.xz=vec2(z.z,z.x);hs=min(hs,max(roof(zr-vec3(0,3.55,0),vec3(1.25,1.3,1.9),0.),abs(abs(z.x)-1.65)-.25));hs=min(hs,bx(z-vec3(1.65,5.1,0),vec3(.24,.75,.36),.02));hs=max(hs,-bx(z-vec3(0,3.3,0),vec3(1.45,1.6,.85),.02));hs=max(hs,-(length(z.xy-vec2(-.55,4.0))-.95));hs+=.10*(fb(p*2.)-.5);d=U(d,vec2(hs*.6,2.));
  for(int i=0;i<3;i++){vec3 w=z-vec3(-1.05+1.05*float(i),i==1?.75:1.5,-1.2);d=U(d,vec2(bx(w,vec3(.28,i==1?.95:.45,.12),0.),3.));}
  /* two pairs of horses, going to the left */
  float m=9.;for(int k=0;k<4;k++){float kx=float(k/2),kz=mod(float(k),2.),ph=float(k)*1.7;vec3 h=p-vec3(-2.75+2.15*kx+.42*kz,.12,-.55+.62*kz);
   float g=cap(h,vec3(-.46,1.12,0),vec3(.48,1.14,0),.27);g=smn(g,ell(h-vec3(.55,1.18,0),vec3(.32,.33,.27)),.1);g=smn(g,cap(h,vec3(-.56,1.18,0),vec3(-.98,1.86,0),.155),.12);g=max(g,dot(h.xy-vec2(-.92,1.76),normalize(vec2(-.52,.85))));
   for(int i=0;i<2;i++){float s=float(i)*2.-1.,q1=.30*sin(ph+s*1.5),q2=.30*cos(ph+s*1.4);g=smn(g,cap(h,vec3(-.52,1.0,s*.12),vec3(-.72+q1,.60,s*.13),.085),.06);g=smn(g,cap(h,vec3(-.72+q1,.60,s*.13),vec3(-.62+q1*1.7,.10,s*.13),.055),.03);g=smn(g,cap(h,vec3(.58,1.0,s*.13),vec3(.60+q2,.60,s*.13),.11),.06);g=smn(g,cap(h,vec3(.60+q2,.60,s*.13),vec3(.86+q2*1.4,.10,s*.13),.055),.03);}
   g=smn(g,cap(h,vec3(.82,1.28,0),vec3(1.12,.92,0),.07),.07);m=min(m,g);vec3 e=h-vec3(-.925,1.775,0);e.xy=rt(.55)*e.xy;d=U(d,vec2(max(length(e.xz)-.125,abs(e.y)-.03),5.));}
  d=U(d,vec2(m*.65,7.));
  vec3 c=p-vec3(2.75,.12,-.25);float co=bx(c-vec3(0,1.52,0),vec3(.86,.60,.52),.16);co=min(co,bx(c-vec3(0,.98,0),vec3(1.25,.06,.34),.02));co=min(co,bx(c-vec3(-1.12,1.42,0),vec3(.24,.30,.42),.04));co=min(co,cap(c,vec3(-1.3,.75,0),vec3(-4.6,.95,0),.035));
  for(int i=0;i<2;i++){float s=float(i)*2.-1.;for(int e=0;e<2;e++){vec3 w=c-vec3(e==0?-1.0:.98,e==0?.44:.56,s*.60);float r=e==0?.42:.55,L=length(w.xy);float wh=max(abs(L-r)-.05,abs(w.z)-.045);float an=atan(w.x,w.y);wh=min(wh,max(max(L-r,abs(w.z)-.03),abs(sin(an*4.))*L*.25-.028));wh=min(wh,max(L-.09,abs(w.z)-.08));co=min(co,wh);}}
  d=U(d,vec2(co*.7,7.));d=U(d,vec2(bx(c-vec3(.02,1.66,-.54),vec3(.34,.24,.03),.02),5.));d=U(d,vec2(min(length(c-vec3(-1.02,1.72,-.60)),length(c-vec3(-1.02,1.72,.60)))-.12,5.));
  /* the men in front, down to the collar */
  for(int i=0;i<2;i++){vec3 g=c-vec3(-1.12+.06*float(i),1.74,-.20+.42*float(i));float w=cone(g,.66,.25,.19);w=smn(w,ell(g-vec3(0,.62,0),vec3(.21,.13,.23)),.08);w=smn(w,cap(g,vec3(0,.60,-.12),vec3(-.42,.34,-.10),.07),.05);w=smn(w,cap(g,vec3(0,.05,0),vec3(-.36,-.05,0),.11),.05);d=U(d,vec2(w*.7,7.));d=U(d,vec2(max(length(g.xz)-.10,abs(g.y-.76)-.035),5.));}
  d=U(d,vec2((cap(c,vec3(-1.5,2.08,-.3),vec3(-2.3,2.75,-.3),.02)),7.));
 }
 if(S==26){ /* Renvyle: a panelled room by firelight, and the boy the mist turned into */
  d=vec2(p.y,2.);float wl=1.9-p.z;wl+=.045*smoothstep(.90,1.,max(abs(fract(p.x*.62+.5)-.5)*2.,abs(fract(p.y*.52)-.5)*2.));d=U(d,vec2(wl*.7,2.));
  vec3 q=p-vec3(-.75,1.55,1.55);float c=bx(q,vec3(1.45,1.6,.42),.02);c=max(c,-max(bx(p-vec3(-.75,.72,1.2),vec3(.86,.86,.72),.02),-9.));c=min(c,bx(p-vec3(-.75,1.92,1.08),vec3(1.66,.085,.34),.02));d=U(d,vec2(c*.7,2.));d=U(d,vec2(bx(p-vec3(-.75,.8,1.86),vec3(.84,.8,.05),0.),3.));
  for(int i=0;i<3;i++){float k=float(i);d=U(d,vec2((cap(p,vec3(-1.25+.12*k,.16+.10*k,1.30),vec3(-.25-.1*k,.14+.12*k,1.42),.085)-.04*(fb(p*4.)-.5))*.7,7.));}
  for(int i=0;i<7;i++){float k=float(i)-3.;float fh=.62-.055*k*k+.12*sin(k*4.);d=U(d,vec2(cone(p-vec3(-.75+.125*k,.30,1.38),fh,.10,.005)*.7,5.));}
 }
 if(S==27){ /* the road to Navan: the young farmer riding for home, and the woman with the white teeth up behind him */
  d=vec2((p.y-(.10*(fb(vec3(p.xz*.7,1.))-.5)+.45*smoothstep(1.7,3.2,p.z)+.5*smoothstep(8.,30.,p.z)))*.7,1.);
  float he=max(abs(p.z-4.6)-.7,p.y-1.05-.25*sin(p.x*1.1)-.12*sin(p.x*2.9))+.6*(fb(p*1.9)-.5);d=U(d,vec2(he*.45,4.));
  vec3 h=p-vec3(-.15,.16,0);float g=cap(h,vec3(-.62,1.26,0),vec3(.62,1.30,0),.33);g=smn(g,ell(h-vec3(.72,1.34,0),vec3(.40,.40,.32)),.12);g=smn(g,ell(h-vec3(-.70,1.28,0),vec3(.34,.38,.30)),.12);
  g=smn(g,cap(h,vec3(-.80,1.45,0),vec3(-1.45,2.02,0),.17),.14);g=smn(g,cap(h,vec3(-1.45,2.05,0),vec3(-1.95,1.80,0),.115),.07);g=smn(g,cap(h,vec3(-1.40,2.12,.06),vec3(-1.36,2.34,.06),.04),.03);
  g=smn(g,cap(h,vec3(-.78,1.05,-.12),vec3(-1.38,.92,-.12),.10),.07);g=smn(g,cap(h,vec3(-1.38,.92,-.12),vec3(-1.62,.52,-.12),.062),.03);
  g=smn(g,cap(h,vec3(-.72,1.05,.14),vec3(-1.15,.62,.14),.10),.07);g=smn(g,cap(h,vec3(-1.15,.62,.14),vec3(-.98,.22,.14),.06),.03);
  g=smn(g,cap(h,vec3(.86,1.12,-.13),vec3(1.05,.66,-.13),.13),.07);g=smn(g,cap(h,vec3(1.05,.66,-.13),vec3(1.62,.42,-.13),.065),.03);
  g=smn(g,cap(h,vec3(.80,1.12,.14),vec3(.70,.62,.14),.13),.07);g=smn(g,cap(h,vec3(.70,.62,.14),vec3(1.10,.12,.14),.06),.03);
  g=smn(g,cap(h,vec3(1.08,1.50,0),vec3(1.70,1.62,0),.09),.08);g=smn(g,cap(h,vec3(1.70,1.62,0),vec3(2.10,1.36,0),.06),.06);
  float w=cap(h,vec3(-.02,1.62,0),vec3(-.14,2.18,0),.22);w=smn(w,ell(h-vec3(-.17,2.24,0),vec3(.24,.17,.27)),.08);w=smn(w,cap(h,vec3(.02,1.55,-.28),vec3(-.36,1.16,-.36),.12),.07);w=smn(w,cap(h,vec3(-.36,1.16,-.36),vec3(-.22,.68,-.36),.085),.04);w=smn(w,cap(h,vec3(-.22,.68,-.36),vec3(-.40,.64,-.38),.065),.03);
  w=smn(w,cap(h,vec3(-.22,2.20,-.18),vec3(-.62,1.98,-.16),.075),.05);w=smn(w,cap(h,vec3(-.62,1.98,-.16),vec3(-.96,2.02,-.08),.06),.03);
  vec3 hd=h-vec3(-.28,2.58,0);w=smn(w,ell(hd,vec3(.155,.20,.155)),.05);w=min(w,min(ell(hd-vec3(0,.13,0),vec3(.31,.04,.30)),ell(hd-vec3(.02,.22,0),vec3(.17,.14,.17))));
  d=U(d,vec2(min(g,w)*.65,7.));
  vec3 s=h-vec3(.42,1.50,-.02);float sa=atan(s.x,s.z);float sh=cap(s,vec3(.10,.0,0),vec3(-.02,.62,0),.25);sh=smn(sh,ell(s-vec3(-.02,.70,-.02),vec3(.25,.18,.27)),.08);
  sh=smn(sh,cap(s,vec3(.12,-.02,-.22),vec3(.50,-.62,-.34),.17-.03*sin(s.y*9.+s.x*5.)),.12);sh=smn(sh,cap(s,vec3(.50,-.62,-.34),vec3(.98,-.72,-.34),.075+.02*sin(s.x*17.)),.09);sh=smn(sh,cap(s,vec3(.2,.1,-.05),vec3(.92,-.10,-.10),.10+.02*sin(s.x*14.)),.12);
  sh=smn(sh,ell(s-vec3(-.02,1.08,-.05),vec3(.235,.29,.24)),.05);
  sh=smn(sh,cap(s,vec3(-.10,.62,-.24),vec3(-.34,.36,-.36),.07),.05);sh=smn(sh,cap(s,vec3(-.34,.36,-.36),vec3(-.74,.38,-.27),.055),.03);sh=min(sh,ell(s-vec3(-.79,.37,-.23),vec3(.09,.06,.08)));
  d=U(d,vec2(sh*.62,8.));
 }
 if(S==28){ /* Westland House: the gates standing open behind the man who has just barred them */
  float dr=smoothstep(1.35,1.75,abs(p.x-.15*p.z*smoothstep(0.,14.,p.z)));d=vec2((p.y-(.08*(fb(vec3(p.xz*.7,1.))-.5)+.14*dr+.6*smoothstep(9.,30.,p.z)))*.75,1.);
  float w=.05*(fb(p*2.3)-.5);
  for(int i=0;i<2;i++){float sd=float(i)*2.-1.;vec3 q=p-vec3(sd*1.95,0,0);float e=bx(q-vec3(0,1.35,0),vec3(.36,1.45,.36),.02);e=min(e,bx(q-vec3(0,.18,0),vec3(.45,.26,.45),.02));e=min(e,bx(q-vec3(0,2.86,0),vec3(.48,.09,.48),.02));e=min(e,bx(q-vec3(0,3.0,0),vec3(.30,.09,.30),.02));e=min(e,length(q-vec3(0,3.32,0))-.27);e+=.8*brk(vec2(q.x+q.z,q.y))*step(q.y,2.75)+w;d=U(d,vec2(e*.65,2.));
   float wl=bx(q-vec3(sd*2.6,.85,.1),vec3(2.3,.95,.22),.03);wl=min(wl,bx(q-vec3(sd*2.6,1.86,.1),vec3(2.35,.08,.30),.03));wl+=brk(q.xy)+w;d=U(d,vec2(wl*.65,2.));
   /* the gate itself, swung back into the drive */
   vec3 g=p-vec3(sd*1.62,0,.12);g.x*=-sd;g.xz=rt(-.80)*g.xz;float b=max(abs(g.z)-.035,max(abs(g.x-.80)-.80,abs(g.y-1.25)-1.13));float top=1.95+.42*smoothstep(1.6,0.,g.x);
   float c=9.;for(int k=0;k<8;k++){float x=.05+.215*float(k);c=min(c,max(length(vec2(g.x-x,g.z))-.026,abs(g.y-.5*(top+.22+.12))-.5*(top+.22-.12)));}
   c=min(c,bx(g-vec3(.80,.28,0),vec3(.80,.045,.035),0.));c=min(c,bx(g-vec3(.80,1.05,0),vec3(.80,.045,.035),0.));c=min(c,max(max(abs(g.y-top)-.045,abs(g.z)-.035),abs(g.x-.8)-.8));d=U(d,vec2(c*.6,7.));}
  /* the iron bar he'd put across, on the ground */
  vec3 bar=p-vec3(.10,.12,-.75);bar.xz=rt(.10)*bar.xz;d=U(d,vec2(bx(bar,vec3(.95,.05,.05),.01),7.));
  for(int i=0;i<2;i++){float sd=float(i)*2.-1.;vec3 t=p-vec3(sd*8.2+.6,3.0,8.);float e=ell(t,vec3(2.9,2.7,2.))+1.1*(fb(p*1.3)-.5)+.25*(n3(p*6.)-.5);d=U(d,vec2(e*.4,4.));}
  /* the man, walking back to the car, very pleased with himself */
  vec3 m=p-vec3(.02,.06,-2.0);float g=cap(m,vec3(-.12,.10,-.05),vec3(-.10,.80,0),.095);g=min(g,cap(m,vec3(.17,.10,.12),vec3(.10,.80,0),.095));g=smn(g,cap(m,vec3(0,.85,0),vec3(0,1.32,0),.20),.09);g=smn(g,ell(m-vec3(0,1.38,0),vec3(.29,.13,.17)),.07);g=smn(g,cap(m,vec3(-.27,1.36,0),vec3(-.42,1.05,-.02),.075),.05);g=smn(g,cap(m,vec3(-.42,1.05,-.02),vec3(-.24,.84,-.10),.065),.04);g=smn(g,cap(m,vec3(.27,1.36,0),vec3(.42,1.05,-.02),.075),.05);g=smn(g,cap(m,vec3(.42,1.05,-.02),vec3(.24,.84,-.10),.065),.04);
  g=smn(g,ell(m-vec3(0,1.66,0),vec3(.108,.150,.125)),.04);g=min(g,ell(m-vec3(0,1.77,-.05),vec3(.15,.05,.18)));d=U(d,vec2(g*.7,8.));
 }
 if(S==29){ /* the organ at Navan: two sisters playing with their backs to us, and their brother coming down the stairs behind */
  d=vec2(p.y,1.);float wl=2.6-p.z;wl+=.04*smoothstep(.93,1.,abs(fract(p.x*.55+.3)-.5)*2.);if(p.y<1.05)wl-=.05;d=U(d,vec2(wl*.7,2.));
  /* the stairs, up to the right */
  for(int i=0;i<11;i++){float k=float(i),x=.02+.30*k,y=.24*(k+1.);d=U(d,vec2(bx(p-vec3(x+1.8,y*.5,1.75),vec3(1.8,y*.5,.75),.01),2.));d=U(d,vec2(cap(p,vec3(x+.10,y,.98),vec3(x+.10,y+.78,.98),.026),7.));}
  d=U(d,vec2(cap(p,vec3(.10,1.06,.98),vec3(3.3,3.62,.98),.05),7.));vec3 nw=p-vec3(-.12,.62,.98);d=U(d,vec2(min(bx(nw,vec3(.085,.62,.085),.01),length(nw-vec3(0,.72,0))-.12),7.));
  /* him, head first */
  vec3 m=p-vec3(1.42,2.28,.62);m.xy=rt(.66)*m.xy;float g=cap(m,vec3(-.28,0,0),vec3(.32,0,0),.19);g=smn(g,ell(m-vec3(-.36,0,0),vec3(.17,.27,.2)),.07);g=smn(g,cap(m,vec3(-.38,.20,0),vec3(-.62,.46,-.08),.07),.05);g=smn(g,cap(m,vec3(-.62,.46,-.08),vec3(-.98,.48,-.10),.055),.03);g=smn(g,cap(m,vec3(-.38,-.20,-.05),vec3(-.72,-.36,-.10),.07),.05);g=smn(g,cap(m,vec3(-.72,-.36,-.10),vec3(-1.02,-.18,-.10),.055),.03);
  g=smn(g,cap(m,vec3(.32,.08,0),vec3(.72,.36,0),.095),.06);g=smn(g,cap(m,vec3(.72,.36,0),vec3(1.10,.18,0),.075),.04);g=smn(g,cap(m,vec3(.32,-.08,0),vec3(.80,-.12,0),.095),.06);g=smn(g,cap(m,vec3(.80,-.12,0),vec3(1.12,-.38,0),.075),.04);g=smn(g,ell(m-vec3(-.70,.04,-.02),vec3(.18,.145,.15)),.04);d=U(d,vec2(g*.68,8.));
  /* the organ */
  vec3 q=p-vec3(-1.75,0,.55);float e=bx(q-vec3(0,.55,.0),vec3(1.05,.55,.42),.02);e=min(e,bx(q-vec3(0,1.02,-.42),vec3(1.02,.06,.26),.01));e=min(e,bx(q-vec3(0,1.32,.18),vec3(1.12,.26,.32),.02));for(int i=-1;i<2;i+=2)e=min(e,bx(q-vec3(1.12*float(i),1.7,.18),vec3(.09,1.45,.30),.02));e=min(e,bx(q-vec3(0,3.20,.18),vec3(1.28,.09,.38),.02));d=U(d,vec2(e*.8,2.));d=U(d,vec2(bx(q-vec3(0,2.35,.38),vec3(1.05,.85,.05),0.),3.));
  for(int i=0;i<11;i++){float k=float(i)-5.,H=.62+.042*k*k*.7;vec3 pp=q-vec3(.19*k,1.58,.06);float t=max(length(pp.xz)-.064,abs(pp.y-H*.5-.10)-H*.5-.10);d=U(d,vec2(t*.8,5.));}
  for(int i=-1;i<2;i+=2){vec3 c=q-vec3(.93*float(i),1.08,-.42);d=U(d,vec2(max(length(c.xz)-.035,abs(c.y-.17)-.15),5.));d=U(d,vec2(ell(c-vec3(0,.42,0),vec3(.035,.085,.035)),5.));}
  /* the two of them on the bench */
  d=U(d,vec2(bx(q-vec3(0,.46,-1.12),vec3(.98,.05,.20),.02),7.));
  for(int i=0;i<2;i++){float f=float(i);vec3 v=q-vec3(-.46+.92*f,0,-1.10);float c=cone(v,.62,.42,.30)-.02*sin(atan(v.x,v.z)*9.);c=smn(c,cap(v,vec3(0,.62,0),vec3(0,1.12,.02),.19),.10);c=smn(c,ell(v-vec3(0,1.20,.02),vec3(.27,.14,.17)),.07);for(int j=-1;j<2;j+=2){float s=float(j);c=smn(c,cap(v,vec3(.25*s,1.18,.03),vec3(.33*s,.96,.22),.07),.05);c=smn(c,cap(v,vec3(.33*s,.96,.22),vec3(.20*s,1.10,.55),.055),.03);}c=smn(c,ell(v-vec3(0,1.49,.03),vec3(.135,.165,.145)),.05);c=min(c,ell(v-vec3(0,1.55+.10*f,-.10),vec3(.10,.09,.10)));d=U(d,vec2(c*.7,7.));}
 }
 if(S==30){ /* Tlachtga: the druids' fire on the hill, and no other light in Ireland */
  float r=length(p.xz-vec2(0,4.)),H=2.35/(1.+pow(r/4.6,3.));H+=.26*exp(-pow((r-3.0)/.22,2.))-.20*exp(-pow((r-3.55)/.25,2.))+.26*exp(-pow((r-4.15)/.24,2.))-.18*exp(-pow((r-4.75)/.28,2.))+.22*exp(-pow((r-5.4)/.28,2.));
  d=vec2((p.y-(H+.10*(fb(vec3(p.xz*.7,1.))-.5)))*.5,1.);vec3 o=p-vec3(0,2.30,4.);
  for(int i=0;i<7;i++){float a=float(i)*.898+.3;d=U(d,vec2(cap(o,vec3(.62*cos(a),0,.62*sin(a)),vec3(.05*cos(a),.95,.05*sin(a)),.065),7.));}
  for(int i=0;i<13;i++){float k=float(i)-6.,h=1.95-.055*k*k+.42*sin(k*2.3+1.);vec3 q=o-vec3(.115*k,.18,.10*sin(k*3.));q.x+=.10*sin(q.y*3.2+k*1.7)*smoothstep(.2,1.4,q.y);d=U(d,vec2(cone(q,h,.17,.006)*.55,5.));}
  for(int i=0;i<13;i++){float f=float(i),a=f*.4833+.12,k=fract(sin(f*7.7)*43.);float R=1.95+.35*k;vec2 c=vec2(R*cos(a),R*sin(a));if(abs(c.x)<.75&&c.y<0.)continue;vec3 v=o-vec3(c.x,-.08-.06*R,c.y);float g=cone(v,.80+.12*k,.24,.12);g=smn(g,ell(v-vec3(0,.78+.12*k,0),vec3(.17,.10,.14)),.05);g=smn(g,ell(v-vec3(0,1.0+.12*k,0),vec3(.095,.125,.10)),.04);float s=c.x>0.?-1.:1.;if(k>.45)g=smn(g,cap(v,vec3(.10*s,.82+.1*k,-.02),vec3(.42*s,1.08+.1*k,-.02),.045),.04);d=U(d,vec2(g*.7,7.));}
 }
 if(S==31){ /* Ross Castle: somebody asleep in the tower room, and the small fingers on their eyes */
  float n=.10*(fb(p*2.2)-.5);float wl=2.2-p.z;vec3 q=p-vec3(1.35,2.25,2.2);float sp=max(abs(q.x)-.16-.42*clamp(-q.z/.9+1.,0.,1.),abs(q.y)-.72-.22*clamp(-q.z/.9+1.,0.,1.));
  wl=max(wl,-max(abs(q.x)-.13-.50*clamp(1.-(q.z)/.9,0.,1.),max(abs(q.y)-.70-.20*clamp(1.-q.z/.9,0.,1.),abs(q.z-.4)-.55)));wl+=(brk(p.xy*vec2(.62,.52))*1.2-n)*smoothstep(.62,.74,max(abs(q.x)*1.05,abs(q.y)*.72));d=vec2(p.y,2.);d=U(d,vec2(wl*.55,2.));d=U(d,vec2(bx(q-vec3(0,0,.98),vec3(.13,.72,.05),0.),5.));
  /* the bed, and whoever it is, lying on their back */
  vec3 b=p-vec3(.25,0,.55);float e=bx(b-vec3(0,.42,0),vec3(2.35,.16,.80),.03);for(int i=-1;i<2;i+=2)e=min(e,min(bx(b-vec3(2.35*float(i),.75,-.74),vec3(.08,.80,.08),.02),bx(b-vec3(2.35*float(i),.75,.74),vec3(.08,.80,.08),.02)));e=min(e,bx(b-vec3(-2.36,1.05,0),vec3(.05,.42,.74),.02));d=U(d,vec2(e*.8,7.));
  float sh=bx(b-vec3(.1,.66,0),vec3(2.15,.13,.78),.08);sh=smn(sh,cap(b,vec3(-.85,.86,0),vec3(1.55,.80,0),.26+.02*sin(b.x*11.+b.z*4.)),.16);sh=smn(sh,ell(b-vec3(1.72,.98,0),vec3(.16,.26,.24)),.12);sh+=.02*sin(b.x*7.+b.y*6.+2.*sin(b.z*5.))*smoothstep(.55,.8,b.y);sh=smn(sh,ell(b-vec3(-1.68,.92,0),vec3(.52,.20,.52)),.05);d=U(d,vec2(sh*.62,8.));
  vec3 h=b-vec3(-1.60,1.22,-.10);h.xy=rt(.10)*h.xy;float f=ell(h,vec3(.33,.245,.24));f=smn(f,ell(h-vec3(.16,.02,0),vec3(.20,.20,.18)),.06);f=smn(f,cap(h,vec3(.06,.20,0),vec3(.13,.31,0),.045),.05);f=smn(f,ell(h-vec3(.215,.215,0),vec3(.05,.035,.07)),.03);f=smn(f,ell(h-vec3(.30,.13,0),vec3(.055,.05,.07)),.04);f=smn(f,cap(h,vec3(.20,-.10,0),vec3(.62,-.25,0),.11),.06);d=U(d,vec2(f*.65,8.));
  /* the hand: small, out of the dark, with nobody behind it */
  vec3 a=p-vec3(-1.375,1.535,.38);float k=cap(a,vec3(-.62,.98,.0),vec3(-.24,.42,0),.075);k=smn(k,ell(a-vec3(-.17,.31,0),vec3(.115,.14,.07)),.05);for(int i=0;i<4;i++){float j=float(i);vec3 r=vec3(-.21+.055*j,.24+.018*j,-.02),t=vec3(-.14+.085*j,.10+.012*j*j,-.03),u=vec3(-.115+.095*j,.0+.012*j*j,-.03);k=smn(k,cap(a,r,t,.026),.012);k=smn(k,cap(a,t,u,.022),.01);}k=smn(k,cap(a,vec3(-.27,.30,-.02),vec3(-.30,.13,-.04),.026),.02);d=U(d,vec2(k*.7,8.));
 }
 if(S==32){ /* Woodseaves: the black thing on the horse's back at the canal bridge, and the carter's whip going through it */
  d=vec2((p.y-(.10*(fb(vec3(p.xz*.7,1.))-.5)+.02))*.7,1.);
  float n=.07*(fb(p*2.2)-.5);vec3 b=p-vec3(.4,0,2.0);float hum=1.55-.045*b.x*b.x;float w0=max(max(b.y-hum,abs(b.z)-.28),abs(b.x)-5.6)+brk(b.xy)*.8-n;w0=min(w0,max(max(abs(b.y-hum-.1)-.12,abs(b.z)-.38),abs(b.x)-5.7));d=U(d,vec2(w0*.55,2.));
  vec3 h=p-vec3(-.95,.10,0);float g=cap(h,vec3(-.62,1.26,0),vec3(.62,1.30,0),.33);g=smn(g,ell(h-vec3(.72,1.34,0),vec3(.40,.40,.32)),.12);g=smn(g,ell(h-vec3(-.70,1.28,0),vec3(.34,.38,.30)),.12);
  g=smn(g,cap(h,vec3(-.80,1.45,0),vec3(-1.45,2.02,0),.17),.14);g=smn(g,cap(h,vec3(-1.45,2.05,0),vec3(-1.95,1.80,0),.115),.07);g=smn(g,cap(h,vec3(-1.40,2.12,.06),vec3(-1.36,2.34,.06),.04),.03);
  g=smn(g,cap(h,vec3(-.78,1.05,-.12),vec3(-1.38,.92,-.12),.10),.07);g=smn(g,cap(h,vec3(-1.38,.92,-.12),vec3(-1.62,.52,-.12),.062),.03);
  g=smn(g,cap(h,vec3(-.72,1.05,.14),vec3(-1.15,.62,.14),.10),.07);g=smn(g,cap(h,vec3(-1.15,.62,.14),vec3(-.98,.22,.14),.06),.03);
  g=smn(g,cap(h,vec3(.86,1.12,-.13),vec3(1.05,.66,-.13),.13),.07);g=smn(g,cap(h,vec3(1.05,.66,-.13),vec3(1.62,.42,-.13),.065),.03);
  g=smn(g,cap(h,vec3(.80,1.12,.14),vec3(.70,.62,.14),.13),.07);g=smn(g,cap(h,vec3(.70,.62,.14),vec3(1.10,.12,.14),.06),.03);
  g=smn(g,cap(h,vec3(1.08,1.50,0),vec3(1.70,1.62,0),.09),.08);g=smn(g,cap(h,vec3(1.70,1.62,0),vec3(2.10,1.36,0),.06),.06);
  d=U(d,vec2(g*.65,8.));
  /* what jumped on it */
  vec3 m=h-vec3(.34,1.62,-.02);float k=ell(m-vec3(.10,.34,0),vec3(.36,.42,.32));k=smn(k,ell(m-vec3(-.24,.74,-.04),vec3(.27,.25,.25)),.10);
  k=smn(k,cap(m,vec3(-.12,.52,-.26),vec3(-.62,.30,-.32),.10),.06);k=smn(k,cap(m,vec3(-.62,.30,-.32),vec3(-.86,-.12,-.30),.08),.04);k=smn(k,cap(m,vec3(.0,.55,-.28),vec3(-.28,.12,-.40),.10),.06);k=smn(k,cap(m,vec3(-.28,.12,-.40),vec3(-.52,-.20,-.36),.08),.04);
  k=smn(k,cap(m,vec3(.26,.10,-.26),vec3(-.06,-.06,-.42),.13),.06);k=smn(k,cap(m,vec3(-.06,-.06,-.42),vec3(.10,-.44,-.40),.08),.05);k+=.07*(n3(p*vec3(13.,9.,13.))-.5);d=U(d,vec2(k*.55,7.));
  /* the cart, and the carter in the front of it */
  vec3 c=h-vec3(2.75,1.18,0);float e=bx(c,vec3(.95,.24,.55),.02);e=min(e,bx(c-vec3(.0,.26,0),vec3(1.0,.05,.60),.02));e=min(e,cap(c,vec3(-.9,-.02,-.45),vec3(-2.5,.12,-.42),.045));
  vec3 q=c-vec3(.12,-.50,-.66);float r=length(q.xy);float wh=max(abs(r-.66)-.055,abs(q.z)-.05);float an=atan(q.y,q.x)/6.2831853*8.;wh=min(wh,max(max(abs(fract(an)-.5)*r*.785-.03,r-.66),abs(q.z)-.035));wh=min(wh,max(r-.12,abs(q.z)-.09));d=U(d,vec2(min(e,wh)*.6,2.));
  vec3 u=c-vec3(-.45,.28,-.12);float v=cap(u,vec3(.05,.10,0),vec3(.12,.72,0),.23);v=smn(v,cap(u,vec3(.05,.12,-.1),vec3(-.42,.10,-.12),.13),.07);v=smn(v,cap(u,vec3(-.42,.10,-.12),vec3(-.50,-.28,-.12),.09),.05);v=smn(v,cap(u,vec3(.10,.70,-.2),vec3(-.30,.92,-.26),.08),.05);v=smn(v,cap(u,vec3(-.30,.92,-.26),vec3(-.58,1.14,-.26),.06),.04);v=smn(v,ell(u-vec3(.14,1.10,0),vec3(.16,.20,.16)),.05);v=min(v,min(ell(u-vec3(.16,1.24,0),vec3(.30,.04,.30)),ell(u-vec3(.18,1.33,0),vec3(.18,.13,.18))));d=U(d,vec2(v*.65,7.));
 }
 if(S==33){ /* Keele Bank: too many lights, and a rider with a mirror where the face should be */
  float bk=smoothstep(1.9,2.7,abs(p.x-.1));d=vec2((p.y-(.10*(fb(vec3(p.xz*.8,1.))-.5)+.62*bk-.02*p.z))*.7,1.);
  float he=max(abs(abs(p.x-.1)-3.9)-1.0,p.y-2.2-.25*sin(p.z*1.3)-.14*sin(p.z*3.1))+.75*(fb(p*1.9)-.5);d=U(d,vec2(he*.42,4.));
  vec3 h=p-vec3(.55,.05,.2);h.xy=rt(.10)*h.xy;
  float w=max(length(vec2(length(h.yz-vec2(.42,-.5))-.36,h.x))-.10,-9.);w=min(w,cap(h,vec3(-.16,.45,-.5),vec3(-.13,1.10,-.15),.05));w=min(w,cap(h,vec3(.16,.45,-.5),vec3(.13,1.10,-.15),.05));w=min(w,ell(h-vec3(0,.92,.25),vec3(.36,.42,.8)));w=min(w,cap(h,vec3(-.62,1.32,-.12),vec3(.62,1.32,-.12),.045));w=min(w,cap(h,vec3(-.32,.36,.4),vec3(.32,.36,.4),.12));d=U(d,vec2(w*.7,7.));
  float f=ell(h-vec3(0,1.06,-.12),vec3(.34,.30,.26));d=U(d,vec2(f*.8,2.));for(int i=-1;i<2;i++)d=U(d,vec2(ell(h-vec3(.27*float(i),1.06-.10*abs(float(i)),-.36),vec3(i==0?.17:.115,i==0?.17:.115,.07)),5.));
  float s=cap(h,vec3(0,1.25,.45),vec3(0,1.82,.22),.27);for(int i=-1;i<2;i+=2){float o=float(i);s=smn(s,cap(h,vec3(.24*o,1.86,.2),vec3(.60*o,1.58,.12),.105),.07);s=smn(s,cap(h,vec3(.60*o,1.58,.12),vec3(.56*o,1.34,-.10),.085),.05);s=smn(s,cap(h,vec3(.22*o,1.12,.4),vec3(.50*o,.98,.0),.14),.07);s=smn(s,cap(h,vec3(.50*o,.98,.0),vec3(.36*o,.42,.35),.10),.05);}d=U(d,vec2(s*.7,8.));
  float hd=ell(h-vec3(0,2.24,.10),vec3(.27,.31,.29));d=U(d,vec2(hd*.8,8.));
 }
 if(S==34){ /* Sandford Street: the cellar, the mouth of the tunnel, and the dog that won't come down to it */
  d=vec2(p.y,1.);float n=.05*(fb(p*2.2)-.5);vec2 u=p.xy-vec2(.35,1.25);float rr=u.y>0.?length(u*vec2(1.,.96)):abs(u.x);float wl=1.6-p.z;float hole=max(max(rr-1.22,-p.y-.5),abs(p.z-3.)-2.2);wl=max(wl,-hole);wl+=(rr<1.62&&p.y>0.?.05*smoothstep(.84,1.,abs(fract(u.y>0.?atan(u.x,u.y)*4.6:u.y*3.6)-.5)*2.):brk(p.xy*1.25)*.9)*step(1.22,rr)-n;d=U(d,vec2(wl*.55,2.));d=U(d,vec2(max(rr-1.25,abs(p.z-2.1)-.05),3.));
  for(int i=0;i<5;i++){float k=float(i);d=U(d,vec2(bx(p-vec3(-3.3-.42*k,.10+.22*k,.35),vec3(.42+.42*k,.11,.95),.02)*.8,2.));}
  vec3 c=p-vec3(2.85,.62,.75);float cs=max(length(c.xz)-.42-.10*cos(c.y*2.1),abs(c.y)-.62);d=U(d,vec2(cs*.7,2.));
  /* the dog, sitting on the bottom step with its back to the wall */
  vec3 g=p-vec3(-2.2,.10,-.25);g.xz=rt(.35)*g.xz;float w=cap(g,vec3(-.30,.30,0),vec3(.06,.80,0),.24);w=smn(w,ell(g-vec3(-.34,.24,0),vec3(.32,.26,.27)),.08);w=smn(w,cap(g,vec3(.10,.72,-.11),vec3(.16,.04,-.12),.075),.05);w=smn(w,cap(g,vec3(.06,.72,.12),vec3(.10,.04,.12),.075),.05);w=smn(w,cap(g,vec3(-.24,.12,-.24),vec3(.02,.06,-.26),.08),.05);w=smn(w,cap(g,vec3(.02,.86,0),vec3(-.02,1.14,0),.17),.07);w=smn(w,ell(g-vec3(.02,1.26,0),vec3(.21,.18,.17)),.05);w=smn(w,cap(g,vec3(.10,1.21,0),vec3(.36,1.12,0),.085),.05);w=smn(w,cap(g,vec3(-.10,1.36,-.13),vec3(-.20,1.12,-.17),.05),.03);w=smn(w,cap(g,vec3(-.58,.12,-.05),vec3(-.80,.06,-.25),.05),.05);d=U(d,vec2(w*.65,7.));
 }
 if(S==35){ /* Clamps-in-the-Wood: a low fire, and the light that came out of the wall */
  d=vec2(p.y,2.);float n=.12*(fb(p*1.8)-.5);float wl=1.9-p.z+brk(p.xy*vec2(.62,.52))*1.1-n;d=U(d,vec2(wl*.55,2.));
  vec3 q=p-vec3(-1.25,1.55,1.55);float c=bx(q,vec3(1.25,1.9,.42),.02)-n*.5;c=max(c,-bx(p-vec3(-1.25,.62,1.2),vec3(.72,.78,.72),.02));c=min(c,bx(p-vec3(-1.25,1.62,1.08),vec3(1.42,.10,.30),.02));d=U(d,vec2(c*.6,2.));d=U(d,vec2(bx(p-vec3(-1.25,.7,1.86),vec3(.70,.74,.05),0.),3.));
  for(int i=0;i<3;i++){float k=float(i);d=U(d,vec2((cap(p,vec3(-1.65+.12*k,.14+.08*k,1.30),vec3(-.85-.1*k,.12+.09*k,1.42),.07)-.04*(fb(p*4.)-.5))*.7,7.));}
  for(int i=0;i<5;i++){float k=float(i)-2.;d=U(d,vec2(cone(p-vec3(-1.25+.12*k,.24,1.38),.30-.05*k*k+.05*sin(k*4.),.08,.005)*.7,5.));}
 }
 if(S==36){ /* Bellamour: a bedroom in the old hall, somebody sitting up in bed, and the woman in black robes */
  d=vec2(p.y,2.);float n=.05*(fb(p*2.)-.5);float wl=2.1-p.z-n;vec3 q=p-vec3(-2.0,2.15,2.1);wl=max(wl,-bx(q,vec3(.62,.80,.9),.01));d=U(d,vec2(wl*.7,2.));d=U(d,vec2(bx(q-vec3(0,0,.25),vec3(.62,.80,.03),0.),5.));d=U(d,vec2(min(min(bx(q-vec3(0,0,.05),vec3(.04,.80,.05),0.),bx(q-vec3(0,.1,.05),vec3(.62,.035,.05),0.)),min(max(bx(q,vec3(.72,.90,.07),0.),-bx(q,vec3(.62,.80,.3),0.)),bx(q-vec3(0,-.93,-.08),vec3(.82,.05,.16),0.))),7.));
  for(int i=0;i<3;i++)d=U(d,vec2(bx(p-vec3(-3.4+2.45*float(i)+(i==2?1.6:0.),1.9,2.02),vec3(.13,1.9,.10),.01),7.));d=U(d,vec2(bx(p-vec3(0,3.45,2.0),vec3(4.4,.13,.12),.01),7.));
  /* her */
  vec3 m=p-vec3(-.62,0,.6);float a=atan(m.x,m.z);float g=cone(m,2.0,.66,.27)-.035*sin(a*9.+1.5*m.y)*smoothstep(2.0,.2,m.y);g=smn(g,ell(m-vec3(0,1.98,0),vec3(.33,.24,.25)),.10);g=smn(g,ell(m-vec3(0,2.38,.02),vec3(.25,.33,.26)),.07);g=smn(g,cap(m,vec3(.24,1.98,-.05),vec3(.62,1.66,-.22),.13),.07);g=smn(g,cap(m,vec3(.62,1.66,-.22),vec3(.98,1.98,-.36),.12),.06);d=U(d,vec2(g*.65,7.));
  /* the bed */
  vec3 b=p-vec3(1.78,0,.7);float e=bx(b-vec3(0,.42,0),vec3(1.5,.16,.95),.03);e=min(e,min(bx(b-vec3(1.5,1.0,0),vec3(.07,1.0,.95),.03),bx(b-vec3(-1.5,.55,-.88),vec3(.08,.60,.08),.02)));d=U(d,vec2(e*.8,7.));
  float sh=bx(b-vec3(0,.68,0),vec3(1.4,.16,.92),.09);sh=smn(sh,cap(b,vec3(-1.1,.86,0),vec3(.7,.92,0),.25+.02*sin(b.x*11.+b.z*4.)),.16);sh+=.02*sin(b.x*7.+b.y*6.+2.*sin(b.z*5.))*smoothstep(.55,.8,b.y);sh=smn(sh,ell(b-vec3(1.2,1.15,0),vec3(.20,.42,.55)),.05);d=U(d,vec2(sh*.62,8.));
  vec3 c=b-vec3(.72,.9,-.1);float w=cap(c,vec3(.05,.05,0),vec3(.10,.66,0),.24);w=smn(w,ell(c-vec3(.08,.74,0),vec3(.27,.16,.28)),.08);w=smn(w,cap(c,vec3(-.02,.68,-.22),vec3(-.36,.34,-.28),.10),.05);w=smn(w,cap(c,vec3(-.36,.34,-.28),vec3(-.62,.30,-.18),.07),.04);w=smn(w,ell(c-vec3(.05,1.10,0),vec3(.18,.21,.18)),.05);d=U(d,vec2(w*.65,8.));
 }
 if(S==37){ /* Spirit Hole: the brook, the stone in it, and the thorn on the bank. The bird is drawn in cut.py */
  float c=1.15+.75*sin(p.z*.33+.3)-.10*p.z;float w0=smoothstep(.75,1.35,abs(p.x-c));d=vec2((p.y-(.16*(fb(vec3(p.xz*.7,1.))-.5)-.45+.55*w0+1.9*smoothstep(1.3,5.2,abs(p.x-c))+3.0*smoothstep(9.,24.,p.z)))*.6,1.);d=U(d,vec2(p.y+.30,6.));
  vec3 q=p-vec3(1.75,-.16,-1.2);q.xz=rt(.5)*q.xz;float st=ell(q,vec3(.72,.40,.46))-.16*(fb(p*2.4)-.5);d=U(d,vec2(st*.65,2.));
  for(int i=0;i<4;i++){float k=float(i);vec3 r=p-vec3(c+1.05+.3*sin(k*3.),-.18,-.2+1.7*k);d=U(d,vec2((ell(r,vec3(.24+.08*sin(k*5.),.18,.2))-.08*(fb(p*3.)-.5))*.65,2.));}
 }
 if(S==38){ /* the road at Weston: Preston Moore coming along it with his long stick, and two women standing back to let him by */
  float hd=smoothstep(1.75,2.5,abs(p.x));d=vec2((p.y-(.10*(fb(vec3(p.xz*.8,1.))-.5)+.45*hd))*.7,1.);
  float he=max(max(abs(p.x+4.1)-1.1,p.y-1.75-.22*sin(p.z*1.3)-.12*sin(p.z*3.1)),.4-p.z)+.7*(fb(p*1.9)-.5);d=U(d,vec2(he*.42,4.));
  vec3 t=p-vec3(-1.9,0,15.);float tw=bx(t-vec3(0,2.6,0),vec3(1.25,3.3,1.2),.02);tw=min(tw,bx(t-vec3(2.9,1.2,0),vec3(1.8,1.6,1.),.02));tw=min(tw,roof((t-vec3(2.9,2.75,0)).zyx,vec3(1.2,1.1,1.9),0.));tw=max(tw,-bx(t-vec3(0,6.1,0),vec3(.9,.5,3.),0.));d=U(d,vec2(tw*.8,2.));
  /* him */
  vec3 m=p-vec3(-.55,.05,-.4);float a=atan(m.x,m.z);float g=cone(m-vec3(0,.52,0),.95,.46,.25)-.02*sin(a*7.)*smoothstep(1.4,.6,m.y);g=smn(g,ell(m-vec3(0,1.46,0),vec3(.31,.17,.21)),.08);
  g=smn(g,cap(m,vec3(-.27,1.46,0),vec3(-.44,1.05,-.10),.105),.05);g=smn(g,cap(m,vec3(-.44,1.05,-.10),vec3(-.52,1.02,-.42),.08),.04);g=smn(g,cap(m,vec3(.27,1.46,0),vec3(.40,.98,.02),.105),.05);g=min(g,min(cap(m,vec3(-.14,.62,-.05),vec3(-.16,.06,-.22),.095),cap(m,vec3(.14,.62,.05),vec3(.17,.10,.16),.095)));g=min(g,min(ell(m-vec3(-.16,.05,-.30),vec3(.10,.07,.17)),ell(m-vec3(.17,.08,.08),vec3(.10,.07,.17))));
  g=smn(g,ell(m-vec3(0,1.80,-.04),vec3(.165,.21,.18)),.05);d=U(d,vec2(g*.65,8.));float ht=min(ell(m-vec3(0,1.93,-.04),vec3(.37,.055,.34)),ell(m-vec3(0,2.02,-.02),vec3(.19,.16,.19)));d=U(d,vec2(ht*.7,7.));d=U(d,vec2(cap(m,vec3(-.55,.0,-.50),vec3(-.50,2.05,-.42),.032)*.9,7.));
  /* the mother and the daughter */
  for(int i=0;i<2;i++){float k=float(i);vec3 w=p-vec3(1.42+.80*k,.06+.10*k,-.75+.95*k);w.xz=rt(.9)*w.xz;float an=atan(w.x,w.z);float l=cone(w,1.02,.62,.20)-.025*sin(an*9.)*smoothstep(1.,.1,w.y);l=smn(l,cap(w,vec3(0,1.0,0),vec3(0,1.34,0),.18),.08);l=smn(l,ell(w-vec3(0,1.36,0),vec3(.28,.17,.20)),.07);l=smn(l,cap(w,vec3(-.22,1.32,-.05),vec3(-.24,1.0,-.22),.08),.05);l=smn(l,cap(w,vec3(-.24,1.0,-.22),vec3(.05,1.02,-.30),.06),.04);l=smn(l,ell(w-vec3(0,1.68,0),vec3(.15,.18,.16)),.05);d=U(d,vec2(l*.65,7.));float bo=ell(w-vec3(0,1.72,.03),vec3(.21,.23,.20));d=U(d,vec2(bo*.7,7.));}
 }
 if(S==39){ /* Broad Haven: the thing in the field behind the school, whoever was standing by it, and the children at the fence with their backs to us */
  d=vec2((p.y-(.12*(fb(vec3(p.xz*.6,1.))-.5)+.22*smoothstep(4.,14.,p.z)))*.8,1.);
  float he=ell(p-vec3(0,.4,13.),vec3(15.,1.35,1.3))+.9*(fb(p*1.5)-.5);d=U(d,vec2(he*.45,4.));
  vec3 c=p-vec3(-.55,1.18,5.);c.xy=rt(-.035)*c.xy;float g=ell(c,vec3(3.35,.62,.95));g=smn(g,ell(c-vec3(0,.42,0),vec3(1.05,.92,.80)),.10);d=U(d,vec2(g*.7,8.));
  d=U(d,vec2(length(c-vec3(0,1.42,0))-.17,5.));d=U(d,vec2(cap(c,vec3(0,1.2,0),vec3(0,1.36,0),.07),7.));
  vec3 m=p-vec3(3.72,.12,3.6);float b=cap(m,vec3(-.15,.08,0),vec3(-.10,1.02,0),.105);b=min(b,cap(m,vec3(.17,.08,0),vec3(.10,1.02,0),.105));b=smn(b,cap(m,vec3(0,1.02,0),vec3(0,1.50,0),.19),.09);b=smn(b,ell(m-vec3(0,1.60,0),vec3(.31,.13,.17)),.07);b=smn(b,cap(m,vec3(-.29,1.58,0),vec3(-.36,.82,-.05),.068),.04);b=smn(b,cap(m,vec3(.29,1.58,0),vec3(.36,.82,-.05),.068),.04);b=smn(b,ell(m-vec3(0,1.94,0),vec3(.165,.245,.18)),.10);d=U(d,vec2(b*.7,8.));
  vec3 q=p-vec3(0,0,-.9);float x=mod(q.x+.75,1.5)-.75;float po=max(max(abs(x)-.055,abs(q.z)-.05),abs(q.y-.52)-.56);po=min(po,cap(q,vec3(-9.,.92,0),vec3(9.,.88,0),.028));po=min(po,cap(q,vec3(-9.,.55,0),vec3(9.,.52,0),.024));d=U(d,vec2(po*.7,7.));
  for(int i=0;i<6;i++){float k=float(i),r=fract(sin(k*7.1+2.)*43.),X=i==0?-2.35:i==1?-1.72:i==2?-1.16:i==3?-.30:i==4?.52:1.18;vec3 v=p-vec3(X,.0,-1.75-.45*r);v/=(.86+.20*r);float e=cone(v-vec3(0,.30,0),.56,.215,.125);e=smn(e,ell(v-vec3(0,.80,0),vec3(.17,.10,.12)),.06);e=min(e,min(cap(v,vec3(-.075,.0,0),vec3(-.07,.36,0),.05),cap(v,vec3(.075,.0,0),vec3(.07,.36,0),.05)));
   vec3 hh=v-vec3(0,1.02,0);e=smn(e,ell(hh,vec3(.118,.135,.125)),.03);if(i==1||i==4){e=min(e,cap(v,vec3(-.10,1.03,.02),vec3(-.185,.88,.02),.034));e=min(e,cap(v,vec3(.10,1.03,.02),vec3(.185,.88,.02),.034));}if(i==2||i==5)e=min(e,min(ell(hh-vec3(0,.055,0),vec3(.132,.10,.135)),length(hh-vec3(0,.175,0))-.045));
   if(i==3)e=smn(e,cap(v,vec3(.14,.82,0),vec3(.50,1.16,.10),.046),.03);else e=smn(e,cap(v,vec3(.15,.80,0),vec3(.215,.50,0),.045),.03);e=smn(e,cap(v,vec3(-.15,.80,0),vec3(-.215,.50,0),.045),.03);d=U(d,vec2(e*.75,7.));}
 }
 if(S==40){ /* Todmorden: Burnley Road before dawn. Something as wide as the road, just off the ground, and a police car stopped short of it */
  float V1=smoothstep(2.6,3.3,abs(p.x));d=vec2((p.y-(.05*(fb(vec3(p.xz*.8,1.))-.5)*(1.+2.*V1)+.35*V1))*.7,1.);
  for(int i=-1;i<2;i+=2){float s=float(i);vec3 h=p-vec3(s*4.6,0,2.);float l=ell(h-vec3(0,.5,0),vec3(1.5,1.75+.35*sin(p.z*.9+s),12.))+1.0*(fb(p*1.35+s)-.5);d=U(d,vec2(l*.42,4.));}
  vec3 c=p-vec3(.25,2.30,3.2);c.xy=rt(.05)*c.xy;float g=ell(c,vec3(3.15,.60,1.5));g=smn(g,ell(c-vec3(0,.38,0),vec3(1.35,.95,1.1)),.12);d=U(d,vec2(g*.7,7.));
  float w=max(ell(c-vec3(0,.06,0),vec3(3.17,.60,1.53)),max(abs(mod(c.x+.30,.60)-.30)-.17,abs(c.y-.06)-.115));w=max(w,abs(c.x)-2.2);d=U(d,vec2(w*.7,5.));
  vec3 q=p-vec3(-1.30,.03,-1.6);q.xz=rt(-.05)*q.xz;float b=bx(q-vec3(0,.56,0),vec3(.76,.27,1.7),.10);float tp=(q.y-.8)*.36;b=min(b,max(bx(q-vec3(0,1.04,.1),vec3(.68,.28,1.0),.07),max(abs(q.x)-.70+tp,-(q.z+1.02-tp*1.3))));b=min(b,min(max(length(q.yz-vec2(.28,-1.1))-.28,abs(abs(q.x)-.62)-.11),max(length(q.yz-vec2(.28,1.1))-.28,abs(abs(q.x)-.62)-.11)));d=U(d,vec2(b*.7,7.));
  d=U(d,vec2(bx(q-vec3(0,1.37,.1),vec3(.17,.10,.10),.03),5.));d=U(d,vec2(bx(q-vec3(0,1.06,-.93),vec3(.50,.155,.06),.03),5.));d=U(d,vec2(min(ell(q-vec3(.25,1.08,-1.02),vec3(.10,.13,.05)),bx(q-vec3(.25,.93,-1.02),vec3(.17,.07,.04),.03)),7.));
  for(int i=-1;i<2;i+=2)d=U(d,vec2(bx(q-vec3(.60*float(i),.60,-1.70),vec3(.11,.065,.03),.01),5.));
 }
 if(S==42){ /* Charing: the hearth cut through, with the fire above and the ground below. The jars, the pins and the flames are drawn in cut.py */
  d=vec2(bx(p-vec3(0,-4.44,5.),vec3(12.,4.,5.),0.),7.);
  vec3 q=p-vec3(0,-.22,2.5);float jx=abs(fract(p.x*.72+.5)-.5)*2.;float b=bx(q,vec3(12.,.22,2.5),.01)+.05*smoothstep(.93,1.,jx)-.06*(fb(p*3.)-.5);d=U(d,vec2(b*.7,2.));
  float w=bx(p-vec3(0,4.,2.4),vec3(12.,4.,1.2),.01);w=max(w,-bx(p-vec3(0,1.15,2.),vec3(2.25,1.25,2.4),0.));w+=brk(p.xy*vec2(.62,.75))-.07*(fb(p*2.4)-.5);d=U(d,vec2(w*.6,2.));
  d=U(d,vec2(bx(p-vec3(0,1.2,3.5),vec3(2.4,1.6,.1),0.),3.));d=U(d,vec2(bx(p-vec3(0,2.62,1.15),vec3(3.0,.24,.3),.04)-.06*(fb(p*3.)-.5),4.));
  d=U(d,vec2(cap(p,vec3(-1.1,.22,1.9),vec3(.75,.16,1.5),.15),7.));d=U(d,vec2(cap(p,vec3(1.1,.2,1.9),vec3(-.65,.42,1.6),.14),7.));
 }
 if(S==43){ /* Chancton: the barn and the yard under the hill at dusk, and the old man bent over the ground */
  d=vec2((p.y-(.13*(fb(vec3(p.xz*.8,1.))-.5)+.05*sin(p.z*5.+.6*sin(p.x*.7))*smoothstep(4.5,2.,p.z)))*.7,1.);
  float hl=p.y-(2.7*exp(-pow((p.x+10.5)/6.2,2.))+1.1+.35*sin(p.x*.35));hl=max(hl,abs(p.z-26.)-3.);d=U(d,vec2(hl*.5,7.));
  vec3 q=p-vec3(2.15,0,6.2);q.xz=rt(.30)*q.xz;float w=.05*(fb(q*2.)-.5);float e=bx(q-vec3(0,1.0,0),vec3(3.1,1.15,1.5),.02)+w;e=max(e,-bx(q-vec3(-.55,.75,-1.5),vec3(.72,1.05,.9),0.));float r=roof((q-vec3(0,2.1,0)).zyx,vec3(1.95,1.85,3.35),0.)+.07*(fb(q*3.)-.5)+.05*sin(q.x*1.2);
  d=U(d,vec2(e*.75,2.));d=U(d,vec2(r*.65,4.));d=U(d,vec2(bx(q-vec3(-.55,.85,-.9),vec3(.9,1.1,.05),0.),3.));
  for(int i=0;i<6;i++){float f=float(i);d=U(d,vec2(bx(p-vec3(-6.6+1.05*f,.45,5.2),vec3(.06,.55,.06),.01),7.));}d=U(d,vec2(bx(p-vec3(-4.2,.72,5.2),vec3(2.6,.05,.03),.01),7.));d=U(d,vec2(bx(p-vec3(-4.2,.36,5.2),vec3(2.6,.05,.03),.01),7.));
  vec3 m=(p-vec3(-1.35,.02,-.6))/1.12;float g=cone(m-vec3(-.12,0,0),1.12,.47,.27)-.02*sin(atan(m.x,m.z)*8.)*smoothstep(1.,.2,m.y);
  g=smn(g,ell(m-vec3(-.14,1.04,0),vec3(.33,.30,.33)),.14);g=smn(g,cap(m,vec3(-.10,1.12,0),vec3(.50,1.50,0),.27),.20);g=smn(g,ell(m-vec3(.42,1.50,0),vec3(.27,.25,.32)),.1);
  g=smn(g,cap(m,vec3(.42,1.46,-.27),vec3(.50,1.02,-.34),.10),.06);g=smn(g,cap(m,vec3(.50,1.02,-.34),vec3(.86,.66,-.30),.075),.05);g=smn(g,ell(m-vec3(.93,.60,-.30),vec3(.085,.10,.06)),.05);
  g=smn(g,cap(m,vec3(.60,1.52,0),vec3(.80,1.50,0),.12),.06);
  d=U(d,vec2(g*.6,8.));float hd=ell(m-vec3(.90,1.47,0),vec3(.20,.235,.19));d=U(d,vec2(hd*.7,8.));
 }
 return d;}
vec2 map(vec3 p){if(S>9)return mapO(p);return V==0?map0(p):mapV(p);}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.y;vec3 ro,ta;float f=1.35;
 if(S==0){ro=vec3(.6,1.5,-10.8);ta=vec3(.05,1.75,0);}if(S==1){ro=vec3(-1.6,1.55,-8.4);ta=vec3(.15,1.35,0);}if(S==2){ro=vec3(1.5,6.6,-10.5);ta=vec3(.2,3.1,7.);f=1.62;}if(S==3){ro=vec3(-1.25,1.25,-5.7);ta=vec3(.12,1.25,0);}if(S==5){ro=vec3(-.2,1.35,-9.4);ta=vec3(-.2,1.85,0);f=1.4;}if(S==6){ro=vec3(-.6,1.25,-11.5);ta=vec3(0,2.6,0);f=1.4;}if(S==7){ro=vec3(-1.2,1.5,-9.6);ta=vec3(-.1,2.35,0);f=1.35;}if(S==8){ro=vec3(-.1,1.25,-6.);ta=vec3(.1,1.7,4.);f=1.2;}if(S==9){ro=vec3(-1.2,.9,-7.6);ta=vec3(.0,.75,1.);f=1.3;}
 if(S==4){ro=vec3(-1.4,1.,-9.4);ta=vec3(.15,2.35,1.);f=1.35;}

 if(V>0){if(S==0){ro=V==1?vec3(-.8,1.3,-10.2):V==2?vec3(-2.6,1.7,-9.6):vec3(-.3,1.,-8.8);ta=V==1?vec3(.3,1.8,0):V==2?vec3(.7,1.35,0):vec3(.1,2.15,0);}
 if(S==1){ro=V==1?vec3(1.2,1.9,-8.8):V==2?vec3(-1.1,1.,-8.):vec3(-2.7,1.7,-8.2);ta=V==1?vec3(.2,1.35,0):V==2?vec3(-.05,1.75,0):vec3(-.6,1.3,0);}
 if(S==2){ro=V==1?vec3(-4.,4.2,-11.):V==2?vec3(3.,8.6,-10.):vec3(-3.4,9.2,-7.6);ta=V==1?vec3(.2,3.5,7.):V==2?vec3(0,2.6,8.):vec3(.3,2.4,8.);f=V==1?1.7:V==2?1.3:1.42;}
 if(S==3){ro=V==1?vec3(1.3,1.1,-6.2):V==2?vec3(-1.3,1.35,-7.6):vec3(1.,2.1,-6.6);ta=V==1?vec3(0,1.4,0):V==2?vec3(-.1,1.65,0):vec3(0,1.4,0);}
 if(S==4){ro=V==1?vec3(1.2,.8,-9.8):V==2?vec3(-1.2,.7,-10.):vec3(.9,.6,-9.6);ta=V==1?vec3(.1,2.6,1.):V==2?vec3(0,2.4,1.):vec3(.1,2.3,1.);}
 if(S==5){ro=V==1?vec3(.6,1.4,-10.6):V==2?vec3(-.6,1.5,-9.8):vec3(.3,1.4,-10.6);ta=V==1?vec3(.8,2.4,0):V==2?vec3(-.2,1.7,0):vec3(0,2.4,0);f=1.4;}
 if(S==6){ro=V==1?vec3(.9,1.2,-11.5):V==2?vec3(-.8,1.3,-11.8):vec3(.7,1.3,-11.);ta=V==1?vec3(.5,3.5,0):V==2?vec3(0,2.9,0):vec3(0,2.6,0);f=1.4;}
 if(S==7){ro=V==1?vec3(1.,1.4,-11.6):V==2?vec3(-.6,1.4,-9.2):vec3(.6,1.5,-10.);ta=V==1?vec3(.5,3.1,0):V==2?vec3(.7,2.,0):vec3(.2,2.2,0);f=1.35;}
 if(S==8){ro=vec3(V==1?.5:V==2?0.:.4,V==2?1.6:1.25,-6.);ta=vec3(V==1?-.1:V==2?0.:.4,V==2?1.5:1.7,4.);}
 if(S==9){ro=V==1?vec3(1.6,1.1,-8.6):V==2?vec3(-2.6,1.5,-7.):vec3(1.,.7,-8.2);ta=V==1?vec3(0,.7,1.):V==2?vec3(-.1,.3,1.):vec3(0,1.1,1.);}}
 if(S==10){ro=vec3(-1.35,1.6,-5.9);ta=vec3(.1,2.2,0);f=1.68;}if(S==11){ro=vec3(-.1,1.35,-8.6);ta=vec3(.32,1.85,0);f=1.42;}if(S==12){ro=vec3(-1.0,2.0,-3.9);ta=vec3(.02,1.62,.2);f=1.55;}if(S==13){ro=vec3(.25,1.75,-8.2);ta=vec3(0,2.25,2.);f=1.30;}if(S==14||S==15||S==41){ro=vec3(0,1.3,-9.);ta=vec3(0,2.1,0);f=1.35;}if(S==16){ro=vec3(1.6,2.7,-9.4);ta=vec3(.9,1.35,3.);f=1.35;}if(S==18){ro=vec3(-.55,1.25,-6.6);ta=vec3(.42,2.25,1.);f=1.30;}if(S==19){ro=vec3(-.35,1.55,-7.2);ta=vec3(-.05,1.45,1.);f=1.42;}if(S==20){ro=vec3(.05,1.45,-6.4);ta=vec3(-.02,1.32,0);f=1.55;}if(S==21){ro=vec3(.55,1.45,-7.);ta=vec3(.35,1.62,0);f=1.45;}if(S==22){ro=vec3(-.35,2.0,-6.6);ta=vec3(0,2.35,1.);f=1.45;}if(S==23){ro=vec3(.9,1.55,-8.4);ta=vec3(.05,2.1,1.);f=1.32;}if(S==26){ro=vec3(.35,1.35,-5.2);ta=vec3(.10,1.32,1.);f=1.42;}if(S==27){ro=vec3(-.5,1.25,-6.2);ta=vec3(-.05,1.78,0);f=1.50;}if(S==28){ro=vec3(.35,1.35,-7.4);ta=vec3(.05,1.95,0);f=1.42;}if(S==29){ro=vec3(-.05,1.75,-6.6);ta=vec3(-.05,1.72,1.);f=1.36;}if(S==30){ro=vec3(.2,1.6,-7.);ta=vec3(0,2.75,4.);f=1.55;}if(S==31){ro=vec3(.1,1.75,-5.);ta=vec3(-.05,1.55,1.);f=1.52;}if(S==24){ro=vec3(.9,.95,-6.4);ta=vec3(.35,1.0,1.);f=1.30;}if(S==25){ro=vec3(-.1,1.5,-10.6);ta=vec3(-.1,2.15,0);f=1.36;}if(S==17){ro=vec3(-.1,1.35,-7.4);ta=vec3(.1,1.55,1.);f=1.25;}
 if(S==32){ro=vec3(-.1,1.5,-7.6);ta=vec3(.35,1.75,0);f=1.36;}if(S==33){ro=vec3(-.35,1.25,-6.2);ta=vec3(-.25,1.55,0);f=1.45;}if(S==34){ro=vec3(-.2,1.6,-6.4);ta=vec3(-.1,1.45,1.);f=1.42;}if(S==35){ro=vec3(.35,1.5,-5.6);ta=vec3(-.35,1.35,1.);f=1.40;}if(S==36){ro=vec3(.25,1.55,-5.9);ta=vec3(.20,1.55,1.);f=1.42;}if(S==37){ro=vec3(.3,1.25,-6.4);ta=vec3(.05,1.35,1.);f=1.36;}if(S==38){ro=vec3(.25,1.35,-5.6);ta=vec3(.35,1.35,0.);f=1.50;}if(S==39){ro=vec3(.05,1.75,-9.0);ta=vec3(.05,1.80,2.);f=1.62;}if(S==40){ro=vec3(.1,1.75,-9.6);ta=vec3(.05,1.86,2.);f=1.52;}
 if(S==42){ro=vec3(0,-.62,-9.);ta=vec3(0,-.62,0);f=1.62;}if(S==43){ro=vec3(-.2,1.45,-6.6);ta=vec3(-.05,1.55,1.);f=1.42;}
 vec3 w=normalize(ta-ro),x=normalize(cross(vec3(0,1,0),w)),y=cross(w,x),rd=normalize(u.x*x+u.y*y+f*w);
 float t=.1;vec2 h;bool hit=false;for(int i=0;i<420;i++){h=map(ro+rd*t);if(h.x<.0012*t){hit=true;break;}t+=h.x;if(t>70.)break;}
 vec3 L=normalize(S==28?vec3(-.22,.20,-1.):S==12?vec3(-.62,.70,-1.05):vec3(-.72,.62,-.38));
 if(!hit){o=PASS==0?vec4(1.,0.,1.,1.):vec4(.5,.5,.5,1.);return;}
 vec3 p=ro+rd*t,n=nor(p,h.y==1.?.03:.006),ns=nor(p,.07);
 if(PASS==2){vec2 c=(p.xz-vec2(0,9.))*FR;float A=(atan(c.x,-c.y)/6.2831853+.5)*255.;o=vec4(length(c)/16.,floor(A)/255.,fract(A),1.);return;}
 if(PASS==1){o=vec4(ns*.5+.5,1.);return;}
 float sh=1.,s=.05;for(int i=0;i<70;i++){float q=map(p+n*.02+L*s).x;sh=min(sh,10.*q/s);s+=clamp(q,.02,.4);if(sh<.01||s>14.)break;}sh=clamp(sh,0.,1.);
 float ao=0.;for(int i=1;i<6;i++){float e=.11*float(i);ao+=(e-map(p+n*e).x)/float(i);}ao=clamp(1.-1.1*ao,0.,1.);
 float l=(.16+.95*max(dot(n,L),0.)*sh+.14*max(n.y,0.))*mix(.35,1.,ao);if(h.y==3.)l=.02;if(h.y==5.)l=1.;if(h.y==7.)l=0.;
 o=vec4(clamp(l,0.,1.),h.y/8.,clamp(t/40.,0.,1.),1.);}`;
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.setDefaultTimeout(0);const W=+(process.argv[3]||1600),H=W*3/4;
for(const k of (process.argv[2]||'5.0,6.0,7.0,8.0,9.0').split(',')){const [S,V]=k.split('.').map(Number);const r=await p.evaluate(({FS,S,V,W,H})=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('webgl2',{preserveDrawingBuffer:true});const m=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw g.getShaderInfoLog(x);return x};const P=g.createProgram();g.attachShader(P,m(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'));g.attachShader(P,m(g.FRAGMENT_SHADER,FS.replace('uniform int S;uniform int V;','const int S='+S+';const int V='+V+';')));g.linkProgram(P);g.useProgram(P);g.viewport(0,0,W,H);g.uniform2f(g.getUniformLocation(P,'R'),W,H);const O=[];g.enable(g.SCISSOR_TEST);for(const k of (S==2?[0,1,2]:[0,1])){g.uniform1i(g.getUniformLocation(P,'PASS'),k);for(let y=0;y<H;y+=60){g.scissor(0,y,W,60);g.drawArrays(g.TRIANGLES,0,3);g.finish()}O.push(c.toDataURL('image/png'))}g.getExtension('WEBGL_lose_context').loseContext();return O},{FS,S,V,W,H});r.forEach((d,k)=>fs.writeFileSync(`g${S}${V?'_v'+V:''}_${k}.png`,Buffer.from(d.split(',')[1],'base64')));console.log('done',S,V)}await b.close()})().catch(e=>{console.log(String(e).slice(0,1500));process.exit(1)});
