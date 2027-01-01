/* The Haunted Isles: the white hare that now and then runs across Second sight. James, 1 January 2027, 08:24: "it should be placed and sized based on perspective. Its movement should appear more natural... at the moment he literally just follows a bouncing curve up and down and sideways".
   So it has a body, in metres, on the ground: a back that bends and straightens, hind feet that come down in front of the fore feet, and ears. Everything is a point in the world put through the same view as the rest, so its size and where it stands come by themselves. It comes from somewhere further off, stops and sits up, and goes again, jinking, and how fast its legs go is how fast it's going.
   js/veil.js fetches it when one's due. run(o) draws a frame, and is false once it's gone. */
window.HareRun = function (o) {
  "use strict";
  const R = Math.random, TAU = Math.PI * 2, S = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const look = Math.atan2(o.V.f[0], o.V.f[1]), half = Math.atan(o.W / 2 / o.F), side = R() < 0.5 ? -1 : 1, at = (a, d) => ({ e: Math.sin(look + a) * d, n: Math.cos(look + a) * d });
  /* in from one side a good way off, nearer across the middle, and out at the other side or away into the distance */
  const d0 = 17 + 17 * R(), d1 = 8 + 7 * R(), far = R() < 0.45, W_ = [{ ...at(side * half * 1.3, d0) }, { ...at(side * half * (0.1 + 0.35 * R()), d1), stop: R() < 0.75 ? 1.1 + 2.4 * R() : 0 }, ...(R() < 0.4 ? [{ ...at(-side * half * (0.25 + 0.3 * R()), d1 * (1 + 0.6 * R())), stop: R() < 0.5 ? 0.5 + R() : 0 }] : []), far ? at(-side * half * (0.5 * R()), 75) : at(-side * half * 1.7, 11 + 22 * R())];
  const H = { e: W_[0].e, n: W_[0].n, th: Math.atan2(W_[1].e - W_[0].e, W_[1].n - W_[0].n), v: 5, i: 1, ph: R(), sit: 0, till: 0, jink: 0, jt: 0.5 + R(), big: 1, lean: 0, ear: [0, 0], look: 0, t: 0 }, dust = [];
  return function run(o) {
    const { dt, haze, to, px, F } = o, g = H; g.t += dt; const P = W_[g.i], x = P.e - g.e, y = P.n - g.n, m = Math.hypot(x, y), last = g.i === W_.length - 1;
    /* ---- where it's going ---- */
    let want = last ? 8.6 : P.stop ? Math.min(7.4, 0.5 + m * 1.9) : 7.6; if (g.till) { want = 0; if (g.t > g.till) { g.till = 0; g.i++; g.bolt = g.t; } } else if (m < (P.stop ? 0.5 : 1.6)) { if (last) return false; if (P.stop) g.till = g.t + P.stop; else g.i++; }
    g.v += Math.max(-13 * dt, Math.min((g.bolt && g.t - g.bolt < 0.6 ? 17 : 8) * dt, want - g.v)); if (g.v < 0.05) g.v = 0;
    g.jt -= dt; if (g.jt < 0 && g.v > 5) { g.jink = (R() < 0.5 ? -1 : 1) * (0.35 + 0.45 * R()); g.jt = 0.5 + 1.5 * R(); } g.jink *= Math.exp(-dt * 2.6);
    const turn = Math.max(-4.6, Math.min(4.6, wrap(Math.atan2(x, y) + g.jink - g.th) * 5)) * (g.v > 0.3 ? 1 : 0); g.th += turn * dt; g.lean += (turn * 0.07 - g.lean) * Math.min(1, dt * 9); g.sit += ((g.till && g.v < 0.6 ? 1 : 0) - g.sit) * Math.min(1, dt * 7);
    /* ---- its legs ---- one bound takes about a third of a second flat out, and longer when it's only loping. It goes forward in pushes and not evenly */
    const fast = S(g.v / 7), T_ = mix(0.5, 0.3, fast); if (g.v > 0.3) { const was = g.ph; g.ph += dt / T_; if (g.ph >= 1) { g.ph -= 1; g.big = 0.75 + 0.5 * R(); } if (was < 0.22 && g.ph >= 0.22) dust.push({ e: g.e, n: g.n, t: 0, k: fast }); } else g.ph += (wrap((0.05 - g.ph) * TAU) / TAU) * Math.min(1, dt * 8);
    const p = g.ph, go = g.v * dt * (1 + 0.28 * Math.sin((p - 0.06) * TAU) * fast); g.e += Math.sin(g.th) * go; g.n += Math.cos(g.th) * go;
    const mov = S(g.v / 1.2), E = e_(o, g), s = Math.sin(g.th), c = Math.cos(g.th), flex = 0.17 * Math.cos((p - 0.34) * TAU) * mov * (0.5 + 0.5 * fast), hop = mov * g.big * (0.03 + 0.13 * fast) * (Math.pow(Math.max(0, Math.sin((p - 0.2) / 0.34 * Math.PI)) * (p > 0.2 && p < 0.54 ? 1 : 0), 0.8) + 0.55 * (p > 0.72 ? Math.sin((p - 0.72) / 0.28 * Math.PI) : 0)), pitch = mov * (0.06 + 0.1 * fast) * Math.sin((p - 0.06) * TAU) + 0.95 * g.sit - 0.16 * (1 - g.sit);
    /* a: along it, z: up, b: to its side. Metres */
    const pt = (a, z, b = 0) => { const q = to(E[0] + s * a + c * (b + g.lean * z), E[1] + c * a - s * (b + g.lean * z), z - 1.6); if (q[2] < 0.8) return null; const X = px(q); return [X[0], X[1], F / q[2]]; };
    const fade = Math.min(1, g.t * 3) * (last ? 1 - S((Math.hypot(E[0], E[1]) - 48) / 24) : 1), rgb = "226,236,244", lit = "250,253,255"; if (fade < 0.01) return !(last && g.t > 3);
    const dot = (q, rx, ry, a, col = rgb) => { if (q) haze(q[0], q[1], Math.max(0.7, rx * q[2]), Math.max(0.7, ry * q[2]), col, a * fade); }, line = (A, B, C, w0, w1, a, n) => { for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, q = [0, 1, 2].map((k) => v * v * A[k] + 2 * u * v * B[k] + u * u * C[k]), w = mix(w0, w1, u); dot(pt(q[0], q[1], q[2]), w, w, a); } };
    /* rump, back and shoulders. Sitting up, the front of it lifts and the rump stays down */
    const L_ = 0.175 * (1 + flex), hz = 0.165 + hop - 0.055 * g.sit, rump = [-L_ * (1 - 0.45 * g.sit), hz - Math.sin(pitch) * L_ * (1 - g.sit)], sh = [rump[0] + 2 * L_ * Math.cos(pitch) * (1 - 0.12 * g.sit), rump[1] + 2 * L_ * Math.sin(pitch)], mid = [(rump[0] + sh[0]) / 2, (rump[1] + sh[1]) / 2 + (0.03 - 0.3 * flex) * (1 - 0.5 * g.sit)];
    const shade = pt(0, 0.005); if (shade) haze(shade[0], shade[1], 0.3 * shade[2], 0.05 * shade[2], "190,214,226", 0.13 * fade * (1 - 3 * hop));
    for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.t += dt; if (d.t > 0.7) { dust.splice(i, 1); continue; } const q = to(...e_(o, d), 0.03 + 0.1 * d.t - 1.6); if (q[2] > 0.8) { const X = px(q), k = F / q[2]; haze(X[0], X[1], (0.06 + 0.2 * d.t) * k, (0.02 + 0.06 * d.t) * k, rgb, 0.2 * d.k * (1 - d.t / 0.7) * fade); } }
    /* feet. On the ground they stay where they are while it goes over them, which is what makes it look as if it weighs something */
    const reach = mix(0.12, 0.3, fast), foot = (on, off, front, back, lift) => { const q = (p - on + 1) % 1, l = off - on; if (q < l) return [mix(front, back, q / l), 0.012]; const u = (q - l) / (1 - l); return [mix(back, front, S(u)), 0.012 + hop * 0.9 + lift * Math.sin(u * Math.PI)]; };
    for (const b of [-1, 1]) { const lag = b > 0 ? 0.035 : 0, hf = foot(0.96 - 1 + lag + 0.0, 0.22 + lag, reach * 0.95, -reach * 1.1, 0.07 * mov), ff = foot(0.52 + lag * 2, 0.74 + lag * 2, reach * 1.05, -reach * 0.2, 0.09 * mov), still = 1 - mov;
      const H_ = [mix(hf[0], rump[0] + 0.1, still), mix(hf[1], 0.012, still), 0.05 * b], F_ = [mix(ff[0], sh[0] + 0.02 - 0.03 * g.sit, still), mix(mix(ff[1], 0.012, still), sh[1] - 0.13, g.sit), 0.035 * b];
      line([rump[0], rump[1] - 0.01, 0.045 * b], [rump[0] + 0.13 + 0.1 * (1 - fast), (rump[1] + H_[1]) / 2, 0.06 * b], H_, 0.075, 0.018, 0.15, 8); line([H_[0] - 0.05, H_[1], H_[2]], [H_[0], H_[1], H_[2]], [H_[0] + 0.06, H_[1], H_[2]], 0.017, 0.015, 0.16, 7);
      line([sh[0], sh[1] - 0.03, 0.03 * b], [sh[0] - 0.02, (sh[1] + F_[1]) / 2, 0.035 * b], F_, 0.036, 0.014, 0.2, 6); }
    /* one long soft shape, big behind and narrow at the shoulder, so that it never comes apart into pieces */
    for (let i = 0; i <= 13; i++) { const u = i / 13, v = 1 - u, x = v * v * rump[0] + 2 * u * v * (2 * mid[0] - (rump[0] + sh[0]) / 2) + u * u * sh[0], z = v * v * rump[1] + 2 * u * v * (2 * mid[1] - (rump[1] + sh[1]) / 2) + u * u * sh[1], w = mix(0.108, 0.07, S(u * 1.15)); dot(pt(x, z - 0.012), w * 1.15, w, 0.12); dot(pt(x, z + 0.01), w * 0.75, w * 0.62, 0.07); }
    dot(pt(rump[0] - 0.115, rump[1] + 0.035), 0.036, 0.034, 0.6, lit);
    /* its head keeps level while the rest of it goes up and down. Stopped, it looks about */
    if (g.till && R() < dt * 1.3) g.look = (R() - 0.5) * 1.5; if (!g.till) g.look = 0; g.lk = (g.lk || 0) + (g.look - (g.lk || 0)) * Math.min(1, dt * 11); const hx = sh[0] + mix(0.115, 0.05, g.sit), hz_ = mix(sh[1], 0.16 + hop * 0.5, 0.35 * (1 - g.sit)) + mix(0.055, 0.1, g.sit), fx = Math.cos(g.lk), fb = Math.sin(g.lk);
    dot(pt((sh[0] + hx) / 2, (sh[1] + hz_) / 2), 0.056, 0.058, 0.4); dot(pt(hx, hz_), 0.062, 0.056, 0.5); dot(pt(hx + 0.055 * fx, hz_ - 0.014, 0.055 * fb), 0.037, 0.034, 0.5);
    for (const b of [-1, 1]) { const i = b > 0 ? 1 : 0, aim = mix(2.72 + 0.2 * Math.sin((p - 0.15 * i) * TAU) * mov, 1.5 + (g.till ? 0.16 * Math.sin(g.t * 2.3 + i * 2) + 0.1 * b : 0), Math.max(g.sit, 1 - mov) * 0.96); g.ear[i] += (aim - g.ear[i]) * Math.min(1, dt * (11 - 3 * i)); const a = g.ear[i] || aim, l = 0.17, bx = hx - 0.03, bz = hz_ + 0.03, n = 11; for (let j = 0; j <= n; j++) { const u = j / n, w = 0.012 + 0.021 * Math.sin(Math.pow(u, 0.8) * Math.PI * 0.94), c_ = a + 0.22 * mov * u; dot(pt(bx + Math.cos(c_) * l * u, bz + Math.sin(c_) * l * u, (0.016 + 0.03 * u) * b), w, w, 0.2); } }
    const eye = pt(hx + 0.028 * fx, hz_ + 0.014, 0.03 * (fb >= 0 ? 1 : -1)); if (eye && eye[2] > 26) haze(eye[0], eye[1], 0.011 * eye[2], 0.011 * eye[2], lit, 0.9 * fade); return g.t < 22;
  };
  function e_(o, q) { return [q.e - o.moved[0], q.n - o.moved[1]]; }
};
