/* The Haunted Isles: the minecart, the spirit guide's fourth game in Second sight. js/veil-pet.js fetches this when somebody opens Play, and js/veil-guide.js runs it while FET.at is "cart".
   James, 30 December 2026, 21:36: "maybe we could put him on a minecart and he could whiz around like a go-kart on ley lines and old roads and hollow lanes". 31 December, 09:02, of the first one, which was watched from where they stood: "camera fixed just back behind the cart's head... it's still third person, but you're following it as it turns round. So you're able to then adjust for the corners and push down for the dips when it goes down, and flick again when it's running out of steam and more sparks come out the back", and "it feels like the person's on the ride... We want to feel the speed of that ride and those corners". 09:03: "one of them could be like a stunt ride... a jump and it goes flying off, and at that point the camera stops following and the cart just shoots off... it can do loop-the-loops and things like that, and barrel rolls".
   So the whole view goes with the cart, hills, skyline and all (Veil.ride), and comes back to them when it's over. The rails start from where they stand and are laid over the real ground. The names are the real lines nearest to them.
   Distances are in metres: east, north, and up from the ground at their feet. */
window.GuideCart = function (X) {
  "use strict";
  const { G, M, clamp, smooth, drift, wrap, TAU, rustle, thump, growl, buzz } = X, $ = (s) => document.querySelector(s), R = Math.random, HOT = "255,170,84", MIST = "140,214,164", GRAV = 5.6;

  /* ---------- the lines ---------- each is a list of pieces, laid end to end from where the cart waits: [how long, how far it turns in degrees (right is more than nothing), how far it climbs], or {loop: how big}, {twist: how long}, or {lip: how long, up: how steep}. The way back to the start is worked out, so a ring always closes */
  const KINDS = {
    ley: { rgb: "255,214,120", any: "A ley line", say: "Long, straight and fast.", drag: 0.0009, rough: 0.1, side: "stone", P: [[34, 0, 0], [42, 0, 15], [10, 0, 0.4], [50, 0, -15], [26, 0, 5], [24, 0, -5], [80, 125, 1], [44, 0, 12], [46, 0, -12.6], [30, 0, 4], [28, 0, -4], [64, 70, 0]], home: [3, 7] },
    road: { rgb: "206,170,252", any: "An old road", say: "Sharp corners, and it\u2019s falling to bits.", drag: 0.0013, rough: 1, side: "post", P: [[26, 0, 1.5], [18, 0, -1.4], [40, 78, 0.4], [22, 0, 4], [20, 0, -4], [36, -62, 0], [16, 0, 2], [16, 0, -2], [44, 104, 0.5], [26, 0, 7], [28, 0, -7], [34, -48, 0], [46, 96, 0]], home: [5, 3.6] },
    trail: { rgb: "178,232,206", any: "A hollow way", say: "It twists and dips.", drag: 0.0011, rough: 0.35, side: "tree", P: [[22, 0, 0], [30, 52, 3], [32, -70, -2.6], [28, 30, 8], [32, 48, -8.4], [22, 0, 3], [40, 100, -3], [30, -56, 5], [32, 64, -5], [26, 0, 4], [28, 40, -4]], home: [3, 4] },
    stunt: { rgb: "255,142,82", any: "Stunt ride", say: "Loops, a barrel roll and a jump. The faster the cart is going when it leaves the end, the further it flies.", drag: 0.0006, rough: 0.15, side: "post", open: true, P: [[20, 0, 0], [46, 0, 19], [8, 0, 0.3], [52, 0, -18.8], [12, 0, 0], { loop: 6.5 }, [16, 0, 0], [44, 64, 1], [12, 0, 0], { twist: 34 }, [40, -58, -1], [12, 0, 0], { loop: 5 }, [14, 0, 0], [40, 0, 13], [46, 0, -13], [14, 0, 0], { lip: 24, up: 34 }] }
  };
  const DS = 0.5, D2R = Math.PI / 180, add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], turn3 = (v, ax, a) => { const c = Math.cos(a), s = Math.sin(a), d = dot(v, ax) * (1 - c), x = cross(ax, v); return [v[0] * c + x[0] * s + ax[0] * d, v[1] * c + x[1] * s + ax[1] * d, v[2] * c + x[2] * s + ax[2] * d]; };
  /* x is to the right of the way they were facing, y is away from them, z is up. A point every half metre: where it is, which way it goes, which way is up for the cart, how sharply it turns, and how steep it is */
  function lay(kind) {
    const K = KINDS[kind], S = []; let p = [-0.2, 5.4, 0.12], yaw = 0; const flat = () => [Math.sin(yaw), Math.cos(yaw), 0], put = (q) => S.push(Object.assign({ p: p.slice(), k: 0, roll: 0, tag: "" }, q)); put({});
    for (const q of K.P) {
      if (q.loop) { const n = Math.round(TAU * q.loop / DS), f0 = flat(), r0 = [f0[1], -f0[0], 0], o = p.slice(); for (let i = 1; i <= n; i++) { const a = i / n * TAU; p = add(add(add(o, f0, q.loop * Math.sin(a)), [0, 0, 1], q.loop * (1 - Math.cos(a))), r0, 2.6 * smooth(i / n)); put({ tag: "loop", f: add([f0[0] * Math.cos(a), f0[1] * Math.cos(a), 0], [0, 0, 1], Math.sin(a)), u: add([-f0[0] * Math.sin(a), -f0[1] * Math.sin(a), 0], [0, 0, 1], Math.cos(a)) }); } continue; }
      if (q.lip) { const n = Math.round(q.lip / DS); for (let i = 1; i <= n; i++) { const a = q.up * D2R * smooth(i / n / 0.85), f = flat(); p = add(p, [f[0] * Math.cos(a), f[1] * Math.cos(a), Math.sin(a)], DS); put({ tag: "lip" }); } continue; }
      const [long, by, up] = q.twist ? [q.twist, 0, 0] : q, n = Math.round(long / DS), z0 = p[2]; let was = p[2]; for (let i = 1; i <= n; i++) { const t = i / n, w = Math.min(1, t / 0.25, (1 - t) / 0.25) / 0.75, dy = by * D2R * w / n; yaw += dy; const z = z0 + up * smooth(t), f = flat(), dz = z - was, h = Math.sqrt(Math.max(0, DS * DS - dz * dz)); was = z; p = [p[0] + f[0] * h, p[1] + f[1] * h, z]; put({ roll: q.twist ? TAU * smooth(t) : 0, tag: q.twist ? "twist" : "" }); }
    }
    if (!K.open) { const a = p, b = S[0].p, f = flat(), c = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.25, n = 400, L = []; for (let i = 1; i <= n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2]; L.push([h[0] * a[0] + h[1] * c * f[0] + h[2] * b[0], h[0] * a[1] + h[1] * c * f[1] + h[2] * b[1] + h[3] * c, a[2] + (b[2] - a[2]) * smooth(t) + K.home[1] * Math.sin(Math.PI * K.home[0] * t) ** 2]); } let from = p; for (const q of L) { while (true) { const d = Math.hypot(q[0] - from[0], q[1] - from[1], q[2] - from[2]); if (d < DS) break; from = mix3(from, q, DS / d); p = from; put({}); } } if (Math.hypot(p[0] - b[0], p[1] - b[1]) < 0.3) S.pop(); }
    const N = S.length, at = (i) => (K.open ? S[clamp(i, 0, N - 1)] : S[(i % N + N) % N]); S.forEach((q, i) => { const a = at(i - 1).p, b = at(i + 1).p; if (!q.f) q.f = unit(add(b, a, -1)); });
    const Y = S.map((q) => Math.atan2(q.f[0], q.f[1])); let k = S.map((q, i) => (q.tag === "loop" ? 0 : wrap(Y[K.open ? Math.min(N - 1, i + 1) : (i + 1) % N] - Y[K.open ? Math.max(0, i - 1) : (i - 1 + N) % N]) / (2 * DS))); k = k.map((x, i) => (at(i).tag === "loop" || at(i + 1).tag === "loop" || at(i - 1).tag === "loop" ? 0 : x)); for (let z = 0; z < 4; z++) k = k.map((_, i) => { const a = K.open ? Math.max(0, i - 2) : (i - 2 + N) % N, b = K.open ? Math.min(N - 1, i + 2) : (i + 2) % N; return (k[a] + 2 * k[i] + k[b]) / 4; });
    S.forEach((q, i) => { q.k = k[i]; q.s = q.f[2]; if (!q.u) { const r = unit(cross(q.f, [0, 0, 1])), u = cross(r, q.f); q.u = turn3(u, q.f, clamp(q.k * 6.5, -0.42, 0.42) + q.roll); } });
    return { S, N, long: N * DS, open: !!K.open, at };
  }

  let at = "", t0 = 0, T = null, kind = "ley", names = null, O = { e: 0, n: 0 }, f0 = [0, 1], r0 = [1, 0], s = 0, v = 0, tip = 0, L = 0, dn = 0, laps = 0, best = 0, idle = 0, spin = 0, B = null, sparks = [], S = [], hold = null, box = null, shown = "", left = 0, dim = 1, off = null, turn = 0, grown = 0, rise = 0, who = "", calm_ = false, cam = null, on = 0, base = null, boosted = -9, burn = 0, pressed = -9, air = null, vz = 0, slowT = 0, told = 0, need_ = 0, dip_ = 0, glance = 0, wind = [], props = [], settled = -9, look_ = null, knocked = 0, tight = 0;

  /* ---------- where the rails really are ---------- the pieces turned the way they were facing, and laid over the land. The land under them is smoothed, or every molehill would be a jolt, and it's never let go underground */
  function settle(o) {
    settled = o.t; const n = T.N, g0 = o.soil(0, 0), E = T.S.map((q) => [r0[0] * q.p[0] + f0[0] * q.p[1], r0[1] * q.p[0] + f0[1] * q.p[1]]), H = E.map((q) => o.soil(q[0] + O.e, q[1] + O.n) - g0), I = [0]; for (const h of H) I.push(I[I.length - 1] + h); const w = 26, sm = H.map((h, i) => { const a = Math.max(0, i - w), b = Math.min(n, i + w + 1); return Math.max(h, (I[b] - I[a]) / (b - a)); }), J = [0]; for (const h of sm) J.push(J[J.length - 1] + h); const g1 = sm[0], sm2 = sm.map((h, i) => { const a = Math.max(0, i - 9), b = Math.min(n, i + 10); return (J[b] - J[a]) / (b - a); });
    const dir = (v) => [r0[0] * v[0] + f0[0] * v[1], r0[1] * v[0] + f0[1] * v[1], v[2]]; T.W = T.S.map((q, i) => ({ p: [E[i][0], E[i][1], sm2[i] + q.p[2]], f: dir(q.f), u: dir(q.u), k: q.k, g: H[i], tag: q.tag }));
    T.W.forEach((q, i) => { const a = T.W[T.open ? Math.max(0, i - 1) : (i - 1 + n) % n], b = T.W[T.open ? Math.min(n - 1, i + 1) : (i + 1) % n]; q.s = q.tag === "loop" ? q.f[2] : (b.p[2] - a.p[2]) / (DS * (T.open && (!i || i === n - 1) ? 1 : 2)); if (q.tag !== "loop") { q.f = unit(add(b.p, a.p, -1)); q.u = unit(add(q.u, q.f, -dot(q.u, q.f))); } });
  }
  /* the cart's own place at any distance along, in between the points */
  function frame(m) { const n = T.N, u = m / DS, i = Math.floor(u), k = u - i, w = (j) => T.W[T.open ? clamp(j, 0, n - 1) : ((j % n) + n) % n], a = w(i), b = w(i + 1), p = mix3(a.p, b.p, k); return { p: [p[0] + O.e, p[1] + O.n, p[2]], f: unit(mix3(a.f, b.f, k)), u: unit(mix3(a.u, b.u, k)), k: a.k + (b.k - a.k) * k, s: a.s + (b.s - a.s) * k, g: a.g, tag: a.tag }; }
  const sort = () => { const q = X.shares(); return Object.keys(q).reduce((a, b) => (q[b] > q[a] ? b : a)); }, rode = () => (X.p().ran = X.p().ran || {});

  /* ---------- which lines are near ---------- the closest of each kind, the closest of all first, and then the stunt ride */
  function look() {
    const N = ["ley", "road", "trail"].map((k) => { let b = null; for (const l of (window.Veil && Veil.lines()) || []) if (l.k === k && (!b || l.d < b.d)) b = l; return { k, n: b ? (b.n === "A hollow way" ? "The nearest hollow way" : b.n) : KINDS[k].any, d: b ? b.d : 1e9 }; }); N.sort((a, b) => a.d - b.d); N.push({ k: "stunt", n: KINDS.stunt.any, d: 0 }); return N;
  }
  function start(o) {
    const a = Math.atan2(o.V.f[0], o.V.f[1]); f0 = [Math.sin(a), Math.cos(a)]; r0 = [f0[1], -f0[0]]; O.e = O.n = 0; names = look(); kind = names[0].k; begin(o); document.body.classList.add("pt-kn"); hands();
    X.say("Flick up the screen to push him off. Tilt your phone to lean into the corners, and flick again whenever he slows down.");
  }
  function begin(o) { T = lay(kind); settle(o); at = "lay"; t0 = idle = o.t; s = v = tip = L = laps = 0; air = off = null; sparks = []; wind = []; grown = rise = 0; turn = 0; left = 0; dim = 1; on = 0; cam = null; best = rode()[kind] || 0; plant(); read(); rustle(1.6, 120, 380, 0.13); thump(90, 50, 0.6, 0.12, 0.9); }
  function another() { if (!waiting()) return; names.push(names.shift()); kind = names[0].k; begin(X.last()); X.say(names[0].n + ". " + KINDS[kind].say); }
  const waiting = () => at === "ready" || at === "board" || at === "lay" || at === "hop";

  /* ---------- their hands ---------- up the screen is a push, down the screen presses the cart down. A finger that's held still on one side leans that way, for anybody lying down or on a computer */
  function hands() {
    if (hands.on) return; hands.on = true; const c = $("#see"); c.addEventListener("pointerdown", (e) => { if (at) hold = { x: e.clientX, y: e.clientY, t: X.now() }; }); c.addEventListener("pointermove", (e) => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 26) hold = null; }); for (const k of ["pointerup", "pointercancel"]) addEventListener(k, () => (hold = null));
    addEventListener("keydown", (e) => { if (!X.riding()) return; if (e.key === "ArrowLeft") hands.k = -1; else if (e.key === "ArrowRight") hands.k = 1; else if (e.key === "ArrowUp") { if (!e.repeat) push(0.45); e.preventDefault(); } else if (e.key === "ArrowDown") { pressed = X.now(); e.preventDefault(); } }); addEventListener("keyup", (e) => { if (/^Arrow(Left|Right)$/.test(e.key)) hands.k = 0; });
  }
  const grab = (x, y) => { if (!at) return false; S = [[x, y, X.now()]]; return true; }, drag = (x, y) => { S.push([x, y, X.now()]); if (S.length > 24) S.shift(); };
  function drop() {
    const q = S, now = X.now(), b = q[q.length - 1]; S = []; if (!b || q.length < 2 || now - b[2] > 0.2) return; const a = q.find((z) => b[2] - z[2] < 0.12 && z !== b) || q[q.length - 2], d = Math.max(0.016, b[2] - a[2]), vy = (b[1] - a[1]) / d; idle = now; if (vy > 320) pressed = now; else if (vy < -260) push(Math.pow(clamp((-vy - 260) / 3300, 0, 1), 0.8));
  }
  /* power is from nothing to 1. A push on the move is on top of what he has, and can't be given again straight away */
  function push(p) {
    const t = X.now(); if (at === "ready") { at = "ride"; t0 = idle = slowT = t; v = 9 + 10 * p; laps = 0; who = sort(); base = null; shove(p); return; }
    if (at === "fly" && air && !air.flip && !air.land) { air.flip = 1e-4; rustle(0.5, 200, 700, 0.2); return; }
    if (at !== "ride" || t - boosted < 0.8) return; v = Math.min(33, v + 3 + 7 * p); slowT = t; shove(p);
  }
  function shove(p) { boosted = X.now(); burn = 0.5 + 0.5 * p; rustle(0.8, 180, 760, 0.2 + 0.14 * p); thump(130, 60, 0.28, 0.2 + 0.1 * p); buzz(20 + 30 * p); }

  /* ---------- sparks ---------- off the wheels, thrown back and up, and they fall and go out */
  function spark(k, side = 0) {
    if (!B || sparks.length > 170) return; const b = (side || (R() < 0.5 ? -1 : 1)) * 0.33, a = -0.4, q = add(add(add(B.p, B.f, a), B.r, b), B.u, 0.06), w = v * (0.35 + 0.4 * R()), d = add(add([B.f[0] * w, B.f[1] * w, B.f[2] * w], B.r, (R() - 0.5) * 3 + side * 1.2), B.u, (0.7 + 2.6 * R()) * k); sparks.push({ e: q[0], n: q[1], z: q[2], ve: d[0], vn: d[1], vz: d[2], g: B.g, t: X.now(), long: 0.3 + 0.55 * R(), r: 0.012 + 0.016 * R() });
  }

  /* ---------- once a frame ---------- what's drawn is where the cart was when the view was set, and then it's moved on and the view's set again, so the two never slip against each other */
  function controls(o) {
    const h = X.tip(), V = o.V0 || o.V, sure = Math.hypot(V.r[2], V.u[2]) > 0.45, deg = h != null ? h : sure ? -Math.atan2(V.r[2], V.u[2]) / D2R : 0; let w = Math.sign(deg) * clamp((Math.abs(deg) - 3) / 17, 0, 1); if (hold && o.t - hold.t > 0.13) w = hold.x < o.W / 2 ? -1 : 1; if (hands.k) w = hands.k; L += (w - L) * Math.min(1, o.dt * 7); if (Math.abs(w) > 0.3) idle = o.t;
    /* pressing down: a flick downwards, or the top of the phone tipped away */
    const el = Math.asin(clamp(V.f[2], -1, 1)) / D2R; if (base == null) base = el; base += (el - base) * Math.min(1, o.dt * 0.25); const to = Math.max(1 - smooth((o.t - pressed - 0.5) / 0.4), clamp((base - el - 6) / 9, 0, 1)); dn += (to - dn) * Math.min(1, o.dt * 9);
  }
  const seat = () => box;
  function run(o) {
    const { t, dt, V } = o; calm_ = !!o.calm; G.unled = t; who = who || sort(); controls(o); grown = Math.min(1, grown + dt / 1.5); rise = Math.min(1, rise + dt / 1.3); box = null; const size = 0.86 + 0.24 * clamp(X.L().size, 0.8, 1.5); if (at !== "ride" && at !== "fly" && t - settled > 2 && on <= 0) { settle(o); }
    if (at === "ride" || at === "ready" || at === "hop" || at === "board" || at === "lay") { const q = frame(s); spin += v * dt / 0.17; const up = -0.95 * (1 - smooth((rise - 0.35) / 0.6)); B = Object.assign({ r: unit(cross(q.f, q.u)), big: size, a: smooth((rise - 0.35) / 0.6), up }, q); }
    if (at === "lay") { if (rise > 0.75) { at = "board"; t0 = t; vz = 0; } step_to(o, 1.6); return true; }
    if (at === "board") { if (step_to(o, 0) < 0.9 || t - t0 > 7) { at = "hop"; t0 = t; off = { e: G.e, n: G.n }; rustle(0.3, 200, 420, 0.1); } return true; }
    if (at === "hop") { const u = clamp((t - t0) / 0.6, 0, 1), k = smooth(u); G.e = off.e + (B.p[0] - off.e) * k; G.n = off.n + (B.p[1] - off.n) * k; sit(o, [G.e, G.n, B.p[2] + 0.28 * size * k + 0.7 * Math.sin(u * Math.PI)], [0, 0, 1], 1); M.dip = 0.26 * k; M.la = M.ra = 0.7 * Math.sin(u * Math.PI); if (u >= 1) { at = "ready"; idle = t0 = t; who = sort(); thump(110, 58, 0.24, 0.2); rustle(0.2, 500, 240, 0.08); } return true; }
    if (at === "home") return home(o);
    if (at === "off") return thrown(o);
    if (at === "fly") return fly(o, size);
    if (at === "ready" && t - idle > 75) { X.stop(); return true; }
    if (at === "ride" && t - idle > 100) { X.stop(); return true; }

    /* what's on the screen now: him in the cart, leaning with it */
    const k_ = KINDS[kind], jolt = k_.rough * Math.min(1, v / 14) * (0.03 * drift(t * 23, 5) + 0.02 * drift(t * 39, 6)), roll = 0.24 * L * smooth(v / 6) - Math.sign(B.k || 1) * Math.max(0, tip) * 0.42 + jolt * 1.4; lean(B, roll); B.p = add(B.p, B.u, Math.max(0, jolt)); sit(o, add(B.p, B.u, 0.28 * size), B.u, 1); ride(o, size); read(); if (at === "ready") return true;

    /* and now on: speed first */
    on = Math.min(1, on + dt / 1.35); const q = B, slow = q.s > 0.05 ? 7.5 : 4; v += (-GRAV * q.s - v * v * k_.drag - 0.25) * dt + dn * (q.s < 0 ? -6.5 * q.s : -4 * q.s) * dt; if (v < slow) v += (slow - v) * Math.min(1, dt * 3); if (o.calm) v = Math.min(v, 14);
    if (t < boosted + 0.7) for (let i = 0; i < 1 + 4 * burn; i++) if (R() < dt * 70) spark(1.2);
    /* the corners. The harder it is and the faster he's going, the further he's thrown out of it. Leaning into it takes that off, and leaning the wrong way adds a little, but not as much, because everybody's late now and then */
    const w = Math.abs(q.k), sd = Math.sign(q.k) || 1, into = L * sd, pull = v * v * w * 0.072; tip += (clamp(w < 0.004 ? 0 : pull - (into > 0 ? 1.7 : 0.5) * into * smooth(w / 0.02), -0.4, 2.6) - tip) * Math.min(1, dt * 3.6); { let far = 0, fs = 1; for (const m of [0, 0.35, 0.7]) { const k = frame(s + v * m).k, x = v * v * Math.abs(k) * 0.072; if (x > far) { far = x; fs = Math.sign(k); } } need_ = clamp(far - 0.35 - 1.2 * Math.max(0, L * fs), 0, 1) * fs; }
    dip_ += ((q.s < -0.14 && dn < 0.5 && v < 30 ? 1 : 0) - dip_) * Math.min(1, dt * 5);
    if (tip > 0.5) { if (R() < dt * 90 * tip) spark(0.9, -sd); if (t > (run.sq || 0)) { run.sq = t + 0.22 + 0.2 * R(); rustle(0.3, 900, 1050, 0.09); if (tip > 0.75) buzz(14); } } else if (v > 22 && R() < dt * 6) spark(0.7);
    if (tip > 1) return come_off(o, sd, v > 27 ? "fast" : "");
    if (q.tag === "loop" && q.u[2] < -0.2 && v < 6.5) return come_off(o, sd, "loop");
    if (t > knocked) { knocked = t + (kind === "road" ? 1.7 + 2.6 * R() : 4 + 5 * R()) / Math.max(5, v); const a = (kind === "road" ? 0.15 : 0.08) * (0.7 + 0.6 * R()); thump(190 + 60 * R(), 90, 0.07, a); thump(170 + 50 * R(), 80, 0.07, a * 0.8, 0.52 / Math.max(6, v)); if (kind === "road") buzz(6); }
    if (v > 8) slowT = t; else if (t - slowT > 1.2 && t - told > 14 && q.s <= 0.05) { told = t; X.say("He\u2019s running out of steam. Flick up to push him on."); }
    s += v * dt; if (T.open && s >= T.long - DS * 1.5) return leap(o); if (!T.open && s >= T.long) { s -= T.long; laps++; if (laps > best) best = rode()[kind] = laps; X.did("cart"); buzz(20); }
    chase(o); hum(1, V); return true;
  }
  const lean = (b, a) => { if (!a) return; b.u = turn3(b.u, b.f, a); b.r = unit(cross(b.f, b.u)); };
  /* walking over to the cart */
  function step_to(o, by) { const { t, dt, V } = o, g = frame(0).p, x = g[0] + f0[0] * by - G.e, y = g[1] + f0[1] * by - G.n, d = Math.hypot(x, y) || 0.01; vz = Math.min(5, vz + 18 * dt, d * 4.5 + 0.7); G.e += x / d * vz * dt; G.n += y / d * vz * dt; const side = (x * V.r[0] + y * V.r[1]) / d * vz / 6; M.fast = 0.9; M.roll = (q) => side * 0.9 * (1.2 - 0.8 * q) + 0.1 * Math.sin(t * 9 - q * 4) * Math.min(1, vz / 4); M.hop = 0.05 * Math.abs(Math.sin(t * 8)) * Math.min(1, vz / 3); read(); return d; }
  /* he's put where the cart is, the way up that it is. His head is pinned to where it would be if he were stood on that spot, turned as far round on the screen as the cart is */
  function sit(o, p, up, k) {
    const a = P_(o, p), b = P_(o, add(p, up, 0.6)); G.e = p[0]; G.n = p[1]; box = { e: p[0], n: p[1], z: p[2] - (o.soil(p[0], p[1]) - o.soil(0, 0)), h: 0, v: 4, big: k }; if (!a || !b) { M.vis = 0; return; } const th = Math.atan2(b[0] - a[0], a[1] - b[1]), h = 0.9 * a[2] * 1.78 * X.L().size * k * clamp(Math.hypot(b[0] - a[0], b[1] - a[1]) / (0.6 * a[2]), 0.35, 1); M.pin = 1; M.rot = th; M.big = 1; M.tx = a[0] + Math.sin(th) * h; M.ty = a[1] - Math.cos(th) * h;
  }

  /* ---------- the view ---------- just behind the cart's head and above it, going round every corner after it and over every loop. It leans when they do, widens as he gets faster, and shakes a little */
  const pose = (o) => ({ p: [0, 0, 1.6], f: (o.V0 || o.V).f, u: (o.V0 || o.V).u, k: 1 });
  function chase(o) {
    const fast = smooth((v - 8) / 20), t = o.t, sh = o.calm ? 0 : (0.012 + 0.05 * KINDS[kind].rough) * fast, round = [-3, 0, 3, 7].some((m) => /loop|twist/.test(frame(clamp(s + m, 0, T.long - 1)).tag)) ? 1 : 0; tight += (round - tight) * Math.min(1, o.dt * 4); const a = frame(s - 4 - 0.8 * fast + 1.1 * tight), b = frame(s + (5.5 + 4 * fast) * (1 - 0.72 * tight)), me = frame(s), c = frame(s - 0.6), p = add(a.p, a.u, 2.75 - 0.5 * dn - 0.25 * fast), to = mix3(add(b.p, b.u, 1.2), add(me.p, me.u, 1.5), 0.55 * tight);   /* going over a loop it stays closer, or he'd be out of the picture */ p[0] += sh * drift(t * 17, 51); p[1] += sh * drift(t * 19, 52); p[2] += sh * drift(t * 23, 53); let u = unit(mix3(a.u, c.u, 0.5)); const f = unit(add(to, p, -1)); if (o.calm && a.tag !== "loop") u = [0, 0, 1]; else u = turn3(u, f, 0.13 * L); aim_(o, { p, f, u, k: 0.96 - 0.24 * fast }, smooth(on));
  }
  /* w: how much of the way from their own eyes to there */
  function aim_(o, q, w) { const h = pose(o), p = mix3(h.p, q.p, w), f = unit(mix3(h.f, q.f, w)); let u = mix3(h.u, q.u, w); u = unit(add(u, f, -dot(u, f))); cam = { p, f, u, r: unit(cross(f, u)), k: h.k + (q.k - h.k) * w }; Veil.ride({ e: p[0], n: p[1], z: p[2], w, k: cam.k, V: { r: cam.r, u: cam.u, f: cam.f } }); document.body.classList.toggle("pt-ride", w > 0.02); look_ = q; }
  /* the view comes back to them, and he's there beside the cart again */
  function home(o) {
    const u = (o.t - t0) / 1.1; B = null; M.vis = smooth((u - 0.75) / 0.3); if (!off) { off = 1; G.e = f0[0] * 4.6 + r0[0] * 0.9; G.n = f0[1] * 4.6 + r0[1] * 0.9; X.put(); s = 0; v = 0; tip = 0; } if (u < 1) { aim_(o, look_, 1 - smooth(u)); on = 1 - smooth(u); rise = 0; return true; } on = 0; clear_(); off = null; at = "lay"; t0 = o.t; vz = 0; idle = o.t; M.vis = 1; read(); return true;
  }
  function clear_() { cam = null; on = 0; Veil.ride(null); document.body.classList.remove("pt-ride"); }

  /* ---------- how he sits ---------- by what he's like. They're behind him, so mostly it's his back, and now and then he looks round at them */
  function ride(o, size) {
    const { t, dt } = o, going = at === "ride", fast = smooth((v - 6) / 18), drop_ = going && B.s < -0.1 ? smooth(-B.s / 0.4) : 0; if (going && t > glance + 1.5 && R() < dt * (who === "mean" ? 0.35 : 0.16) && Math.abs(B.k) < 0.01) glance = t; const back = going && t - glance > 1.3; turn += ((back ? Math.PI : 0) - turn) * Math.min(1, dt * 7); M.turn = turn; M.fast = 0.5; const g = going && !back ? 1 : 0, top = 0.24 * fast, side = 0.3 * L - 0.5 * Math.max(0, tip) * Math.sign(B.k || 1); M.roll = (q) => side * (1 - q) * 0.9 + top * Math.sin(t * 8.3 - q * 3) * (1 - q) * 0.5; M.dip = 0.26 + 0.1 * dn;
    if (who === "bouncy") { const h = going ? Math.max(0.8, drop_ * 1.1) : 0.2; M.la = h + 0.07 * Math.sin(t * 11); M.ra = h + 0.07 * Math.sin(t * 9.4 + 1); M.mouth = going ? 0.75 : 0.2; M.dip -= 0.05 * Math.abs(Math.sin(t * (going ? 6 : 4))); }
    else if (who === "friend") { M.la = drop_; M.ra = Math.max(drop_, g * (0.75 + 0.22 * Math.sin(t * 7))); M.mouth = 0.5 * Math.max(drop_, g); }
    else if (who === "mean") { M.la = M.ra = 0.9 * g; M.mouth = 1.3 * g; M.wild = g; M.nod = -0.4; M.reach = g; M.dip -= 0.08 * g; if (g && glance === t) growl(0.6, 0.24, 0.8); }
    else if (who === "brood") { M.dip += 0.07; M.nod = -0.7; }
    else if (who === "frantic") { M.yaw = 1.1 * Math.sin(t * 5.3); M.la = going ? 0.55 + 0.4 * Math.sin(t * 8.1) : 0; M.ra = going ? 0.55 + 0.4 * Math.sin(t * 6.7 + 2) : 0; M.mouth = 0.4; }
    else if (who === "cling") { M.dip = going ? 0.27 + 0.02 * Math.sin(t * 17) : 0.2; M.shut = going ? 1 : 0; M.nod = -0.5; }
    else { M.dip = going ? 0.26 : 0.2; M.yaw = 0.9 * Math.sin(t * 1.9); M.la = M.ra = 0.35 * drop_; }
    if (at === "ready") { M.tilt = 0.35 * Math.sin(t * 1.3); if (t - t0 > 6) M.nod = 0.6 * Math.max(0, Math.sin((t - t0) * 2.4)); }
  }

  /* ---------- the jump ---------- off the end of the rails. The view stays where it was and turns to watch. Tilting rolls the cart, a flick up turns it over once, and it has to come down the right way up. How far is by how fast it was going */
  function leap(o) {
    const q = frame(T.long - DS * 2), w = v * 1.06; at = "fly"; t0 = o.t; air = { p: q.p.slice(), from: q.p.slice(), v: [q.f[0] * w, q.f[1] * w, q.f[2] * w], y: Math.atan2(q.f[0], q.f[1]), roll: 0, w: 0, all: 0, flip: 0, flips: 0, pitch: Math.asin(q.f[2]), land: 0, d: 0 }; const c = frame(T.long - 1); air.cam = add(c.p, [0, 0, 1], 2.9); air.look = look_ ? look_.f.slice() : q.f.slice(); burn = 1; rustle(1.4, 200, 900, 0.4); thump(120, 40, 0.6, 0.4); buzz([40, 20, 70]); quiet();
    return true;
  }
  function fly(o, size) {
    const { t, dt } = o, q = air, g_ = (p) => o.soil(p[0], p[1]) - o.soil(0, 0), u = t - t0;
    if (!q.land) {
      q.v[2] -= 6.6 * dt; q.p = add(q.p, q.v, dt); const want = Math.abs(L) > 0.25 ? L * 7 : 0; if (want) q.w += (want - q.w) * Math.min(1, dt * 5); else { const lv = Math.round(q.roll / TAU) * TAU; q.w += ((lv - q.roll) * 9 - q.w * 5) * dt; } q.roll += q.w * dt; q.all = Math.max(q.all, Math.abs(q.roll)); q.pitch = Math.atan2(q.v[2], Math.hypot(q.v[0], q.v[1])); if (q.flip) { q.flip += dt / 0.95; if (q.flip >= 1) { q.flip = 0; q.flips++; } } if (u < 0.6 && R() < dt * 90) spark(1.2);
      q.d = Math.hypot(q.p[0] - q.from[0], q.p[1] - q.from[1]); if (q.p[2] <= g_(q.p) + 0.12 && q.v[2] < 0) land(o, g_(q.p));
    } else {
      const m = t - q.land; q.v[0] *= Math.exp(-dt * (q.ok ? 1.5 : 2.6)); q.v[1] *= Math.exp(-dt * (q.ok ? 1.5 : 2.6)); if (!q.ok) { q.v[2] -= 9 * dt; q.p[2] += q.v[2] * dt; q.roll += q.w * dt; } q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; const g = g_(q.p) + 0.1; if (q.ok) { q.p[2] = g; q.roll *= Math.exp(-dt * 6); q.pitch *= Math.exp(-dt * 6); } else if (q.p[2] < g) { q.p[2] = g; if (q.v[2] < -1.5) { thump(140, 60, 0.3, 0.14); rustle(0.3, 700, 260, 0.1); } q.v[2] *= -0.4; q.w *= 0.6; } v = Math.hypot(q.v[0], q.v[1]); if (v > 2 && R() < dt * 80) spark(1);
      if (m > 2.7) { at = "home"; t0 = t; off = null; box = null; return true; }
    }
    /* the way it's facing: along its flight, then over, then round */
    const h = [Math.sin(q.y), Math.cos(q.y), 0], side = [h[1], -h[0], 0], a = q.pitch + TAU * smooth(q.flip); let f = add([h[0] * Math.cos(a), h[1] * Math.cos(a), 0], [0, 0, 1], Math.sin(a)), up = cross(side, f); up = turn3(up, f, q.roll); spin += 6 * dt; const far = Math.hypot(...add(q.p, q.cam, -1)), big = 1 + clamp(far - 14, 0, 120) / 70; B = { p: q.p.slice(), f, u: up, r: unit(cross(f, up)), k: 0, s: 0, g: g_(q.p), tag: "", big: size * big, a: q.ok === false ? 1 - smooth((t - q.land - 1.5) / 0.8) : 1, up: 0 };
    if (q.ok === false) { tumble(o, q, t - q.land); } else { sit(o, add(q.p, up, 0.28 * size * big), up, big); M.dip = 0.24; M.la = M.ra = 1; M.mouth = 1; M.fast = 0.6; const s_ = 0.2 * Math.sin(t * 9); M.roll = (y) => s_ * (1 - y); if (q.ok) { M.turn = 0; M.hop = 0.05 * Math.abs(Math.sin((t - q.land) * 9)); } else M.turn = Math.PI * 0.75; }
    /* the view turns after it, a little late, and draws in so that it can still be made out */
    const to = unit(add(add(q.p, [0, 0, 1], 0.6), q.cam, -1)); q.look = unit(mix3(q.look, to, Math.min(1, dt * 5))); const w0 = 1 - Math.pow(1 - clamp(u / 0.6, 0, 1), 3), from = look_ && !q.start ? (q.start = look_) : q.start; aim_(o, { p: mix3(from.p, q.cam, w0), f: q.look, u: unit(mix3(from.u, [0, 0, 1], w0)), k: from.k + (clamp(far / 26, 0.9, 3) - from.k) * smooth(u / 1.4) }, 1); read(); return true;
  }
  function land(o, g) {
    const q = air, rolls = Math.floor((q.all + 0.6) / TAU), over = q.flip > 0.12 && q.flip < 0.88 || Math.cos(q.roll) < 0.45, y = Math.round(q.d * 1.0936); q.land = o.t; q.p[2] = g + 0.1; q.ok = !over; if (q.flip > 0.88) q.flips++; q.flip = 0; thump(120, 40, 0.6, 0.45); rustle(0.8, 700, 200, 0.34); buzz([60, 30, 90]); for (let i = 0; i < 40; i++) { v = Math.hypot(q.v[0], q.v[1]); spark(1.6); } if (!q.ok) { q.v[2] = 3.4; q.w = 6 * (R() < 0.5 ? -1 : 1); q.at = { p: q.p.slice(), v: [q.v[0] * 0.7, q.v[1] * 0.7, 5.2], a: 0, w: 9, land: 0 }; growl(0.4, 0.2, 1.6); }
    const did = [rolls ? (rolls === 1 ? "a barrel roll" : rolls + " barrel rolls") : "", q.flips ? (q.flips === 1 ? "a somersault" : q.flips + " somersaults") : ""].filter(Boolean).join(" and "), top = q.ok && y > best; if (top) best = rode().stunt = y; X.say(y + " yards" + (did ? ", with " + did : "") + (q.ok ? (top ? ". That\u2019s your best jump." : ".") : ", but he landed upside down, so it doesn\u2019t count.")); X.did("cart"); read();
  }

  /* ---------- coming off ---------- the view stops where it is. The cart goes over one way and he goes the other, head over heels, and comes down in a heap. He's never hurt: he goes to pieces, and pulls himself together again */
  function come_off(o, sd, why) {
    const { t } = o, out = -sd, j = clamp(v * 0.5, 3, 11), n = laps, N = n === 1 ? "once" : n === 2 ? "twice" : n + " times", w = add([B.f[0] * j, B.f[1] * j, B.f[2] * j], B.r, out * 3.2); at = "off"; t0 = t; air = { at: { p: add(B.p, B.u, 0.4), v: [w[0], w[1], Math.max(3.6, w[2] + 4)], a: 0, w: out * -(7 + 0.2 * v), land: 0 }, cv: [w[0] * 0.8, w[1] * 0.8, 2.6], cw: out * 5, cr: 0, f: B.f, u: B.u, b: B, eye: look_ };
    for (let i = 0; i < 46; i++) spark(1.7); thump(160, 48, 0.5, 0.42); rustle(0.7, 900, 220, 0.34); growl(0.4, 0.22, 1.6); buzz([50, 40, 90]); quiet(); X.did("cart");
    X.say(why === "loop" ? "Not fast enough for the loop, and he fell out. Push him harder on the way down." : why === "fast" ? "Much too fast for that corner, and he came off." : n ? "He came off, after going round " + N + (n >= best && n > 1 ? ". That\u2019s your best on this line." : ".") : "He came off. Tilt the way the corner goes."); laps = 0; need_ = 0; dip_ = 0; return true;
  }
  function thrown(o) {
    const { t, dt } = o, q = air, u = t - t0; q.cv[2] -= 9 * dt; q.b.p = add(q.b.p, q.cv, dt); q.cr += q.cw * dt; const g = o.soil(q.b.p[0], q.b.p[1]) - o.soil(0, 0) + 0.1; if (q.b.p[2] < g) { q.b.p[2] = g; if (q.cv[2] < -1.5) { thump(140, 60, 0.3, 0.12); rustle(0.3, 700, 260, 0.1); } q.cv = [q.cv[0] * 0.5, q.cv[1] * 0.5, -q.cv[2] * 0.35]; q.cw *= 0.35; } B = Object.assign({}, q.b, { u: turn3(q.u, q.f, q.cr), a: 1 - smooth((u - 1.7) / 0.9) }); B.r = unit(cross(B.f, B.u));
    tumble(o, q, q.at.land ? t - q.at.land : 0); v = 0; const e = q.eye || look_, to = unit(add(add(q.at.p, [0, 0, 1], 0.7), e.p, -1)); q.look = unit(mix3(q.look || e.f, to, Math.min(1, dt * 4))); aim_(o, { p: e.p, f: q.look, u: unit(mix3(e.u, [0, 0, 1], smooth(u / 1.2))), k: e.k + (1 - e.k) * smooth(u) }, Math.max(on, 0.02)); on = Math.min(1, on + dt); if (u > 4.4) { at = "home"; t0 = t; off = null; box = null; } read(); return true;
  }
  function tumble(o, h, m) {
    const { t, dt } = o, q = h.at, g = o.soil(q.p[0], q.p[1]) - o.soil(0, 0); if (!q.land) { q.v[2] -= 9 * dt; q.p = add(q.p, q.v, dt); q.a += q.w * dt; if (q.p[2] < g + 0.05 && q.v[2] < 0) { q.p[2] = g; q.land = t; q.a = wrap(q.a) * 0.4; thump(120, 46, 0.4, 0.26); rustle(0.8, 420, 160, 0.22); buzz(40); } } else { q.p[2] = g; q.a *= Math.exp(-dt * 7); } const w = q.land ? t - q.land : 0, far = cam ? Math.hypot(...add(q.p, cam.p, -1)) : 5, up = add([0, 0, Math.cos(q.a)], cam ? cam.r : [1, 0, 0], Math.sin(q.a)); sit(o, q.p, up, 1 + clamp(far - 14, 0, 120) / 70);
    M.la = M.ra = q.land ? 0 : 1; M.mouth = q.land ? 0 : 1.2; M.wild = q.land ? 0 : 1; M.fast = 0.8; M.turn = 0; if (q.land) { M.burst = smooth(w / 0.12) * (1 - smooth((w - 0.35) / 1.3)); M.dip = 0.25 * (1 - smooth((w - 0.9) / 0.9)); const z = smooth((w - 1.4) / 0.3) * (1 - smooth((w - 2.8) / 0.4)); M.tilt = 0.9 * Math.sin(t * 5) * z; M.side = 0.3 * Math.sin(t * 4 + 1) * z; if (who === "bouncy" && w > 1.8) { M.hop = 0.16 * Math.abs(Math.sin(w * 9)); M.la = M.ra = 0.9; M.mouth = 0.6; } if (who === "mean" && w > 1.9 && !q.said) { q.said = 1; growl(0.8, 0.26, 0.7); } }
  }

  /* ---------- what it says ---------- the line's own name, how many times round and how fast, in the lettering that readings have */
  function read() {
    let e = $("#pt-cart"); if (!e) { e = document.createElement("div"); e.id = "pt-cart"; e.setAttribute("aria-live", "off"); e.innerHTML = "<b></b><span></span>"; const st = document.createElement("style"); st.textContent = "#pt-cart{position:fixed;left:93px;top:calc(var(--pt-chip,92px) + 8px);z-index:1;max-width:calc(100vw - 186px);pointer-events:none;font:500 .82rem/1.45 ui-monospace,\"SF Mono\",Menlo,Consolas,\"Roboto Mono\",\"DejaVu Sans Mono\",monospace;color:rgb(var(--c,255,214,120));text-shadow:0 0 6px #04070a,0 0 3px #04070a,0 0 10px rgba(var(--c,255,214,120),.4);opacity:0;transition:opacity .5s}#pt-cart.on{opacity:1}#pt-cart b,#pt-cart span{display:block;font-weight:500}#pt-cart span{color:#e9efe9}.pt-open #pt-cart,body:has(#card:not([hidden])) #pt-cart{opacity:0}#words{transition:opacity .5s}.pt-ride #words{opacity:0}#cam,#tint{transition:opacity .5s}.pt-ride :is(#cam,#tint){opacity:0!important}"; document.head.append(st); document.body.append(e); }
    const b = $("#pt-chip"), mph = Math.round(v * 2.237 / 2) * 2, stunt = kind === "stunt", k = [names[0].n, at === "fly" ? Math.round(air.d * 1.0936) + " yards" : at === "ride" ? (stunt ? "" : "Round " + (laps + 1) + ", ") + mph + " mph" : best ? "Best: " + best + (stunt ? " yards" : best === 1 ? " round" : " rounds") : "Waiting for a push"]; e.classList.add("on"); const key = k.join() + (b ? b.offsetHeight : ""); if (shown !== key) { shown = key; e.style.setProperty("--c", KINDS[kind].rgb); if (b) e.style.setProperty("--pt-chip", b.offsetTop + b.offsetHeight + "px"); e.firstChild.textContent = k[0]; e.lastChild.textContent = k[1]; }
  }

  /* ---------- the noise it makes ---------- wheels on old rails, and the air going past: one low rumble that follows how fast he is. It's made only while he's moving */
  let snd = null; function hum() {
    const ac = VeilSound.ac(), out = VeilSound.out(); if (!ac || !out || !VeilSound.loud()) return quiet();
    if (!snd) { const n = ac.sampleRate * 5, b = ac.createBuffer(1, n, ac.sampleRate), D = b.getChannelData(0); let y = 0, w = 1; for (let i = 0; i < n; i++) { if (i % 1500 === 0) w += (0.35 + 1.1 * R() - w) * 0.5; y = 0.965 * y + 0.035 * (R() * 2 - 1); D[i] = y * 9 * w * Math.min(1, i / 3000, (n - i) / 3000); } const a = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(), q = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); a.buffer = b; a.loop = true; l.type = "lowpass"; l.Q.value = 0.8; g.gain.value = 0; a.connect(l).connect(g).connect(q).connect(out); a.start(); snd = { a, l, g, q }; }
    const now = ac.currentTime; snd.g.gain.setTargetAtTime(0.05 + 0.21 * smooth(v / 28), now, 0.1); snd.l.frequency.setTargetAtTime(150 + 30 * v, now, 0.1); snd.a.playbackRate.setTargetAtTime(0.55 + v / 26, now, 0.12); if (snd.q.pan) snd.q.pan.setTargetAtTime(clamp(-(B ? B.k : 0) * 9, -0.6, 0.6), now, 0.15);
  }
  function quiet() { if (!snd) return; const q = snd, ac = VeilSound.ac(); snd = null; try { q.g.gain.setTargetAtTime(0, ac.currentTime, 0.12); q.a.stop(ac.currentTime + 0.8); q.a.onended = () => q.q.disconnect(); } catch (e) { /* it had stopped */ } }

  /* ---------- drawing it ---------- */
  const P_ = (o, p) => { const w = o.to(p[0], p[1], p[2] - 1.6); if (w[2] < 0.35) return null; const [x, y] = o.px(w); return [x, y, o.F / w[2], w[2]]; }, eye_ = () => (cam ? cam.p : [0, 0, 1.6]), gap = (p) => { const e = eye_(); return Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]); };
  /* the rails are two threads of the line's own light that waver and thin out, with sleepers under them close to, and mist hanging down where they're off the ground */
  function rails(o, first) {
    const { c, t, haze } = o, rgb = KINDS[kind].rgb, mine = B ? gap(B.p) : 5, n = T.long, riding = cam && at !== "home", reach = smooth(grown) * (n + 6), Q = []; let a0 = 0, a1 = T.open ? n - DS : n; if (riding && at !== "fly") { a0 = Math.floor(s) - 9; a1 = s + 135; if (T.open) { a0 = Math.max(0, a0); a1 = Math.min(n - DS, a1); } } else if (at === "fly") a0 = n - 70;
    for (let m = a0; ; ) { const q = frame(m), d = gap(q.p), r = unit(cross(q.f, q.u)), A = P_(o, add(q.p, r, -0.31)), C = P_(o, add(q.p, r, 0.31)); Q.push({ q, A, C, d, m, r }); if (m >= a1) break; m = Math.min(a1, d < 9 ? m + 0.25 : d < 34 ? Math.floor(m * 2 + 1.001) / 2 : d < 90 ? Math.floor(m) + 1 : Math.floor(m) + 3); }
    c.save(); for (let k = 1; k < Q.length; k++) {
      const a = Q[k - 1], b = Q[k]; if (!a.A || !b.A || !a.C || !b.C || (b.d > mine) !== first || b.d > 170) continue; if (Math.max(a.A[0], b.A[0], b.C[0]) < -80 || Math.min(a.A[0], b.A[0], b.C[0]) > o.W + 80) continue; const m = ((b.m % n) + n) % n, on_ = smooth((reach - m) / 8) * dim; if (on_ <= 0) continue; const q = b.A[2], far = 1 - 0.8 * smooth((b.d - 30) / 130), al = on_ * far * (0.62 + 0.28 * drift(b.m * 0.62 - t * 0.7, 31)), up = b.q.p[2] - b.q.g;
      if (b.m % 1 === 0 && b.d < 34) { const x = P_(o, add(add(b.q.p, b.r, -0.52), b.q.u, -0.07)), y = P_(o, add(add(b.q.p, b.r, 0.52), b.q.u, -0.07)); if (x && y) { c.globalCompositeOperation = "source-over"; c.lineCap = "round"; c.strokeStyle = "rgba(58,47,40," + (0.95 * on_ * (1 - smooth((b.d - 20) / 14))).toFixed(3) + ")"; c.lineWidth = clamp(0.11 * q * 0.6, 1, 22); c.beginPath(); c.moveTo(x[0], x[1]); c.lineTo(y[0], y[1]); c.stroke(); } }
      if (b.m % 4 === 0 && up > 1.2 && b.d < 70 && b.q.tag !== "loop") { const x = P_(o, b.q.p), g = P_(o, [b.q.p[0], b.q.p[1], b.q.g]); if (x && g) { c.globalCompositeOperation = "lighter"; for (let j = 1; j <= 7; j++) { const w = j / 7; haze(x[0] + (g[0] - x[0]) * w, x[1] + (g[1] - x[1]) * w, Math.max(1.5, 0.08 * q), Math.max(2, Math.abs(g[1] - x[1]) / 7 * 0.8), rgb, 0.24 * on_ * far * (1 - 0.75 * w)); } } }
      c.lineCap = "butt"; c.globalCompositeOperation = "lighter"; for (const [u, w] of [[a.A, b.A], [a.C, b.C]]) { c.beginPath(); c.moveTo(u[0], u[1]); c.lineTo(w[0], w[1]); c.strokeStyle = "rgba(" + rgb + "," + (0.13 * al).toFixed(3) + ")"; c.lineWidth = clamp(0.15 * q, 3, 34); c.stroke(); c.strokeStyle = "rgba(" + rgb + "," + (0.85 * al).toFixed(3) + ")"; c.lineWidth = clamp(0.034 * q, 0.9, 8); c.stroke(); }
    }
    c.restore();
  }
  /* things beside the rails, because nothing feels fast without something to go past: old stones by a ley, crooked posts with a lamp by a road, and bare trees that lean over a hollow way. Each is painted once and then only laid down */
  const SPRITE = {}; function sprite(k, i) {
    const id = k + i; if (SPRITE[id]) return SPRITE[id]; const c = document.createElement("canvas"); c.width = 200; c.height = 300; const g = c.getContext("2d"); let z = 17 + i * 101 + k.length * 7; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; g.lineCap = g.lineJoin = "round";
    if (k === "stone") { const w = 34 + 20 * r(), l = (r() - 0.5) * 34; const G_ = g.createLinearGradient(100 - w, 0, 100 + w, 0); G_.addColorStop(0, "#56666c"); G_.addColorStop(0.45, "#27343a"); G_.addColorStop(1, "#0d1519"); g.fillStyle = G_; g.beginPath(); g.moveTo(100 - w * 1.05, 298); g.bezierCurveTo(100 - w * 1.2, 180, 100 - w * 0.9 + l, 60, 100 - w * 0.45 + l, 34); g.quadraticCurveTo(100 + l, 8 + 20 * r(), 100 + w * 0.6 + l, 46); g.bezierCurveTo(100 + w * 1.1 + l, 90, 100 + w * 1.15, 200, 100 + w, 298); g.fill(); for (let j = 0; j < 26; j++) { g.fillStyle = j % 4 ? "rgba(150,176,170,.13)" : "rgba(140,170,96,.3)"; g.beginPath(); g.ellipse(100 + (r() - 0.5) * w * 1.4 + l * 0.4, 60 + 220 * r(), 3 + 9 * r(), 2 + 6 * r(), r() * 3, 0, TAU); g.fill(); } }
    else if (k === "post") { const l = (r() - 0.5) * 46; g.strokeStyle = "#2b2520"; g.lineWidth = 13; g.beginPath(); g.moveTo(100, 298); g.quadraticCurveTo(100 + l * 0.3, 170, 100 + l, 44); g.stroke(); g.strokeStyle = "rgba(150,150,140,.35)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(95, 298); g.quadraticCurveTo(95 + l * 0.3, 170, 95 + l, 44); g.stroke(); g.strokeStyle = "#2b2520"; g.lineWidth = 7; const d = i % 2 ? 1 : -1; g.beginPath(); g.moveTo(100 + l * 0.9, 62); g.lineTo(100 + l * 0.9 + d * 46, 54); g.stroke(); const x = 100 + l * 0.9 + d * 44, G_ = g.createRadialGradient(x, 88, 1, x, 88, 46); G_.addColorStop(0, "rgba(255,240,205,1)"); G_.addColorStop(0.16, "rgba(255,186,104,.95)"); G_.addColorStop(0.4, "rgba(255,150,70,.28)"); G_.addColorStop(1, "rgba(255,140,60,0)"); g.fillStyle = G_; g.fillRect(0, 30, 200, 120); }
    else { const limb = (x, y, a, long, w, n) => { const X_ = x + Math.sin(a) * long, Y_ = y - Math.cos(a) * long, m = (r() - 0.5) * long * 0.5; g.strokeStyle = n > 2 ? "#161d1e" : "#1f2a2b"; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + X_) / 2 + m, (y + Y_) / 2, X_, Y_); g.stroke(); if (n > 0) for (let j = 0; j < (n > 2 ? 3 : 2); j++) limb(X_, Y_, a + (r() - 0.45) * 1.5 + 0.16, long * (0.6 + 0.2 * r()), w * 0.6, n - 1); }; limb(74, 298, 0.05, 88, 20, 4); g.globalCompositeOperation = "source-atop"; const G_ = g.createLinearGradient(0, 0, 200, 0); G_.addColorStop(0, "rgba(130,170,160,.34)"); G_.addColorStop(0.6, "rgba(130,170,160,0)"); g.fillStyle = G_; g.fillRect(0, 0, 200, 300); }
    return (SPRITE[id] = c);
  }
  function plant() { props = []; const k = KINDS[kind].side, step = k === "tree" ? 5 : k === "stone" ? 11 : 9; let j = 0; for (let m = 14; m < T.long - 8; m += step * (0.7 + 0.6 * R())) { const q = frame(m); if (q.tag === "loop" || q.p[2] - q.g > 7) continue; const d = j++ % 2 ? 1 : -1, w = 1.7 + 2.4 * R() + (k === "tree" ? 0.5 : 0), r = unit([q.f[1], -q.f[0], 0]), e = q.p[0] + r[0] * d * w - O.e, n = q.p[1] + r[1] * d * w - O.n; let ok = Math.hypot(e, n) > 7; for (let i = 0; i < T.N && ok; i += 3) { const z = T.W[i].p; if (Math.hypot(z[0] - e, z[1] - n) < 1.5) ok = false; } if (ok) props.push({ m, e, n, d, i: j % 4, h: k === "tree" ? 6 + 3.5 * R() : k === "stone" ? 1.5 + 1.9 * R() : 2.3 + 0.7 * R() }); } }
  function beside(o) {
    if (!cam) return; const { c } = o, k = KINDS[kind].side, w = smooth(on) * dim, near = []; for (const q of props) { let a = q.m - s; if (!T.open && a < -20) a += T.long; if (at !== "fly" && (a < -4 || a > 95)) continue; const z = o.soil(q.e + O.e, q.n + O.n) - o.soil(0, 0), p = [q.e + O.e, q.n + O.n, z - 0.1], b = P_(o, p), u = b && P_(o, [p[0], p[1], p[2] + q.h]); if (b && u) near.push([b[3], b, u, q]); } near.sort((a, b) => b[0] - a[0]); c.save(); c.globalCompositeOperation = "source-over"; for (const [d, b, u, q] of near) { const h = Math.hypot(u[0] - b[0], u[1] - b[1]); if (h < 3 || h > 5000) continue; c.save(); c.globalAlpha = w * (1 - smooth((d - 45) / 45)) * smooth((d - 0.5) / 1.2); c.translate(b[0], b[1]); c.rotate(Math.atan2(u[0] - b[0], b[1] - u[1])); if (q.d > 0) c.scale(-1, 1); c.drawImage(sprite(k, q.i), -h / 3, -h, h / 1.5, h); c.restore(); } c.restore();
  }
  /* specks in the air that stay where they are, so they streak as he goes by them */
  function rush(o) {
    if (!cam || at === "home") return; const { c, dt } = o, fast = smooth((v - 7) / 18), many = o.calm ? 0 : 46; if (at === "ride") while (wind.length < many) { const q = frame(s + 6 + 46 * R()), a = R() * TAU, d = 1.3 + 4.5 * R(); wind.push(add(add(q.p, unit(cross(q.f, q.u)), Math.cos(a) * d), q.u, 1 + Math.abs(Math.sin(a)) * d)); } if (fast <= 0.02) return; c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; const g = [cam.f[0] * v * 0.028, cam.f[1] * v * 0.028, cam.f[2] * v * 0.028]; wind = wind.filter((p) => { const a = P_(o, p), b = P_(o, add(p, g)); if (!a) return false; if (!b) return true; c.strokeStyle = "rgba(190,226,220," + (0.5 * fast * on * smooth((50 - a[3]) / 30)).toFixed(3) + ")"; c.lineWidth = clamp(0.012 * a[2], 0.6, 2.6); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); return true; }); c.restore();
  }
  /* the tub: old planks, narrower at the bottom, held with iron. a is along it, b across, and z up */
  const EDGE = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  function tub(o, first) {
    const q = B; if (!q || q.a <= 0) return; const { c, haze, t } = o, al = q.a * dim, k = q.big, o_ = add(q.p, q.u, (q.up || 0) * k), base_ = P_(o, o_); if (!base_ || al <= 0) return;
    const at_ = (a, b, z) => P_(o, add(add(add(o_, q.f, a * k), q.r, b * k), q.u, z * k));
    const top = EDGE.map(([a, b]) => at_(a * 0.7, b * 0.47, 0.98)), low = EDGE.map(([a, b]) => at_(a * 0.5, b * 0.33, 0.3)); if (top.some((x) => !x) || low.some((x) => !x)) return; const px = base_[2] * k, sides = [0, 1, 2, 3].map((i) => { const j = (i + 1) % 4, P = [low[i], low[j], top[j], top[i]]; let A = 0; P.forEach((m, z) => { const w = P[(z + 1) % 4]; A += m[0] * w[1] - w[0] * m[1]; }); return { P, seen: A > 0, i, w: Math.abs(A) }; });
    c.save(); c.lineJoin = c.lineCap = "round"; const path = (P) => { c.beginPath(); P.forEach((m, i) => (i ? c.lineTo(m[0], m[1]) : c.moveTo(m[0], m[1]))); c.closePath(); }, mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const wheel = (a, b) => { const P = []; for (let i = 0; i < 14; i++) { const w = i / 14 * TAU, m = at_(a + 0.17 * Math.cos(w), b, 0.17 + 0.17 * Math.sin(w)); if (!m) return; P.push(m); } c.globalCompositeOperation = "source-over"; c.globalAlpha = al; path(P); c.fillStyle = "#14161a"; c.fill(); c.strokeStyle = "#6f6a68"; c.lineWidth = Math.max(0.8, 0.035 * px); c.stroke(); c.strokeStyle = "rgba(150,140,130,.55)"; c.lineWidth = Math.max(0.6, 0.02 * px); for (let i = 0; i < 3; i++) { const w = i / 3 * Math.PI - spin, m = at_(a + 0.14 * Math.cos(w), b, 0.17 + 0.14 * Math.sin(w)), n = at_(a - 0.14 * Math.cos(w), b, 0.17 - 0.14 * Math.sin(w)); if (m && n) { c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(n[0], n[1]); c.stroke(); } } };
    const nearB = sides[1].seen ? 1 : sides[3].seen ? -1 : 0;   /* 1 is its right side */
    if (first) {
      /* a dull light on the ground under it, the far wheels, and the inside, which he lights up */
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";  for (const a of [-0.37, 0.37]) wheel(a, nearB ? -nearB * 0.33 : 0.33); if (!nearB) for (const a of [-0.37, 0.37]) wheel(a, -0.33);
      c.globalCompositeOperation = "source-over"; c.globalAlpha = al; path(low); c.fillStyle = "#0c0e10"; c.fill(); for (const f_ of sides) if (!f_.seen) { path(f_.P); const g = c.createLinearGradient(0, Math.min(f_.P[2][1], f_.P[3][1]), 0, Math.max(f_.P[0][1], f_.P[1][1])); g.addColorStop(0, "#35302a"); g.addColorStop(1, "#0d1012"); c.fillStyle = g; c.fill(); c.strokeStyle = "#5b4a38"; c.lineWidth = Math.max(0.8, 0.03 * px); c.beginPath(); c.moveTo(f_.P[2][0], f_.P[2][1]); c.lineTo(f_.P[3][0], f_.P[3][1]); c.stroke(); } c.globalAlpha = 1; c.globalCompositeOperation = "lighter"; const m = at_(0, 0, 0.7); if (m) haze(m[0], m[1], 0.5 * px, 0.34 * px, MIST, 0.16 * al); c.restore(); return;
    }
    if (nearB) for (const a of [-0.37, 0.37]) wheel(a, nearB * 0.36);
    for (const f_ of sides) if (f_.seen) {
      const [a, b, C, d] = f_.P, end = f_.i % 2 === 0, y0 = Math.min(C[1], d[1]), y1 = Math.max(a[1], b[1]); c.globalCompositeOperation = "source-over"; c.globalAlpha = al; path(f_.P); const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, end ? "#7a5f43" : "#66503a"); g.addColorStop(0.5, end ? "#4b3827" : "#3f3022"); g.addColorStop(1, "#1d1611"); c.fillStyle = g; c.fill();
      /* planks, with a gap between each, and none of the gaps quite level */
      c.strokeStyle = "rgba(14,10,8,.8)"; c.lineWidth = Math.max(0.6, 0.022 * px); for (let j = 1; j < 4; j++) { const u = j / 4 + 0.02 * Math.sin(j * 5 + f_.i * 2), l = mix(a, d, u), m = mix(b, C, u + 0.015 * Math.sin(j * 3 + f_.i)); c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(m[0], m[1]); c.stroke(); }
      c.strokeStyle = "#2b2f33"; c.lineWidth = Math.max(1, 0.075 * px); for (const u of [0.05, 0.95]) { const l = mix(a, b, u), m = mix(d, C, u); c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(m[0], m[1]); c.stroke(); } c.strokeStyle = "#3c4146"; c.lineWidth = Math.max(1.2, 0.07 * px); c.beginPath(); c.moveTo(d[0], d[1]); c.lineTo(C[0], C[1]); c.stroke(); c.strokeStyle = "rgba(" + KINDS[kind].rgb + ",.3)"; c.lineWidth = Math.max(0.7, 0.018 * px); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = "rgba(190,236,206,.5)"; c.lineWidth = Math.max(0.7, 0.016 * px); c.beginPath(); c.moveTo(d[0], d[1] - 0.03 * px); c.lineTo(C[0], C[1] - 0.03 * px); c.stroke();
      if (px > 60) { c.globalAlpha = 1; for (const u of [0.05, 0.95]) for (const w of [0.2, 0.8]) { const m = mix(mix(a, b, u), mix(d, C, u), w); haze(m[0], m[1], 0.022 * px, 0.022 * px, "150,160,164", 0.8 * al); } }
    }
    /* a miner's lamp hung on each end, so that there's always one to see him by */
    c.globalAlpha = 1; c.globalCompositeOperation = "lighter"; for (const e of [1, -1]) { const f_ = sides[e > 0 ? 0 : 2], m = at_(e * 0.76, 0, 0.76); if (!m || !f_.seen) continue; const w = 0.86 + 0.14 * Math.sin(t * 8.1) * Math.sin(t * 3.7); haze(m[0], m[1], 0.62 * px, 0.55 * px, HOT, 0.26 * al * w); haze(m[0], m[1], Math.max(2.2, 0.15 * px), Math.max(2.4, 0.17 * px), HOT, 0.62 * al * w); haze(m[0], m[1], Math.max(1.4, 0.06 * px), Math.max(1.6, 0.075 * px), "255,240,208", al * w); }
    c.restore();
  }
  function flying(o) { const { c, dt, t, haze } = o; sparks = sparks.filter((q) => t - q.t < q.long); if (!sparks.length) return; c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; for (const q of sparks) { const A = P_(o, [q.e, q.n, q.z]); q.vz -= 9 * dt; q.e += q.ve * dt; q.n += q.vn * dt; q.z += q.vz * dt; if (q.z < q.g + 0.02) { q.z = q.g + 0.02; q.vz *= -0.4; } const C = P_(o, [q.e + q.ve * 0.012, q.n + q.vn * 0.012, q.z + q.vz * 0.012]); if (!A || !C) continue; const u = (t - q.t) / q.long, a = (1 - u) * dim, w = clamp(q.r * A[2], 0.8, 6); c.strokeStyle = "rgba(255," + (220 - 90 * u | 0) + "," + (150 - 110 * u | 0) + "," + a.toFixed(3) + ")"; c.lineWidth = w; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(C[0], C[1]); c.stroke(); haze(A[0], A[1], w * 3, w * 3, HOT, 0.3 * a); } c.restore(); }
  /* the side of the screen to lean towards lights up before he's thrown, and the bottom of it when there's a drop to press him down */
  let edge = 0; function hint(o) {
    const { c, W, H, dt } = o; edge += ((at === "ride" ? need_ : 0) - edge) * Math.min(1, dt * 7); const low = at === "ride" ? dip_ * 0.7 : 0; if (Math.abs(edge) < 0.03 && low < 0.03) return; c.save(); c.globalCompositeOperation = "lighter"; const band = (x0, y0, x1, y1, a, rgb, x, y, w, h) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "rgba(" + rgb + "," + (0.6 * a * dim).toFixed(3) + ")"); g.addColorStop(0.35, "rgba(" + rgb + "," + (0.18 * a * dim).toFixed(3) + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)"); c.fillStyle = g; c.fillRect(x, y, w, h); }, w = 86; if (edge > 0.03) band(W, 0, W - w, 0, Math.min(1, edge), "255,166,84", W - w, 0, w, H); else if (edge < -0.03) band(0, 0, w, 0, Math.min(1, -edge), "255,166,84", 0, 0, w, H); if (low > 0.03) band(0, H, 0, H - 130, low, "120,214,190", 0, H - 130, W, 130); c.restore();
  }
  /* first is what's behind him, and then the rest goes over him */
  function draw(o, first) { if (!at || !T || !T.W) return; if (first) { beside(o); rails(o, true); rush(o); tub(o, true); } else { tub(o, false); rails(o, false); flying(o); hint(o); } }
  /* the game's been stopped: the view comes back, and it fades and doesn't click off */
  function fade(o) {
    if (!at) return; if (X.riding()) { left = 0; dim = 1; return; } if (!left) { left = o.t; box = null; quiet(); G.unled = o.t; G.e = f0[0] * 4.4; G.n = f0[1] * 4.4; X.put(); const e = $("#pt-cart"); if (e) e.classList.remove("on"); shown = ""; } const u = (o.t - left) / 0.8; dim = 1 - u; if (cam && look_) { if (u < 1) aim_(o, look_, on * (1 - smooth(u))); else clear_(); } if (dim <= 0) { at = ""; B = null; sparks = []; who = ""; T = null; clear_(); return; } B = cam ? null : B; rails(o, true); rails(o, false); tub(o, true); tub(o, false);
  }
  return { lay, KINDS, start, run, draw, fade, grab, drag, drop, all: () => [O, ...sparks], over: () => false, another, waiting, seat, push, press: () => (pressed = X.now()), lean: (x) => { hands.k = x; }, pick: (k) => { while (names[0].k !== k) names.push(names.shift()); kind = k; begin(X.last()); }, state: () => ({ at, s, v, tip, L, laps, kind, long: T && T.long, need: need_, dip: dip_, who, best, on, air: air && air.d, tag: B && B.tag }) };
};
