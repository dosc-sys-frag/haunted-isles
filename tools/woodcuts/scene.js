const {chromium}=require('playwright');const fs=require('fs');
const FS=`#version 300 es
precision highp float;uniform int S;uniform int PASS;uniform vec2 R;out vec4 o;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+3.1;a*=.5;}return s;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ter(vec2 p){float b=.16*(fb(vec3(p*.7,1.))-.5);
 if(S==2){float r=length((p-vec2(0,9.))*vec2(.62,1.)),h=4.9/(1.+pow(r/5.2,2.6));h=min(h,4.5+.02*r);h+=.62*exp(-pow((r-2.1)/.2,2.))-.4*exp(-pow((r-2.6)/.2,2.))+.6*exp(-pow((r-3.1)/.2,2.))-.4*exp(-pow((r-3.6)/.2,2.))+.6*exp(-pow((r-4.1)/.2,2.))-.4*exp(-pow((r-4.6)/.22,2.));return h+b*1.4;}
 if(S==3){return b+(2.75-.13*p.x*p.x*.5)*smoothstep(-.55,1.5,p.y+.25*sin(p.x*1.1))+.35*smoothstep(1.4,4.,abs(p.x));}
 if(S==4){return b-.2;}
 if(S==5||S==6||S==7)return .5*b+.5*smoothstep(8.,30.,p.y);
 if(S==8){float c=1.1*sin(p.y*.23+.4)-.3;float w=smoothstep(.55,1.25,abs(p.x-c));return b*.8+w*.42+.5*smoothstep(1.4,5.,abs(p.x-c));}
 if(S==9){float bank=smoothstep(2.3,3.5,abs(p.x+.25*sin(p.y)));return b*.6-1.05+1.25*bank+4.2*smoothstep(9.,24.,p.y)*(.55+.45*sin(p.x*.21+1.));}
 return b+.25*smoothstep(6.,30.,p.y);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float roof(vec3 p,vec3 h,float t){vec2 n=normalize(vec2(h.y,h.x));return max(max(dot(vec2(abs(p.x),p.y-h.y),n),-p.y),abs(p.z)-h.z);}
float win(vec3 q,vec2 b){return bx(q,vec3(b,.09),0.);}
vec2 map(vec3 p){vec2 d=vec2((p.y-ter(p.xz))*(S==2?.3:.8),1.);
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
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.y;vec3 ro,ta;float f=1.35;
 if(S==0){ro=vec3(.6,1.5,-10.8);ta=vec3(.05,1.75,0);}if(S==1){ro=vec3(-1.6,1.55,-8.4);ta=vec3(.15,1.35,0);}if(S==2){ro=vec3(1.5,6.6,-10.5);ta=vec3(.2,3.1,7.);f=1.62;}if(S==3){ro=vec3(-1.25,1.25,-5.7);ta=vec3(.12,1.25,0);}if(S==5){ro=vec3(-.2,1.35,-9.4);ta=vec3(-.2,1.85,0);f=1.4;}if(S==6){ro=vec3(-.6,1.25,-11.5);ta=vec3(0,2.6,0);f=1.4;}if(S==7){ro=vec3(-1.2,1.5,-9.6);ta=vec3(-.1,2.35,0);f=1.35;}if(S==8){ro=vec3(-.1,1.25,-6.);ta=vec3(.1,1.7,4.);f=1.2;}if(S==9){ro=vec3(-1.2,.9,-7.6);ta=vec3(.0,.75,1.);f=1.3;}
 if(S==4){ro=vec3(-1.4,1.,-9.4);ta=vec3(.15,2.35,1.);f=1.35;}
 vec3 w=normalize(ta-ro),x=normalize(cross(vec3(0,1,0),w)),y=cross(w,x),rd=normalize(u.x*x+u.y*y+f*w);
 float t=.1;vec2 h;bool hit=false;for(int i=0;i<420;i++){h=map(ro+rd*t);if(h.x<.0012*t){hit=true;break;}t+=h.x;if(t>70.)break;}
 vec3 L=normalize(vec3(-.72,.62,-.38));
 if(!hit){o=PASS==0?vec4(1.,0.,1.,1.):vec4(.5,.5,.5,1.);return;}
 vec3 p=ro+rd*t,n=nor(p,h.y==1.?.03:.006),ns=nor(p,.07);
 if(PASS==2){vec2 c=(p.xz-vec2(0,9.))*vec2(.62,1.);float A=(atan(c.x,-c.y)/6.2831853+.5)*255.;o=vec4(length(c)/16.,floor(A)/255.,fract(A),1.);return;}
 if(PASS==1){o=vec4(ns*.5+.5,1.);return;}
 float sh=1.,s=.05;for(int i=0;i<70;i++){float q=map(p+n*.02+L*s).x;sh=min(sh,10.*q/s);s+=clamp(q,.02,.4);if(sh<.01||s>14.)break;}sh=clamp(sh,0.,1.);
 float ao=0.;for(int i=1;i<6;i++){float e=.11*float(i);ao+=(e-map(p+n*e).x)/float(i);}ao=clamp(1.-1.1*ao,0.,1.);
 float l=(.16+.95*max(dot(n,L),0.)*sh+.14*max(n.y,0.))*mix(.35,1.,ao);if(h.y==3.)l=.02;if(h.y==5.)l=1.;if(h.y==7.)l=0.;
 o=vec4(clamp(l,0.,1.),h.y/8.,clamp(t/40.,0.,1.),1.);}`;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
for(const S of (process.argv[2]||'5,6,7,8,9').split(',').map(Number)){const r=await p.evaluate(({FS,S,W,H})=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('webgl2',{preserveDrawingBuffer:true});const m=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw g.getShaderInfoLog(x);return x};const P=g.createProgram();g.attachShader(P,m(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'));g.attachShader(P,m(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);g.viewport(0,0,W,H);g.uniform2f(g.getUniformLocation(P,'R'),W,H);g.uniform1i(g.getUniformLocation(P,'S'),S);const O=[];g.enable(g.SCISSOR_TEST);for(const k of [0,1,2]){g.uniform1i(g.getUniformLocation(P,'PASS'),k);for(let y=0;y<H;y+=60){g.scissor(0,y,W,60);g.drawArrays(g.TRIANGLES,0,3);g.finish()}O.push(c.toDataURL('image/png'))}return O},{FS,S,W:1600,H:1200});r.forEach((d,k)=>fs.writeFileSync(`g${S}_${k}.png`,Buffer.from(d.split(',')[1],'base64')));console.log('done',S)}await b.close()})().catch(e=>{console.log(String(e).slice(0,900));process.exit(1)})
