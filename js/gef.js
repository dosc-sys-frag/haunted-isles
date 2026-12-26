/* The Haunted Isles: the page at a wrong address (404.html). It's dark, there's something behind the panels, and your finger is the candle. He is Gef, from Doarlish Cashen (places/ id dalby), and "if you saw me you'd faint" is what he told the Irvings. There is no way on until he has come out. Holding the candle over him is enough, with no tap: he speaks, the boards rattle at once, and he runs to the next hole. If nobody finds him he rattles and calls, and in the end he comes out by himself. */
(function(){
"use strict";
/* in his own entry the hunt is put over the page by js/ui.js, which hands over the stage before it's on show */
const play=!!window.GefStage,stage=window.GefStage||document.getElementById('gef');if(!stage)return;const $=i=>stage.querySelector('#'+i);
const cv=$('gc'),X=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,root=document.documentElement;
let W=0,H=0,D=1,U=1,T=0,last=0,me=null;
const rng=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0),((s^s>>>14)>>>0)/4294967296);
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),out=k=>1-(1-k)**3;
const layer=()=>{const c=document.createElement('canvas');c.width=W*D;c.height=H*D;const x=c.getContext('2d');x.scale(D,D);return [c,x]};
function glow(x,a,b,r,k,col='255,190,105'){const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,`rgba(${col},${k})`);g.addColorStop(.25,`rgba(${col},${k*.4})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}
/* ---------- the panelled wall ---------- */
let HO=[],PW=60;
function holes(){const t=$('ghead').offsetHeight+66,b=H-112,Y=f=>mix(t,b,f),u=U,cx=f=>W/2+(f-.5)*Math.min(W,620);
 const jag=(R,w,h,n)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=.8+R()*.36;p.push([Math.cos(a)*w*k,Math.sin(a)*h*k])}return p};const R=rng(77);
 return [{x:cx(.2),y:Y(.14),w:33*u,h:28*u},{x:cx(.77),y:Y(.08),w:31*u,h:40*u},{x:cx(.52),y:Y(.36),w:38*u,h:31*u},{x:cx(.15),y:Y(.58),w:30*u,h:39*u},{x:cx(.83),y:Y(.53),w:36*u,h:33*u},{x:cx(.5),y:Y(.8),w:42*u,h:34*u}].map(h=>({...h,p:jag(R,h.w,h.h,13)}))}
const trace=(x,h,k=1)=>{x.beginPath();h.p.forEach(([a,b],i)=>i?x.lineTo(h.x+a*k,h.y+b*k):x.moveTo(h.x+a*k,h.y+b*k));x.closePath()};
function wall(){const [c,x]=layer(),R=rng(19);PW=W/Math.max(5,Math.round(W/74));x.fillStyle='#1a0f08';x.fillRect(0,0,W,H);
 for(let i=0;i<W/PW-.01;i++){const a=i*PW,sh=R(),base=[[104,66,38],[92,57,32],[116,75,44],[84,52,30]][R()*4|0];const g=x.createLinearGradient(a,0,a+PW,0),f=k=>`rgb(${base.map(v=>v*k|0)})`;g.addColorStop(0,f(.55));g.addColorStop(.07,f(1.120));g.addColorStop(.5,f(1));g.addColorStop(.93,f(.86));g.addColorStop(1,f(.4));x.fillStyle=g;x.fillRect(a+1.200,0,PW-2.400,H);
  x.save();x.beginPath();x.rect(a+2,0,PW-4,H);x.clip();const kn=[];for(let j=0;j<2+R()*3;j++)kn.push([a+PW*(.25+R()*.5),R()*H,5+R()*7]);for(let j=0;j<17;j++){const o=a+PW*(j+R()*.6)/17,q=R()*9;x.strokeStyle=R()<.6?`rgba(35,18,8,${.14+R()*.3})`:`rgba(214,158,100,${.05+R()*.13})`;x.lineWidth=.6+R()*1.500;x.beginPath();for(let y=-10;y<=H+10;y+=9){let v=o+Math.sin(y/90+q)*2.200+Math.sin(y/31+q*2)*.8;kn.forEach(([p,r,z])=>{const d=y-r,e=Math.exp(-d*d/(z*z*7));v+=(v<p?-1:1)*e*z*1.250*Math.exp(-Math.abs(v-p)/(z*2.200))});x.lineTo(v,y)}x.stroke()}
  kn.forEach(([p,r,z])=>{for(let j=5;j>0;j--){x.strokeStyle=`rgba(30,14,6,${.75-j*.09})`;x.lineWidth=1.200;x.beginPath();x.ellipse(p,r,z*.2*j,z*.27*j,.1,0,TAU);x.stroke()}x.fillStyle='rgba(28,13,6,.85)';x.beginPath();x.ellipse(p,r,z*.3,z*.4,0,0,TAU);x.fill()});x.restore();
  [14,H*.5+R()*20,H-60].forEach(y=>{[.2,.8].forEach(k=>{x.fillStyle='#160c06';x.beginPath();x.arc(a+PW*k,y,2,0,TAU);x.fill();x.fillStyle='rgba(230,190,140,.35)';x.beginPath();x.arc(a+PW*k-.6,y-.7,.8,0,TAU);x.fill()})})}
 for(let i=0;i<W*H/900;i++){x.strokeStyle=`rgba(20,10,4,${R()*.3})`;x.lineWidth=.7;const a=R()*W,b=R()*H;x.beginPath();x.moveTo(a,b);x.lineTo(a+R()*5-2,b+4+R()*20);x.stroke()}
 HO.forEach(h=>{x.save();x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=10;trace(x,h,1.190);x.fillStyle='#3a2313';x.fill();x.restore();trace(x,h,1.140);x.fillStyle='#b98553';x.fill();trace(x,h,1.060);x.fillStyle='#6b4224';x.fill();trace(x,h);x.fillStyle='#050302';x.fill();x.strokeStyle='rgba(18,8,3,.7)';h.p.forEach(([a,b],i)=>{if(i%2)return;x.lineWidth=1.600;x.beginPath();x.moveTo(h.x+a*1.100,h.y+b*1.100);x.lineTo(h.x+a*1.150+(R()-.5)*5,h.y+b*(1.500+R()*.6));x.stroke()})});return c}
/* Gef, from the front: yellowish fur, low round ears, eyes with the pupils sideways, as a mongoose has */
const FUR={};
function pelt(under){if(FUR[under])return FUR[under];const Z=760,c=document.createElement('canvas');c.width=c.height=Z;const x=c.getContext('2d'),R=rng(3);x.translate(Z/2,Z/2);x.scale(Z/200,Z/200);
 const sh=(a,b,d)=>{const g=x.createRadialGradient(-14,under?88:-46,6,0,under?40:6,under?140:112);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,d);return g},E=(a,b,w,h,f,q=0)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,w,h,q,0,TAU);x.fill()};
 [-1,1].forEach(d=>{E(d*50,-31,17,14.500,sh('#b98d50','#7a562c','#2f1e0f'),d*.55);E(d*50,-29,10.500,8,'#54301f',d*.55);for(let k=0;k<60;k++){const t=R()*TAU;x.strokeStyle=R()<.5?'rgba(232,196,132,.6)':'rgba(60,38,18,.6)';x.lineWidth=.8;const a=d*50+Math.cos(t)*15,b=-31+Math.sin(t)*12.500;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(t)*5,b+Math.sin(t)*5);x.stroke()}});
 const head=()=>{x.beginPath();x.moveTo(0,-60);x.bezierCurveTo(32,-61,55,-42,56,-14);x.bezierCurveTo(56,8,40,22,28,34);x.bezierCurveTo(22,42,20,56,14,64);x.bezierCurveTo(8,71,-8,71,-14,64);x.bezierCurveTo(-20,56,-22,42,-28,34);x.bezierCurveTo(-40,22,-56,8,-56,-14);x.bezierCurveTo(-55,-42,-32,-61,0,-60);x.closePath()};
 head();x.fillStyle=sh('#d3ab66','#94703a','#3d2915');x.fill();x.lineCap='round';
 /* every hair lies away from the nose, and each has a dark band and a pale tip, which is what makes the coat look peppered */
 const inside=(a,b)=>x.isPointInPath((a*Z/200)+Z/2,(b*Z/200)+Z/2);const P=[];head();for(let k=0;k<9000;k++){const a=(R()-.5)*114,b=-61+R()*131;if(inside(a,b))P.push([a,b,R(),R()])}
 P.sort((m,n)=>Math.hypot(n[0],n[1]-34)-Math.hypot(m[0],m[1]-34));P.forEach(([a,b,z,q])=>{let dx=a*.9,dy=b-40;const l=Math.hypot(dx,dy)||1,n=(b>26?2.200:4.600)+q*2.400;dx=dx/l*n;dy=dy/l*n;const mz=b>22?1:0;x.lineWidth=.62;x.strokeStyle=z<.34?(mz?'rgba(150,108,58,.6)':'rgba(52,32,14,.72)'):z<.62?'rgba(150,108,54,.7)':z<.9?'rgba(240,208,142,.7)':'rgba(255,238,196,.85)';x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+dx*.6,b+dy*.6+.5,a+dx,b+dy);x.stroke()});
 /* the shape under the fur */
 x.globalCompositeOperation='source-atop';[-1,1].forEach(d=>{let g=x.createRadialGradient(d*22,-12,3,d*22,-12,20);g.addColorStop(0,'rgba(38,20,8,.75)');g.addColorStop(1,'rgba(38,20,8,0)');x.fillStyle=g;x.fillRect(-100,-100,200,200);g=x.createRadialGradient(d*40,26,2,d*40,26,26);g.addColorStop(0,'rgba(34,18,8,.5)');g.addColorStop(1,'rgba(34,18,8,0)');x.fillStyle=g;x.fillRect(-100,-100,200,200)});
 let g=x.createLinearGradient(-9,0,9,0);g.addColorStop(0,'rgba(255,226,160,0)');g.addColorStop(.5,'rgba(255,226,160,.26)');g.addColorStop(1,'rgba(255,226,160,0)');x.fillStyle=g;x.fillRect(-9,-34,18,66);g=x.createRadialGradient(0,50,2,0,50,24);g.addColorStop(0,'rgba(255,232,180,.36)');g.addColorStop(1,'rgba(255,232,180,0)');x.fillStyle=g;x.fillRect(-30,24,60,52);
 g=under?x.createLinearGradient(0,-70,0,40):x.createLinearGradient(-60,-40,70,70);g.addColorStop(under?0:.4,under?'rgba(12,5,1,.72)':'rgba(16,8,3,0)');g.addColorStop(under?.8:1,under?'rgba(12,5,1,0)':'rgba(16,8,3,.6)');x.fillStyle=g;x.fillRect(-100,-100,200,200);return FUR[under]=c}
function face(x,s,o={}){const {look=0,ly=0,blink=0,grin=0,talk=0,dark=0,under=0}=o;x.save();x.scale(s/100,s/100);const E=(a,b,w,h,f,q=0)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,w,h,q,0,TAU);x.fill()};
 if(!dark){x.lineCap='round';const op=talk*8+grin*17;
  if(op>.5){x.fillStyle='#1f0a07';x.beginPath();x.moveTo(-13-grin*17,50-grin*13);x.quadraticCurveTo(-13-grin*5,58+op*1.100,0,60+op*1.300);x.quadraticCurveTo(13+grin*5,58+op*1.100,13+grin*17,50-grin*13);x.fill();x.strokeStyle='#8a6536';x.lineWidth=2.600;x.stroke();E(0,60+op*.8,6+grin*3,op*.42,'#b0564c')}
  x.drawImage(pelt(under?1:0),-100,-100,200,200);
  if(op>.5){x.save();x.globalCompositeOperation='source-over';x.fillStyle='#1f0a07';x.beginPath();x.moveTo(-12-grin*17,51-grin*13);x.quadraticCurveTo(0,59-grin*2,12+grin*17,51-grin*13);x.quadraticCurveTo(12+grin*5,58+op,0,59+op*1.200);x.quadraticCurveTo(-12-grin*5,58+op,-12-grin*17,51-grin*13);x.fill();E(0,60+op*.78,5+grin*3,op*.36,'#b0564c');x.fillStyle='#fff3d2';[[-11,1],[-5,.5],[-1.700,.45],[1.700,.45],[5,.5],[11,1]].forEach(([a,k])=>{const q=1+grin*.35,y=56-Math.abs(a)*grin*.26-(1-grin)*1.500;x.beginPath();x.moveTo(a*q-1.900,y);x.lineTo(a*q+1.900,y);x.lineTo(a*q,y+9*k*(.6+grin*.7));x.fill()});x.restore()}
  else{x.strokeStyle='#3a1f10';x.lineWidth=1.500;x.beginPath();x.moveTo(-12,56);x.quadraticCurveTo(-4,61,0,56.500);x.quadraticCurveTo(4,61,12,56);x.stroke()}
  x.fillStyle='#4a2720';x.beginPath();x.moveTo(-8.500,43);x.quadraticCurveTo(0,38,8.500,43);x.quadraticCurveTo(8,52,0,54);x.quadraticCurveTo(-8,52,-8.500,43);x.fill();E(-4.200,48,1.700,1.200,'#160806',.5);E(4.200,48,1.700,1.200,'#160806',-.5);E(-1.500,43.500,3.200,1.400,'rgba(255,214,196,.55)');
  x.strokeStyle='rgba(255,240,206,.6)';x.lineWidth=.6;[-1,1].forEach(d=>[-7,-1,6].forEach((q,i)=>{x.beginPath();x.moveTo(d*13,52+q*.5);x.quadraticCurveTo(d*40,46+q*1.700,d*(66+i*4),52+q*2.800);x.stroke()}))}
 const ew=9.600+grin*3,ey=-13;[-23,23].forEach(e=>{const h=(7.800+grin*4.600)*(1-blink);if(dark){x.save();x.globalCompositeOperation='lighter';glow(x,e,ey,30,.42,'255,180,60');x.restore()}else E(e,ey,ew+2.400,h+2.200,'#1d0e06');if(h<1){x.strokeStyle='#1d0e06';x.lineWidth=2.200;x.beginPath();x.moveTo(e-9,ey);x.quadraticCurveTo(e,ey+4,e+9,ey);x.stroke();return}const g=x.createRadialGradient(e,ey-3,1,e,ey,ew+1);g.addColorStop(0,'#ffdf7e');g.addColorStop(.55,'#e58f22');g.addColorStop(1,'#7a340a');E(e,ey,ew,h,g);x.save();x.beginPath();x.ellipse(e,ey,ew,h,0,0,TAU);x.clip();E(e+look*3.200,ey+ly*2,5.800-grin*2.200,2.500,'#120803');if(!grin&&!dark){x.fillStyle='rgba(24,11,4,.8)';x.fillRect(e-12,ey-9,24,3.400)}x.restore();E(e-2.700,ey-3,1.700,1.500*(1-blink),'rgba(255,255,255,.95)')});x.restore()}
/* ---------- what you hear. The scream is made by tools/scream.py ---------- */
let AC=null,raw=null,cry=null,loud=true;try{loud=localStorage.getItem('hi-sound')!=='off'}catch(e){}
if(loud)fetch('audio/gef.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>{raw=b;cook()}).catch(()=>{});
/* got ready straight away, so that it's there however soon he comes out */
function cook(){if(!raw||cry)return;const b=raw;raw=null;try{new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100).decodeAudioData(b,d=>{cry=d},()=>{})}catch(e){}}
/* a phone only lets a page make a sound once it has been touched */
function wake(){if(!loud)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){loud=false;return}cook()}if(AC.state!=='running')AC.resume().catch(()=>{})}
const up=()=>AC&&AC.state==='running';
function scream(){if(up()&&cry){const s=AC.createBufferSource();s.buffer=cry;s.connect(AC.destination);s.start();root.dataset.cry=1}try{navigator.vibrate&&navigator.vibrate([90,30,420])}catch(e){}}
/* claws, going past behind the boards */
let grit=null;function claws(a,b,time){if(!up())return;if(!grit){grit=AC.createBuffer(1,AC.sampleRate*.05,AC.sampleRate);const d=grit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,5)}
 for(let i=0;i<13;i++){const k=(i+Math.random()*.6)/13,s=AC.createBufferSource(),f=AC.createBiquadFilter(),v=AC.createGain();s.buffer=grit;f.type='bandpass';f.frequency.value=700+Math.random()*1500;f.Q.value=1.4;v.gain.value=.1+Math.random()*.14;let o=v;if(AC.createStereoPanner){o=AC.createStereoPanner();o.pan.value=cl(mix(a,b,k)/W*2-1,-1,1);v.connect(o)}s.connect(f).connect(v);o.connect(AC.destination);s.start(AC.currentTime+k*time)}}
/* ---------- him ---------- */
function say(t,x,y){const e=$('gsay');if(!t){e.classList.remove('on');return}e.textContent=t;const w=e.offsetWidth,h=e.offsetHeight;e.style.left=cl(x-w/2,14,W-w-14)+'px';e.style.top=cl(y-h,$('ghead').offsetHeight+10,H-h-30)+'px';e.classList.add('on')}
function Gef(){
 HO=holes();const img=wall(),dust=[],TOLD=["Leave off.","I'm not decent.","I am a freak, you know.","If you saw me, you'd faint.","All right, then. You asked."],LEFT=["Over here.","You're not very good at this, are you?","I'm not waiting all night."],order=[2,4,0,5,1,3];
 let at=4,from=4,run=0,show=0,n=0,idle=0,called=0,blink=0,nb=2,look=0,lyy=0,fin=0,cx=W*.5,cy=H*.5,lk=0,busy=0,said=0,then=null,wait=0,mx=null,my=null,rat=0,hush=0,hold=0;
 const next=()=>order[(order.indexOf(at)+1)%6],rattle=()=>{const h=HO[at];rat=.65;claws(h.x-30,h.x+30,.5)},tell=t=>{const h=HO[at];hush=2;say(t,h.x,h.y-h.h-26*U<$('ghead').offsetHeight+36?h.y+h.h+78*U:h.y-h.h-22*U)},scurry=()=>{said=0;from=at;at=next();run=.001;show=0;rat=0;claws(HO[from].x,HO[at].x,.75)};
 const later=(s,f)=>{wait=s;then=f},leave=()=>{/* a phone makes no sound until the finger has been lifted once, so wait a moment for that */if(loud&&held&&!(up()&&cry)&&hold<1.2){hold+=.05;hush=2;later(.05,leave);return}say('');root.classList.add('snuffed');fin=.001;scream()};
 function poke(){if(fin||run||busy>0||said)return;busy=.45;idle=0;tell(TOLD[n++]);rattle();said=1;later(n<5?.7:.5,()=>n<5?scurry():leave())}
 return {move(a,b){lk=1;cx=a;cy=b},press(a,b){lk=1;cx=a;cy=b;const h=HO[at];if(Math.hypot(a-h.x,b-h.y)<78*U)poke()},key(){lk=1;cx=HO[at].x;cy=HO[at].y;poke()},
 draw(dt){busy-=dt;if(wait>0&&(wait-=dt)<=0){const f=then;wait=0;then=null;f&&f()}nb-=dt;if(nb<0){blink=1;nb=1.5+Math.random()*3.5}blink=Math.max(0,blink-dt*6);
  if(hush>0&&(hush-=dt)<=0&&!fin)say('');rat=Math.max(0,rat-dt);
  if(!run&&!wait&&!fin&&(idle+=dt)>(called?8:4)){idle=0;if(called<3){tell(LEFT[called++]);rattle();if(called>2)later(.7,leave)}}
  const h=HO[at],hf=HO[from],bl=blink>0?Math.sin(blink*Math.PI):0,tx=lk?cl((cx-h.x)/120,-1,1):Math.sin(T*.9),ty=lk?cl((cy-h.y)/140,-1,1):0;look=mix(look,tx,.12);lyy=mix(lyy,ty,.12);
  if(run){run+=dt/(calm?.2:.85);if(run>=1)run=0}else show=Math.min(1,show+dt*3.2);
  let fall=0;X.save();if(fin){fin+=dt;fall=ease(cl((fin-1.35)/.7));X.translate(W/2,H*.62);X.rotate(fall*(calm?0:1.15));X.translate(-W/2,-H*.62+fall*H*.35)}
  X.drawImage(img,0,0,W,H);
  const rx=mix(hf.x,h.x,run),ry=mix(hf.y,h.y,run)-Math.sin(run*Math.PI)*40;if(run&&!calm){for(let i=0;i*PW<W;i++){const d=Math.abs((i+.5)*PW-rx);if(d<PW*1.05){const j=Math.sin(T*70+i*2)*2.6*(1-d/(PW*1.05));X.drawImage(img,i*PW*D,0,PW*D,H*D,i*PW+j,0,PW,H)}}if(Math.random()<.7)dust.push({x:rx+(Math.random()-.5)*50,y:ry+(Math.random()-.5)*40,v:10,t:0,s:.8+Math.random()*2})}
  if(rat&&!run&&!fin&&!calm){for(let i=0;i*PW<W;i++){const d=Math.abs((i+.5)*PW-h.x);if(d<PW*1.7){const j=Math.sin(T*74+i*2.3)*4*cl(rat/.3)*(1-d/(PW*1.9));X.drawImage(img,i*PW*D,0,PW*D,H*D,i*PW+j,0,PW,H)}}if(Math.random()<.6)dust.push({x:h.x+(Math.random()-.5)*h.w*3,y:h.y+(Math.random()-.5)*h.h*2.4,v:10,t:0,s:.8+Math.random()*2})}
  dust.forEach(d=>{d.t+=dt;d.v+=150*dt;d.y+=d.v*dt;X.fillStyle=`rgba(226,186,130,${.75*cl(1-d.t/1.3)})`;X.fillRect(d.x,d.y,d.s,d.s*1.5)});for(let i=dust.length;i--;)if(dust[i].t>1.3)dust.splice(i,1);
  if(!lk){cx=W*.5+Math.sin(T*.7)*W*.27;cy=H*.52+Math.sin(T*1.1)*H*.14}mx=mix(mx??cx,cx,.2);my=mix(my??cy,cy,.2);
  if(lk&&!run&&!said&&show>.5&&Math.hypot(mx-h.x,my-h.y)<64*U)poke();
  const lit=1,f=(1+(calm?0:Math.sin(T*11)*.03+Math.sin(T*6.7)*.04)),r=165*U*f,q0=X.createRadialGradient(mx,my-14,8,mx,my-14,r);
  if(!fin){if(!run){X.save();trace(X,h);X.clip();X.translate(h.x,h.y+(1-out(show))*h.h);face(X,h.w*1.7*(1+n*.05),{look,ly:lyy,blink:bl,dark:1});X.restore()}
   q0.addColorStop(0,`rgba(${255*lit|0},${186*lit|0},${96*lit|0},${mix(1,.12,lit)})`);q0.addColorStop(.4,`rgba(18,9,3,${mix(1,.45,lit)})`);q0.addColorStop(1,`rgba(3,2,1,${mix(1,.975,lit)})`);X.fillStyle=q0;X.fillRect(0,0,W,H);
   if(!run&&lit){X.save();trace(X,h);X.clip();X.translate(h.x,h.y+(1-out(show))*h.h);X.globalAlpha=.85*lit;face(X,h.w*1.7*(1+n*.05),{look,ly:lyy,blink:bl,dark:1});X.restore()}
   if(lit){const cw=7*U,ch=74*U,q=X.createLinearGradient(mx-cw,0,mx+cw,0);X.globalAlpha=lit;q.addColorStop(0,'#a98d62');q.addColorStop(.4,'#f3e8cb');q.addColorStop(1,'#7d6240');X.fillStyle=q;X.beginPath();X.roundRect(mx-cw,my+4*U,cw*2,ch,3);X.fill();X.beginPath();X.roundRect(mx-cw-2*U,my+4*U,5*U,24*U,3);X.fill();X.fillStyle='#4c4a42';X.beginPath();X.ellipse(mx,my+ch+4*U,24*U,6*U,0,0,TAU);X.fill();X.fillStyle='#77746a';X.beginPath();X.ellipse(mx,my+ch+1*U,20*U,4*U,0,0,TAU);X.fill();X.fillStyle=q;X.fillRect(mx-cw,my+ch-8*U,cw*2,9*U);X.globalCompositeOperation='lighter';glow(X,mx,my-10*U,74*U*f,.55*lit);X.globalCompositeOperation='source-over';X.fillStyle='#fff2c4';X.beginPath();X.moveTo(mx,my-27*U*f);X.quadraticCurveTo(mx+8*U,my-7*U,mx,my+2*U);X.quadraticCurveTo(mx-8*U,my-7*U,mx,my-27*U*f);X.fill();X.globalAlpha=1}}
  else{X.fillStyle='rgba(3,2,1,.9)';X.fillRect(-W,-H,W*3,H*3);const k=out(cl(fin/.07)),S=mix(90*U,Math.min(W*1.2,H*.54),k)*(1+cl(fin/1.4)*.1);if(fin<2.1){X.globalCompositeOperation='lighter';glow(X,W/2,H*.95,Math.max(W,H*.7)*.9,.4);X.globalCompositeOperation='source-over';X.save();X.translate(mix(h.x,W/2,k)+(calm?0:Math.sin(fin*47)*5),mix(h.y,H*.45,k)+(calm?0:Math.cos(fin*41)*5));face(X,S,{grin:k*(calm?1:.93+Math.sin(fin*60)*.07),under:1,look:0});X.restore()}}
  X.restore();
  if(fin){const k=ease(cl((fin-1.55)/.55));X.fillStyle=`rgba(2,2,2,${k})`;X.fillRect(0,0,W,H);if(fin>2.3){me=null;done()}}}}}
/* ---------- running it ---------- */
function done(){$('gh').textContent='You fainted';$('gp').textContent='He did warn you.';$('gend').hidden=false;root.classList.remove('hunt','snuffed');root.classList.add('fainted');$('gh').focus({preventScroll:true})}
function size(){const b=stage.getBoundingClientRect();W=b.width;H=b.height;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;U=cl(Math.min(W/390,H/640),.78,1.35)}
function start(){say('');$('gh').textContent=play?"There's something behind the wall":"There's no page here";$('gp').textContent=play?"See if you can find it.":"There's something behind the wall, though. See if you can find it.";root.classList.add('hunt');root.classList.remove('fainted');$('gend').hidden=!calm;size();me=Gef();last=0;requestAnimationFrame(frame)}
let held=0;addEventListener('pointerdown',e=>{held=e.pointerType==='mouse'?0:1},{passive:true,capture:true});
const pt=(e,f)=>{if(!me)return;if(!AC&&e.pointerType==='mouse')wake();const b=cv.getBoundingClientRect();me[f](e.clientX-b.left,e.clientY-b.top)};
cv.addEventListener('pointerdown',e=>pt(e,'press'));cv.addEventListener('pointermove',e=>pt(e,'move'));['pointerup','click','touchend','keydown'].forEach(t=>addEventListener(t,wake,{passive:true}));
cv.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&me){e.preventDefault();me.key()}});
$('gagain').addEventListener('click',()=>{start();cv.focus({preventScroll:true})});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const b=stage.getBoundingClientRect();if(me&&(Math.abs(b.width-W)>2||Math.abs(b.height-H)>90))start()},180)});
let mine=0;function frame(t){const id=++mine;if(!me){X.setTransform(1,0,0,1,0,0);X.fillStyle='#020202';X.fillRect(0,0,cv.width,cv.height);return}const dt=last?Math.min(.1,(t-last)/1000):0;last=t;T+=dt;X.setTransform(D,0,0,D,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.fillStyle='#030505';X.fillRect(0,0,W,H);me.draw(dt);requestAnimationFrame(u=>{if(id===mine)frame(u)})}
if(play)window.GefHunt={start(){wake();start();cv.focus({preventScroll:true})},stop(){me=null;mine++;root.classList.remove('hunt','snuffed','fainted')}};else start();
setTimeout(()=>pelt(1),500);
})();
