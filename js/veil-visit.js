/* The Haunted Isles: going round a place from a chair, in Second sight (visit-chigasaki.html and visit-dover.html, made by tools/visit.py). A pilot, on the test site only. ADDING.md, "Going round from a chair".
   Somebody touches a light and is carried there low over the land, or touches the ground and goes that far. Nothing asks where they are. The pale green light with rings goes to the other end of the crossing.
   It's the same for every place: window.VISIT has what's different about this one. js/veil.js has the few hooks that call it, and none of them does anything on any other page. */
window.Visit = (function () {
  "use strict";
  const V = window.VISIT, RAD = Math.PI / 180, Q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  let K = null, up = null, rise = 0, calmed = false; const BEEN = new Set();
  /* G: the way they're going. on, how fast, which way and how far it was to begin with */
  const G = { on: false, v: 0, long: 1, to: null, free: false, el: null, az: null, };
  const wire = (k) => { K = k; hold(); K.land.most = V.fine || 15; K.land.strip = !!V.abroad; K.land.slid = (h) => { if (up != null) up -= h; }; };

  /* ---------- arriving ---------- */
  function begin() {
    const S = K.S, P = K.data().g.places, p = Q.get("go") && P.find((x) => x.id === Q.get("go")); let at = { lat: V.stand[0], lon: V.stand[1], face: V.face, tilt: V.tilt };
    if (p) { const a = 200 * RAD, m = (p.near || 12) + 150; at = { lat: p.lat + m * Math.cos(a) / 111195, lon: p.lon + m * Math.sin(a) / (111195 * Math.cos(p.lat * RAD)), face: Q.get("face") == null ? 20 : +Q.get("face"), tilt: -2 }; }
    /* back from the portal's page without having crossed: where they were, facing the way they were */
    let was_ = null; if (Q.has("back")) try { was_ = JSON.parse(sessionStorage.getItem("hi-was")); if (was_ && was_.id === V.id) at = was_; else was_ = null; } catch (e) { was_ = null; }
    $("#far").value = V.far || 14; $("#up").value = V.up || 30; if (was_) { $("#far").value = was_.far; $("#up").value = was_.up; } $("#up").oninput(); K.far(); S.nocam = true; ask(); K.begin(at); if (p) if (!Q.has("face")) setTimeout(() => S.on && K.lead(K.goal(p)), 1800);
    setTimeout(() => document.body.classList.add("here"), 500); setTimeout(() => { for (const k of ["chartlib", "edgelib"]) Later.get(k).catch(() => {}); }, 900); setTimeout(ghosts, 3500);
    if (Q.has("try")) document.head.append(Object.assign(document.createElement("script"), { src: "js/veil-try.js" }));   /* a strip for finding what a phone struggles with: test site only */
  }
  /* ---------- the phone is their head, and a finger moves them ----------
     James, 1 January 2027, 21:52: "the accelerometer for the phone doesn't work in Chigasaki, so you can't move it around and see around you, which you absolutely need", and 22:40: "From a ux pov... we should agree how we handle this". Turning or tipping the phone looks round, up and down, as it does out there. A finger sideways swings them round, which somebody in a chair needs, and a finger up or down is how high they are. With no motion to go by, a finger has to do the looking, and two fingers up or down are the height (js/veil.js).
     What's different from a chair is where "level" and "ahead" are. Out there they're the real ones. Here they're however the phone was being held, so that somebody lying in bed with it over their head sees the hills and not the ground. So only the change counts, from one moment to the next, and leaning to one side doesn't tip the land over */
  const T = { h: null, p: null, dh: 0, dp: 0, at: -9e9, asked: false, no: false, by: 0 };
  function feel(e) {
    if (e.alpha == null || e.beta == null || !K) return; const A = K.axes(K.qe(e.alpha, e.beta, e.gamma)), o = ((screen.orientation && screen.orientation.angle != null ? screen.orientation.angle : window.orientation) || 0) * RAD, u = A.u.map((x, i) => x * Math.cos(o) + A.r[i] * Math.sin(o)), f = A.f;
    /* which way it faces. Held up, that's the back of it. Tipped down towards the floor or up over their head, it's more and more the top of it, so it never spins round as it goes through flat */
    const x = f[0] - f[2] * u[0], y = f[1] - f[2] * u[1], m = Math.hypot(x, y) || 1, h = Math.atan2(x, y) / RAD, p = Math.atan2(f[2], (f[0] * x + f[1] * y) / m) / RAD, now = performance.now();
    if (T.h != null && now - T.at < 600) { const a = K.wrap(h - T.h), b = K.wrap(p - T.p); if (Math.abs(a) < 35 && Math.abs(b) < 35) { T.dh += a; T.dp += b; } } T.h = h; T.p = p; T.at = now;
  }
  const sensing = () => performance.now() - T.at < 1500;
  /* an iPhone only answers from a touch, so it's asked at the first one. If it has said yes already on this visit to the site, it says so at once and nobody's asked again. After a no, it isn't asked again */
  function ask() { const D = window.DeviceOrientationEvent; removeEventListener("deviceorientation", feel); addEventListener("deviceorientation", feel); if (!D || !D.requestPermission) return; const go = () => D.requestPermission(); go().then((r) => { if (r === "granted") T.asked = true; }).catch(() => {}); const tap_ = () => { if (T.asked || T.no) return off_(); go().then((r) => { T.asked = r === "granted"; T.no = !T.asked; }).catch(() => {}); off_(); }, off_ = () => ["touchend", "click"].forEach((k) => removeEventListener(k, tap_, true)); ["touchend", "click"].forEach((k) => addEventListener(k, tap_, true)); }
  const hold = () => { document.addEventListener("visibilitychange", () => { T.h = null; T.dh = T.dp = 0; }); };
  function look(dt) {
    if (!T.dh && !T.dp) return; if (K.riding()) { T.dh = T.dp = 0; return; } const S = K.S, k = 1 - Math.exp(-dt / 0.05), a = T.dh * k, b = T.dp * k; T.dh -= a; T.dp -= b; S.look.az = (S.look.az + a + 360) % 360; S.look.el = clamp(S.look.el + b, -80, 80);
    /* on the way somewhere the view comes round by itself, and a hand that isn't quite still mustn't stop it. Turning away on purpose does */
    if (G.at != null) G.at = (G.at + a + 360) % 360; if (G.el != null) G.el += b; if (G.on) { T.by += a; if (Math.abs(T.by) > 24) G.turn = false; } else T.by = 0;
  }

  /* ---------- the edge ---------- as far as they can go, for each degree round the portal. It's well past everything there is to see in that direction, so nothing's out of reach, and nearer where there's nothing. James, 1 January 2027, 15:22: "it stops you going any further", and 22:49, the mist (js/veil-edge.js) */
  let RIM = null; const MI = 1609.344; function edge() {
    if (RIM) return RIM; const k = Math.cos(V.door[0] * RAD), low = (V.rim || 2) * MI, P = K.data().g.places.map((p) => { const e = (p.lon - V.door[1]) * 111195 * k, n = (p.lat - V.door[0]) * 111195; return [Math.atan2(e, n) / RAD, Math.hypot(e, n) + 0.6 * MI]; }), A = Array.from({ length: 360 }, (_, a) => P.reduce((m, [b, d]) => Math.max(m, low + (d - low) * ss(58, 16, Math.abs(K.wrap(a - b)))), low));
    return (RIM = A.map((_, a) => { let t = 0; for (let j = -7; j < 8; j++) t += A[(a + j + 360) % 360]; return Math.max(t / 15, A[a] - 0.25 * MI) * (1 + 0.025 * Math.sin(a * 0.21) + 0.02 * Math.sin(a * 0.087 + 1)); }));
  }
  /* where they are, in metres from the portal, and how far it is to the edge from there or from a little further on */
  const out = () => { const l = K.lay(V.door[1], V.door[0]); return [K.C_[0] - l.e, K.C_[1] - l.n]; }, room = (e = 0, n = 0) => { const [x, y] = out(), X = x + e, Y = y + n, a = (Math.atan2(X, Y) / RAD + 360) % 360, R = edge(), i = a | 0; return R[i] + (R[(i + 1) % 360] - R[i]) * (a - i) - Math.hypot(X, Y); };
  const WALL = 45, barred = () => K.hush("The mist is too thick here. You can\u2019t go any further this way.");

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
    G0.draw = (c, k, x, y, h, t, a, o) => { if (k === "wheels") return wheels(c, x, y, h, t, a, o || {}); if (!SIZE[k]) return old(c, k, x, y, h, t, a, o); last = k; bring(k); const H = h * SIZE[k], q = { most: (o || {}).most, fixed: (o || {}).calm, ground: (o || {}).tint || "rice", ...(o && o.road ? { road: o.road, key: k + "-road" } : {}) }; const E = k === "serpent" ? window.GhostSerpent : window[LIBS[k] ? "GhostsJapan" : "GhostsFolk"]; if (!E) return 0; c.save(); k === "serpent" ? E.draw(c, x, y, H, t, a, q) : E.draw(c, k, x, y, H, t, a, q); c.restore(); return 0; };
    G0.wake = () => { if (RM) RM.call = true; const E = last && window[LIBS[last] ? "GhostsJapan" : "GhostsFolk"]; if (last && last !== "serpent" && E && E.call) E.call(last); return wake(); };
    G0.wide = (k) => (SIZE[k] ? (WIDE[k] || 0.4) * SIZE[k] : wide(k)); const R = window.Reading, of = R.of, FORM = { fox: ["Beast", 6, "bestial"], whitefox: ["Beast", 6, "bestial"], serpent: ["Beast", 6, "bestial"], kappa: ["Elemental", 7, "elemental"], fiveheads: ["Elemental", 7, "elemental"], lanterns: ["Mass form", 5, "mass-form"], warriors: ["Mass form", 5, "mass-form"], guards: ["Mass form", 5, "mass-form"], wheels: ["Formless", 1, "formless"] };
    R.of = (w, g) => { const r = of(w, g), f = w && FORM[w[0]]; if (r && f) { r.form = f[0]; if (r.type) { r.top = r.top.replace(/^Class \d \S+/, "Class " + f[1] + " " + f[2]); r.type = r.type && f[1]; } else r.top = f[0]; } return r; }; }

  /* ---------- a beast that goes somewhere ---------- The fox comes in over the real land from one side or the other, stops somewhere near its place, looks, and goes off into the dark, and it's a while before it's back, by another way. It's a spot on the ground in metres from the place, so its size and where it stands come by themselves. It waits while it's being scanned and while its tag is up, and if somebody presses Scan when it's away it comes at once.
     x is to the right of the line from them to the place, and y is beyond it */
  const ROAM = { fox: 2, whitefox: 1.7 }, UNIT = 1.85; let RM = null; const any = (a, b) => a + (b - a) * Math.random();
  function roam(a, l, busy) {
    const k = (K.kind(a) || [])[0]; if (!ROAM[k] || K.calm || a.test || a.p0) { RM = null; return null; } const now = performance.now() / 1000, v = K.shot().V; if (!v) return null;
    const u = [l.e / l.d, l.n / l.d], at = (x, y, more) => ({ e: u[1] * x + u[0] * y, n: -u[0] * x + u[1] * y, ...more }), side = () => (Math.random() < 0.5 ? -1 : 1);
    if (!RM || RM.id !== a.gid) { const s = side(); RM = { id: a.gid, e: 0, n: 0, th: Math.atan2(u[1] * s, -u[0] * s), v: 0, W: [], till: 0, on: 1, a: 1, was: now, look: 1.2, nod: 0, turn: 0, away: 0 }; }
    const g = RM, dt = Math.min(0.1, now - g.was); g.was = now; const white = k === "whitefox", come = (near) => { const s = side(), p = near ? at(s * 2.6, any(0, 1)) : Math.random() < 0.7 ? at(s * any(2, 6.5), any(13, 22)) : at(s * any(7, 11), any(0, 6)), to = at(near ? 0 : any(-0.9, 0.9), any(-1, near ? 0.5 : 2.5), { stop: any(7, 15) }); Object.assign(g, { e: p.e, n: p.n, th: Math.atan2(to.e - p.e, to.n - p.n), v: 0.8, on: 1, a: 0, quick: near, away: 0, till: 0, W: !near && Math.random() < 0.35 ? [{ e: p.e + (to.e - p.e) * 0.45, n: p.n + (to.n - p.n) * 0.45 + any(-0.8, 0.8), stop: any(1.2, 3) }, to] : [to] }); };
    if (l.d > 60) { g.till = 0; return Object.assign(g, { road: { on: 1, v: 0, sx: Math.sin(g.th) * v.r[0] + Math.cos(g.th) * v.r[1], look: 1.2, nod: 0 } }); }   /* from far off it's standing there */
    if (g.call) { g.call = false; if (g.away || !g.on) come(true); else if (Math.hypot(g.e, g.n) > 4) { const q = at(any(-1, 1), any(-0.5, 1), { stop: 9 }); g.W = [q]; g.till = 0; } }
    if (g.away) { if (now > g.away) come(false); else return g; }
    const P = g.W[0];
    if (!P) { if (!g.till) g.till = now + (l.d < 14 ? any(15, 22) : 9); if (busy) g.till = Math.max(g.till, now + 7); }
    if (g.till && now > g.till) { g.till = 0; if (P) g.W.shift(); if (!g.W.length) { /* and away. Mostly on the way it was facing already */ const s = (Math.sin(g.th) * u[1] - Math.cos(g.th) * u[0] < 0 ? -1 : 1) * (Math.random() < 0.85 ? 1 : -1), off = Math.random() < 0.75 ? at(s * any(2.5, 7), any(15, 26), { off: 1 }) : at(s * any(12, 18), any(3, 10), { off: 1 }); g.W = Math.random() < 0.4 ? [at(s * any(1, 2.2), any(3, 6), { stop: any(1.5, 3) }), off] : [off]; } }
    const Q = g.W[0], x = Q ? Q.e - g.e : 0, y = Q ? Q.n - g.n : 0, m = Math.hypot(x, y); let want = 0;
    if (Q && !g.till && !busy) { want = Q.off ? 2.5 : Q.stop ? Math.min(ROAM[k], 0.3 + m * 0.8) : ROAM[k]; if (m < 0.35) { if (Q.off) { g.away = now + any(8, 18); g.v = 0; return g; } if (Q.stop) g.till = now + Q.stop; else g.W.shift(); want = 0; } if (Q.off && m < 8) g.on = 0; }
    g.v += clamp(want - g.v, -3.2 * dt, 1.7 * dt); if (g.v < 0.03) g.v = 0; if (Q && g.v > 0.05) g.th += clamp(K.wrap((Math.atan2(x, y) - g.th) / RAD) * RAD * 3.5, -2.6, 2.6) * dt;
    g.e += Math.sin(g.th) * g.v * dt; g.n += Math.cos(g.th) * g.v * dt; g.a += ((Q && Q.off && m < 2.5 ? 0 : 1) - g.a) * Math.min(1, dt * 1.6);
    /* where it's looking. Standing, it looks at you more than anywhere, and the white one never puts its nose down */
    if (now > g.turn) { g.turn = now + any(2, 5.5); const r = Math.random(); g.look = r < (white ? 0.85 : 0.5) ? any(1.1, 1.35) : r < 0.75 ? any(-0.1, 0.5) : 0.1; g.nod = !white && r > 0.75 ? -1.05 : any(-0.04, 0.08); }
    const go = g.v > 0.35; g.road = { on: g.on, quick: g.quick, v: g.v / (UNIT * SIZE[k]), sx: Math.sin(g.th) * v.r[0] + Math.cos(g.th) * v.r[1], look: busy ? 1.25 : go ? (g.turn - now < 1.1 ? 0.7 : 0.06) : g.look, nod: busy || go ? 0.03 : g.nod }; return g;
  }

  /* ---------- travelling ---------- */
  const stop_ = (a) => a.near || (K.kind(a) ? 9 : 15);
  /* to whatever js/veil.js has just been told to lead them to */
  function go() { const a = K.aim(); if (!a || a.test) return; a.nopath = false; BEEN.add(a.gid || a.name); const k = (K.kind(a) || [])[0]; if (SIZE[k]) bring(k); set(false); }
  function set(free, e, n) { const S = K.S; G.free = free; G.cap = 0;/* kept as a place on the earth, because the land is laid out again round them every couple of hundred yards and a spot measured from the old middle was then somewhere else: they never got there */ G.to = free ? { lat: S.me.lat + (n + K.C_[1]) / 111195, lon: S.me.lon + (e + K.C_[0]) / (111195 * Math.cos(S.me.lat * RAD)) } : null; const t = target(); if (!t || (!free && t.d <= stop_(K.aim()) + 2)) { if (t && !free) { lower(); face(t.az); } return; } if (free) lift(); T.by = 0; G.on = true; if (!free) G.v = 0; G.long = t.d; G.az = S.look.az; G.el = S.look.el; G.turn = true; G.at = S.look.az; G.hold = 0; if (K.calm) { jump(t); } }
  function target() { if (G.free) { const l = K.lay(G.to.lon, G.to.lat), e = l.e - K.C_[0], n = l.n - K.C_[1]; return { e, n, d: Math.hypot(e, n), az: Math.atan2(e, n) / RAD }; } const a = K.aim(); if (!a) return null; const l = K.lay(a.lon, a.lat), e = l.e - K.C_[0], n = l.n - K.C_[1]; return { e, n, d: Math.hypot(e, n), az: Math.atan2(e, n) / RAD }; }
  const face = (az) => { G.only = az; };
  /* for somebody whose phone is set to less movement: it goes dark and they're there */
  function jump(t) { const B = document.body.classList; B.remove("here"); G.on = false; setTimeout(() => { const s = G.free ? 0 : stop_(K.aim() || {}); let m = Math.max(0, t.d - s); if (G.free && room(t.e, t.n) < WALL) { while (m > 0 && room(t.e / t.d * m, t.n / t.d * m) < WALL) m -= 10; m = Math.max(0, m); barred(); } for (const [i, x] of [[0, t.e], [1, t.n]]) { K.C_[i] += x / t.d * m; K.T_[i] = K.C_[i]; } K.relay(); K.S.look.az = (t.az + 360) % 360; up = null; if (!G.free) lower(); B.add("here"); }, 700); }
  function end_() { G.on = false; G.v = 0; G.still = G.turn && !G.free ? 6 : 0; G.el = K.S.look.el; if (K.S.fast) K.S.fast = false; if (!G.free) lower(); K.relay(); }
  /* ---------- how high they are is what the dial says, always ---------- by a ghost they've come down to its height, and the dial says so. It used to go on saying what they'd been at before, and Stop flew them straight back up to it, with the ghost a speck under them (James, 1 January 2027, 21:48: "when you scan it and press stop, it just jumps and you can't see the ghost anymore"). high: where the dial was, for when they set off over the land again, unless they've changed it since */
  let high = null, lowd = 0; const set_ = (v) => { const b = $("#up"); b.value = v; b.oninput(); K.dials(); }, lower = () => { const a = K.aim(), m = (a && a.hi) || 0, v = m > 2 ? 100 * Math.log(m / 2) / Math.log(150) : 0; if (high == null || Math.abs(+$("#up").value - lowd) > 0.5) high = +$("#up").value; lowd = v; set_(v); }, lift = () => { if (high != null && Math.abs(+$("#up").value - lowd) < 0.5) set_(Math.max(high, 30)); high = null; };
  /* close to, they look at the thing itself, wherever it stands */
  const tilt = (t) => { const a = K.aim(), k = a && (K.kind(a) || [])[0]; return G.free || !a ? 0 : clamp(Math.atan2(K.soil(t.e, t.n) + (a.up || 0) + (k ? 1.1 * (SIZE[k] || 1) : 2) - (up || 0), t.d) / RAD, -24, 20); };
  function step(dt) {
    look(dt); const S = K.S; if (G.only != null && !G.on) { const d = K.wrap(G.only - S.look.az); S.look.az += d * Math.min(1, dt * 2.2); if (Math.abs(d) < 1) G.only = null; } if (!G.on) { /* they've just got there, and are still coming down to their own height */ if (G.still > 0) { G.still -= dt; const t = target(); if (!t || Math.abs(S.look.el - G.el) > 0.3 || Math.abs(K.wrap(S.look.az - G.at)) > 0.3) G.still = 0; else S.look.el += (tilt(t) - S.look.el) * Math.min(1, dt * 1.6); G.el = S.look.el; G.at = S.look.az; } return; } const t = target(); if (!t) return end_();
    /* the view comes round to the way they're going, unless they've turned it themselves since */
    if (Math.abs(K.wrap(S.look.az - G.at)) > 0.6) G.turn = false; const off = K.wrap(t.az - S.look.az); if (G.turn && t.d > 3) { S.look.az = (S.look.az + clamp(off * (G.free ? 3 : 1.9), -110, 110) * dt + 360) % 360; if (!G.free) S.look.el += ((t.d < 90 || (K.aim() || {}).near > 90 && t.d < 300 ? tilt(t) : -3.5) - S.look.el) * Math.min(1, dt * 1.2); } G.at = S.look.az;
    const s = G.free ? 0 : stop_(K.aim()), left = t.d - s; if (left < 0.35) return end_(); G.hold += dt;
    /* quicker the further it is: four seconds or so for next door and about twelve for the next town. It starts once they're nearly facing it, and runs out softly */
    /* to somewhere they've touched it's off at once: about three seconds to the next hill */
    if (G.free) { const most = clamp(G.long / 2.2, 22, 420); G.v += clamp(Math.min(most, 2.4 * left + 1) - G.v, -most * 5 * dt, most * 4 * dt); G.v = Math.min(G.v, left / Math.max(dt, 0.02)); }
    else { const most = Math.min(G.cap || 1e9, clamp(G.long / 5.2, 7, 430)), want = Math.min(most, 1.15 * left + 0.5) * (G.turn ? ss(75, 18, Math.abs(off)) : 1) * ss(0, 1.1, G.hold); G.v += clamp(want - G.v, -most * 2.2 * dt, most * 0.75 * dt); G.v = Math.min(G.v, left / Math.max(dt, 0.02)); } S.fast = G.v > 26; const m = G.v * dt; if (G.free) { const q = room(t.e / t.d * m, t.n / t.d * m); if (q < WALL && q < room()) { end_(); return barred(); } if (q < 500) G.v = Math.min(G.v, Math.max(8, q * 0.9)); /* slower and slower into the mist */ } for (const [i, x] of [[0, t.e], [1, t.n]]) { K.C_[i] += x / t.d * m; K.T_[i] = K.C_[i]; }
  }
  /* how high they are. It follows the land softly, looks ahead for what's coming, and comes down to somebody's own height beside a ghost. up is kept from the land's own zero, which changes when it's laid out again */
  let was = 0; function eye() {
    off = 0;    const S = K.S, now = performance.now(), dt = Math.min(0.1, (now - was) / 1000 || 0.016); was = now; const a = K.aim(), g0 = K.land.drawn(0, 0); let want, g = g0, low = g0;
    if (G.on) { const t = target(), d = t ? t.d : 0, u = t && t.d ? [t.e / t.d, t.n / t.d] : [0, 0]; for (const q of [0.12, 0.3, 0.6, 1, 1.5, 2.1]) { const m = Math.min(d, G.v * q), h = K.land.drawn(u[0] * m, u[1] * m); g = Math.max(g, h); if (q < 0.2) low = Math.max(low, h); } want = g + 1.7 + (G.free ? S.up : Math.min(G.long * 0.045, 95, Math.max((K.aim() && K.aim().hi) || 0, (d - 26) * 0.16))); }
    else want = g0 + 1.7 + S.up;
    if (up == null) up = g0 + 2.6; /* up and over a hill, never through it: quicker to rise than to sink, and never below what's just ahead */ up += (want - up) * (1 - Math.exp(-dt * (G.on ? want > up ? 5.5 : 2.2 : 1.1))); return (up = Math.max(up, low + 1.3));
  }
  /* slip: how much the land's own zero moved in the middle of a picture. That picture has worked out its height already, and was drawn from tens of yards too low or too high (James, 1 January 2027, 20:30: "it keeps glitching out") */
  let off = 0; const slip = () => off, moved = (h) => { off += h; if (up != null) up -= h; };
  /* a touch on the ground takes them to the very spot that was touched, as far as a mile off, and a touch just over the top of a hill goes to the top. James, 1 January 2027, 21:38: "I just point to a hill and it takes me to it. That seems to actually work way better than the radar". A line is run out from the eye until it meets the land */
  const FAR = 9000, MOST = 1600 /* a mile at a touch, or a touch on the skyline ends up in the next town */; function walk(x, y) {
    const s = K.shot(), S = K.S, v = s.V, W = K.W(), H = K.H(); if (!v || !S.me || !G.on && K.aim() && K.aim().d < 40 && y < H * 0.5) return false; const a = (x - W / 2) / s.F, b = (H / 2 - y) / s.F, d = v.f.map((q, i) => q + a * v.r[i] + b * v.u[i]), flat = Math.hypot(d[0], d[1]), e = d[0] / flat, n = d[1] / flat, k = d[2] / flat; if (flat < 0.05) return false; let m = 0, top = -9, crest = 0;
    for (let q = 3; q < FAR; q += Math.max(1.5, q * 0.012)) { const t = (K.land.seen(e * q, n * q) + K.land.lift(q) - s.z) / q; if (t >= k) { m = q; break; } if (t > top) { top = t; crest = q; } }
    if (!m) { if (k - top > 0.05) return false; m = crest; } m = clamp(m, 4, MOST); if (K.aim()) K.leave(); set(true, e * m, n * m); return true; }
  /* the nearest ghost they haven't been to, and only a ghost (ghostly in js/veil.js). At Dover it goes round its own stops first */
  function next() {
    const D = K.data(), S = K.S, here = K.aim(); let P = D.g.places.filter((p) => !BEEN.has(p.id) && !(here && here.gid === p.id)); P = P.filter((p) => K.ghostly(p)); if (V.stops) { const q = P.filter((p) => V.stops.includes(p.id)); if (q.length) P = q; } if (!P.length) { BEEN.clear(); return K.hush("You\u2019ve been to all of them. The lights are still there if you want to go back."); }
    const b = P.map((p) => ({ p, d: K.lay(p.lon, p.lat).d })).sort((x, y) => x.d - y.d)[0]; K.lead(K.goal(b.p));
  }

  /* ---------- the light that goes to the other end ---------- */
  /* its name is in the colour of its own light, so that it's never taken for a place (James, 1 January 2027, 15:22 and 16:57) */
  const PORTAL = "Portal to " + V.toname.split(", ")[0], INK = "#aef7d2";
  const door = () => { const l = K.lay(V.door[1], V.door[0]); return Object.assign(l, { e: l.e, n: l.n, lon: V.door[1], lat: V.door[0], name: PORTAL, sub: "Go to the portal" /* what a touch does here. Only the crossing's own screen says "Cross to" (James, 2 January 2027, 07:43: "is it not just go to portal or something simple like that?") */, ink: INK, k: "door", rank: 0, z: K.land.seen(l.e, l.n) + 0.3 /* on the ground. It was 6 metres up at Dover, and hung in the sky over anybody at the stone */, h: 0.5, id: "door" }); };
  let gone = false; function cross() { if (!gone) leave(); }   /* from however far off. Over 260 metres away it used to set off on a journey to the portal as if it were a ghost, with the sound, Stop and a second set of rings, and after Stop a touch anywhere near the middle set it off again (James, 2 January 2027, 08:05) */
  /* Back goes to this island's map, which has the bar at its foot, as Back does in Second sight here (James, 1 January 2027, 15:20: "There's no way for me to get to the map or anything else") */
  const back = () => { location.href = V.map || "index.html"; };
  function leave() { gone = true; try { const S = K.S, c = Math.cos(S.me.lat * RAD); sessionStorage.setItem("hi-was", JSON.stringify({ id: V.id, lat: S.me.lat + K.C_[1] / 111195, lon: S.me.lon + K.C_[0] / (111195 * c), face: S.look.az, tilt: S.look.el, up: $("#up").value, far: $("#far").value })); } catch (e) { /* no storage */ } document.body.classList.remove("here"); K.S.on && setTimeout(() => { location.href = "crossing.html?from=" + V.id + "&by=sight"; }, 650); }

  /* ---------- what only this place has ---------- */
  /* Mount Fuji is further off than the ground goes, so it's a picture of the real mountain in lights, made by tools/fuji.py. It's drawn in strips, each cut off where the hills in front of it stand */
  const FUJI = V.fuji ? Object.assign(new Image(), { src: "img/visit/fuji.webp" }) : null, FZ = { az0: 256, az1: 295, top: 11.5 };
  function far(c, to, px, v, F, W, H) {
    if (!FUJI || !FUJI.naturalWidth || K.land.level() === 0) return; rise += (1 - rise) * 0.012; const N = 52, D = c.getTransform().a || 1, snap = (x) => Math.round(x * D) / D; /* each strip starts on the very dot where the last one stopped. They overlapped by half a dot, and where they did it was twice as bright */ let foot = 0; for (let i = 0; i <= N; i++) foot = Math.min(foot, Math.atan(K.land.rim(FZ.az0 + (FZ.az1 - FZ.az0) * i / N)) / RAD - 0.15); foot = Math.max(-9, foot); /* from high up the hills in front lie below eye level, so the picture is drawn out to reach down behind them. A band of sky showed under the mountain (James, 1 January 2027, 15:41: "the mountains become disconnected to the land") */ const iw = FUJI.naturalWidth, ih = FUJI.naturalHeight; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.8 * rise;
    for (let i = 0; i < N; i++) { const a0 = FZ.az0 + (FZ.az1 - FZ.az0) * i / N, a = a0 * RAD, rim = Math.atan(K.land.rim(a0)) / RAD, low = clamp(rim + 0.1, foot, FZ.top); if (low >= FZ.top) continue; const at = (az, el) => { const r = az * RAD, e = el * RAD; return to(1e5 * Math.sin(r) * Math.cos(e), 1e5 * Math.cos(r) * Math.cos(e), 1e5 * Math.sin(e)); }, A = at(a0, FZ.top), B = at(a0 + (FZ.az1 - FZ.az0) / N, FZ.top), C = at(a0, low); if (A[2] < 1e4 || B[2] < 1e4 || C[2] < 1e4) continue; const p = px(A), q = px(B), r = px(C); if (q[0] < 0 || p[0] > W || r[1] < 0) continue; const sh = ih * (FZ.top - low) / (FZ.top - foot), x0 = snap(p[0]), x1 = snap(q[0]); if (x1 > x0) c.drawImage(FUJI, iw * i / N, 0, iw / N, sh, x0, p[1], x1 - x0, r[1] - p[1]); } c.restore();
  }
  /* the bridge's own timbers, the pines of the avenue and the old woman's rock, in the same soft lights as the rest. Only what's close enough to make out */
  const LL = (la, lo) => [la, lo], POSTS = [[-13, -2], [-13, 0], [-13, 2], [-3, -2], [-3, 0], [-3, 2], [7, -2], [7, 0], [7, 2], [17, 1]], PINES = Array.from({ length: 44 }, (_, i) => { const u = (i >> 1) / 21, s = i % 2 ? 1 : -1, j = Math.sin(i * 7.3); return [35.3304 + 0.0076 * u + j * 2e-5, 139.39002 + 0.00106 * u + s * 6.5e-5, 8 + 3 * Math.sin(i * 3.1), j]; });
  function near(c, to, px, v, F, W, H, t, ez, haze) {
    /* where they're going, while they're on the way: rings on the ground at the spot they touched */
    if (G.on && G.free && K.S.me) { const q = target(), p = q && to(q.e, q.n, K.land.seen(q.e, q.n) + K.land.lift(q.d) + 0.4 - ez); if (p && p[2] > 2) { const [x, y] = px(p), a = ss(3, 30, q.d), i = clamp((ez - K.land.seen(q.e, q.n)) / q.d, 0.16, 0.7); for (const o of [0, 0.5]) { const u = K.calm ? 0.5 : (t * 0.9 + o) % 1; K.flat(x, y, 6 + 20 * u, o * 3, 6.2832, 0.9 * (1 - u) * a, 1.5, "174,247,210", "236,255,246", t, o * 4, i); } haze(x, y, 9, 9 * Math.max(0.5, i), "226,255,242", 0.9 * a); } }
    if (window.Edge && K.S.me) Edge.draw(c, to, px, F, W, H, t, ez, K.land);
    if (!V.abroad || !K.S.me) return; const at = (e, n, z) => { const p = to(e, n, z - ez); return p[2] > 1.5 ? [...px(p), p[2]] : null; }, seen = (d, a, b) => ss(b, a, d), lie = (la, lo) => { const l = K.lay(lo, la); return [l.e - K.C_[0], l.n - K.C_[1]]; };
    { const [e0, n0] = lie(35.33211, 139.38428), d = Math.hypot(e0, n0); if (d < 420) { const k = seen(d, 260, 420); POSTS.forEach(([a, b], i) => { const e = e0 + b + a * 0.17, n = n0 + a, g = K.soil(e, n), h = 2.3 + 0.7 * Math.sin(i * 2.7); for (let j = 0; j < 9; j++) { const u = j / 8, p = at(e + 0.05 * Math.sin(i + u * 3), n, g + h * u); if (!p) return; const w = Math.max(1.1, F * 0.3 / p[2]); haze(p[0], p[1], w * 0.95, Math.max(1.2, F * h / 8 / p[2] * 0.9), "196,214,214", (0.34 + 0.1 * Math.sin(t * 0.5 + i + j)) * k * (0.45 + 0.55 * u)); } const p = at(e, n, g); if (p) haze(p[0], p[1], F * 1.1 / p[2], F * 0.16 / p[2], "130,176,196", 0.3 * k); }); } }
    { const [e1, n1] = lie(35.3342, 139.3905); if (Math.hypot(e1, n1) < 900) for (const [la, lo, h, j] of PINES) { const [e, n] = lie(la, lo), d = Math.hypot(e, n); if (d > 420 || d < 2.5) continue; const k = seen(d, 200, 420) * ss(2.5, 7, d), g = K.soil(e, n), q = at(e, n, g); if (!q || q[0] < -80 || q[0] > W + 80) continue; for (let i = 0; i < 7; i++) { const u = i / 6, p = at(e + j * 0.9 * Math.sin(u * 2.4), n, g + h * 0.72 * u); if (p) haze(p[0], p[1], Math.max(0.9, F * 0.16 / p[2]), F * h * 0.085 / p[2], "120,142,140", 0.24 * k); } for (let i = 0; i < 5; i++) { const p = at(e + j * 0.9 + 1.5 * Math.sin(i * 2.4 + j * 9), n + 1.1 * Math.cos(i * 1.9), g + h * (0.58 + 0.1 * i) + 0.06 * Math.sin(t * 0.7 + i + j * 5)); if (p) haze(p[0], p[1], F * (2.1 - 0.22 * i) / p[2], F * 0.5 / p[2], "116,164,146", 0.2 * k); } } }
    { const [e, n] = lie(35.30243, 139.41492), d = Math.hypot(e, n); if (d < 9000) { const k = seen(d, 5000, 9000), u = [n / d, -e / d], g = Math.max(K.soil(e, n), K.soil(0, 0)); for (const [o, h, w, a] of [[0, 15, 9, 1], [-16, 5, 6, 0.7], [20, 4, 7, 0.6]]) for (let i = 0; i < 15; i++) { const q = i / 14, p = at(e + u[0] * (o + 2.5 * q * q), n + u[1] * (o + 2.5 * q * q), g + h * q); if (p) haze(p[0], p[1], Math.max(0.9, F * w * (1 - 0.86 * q) * (0.9 + 0.12 * Math.sin(i * 2.3 + o)) / p[2]), Math.max(0.9, F * h * 0.075 / p[2]), "158,186,196", 0.4 * k * a); } } }
  }
  /* back from the other page with the browser’s own button: it’s still here, and dark */
  addEventListener("pageshow", (e) => { if (e.persisted) { gone = false; document.body.classList.add("here"); } });
  return { roam, target, edge, out, room, sensing, feel, lower, can: (k) => !!SIZE[k] /* one of the ghosts that are only here, which the minecart can stand beside its rails (js/veil-cart.js) */, wire, begin, go, step, eye, moved, walk, next, door, cross, leave, back, face, slip, K: () => K, far, near, G, been: BEEN };
})();
