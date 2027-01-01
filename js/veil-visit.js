/* The Haunted Isles: going round a place from a chair, in Second sight (visit-chigasaki.html and visit-dover.html, made by tools/visit.py). A pilot, on the test site only. ADDING.md, "Going round from a chair".
   Somebody touches a light and is carried there low over the land, or touches the ground and goes that far. Nothing asks where they are. The pale green light with rings goes to the other end of the crossing.
   It's the same for every place: window.VISIT has what's different about this one. js/veil.js has the few hooks that call it, and none of them does anything on any other page. */
window.Visit = (function () {
  "use strict";
  const V = window.VISIT, RAD = Math.PI / 180, Q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  let K = null, up = null, rise = 0, calmed = false; const BEEN = new Set();
  /* G: the way they're going. on, how fast, which way and how far it was to begin with */
  const G = { on: false, v: 0, long: 1, to: null, free: false, el: null, az: null, drive: 0, way: 0, rest: 0, rough: false };
  const wire = (k) => { K = k; K.land.most = V.fine || 15; K.land.strip = !!V.abroad; };

  /* ---------- arriving ---------- */
  function begin() {
    const S = K.S, P = K.data().g.places, p = Q.get("go") && P.find((x) => x.id === Q.get("go")); let at = { lat: V.stand[0], lon: V.stand[1], face: V.face, tilt: V.tilt };
    if (p) { const a = 200 * RAD, m = (p.near || 12) + 150; at = { lat: p.lat + m * Math.cos(a) / 111195, lon: p.lon + m * Math.sin(a) / (111195 * Math.cos(p.lat * RAD)), face: 20, tilt: -2 }; }
    /* back from the portal's page without having crossed: where they were, facing the way they were */
    let was_ = null; if (Q.has("back")) try { was_ = JSON.parse(sessionStorage.getItem("hi-was")); if (was_ && was_.id === V.id) at = was_; else was_ = null; } catch (e) { was_ = null; }
    $("#far").value = V.far || 14; $("#up").value = V.up || 30; if (was_) { $("#far").value = was_.far; $("#up").value = was_.up; } $("#up").oninput(); K.far(); S.nocam = true; K.begin(at); if (p) setTimeout(() => S.on && K.lead(K.goal(p)), 1800);
    setTimeout(() => document.body.classList.add("here"), 500); setTimeout(ghosts, 3500);
    setTimeout(() => Later.get("radarlib").catch(() => {}), 900);   /* how they get about: js/veil-radar.js */
    if (Q.has("try")) document.head.append(Object.assign(document.createElement("script"), { src: "js/veil-try.js" }));   /* a strip for finding what a phone struggles with: test site only */
  }
  /* the ghosts that are only in Japan come once the land is up, and sooner if they're wanted */
  const LIBS = { hand: "japanlib", print: "japanlib", bride: "japanlib", nobride: "japanlib", serpent: "serpentlib" }, lib = (k) => LIBS[k] || "folklib"; let drawn = {};
  const bring = (k) => { const id = lib(k); if (drawn[id]) return drawn[id]; return (drawn[id] = Later.get("kitlib").then(() => Later.get(id)).catch(() => { delete drawn[id]; })); };
  async function ghosts() { if (!V.abroad || Later.mean() || Later.weak()) return; for (const id of ["kitlib", "japanlib", "folklib", "serpentlib"]) await Later.ahead(id).catch(() => {}); }
  /* how big each is against somebody 1.85 metres tall, which is what js/veil.js asks for, and how far up from the ground it's drawn */
  const SIZE = { hand: 1, print: 0.98, bride: 1, nobride: 1, fox: 0.62, whitefox: 0.66, lanterns: 2.1, kappa: 0.85, warriors: 2.6, guards: 1.35, fiveheads: 5, giant: 1.75, serpent: 1.5 }, WIDE = { lanterns: 0.9, warriors: 0.9, guards: 0.8, fiveheads: 1, serpent: 1, fox: 1.1, whitefox: 1.1 };
  function wheels(c, x, y, h, t, a, o) {   /* only heard, so nobody's drawn: two ruts that come along the lane, pass, and go */
    if (!o.floor) return; const T = (t * 0.9) % 15, go = T - 4; c.save(); c.globalCompositeOperation = "lighter"; for (const side of [-0.55, 0.55]) for (let i = 0; i < 46; i++) { const s = go - i * 0.16, q = o.floor(s, side + 0.03 * Math.sin(s * 9)); if (!q || Math.abs(s) > 6) continue; const k = (1 - i / 46) * ss(6, 4, Math.abs(s)) * ss(15, 12.5, T) * ss(0, 1, T), r = Math.max(1.3, h * 0.014); c.globalAlpha = 0.6 * a * k; c.fillStyle = "rgb(196,224,226)"; c.beginPath(); c.ellipse(q[0], q[1], r * 1.5, r * 0.55, 0, 0, 7); c.fill(); } c.restore();
  }
  { const G0 = window.Ghosts, old = G0.draw, wake = G0.wake, wide = G0.wide; let last = null;
    G0.draw = (c, k, x, y, h, t, a, o) => { if (k === "wheels") return wheels(c, x, y, h, t, a, o || {}); if (!SIZE[k]) return old(c, k, x, y, h, t, a, o); last = k; bring(k); const H = h * SIZE[k], q = { most: (o || {}).most, fixed: (o || {}).calm, ground: (o || {}).tint || "rice" }; const E = k === "serpent" ? window.GhostSerpent : window[LIBS[k] ? "GhostsJapan" : "GhostsFolk"]; if (!E) return 0; c.save(); k === "serpent" ? E.draw(c, x, y, H, t, a, q) : E.draw(c, k, x, y, H, t, a, q); c.restore(); return 0; };
    G0.wake = () => { const E = last && window[LIBS[last] ? "GhostsJapan" : "GhostsFolk"]; if (last && last !== "serpent" && E && E.call) E.call(last); return wake(); };
    G0.wide = (k) => (SIZE[k] ? (WIDE[k] || 0.4) * SIZE[k] : wide(k)); const R = window.Reading, of = R.of, FORM = { fox: ["Beast", 6, "bestial"], whitefox: ["Beast", 6, "bestial"], serpent: ["Beast", 6, "bestial"], kappa: ["Elemental", 7, "elemental"], fiveheads: ["Elemental", 7, "elemental"], lanterns: ["Mass form", 5, "mass-form"], warriors: ["Mass form", 5, "mass-form"], guards: ["Mass form", 5, "mass-form"], wheels: ["Formless", 1, "formless"] };
    R.of = (w, g) => { const r = of(w, g), f = w && FORM[w[0]]; if (r && f) { r.form = f[0]; if (r.type) { r.top = r.top.replace(/^Class \d \S+/, "Class " + f[1] + " " + f[2]); r.type = r.type && f[1]; } else r.top = f[0]; } return r; }; }

  /* ---------- travelling ---------- */
  const stop_ = (a) => a.near || (K.kind(a) ? 9 : 15);
  /* to whatever js/veil.js has just been told to lead them to */
  function go() { const a = K.aim(); if (!a || a.test) return; a.nopath = false; BEEN.add(a.gid || a.name); const k = (K.kind(a) || [])[0]; if (SIZE[k]) bring(k); set(false); }
  function set(free, e, n) { const S = K.S; G.free = free; G.cap = 0; G.drive = 0; /* kept as a place on the earth, because the land is laid out again round them every couple of hundred yards and a spot measured from the old middle was then somewhere else: they never got there */ G.to = free ? { lat: S.me.lat + (n + K.C_[1]) / 111195, lon: S.me.lon + (e + K.C_[0]) / (111195 * Math.cos(S.me.lat * RAD)) } : null; const t = target(); if (!t || (!free && t.d <= stop_(K.aim()) + 2)) { if (t && !free) face(t.az); return; } G.on = true; G.v = 0; G.long = t.d; G.az = S.look.az; G.el = S.look.el; G.turn = true; G.at = S.look.az; G.hold = 0; if (K.calm) { jump(t); } }
  function target() { if (G.free) { const l = K.lay(G.to.lon, G.to.lat), e = l.e - K.C_[0], n = l.n - K.C_[1]; return { e, n, d: Math.hypot(e, n), az: Math.atan2(e, n) / RAD }; } const a = K.aim(); if (!a) return null; const l = K.lay(a.lon, a.lat), e = l.e - K.C_[0], n = l.n - K.C_[1]; return { e, n, d: Math.hypot(e, n), az: Math.atan2(e, n) / RAD }; }
  const face = (az) => { G.only = az; };
  /* for somebody whose phone is set to less movement: it goes dark and they're there */
  function jump(t) { const B = document.body.classList; B.remove("here"); G.on = false; setTimeout(() => { const s = G.free ? 0 : stop_(K.aim() || {}), m = Math.max(0, t.d - s); for (const [i, x] of [[0, t.e], [1, t.n]]) { K.C_[i] += x / t.d * m; K.T_[i] = K.C_[i]; } K.relay(); K.S.look.az = (t.az + 360) % 360; up = null; B.add("here"); }, 700); }
  function end_() { G.on = false; G.v = 0; G.drive = 0; G.rest = 0; G.rough = false; G.still = G.turn && !G.free ? 6 : 0; G.el = K.S.look.el; if (K.S.fast) K.S.fast = false; K.relay(); }
  /* close to, they look at the thing itself, wherever it stands */
  const tilt = (t) => { const a = K.aim(), k = a && (K.kind(a) || [])[0]; return G.free || !a ? 0 : clamp(Math.atan2(K.soil(t.e, t.n) + (a.up || 0) + (k ? 1.1 * (SIZE[k] || 1) : 2) - (up || 0), t.d) / RAD, -24, 20); };
  /* Hold to go: while it's held they go the way they're looking, so turning the view steers. ADDING.md, "Hold to go" */
  function drive(on, way) {
    if (on) G.way = way || 0;
    if (!on) { if (G.drive) G.drive = 2; return; } if (!K || !K.S.me || G.drive === 1) return;
    /* for somebody whose phone is set to less movement: sixty yards at a press, through the dark */
    if (K.calm) { if (!G.on && document.body.classList.contains("here")) { const a = (K.S.look.az + G.way) * RAD; to(Math.sin(a) * 55, Math.cos(a) * 55); } return; }
    if (K.aim()) K.leave(); if (!G.drive) { G.hold = 0; G.v = Math.max(G.v, top() * 0.7); } G.free = true; G.to = null; G.cap = 0; G.turn = false; G.only = null; G.still = 0; G.on = true; G.drive = 1;
  }
  const top = () => Math.min(420, (75 + 0.8 * K.S.up) * (1 + 3 * ss(0.5, 3, G.hold)));
  function run(dt) {
    const S = K.S, a = (S.look.az + G.way) * RAD, held = G.drive === 1, most = top(); if (held) G.hold += dt;
    G.v += clamp((held ? most : 0) - G.v, -Math.max(most, G.v) * 6 * dt, most * 6 * dt); if (!held && G.v < 0.6) { G.on = false; G.v = 0; G.drive = 0; G.el = S.look.el; S.fast = false; G.rest = 0.6; return; }
    S.fast = G.v > 26; const m = G.v * dt; K.C_[0] += Math.sin(a) * m; K.C_[1] += Math.cos(a) * m; K.T_[0] = K.C_[0]; K.T_[1] = K.C_[1];
  }
  function step(dt) {
    if (G.drive) return run(dt);
    /* the land is laid out again once they've been still for a moment, not at every touch: it's a pause each time */
    if (G.rest > 0 && !G.on && (G.rest -= dt) <= 0) { if (G.rough || Math.hypot(K.C_[0], K.C_[1]) > 25) K.relay(); G.rough = false; }
    const S = K.S; if (G.only != null && !G.on) { const d = K.wrap(G.only - S.look.az); S.look.az += d * Math.min(1, dt * 2.2); if (Math.abs(d) < 1) G.only = null; } if (!G.on) { /* they've just got there, and are still coming down to their own height */ if (G.still > 0) { G.still -= dt; const t = target(); if (!t || Math.abs(S.look.el - G.el) > 0.3 || Math.abs(K.wrap(S.look.az - G.at)) > 0.3) G.still = 0; else S.look.el += (tilt(t) - S.look.el) * Math.min(1, dt * 1.6); G.el = S.look.el; G.at = S.look.az; } return; } const t = target(); if (!t) return end_();
    /* the view comes round to the way they're going, unless they've turned it themselves since */
    if (Math.abs(K.wrap(S.look.az - G.at)) > 0.6) G.turn = false; const off = K.wrap(t.az - S.look.az); if (G.turn && t.d > 3) { S.look.az = (S.look.az + clamp(off * 1.9, -75, 75) * dt + 360) % 360; S.look.el += ((t.d < 90 || (K.aim() || {}).near > 90 && t.d < 300 ? tilt(t) : -3.5) - S.look.el) * Math.min(1, dt * 1.2); } G.at = S.look.az;
    const s = G.free ? 0 : stop_(K.aim()), left = t.d - s; if (left < 0.35) return end_(); G.hold += dt;
    /* quicker the further it is: four seconds or so for next door and about twelve for the next town. It starts once they're nearly facing it, and runs out softly */
    const most = Math.min(G.cap || 1e9, clamp(G.long / 5.2, 7, 430)), want = Math.min(most, 1.15 * left + 0.5) * (G.turn ? ss(75, 18, Math.abs(off)) : 1) * ss(0, 1.1, G.hold); G.v += clamp(want - G.v, -most * 2.2 * dt, most * 0.75 * dt); G.v = Math.min(G.v, left / Math.max(dt, 0.02)); S.fast = G.v > 26; const m = G.v * dt; for (const [i, x] of [[0, t.e], [1, t.n]]) { K.C_[i] += x / t.d * m; K.T_[i] = K.C_[i]; }
  }
  /* how high they are. It follows the land softly, looks ahead for what's coming, and comes down to somebody's own height beside a ghost. up is kept from the land's own zero, which changes when it's laid out again */
  let was = 0; function eye() {
    off = 0;    const S = K.S, now = performance.now(), dt = Math.min(0.1, (now - was) / 1000 || 0.016); was = now; const a = K.aim(), g0 = K.soil(0, 0); let want, g = g0;
    if (G.drive) { const q = (S.look.az + G.way) * RAD; for (const s of [0.4, 0.9, 1.6]) g = Math.max(g, K.soil(Math.sin(q) * G.v * s, Math.cos(q) * G.v * s)); want = g + 1.7 + S.up; }
    else if (G.on) { const t = target(), d = t ? t.d : 0, u = t && t.d ? [t.e / t.d, t.n / t.d] : [0, 0]; for (const q of [0.5, 1, 1.8]) { const m = Math.min(d, G.v * q); g = Math.max(g, K.soil(u[0] * m, u[1] * m)); } want = g + 1.7 + Math.min(G.long * 0.045, 95, Math.max((K.aim() && K.aim().hi) || 0, (d - 26) * 0.16)) + (G.free ? Math.min(S.up, 14) * 0.5 : 0); }
    else want = g0 + 1.7 + (a && a.d < 200 ? (a.hi || 0) : S.up);
    if (up == null) up = g0 + 2.6; up += (want - up) * (1 - Math.exp(-dt * (G.on ? 2.6 : 1.1))); return (up = Math.max(up, g0 + 1.3));
  }
  /* slip: how much the land's own zero moved in the middle of a picture. That picture has worked out its height already, and was drawn from tens of yards too low or too high (James, 1 January 2027, 20:30: "it keeps glitching out") */
  let off = 0; const slip = () => off, moved = (h) => { off += h; if (up != null) up -= h; if (K.S.fast) G.rough = true; /* going fast, only the shape of the hills is fetched */ };
  /* for the radar: so far east and north of where they are, no faster than cap metres a second, and stopping when they let go */
  const to = (e, n, cap, same) => { if (K.aim()) K.leave(); set(true, e, n); if (cap) { G.cap = cap; G.long = Math.min(G.long, cap * 6); } if (same) G.turn = false; }, halt = () => { if (G.on) end_(); };
  /* turned by hand on the radar. On the way somewhere they keep going there, and can look about */
  const spin = (d) => { const L = K.S.look; G.only = null; G.still = 0; if (!G.drive) G.turn = false; L.az = (L.az + d + 360) % 360; };
  /* a touch on the ground takes them there, as far as about a third of a mile */
  function walk(x, y) { const s = K.shot(), S = K.S, v = s.V, W = K.W(), H = K.H(); if (!v || !S.me || K.aim() && K.aim().d < 40 && y < H * 0.5) return false; const a = (x - W / 2) / s.F, b = (H / 2 - y) / s.F, d = v.f.map((q, i) => q + a * v.r[i] + b * v.u[i]), flat = Math.hypot(d[0], d[1]); if (d[2] / flat > -0.012) return false; const high = s.z - K.soil(0, 0), m = Math.min(550, Math.max(4, high / (-d[2] / flat))); if (K.aim()) K.leave(); set(true, d[0] / flat * m, d[1] / flat * m); return true; }
  /* the nearest one they haven't been to. At Dover it goes round its own five first. A ghost before anything else that's about as near */
  function next() {
    const D = K.data(), S = K.S, here = K.aim(); let P = D.g.places.filter((p) => !BEEN.has(p.id) && !(here && here.gid === p.id)); if (V.stops) { const q = P.filter((p) => V.stops.includes(p.id)); if (q.length) P = q; } else P = P.filter((p) => D.w[p.id] || p.k === "haunt"); if (!P.length) { BEEN.clear(); return K.hush("You\u2019ve been to all of them. The lights are still there if you want to go back."); }
    const b = P.map((p) => ({ p, d: K.lay(p.lon, p.lat).d })).sort((x, y) => x.d - y.d)[0]; K.lead(K.goal(b.p));
  }

  /* ---------- the light that goes to the other end ---------- */
  /* its name is in the colour of its own light, so that it's never taken for a place (James, 1 January 2027, 15:22 and 16:57) */
  const PORTAL = "Portal to " + V.toname.split(", ")[0], INK = "#aef7d2";
  /* the portal: strands of light that swirl up round one another from a wide foot on the ground to a point, and curl away into the sky. James, 1 January 2027, 21:26: "the same way that you see the haunting from a distance... except more complicated... multiple strands doing that, and it kind of curls up into the sky and stands up more. And the Bredenstone probably has to sit within it". So the half of each turn that's behind is drawn first, then the stone, then the half in front. ADDING.md, "The portal stands up" */
  const TAU = Math.PI * 2, N = 8, ROCK = Array.from({ length: 90 }, (_, i) => { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, b = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1; return [(a * 2 - 1) * (1 - 0.62 * b), b * (0.82 + 0.18 * Math.sin(a * 9)), a]; });
  function portal(c, p, x, y, t, dim, B, haze, F) {
    const calm = K.calm, T = calm ? 4 : t, h = clamp(F * 46 / p.d, 132, K.H() * 0.62), R = h * 0.2, foot = y + Math.min(h * 0.12, F * (V.abroad ? 1.5 : 6) / p.d), tilt = clamp(B ? B.tilt : 0.24, 0.17, 0.42), n = h < 200 ? 22 : 34, C = "150,246,196", back = [], front = []; p.tall = h * 0.85;
    const at = (i, u) => { const a = i / N * TAU + (1.5 + 0.22 * (i % 3)) * u * TAU - T * (0.55 + 0.05 * (i % 2)), o = 1 - u, r = R * (Math.pow(o, 1.25) * (0.86 + 0.14 * Math.sin(T * 0.7 + i * 2 + u * 4)) + 0.035 * u), q = ss(0.72, 1, u), lean = h * (0.05 * u * u * Math.sin(T * 0.37 + u * 2.2) + 0.075 * q * Math.sin(q * 4.2 + i * 0.5 + T * 0.5)); return [x + r * Math.cos(a) + lean, foot - h * u * (0.84 + 0.16 * Math.sin(i * 2.4 + 1)) + r * tilt * Math.sin(a), Math.sin(a)]; };
    for (let i = 0; i < N; i++) { let P = at(i, 0); for (let k = 1; k <= n; k++) { const u = k / n, Q = at(i, u), z = (P[2] + Q[2]) / 2, run = 0.55 + 0.45 * Math.sin(u * 8 - T * 2.1 + i * 1.9), a = dim * (0.3 + 0.7 * run) * ss(0, 0.06, u) * Math.pow(1 - u, 0.55) * (0.62 + 0.38 * z); (z < 0 ? back : front).push([P, Q, Math.max(0.7, R * 0.075 * Math.pow(1 - u, 0.8)) * (0.85 + 0.25 * z), a]); P = Q; } }
    const strands = (L, white) => { c.lineCap = "round"; for (const [w, k, col] of [[4.2, 0.13, C], [1, 0.85, white ? "214,255,236" : C]]) for (const [P, Q, r, a] of L) { c.globalAlpha = Math.min(1, a * k); c.strokeStyle = "rgb(" + col + ")"; c.lineWidth = r * w; c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(Q[0], Q[1]); c.stroke(); } };
    c.save(); c.globalCompositeOperation = "lighter"; haze(x, foot, R * 2.3, R * 2.3 * tilt, C, 0.5 * dim); haze(x, foot - h * 0.2, R * 0.9, h * 0.34, C, 0.26 * dim); haze(x, foot - h * 0.5, R * 0.45, h * 0.42, C, 0.13 * dim); strands(back, false);
    const m = F * 2.3 / p.d; if (!V.abroad && m > 6 && p.d < 400) { const s = Math.min(m, h * 0.24), k = ss(6, 14, m) * dim; c.globalCompositeOperation = "source-over"; c.globalAlpha = 0.9 * k; c.fillStyle = "#071114"; c.beginPath(); [[-1.05, 0], [-0.98, 0.3], [-0.72, 0.42], [-0.66, 0.7], [-0.3, 0.8], [-0.12, 1], [0.22, 0.94], [0.34, 0.7], [0.66, 0.6], [0.78, 0.3], [1.06, 0.2], [1.08, 0]].forEach(([a, b], i) => c[i ? "lineTo" : "moveTo"](x + a * s, foot - b * s)); c.closePath(); c.fill(); c.globalCompositeOperation = "lighter"; for (const [a, b, q] of ROCK) { c.globalAlpha = k * (0.25 + 0.6 * q) * (0.75 + 0.25 * Math.sin(T * 0.9 + q * 40)); c.fillStyle = q > 0.6 ? "rgb(214,255,236)" : "rgb(132,190,176)"; const r = Math.max(0.7, s * 0.022 * (0.7 + q)); c.fillRect(x + a * s - r / 2, foot - b * s - r / 2, r, r); } }
    strands(front, true); haze(x, foot, R * 1.05, R * 1.05 * tilt, "236,255,246", 0.55 * dim);
    if (!calm) for (let i = 0; i < 12; i++) { const u = (T * (0.11 + 0.02 * (i % 3)) + i * 0.37) % 1, q = at(i % N, u), r = (1.1 + 1.6 * (1 - u)) * Math.max(1, h / 260); haze(q[0], q[1], r * 2.6, r * 2.6, "226,255,242", 0.9 * Math.sin(u * Math.PI) * dim); }
    c.restore(); c.globalAlpha = 1;
  }
  const door = () => { const l = K.lay(V.door[1], V.door[0]); return Object.assign(l, { e: l.e, n: l.n, lon: V.door[1], lat: V.door[0], name: PORTAL, sub: "Touch the light to cross to " + V.toname.split(", ")[1], ink: INK, k: "door", rank: 0, z: K.land.seen(l.e, l.n) + (V.abroad ? 1.5 : 6), h: 0.5, id: "door" }); };
  let gone = false; function cross(p) { if (gone) return; if (p.d > V.reach) { const a = { lon: p.lon, lat: p.lat, name: PORTAL, ink: INK, k: "door", rank: 0, d: p.d, az: p.az, id: "doorway", h: 0.5, near: V.abroad ? 60 : 1400, text: () => "" }; K.lead(a); return; } leave(); }
  /* Back goes to this island's map, which has the bar at its foot, as Back does in Second sight here (James, 1 January 2027, 15:20: "There's no way for me to get to the map or anything else") */
  const back = () => { location.href = V.map || "index.html"; };
  function leave() { gone = true; try { const S = K.S, c = Math.cos(S.me.lat * RAD); sessionStorage.setItem("hi-was", JSON.stringify({ id: V.id, lat: S.me.lat + K.C_[1] / 111195, lon: S.me.lon + K.C_[0] / (111195 * c), face: S.look.az, tilt: S.look.el, up: $("#up").value, far: $("#far").value })); } catch (e) { /* no storage */ } document.body.classList.remove("here"); K.S.on && setTimeout(() => { location.href = "crossing.html?from=" + V.id + "&by=sight"; }, 650); }

  /* ---------- what only this place has ---------- */
  /* Mount Fuji is further off than the ground goes, so it's a picture of the real mountain in lights, made by tools/fuji.py. It's drawn in strips, each cut off where the hills in front of it stand */
  const FUJI = V.fuji ? Object.assign(new Image(), { src: "img/visit/fuji.webp" }) : null, FZ = { az0: 256, az1: 295, top: 11.5 };
  function far(c, to, px, v, F, W, H) {
    if (!FUJI || !FUJI.naturalWidth || K.land.level() === 0) return; rise += (1 - rise) * 0.012; const N = 52, iw = FUJI.naturalWidth, ih = FUJI.naturalHeight; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.8 * rise;
    for (let i = 0; i < N; i++) { const a0 = FZ.az0 + (FZ.az1 - FZ.az0) * i / N, a = a0 * RAD, rim = Math.atan(K.land.rim(a0)) / RAD, low = clamp(rim + 0.1, 0, FZ.top); if (low >= FZ.top) continue; const at = (az, el) => { const r = az * RAD, e = el * RAD; return to(1e5 * Math.sin(r) * Math.cos(e), 1e5 * Math.cos(r) * Math.cos(e), 1e5 * Math.sin(e)); }, A = at(a0, FZ.top), B = at(a0 + (FZ.az1 - FZ.az0) / N, FZ.top), C = at(a0, low); if (A[2] < 1e4 || B[2] < 1e4 || C[2] < 1e4) continue; const p = px(A), q = px(B), r = px(C); if (q[0] < 0 || p[0] > W || r[1] < 0) continue; const sh = ih * (1 - low / FZ.top); c.drawImage(FUJI, iw * i / N, 0, iw / N, sh, p[0], p[1], q[0] - p[0] + 0.6, r[1] - p[1]); } c.restore();
  }
  /* the bridge's own timbers, the pines of the avenue and the old woman's rock, in the same soft lights as the rest. Only what's close enough to make out */
  const LL = (la, lo) => [la, lo], POSTS = [[-13, -2], [-13, 0], [-13, 2], [-3, -2], [-3, 0], [-3, 2], [7, -2], [7, 0], [7, 2], [17, 1]], PINES = Array.from({ length: 44 }, (_, i) => { const u = (i >> 1) / 21, s = i % 2 ? 1 : -1, j = Math.sin(i * 7.3); return [35.3304 + 0.0076 * u + j * 2e-5, 139.39002 + 0.00106 * u + s * 6.5e-5, 8 + 3 * Math.sin(i * 3.1), j]; });
  function near(c, to, px, v, F, W, H, t, ez, haze) {
    if (!V.abroad || !K.S.me) return; const at = (e, n, z) => { const p = to(e, n, z - ez); return p[2] > 1.5 ? [...px(p), p[2]] : null; }, seen = (d, a, b) => ss(b, a, d), lie = (la, lo) => { const l = K.lay(lo, la); return [l.e - K.C_[0], l.n - K.C_[1]]; };
    { const [e0, n0] = lie(35.33211, 139.38428), d = Math.hypot(e0, n0); if (d < 420) { const k = seen(d, 260, 420); POSTS.forEach(([a, b], i) => { const e = e0 + b + a * 0.17, n = n0 + a, g = K.soil(e, n), h = 2.3 + 0.7 * Math.sin(i * 2.7); for (let j = 0; j < 9; j++) { const u = j / 8, p = at(e + 0.05 * Math.sin(i + u * 3), n, g + h * u); if (!p) return; const w = Math.max(1.1, F * 0.3 / p[2]); haze(p[0], p[1], w * 0.95, Math.max(1.2, F * h / 8 / p[2] * 0.9), "196,214,214", (0.34 + 0.1 * Math.sin(t * 0.5 + i + j)) * k * (0.45 + 0.55 * u)); } const p = at(e, n, g); if (p) haze(p[0], p[1], F * 1.1 / p[2], F * 0.16 / p[2], "130,176,196", 0.3 * k); }); } }
    { const [e1, n1] = lie(35.3342, 139.3905); if (Math.hypot(e1, n1) < 900) for (const [la, lo, h, j] of PINES) { const [e, n] = lie(la, lo), d = Math.hypot(e, n); if (d > 420 || d < 2.5) continue; const k = seen(d, 200, 420) * ss(2.5, 7, d), g = K.soil(e, n), q = at(e, n, g); if (!q || q[0] < -80 || q[0] > W + 80) continue; for (let i = 0; i < 7; i++) { const u = i / 6, p = at(e + j * 0.9 * Math.sin(u * 2.4), n, g + h * 0.72 * u); if (p) haze(p[0], p[1], Math.max(0.9, F * 0.16 / p[2]), F * h * 0.085 / p[2], "120,142,140", 0.24 * k); } for (let i = 0; i < 5; i++) { const p = at(e + j * 0.9 + 1.5 * Math.sin(i * 2.4 + j * 9), n + 1.1 * Math.cos(i * 1.9), g + h * (0.58 + 0.1 * i) + 0.06 * Math.sin(t * 0.7 + i + j * 5)); if (p) haze(p[0], p[1], F * (2.1 - 0.22 * i) / p[2], F * 0.5 / p[2], "116,164,146", 0.2 * k); } } }
    { const [e, n] = lie(35.30243, 139.41492), d = Math.hypot(e, n); if (d < 9000) { const k = seen(d, 5000, 9000), u = [n / d, -e / d], g = Math.max(K.soil(e, n), K.soil(0, 0)); for (const [o, h, w, a] of [[0, 15, 9, 1], [-16, 5, 6, 0.7], [20, 4, 7, 0.6]]) for (let i = 0; i < 15; i++) { const q = i / 14, p = at(e + u[0] * (o + 2.5 * q * q), n + u[1] * (o + 2.5 * q * q), g + h * q); if (p) haze(p[0], p[1], Math.max(0.9, F * w * (1 - 0.86 * q) * (0.9 + 0.12 * Math.sin(i * 2.3 + o)) / p[2]), Math.max(0.9, F * h * 0.075 / p[2]), "158,186,196", 0.4 * k * a); } } }
  }
  /* back from the other page with the browser’s own button: it’s still here, and dark */
  addEventListener("pageshow", (e) => { if (e.persisted) { gone = false; document.body.classList.add("here"); } });
  return { can: (k) => !!SIZE[k] /* one of the ghosts that are only here, which the minecart can stand beside its rails (js/veil-cart.js) */, wire, begin, go, step, eye, moved, walk, next, door, cross, leave, back, to, halt, face, drive, spin, slip, K: () => K, far, near, portal, G, been: BEEN };
})();
