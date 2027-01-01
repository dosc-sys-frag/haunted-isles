/* The Haunted Isles: the few buildings that come through the veil (veil.html).
   James, 28 December 2026, 21:56: "Like a building that's so impregnated with history it makes it through the veil". So ordinary buildings are never here, only the ones that have had so much happen in them that they've soaked through, and each piece is as strong as what happened there.
   Which ones: content/walls/, made by tools/walls.py. The outlines are OpenStreetMap's and the heights are near enough, so nothing has a hard edge: it's light in the stone, thicker in some places than others, and gone before it reaches the grass.
   Drawn on the same sheet as the ground, by js/veil-ground.js. */
window.Walls = function (gl, CAM, make, M) {
  "use strict";
  const RAD = Math.PI / 180, BIG = 12; let data = null, n = 0, m = 0, k_ = 0, SEG = [], VIS = null, DUST = [], SPK = [], next = 0, near_ = false;
  const face = make(CAM + "layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=3) in float s;out vec4 q;out float d,e;void main(){e=s;vec3 p=vec3(a.xy-O,a.z);q=b;d=length(p.xy);gl_Position=cam(p);}",
    `in vec4 q;in float d,e;uniform float T,A,G,Z;out vec4 o;
    float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float u=q.x,y=q.y,top=q.z,w=abs(q.w),px=max(fwidth(y),.02);
    float notch=q.w<0.?smoothstep(.33,.33+min(.14,fwidth(u)/3.6+.03),abs(fract(u/3.6)-.5)):0.,edge=top-notch*1.15*smoothstep(1100.,420.,d)-1.7*pow(no(vec2(u*.09+3.,T*.02)),3.),up=smoothstep(edge+px*.5,edge-px-.35,y);if(up<.01)discard;
    float gw=y-(G*1.35-.12)*(top+3.)-2.2*(no(vec2(u*.16,3.))-.5)-1.6*(no(vec2(u*.7,9.))-.5);if(Z>.5){float f=(2.*G-.6)*(top+1.)-1.2*no(vec2(u*.4,3.));if(G<1.&&y>f)discard;}else if(G<1.&&gw>0.)discard;if(Z>.5){/* just behind the sparks as they settle, and never ahead of them */float a=up*e*A*.94;if(a<.02)discard;o=vec4(vec3(.009,.015,.022)*a,a);return;}float lit=G<1.?exp(gw*1.5):0.;   /* it comes up out of the ground, and the edge it has got to is bright */
    float a=no(vec2(u*.11,y*.13)+vec2(T*.03,-T*.05)),b=no(vec2(u*.55,y*.8)+7.),k=no(vec2(u*.035-T*.02,3.)),stone=.7+.3*no(vec2(u*2.1,y*3.2));
    float mist=smoothstep(-.5,top*.55,y),rim=exp(-max(0.,edge-y)*.8);
    float g=(.05+.85*a*a*a+.34*b*a)*mix(1.,stone,smoothstep(120.,20.,d))*(.18+1.35*k*k)*(.04+.96*mist)+rim*(.07+.36*a*k);
    if(e<.01)discard;g=g*(G<1.?.75:1.)+lit*.8;g*=e*w*A*up*mix(.62,1.,smoothstep(700.,60.,d))*smoothstep(3.,14.,d);
    vec3 c=mix(vec3(.36,.56,.68),vec3(.78,.93,.97),clamp(g*1.5,0.,1.));o=vec4(c*g,g*.5);}`);
  const dust = make(CAM + `layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=3) in float s0;uniform float T,L,A,G;out float g;void main(){vec3 p=vec3(a.xy-O,a.z);float s=b.x*6.283,r=fract(T*(.02+.03*b.y)+b.x);p.z+=r*r*(2.+5.*b.y);p.xy+=.5*vec2(sin(T*.3+s*5.),cos(T*.27+s*3.));float d=length(p.xy);g=s0*G*abs(b.w)*A*sin(r*3.1416)*(.35+.4*sin(T*(.4+b.y)+s*9.))*smoothstep(4.,16.,d);gl_Position=cam(p);gl_PointSize=L*clamp(1.6+70./(d+14.),1.8,6.);}`,
    "in float g;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.,a=max(0.,g)*(1.-smoothstep(.1,1.,r));o=vec4(vec3(.72,.9,.95)*a,a*.2);}");
  /* the same walls made out of lights, when the land is (js/veil-lights.js). James, 1 January 2027, 12:19: "Dover Castle should be built out of lights the same way the Chigasaki Bridge and [the Pharos] are". So it's the sum that makes those in js/crossing.js: sparks that swirl up off the grass, gold while they're moving, and settle blue-white where the stones are.
     a: where it goes and its number. b: how bright, how high up the wall, how high the wall is, and how strong */
  const sparks = make(CAM + `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=3) in float s0;uniform float T,L,A,G;out vec4 c;float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
    void main(){/* close to a wall there have to be more of them, so each has others near it that only show from there */ float id=float(gl_InstanceID),s=a.w+id*131.7,more=id<.5?1.:1.-smoothstep(28.,75.,length(a.xy-O)),st=clamp(b.y/b.z,0.,1.)*.55+.12*h1(s),p=clamp((G*1.1-st)/.38,0.,1.),e=1.-pow(1.-p,3.),q=1.-e,an=q*(5.+3.*h1(s+1.))+s;vec3 t=vec3(a.xy-O,a.z);
    t.xy+=q*(2.5+9.*h1(s+3.))*vec2(cos(an),sin(an))+.03*vec2(sin(T*.7+s),cos(T*.6+s*1.3));if(id>.5){t.xy+=(vec2(h1(s+11.),h1(s+12.))-.5)*.5;t.z+=min((h1(s+13.)-.5)*1.1,b.z-1.2-b.y);}t.z+=mix(5.*h1(s+6.)*p-.5,b.y,e)+sin(p*3.1416)*b.z*.16*h1(s+7.);
    float d=length(t.xy),fl=p*(1.-p)*4.,g=A*s0*more*smoothstep(0.,.06,p)*(.3+.95*b.x)*(.6+.4*b.w)*(.66+.34*sin(T*(.5+h1(s+8.))+s*3.))*(1.+1.1*fl)*smoothstep(1.,7.,d)*mix(1.,.72,smoothstep(120.,900.,d));
    c=vec4(mix(mix(vec3(.46,.78,.88),vec3(.68,.93,1.),clamp(b.x,0.,1.)),vec3(1.,.82,.5),fl*.8),1.-exp(-g*3.1));gl_Position=cam(t);float w=gl_Position.w,nw=max(w-.5,w*.97);if(nw>3.)gl_Position.z=(nw*1.00004-3.)/nw*w;gl_PointSize=more<.01?0.:L*clamp(1.15+(24.+30.*fl)*(.5+b.x)/(d+6.),1.35,4.6);}`,
    "in vec4 c;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.,a=c.a*(1.-smoothstep(.05,1.,r));o=vec4(c.rgb*a,a*.2);}");
  const box = (x, a0 = 3) => { const va = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, a0, gl.FLOAT, false, a0 * 4 + 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, a0 * 4 + 16, a0 * 4); const eb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, eb); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 0, 0); return { va, vb, eb }; }, F = box(), P = box(), K = box(0, 4);
  /* the walls stood up on the real ground, whenever the ground is laid out again. me: where they are. at: the height of the ground there */
  function raise(me, at) {
    n = m = k_ = 0; SEG = []; DUST = []; SPK = []; VIS = null; next = 0; if (!data || !me) return; const V = [], Q = [], S = []; let r = 11; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, xy = ([lo, la]) => [(lo - me.lon) * M * Math.cos((la + me.lat) / 2 * RAD), (la - me.lat) * M];
    for (const p of data.parts) { const L = p.ll.map(xy), z0 = p.flat ? L.reduce((s, q) => s + at(...q), 0) / L.length : 0, w = p.c ? -p.w : p.w, foot = p.b || -2, all = L.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1]) : 0), 0), end = (x) => (p.ends ? Math.max(0, Math.min(1, x / p.ends, (all - x) / p.ends)) : 1); let u = 0;
      /* one light on the wall. f: how far along this piece. The battlements are 3.6 metres from one to the next, as in face, and the gaps between them are left dark */
      const tooth = (x) => Math.abs(((x / 3.6) % 1 + 1) % 1 - 0.5) > 0.36, low = Math.max(foot, 0), light = (A, B, za, zb, ua, ub, f, y, b) => { S.push(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, za + (zb - za) * f, R() * 997, b, y, p.h, p.w); SPK.push(SEG.length - 1, f); };
      const bends = (i) => { const a = L[i - 1], b = L[i], c = L[i + 1] || L[1]; if (!c) return 9; const q = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(c[1] - b[1], c[0] - b[0]); return Math.abs(Math.atan2(Math.sin(q), Math.cos(q))); };
      for (let i = 1; i < L.length; i++) { const [x0, y0] = L[i - 1], [x1, y1] = L[i], len = Math.hypot(x1 - x0, y1 - y0), k = p.flat ? 1 : Math.max(1, Math.round(len / BIG)); if (len < 0.05) continue;
        for (let j = 0; j < k; j++) { const a = j / k, b = (j + 1) / k, A = [x0 + (x1 - x0) * a, y0 + (y1 - y0) * a], B = [x0 + (x1 - x0) * b, y0 + (y1 - y0) * b], za = p.flat ? z0 : at(...A), zb = p.flat ? z0 : at(...B), c = (X, z, y, s) => V.push(X[0], X[1], z + y, s, y, p.h, w), ua = u + len * a, ub = u + len * b;
          c(A, za, foot, ua); c(B, zb, foot, ub); c(A, za, p.h, ua); c(A, za, p.h, ua); c(B, zb, foot, ub); c(B, zb, p.h, ub); SEG.push([...A, ...B, za + p.h, zb + p.h, p.h, p.flat && p.h > 20 ? 1 : 0, end(ua), end(ub)]);
          for (let d = 0, D = len * (b - a) * 1.1 * p.w; d < D; d++) { const f = R(), y = Math.max(foot, p.h * (R() < 0.6 ? 0.9 + 0.1 * R() : R())); Q.push(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, za + (zb - za) * f + y, R(), R(), 0, w); DUST.push(SEG.length - 1, f); }
          /* in lights: the line of the battlements, the ledges, the corners, the foot of it, and the courses of stone between, with the windows left out */
          const l = len * (b - a), put = (f, y, g) => light(A, B, za, zb, ua, ub, f, y, g), room = p.h - low, rows = p.b ? [] : p.h > 20 ? [0.34, 0.67, 0.93] : [0.84];
          for (let d = 0; d < l * 9; d++) { const f = R(), x = ua + l * f; put(f, p.h - (tooth(x) ? 1.15 : 0) - 0.16 * R(), 0.95); } for (let x = Math.ceil(ua / 1.8 - 0.5) * 1.8; x < ub + 1.8; x += 0.9) { const q = ((x / 3.6) % 1 + 1) % 1; if (Math.abs(Math.abs(q - 0.5) - 0.36) < 0.13 && x >= ua && x <= ub) for (let d = 0; d < 5; d++) put((x - ua) / l, p.h - 1.15 * R(), 0.8); }
          for (const w_ of rows) for (let d = 0; d < l * 3.2; d++) put(R(), p.h * w_ - 0.12 * R(), 0.62); if (!p.b) for (let d = 0; d < l * 2; d++) put(R(), 0.5 * R(), 0.4);
          if (j === k - 1 && bends(i) > 0.6) for (let d = 0; d < room * 8; d++) put(1 - 0.02 * R(), low + room * R(), 0.85);
          for (let d = 0, D = l * room * (p.h > 20 ? 3 : 2.1); d < D; d++) { const f = R(), x = ua + l * f, y = low + (Math.floor(R() * room / 0.62) + 0.12 * R()) * 0.62; if (y > p.h - 1.25 && tooth(x)) continue; if (p.h > 20 && !p.b) { const v = (y / p.h * 3) % 1, q = Math.abs(((x / 6.4) % 1 + 1) % 1 - 0.5) * 6.4; if (v > 0.34 && v < 0.72 && q < 0.75) { continue; } if (v > 0.28 && v < 0.78 && q < 1.05) { put(f, y, 0.7); continue; } } put(f, y, 0.06 + 0.42 * R() * R() + 0.16 * y / p.h); } }
        u += len; } }
    k_ = S.length / 8; gl.bindBuffer(gl.ARRAY_BUFFER, K.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(S), gl.STATIC_DRAW);
    n = V.length / 7; m = Q.length / 7; for (const [B, X] of [[F, V], [P, Q]]) { gl.bindBuffer(gl.ARRAY_BUFFER, B.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(X), gl.STATIC_DRAW); }
  }
  /* James, 28 December, 22:25: "random stuff in the landscape around it where the castle has bits growing out the ground". Where the ground hides the lower half of a wall, all that was left was a row of teeth in the grass. So a piece is only there if most of it can be seen from where they are, and it comes and goes slowly. The keep stands above everything, and is always there. hid(e, n, z): is that spot behind the ground */
  function look(hid, now, ox, oy) {
    if (!n || now < next) return; next = now + 120; const first = !VIS; near_ = SEG.some((s) => Math.min(Math.hypot(s[0] - ox, s[1] - oy), Math.hypot(s[2] - ox, s[3] - oy)) < 75); if (first) VIS = new Float32Array(SEG.length * 2);
    SEG.forEach((s, i) => { for (const k of [0, 1]) { let see = 1; if (!s[7]) { let c = 0; for (let j = 0; j < 5; j++) c += hid(s[k * 2], s[k * 2 + 1], s[4 + k] - s[6] * (0.1 + 0.2 * j)) ? 0 : 1; see = Math.max(0, Math.min(1, (c / 5 - 0.45) / 0.4)); } const to = see * s[8 + k], q = i * 2 + k; VIS[q] = first ? to : VIS[q] + (to - VIS[q]) * 0.16; } });
    const f = new Float32Array(n), d = new Float32Array(m); for (let i = 0; i < SEG.length; i++) for (let j = 0; j < 6; j++) f[i * 6 + j] = VIS[i * 2 + [0, 1, 0, 0, 1, 1][j]]; for (let i = 0; i < m; i++) { const s = DUST[i * 2] * 2, k = DUST[i * 2 + 1]; d[i] = VIS[s] * (1 - k) + VIS[s + 1] * k; }
    const g = new Float32Array(k_); for (let i = 0; i < k_; i++) { const s = SPK[i * 2] * 2, k = SPK[i * 2 + 1]; g[i] = VIS[s] * (1 - k) + VIS[s + 1] * k; }
    for (const [B, X] of [[F, f], [P, d], [K, g]]) { gl.bindBuffer(gl.ARRAY_BUFFER, B.eb); gl.bufferData(gl.ARRAY_BUFFER, X, gl.DYNAMIC_DRAW); }
  }
  /* is there a wall between them and that? e, n: metres from where they are now. ox, oy: how far they've come since the walls were stood up. Not within twenty yards of them, because a phone can't tell which side of a wall it's on */
  function behind(e, no, z, ez, ox, oy) {
    const d = Math.hypot(e, no); if (!n || d < 25) return false;
    for (let i = 0; i < SEG.length; i++) { const s = SEG[i]; if (VIS && VIS[i * 2] < 0.4) continue; const x0 = s[0] - ox, y0 = s[1] - oy, x = s[2] - ox - x0, y = s[3] - oy - y0, D = e * y - no * x; if (Math.abs(D) < 1e-6) continue; const t = (x0 * y - y0 * x) / D, k = (x0 * no - y0 * e) / D; if (k >= 0 && k <= 1 && t * d > 18 && (1 - t) * d > 3 && t < 1 && ez + (z - ez) * t < s[4] + (s[5] - s[4]) * k) return true; }
    return false;
  }
  /* how high the walls stand in a direction, as a slope from somebody's own eyes, so that nothing in the sky is drawn across them. a: radians from north */
  function rim(a, ez, ox, oy, G) { let m = -9; const up = Math.max(0, Math.min(1, 2 * G - 0.72)); if (!n || !VIS) return m; const e = Math.sin(a), no = Math.cos(a); for (let i = 0; i < SEG.length; i++) { const s = SEG[i]; if (VIS[i * 2] < 0.4) continue; const x0 = s[0] - ox, y0 = s[1] - oy, x = s[2] - ox - x0, y = s[3] - oy - y0, D = e * y - no * x; if (Math.abs(D) < 1e-6) continue; const t = (x0 * y - y0 * x) / D, k = (x0 * no - y0 * e) / D; if (k >= 0 && k <= 1 && t > 3) m = Math.max(m, (s[4] + (s[5] - s[4]) * k - s[6] * (1 - up) - ez) / t); } return m; }
  /* put: fills in where the camera is. A hill in front of a wall fades it and never cuts it off, so it's all drawn once, faintly, whatever is in the way, and then again where nothing is */
  function draw(put, t, D, a, grown = 1, lights = false, dark = true) {
    if (!n || !VIS || a < 0.01 || grown <= 0) return; let dark_ = false; const go = (x, B, c, k) => { put(x); gl.uniform1f(x.u.T, t); gl.uniform1f(x.u.A, k * a); gl.uniform1f(x.u.G, grown); if (x.u.L) gl.uniform1f(x.u.L, D); if (x.u.Z) gl.uniform1f(x.u.Z, dark_ ? 1 : 0); gl.bindVertexArray(B.va); gl.drawArrays(x !== face ? gl.POINTS : gl.TRIANGLES, 0, c); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); if (!lights) { gl.disable(gl.DEPTH_TEST); go(face, F, n, 0.06); gl.enable(gl.DEPTH_TEST); }
    gl.depthMask(true); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); dark_ = lights; go(face, F, n, lights ? 1 : 0); dark_ = false; gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.depthMask(false);
    /* in lights: a body that's nearly black, like the hills', so that one wall stands in front of another, and then the lights on it. Over the camera there's no body */
    if (lights) { if (dark) { gl.depthFunc(gl.LEQUAL); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); dark_ = true; go(face, F, n, 1); dark_ = false; gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthFunc(gl.LESS); } put(sparks); const u = sparks.u; gl.uniform1f(u.T, t); gl.uniform1f(u.A, a); gl.uniform1f(u.G, grown); gl.uniform1f(u.L, D); gl.bindVertexArray(K.va); gl.blendFunc(gl.ONE, gl.ONE); gl.blendEquation(gl.MAX); /* lights over each other don't add up, or the far walls and the near ones burn out to white together as they go up */ gl.drawArraysInstanced(gl.POINTS, 0, k_, near_ ? 6 : 1); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return; }
    go(face, F, n, 1); go(dust, P, m, 0.9);
  }
  return { set: (d) => { data = d; }, on: () => !!data, raise, look, behind, rim, draw, size: () => [n, m, k_] };
};
