/* The Haunted Isles: the spirit guide and the space he's in. James, 1 January 2027, 07:15. Three things:
   tug()   "a bit of elasticity and movement if I pull him about the page a little bit. I shouldn't be able to move him about anywhere... spring back or not go quite where I'm moving him". He's on a spring. He follows a finger part of the way, his arms come open as he goes, and he swings back when he's let go
   antic() "remember there's depth to the screen... you want to feel like the page is a window into a world". deeper: down into the ground in front, and up again further back. away: off down a ley line or old road, or straight out over the horizon, and back. "I'm not saying over egg it". M.deep is how many times further off than usual he is, and M.at a spot on the ground
   air()   "you should feel that in not just the noises, but in the environment as well. So darker, more erratic where appropriate, lighter, bubblier, softer, sprightlier". It goes by what he's turned into and by how he is this minute, and comes and goes slowly
   And two that go with them: munch(), so that no two meals sound the same, and wants(), what he'd like to play (07:23). js/veil-pet.js fetches it, and works without it. */
window.GuideWorld = function (X, PET_) {
  "use strict";
  const { G, M, clamp, smooth, rustle, thump, S, R, p, shares, doing, drift, spot } = PET_, MO = X.MO, TAU = Math.PI * 2;
  const up = (u, a, b) => smooth((u - a) / (b - a)), hump = (u, a, b, c, d) => up(u, a, b) * (1 - up(u, c, d)), bit = (k, l = 1) => PET_.bit(k, l), wait = (a, m, top = 1e9) => Math.min(top, a - m * Math.log(1 - R()));
  const other = (() => { const past = {}; return (name, L) => { const q = past[name] || (past[name] = []), free = L.filter((k) => !q.includes(k)), k = free[R() * free.length | 0] || L[0]; q.push(k); if (q.length > Math.min(2, L.length - 1)) q.shift(); return k; }; })();

  /* ---------- on a spring ---------- */
  const T = { on: false, x0: 0, y0: 0, x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, t: 0, full: 0, said: 0 };
  const grip = (x, y) => { Object.assign(T, { on: true, x0: x, y0: y, x, y, t: X.now(), full: 0 }); }, move = (x, y) => { if (!T.on) return; T.x = x; T.y = y; };
  /* where that many pixels across and up or down comes to on the ground: metres to the side, and how many times further off */
  const there = (o, dx, dy) => { const d = Math.hypot(G.e, G.n) || 4, y = 1.6 * o.F / d, k = clamp(y / Math.max(y * 0.42, y + dy), 0.72, 2.3); return [dx * d / o.F, k]; };
  /* let go, he stays about half of the way to where he was put, and the rest of it is the spring. Never off the edge */
  function settle() { const o = X.last(); if (!o || X.HOME) return; const r = o.V.r, [go, k] = there(o, T.dx * 0.55, T.dy * 0.55), d = Math.hypot(G.e, G.n) || 4, edge = 0.72 * d * o.W / 2 / o.F, x0 = G.e * r[0] + G.n * r[1], go_ = clamp(x0 + go, -Math.max(edge, Math.abs(x0)), Math.max(edge, Math.abs(x0))) - x0, far = clamp(d * k, 2.9, 8) / d; G.e = (G.e + r[0] * go_) * far; G.n = (G.n + r[1] * go_) * far; if (go) T.dx *= 1 - 0.55 * go_ / go; T.dy *= 0.45; }
  function loose(torn) {
    if (!T.on) return; T.on = false; const far = Math.hypot(T.dx, T.dy), s = shares(); if (far < 16) return; if (!torn) settle(); rustle(0.16 + 0.1 * R(), 420, 210, 0.05 + 0.0012 * far);
    if (X.now() - T.said > 5 && far > 30) { T.said = X.now(); if (torn || s.mean > 0.5) bit("huff", 0.8); else if (s.bouncy + s.friend > 0.5 && R() < 0.6) setTimeout(() => PET_.speak(0.6, "content"), 380); else bit("drip", 0.7); }
  }
  function spring(o) {
    const s = shares(), slack = clamp(1 + 0.3 * s.bouncy + 0.2 * s.friend + 0.15 * s.cling - 0.45 * s.mean - 0.35 * s.brood - 0.3 * s.husk, 0.45, 1.35) * (X.HOME ? 0.55 : 1), mx = 150 * slack, my = 78 * slack; let tx = 0, ty = 0;
    if (T.on) { const ease = (d, m) => m * Math.tanh(d / (m * 1.25)); tx = ease(T.x - T.x0, mx); ty = ease(T.y - T.y0, my); const hard = Math.hypot(T.x - T.x0, T.y - T.y0) > 210; T.full = hard ? T.full + o.dt : 0; if (T.full > 0.05 && T.full - o.dt <= 0.05 && R() < 0.5) bit("creak", 0.5); /* held out at the end of it, the mean ones won't have it for long */ if (T.full > (s.mean + s.brood + s.frantic > 0.5 ? 1 : 1e9)) { loose(true); MO.jt = 1.8 * (T.dx < 0 ? 1 : -1); } if (!G.want || X.playing()) T.on = false; }
    for (let left = o.dt; left > 0; left -= 0.008) { const d = Math.min(0.008, left), k = T.on ? 95 : 62, c = T.on ? 15 : 4.6 + 3 * (s.brood + s.husk) - 1.2 * s.bouncy; T.vx += ((tx - T.dx) * k - T.vx * c) * d; T.vy += ((ty - T.dy) * k - T.vy * c) * d; T.dx += T.vx * d; T.dy += T.vy * d; }
    const far = Math.hypot(T.dx, T.dy); if (far < 0.3 && !T.on) { T.dx = T.dy = T.vx = T.vy = 0; MO.go = MO.fast = 0; MO.deep = 1; return; }
    /* James, 1 January 2027, 08:21: "it shouldn't just stretch him, it should move him on screen in terms of location". So his feet go too. Across is across, and up the picture is further off, because it's a real piece of ground he's on. The lean is only how far the rest of him is behind */
    const P = there(o, T.dx, T.dy), r = o.V.r, k = clamp(far / 70, 0, 1.3), d0 = Math.hypot(G.e, G.n) || 4; MO.go = P[0]; MO.deep = P[1]; MO.fast = clamp(0.35 + far / 60, 0, 1); MO.side += 0.0035 * T.dx + 0.0008 * T.vx; MO.tilt += 0.003 * T.dx + 0.0011 * T.vx; MO.yaw += 0.004 * T.dx;
    /* and he comes open as he's drawn out. The arm on the side he's being pulled from trails */
    if (k > 0.1) { M.la = Math.max(M.la, 0.42 * k * (T.dx > 0 ? 0.55 : 1)); M.ra = Math.max(M.ra, 0.42 * k * (T.dx > 0 ? 1 : 0.55)); M.quick = Math.max(M.quick, 0.5 * k); }
  }

  /* ---------- further off and nearer ---------- */
  const HAB = { deeper: 10.5, away: 13 };
  const step = (n) => ((doing.g || 0) < n ? ((doing.g = n), true) : false), reach = (o, k) => 0.55 * (Math.hypot(G.e, G.n) || 4) * o.W / 2 / o.F * (k || 1) - 0;
  function deeper(o, u, s) {
    if (!doing.D) { const far = 2.4 + 3.4 * R(), two = R() < 0.55, w = reach(o), x0 = G.e * o.V.r[0] + G.n * o.V.r[1]; doing.D = [{ k: far, go: -s * w * (0.2 + 0.8 * R()) - x0 }, two ? { k: R() < 0.5 ? 0.78 : far * (1.5 + 0.8 * R()), go: s * w * 0.8 * R() - x0 } : null];   /* never half off the edge */ doing.two = two; }
    const two = doing.two, a = 0.115, H = two ? [[0.17, 0.26, 0.4, 0.49], [0.55, 0.64, 0.73, 0.81]] : [[0.17, 0.27, 0.6, 0.7]], end = two ? 0.87 : 0.78; let show = 1 - up(u, 0.01, a), k = 1, go = 0;
    H.forEach((h, i) => { if (u >= h[0] - 0.045) { const d = doing.D[i]; k = d.k; go = d.go; show = hump(u, ...h); if (step(i + 1)) { X.sunk(); rustle(0.3, 300, 200, 0.05); rustle(0.5, 240, 420, 0.05, 0.5); } } }); if (u >= end - 0.045) { k = 1; go = 0; show = up(u, end, end + 0.115); if (step(9)) X.sunk(); }
    if (u < a && step(0.5)) rustle(0.5, 380, 150, 0.1); M.deep = k; M.go = go; M.dip = 1.14 * (1 - show); M.hop = 0.05 * Math.sin(clamp((show - 0.7) / 0.3, 0, 1) * Math.PI); M.tilt = 0.14 * Math.sin(o.t * 5.5) * (show > 0.02 && show < 0.98 ? 1 : 0);
    const i = H.findIndex((h) => u > h[1] && u < h[2]); if (i >= 0) { const q = (u - H[i][1]) / (H[i][2] - H[i][1]), sh = shares(), sly = sh.mean + sh.thief + sh.brood > 0.5; if (sly) { M.dip = Math.max(M.dip, 0.62); M.yaw = 0.5 * Math.sin(q * 5); } else if (k > 1.5) { M.ra = 0.85 * hump(q, 0.15, 0.3, 0.75, 0.9); M.tilt = 0.35 * Math.sin(q * 17) * hump(q, 0.2, 0.35, 0.7, 0.85); } else M.tilt = 0.5 * s * hump(q, 0.1, 0.3, 0.7, 0.9); }
  }
  /* off he goes. Down the nearest line if there is one in front of them, and otherwise straight out, till he's gone over the edge of the land. He's small long before that */
  function away(o, u, s) {
    const d0 = Math.hypot(G.e, G.n) || 4, V = o.V; if (!doing.P) {
      const look = Math.atan2(V.f[0], V.f[1]), half = Math.atan(o.W / 2 / o.F); let P = null; try { const tr = PET_.Pl && PET_.PAL.e != null && PET_.Pl.track(o); if (tr) P = tr.P; } catch (e) { /* no line, then */ }
      if (!P) { const a = look + half * (0.75 * (2 * R() - 1)), b = a + 0.16 * (2 * R() - 1); P = []; for (let i = 0; i < 16; i++) { const d = 6 + 7.5 * i, c = a + (b - a) * i / 15; P.push({ e: Math.sin(c) * d, n: Math.cos(c) * d }); } }
      P = [{ e: G.e, n: G.n }, ...P]; const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i].e - P[i - 1].e, P[i].n - P[i - 1].n)); doing.P = P; doing.L = L; doing.back = 0.56 + 0.1 * R(); }
    doing.P[0].e = G.e; doing.P[0].n = G.n; const P = doing.P, L = doing.L, all = Math.min(L[L.length - 1], 150), at = (m) => { let i = 1; while (i < L.length - 1 && L[i] < m) i++; const f = clamp((m - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1); return [P[i - 1].e + (P[i].e - P[i - 1].e) * f, P[i - 1].n + (P[i].n - P[i - 1].n) * f]; };
    const out = clamp((u - 0.07) / 0.36, 0, 1), b = doing.back, home = clamp((u - b) / (0.95 - b), 0, 1), go = u < b ? Math.pow(out, 1.7) * all : all * Math.pow(1 - home, 1.6), q = at(go); M.at = q; M.run = 1; M.fast = u > 0.07 && u < 0.95 ? 1 : 0;
    MO.turn = Math.PI * 0.94 * s * (u < b ? up(u, 0.01, 0.07) : 0); const gone = u < b ? up(u, 0.39, 0.45) : 1 - up(u, b, b + 0.05); M.dip = 1.1 * gone; M.tilt = 0.2 * Math.sin(o.t * 9) * (u > 0.07 && u < 0.43 || home > 0 && home < 0.95 ? 1 : 0); M.hop = 0.05 * Math.abs(Math.sin(o.t * 7)) * (1 - gone); M.la = M.ra = 0.25 * M.fast;
    if (u > 0.05 && step(1)) { rustle(0.5, 300, 620, 0.13); rustle(0.7, 420, 200, 0.06, 0.45); } if (u > 0.95 && step(2)) bit("blow", 0.8);
  }
  const antic = (o, k, s, u) => (k === "deeper" ? deeper(o, u, s) : away(o, u, s));
  const weigh = (V, o) => { const q = p(), s = shares(), ok = !X.HOME && !o.beside && !o.aim && !o.inside; if (!ok) return; V.deeper = 1.2 + 0.9 * q.wild + s.thief + 0.8 * s.bouncy; V.away = (0.7 + 0.9 * q.wild + 0.7 * s.frantic + 0.7 * s.bouncy) * (PET_.heavy() > 0.3 ? 0.1 : 1) * (q.full < 0.2 ? 0.2 : 1); };

  /* ---------- what it's like round him ---------- all of it from two numbers that move slowly: how dark, and how light. And a third for how jumpy. Nothing here is solid and nothing covers what somebody's looking at */
  const A = { dark: 0, light: 0, jumpy: 0, soft: 0, hit: 0, hitAt: 0, sound: 0 }, B = [];
  function weather(o) {
    const s = shares(), fear = PET_.fear || 0, on = G.want ? smooth((G.up - 0.4) / 0.5) * (X.playing() ? 0.25 : 1) : 0, cross = clamp(MO.cross, 0, 1), joy = clamp(MO.joy, 0, 1), dark = clamp(0.75 * s.mean + 0.65 * s.brood + 0.45 * s.husk + 0.3 * s.thief + 0.65 * cross + 0.55 * fear - 0.35 * joy, 0, 1), light = clamp(0.8 * s.bouncy + 0.5 * s.friend + 0.25 * s.cling + 0.45 * joy - 0.9 * dark, 0, 1), jumpy = clamp(0.8 * s.frantic + 0.45 * s.mean + 0.7 * cross + 0.4 * fear, 0, 1), soft = clamp(s.friend + 0.7 * s.cling + 0.3 * s.husk, 0, 1);
    const k = Math.min(1, o.dt * 0.55); for (const [n, v] of [["dark", dark * on], ["light", light * on], ["jumpy", jumpy * on], ["soft", soft]]) A[n] += (v - A[n]) * k;
    if (A.sound && o.t > A.sound && on > 0.9 && fear < 0.3) { A.sound = o.t + wait(13 - 5 * A.jumpy, 16, 70); if (A.dark > 0.35) bit(other("dark", ["rumble", "gust", "creak", "none"]), 0.55 + 0.4 * A.dark); else if (A.light > 0.3) bit(other("light", ["bubbles", "drip", "bubbles2", "none"]).replace("2", ""), 0.5 + 0.4 * A.light); } else if (!A.sound) A.sound = o.t + wait(7, 6);
  }
  function behind(o) {
    weather(o); if (A.dark + A.light < 0.03 || G.up < 0.05) return; const { c, haze, t, W, H } = o, [x, h, y] = X.bone(12), [hx, , hy] = X.bone(4), calm = o.calm ? 0 : 1, seen_ = [x, h, y, hx, hy].every(Number.isFinite), cy = A.cy = seen_ ? clamp(hy - 0.5 * h, -0.3 * H, 1.3 * H) : A.cy == null ? 0.4 * H : A.cy, cx = A.cx = seen_ ? clamp(hx, -0.5 * W, 1.5 * W) : A.cx == null ? W / 2 : A.cx;   /* he may be behind them, and then he isn't anywhere in the picture */
    if (A.dark > 0.03) {
      /* the light goes out of the picture from the edges in, and where he's jumpy it gutters like a candle */
      if (t > A.hitAt) { A.hitAt = t + wait(0.25, 1.9 - 1.3 * A.jumpy, 6); A.hit = calm * A.jumpy * (0.35 + 0.65 * R()); } A.hit *= Math.exp(-o.dt * 7); const a = 0.78 * A.dark * (1 - 0.55 * A.hit) * (1 - 0.06 * drift(t * 0.5, 501));
      if (!X.HOME) { c.globalCompositeOperation = "source-over"; const r = Math.max(W, H) * 0.86, g = c.createRadialGradient(cx, cy, r * 0.16, cx, cy, r); g.addColorStop(0, "rgba(1,5,7,0)"); g.addColorStop(0.5, "rgba(1,5,7," + (0.5 * a).toFixed(3) + ")"); g.addColorStop(1, "rgba(1,4,6," + a.toFixed(3) + ")"); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120); }
      if (!seen_) { c.globalCompositeOperation = "lighter"; return; }
      /* and something black lies along the ground round him */
      c.globalCompositeOperation = "source-over"; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + t * 0.05, w = (0.34 + 0.16 * drift(t * 0.22 + i, 510 + i)) * h; haze(x + Math.cos(q) * w * 1.25, y + Math.sin(q) * w * 0.2 - 0.02 * h, 0.2 * h, 0.07 * h, "3,14,14", 0.4 * A.dark); } c.globalCompositeOperation = "lighter";
      /* shadows that go by behind him, never at the same time or the same way */
      if (A.jumpy > 0.25 && calm) { const n = Math.floor(t / 2.7), v = (q) => { const z = Math.sin(n * 91.7 + q * 47.3) * 9631.7; return z - Math.floor(z); }; if (v(1) < 0.2 + 0.55 * A.jumpy) { const u = (t / 2.7 - n) / (0.24 + 0.2 * v(2)) - v(3); if (u > 0 && u < 1) { const w = v(4) < 0.5 ? 1 : -1, X_ = hx + w * (u - 0.5) * 2.3 * h, Y_ = cy + (v(5) - 0.5) * 0.7 * h; c.globalCompositeOperation = "source-over"; for (let i = 0; i < 6; i++) haze(X_ - w * i * 0.055 * h, Y_ + 0.02 * h * Math.sin(i + t * 9), 0.09 * h, 0.035 * h, "1,8,9", 0.5 * A.jumpy * Math.sin(u * Math.PI) * (1 - i / 7)); c.globalCompositeOperation = "lighter"; } } }
    }
    if (A.light > 0.03 && seen_) { const b = 1 + 0.07 * Math.sin(t * 1.1); haze(hx, cy, 0.62 * h * b, 0.72 * h * b, A.soft > 0.5 ? "214,226,176" : "170,236,214", 0.13 * A.light); haze(x, y, 0.6 * h, 0.1 * h, "190,244,214", 0.16 * A.light); }
  }
  /* bubbles, for the lively ones, off the ground and up past him, and each goes with a pop. The gentle ones have slow motes of warm light instead */
  let spot_ = null, hop_ = -1;
  function front(o) {
    { const b_ = X.base(); if (b_ && b_.e != null && b_.x != null) { const n = X.hops ? X.hops() : 0; if (!spot_ || n !== hop_) { hop_ = n; spot_ = {}; } Object.assign(spot_, { e: b_.e, n: b_.n, h: X.bone(12)[1], d: Math.hypot(b_.e, b_.n) }); } }   /* the ones he leaves behind stay where he left them, and don't go with him */
    if (A.light < 0.06 && !B.length) return; const { c, haze, t, dt } = o, [x, h, y] = X.bone(12), bub = A.light * (1 - 0.75 * A.soft), mote = A.light * A.soft, calm = !o.calm;
    if (calm && G.want && B.length < 26 && R() < dt * (5.5 * bub + 2.2 * mote)) { const m = R() * (bub + mote) > bub; M.dip < 0.5 && B.push({ at: spot_, x: (R() - 0.5) * 1.15, y: m ? 0.1 + 0.8 * R() : 0, v: (m ? 0.03 : 0.16) + (m ? 0.05 : 0.2) * R(), r: m ? 0.008 + 0.008 * R() : 0.008 + 0.02 * R() * R(), q: R() * 99, t, long: m ? 5 + 4 * R() : 2 + 3 * R(), m }); }
    for (let i = B.length - 1; i >= 0; i--) { const b = B[i], u = (t - b.t) / b.long; if (u > 1.12) { B.splice(i, 1); continue; } if (u < 1) b.y += b.v * dt * (1 + 0.4 * drift(t + b.q, 520)); const old = b.at && b.at !== spot_ ? spot(o, b.at.e, b.at.n, 0) : null; if (b.at && b.at !== spot_ && !old) { B.splice(i, 1); continue; } const h_ = old ? b.at.h : h, X_ = (old ? old[0] : x) + (b.x + 0.05 * drift(t * 0.8 + b.q, 521)) * h_, Y_ = (old ? old[1] : y) - b.y * h_, r = b.r * h_, a = Math.max(0, A.light * up(u, 0, 0.12));
      if (b.m) { haze(X_, Y_, r * 2.6, r * 2.6, "255,222,150", 0.3 * a * (1 - up(u, 0.7, 1))); haze(X_, Y_, r * 0.7, r * 0.7, "255,244,214", 0.75 * a * (1 - up(u, 0.7, 1))); continue; }
      const pop = u > 1 ? (u - 1) / 0.12 : 0; c.lineWidth = Math.max(0.6, r * 0.13) * (1 - pop); c.strokeStyle = "rgba(196,246,232," + (0.5 * a * (1 - pop)).toFixed(3) + ")"; c.beginPath(); c.arc(X_, Y_, r * (1 + 0.9 * pop), 0, TAU); c.stroke(); if (!pop) { haze(X_, Y_, r, r, "150,232,214", 0.14 * a); haze(X_ - 0.35 * r, Y_ - 0.38 * r, r * 0.34, r * 0.34, "240,255,250", 0.8 * a); } }
  }

  /* ---------- eating ---------- what's in it, how he goes at it, and what he does after. Each part's chosen afresh */
  const BITE = { sea: "wet", river: "wet", stone: "hard", hill: "dry", wood: "dry", road: "hard", haunt: "air", sky: "air", plain: "wet" };
  function munch(k, v) {
    const s = shares(), q = BITE[k] || "wet", near = (x, j = 0.15) => x * (1 + j * (2 * R() - 1)), P = v.p, chews = s.mean + s.frantic > 0.5 ? 1 + (R() * 2 | 0) : s.brood + s.husk > 0.5 ? 2 + (R() * 3 | 0) : 1 + (R() * 3 | 0); let t = near(0.66, 0.12);
    rustle(near(0.45), 420, 160, near(0.15));
    for (let i = 0; i < chews; i++) { const l = near(0.17, 0.3) * (1 - 0.18 * i); if (q === "hard") { thump(near(520, 0.25) * P, 210 * P, 0.045, l, t); thump(near(340, 0.25) * P, 150 * P, 0.05, l * 0.8, t + 0.05); } else if (q === "dry") { rustle(near(0.11, 0.3), near(760, 0.2), 420, l * 0.8, t); rustle(0.07, 560, 300, l * 0.6, t + 0.1); } else if (q === "air") rustle(near(0.34, 0.3), 220, near(560, 0.2), l * 0.7, t); else { rustle(near(0.16, 0.3), near(260, 0.2), 130, l * 1.1, t); thump(near(230, 0.25) * P, 120 * P, 0.07, l * 0.6, t + 0.06); } t += near(0.3, 0.35); }
    /* down it goes, and it lands */
    t += 0.05 + 0.15 * R(); thump(near(190) * P, near(64) * P, near(0.4) * v.n, 0.25, t); if (R() < 0.45) thump(near(150) * P, 70 * P, 0.16, 0.13, t + near(0.34)); thump(near(96) * P, 54 * P, near(0.5) * v.n, 0.11, t + near(0.85));
    const after = other("after", ["lick", "blow", "hum", "none", "none2", "drip"]); setTimeout(() => G.want && (after === "lick" ? rustle(0.2, 330, 520, 0.07) : after.startsWith("none") || bit(after, 0.7)), (t + 1.1) * 1000);
  }

  /* ---------- what he'd like to play ---------- James, 1 January 2027, 07:23: "change activities so that it a. Keeps him happy but b. Shows the user other options like mine cart or splat". So it's something they've never tried first, and then whatever's been left the longest. Never the one they've just done. It changes every four minutes, so somebody who doesn't fancy one is offered another */
  const GAMES = { cart: ["Minecart", "Take him out in the minecart."], hurl: ["Splat", "Play Splat with him."], knock: ["Targets", "Try Targets with him."], hide: ["Hide and seek", "Play hide and seek."], fetch: ["Fetch", "Play fetch with him."] };
  const played = (k) => { const q = p(), L = q.games || (q.games = {}), same = L.last === k; L.row = same ? (L.row || 1) + 1 : 1; L.last = k; L[k] = Date.now(); const liked = wanted === k; wanted = ""; if (liked) { q.trust = clamp(q.trust + 0.008, 0, 1); X.feel(0.07); } PET_.save(); }; let wanted = "", idea = { slot: -1, k: "" };
  function wants() {
    const q = p(), L = q.games || {}, now = Date.now(), last = Math.max(0, ...Object.keys(GAMES).map((k) => L[k] || 0)), had = L.row >= 3 && now - last < 9e5; wanted = ""; if (X.now() - G.born < 22 || !G.want || PET_.heavy() > 0.4 || q.full < 0.34) return null; if (!had && now - last < 6e5) return null;
    const slot = Math.floor(now / 24e4); if (idea.slot !== slot || idea.k === L.last) { const F = Object.keys(GAMES).filter((k) => k !== L.last), fresh = F.filter((k) => !L[k]), C = fresh.length ? fresh : F.sort((a, b) => L[a] - L[b]).slice(0, 2); idea = { slot, k: C[slot % C.length] }; }
    wanted = idea.k; const g = GAMES[idea.k]; return ["play", (had && GAMES[L.last] ? "He\u2019s had enough of " + (L.last === "hide" ? "hiding" : L.last === "cart" ? "the minecart" : GAMES[L.last][0]) + ". " : "He\u2019s bored. ") + g[1], g[0]];
  }
  return { HAB, grip, move, loose, spring, antic, weigh, behind, front, munch, wants, played, air: A, T };
};
