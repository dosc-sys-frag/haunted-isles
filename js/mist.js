/* The Haunted Isles: the mist. One small sheet of glass laid between the map and the lights, painted by the phone's graphics chip.
   It drifts on a slow wind, and it is thicker, and turns, where hauntings and lines crowd together. */
window.Mist = function (calm) {
  "use strict";
  const cv = document.createElement("canvas"); cv.id = "mist"; cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" }); if (!gl) return null;
  const OCT = 5, VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FS = `precision highp float;
uniform vec2 size;uniform float t,fade,calmth;uniform vec3 org[${OCT}];uniform float w[${OCT}];uniform vec4 box;uniform sampler2D act;uniform float near;
float h(vec2 p){p=mod(p,256.);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fog(vec2 px,vec2 off){float s=0.;for(int i=0;i<${OCT};i++){vec2 q=org[i].xy+(px+off)*org[i].z;s+=w[i]*n(q);}return s;}
float A(vec2 px){vec2 u=box.xy+px*box.zw;vec2 e=smoothstep(vec2(0.),vec2(.05),u)*smoothstep(vec2(0.),vec2(.05),1.-u);return texture2D(act,u).r*e.x*e.y;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  float d=mix(16.,60.,near);float a=A(px),ax=A(px+vec2(d,0.))-A(px-vec2(d,0.)),ay=A(px+vec2(0.,d))-A(px-vec2(0.,d));
  /* the wind, and a turning round wherever there is more going on */
  vec2 wind=vec2(26.,-7.)+9.*vec2(sin(t*.032+px.y*.006),cos(t*.04+px.x*.005));
  vec2 flow=wind+vec2(-ay,ax)*190.-vec2(ax,ay)*34.;
  float T=20.,p0=fract(t/T),p1=fract(t/T+.5),m=abs(1.-2.*p0);
  vec2 slow=vec2(t*2.9,-t*.85);
  vec2 bend=(vec2(fog(px*.6,slow*.4+vec2(40.,7.)),fog(px*.6,slow*.4+vec2(-90.,130.)))-.5)*150.;
  float f=mix(fog(px+bend,-slow-flow*(p0-.5)*T*.17),fog(px+bend,-slow-flow*(p1-.5)*T*.17+vec2(311.,97.)),m);
  f=clamp((f-.5)*2.1+.5,0.,1.);a=min(a*1.25,1.)*mix(1.,.62,near);
  float bank=smoothstep(.36-.16*a,.92-.16*a,f);
  /* wisps: the thin bright edges where two banks meet */
  float g=fog(px*2.3+bend*1.6,-slow*1.7+vec2(-71.,190.)),tear=smoothstep(.42,.66,g);
  float r=1.-abs((g-.5)*2.+(f-.5)*.9)*5.;float wisp=pow(clamp(r,0.,1.),1.7)*bank*(.25+.75*a);
  float v=bank*(.24+.40*a)*(.62+.6*tear)+wisp*(.16+.24*a);
  v*=fade*calmth*mix(1.5,1.,near*3.>1.?1.:near*3.);v=.40*(1.-exp(-v/.40));vec3 c=mix(vec3(.17,.40,.43),vec3(.66,.88,.84),clamp(wisp*.55+a*.10+bank*.08,0.,.62));
  gl_FragColor=vec4(c*v,v*.6);}`;
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  let P; try { P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw 0; } catch (e) { console.warn("mist", e); return null; }
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, "p"); const pl = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(pl); gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const k of ["size", "t", "fade", "calmth", "org", "w", "box", "act", "near"]) U[k] = gl.getUniformLocation(P, k);
  /* how much is going on, everywhere: painted once into a small picture of the islands */
  /* another island's map has its own small picture, round its own places: without one there was no mist there at all (James, 1 January 2027, 17:51: "Look at the difference in fog between uk and japan") */
  const [X0, X1, Y0, Y1] = (window.ISLE || {}).fog || [0.462, 0.51, 0.27, 0.345]; let ready = false, dead = false;
  function activity(pts, lines) {
    const s = 512, x = document.createElement("canvas"); x.width = x.height = s; const g = x.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, s, s); g.globalCompositeOperation = "lighter";
    const at = (p) => [(p[0] - X0) / (X1 - X0) * s, (p[1] - Y0) / (Y1 - Y0) * s], dot = (p, r, a) => { const [u, v] = at(p), q = g.createRadialGradient(u, v, 0, u, v, r); q.addColorStop(0, "rgba(255,0,0," + a + ")"); q.addColorStop(0.5, "rgba(255,0,0," + a * 0.32 + ")"); q.addColorStop(1, "rgba(255,0,0,0)"); g.fillStyle = q; g.fillRect(u - r, v - r, r * 2, r * 2); };
    pts.forEach((p) => { dot(p, 26, 0.13 * p[2]); dot(p, 7, 0.32 * p[2]); });
    g.lineCap = "round"; lines.forEach((l) => { g.beginPath(); l.forEach((p, i) => { const [u, v] = at(p); i ? g.lineTo(u, v) : g.moveTo(u, v); }); for (const [w, a] of [[16, 0.035], [6, 0.07]]) { g.strokeStyle = "rgba(255,0,0," + a + ")"; g.lineWidth = w; g.stroke(); } });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); ready = true;
  }
  let W = 0, H = 0, Q = 0.5, slow = 0, lastN = 0;
  function size(w, h) { W = w || W || innerWidth; H = h || H || innerHeight; cv.width = Math.round(W * Q); cv.height = Math.round(H * Q); gl.viewport(0, 0, cv.width, cv.height); }
  cv.addEventListener("webglcontextlost", () => { dead = true; cv.style.opacity = 0; });
  const org = new Float32Array(OCT * 3), wt = new Float32Array(OCT), SH = [3, 71, 139, 203, 29];
  /* ws is how many pixels wide the world is, ox and oy where its corner sits; the grain keeps its size on the screen as you zoom, one layer fading into the next */
  return { cv, size, activity, get ok() { return ready && !dead; },
    draw(now, sec, ws, ox, oy, z, on, rise) {
      if (!ready || dead) return; const show = on ? 1 : 0; if (cv._o !== show) { cv._o = show; cv.style.opacity = show; } if (!show) return;
      if (!calm && lastN && now - lastN < 400) { slow = slow * 0.95 + (now - lastN) * 0.05; if (slow > 75 && Q > 0.26) { Q *= 0.7; slow = 34; size(); } } lastN = now;
      const L = Math.log2(ws / 210), k0 = Math.floor(L), fr = L - k0; let sum = 0;
      for (let i = 0; i < OCT; i++) { const f = Math.pow(2, k0 + i), g = i - fr, a = (i === 0 ? 1 - fr : i === OCT - 1 ? fr : 1) * Math.pow(0.62, Math.max(0, g)); wt[i] = a; sum += a; org[i * 3] = ((-ox / ws * f) % 256 + 256 + SH[(k0 + i + 50) % 5]) % 256; org[i * 3 + 1] = ((-oy / ws * f) % 256 + 256 + SH[(k0 + i + 52) % 5]) % 256; org[i * 3 + 2] = f / ws / Q; }
      for (let i = 0; i < OCT; i++) wt[i] /= sum;
      gl.uniform2f(U.size, cv.width, cv.height); gl.uniform1f(U.t, sec); gl.uniform1f(U.fade, rise * Math.max(0.42, Math.min(1, 1.25 - (z - 5) * 0.11))); gl.uniform1f(U.calmth, 1); gl.uniform1f(U.near, Math.max(0, Math.min(1, (z - 6) / 6)));
      gl.uniform3fv(U.org, org); gl.uniform1fv(U.w, wt); gl.uniform4f(U.box, (-ox / ws - X0) / (X1 - X0), (-oy / ws - Y0) / (Y1 - Y0), 1 / ws / Q / (X1 - X0), 1 / ws / Q / (Y1 - Y0)); gl.uniform1i(U.act, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } };
};
