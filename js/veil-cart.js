/* The Haunted Isles: the minecart, the spirit guide's fourth game in Second sight. js/veil-pet.js fetches this when somebody opens Play, and js/veil-guide.js runs it as it runs Lanterns (FET.g).
   James, 30 December 2026, 21:36: "maybe we could put him on a minecart and he could whiz around like a go-kart on ley lines and old roads and hollow lanes", and 31 December: "the rollercoaster / mine cart across ley lines".
   The rails run away from whoever's holding the phone, turn round a long way off, come back past them, go round behind them and set off again. Flick to push him off, and flick again whenever he goes by. Tilt the phone, or hold a side of the screen, to lean him into the bends. Pushed too hard, or not leant enough, he comes off.
   There are three kinds, and each rides differently: a ley line is dead straight and fast, an old road rattles, and a hollow way twists and dips. The names are the real lines nearest to them. The rails are laid in front of them and not where the line really is, because this is mostly played from an armchair.
   Distances are in metres, east and north of whoever's holding the phone, as they are in js/veil-guide.js. */
window.GuideCart = function (X) {
  "use strict";
  const { G, M, M0, clamp, smooth, drift, wrap, TAU, rustle, thump, growl, buzz, spot } = X, $ = (s) => document.querySelector(s), R = Math.random, HOT = "255,170,84", MIST = "140,214,164";

  /* ---------- the lines ---------- x is to the right of the way they were facing, y is away from them, z is up. The last few points of each are the same: past them on the right, round behind and out again on the left */
  const HOME = [[1.05, 7, 0.1], [1.3, 2, 0.1], [1.6, -3, 0.1], [0.2, -6.4, 0.1], [-1.5, -3.4, 0.1], [-1.2, 1, 0.1]];
  const KINDS = {
    ley: { rgb: "255,214,120", any: "A ley line", drag: 0.0016, shake: 0.12, bias: 1.06, P: [[-0.45, 5.4, 0.1], [-1, 11, 0.1], [-2.6, 22, 0.7], [-4.6, 34, 4.2], [-6.4, 45, 5.4], [-7.6, 54, 3], [-5.6, 61, 2], [0, 64, 2.6], [5.6, 61, 3.8], [7.6, 54, 5.4], [6.2, 44, 7.4], [4.4, 32, 6], [2.9, 21, 1.5], [1.7, 13, 0.2]] },
    road: { rgb: "206,170,252", any: "An old road", drag: 0.0024, shake: 1, bias: 1.12, P: [[-0.45, 5.4, 0.1], [-0.9, 10, 0.15], [-1.7, 17, 0.9], [-2.6, 24, 0.5], [-6.6, 32, 0.9], [-8.2, 41, 2.6], [-7.8, 50, 1.7], [-5.6, 56.2, 1.3], [0, 58.8, 1.2], [5.6, 56.2, 1.3], [7.8, 50, 1.7], [8.4, 41, 3], [7, 32, 1.2], [3, 24, 0.5], [2.2, 15, 1]] },
    trail: { rgb: "178,232,206", any: "A hollow way", drag: 0.0019, shake: 0.4, bias: 1.18, P: [[-0.45, 5.4, 0.1], [-0.4, 10, 0.2], [-1.9, 17, 1.6], [-1.6, 24, 0.7], [-4.8, 33, 4.4], [-6.2, 42, 1.6], [-7.8, 50, 1.2], [-5.6, 56.4, 1.8], [0, 59, 3.2], [5.6, 56.4, 5.2], [7.8, 50, 6.4], [6.4, 42, 2.4], [5.6, 33, 0.8], [2, 24, 3.6], [2.6, 16, 0.6], [1.3, 11, 0.5]] }
  };
  const RIDES = { ley: "Dead straight, and fast.", road: "It\u2019s in ruins, so hold on.", trail: "It twists and dips." };
  function lay(kind) {
    const C = KINDS[kind].P.concat(HOME), n = C.length, at = (i) => C[(i + n) % n], raw = [];
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < 24; j++) { const u = j / 24; raw.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u))); } }
    /* and then a point every metre, so that what's done by the metre is right */
    const P = [raw[0]]; let left = 1, all = 0; for (let i = 1; i <= raw.length; i++) { let a = raw[i - 1]; const b = raw[i % raw.length]; let d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); all += d; while (d >= left && d > 0) { a = a.map((q, k) => q + (b[k] - q) * left / d); P.push(a); d -= left; left = 1; } left -= d; }
    if (Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 0.5) P.pop(); const N = P.length, q = (i) => P[(i + N) % N];
    const head = P.map((_, i) => Math.atan2(q(i + 1)[0] - q(i - 1)[0], q(i + 1)[1] - q(i - 1)[1])); let K = P.map((p, i) => (p[1] < 4.5 ? 0 : wrap(head[(i + 1) % N] - head[(i - 1 + N) % N]) / 2)); for (let z = 0; z < 2; z++) K = K.map((_, i) => (K[(i - 1 + N) % N] + 2 * K[i] + K[(i + 1) % N]) / 4);
    /* which way to lean. On the way out and round the far end it's the way he turns. Coming back it's the way it turns on the screen, which is the other way about, because that's what somebody watching would do */
    let top = 0; P.forEach((p, i) => { if (p[1] > P[top][1]) top = i; }); let home = top; while (home < N - 1 && (Math.abs(K[home]) > 0.02 || P[home][1] > P[top][1] - 5)) home++; const lean = K.map((k, i) => (i < home ? k : -k)), slope = P.map((_, i) => (q(i + 1)[2] - q(i - 1)[2]) / 2);
    let j = 3; const joints = []; while (j < N) { joints.push(j); j += kind === "road" ? 1.6 + 3 * R() : 5 + 6 * R(); }   /* where the rails knock. Never evenly, or it's a beat */
    return { P, N, head, lean, slope, joints, home, top, all };
  }

  let at = "", t0 = 0, T = null, kind = "ley", names = null, O = { e: 0, n: 0 }, f = [0, 1], r = [1, 0], s = 0, v = 0, tip = 0, L = 0, laps = 0, best = 0, fresh = false, queued = 0, idle = 0, spin = 0, near = 99, was = 99, B = null, air = null, sparks = [], S = [], hold = null, box = null, shown = "", left = 0, dim = 1, dark = 0, held_ = 0, vz = 0, off = null, turn = Math.PI, grown = 0, rise = 0, rolled = 0, why = "";
  const last_ = (L_, u) => { const i = Math.floor(u), k = u - i, n = T.N, a = L_[((i % n) + n) % n], b = L_[(((i + 1) % n) + n) % n]; return typeof a === "number" ? a + (b - a) * k : a.map((q, j) => q + (b[j] - q) * k); };
  const world = (p) => ({ e: O.e + r[0] * p[0] + f[0] * p[1], n: O.n + r[1] * p[0] + f[1] * p[1], z: p[2] });
  /* a mean one aims at whoever's holding the phone. It leaves the rails to do it */
  const sort = () => { const q = X.shares(); return Object.keys(q).reduce((a, b) => (q[b] > q[a] ? b : a)); };
  let who = "", calm_ = false;
  function place(u) { const p = last_(T.P, u).slice(); if (who === "mean" && at === "ride" && !calm_) { const i = ((u % T.N) + T.N) % T.N; if (i > T.home) { const k = smooth((13 - p[1]) / 7) * smooth((p[1] + 1.5) / 3); p[0] += (0.12 - p[0]) * k; } } return world(p); }
  const heading = (u) => { const i = Math.floor(u), n = T.N, a = T.head[((i % n) + n) % n], b = T.head[(((i + 1) % n) + n) % n]; return a + wrap(b - a) * (u - i) + Math.atan2(f[0], f[1]); };
  const far_ = (d) => 1 + clamp(d - 6, 0, 70) / 42;   /* drawn a little bigger than he'd really be a long way off, so that he can still be seen */

  /* ---------- which lines are near ---------- the closest of each kind, and the closest of all goes first */
  function look() {
    const N = Object.keys(KINDS).map((k) => { let b = null; for (const l of (window.Veil && Veil.lines()) || []) if (l.k === k && (!b || l.d < b.d)) b = l; return { k, n: b ? (b.n === "A hollow way" ? "The nearest hollow way" : b.n) : KINDS[k].any, d: b ? b.d : 1e9 }; }); N.sort((a, b) => a.d - b.d); return N;
  }
  function start(o) {
    const a = Math.atan2(o.V.f[0], o.V.f[1]); f = [Math.sin(a), Math.cos(a)]; r = [f[1], -f[0]]; O.e = O.n = 0; names = look(); kind = names[0].k; best = (X.p().rode = X.p().rode || {}) && 0; begin(o.t); document.body.classList.add("pt-kn"); hands();
    X.say("Flick up the screen to push him off. Then tilt your phone, or hold one side of the screen, to lean him into the bends.");
  }
  function begin(t) { T = lay(kind); at = "lay"; t0 = t; s = 0; v = 0; tip = L = 0; laps = 0; queued = 0; air = off = null; sparks = []; idle = t; grown = rise = 0; turn = 0; left = 0; dim = 1; best = X.p().rode[kind] || 0; read(); rustle(1.6, 120, 380, 0.13); thump(90, 50, 0.6, 0.12, 0.9); }
  function another() { if (at !== "ready" && at !== "board" && at !== "lay") return; names.push(names.shift()); kind = names[0].k; begin(X.now()); X.say(names[0].n + ". " + RIDES[kind]); }

  /* ---------- their hands ---------- a flick comes through grab, drag and drop, as it does for the lanterns. A finger that's held still on one side leans him that way, for anybody lying down or on a computer */
  function hands() {
    if (hands.on) return; hands.on = true; const c = $("#see"); c.addEventListener("pointerdown", (e) => { if (at) hold = { x: e.clientX, y: e.clientY, t: X.now() }; }); c.addEventListener("pointermove", (e) => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 26) hold = null; }); for (const k of ["pointerup", "pointercancel"]) addEventListener(k, () => (hold = null));
    addEventListener("keydown", (e) => { if (!X.riding()) return; if (e.key === "ArrowLeft") hands.k = -1; else if (e.key === "ArrowRight") hands.k = 1; else if (e.key === "ArrowUp") { push(0.45); e.preventDefault(); } }); addEventListener("keyup", (e) => { if (/^Arrow(Left|Right)$/.test(e.key)) hands.k = 0; });
  }
  const grab = (x, y) => { if (!at) return false; S = [[x, y, X.now()]]; return true; }, drag = (x, y) => { S.push([x, y, X.now()]); if (S.length > 24) S.shift(); };
  function drop() {
    const q = S, now = X.now(), b = q[q.length - 1]; S = []; if (!b || q.length < 2 || now - b[2] > 0.2) return; const a = q.find((z) => b[2] - z[2] < 0.12 && z !== b) || q[q.length - 2], d = Math.max(0.016, b[2] - a[2]), vx = (b[0] - a[0]) / d, vy = (b[1] - a[1]) / d, fast = Math.hypot(vx, vy);
    if (fast < 320 || (at === "ready" && vy > -150)) return; push(Math.pow(clamp((fast - 320) / 3300, 0, 1), 0.8));
  }
  /* power is from nothing to 1. From a standstill it's all of it. On the move it's added to what he has, and only as he goes by: a flick that's early waits for him */
  function push(p) {
    const t = X.now(); if (at === "ready") { at = "ride"; t0 = idle = t; v = 7 + 15.5 * p; laps = 0; fresh = false; who = sort(); shove(p); return; } if (at !== "ride") return; const u = s % T.N; if (u < 13 && s > 13) give(p); else if (u > T.N - 45) queued = Math.max(queued, p || 0.01);
  }
  function give(p) { if (held_ === laps) return; held_ = laps; queued = 0; v = Math.min(25, Math.max(v + 1.2, v * 0.72 + 3 + 12 * p)); shove(p); }
  function shove(p) { rustle(0.5, 180, 620, 0.16 + 0.12 * p); thump(130, 60, 0.28, 0.2 + 0.1 * p); buzz(20 + 30 * p); for (let i = 0; i < 10 + 16 * p; i++) spark(1, 0.6 + p); }

  /* ---------- sparks ---------- off the wheels, thrown back and up, and they fall and go out */
  function spark(side, k) {
    if (!B || sparks.length > 130) return; const h = B.h, sn = Math.sin(h), cs = Math.cos(h), b = (R() < 0.5 ? -1 : 1) * 0.34 * B.big, a = (R() < 0.5 ? -0.4 : 0.4) * B.big, back = -(0.12 + 0.3 * R()) * Math.max(4, v), out = (side ? 0 : 0) + (R() - 0.5) * 2.4;
    sparks.push({ e: B.e + sn * a + cs * b, n: B.n + cs * a - sn * b, z: B.z + 0.05, ve: sn * (v * 0.55 + back) + cs * out, vn: cs * (v * 0.55 + back) - sn * out, vz: (0.8 + 2.4 * R()) * k, t: X.now(), long: 0.3 + 0.5 * R(), r: (0.012 + 0.014 * R()) * B.big });
  }

  /* ---------- once a frame ---------- true, because it has hold of him */
  function tilt(o) {
    const h = X.tip(), V = o.V, sure = Math.hypot(V.r[2], V.u[2]) > 0.45, deg = h != null ? h : sure ? -Math.atan2(V.r[2], V.u[2]) * 180 / Math.PI : 0; let w = Math.sign(deg) * clamp((Math.abs(deg) - 3) / 17, 0, 1); if (hold && X.now() - hold.t > 0.13) w = hold.x < o.W / 2 ? -1 : 1; if (hands.k) w = hands.k; return w;
  }
  const seat = () => (box ? box : null);
  function run(o) {
    const { t, dt, V } = o; calm_ = !!o.calm; G.unled = t; who = who || sort(); L += (tilt(o) - L) * Math.min(1, dt * 7); grown = Math.min(1, grown + dt / 1.3); rise = Math.min(1, rise + dt / 1.3); const size = 0.86 + 0.24 * clamp(X.L().size, 0.8, 1.5); box = null;
    if (hold && at === "ready") hold.t = Math.max(hold.t, t - 0.1);
    if (at === "lay") { if (grown > 0.75) { at = "board"; t0 = t; vz = 0; } }
    const c_ = place(s), h_ = heading(s), d_ = Math.hypot(c_.e, c_.n), big = size * far_(d_); if (at !== "off" && at !== "back") { spin += v * dt / 0.17; B = { ...c_, h: h_, big, roll: 0, a: smooth((rise - 0.35) / 0.6), up: at === "ride" ? 0 : -0.9 * (1 - smooth((rise - 0.35) / 0.6)) }; }

    if (at === "lay" || at === "board" || at === "back") {
      const g = world(T.P[0]), to = at === "lay" ? { e: g.e + r[0] * -0.2 + f[0] * 1.5, n: g.n + r[1] * -0.2 + f[1] * 1.5 } : g, x = to.e - G.e, y = to.n - G.n, d = Math.hypot(x, y) || 0.01, fast = at === "back" ? 17 : 5; vz = Math.min(fast, vz + 18 * dt, d * 4.5 + 0.7); G.e += x / d * vz * dt; G.n += y / d * vz * dt; const side = (x * V.r[0] + y * V.r[1]) / d * vz / 6;
      M.fast = 0.9; M.roll = (q) => side * 0.9 * (1.2 - 0.8 * q) + 0.1 * Math.sin(t * 9 - q * 4) * Math.min(1, vz / 4); M.hop = 0.05 * Math.abs(Math.sin(t * 8)) * Math.min(1, vz / 3);
      if (at === "back") { if (d < 9) { if (!B || !B.new) { rise = 0; s = 0; v = 0; tip = 0; } B = { ...world(T.P[0]), h: heading(0), big: size, roll: 0, a: smooth((rise - 0.35) / 0.6), up: -0.9 * (1 - smooth((rise - 0.35) / 0.6)), new: 1 }; } if (d < 1.6 && rise > 0.75) { at = "board"; t0 = t; } }
      if (at === "board" && d < 0.9) { at = "hop"; t0 = t; off = { e: G.e, n: G.n }; rustle(0.3, 200, 420, 0.1); } if (t - t0 > 9) { at = "hop"; t0 = t; off = { e: G.e, n: G.n }; } dash(); return true;
    }
    if (at === "hop") { const u = clamp((t - t0) / 0.6, 0, 1), k = smooth(u); G.e = off.e + (c_.e - off.e) * k; G.n = off.n + (c_.n - off.n) * k; box = { e: G.e, n: G.n, z: c_.z + 0.28 * size * k + 0.7 * Math.sin(u * Math.PI), h: h_, v: 0, big: 1 }; M.dip = 0.26 * k; M.la = M.ra = 0.7 * Math.sin(u * Math.PI); if (u >= 1) { at = "ready"; idle = t0 = t; who = sort(); thump(110, 58, 0.24, 0.2); rustle(0.2, 500, 240, 0.08); } dash(); return true; }
    if (at === "off") return thrown(o, size);

    /* on the rails */
    const slope = last_(T.slope, s), need = last_(T.lean, s), K_ = KINDS[kind];
    if (at === "ride") {
      v += (-9.81 * 0.42 * slope - v * v * K_.drag - 0.12) * dt; const u0 = s % T.N; if (v < 6 + Math.min(4, laps * 0.4)) v += (6 + Math.min(4, laps * 0.4) - v) * Math.min(1, dt * 3); s += v * dt; const u1 = s % T.N; if (o.calm) v = Math.min(v, 11);   /* somebody who's asked their phone for less movement gets a gentle ride, and nothing rushes at them */
      for (const j of T.joints) if ((u0 < j && u1 >= j) || (u1 < u0 && (j > u0 || j <= u1))) knock(d_, V, c_);
      if (u1 < u0) { laps++; fresh = true; held_ = -1; if (laps > best) { best = X.p().rode[kind] = laps; } read(); if (queued) give(queued); }
      /* nobody's pushed him, so he runs down, and stops where he started */
      if (fresh && u1 > 1 && u1 < 13 && v > 9.5) fresh = u1 < 11; else if (fresh && u1 >= 0 && v <= 9.5 && held_ !== laps) { if (u1 > 5) { fresh = false; } else if (u1 > 0.2) { v = 0; s = 0.0001 + u1; at = "slow"; t0 = t; off = { s: u1 }; } }
      /* the harder the bend and the faster he's going, the further he's thrown out of it. Leaning into it takes that off again, and leaning the wrong way adds a little to it, but not as much, because everybody's late now and then */
      const w = Math.abs(need), hard = 0.052 / K_.bias * (0.55 + 0.45 * smooth((s % T.N - 12) / 14)) /* the first bend comes up before anybody's ready for it */, sd = Math.sign(need) || 1, into = L * sd, throw_ = w < 0.012 ? 0 : v * v * w * hard - (into > 0 ? 1.75 : 0.6) * into * smooth(w / 0.05); tip += (clamp(throw_, -0.4, 2.6) - tip) * Math.min(1, dt * 4.2); B.side = sd; B.need = w < 0.02 ? 0 : clamp(v * v * w * hard - 0.3 - 1.2 * Math.max(0, into), 0, 1) * sd;
      if (tip > 0.55 || v > 17 || (tip > 0.3 && R() < 0.4)) { if (R() < dt * (30 + 60 * Math.max(0, tip))) spark(1, 0.6 + 0.6 * tip); if (tip > 0.6 && t > (run.sq || 0)) { run.sq = t + 0.22 + 0.2 * R(); const a = clamp(16 / (d_ + 6), 0.08, 0.6); rustle(0.3, 900, 1050, 0.13 * a); if (tip > 0.75) buzz(14); } }
      if (tip > 1) { come_off(o, sd, h_); return true; } read();
    } else if (at === "slow") { const k = clamp((t - t0) / 0.7, 0, 1); s = off.s * (1 - smooth(k)); v = 0; tip *= Math.exp(-dt * 6); if (k >= 1) { s = 0; at = "ready"; idle = t0 = t; tell(false); laps = 0; read(); } }
    else { v = 0; tip *= Math.exp(-dt * 6); if (t - idle > 75) { X.stop(); return true; } }

    const p = place(s), d = Math.hypot(p.e, p.n), h = heading(s), jolt = K_.shake * Math.min(1, v / 12) * (0.035 * drift(t * 21, 5) + 0.02 * drift(t * 37, 6)); B = Object.assign(B, p, { h, big: size * far_(d), z: p.z + Math.max(0, jolt) }); B.roll = 0.3 * L * smooth(v / 5) - (B.side || 1) * Math.max(0, tip) * 0.42 + jolt * 1.6;
    G.e = p.e; G.n = p.n; G.v = v; box = { e: p.e, n: p.n, z: B.z + 0.28 * size * far_(d), h, v, big: far_(d) }; near = d; ride(o, d, h, slope);
    if (at === "ride") { if (d < 4 && was >= 4 && s % T.N > T.home) { rustle(0.9, 260, 760, 0.4 * clamp(v / 16, 0.35, 1)); thump(110, 42, 0.6, 0.3); buzz(who === "mean" ? [40, 30, 90] : 40); if (who === "mean") growl(0.7, 0.32, 0.8); } dark = Math.max(dark - dt * 2.6, !o.calm && who === "mean" && d < 1.9 && s % T.N > T.home ? 1 : 0); was = d; } hum(d, V, p); dash(); return true;
  }
  /* how he sits, by what he's like. About is which way round he is to them: nothing is facing them */
  function ride(o, d, h, slope) {
    const { t, dt, V } = o, fast = smooth((v - 5) / 14), to = Math.atan2(-B.e, -B.n), going = at === "ride", about = going ? wrap(h - to) : 0; turn += wrap(about - turn) * Math.min(1, dt * (going ? 6 : 4)); M.turn = turn; M.fast = 0.5; const lean = B.roll, side = Math.sin(h) * V.r[0] + Math.cos(h) * V.r[1], back = -side * 0.3 * fast; rolled += (lean * 0.9 + back - rolled) * Math.min(1, dt * 8);
    const top = 0.2 * fast; M.roll = (q) => rolled * (1.35 - 0.6 * q) + top * Math.sin(t * 7.3 - q * 3) * (1 - q) * 0.4; M.dip = 0.26; const drop_ = slope < -0.06 ? smooth(-slope / 0.25) : 0;
    if (who === "bouncy") { M.la = 1.05 * Math.max(going ? 0.85 : 0.25, drop_) + 0.06 * Math.sin(t * 11); M.ra = 1.05 * Math.max(going ? 0.85 : 0.25, drop_) + 0.06 * Math.sin(t * 9.4 + 1); M.mouth = going ? 0.75 : 0.2; M.dip = 0.22 - 0.05 * Math.abs(Math.sin(t * (going ? 6 : 4))); }
    else if (who === "friend") { M.la = drop_ * 0.9; M.ra = Math.max(drop_ * 0.9, d < 17 && going ? 0.75 + 0.22 * Math.sin(t * 7) : 0); M.mouth = 0.45 * Math.max(drop_, going && d < 17 ? 0.7 : 0); }
    else if (who === "mean") { const c = going && s % T.N > T.home ? smooth((26 - d) / 14) : 0; M.la = M.ra = 0.75 * c; M.mouth = 1.3 * c; M.wild = c; M.nod = -0.4; M.dip = 0.26 - 0.06 * c; M.reach = c > 0.5 ? 1 : 0; }
    else if (who === "brood") { M.dip = 0.33; M.nod = -0.7; M.yaw = 1.1; }
    else if (who === "frantic") { M.yaw = 1.1 * Math.sin(t * 5.3); M.la = going ? 0.55 + 0.4 * Math.sin(t * 8.1) : 0; M.ra = going ? 0.55 + 0.4 * Math.sin(t * 6.7 + 2) : 0; M.dip = 0.25 + 0.05 * Math.sin(t * 6); M.mouth = 0.4; }
    else if (who === "cling") { M.dip = going ? 0.27 + 0.02 * Math.sin(t * 17) : 0.2; M.shut = going ? 1 : 0; M.nod = -0.5; }
    else { M.dip = going ? 0.26 : 0.2; M.yaw = 0.9 * Math.sin(t * 1.9); M.la = M.ra = 0.35 * drop_; }
    if (at === "ready") { M.tilt = 0.35 * Math.sin(t * 1.3); if (t - t0 > 6) M.nod = 0.6 * Math.max(0, Math.sin((t - t0) * 2.4)); }
  }
  /* thrown out. The cart goes over one way and he goes the other, head over heels, and comes down in a heap. He's never hurt: he goes to pieces, and pulls himself together again */
  function come_off(o, sd, h) {
    const { t } = o, sn = Math.sin(h), cs = Math.cos(h), u = s % T.N, bend = last_(T.lean, s) * (u < T.home ? 1 : -1), out = bend > 0 ? -1 : 1, j = clamp(v * 0.45, 3, 8.5); why = v > 18.5 && laps < 1 ? "fast" : ""; at = "off"; t0 = t; air = { e: G.e, n: G.n, z: B.z + 0.4, ve: sn * j + cs * out * 2.6, vn: cs * j - sn * out * 2.6, vz: 4.6 + 0.12 * v, spin: (B.side > 0 ? -1 : 1) * (7 + 0.2 * v), a: rolled, land: 0 };
    B.fly = { ve: sn * j * 0.8 + cs * out * 0.6, vn: cs * j * 0.8 - sn * out * 0.6, vz: 2.4, w: -B.side * 5.5, t }; for (let i = 0; i < 40; i++) spark(1, 1.6); const a = clamp(20 / (Math.hypot(G.e, G.n) + 8), 0.18, 1); thump(160, 48, 0.5, 0.42 * a); rustle(0.7, 900, 220, 0.34 * a); growl(0.4, 0.22 * a, 1.6); buzz([50, 40, 90]); tell(true); X.did("cart"); laps = 0; v = 0; queued = 0; quiet();
  }
  function thrown(o, size) {
    const { t, dt } = o, q = air, u = t - t0, big = far_(Math.hypot(q.e, q.n)); if (B && B.fly) { const b = B.fly; b.vz -= 9.8 * dt; B.e += b.ve * dt; B.n += b.vn * dt; B.z += b.vz * dt; B.roll += b.w * dt; if (B.z < 0.1) { B.z = 0.1; if (b.vz < -1) { thump(140, 60, 0.3, 0.12); rustle(0.3, 700, 260, 0.1); } b.vz *= -0.35; b.ve *= 0.5; b.vn *= 0.5; b.w *= 0.3; } B.a = 1 - smooth((u - 1.2) / 0.9); if (B.a <= 0) B = null; }
    if (!q.land) { q.vz -= 9.8 * dt; q.e += q.ve * dt; q.n += q.vn * dt; q.z += q.vz * dt; q.a += q.spin * dt; if (q.z < 0.05 && q.vz < 0) { q.z = 0; q.land = t; q.a = Math.round(q.a / TAU) * TAU + wrap(q.a) * 0.4; thump(120, 46, 0.4, 0.26); rustle(0.8, 420, 160, 0.22); buzz(40); } }
    G.e = q.e; G.n = q.n; const w = q.land ? t - q.land : 0; box = { e: q.e, n: q.n, z: q.z, h: 0, v: 0, big }; M.la = M.ra = q.land ? 0 : 1; M.mouth = q.land ? 0 : 1.2; M.wild = q.land ? 0 : 1; M.fast = 0.8; if (q.land) q.a *= Math.exp(-dt * 7); M.roll = (y) => q.a + (q.land ? 0 : 0.35 * Math.sin(t * 8 - y * 3)) * (1 - y); M.lift = q.land ? 0 : 0.1;
    if (q.land) { M.burst = smooth(w / 0.12) * (1 - smooth((w - 0.35) / 1.3)); M.dip = 0.25 * (1 - smooth((w - 0.9) / 0.9)); const z = smooth((w - 1.5) / 0.3) * (1 - smooth((w - 2.5) / 0.4)); M.tilt = 0.9 * Math.sin(t * 5) * z; M.side = 0.3 * Math.sin(t * 4 + 1) * z;
      if (w > 2.1 && who === "mean" && !q.said) { q.said = 1; growl(0.8, 0.26, 0.7); } if (who === "bouncy" && w > 1.9) { M.hop = 0.16 * Math.abs(Math.sin(w * 9)); M.la = M.ra = 0.9; M.mouth = 0.6; } if (who === "cling") M.dip = Math.max(M.dip, 0.2 * z); if (w > 2.9) { at = "back"; t0 = t; vz = 0; box = null; B = null; read(); } } dash(); return true;
  }
  function tell(fell) {
    const n = laps, N = n === 1 ? "once" : n === 2 ? "twice" : n + " times", top = n > 1 && n >= best; if (fell) X.say(why ? "Too fast for the first bend, and he came off. Push him a bit softer." : n ? "He came off, after going round " + N + (top ? ". That\u2019s your best on this line." : ".") : "He came off. Lean him the way the bend goes."); else if (n) X.say("He went round " + N + ", then ran out of speed. Flick him again as he goes by to keep him going."); if (!fell && n) X.did("cart");
  }

  /* ---------- what it says ---------- the line's own name, how many times round and how fast, in the lettering that readings have */
  function read() {
    let e = $("#pt-cart"); if (!e) { e = document.createElement("div"); e.id = "pt-cart"; e.setAttribute("aria-live", "off"); e.innerHTML = "<b></b><span></span>"; const st = document.createElement("style"); st.textContent = "#pt-cart{position:fixed;left:93px;top:calc(var(--pt-chip,92px) + 8px);z-index:1;max-width:calc(100vw - 186px);pointer-events:none;font:500 .82rem/1.45 ui-monospace,\"SF Mono\",Menlo,Consolas,\"Roboto Mono\",\"DejaVu Sans Mono\",monospace;color:rgb(var(--c,255,214,120));text-shadow:0 0 6px #04070a,0 0 3px #04070a,0 0 10px rgba(var(--c,255,214,120),.4);opacity:0;transition:opacity .5s}#pt-cart.on{opacity:1}#pt-cart b,#pt-cart span{display:block;font-weight:500}#pt-cart span{color:#e9efe9}.pt-open #pt-cart,body:has(#card:not([hidden])) #pt-cart{opacity:0}"; document.head.append(st); document.body.append(e); }
    const b = $("#pt-chip"), mph = Math.round(v * 2.237 / 2) * 2, line = names[0].n, k = [line, at === "ride" ? "Round " + (laps + 1) + "  " + mph + " mph" : best ? "Best: " + best + (best === 1 ? " round" : " rounds") : "Waiting for a push"]; e.classList.add("on"); const key = k.join() + (b ? b.offsetHeight : ""); if (shown !== key) { shown = key; e.style.setProperty("--c", KINDS[kind].rgb); if (b) e.style.setProperty("--pt-chip", b.offsetTop + b.offsetHeight + "px"); e.firstChild.textContent = k[0]; e.lastChild.textContent = k[1]; }
  }
  const dash = () => { if (at !== "ride") read(); };

  /* ---------- the noise it makes ---------- wheels on old rails: one low rumble that follows how fast he is, how far off, and which side. It's made only while he's moving */
  let snd = null; function hum(d, V, p) {
    const ac = VeilSound.ac(), out = VeilSound.out(); if (!ac || !out || !VeilSound.loud() || at !== "ride") return quiet();
    if (!snd) { const n = ac.sampleRate * 5, b = ac.createBuffer(1, n, ac.sampleRate), D = b.getChannelData(0); let y = 0, w = 1; for (let i = 0; i < n; i++) { if (i % 1500 === 0) w += (0.35 + 1.1 * R() - w) * 0.5; y = 0.965 * y + 0.035 * (R() * 2 - 1); D[i] = y * 9 * w * Math.min(1, i / 3000, (n - i) / 3000); } const a = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(), q = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); a.buffer = b; a.loop = true; l.type = "lowpass"; l.Q.value = 0.8; g.gain.value = 0; a.connect(l).connect(g).connect(q).connect(out); a.start(); snd = { a, l, g, q }; }
    const now = ac.currentTime, near_ = clamp(5 / (d + 3), 0.03, 1); snd.g.gain.setTargetAtTime(0.42 * near_ * smooth(v / 14), now, 0.06); snd.l.frequency.setTargetAtTime(160 + 34 * v * (0.35 + 0.65 * near_), now, 0.08); snd.a.playbackRate.setTargetAtTime(0.6 + v / 22, now, 0.1); if (snd.q.pan) snd.q.pan.setTargetAtTime(clamp((p.e * V.r[0] + p.n * V.r[1]) / Math.max(1, d), -1, 1) * 0.85, now, 0.08);
  }
  function quiet() { if (!snd) return; const q = snd, ac = VeilSound.ac(); snd = null; try { q.g.gain.setTargetAtTime(0, ac.currentTime, 0.12); q.a.stop(ac.currentTime + 0.8); q.a.onended = () => q.q.disconnect(); } catch (e) { /* it had stopped */ } }
  function knock(d) { const a = clamp(7 / (d + 4), 0, 1); if (a < 0.16) return; const k = (kind === "road" ? 0.17 : 0.09) * a * (0.7 + 0.6 * R()); thump(190 + 60 * R(), 90, 0.07, k); thump(170 + 50 * R(), 80, 0.07, k * 0.8, 0.52 / Math.max(6, v)); if (kind === "road" && d < 12) buzz(8); }

  /* ---------- drawing it ---------- */
  const proj = (o, q) => spot(o, q.e, q.n, q.z);
  /* the rails are two threads of the line's own light that waver and thin out, never ruled lines, with sleepers under them close to, and mist hanging down where they're off the ground */
  function rails(o, first) {
    const { c, t, haze } = o, rgb = KINDS[kind].rgb, mine = Math.hypot(G.e, G.n), n = T.N, reach = smooth(grown) * 1.05 * n, L_ = []; let i = 0;
    while (i <= n) { const p = last_(T.P, i), w = world(p), h = heading(i), d = Math.hypot(w.e, w.n), g = 0.31 * (1 + (far_(d) - 1) * 0.55), cs = Math.cos(h), sn = Math.sin(h), A = spot(o, w.e - cs * g, w.n + sn * g, w.z), C = spot(o, w.e + cs * g, w.n - sn * g, w.z); L_.push({ A, C, d, i, z: w.z, w }); if (i >= n) break; i = d < 13 ? Math.round(i * 4 + 1) / 4 : d < 30 ? Math.floor(i) + 1 : Math.floor(i) + 2; if (i > n) i = n; }
    c.save(); const lit = B && at === "ride" ? s % n : -99;
    for (let k = 1; k < L_.length; k++) {
      const a = L_[k - 1], b = L_[k]; if (!a.A || !b.A || !a.C || !b.C || (b.d > mine) !== first) continue; const on = smooth((reach - b.i) / 6) * dim; if (on <= 0) continue; const q = b.A[2], far = 1 - 0.55 * smooth((b.d - 22) / 34), glow = Math.exp(-Math.pow(Math.min(Math.abs(b.i - lit), n - Math.abs(b.i - lit)) / 5, 2)), al = on * far * (0.5 + 0.3 * drift(b.i * 0.31 - t * 0.7, 31) + 0.5 * glow);
      const whole = b.i % 1 === 0; c.lineCap = "round"; if (whole && b.d < 26) { const m = 0.24, ax = b.A[0] + (b.A[0] - b.C[0]) * m, ay = b.A[1] + (b.A[1] - b.C[1]) * m + 0.05 * q, bx = b.C[0] + (b.C[0] - b.A[0]) * m, by = b.C[1] + (b.C[1] - b.A[1]) * m + 0.05 * q; c.globalCompositeOperation = "source-over"; c.strokeStyle = "rgba(46,38,34," + (0.85 * on * (1 - smooth((b.d - 14) / 12))).toFixed(3) + ")"; c.lineWidth = clamp(0.13 * q * (b.A[1] > o.H * 0.5 ? 0.5 : 0.3), 1, 15); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
      if (whole && b.z > 0.7 && b.i % 4 < (b.d < 30 ? 1 : 2)) { const g = spot(o, b.w.e, b.w.n, 0); if (g) { const x = (b.A[0] + b.C[0]) / 2, y = (b.A[1] + b.C[1]) / 2, m = 7; c.globalCompositeOperation = "lighter"; for (let j = 1; j <= m; j++) { const v_ = j / m; haze(x + (g[0] - x) * v_ + 0.05 * q * drift(t * 0.3 + b.i + j, 33), y + (g[1] - y) * v_, Math.max(1.5, 0.09 * q * (1 - 0.3 * v_)), Math.max(2, (g[1] - y) / m * 0.8), rgb, 0.3 * on * far * (1 - 0.75 * v_)); } } }
      c.lineCap = "butt"; c.globalCompositeOperation = "lighter"; for (const [u, w] of [[a.A, b.A], [a.C, b.C]]) { c.beginPath(); c.moveTo(u[0], u[1]); c.lineTo(w[0], w[1]); c.strokeStyle = "rgba(" + rgb + "," + (0.13 * al).toFixed(3) + ")"; c.lineWidth = clamp(0.16 * q, 3.5, 26); c.stroke(); c.strokeStyle = "rgba(" + rgb + "," + (0.8 * al).toFixed(3) + ")"; c.lineWidth = clamp(0.034 * q, 0.9, 5.5); c.stroke(); }
    }
    /* lights that run along it, and more of them just ahead of him */
    c.globalCompositeOperation = "lighter"; for (let k = 0; k < 16; k++) { const u = (k * n / 16 + t * (5 + (k % 3) * 1.7)) % n; if (u > reach) continue; const w = place(u), d = Math.hypot(w.e, w.n); if ((d > mine) !== first) continue; const P = spot(o, w.e, w.n, w.z + 0.06); if (!P) continue; const q = clamp(0.05 * P[2], 1.2, 9), a = 0.5 * dim * (0.6 + 0.4 * Math.sin(t * 3 + k)); haze(P[0], P[1], q * 2.6, q * 2, rgb, 0.4 * a); haze(P[0], P[1], q * 0.8, q * 0.8, "255,250,236", a); }
    c.restore();
  }
  /* the tub: old planks, narrower at the bottom, held with iron. a is along it, b across, and z up. It's worked out in the round, so it turns as it goes */
  const EDGE = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  function tub(o, first) {
    const q = B; if (!q || q.a <= 0) return; const { c, haze, t } = o, al = q.a * dim, k = q.big, base = spot(o, q.e, q.n, Math.max(-0.9, q.z + (q.up || 0) * k)); if (!base || al <= 0) return; const sn = Math.sin(q.h), cs = Math.cos(q.h), ra = q.roll, cr = Math.cos(ra), sr = Math.sin(ra), z0 = q.z + (q.up || 0) * k;
    const at_ = (a, b, z) => { const P = spot(o, q.e + (sn * a + cs * b) * k, q.n + (cs * a - sn * b) * k, z0 + z * k); if (!P) return null; const y0 = q.fly ? base[1] - 0.5 * k * base[2] : base[1], x = P[0] - base[0], y = P[1] - y0; return [base[0] + x * cr - y * sr, y0 + x * sr + y * cr, P[2]]; };
    const top = EDGE.map(([a, b]) => at_(a * 0.7, b * 0.47, 0.98)), low = EDGE.map(([a, b]) => at_(a * 0.5, b * 0.33, 0.3)); if (top.some((x) => !x) || low.some((x) => !x)) return; const px = base[2] * k, sides = [0, 1, 2, 3].map((i) => { const j = (i + 1) % 4, P = [low[i], low[j], top[j], top[i]]; let A = 0; P.forEach((m, z) => { const w = P[(z + 1) % 4]; A += m[0] * w[1] - w[0] * m[1]; }); return { P, seen: A > 0, i, w: Math.abs(A) }; });
    c.save(); c.lineJoin = c.lineCap = "round"; const path = (P) => { c.beginPath(); P.forEach((m, i) => (i ? c.lineTo(m[0], m[1]) : c.moveTo(m[0], m[1]))); c.closePath(); }, mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const wheel = (a, b) => { const P = []; for (let i = 0; i < 14; i++) { const w = i / 14 * TAU, m = at_(a + 0.17 * Math.cos(w), b, 0.17 + 0.17 * Math.sin(w)); if (!m) return; P.push(m); } c.globalCompositeOperation = "source-over"; c.globalAlpha = al; path(P); c.fillStyle = "#14161a"; c.fill(); c.strokeStyle = "#6f6a68"; c.lineWidth = Math.max(0.8, 0.035 * px); c.stroke(); c.strokeStyle = "rgba(150,140,130,.55)"; c.lineWidth = Math.max(0.6, 0.02 * px); for (let i = 0; i < 3; i++) { const w = i / 3 * Math.PI - spin, m = at_(a + 0.14 * Math.cos(w), b, 0.17 + 0.14 * Math.sin(w)), n = at_(a - 0.14 * Math.cos(w), b, 0.17 - 0.14 * Math.sin(w)); if (m && n) { c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(n[0], n[1]); c.stroke(); } } };
    const nearB = sides[1].seen ? 1 : sides[3].seen ? -1 : 0;   /* 1 is its right side */
    if (first) {
      /* a dull light on the ground under it, the far wheels, and the inside, which he lights up */
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; haze(base[0], base[1] - 0.05 * px, 0.75 * px, 0.16 * px, "2,6,8", 0.55 * al); for (const a of [-0.37, 0.37]) wheel(a, nearB ? -nearB * 0.33 : 0.33); if (!nearB) for (const a of [-0.37, 0.37]) wheel(a, -0.33);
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
  function flying(o) { const { c, dt, t, haze } = o; sparks = sparks.filter((q) => t - q.t < q.long); if (!sparks.length) return; c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; for (const q of sparks) { const A = proj(o, q); q.vz -= 9 * dt; q.e += q.ve * dt; q.n += q.vn * dt; q.z += q.vz * dt; if (q.z < 0.02) { q.z = 0.02; q.vz *= -0.4; } const C = proj(o, { e: q.e + q.ve * 0.03, n: q.n + q.vn * 0.03, z: q.z + q.vz * 0.03 }); if (!A || !C) continue; const u = (t - q.t) / q.long, a = (1 - u) * dim, w = clamp(q.r * A[2], 0.8, 5); c.strokeStyle = "rgba(255," + (220 - 90 * u | 0) + "," + (150 - 110 * u | 0) + "," + a.toFixed(3) + ")"; c.lineWidth = w; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(C[0], C[1]); c.stroke(); haze(A[0], A[1], w * 3, w * 3, HOT, 0.3 * a); } c.restore(); }
  /* the side of the screen that they need to lean towards lights up, before he's thrown */
  let edge = 0; function hint(o) { const { c, W, H, dt } = o, want = at === "ride" && B ? B.need || 0 : 0; edge += (want - edge) * Math.min(1, dt * 7); if (Math.abs(edge) > 0.03) { const x = edge > 0 ? W : 0, w = 86, g = c.createLinearGradient(x, 0, x + (edge > 0 ? -w : w), 0), a = Math.min(1, Math.abs(edge)); g.addColorStop(0, "rgba(255,178,92," + (0.62 * a * dim).toFixed(3) + ")"); g.addColorStop(0.35, "rgba(255,150,70," + (0.2 * a * dim).toFixed(3) + ")"); g.addColorStop(1, "rgba(255,150,70,0)"); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(edge > 0 ? W - w : 0, 0, w, H); c.restore(); } if (dark > 0.01) { c.save(); c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(3,12,9," + (0.8 * smooth(dark)).toFixed(3) + ")"; c.fillRect(0, 0, W, H); c.restore(); } }
  /* first is what's behind him, and then the rest goes over him */
  function draw(o, first) { if (!at || !T) return; if (first) { rails(o, true); tub(o, true); } else { tub(o, false); rails(o, false); flying(o); hint(o); } }
  /* the game's been stopped: it fades, and doesn't click off */
  function fade(o) { if (!at) return; if (X.riding()) { left = 0; dim = 1; return; } if (!left) { left = o.t; box = null; quiet(); G.unled = o.t; const e = $("#pt-cart"); if (e) e.classList.remove("on"); shown = ""; } dim = 1 - (o.t - left) / 0.8; if (dim <= 0) { at = ""; B = null; sparks = []; who = ""; dark = 0; return; } rails(o, true); rails(o, false); tub(o, true); tub(o, false); }
  return { start, run, draw, fade, grab, drag, drop, all: () => [O, ...sparks, ...(air && at === "off" ? [air] : []), ...(at === "off" && B ? [B] : [])], over: () => false, another, waiting: () => at === "ready" || at === "board" || at === "lay", seat, push, lean: (x) => { hands.k = x; }, state: () => ({ at, s, v, tip, L, laps, kind, n: T && T.N, home: T && T.home, need: B && B.need, who, best }) };
};
