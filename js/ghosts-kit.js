/* The Haunted Isles: what the newer ghosts are drawn with (js/ghosts-folk.js and js/ghosts-serpent.js). A trial, on the test site only.
   Each ghost is a crowd of soft marks. A mark knows its place on the body, and the body is worked out afresh in every frame from its joints. When it lets go it swells into mist and wanders off, and when it's called it comes back from wherever it had got to. Nothing only fades, and nothing jumps. */
window.GhostKit = (function () {
  "use strict";
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + (b - a) * Math.random();
  const HAZE = {}, dab = (rgb) => HAZE[rgb] || (HAZE[rgb] = (() => { const v = document.createElement("canvas"); v.width = v.height = 64; const g = v.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, "rgba(" + rgb + "," + Math.pow(1 - i / 8, 1.8).toFixed(3) + ")"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return v; })());
  const INK = { cloth: "186,208,218", pale: "222,234,238", mist: "150,186,200", dark: "3,6,10", sheen: "150,180,196", ink: "8,14,22", wet: "190,226,232", warm: "255,176,92", gold: "255,226,170", dim: "112,138,152" };
  /* the same numbers every time, so that somebody is the same person each time they come */
  const dice = (n) => { let r = n; return () => (r = (r * 16807) % 2147483647) / 2147483647; };
  const spring = (x) => ({ x, v: 0 }), chase = (o, to, w, dt) => { o.v += ((to - o.x) * w * w - 2 * w * o.v) * dt; o.x += o.v * dt; };
  /* one curve through all the joints of a limb. u: 0 at the top, 1 at the end */
  const along = (J, u) => { const n = J.length - 1, v = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(v)), f = v - i, a = J[Math.max(0, i - 1)], b = J[i], c = J[i + 1], d = J[Math.min(n, i + 2)], k = (z) => 0.5 * (2 * b[z] + (c[z] - a[z]) * f + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * f * f + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * f * f * f); return [k(0), k(1)]; };
  /* the joint in the middle of two bones, a and b long, from P to Q. side: which way it bends */
  const joint = (P, Q, a, b, side) => { const dx = Q[0] - P[0], dy = Q[1] - P[1], d0 = Math.hypot(dx, dy) || 1e-6, d = clamp(d0, Math.abs(a - b) + 0.002, a + b - 0.002), k = (a * a - b * b + d * d) / (2 * d), r = Math.sqrt(Math.max(0, a * a - k * k)) * side, x = dx / d0, y = dy / d0; return [P[0] + x * k - y * r, P[1] + y * k + x * r]; };
  /* somebody new. build(add) makes the marks: add({ come, go, ... }), with come and go from 0 for the first to 1 for the last */
  function born(seed, build) { const R = dice(seed), L = [], S = { L, t: null, pt: 0, ph: "", mode: 0, since: 0, span: 3, dur: 1.7, called: -99 }; build((o) => { o.u = R(); o.v = R(); o.w = R(); o.g = 0; if (o.come == null) o.come = 0.6 * o.u; if (o.go == null) o.go = 0.6 * o.v; L.push(o); return o; }, R, S); return S; }
  const phase = (S, ph) => { S.ph = ph; S.pt = 0; S.fresh = true; }, shape = (S, on, span, dur) => { S.mode = on; S.since = S.t; S.span = span; S.dur = dur; };
  function step(S, t, act) { if (S.t == null) S.t = t; const dt = clamp(t - S.t, 0, 0.05); S.t = t; S.pt += dt; const was = S.ph; act(S, dt); if (S.ph === was && S.pt > 0.06) S.fresh = false; const hurry = t - S.called < 2.5 ? 2.2 : 1, e = t - S.since; for (const p of S.L) if (e > (S.mode ? p.come : p.go) * S.span / hurry) p.g = clamp(p.g + (S.mode ? 1 : -1) * dt / (S.dur / hurry), 0, 1); return dt; }
  /* a sheet to draw on: marks are put in layers and painted in the order they're asked for */
  function sheet(c, x, y, h, a, t, most = 1) {
    const B = c.getTransform(), k0 = B.a, OUT = {}, was = c.globalCompositeOperation, few = h < 90 ? 3 : h < 170 ? 2 : 1;
    const put = (bin, rgb, X, Y, l, s, n, v) => { if (v > 0.004) (OUT[bin] || (OUT[bin] = [])).push(rgb, X, Y, l, s, n, v); };
    /* where it has got to, and how much it has let go */
    const lay = (bin, rgb, p, X, Y, l, s, n, v, o) => { const g = smooth(p.g) * smooth(most * 1.8 - 0.8 * p.come) * (o && o.hold != null ? smooth(o.hold * 1.7 - 0.7 * p.come) : 1) /* hold: how much of itself this one has remembered, for one of a crowd */, m = 1 - g, F = p.v * TAU, q = smooth(m * 1.5), R = o && o.far || 1; X += R * m * (0.25 * Math.sin(t * 0.21 + F) + 0.12 * Math.sin(t * 0.47 + Y * 5 + F * 2)) + 0.0016 * Math.sin(t * 1.3 + F); Y += R * m * (0.13 * Math.sin(t * 0.17 + p.u * 9) + 0.07 * Math.sin(t * 0.39 + X * 6 + F) + 0.02) + 0.0014 * Math.sin(t * 1.7 + F); const s1 = s + R * (0.05 + 0.035 * p.w) * q, l1 = mix(l, s1 * 1.25, q), thin = Math.pow((s * l) / (s1 * l1), 0.62); if (o && o.floor != null) v *= smooth((Y - o.floor + 0.004) / 0.04); put(bin, rgb, X, Y, l1, s1, n + m * 2 * Math.sin(t * 0.3 + p.u * 6), v * thin * (0.13 + 0.87 * g)); return g; };
    const paint = (bin, op) => { const Q = OUT[bin]; if (!Q) return; c.globalCompositeOperation = op; for (let i = 0; i < Q.length; i += 7) { const l = Q[i + 3] * h, s = Math.max(0.7, Q[i + 4] * h), co = Math.cos(Q[i + 5]), si = -Math.sin(Q[i + 5]); c.globalAlpha = Math.min(1, Q[i + 6] * a); c.setTransform(k0 * co * l, k0 * si * l, -k0 * si * s, k0 * co * s, B.e + k0 * (x + Q[i + 1] * h), B.f + k0 * (y - Q[i + 2] * h)); c.drawImage(dab(Q[i]), -1, -1, 2, 2); } c.setTransform(B); OUT[bin] = null; };
    return { put, lay, paint, few, done: () => { c.globalAlpha = 1; c.globalCompositeOperation = was; } };
  }
  const call = (S, back) => { if (!S) return; S.called = S.t; if (S.ph === "gone") S.pt = 99; if (S.ph === "leave" && back) { phase(S, back); S.fresh = false; shape(S, 1, 2.4, 1.4); } };
  return { TAU, clamp, smooth, mix, rnd, INK, dice, spring, chase, along, joint, born, phase, shape, step, sheet, call };
})();
