/* The Haunted Isles: the land in second sight, drawn in lights as it is in the crossing. Test site only until James says so. Put ?land=0 on the address for the old ground, or 1 or 2 for the other trials (landscape.html).
   James, 1 January 2027, 08:38: "I love the way the landscape is 3d and has hills and the way the lights describe it... redo the landscape in the uk in a similar fashion." At 11:47: "try it on the test site now."
   The true heights are js/veil-ground.js's. This only says where the dots go and how bright each one is.
   1, the low light: the dots where they've always been, lit by the slope. 2, the even grid: the dots laid evenly over the land, so that they gather along a ridge. 3, which is the one that's used: the same, with air (colour in the half shadows, drift and mist). */
window.VeilLights = function (gl, CAM, make, G) {
  "use strict";
  const TAU = Math.PI * 2, F = 12;
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let SEA = null, look = 0, dirty = false, n = 0, A = null, cut = [], drawn = 0, gain = [1, 1, 1], flat = 0, low = 0, tall = 100, bump = 0.05, had = -1, LOW = [];
  /* Where every dot goes is a big sum: two hundred thousand of them, each asking the ground a dozen things. Done here it stopped a slow phone for a second each time that more ground came, so it's done beside the page, by a worker, and the page carries on. Nothing in it may use anything from outside itself: what it needs is in G, and what it makes is handed back. A phone with no workers does it here.
     James, 1 January 2027, 13:35: "check that we retained all of the optimization techniques" */
  function core() {
  const TAU = Math.PI * 2, F = 12, S0 = 1.5, N = 96, LEV = 9; let n = 0, A = null, B = null, cut = [], zero = null, gain = [1, 1, 1], flat = 0, low = 0, tall = 100, bump = 0.05, LOW = [], G = null;
  /* the same number for the same bit of ground every time, so that walking on never shuffles the dots */
  const hash = (i, j, k) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  /* how the ground slopes there, measured over a wider piece of it the further off it is. Near the edge of one set of heights it's mixed with the next, so that no line shows where they meet */
  const one = (l, x, y, d, o) => { const m = 40075016 * Math.cos(G.me().lat * Math.PI / 180) / 2 ** l.z / 256, w = Math.max(1, Math.min(8, Math.round(d / 160 / m))), i = Math.max(w, Math.min(l.S - 1 - w, Math.round(x))), j = Math.max(w, Math.min(l.S - 1 - w, Math.round(y))), q = j * l.S + i, a = l.a; o[0] = (a[q + w] - a[q - w]) / (2 * w * m); o[1] = (a[q - w * l.S] - a[q + w * l.S]) / (2 * w * m); };
  /* the same sum as pick() in js/veil-ground.js, to within a hand's breadth, without working out the curve of the map afresh for every dot */
  let Q_ = []; const ready = () => { const me = G.me(), R = Math.PI / 180, Y = (la) => (1 - Math.asinh(Math.tan(la * R)) / Math.PI) / 2, h = 0.2, y0 = me ? Y(me.lat) : 0, a = me ? Y(me.lat + h) : 0, b = me ? Y(me.lat - h) : 0; Q_ = me ? G.levels().map((l) => { const w = 2 ** l.z * 256; return { l, x: (me.lon + 180) / 360 * w - l.x0 - 0.5, kx: w / 360 / 111195, y: y0 * w - l.y0 - 0.5, k1: (a - b) / (2 * h) * w / 111195, k2: (a + b - 2 * y0) / (2 * h * h) * w / 111195 / 111195 }; }) : []; };
  const pick = (e, no, not) => { if (!Q_.length) return null; const c = Math.cos((G.me().lat + no / 222390) * Math.PI / 180); for (const q of Q_) { const l = q.l; if (not && l.z >= not.z) continue; const x = q.x + e * q.kx / c, y = q.y + no * q.k1 + no * no * q.k2; if (x >= 9 && y >= 9 && x < l.S - 10 && y < l.S - 10) return [l, x, y]; } return null; };
  const o1 = [0, 0], o2 = [0, 0];
  function slope(e, no, d, p) { const [l, x, y] = p; one(l, x, y, d, o1); const edge = Math.min(x, y, l.S - x, l.S - y) / (l.S * 0.16); if (edge < 1) { const r = pick(e, no, l); if (r) { one(r[0], r[1], r[2], d, o2); const k = Math.max(0, edge); o1[0] += (o2[0] - o1[0]) * (1 - k); o1[1] += (o2[1] - o1[1]) * (1 - k); } } return o1; }
  function dot(k, e, no, rnd, fade) {
    const d = Math.hypot(e, no), p = pick(e, no), b = G.base(); let h = 0, rel = 0, sea = 0, s = null;
    if (p) { h = G.mix(p[0].a, p[1], p[2], p[0].S); if (p[0].rel) rel = G.mix(p[0].rel, p[1], p[2], p[0].S); s = slope(e, no, d, p); if (h < -3.5 || (Math.abs(h) < 0.02 && !s[0] && !s[1])) { sea = 1; h = 0; } }
    const top = h; h = p ? h - b - G.fall(d) : -G.fall(d); const r = G.ring(e, no, d); if (!sea && r[0] > h) h = r[0];
    /* does it stand up from the ground round it, or lie below it? That's what tells a spur from a gully on the same slope. Over a wider piece the further off it is, and at two sizes, so that there's texture on a hill as well as the shape of one */
    let lie = 0; if (p && !sea) { const l = p[0], m = 40075016 * Math.cos(G.me().lat * Math.PI / 180) / 2 ** l.z / 256; for (const [f, w] of [[0.016, 0.55], [0.06, 0.45]]) { const q = Math.max(1.2, Math.min(40, d * f / m)), x0 = Math.max(0, p[1] - q), x1 = Math.min(l.S - 2, p[1] + q), y0 = Math.max(0, p[2] - q), y1 = Math.min(l.S - 2, p[2] + q); lie += w * (top - (G.mix(l.a, x0, p[2], l.S) + G.mix(l.a, x1, p[2], l.S) + G.mix(l.a, p[1], y0, l.S) + G.mix(l.a, p[1], y1, l.S)) / 4) / (q * m); } }
    k *= F; A[k + 11] = lie; A[k] = e; A[k + 1] = no; A[k + 2] = h; A[k + 3] = r[1]; A[k + 4] = rel; A[k + 5] = rnd; A[k + 6] = s && !sea ? s[0] : 0; A[k + 7] = s && !sea ? s[1] : 0; A[k + 8] = sea; A[k + 9] = fade; A[k + 10] = top;
  }
  function lay(look) {
    const me = G.me(); n = 0; ready();
    if (look === 1) { const P = G.P, c = P.length / 5; if (!A || A.length !== c * F) A = new Float32Array(c * F); for (let i = 0; i < c; i++) { const q = i * 2 < c ? i * 2 : (i - Math.ceil(c / 2)) * 2 + 1; dot(i, P[q * 5], P[q * 5 + 1], P[q * 5 + 4], 0); } n = c; }
    else {
      const most = Math.ceil(LEV * (2 * N + 1) ** 2 * 0.68); if (!A || A.length !== most * F) A = new Float32Array(most * F);
      /* squares inside squares, each twice as coarse as the one within it. Every dot of a coarse one is a dot of the finer one too, and the rest fade out before their edge, so there's never a line between two */
      let ox = 0, oy = 0; if (me) { zero = zero && Math.hypot(me.lat - zero.lat, me.lon - zero.lon) < 0.5 ? zero : me; ox = (me.lon - zero.lon) * 111195 * Math.cos(zero.lat * Math.PI / 180); oy = (me.lat - zero.lat) * 111195; }
      for (let odd = 0; odd < 2; odd++) { for (let k = 0; k < LEV; k++) { const s = S0 * 2 ** k, R = N * s, last = k === LEV - 1, i0 = Math.round(ox / s), j0 = Math.round(oy / s); for (let i = i0 - N; i <= i0 + N; i++) for (let j = j0 - N; j <= j0 + N; j++) { if (!last && !(i & 1) && !(j & 1)) continue; if (((i + j) & 1) !== odd) continue; const e = (i + (hash(i, j, k) - 0.5) * 0.9) * s - ox, no = (j + (hash(i, j, k + 40) - 0.5) * 0.9) * s - oy; if (e * e + no * no > R * R || n >= most) continue; dot(n++, e, no, hash(i, j, k + 80), last ? -R : R); } } }
    }
    /* put in order by which way they lie, so that only what's in front is drawn: first what's at their feet, then sixteen slices, each in two parts, because close to there has to be more on each piece of ground */
    { const W = (i) => { const k = i * F, e = A[k], no = A[k + 1], q = e * e + no * no; return q < 2500 ? 0 : 1 + Math.floor(((Math.atan2(e, no) / TAU + 1) % 1) * 15.9999) + (q < 120000 ? 0 : 16); }, m = 34, c = new Uint32Array(m), w = new Uint8Array(n); for (let i = 0; i < n; i++) c[(w[i] = W(i)) + 1]++; for (let i = 1; i < m; i++) c[i] += c[i - 1]; cut = Array.from({ length: m - 1 }, (_, i) => [c[i], c[i + 1]]); if (!B || B.length !== A.length) B = new Float32Array(A.length); const at = c.slice(); for (let i = 0; i < n; i++) { const k = i * F, q = at[w[i]]++ * F; for (let j = 0; j < F; j++) B[q + j] = A[k + j]; } [A, B] = [B, A]; }
    /* where the mist would lie: the lowest ground round here, in patches that keep well apart */
    LOW = []; if (me) { const C = []; for (let i = 0; i < 260; i++) { const r = 110 * Math.pow(16, hash(i, 3, 91)), q = i * 2.39996, e = r * Math.sin(q), no = r * Math.cos(q), at = (x, y) => { const k = pick(x, y); return k ? G.mix(k[0].a, k[1], k[2], k[0].S) : 0; }, h = at(e, no), v = r * 0.3; C.push({ e, no, r, low: ((at(e + v, no) + at(e - v, no) + at(e, no + v) + at(e, no - v)) / 4 - h) / r, s: hash(i, 7, 92) }); } C.sort((a, b) => b.low - a.low); for (const p of C) { if (LOW.length > 21) break; if (LOW.every((q) => Math.hypot(p.e - q.e, p.no - q.no) > 0.5 * Math.max(p.r, q.r))) LOW.push(p); } }
    /* as the eye gets used to the dark: on flat land a slight rise counts for more, and among mountains for less. Worked out close to, further off and far away */
    const Z = [[], [], []]; for (let i = 0; i < n; i += 7) { const k = i * F; if (A[k + 8]) continue; const d = Math.hypot(A[k], A[k + 1]); if (d < 15 || d > 24000) continue; Z[d < 400 ? 0 : d < 4000 ? 1 : 2].push(Math.hypot(A[k + 6], A[k + 7])); }
    { const T = []; for (let i = 0; i < n; i += 11) { const k = i * F, d = Math.hypot(A[k], A[k + 1]); if (d > 100 && d < 14000 && !A[k + 8]) T.push(A[k + 10]); } T.sort((a, b) => a - b); if (T.length > 50) { low = T[T.length * 0.3 | 0]; tall = Math.max(40, T[T.length * 0.985 | 0] - low); } }   /* how high the land goes round here, so that the Tor is as white at the top as a mountain is */
    const mid = Z.map((z) => (z.length > 40 ? z.sort((a, b) => a - b)[z.length * 0.8 | 0] : 0.12)); { const q = []; for (let i = 0; i < n; i += 9) { const k = i * F; if (!A[k + 8] && A[k] ** 2 + A[k + 1] ** 2 > 900) q.push(Math.abs(A[k + 11])); } q.sort((a, b) => a - b); bump = Math.max(0.006, q[q.length * 0.85 | 0] || 0.05); } gain = mid.map((m) => Math.max(1, Math.min(4.5, Math.pow(0.17 / Math.max(m, 0.002), 0.7)))); flat = Math.max(0, Math.min(1, 1 - (Math.max(mid[0], mid[1]) - 0.025) / 0.05)); return { A, n, cut, LOW, low, tall, bump, gain, flat };
  }
  /* the ground as it was handed over, with the same sums as js/veil-ground.js */
  return (d) => { const { AZ, RG, R0, STEP, H, WAS } = d, mix = (a, x, y, S) => { const i = x | 0, j = y | 0, u = x - i, v = y - j, q = j * S + i; return (a[q] * (1 - u) + a[q + 1] * u) * (1 - v) + (a[q + S] * (1 - u) + a[q + S + 1] * u) * v; }, f = (M, a, b, m, o, u, v) => (M[a * m + o] * (1 - v) + M[(a + 1) * m + o] * v) * (1 - u) + (M[b * m + o] * (1 - v) + M[(b + 1) * m + o] * v) * u, out = [0, 0];
    G = { P: d.P, me: () => d.me, base: () => d.base, levels: () => d.lv, mix, fall: (r) => r * r * 0.87 / 12742000, ring: (e, no, r) => { const x = ((Math.atan2(e, no) / TAU + 1) % 1) * AZ, y = Math.max(0, Math.min(RG - 2, Math.log(Math.max(r, R0) / R0) / STEP)), i = x | 0, j = y | 0, a = i % AZ * RG + j, b = (i + 1) % AZ * RG + j; out[0] = f(H, a, b, 1, 0, x - i, y - j); out[1] = f(WAS, a, b, 2, 0, x - i, y - j); return out; } };
    return lay(d.look); };
  }
  let W = null, here_ = null, asked = 0, busy = false, want = null, had_lv = []; try { W = new Worker(URL.createObjectURL(new Blob(["const go=(" + core + ")(),LV={};onmessage=(m)=>{const d=m.data;for(const l of d.fresh)LV[l.key]=l;for(const k in LV)if(!d.keys.includes(k))delete LV[k];d.lv=d.keys.map((k)=>LV[k]);const r=go(d),A=r.A.slice(0,r.n*12);r.A=A;r.id=d.id;r.me=d.me;r.base=d.base;postMessage(r,[A.buffer])}"], { type: "text/javascript" }))); W.onmessage = (m) => { busy = false; take(m.data, m.data.id !== asked); /* one that's been overtaken is still the real ground, and where it was laid out is kept with it, so it's shown until the newest comes. They used to be thrown away, and somebody travelling fast saw nothing new for seconds */ const w = want; want = null; if (w) lay(w); }; W.onerror = () => { W = null; busy = false; lay(want || undefined); }; } catch (e) { W = null; }
  let stood = null;   /* where they were, and how high, when the dots that are showing were laid out */
  function take(r, old) { A = r.A; n = r.n; cut = r.cut; LOW = r.LOW; low = r.low; tall = r.tall; bump = r.bump; gain = r.gain; flat = r.flat; stood = { me: r.me, base: r.base }; dirty = true; if (old) return; waits = false; G.ready(); }
  let waits = false, ok_ = null; function lay(k) {
    ok_ = k || ok_; if (!look) { waits = false; return G.ready(); } waits = true; const d = G.all(); d.look = look; asked++;
    if (!W) { here_ = here_ || core(); const r = here_({ ...d, lv: d.lv }); take({ ...r, me: d.me, base: d.base }); return; }
    if (busy) { want = ok_ || (() => {}); return; }   /* one at a time: when it comes back, the newest ground is asked for */
    busy = true; const key = (l) => l.z + "/" + l.x0 + "/" + l.y0 + "/" + (l.wet || 0), keys = d.lv.map(key); d.fresh = d.lv.filter((l) => !had_lv.includes(key(l))).map((l) => ({ key: key(l), z: l.z, a: l.a, rel: l.rel, S: l.S, x0: l.x0, y0: l.y0 })); had_lv = keys; d.keys = keys; d.id = asked; delete d.lv; if (look !== 1) delete d.P; W.postMessage(d);
  }
  /* every so often a wave goes out over the land from their feet, with two or three smaller ones behind it, and lifts the hills themselves a little as it passes (James, 1 January 2027, 09:56: "little waves and ripples come out and shift the land slightly every now and then") */
  const RISE = "uniform float Q,T,N;float rip(float d){float q=log(max(d,2.5)/2.5)-mod(T*1.1,15.);return N*exp(-q*q*(q>0.?16.:1.1))*(.62+.38*cos(q*8.5));}float up(vec2 p){float k=clamp(Q*1.6-log(max(length(p),2.5)/2.5)/9.74*.6,0.,1.);return k*k*(3.-2.*k);}";
  /* the solid land, nearly black, so that each ridge cuts across the one behind */
  /* the water's own surface, which the solid land is painted with where the sea is. The swell is four trains of waves, long and short, and each is left out once it's too far off to be seen apart, or it would crawl. The surf is where the lines of the loose points below are */
  const SWELL = `vec3 sea(vec2 p,float sd,float d){vec2 P=p+C;float hi=max(1.5,E-SL),fp=d*d/(hi*560.)+d/560.,e=1.-exp(-d*.0005),s=0.,a;
    /* no train of waves is a row of straight lines, or two of them together make a net. Each is noise drawn out along its crests, bent by a slower noise, and broken into lengths */
    vec2 wob=vec2(no(P/210.+T*.012),no(P/170.-T*.01))-.5;
    for(int i=0;i<5;i++){if(LT>1.5&&i>2)break; float w=i==0?210.:i==1?88.:i==2?38.:i==3?16.:6.5,t=i==0?.12:i==1?.38:i==2?.02:i==3?.55:.25;a=1.-smoothstep(.12,.5,fp/w);if(a<=0.)continue;vec2 n=vec2(sin(t),cos(t)),q=P+wob*w*2.6;float x=dot(q,n)/w,y=dot(q,vec2(n.y,-n.x))/w,f=float(i)*17.;float v=no(vec2(y*.3+f,x*1.15+T*sqrt(1.56/w)*.8+f))*.68+no(vec2(y*.85-f,x*2.3+T*sqrt(1.56/w)*1.1))*.32,c=1.-abs(2.*v-1.);
      s+=a*pow(smoothstep(.45,1.,c),2.2)*(i==0?.2:i==1?.32:i==2?.42:i==3?.45:.4)*smoothstep(.22,.7,no(P/(w*2.7)+f-T*.03));}
    vec3 k=mix(vec3(.008,.030,.050),vec3(.055,.115,.170),e)+vec3(.085,.185,.225)*s*(1.-.45*e);
    if(sd<215.&&fp<60.){float lag=no(P/170.)*1.5,ph=T*.085+lag,j=floor(sd/52.+ph+.5),to=(j-ph)*52.,x=sd-to,wd=2.2+fp*.55,near=1.-smoothstep(70.,205.,sd),b=smoothstep(.26,.62,no(vec2(P.x/38.+j*9.,P.y/38.-T*.05))),lace=.55+.45*no(P/2.6+T*.3)*(1.-smoothstep(.5,2.5,fp))+.2*smoothstep(.5,2.5,fp),sz=.5+.5*h1(j*3.7);
      float foam=(exp(-x*x/(wd*wd))+.45*smoothstep(0.,2.,x)*exp(-max(0.,x)/(9.+wd)))*near*b*sz*(.35+.65*smoothstep(120.,25.,to))*smoothstep(-10.,4.,to);
      float run=sin(T*.5+lag*5.)*.5+.5,at=-3.+9.*(1.-run),y=sd-at;foam=max(foam,(.3+.35*run)*exp(-y*y/(5.+wd*wd))+.16*smoothstep(0.,3.,y)*exp(-max(0.,y)/14.));
      k+=vec3(.50,.68,.66)*foam*lace;}
    return k;}`;
  /* chalk: a pale, cold white, as it is by moonlight, with long upright stains, level seams of flint, a darker foot where the sea has been, and a ragged edge of turf along the top. Where, and how high, is in the sea's picture (white() in js/veil-sea.js) */
  const CHALK = `vec3 chalk(vec3 k,vec3 p,float d,vec4 t,vec2 w_){if(t.b<.02)return k;float z=p.z+d*d*6.83e-8-SL,top=t.a*204.;vec2 P=p.xy+C;
    float fp=d/560.,al=P.x*.8+P.y*.6,big=no(vec2(al/46.,z/130.)),mid=no(vec2(al/12.,z/44.+7.)),fine=no(vec2(al/2.8,z/10.)),q1=1.-smoothstep(5.,18.,fp),q2=1.-smoothstep(1.2,4.5,fp);
    float turf=top-2.-(4.+7.*mid)*q1,w=smoothstep(.12,.55,t.b)*smoothstep(1.5,6.,z)*(1.-smoothstep(-2.-fp,2.+fp,z-turf));if(w<.01)return k;
    float zz=z/7.5+no(vec2(al/70.,3.))*2.2,sm=abs(fract(zz)-.5),seam=(1.-smoothstep(.03,.10+fp*.12,sm))*smoothstep(.38,.66,no(vec2(al/19.,floor(zz)*5.3))),v=.90+.22*(big-.5)+.28*(mid-.5)*q1+.24*(fine-.5)*q2;v*=1.-.24*seam*q2;v*=mix(.66,1.,smoothstep(0.,18.,z));
    vec2 g=vec2(texture(W,w_+vec2(.0018,0.)).r-texture(W,w_-vec2(.0018,0.)).r,texture(W,w_-vec2(0.,.0018)).r-texture(W,w_+vec2(0.,.0018)).r);float gn=length(g);if(gn>.02)v*=.78+.22*max(0.,dot(g/gn,-p.xy/max(d,1.)));
    w*=1.-.35*smoothstep(.68,.86,mid*.65+no(vec2(al/17.,z/15.))*.35)*q1;
    return mix(k,vec3(.80,.87,.90)*clamp(v,.10,1.06)*mix(1.,.62,1.-exp(-d*.00022)),w);}`;
  const hills = make(CAM + RISE + "layout(location=0) in vec3 a;layout(location=2) in float l_;layout(location=3) in vec2 w;out float d,l;out vec3 q_;void main(){l=mix(w.y,l_,up(a.xy));vec3 p=vec3(a.xy-O,mix(w.x,a.z,up(a.xy)));d=length(p.xy);q_=p;p.z+=d*.009*rip(d);gl_Position=cam(p);}", "in float d,l;in vec3 q_;uniform float M,SL,T,E,LT;uniform vec2 C;uniform sampler2D W;uniform vec3 B;out vec4 o;float h1(float x){return fract(sin(x*12.9898)*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float q=dot(i,vec2(1.,57.));return mix(mix(h1(q),h1(q+1.),f.x),mix(h1(q+57.),h1(q+58.),f.x),f.y);}"+SWELL+CHALK+"void main(){float f=1.-exp(-d*.000034);o=vec4(mix(mix(vec3(.006,.010,.016),vec3(.021,.040,.047)*mix(.5,1.,smoothstep(-.8,.7,l)),M),vec3(.062,.075,.135),f)+M*vec3(.016,.060,.070)*mix(.25,1.,smoothstep(-.8,.9,l))*smoothstep(150.,1100.,d)*(1.-.6*f),1.);if(B.z>0.){vec2 w_=clamp(vec2(q_.x-B.x,B.y-q_.y)*B.z+.5,0.,1.);vec4 t_=texture(W,w_);o.rgb=chalk(o.rgb,q_,d,t_,w_);float s=smoothstep(-3.,9.,(texture(W,w_).r-.5)*480.)*(1.-smoothstep(1.5,5.,q_.z+d*d*6.83e-8-SL));vec3 sw=sea(q_.xy,(t_.r-.5)*480.,d);/* and a little of the white in the water */if(t_.g>.01&&t_.r>.5)sw+=vec3(.13,.165,.18)*t_.g*t_.g*(.2+.8*smoothstep(.35,.75,no((q_.xy+C)/vec2(26.,9.)+T*.07)))*smoothstep(0.,150.,d);o.rgb=mix(o.rgb,sw,s);}}");
  /* the sea itself: the water of the crossing, which James loves, laid where the sea really is. Loose points that glint, each at its own pace, on a slow swell. Near the land they gather into lines of surf that come in, break and run up the sand. They stay where they are on the earth, in squares round the eye that are used over and over, so there are only ever so many of them. ADDING.md, "Land and sea in Second sight" */
  const water = make(CAM + `uniform vec2 C;uniform float T,L,SL;uniform sampler2D W;uniform vec3 B;out vec4 c;
    float h1(float x){return fract(sin(x*12.9898)*43758.5453);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float q=dot(i,vec2(1.,57.));return mix(mix(h1(q),h1(q+1.),f.x),mix(h1(q+57.),h1(q+58.),f.x),f.y);}
    float sd(vec2 p){vec2 w=vec2(p.x-B.x,B.y-p.y)*B.z+.5;return abs(w.x-.5)<.5&&abs(w.y-.5)<.5?(texture(W,w).r-.5)*480.:-240.;}
    void main(){int j=gl_VertexID;float s=float(j),w=j%8<3?250.:j%8<5?1000.:j%8<7?3000.:9000.;vec2 q=vec2(h1(s),h1(s+1.3))*w,p=mod(q-C,w)-w*.5;float m=sd(p);gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;c=vec4(0.);if(m<-14.)return;
    vec2 P=p+C;float r=h1(s+2.1),foam=0.,up=0.;
    /* the surf. Every point within a couple of hundred yards of the land is drawn on to the nearest wave, and the waves come in */
    if(m<215.){vec2 g=vec2(sd(p+vec2(14.,0.))-sd(p-vec2(14.,0.)),sd(p+vec2(0.,14.))-sd(p-vec2(0.,14.)));float gn=length(g);if(gn>4.){g/=gn;float al=dot(P,vec2(-g.y,g.x)),lag=no(P/170.)*1.5,ph=T*.085+lag,k=floor(m/52.+ph+.5),to=(k-ph)*52.,sz=.5+.5*h1(k*3.7),b=no(vec2(P.x/38.+k*9.,P.y/38.-T*.05)),near=1.-smoothstep(70.,205.,m);
      if(to>-10.){float pull=.93*near;p+=g*((to-m)*pull+(r*r*9.-1.5)*near*(.5+m/120.));foam=near*sz*smoothstep(.28,.62,b)*(.35+.65*smoothstep(120.,25.,to))*smoothstep(-10.,4.,to);up=foam*1.1*smoothstep(4.,40.,to);}
      /* and the last of each, running up the sand and back */
      float run=sin(T*.5+lag*5.)*.5+.5;if(m<16.&&r>.35){p+=g*(4.-15.*run-m)*.9;foam=max(foam,(.35+.4*run)*smoothstep(.2,.6,b));}}}
    else if(m<0.)return;
    float d=length(p),sw=sin(dot(P,vec2(.021,.034))+T*.55)+.7*sin(dot(P,vec2(-.013,.047))+T*.42+2.)+.5*sin(dot(P,vec2(.061,.019))-T*.7),tw=pow(.5+.5*sin(T*(.9+2.*h1(s+4.))+s),3.);
    /* paler and closer together towards the skyline, as water is when it's looked along */
    float flat_=1.-smoothstep(.03,.5,(E-SL)/max(d,1.)),g=(tw*1.15+.1)*(.5+.6*clamp(sw*.6+.3,0.,1.6))*(.8+.4*flat_);g=mix(g,.55+.6*tw,foam);
    g*=(1.-smoothstep(w*.34,w*.5,d))*smoothstep(1.5,9.,length(vec2(d,E-SL)))*(1.-smoothstep(3600.,4500.,d));
    vec3 z=mix(vec3(.36,.66,.82),vec3(.82,.95,1.),h1(s+6.));z=mix(z,vec3(.90,1.,.98),foam);c=vec4(z,clamp(g,0.,1.));
    gl_Position=cam(vec3(p,SL-d*d*6.83e-8+.25+.18*sw+up));float nw=gl_Position.w*.975;if(nw>3.)gl_Position.z=(nw*1.00004-3.)/nw*gl_Position.w;gl_PointSize=L*clamp(1.5+70./(length(vec2(d,E-SL))+10.)+foam*1.1,1.3,4.2);}`,
    "in vec4 c;out vec4 o;void main(){float a=c.a*(1.-smoothstep(.05,1.,length(gl_PointCoord-.5)*2.));o=vec4(c.rgb*a,a*.2);}"), none = gl.createVertexArray();
  let tired = 1; /* a phone that's finding it hard leaves out the smallest ripples */ const wet = (u) => { if (u.LT) gl.uniform1f(u.LT, tired); if (!SEA) { gl.uniform3f(u.B, 0, 0, 0); return; } const q = SEA.at(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, SEA.t); gl.uniform1i(u.W, 1); gl.uniform3f(u.B, q[0], q[1], 1 / q[2]); gl.activeTexture(gl.TEXTURE0); if (u.SL) gl.uniform1f(u.SL, G.level()); if (u.C) gl.uniform2fv(u.C, G.place()); };
  const dots = make(CAM + RISE + `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c_;uniform float S,D,L,G,M,Y;uniform vec3 X;uniform vec3 Z;uniform sampler2D W;uniform vec3 B;out vec4 c;
    float h1(float x){return fract(sin(x*12.9898)*43758.5453);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float q=dot(i,vec2(1.,57.));return mix(mix(h1(q),h1(q+1.),f.x),mix(h1(q+57.),h1(q+58.),f.x),f.y);}
    void main(){float id=float(gl_InstanceID),rn=fract(b.y+id*.618),s=rn*6.283,cell=min(abs(c_.y)/96.,length(a.xy)*.035);vec2 j=id<.5?vec2(0.):(vec2(h1(rn*71.+id),h1(rn*37.+id*2.))-.5)*(1.5+step(1.,length(O))*.5)*cell;
    /* several dots to each piece of ground, each moved a little way off over the slope of it */
    float r_=up(a.xy);vec3 p=vec3(a.xy+j-O,mix(a.w,a.z,r_)+dot(j,b.zw)*r_);float d=length(p.xy),l=log(max(d,2.5)/2.5);
    /* where the sea is, from a small picture of it (js/veil-sea.js): dark water, and the shore a thin pale line */
    vec2 w_=vec2(p.x-B.x,B.y-p.y)*B.z+.5;float ms=B.z>0.&&abs(w_.x-.5)<.5&&abs(w_.y-.5)<.5?(texture(W,w_).r-.5)*480.:-240.,sea=max(c_.x,smoothstep(0.,14.,ms)),sh=(1.-smoothstep(3.,16.,abs(ms+6.)))*smoothstep(12.,90.,length(vec3(p.xy,p.z-E)));
    float lk=log(max(d,1.))/2.3026,ex=mix(mix(X.x,X.y,smoothstep(2.2,2.9,lk)),X.z,smoothstep(3.3,3.9,lk));vec3 n=normalize(vec3(-b.zw*ex,1.));
    /* the light comes from over their own shoulder, a little to one side, so that the face of every hill they look at is lit, as Fuji's is from Chigasaki */
    vec2 to=-p.xy/max(d,1.);to=vec2(to.x*.74-to.y*.67,to.x*.67+to.y*.74);float lit=max(0.,dot(n,normalize(vec3(to*.8,.34)))),sl=1.-n.z,
    /* white towards the tops, and along the edge where a hill turns away */
    crest=smoothstep(.25,1.,(c_.z-Z.x)/Z.y)*smoothstep(.004,.05,sl),away=abs(dot(normalize(vec3(-b.zw,1.)),normalize(vec3(p.xy,p.z-E)))),rim=pow(1.-away,5.)*smoothstep(.01,.08,sl)*smoothstep(150.,600.,d),edge=c_.y>0.?1.-smoothstep(.5,.97,length(a.xy)/c_.y):1.,lie=clamp(c_.w/Z.z,-1.6,1.9),tone=exp(lie*1.15),tw=.66+.34*sin(T*(.4+h1(rn*97.))+s*3.);
    float g=(.022+(.13+.95*lit*lit*lit*smoothstep(0.,.03,sl)+1.5*sl+crest*.6)*tone+max(0.,lie)*.28+rim*.2)*tw*mix(1.,.62,smoothstep(1200.,9000.,d));
    vec3 col=mix(vec3(.24,.52,.76),vec3(.76,.90,.84),clamp(sl*2.2+lit*lit*.15+lie*.3,0.,1.));
    col=mix(col,vec3(.90,.94,1.),clamp(crest*.75+rim*.5+max(0.,lie-.6)*.35,0.,1.));
    float bk=clamp(abs(b.x)*1.3-.14,0.,1.3)*r_;g+=bk*.42*(1.-smoothstep(700.,2200.,d));
    /* a dusky blue-green where the land is in half shadow, and never in the deepest (James, 1 January 2027, 10:38: "a little bit of texture, colour built in the darker spaces, not the deepest shadows... don't overwork it"). He found gold banks and violet ditches crude */
    float half_=M*smoothstep(-1.7,-.7,lie)*(1.-smoothstep(.1,.9,lie))*(1.-sea);col=mix(col,vec3(.17,.62,.66),half_*.6);g+=half_*(.075+.24*smoothstep(.01,.12,sl))*tw*smoothstep(40.,300.,d);
    /* flat country has nothing for the light to catch, so a low mist lies on it, and moves */
    float m_=no(p.xy/90.+vec2(T*.045,-T*.02))*.6+no(p.xy/31.+vec2(-T*.06,T*.05))*.4;m_=smoothstep(.5,.78,m_)*Y*(1.-smoothstep(.02,.07,length(b.zw)))*(1.-sea)*smoothstep(20.,90.,d)*(1.-smoothstep(2500.,7000.,d));p.z+=m_*(.4+3.2*rn*rn);g+=m_*.5*(1.-.6*rn);col=mix(col,vec3(.62,.80,.86),m_*.6);
    float gs=pow(.5+.5*sin(T*(.35+.5*h1(rn*31.))+s*5.),9.);g=mix(g,.002*gs,sea);col=mix(col,vec3(.55,.78,.88),sea);col=mix(col,vec3(.80,.96,.92),sh*.85);
    p.z+=.1+d*.0016;float ring=rip(d),v=l-S*3.4,sc=exp(-v*v*(v>0.?40.:.9))*step(0.,S);p.z+=d*(.009*ring+.012*(ring*.5+sc)*rn);p.xy+=d*.003*vec2(sin(T*.5+s*7.),cos(T*.43+s*5.));g=g*(1.+ring*1.1)+ring*.05+sc*.9;
    /* land seen edge on crowds its dots together, so each is turned down, or every ridge would burn into a solid line and fight the ley lines (James, 1 January 2027, 10:12) */
    g*=mix(.42,1.,smoothstep(.015,.22,away));
    float hi=max(0.,E-p.z);g*=edge*mix(mix(mix(.34,1.,Y),1.15,smoothstep(8.,70.,hi)),1.,smoothstep(80.,600.,d))*smoothstep(4.,22.,length(vec2(d,hi)))*(1.-smoothstep(D*.8,D*1.3+300.,d));
    /* the slow drift of light that the ground has always had, each dot breathing at its own pace, so that flat land stirs as well. Only some of the dots, and never as bright as a hill */
    g+=sh*(.16+.5*tw)*edge*smoothstep(4.,22.,d)*(1.-smoothstep(D*.8,D*1.3+300.,d));
    float few=step(.66,fract(rn*7.3)),br=.5+.5*sin(T*(.5+rn*1.6)+s*9.);br*=br;float drift=.5+.5*sin(a.x*.013*18./(18.+d*.05)+T*.21)*sin(a.y*.011*18./(18.+d*.05)-T*.17),st=M*few*(.05+.30*br*drift*drift)*edge*smoothstep(14.,60.,d)*(1.-smoothstep(900.,3500.,d))*(1.-sea);col=mix(col,mix(vec3(.16,.42,.56),vec3(.36,.72,.72),br*drift),st/(st+g+.02));g+=st;
    c=vec4(col+sc*.3,.74*(1.-exp(-g*G*1.05)));gl_Position=cam(p);
    /* the solid land is made of bigger pieces than the dots are, so a dot just under one of them still shows */
    float nw=gl_Position.w*mix(.985,.93,smoothstep(40.,500.,d));if(nw>3.)gl_Position.z=(nw*1.00004-3.)/nw*gl_Position.w;gl_PointSize=edge<.01?0.:L*clamp(1.6+46./(d+16.)+ring*.5+sc*1.6+sl*1.1+sh*.9,1.6,4.2);}`,
    "in vec4 c;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=c.a*(1.-smoothstep(.05,1.,r));o=vec4(c.rgb*a,a*.25);}");
  /* the crossing's sky: black overhead, and a cold light along the land for the hills to stand against */
  const sky = document.createElement("style"); sky.textContent = ".hills #land{background:linear-gradient(#04070c 0,#090d18 20%,#12172b 36%,#1d2443 50%,#171d36 54%,#05070d 60%)}"; sky.media = "not all"; document.head.append(sky);
  const va = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); [[0, 4, 0], [1, 4, 4], [2, 4, 8]].forEach(([i, c, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, F * 4, o * 4); }); gl.bindVertexArray(null);
  const SEE = new Uint8Array(33), CLOSE = new Float32Array(33);   /* which slices of the land can be seen, when they've gone on from where it was laid out */
  return {
    wet, sea(img, at) { if (SEA) gl.deleteTexture(SEA.t); SEA = null; if (!img) return; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, img.w, img.w, 0, gl.RGBA, gl.UNSIGNED_BYTE, img.d); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); SEA = { t, at, near: img.near }; },
    hills, waits: () => waits, tint: () => (look === 3 ? 1 : 0), lay, on: () => look > 0, count: () => n, info: () => ({ look, n, drawn, gain, flat }),
    /* mist lying in the low ground, moving a little. The same mist as along the skyline */
    air(c, FOG, to, px, f, W, H, t, ez, land) {
      if (look !== 3) return; for (const m of LOW) { const go = m.r * 0.16, e = m.e + go * Math.sin(t * 0.05 + m.s * 40), no = m.no + go * Math.cos(t * 0.041 + m.s * 23), z = land.at(e, no) + 1, p = to(e, no, z + m.r * 0.008 - ez); if (p[2] < 40) continue; const [x, y] = px(p), w = f * m.r * 0.85 / p[2], h = w * 0.17; if (x < -w || x > W + w || y < -h || y > H + h || land.hidden(e, no, z + m.r * 0.02)) continue; c.globalAlpha = (0.15 + 0.08 * Math.sin(t * 0.19 + m.s * 50)) * (0.75 + 0.5 * Math.min(1, m.r / 900)) * Math.min(1, (p[2] - 40) / 80); c.drawImage(FOG, x - w / 2, y - h / 2, w, h); } c.globalAlpha = 1;
    },
    set(k) { look = k; lay(); sky.media = k ? "all" : "not all"; },
    draw(put, t, scan, far, L, solid, soft, lite, V, f, wide, moved, wave) {
      tired = lite; if (!n) return; gl.bindVertexArray(va); if (dirty) { gl.bindBuffer(gl.ARRAY_BUFFER, vb); if (had < A.length) { gl.bufferData(gl.ARRAY_BUFFER, A.byteLength, gl.DYNAMIC_DRAW); had = A.length; } gl.bufferSubData(gl.ARRAY_BUFFER, 0, A, 0, n * F); A = null; /* the graphics chip has it now */ dirty = false; }
      put(dots); const u = dots.u; if (waits) { /* the ground has moved on and the new dots haven't come, so the old ones stay where they were on the land */ const [ox, oy, z_] = G.since(stood); gl.uniform2f(u.O, ox, oy); gl.uniform1f(u.E, z_); gl.uniform1f(u.Q, 1); } gl.uniform1f(u.N, wave); gl.uniform1f(u.T, t); gl.uniform1f(u.S, scan); gl.uniform1f(u.D, far); gl.uniform1f(u.L, L); gl.uniform1f(u.G, solid ? 2.1 : soft * 0.85); gl.uniform1f(u.M, look === 3 ? 1 : 0); gl.uniform1f(u.Y, flat); gl.uniform3fv(u.X, gain); gl.uniform3f(u.Z, low, tall, bump); wet(u);
      gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.blendEquation(gl.MAX); /* dots that lie over each other don't add up */ const all = moved > 1 || Math.abs(V.f[2]) > 0.55, az = Math.atan2(V.f[0], V.f[1]), open = Math.atan(wide / 2 / f) * 1.25 + TAU / 32 + 0.06; drawn = 0;
      /* once they've gone on from where the dots were laid out, lines are run out across what they can see, and each slice that one crosses is drawn. ADDING.md, "Only the land that can be seen". Check: node tools/test/slices.js */
      let see = null; if (!all) { const [ox, oy] = G.since(stood), off = Math.hypot(ox, oy); if (off > 20 && off < 1000) { see = SEE.fill(0); CLOSE.fill(9e9); const n = Math.ceil(open / 0.05); for (let k = -n; k <= n; k++) { const q = az + open * k / n, s = Math.sin(q), c = Math.cos(q); for (let d = 0; d < 6e4; d += d < off + 400 ? 2 + d * 0.04 : d * 0.06) { const e = ox + s * d, no = oy + c * d, r = e * e + no * no; if (r >= 2500) { const w = 1 + Math.floor(((Math.atan2(e, no) / TAU + 1) % 1) * 15.9999) + (r < 120000 ? 0 : 16); see[w] = 1; if (d < CLOSE[w]) CLOSE[w] = d; } } } } else if (off >= 1000) see = SEE.fill(1); }
      cut.forEach(([a, b], i) => { if (i && see) { if (!see[i]) return; } else if (i && !all) { const m = (((i - 1) % 16 + 0.5) / 16 * TAU - az + TAU * 2.5) % TAU - Math.PI; if (Math.abs(m) > open) return; } const few = lite > 1 || moved /* in the minecart all of it is drawn, not only what's in front, and it goes by too fast to count */, many = look === 1 ? 1 : i && see && CLOSE[i] < 420 ? (lite > 2 ? 3 : lite > 1 ? 7 : i < 17 ? 12 : 18) /* the slice they're over. The dots are far apart out there, so each has more to scatter round it, or the ground under somebody who has gone on is black */ : i < 17 ? (lite > 2 ? 2 : few ? 4 : 10) : lite > 2 ? 1 : few ? 2 : 4; if (b > a) { gl.drawArraysInstanced(gl.POINTS, a, b - a, many); drawn += (b - a) * many; } });
      if (SEA && SEA.near()) { put(water); wet(water.u); gl.uniform1f(water.u.T, still ? 40 : t % 3600); gl.uniform1f(water.u.L, L); gl.bindVertexArray(none); gl.drawArrays(gl.POINTS, 0, lite > 2 ? 20000 : lite > 1 ? 40000 : 72000); }
      gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    },
  };
};
