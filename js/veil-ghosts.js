/* The Haunted Isles: what the ghosts of the camera test look like (veil.html).
   James, 28 December 2026, on the first one: "a little bit too solid and not amorphous enough, or hazing in and out, and I think we should have varied different types of ghosts", and "maybe they change based on the type of ghost that's been reported".
   So nobody here is a picture. Each is a crowd of soft lights that keeps forgetting what shape it was: it's mist, then it's nearly somebody, and then it's mist again. Touch it and it pulls itself together for a moment.
   Which place has which is in content/ghosts.json, and goes by what people there have said they saw. Everything is measured in the height of a grown person: x from the middle, y up from the ground. */
window.Ghosts = (function () {
  "use strict";
  const TAU = Math.PI * 2, HAZE = {}, SETS = {};
  const NAMES = { lady: "A woman", man: "A man", monk: "A monk", child: "A child", soldier: "A soldier", headless: "No head", half: "Only half of somebody", legs: "Only the legs", rider: "A rider", coach: "The death coach", army: "An army", hound: "The black dog", hare: "The white hare", thing: "Something else", light: "A light", unseen: "Nobody there" };
  const TINT = { white: "226,236,244", grey: "176,190,204", green: "140,214,164", blue: "128,176,246", brown: "214,178,136", red: "240,150,132", pink: "244,178,196", black: "" };
  const TALL = { rider: 1.35, coach: 1.55, hound: 0.62, hare: 0.34, thing: 1.12, child: 0.68, army: 0.8, light: 0.5 };
  const dab = (rgb) => HAZE[rgb] || (HAZE[rgb] = (() => { const v = document.createElement("canvas"); v.width = v.height = 96; const g = v.getContext("2d"), q = g.createRadialGradient(48, 48, 0, 48, 48, 48); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, "rgba(" + rgb + "," + Math.pow(1 - i / 8, 1.9).toFixed(3) + ")"); g.fillStyle = q; g.fillRect(0, 0, 96, 96); return v; })());

  /* ---------- the shapes ---------- each is a list of soft spots: where, how big, how bright */
  function make(kind) {
    let r = 7 + kind.length * 991; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, P = [], put = (x, y, s, a) => P.push({ x, y, s, a, u: R(), v: R(), w: R() });
    /* a limb, or anything long: spots strung from one end to the other, spread about it */
    const limb = (x0, y0, x1, y1, w0, w1, n, a) => { for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, w = w0 + (w1 - w0) * k; put(x0 + (x1 - x0) * k + (R() - 0.5) * w * 0.9, y0 + (y1 - y0) * k, Math.max(0.036, w * (0.95 + 0.45 * R())), a * (0.75 + 0.4 * R())); } };
    /* a body: how wide it is at each height, fading away towards the ground */
    const body = (W, n, a, foot, ox = 0, oy = 0, k = 1) => { for (let i = 0; i < n; i++) { const u = (i + R()) / n, y = W[0][0] + (W[W.length - 1][0] - W[0][0]) * u; let j = 1; while (j < W.length - 1 && W[j][0] > y) j++; const A = W[j - 1], B = W[j], f = (y - A[0]) / (B[0] - A[0] || 1), w = A[1] + (B[1] - A[1]) * f, x = (i % 3 === 0 ? 0.3 * (R() - 0.5) : (i % 2 ? 1 : -1) * (0.45 + 0.4 * R())) * w; put(ox + x * k, oy + y * k, Math.max(0.058, (0.045 + 0.34 * w) * k), a * Math.min(1, Math.max(0, (y - foot) / 0.42 + 0.08))); } };
    const head = (x, y, k, a) => { put(x, y, 0.082 * k, a * 1.5); put(x, y + 0.02 * k, 0.062 * k, a * 1.5); put(x, y - 0.035 * k, 0.05 * k, a * 1.1); };
    const GOWN = [[0.84, 0.03], [0.8, 0.1], [0.72, 0.125], [0.58, 0.085], [0.45, 0.12], [0.2, 0.18], [0, 0.23]], COAT = [[0.85, 0.04], [0.81, 0.13], [0.7, 0.145], [0.52, 0.115], [0.36, 0.13]], ROBE = [[0.88, 0.05], [0.8, 0.13], [0.6, 0.17], [0.3, 0.2], [0, 0.23]];
    const man = (o, k, hd, oy = 0) => { if (hd) head(o, oy + 0.93 * k, k, 0.34); body(COAT, Math.round(34 * Math.max(0.5, k)), 0.2, -0.4, o, oy, k); limb(o - 0.135 * k, oy + 0.78 * k, o - 0.16 * k, oy + 0.42 * k, 0.05 * k, 0.04 * k, 6, 0.16); limb(o + 0.135 * k, oy + 0.78 * k, o + 0.16 * k, oy + 0.42 * k, 0.05 * k, 0.04 * k, 6, 0.16); };
    const legs = (o, k, a) => { limb(o - 0.06 * k, 0.42 * k, o - 0.075 * k, 0.02, 0.07 * k, 0.05 * k, 10, a); limb(o + 0.06 * k, 0.42 * k, o + 0.075 * k, 0.02, 0.07 * k, 0.05 * k, 10, a); };
    const horse = (o, k, hd) => { limb(o - 0.36 * k, 0.6 * k, o + 0.3 * k, 0.6 * k, 0.17 * k, 0.16 * k, 24, 0.075); if (hd) { limb(o + 0.32 * k, 0.68 * k, o + 0.52 * k, 0.98 * k, 0.13 * k, 0.08 * k, 12, 0.12); limb(o + 0.52 * k, 0.99 * k, o + 0.68 * k, 0.86 * k, 0.085 * k, 0.05 * k, 8, 0.15); } else limb(o + 0.32 * k, 0.68 * k, o + 0.42 * k, 0.84 * k, 0.12 * k, 0.1 * k, 7, 0.11);
      limb(o - 0.4 * k, 0.62 * k, o - 0.6 * k, 0.3 * k, 0.06 * k, 0.1 * k, 9, 0.07); [[-0.33, -0.42, 1], [-0.27, -0.2, 2], [0.24, 0.38, 3], [0.28, 0.2, 4]].forEach(([a, b, g]) => { const n = P.length; limb(o + a * k, 0.5 * k, o + b * k, 0.02, 0.085 * k, 0.05 * k, 11, 0.1); for (let i = n; i < P.length; i++) P[i].leg = g; }); };
    if (kind === "lady") { head(0, 0.92, 1, 0.34); limb(-0.055, 0.93, -0.085, 0.7, 0.05, 0.06, 7, 0.14); limb(0.055, 0.93, 0.085, 0.7, 0.05, 0.06, 7, 0.14); body(GOWN, 62, 0.19, -0.02); limb(-0.12, 0.76, -0.05, 0.52, 0.045, 0.035, 6, 0.15); limb(0.12, 0.76, 0.05, 0.52, 0.045, 0.035, 6, 0.15); }
    else if (kind === "man") { man(0, 1, true); legs(0, 1, 0.09); }
    else if (kind === "soldier") { man(0, 1, true); legs(0, 1, 0.14); limb(0.17, 0.7, 0.2, 1.22, 0.03, 0.02, 16, 0.12); }
    else if (kind === "headless") { man(0, 1, false); legs(0, 1, 0.1); head(0.2, 0.56, 0.95, 0.36); }
    else if (kind === "monk") { [[-0.07, 0.9], [0.07, 0.9], [-0.05, 0.98], [0.05, 0.98], [0, 1.02], [-0.08, 0.84], [0.08, 0.84]].forEach(([x, y]) => put(x, y, 0.066, 0.3)); body(ROBE, 66, 0.2, -0.05); limb(-0.15, 0.72, -0.01, 0.6, 0.06, 0.06, 7, 0.15); limb(0.15, 0.72, 0.01, 0.6, 0.06, 0.06, 7, 0.15); }
    else if (kind === "child") { head(0, 0.86, 1.65, 0.3); body([[0.72, 0.07], [0.66, 0.15], [0.5, 0.15], [0.3, 0.21], [0.16, 0.23]], 44, 0.2, -0.1); limb(-0.07, 0.18, -0.08, 0.02, 0.05, 0.04, 5, 0.12); limb(0.07, 0.18, 0.08, 0.02, 0.05, 0.04, 5, 0.12); }
    else if (kind === "half") { head(0, 0.92, 1, 0.36); body([[0.84, 0.03], [0.8, 0.12], [0.7, 0.135], [0.52, 0.1], [0.36, 0.13]], 52, 0.22, 0.34); limb(-0.13, 0.77, -0.15, 0.45, 0.045, 0.035, 7, 0.16); limb(0.13, 0.77, 0.15, 0.45, 0.045, 0.035, 7, 0.16); }
    else if (kind === "legs") { limb(-0.07, 0.48, -0.09, 0.03, 0.09, 0.055, 17, 0.26); limb(0.07, 0.48, 0.09, 0.03, 0.09, 0.055, 17, 0.26); limb(-0.09, 0.03, -0.03, 0.02, 0.05, 0.04, 4, 0.26); limb(0.09, 0.03, 0.15, 0.02, 0.05, 0.04, 4, 0.26); }
    else if (kind === "rider") { horse(0, 0.86, true); man(-0.05, 0.62, true, 0.4); }
    else if (kind === "coach") { horse(0.72, 0.62, false); horse(0.98, 0.62, false); for (let i = 0; i < 46; i++) put(-0.42 + (R() - 0.5) * 0.62, 0.3 + R() * 0.44, 0.09 + 0.05 * R(), 0.15); limb(-0.7, 0.76, -0.12, 0.76, 0.06, 0.06, 12, 0.12); for (const x of [-0.66, -0.16]) for (let i = 0; i < 24; i++) put(x + 0.15 * Math.cos(i / 24 * TAU), 0.17 + 0.15 * Math.sin(i / 24 * TAU), 0.04, 0.12); man(-0.02, 0.36, false, 0.6); P.lamps = [[-0.12, 0.6]]; }
    else if (kind === "army") { [[-0.92, 0.72], [-0.6, 0.78], [-0.3, 0.74], [0, 0.82], [0.32, 0.76], [0.64, 0.8], [0.95, 0.72]].forEach(([x, k], i) => { const n = P.length; head(x, 0.93 * k, k, 0.26); body(COAT, 15, 0.15, -0.4, x, 0, k); limb(x, 0.38 * k, x, 0.04, 0.1 * k, 0.07 * k, 5, 0.09); if (i % 2) limb(x + 0.13 * k, 0.6 * k, x + 0.17 * k, 1.3 * k, 0.02, 0.014, 9, 0.08); for (let j = n; j < P.length; j++) P[j].leg = 5 + i; }); }
    else if (kind === "hound") { limb(-0.42, 0.6, 0.34, 0.64, 0.17, 0.2, 30, 0.2); limb(0.36, 0.76, 0.6, 0.9, 0.16, 0.13, 12, 0.24); limb(0.6, 0.88, 0.8, 0.81, 0.1, 0.07, 8, 0.26); put(0.52, 1.04, 0.06, 0.3); put(0.6, 1.03, 0.055, 0.3); limb(-0.46, 0.68, -0.76, 0.86, 0.07, 0.04, 8, 0.24); [[-0.38, -0.44, 1], [-0.28, -0.24, 2], [0.26, 0.32, 3], [0.36, 0.44, 4]].forEach(([a, b, g]) => { const n = P.length; limb(a, 0.5, b, 0.03, 0.12, 0.085, 11, 0.26); for (let i = n; i < P.length; i++) P[i].leg = g; }); P.dark = true; P.eyes = [[0.62, 0.92], [0.7, 0.915]]; P.eye = "255,96,40"; }
    else if (kind === "hare") { limb(-0.4, 0.34, 0.2, 0.42, 0.24, 0.17, 20, 0.075); put(-0.34, 0.28, 0.25, 0.2); limb(0.24, 0.52, 0.42, 0.6, 0.14, 0.11, 8, 0.14); limb(0.3, 0.68, 0.16, 1.02, 0.075, 0.055, 9, 0.15); limb(0.38, 0.68, 0.33, 1.05, 0.075, 0.055, 9, 0.15); limb(0.16, 0.3, 0.2, 0.04, 0.07, 0.05, 6, 0.2); limb(-0.3, 0.14, -0.1, 0.05, 0.09, 0.06, 6, 0.22); }
    else if (kind === "thing") { body([[1, 0.1], [0.86, 0.2], [0.6, 0.3], [0.3, 0.34], [0, 0.42]], 78, 0.36, -0.6); P.dark = true; P.eyes = [[-0.055, 0.82], [0.065, 0.835]]; P.eye = "206,226,190"; P.loose = 0.55; }
    return P;
  }
  const set = (k) => SETS[k] || (SETS[k] = make(k));

  let called = -99; const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  /* how much of itself it has remembered, 0 mist to 1 somebody. Two slow swells that never line up, so there's no telling when */
  const sure = (t, s) => Math.max(0.06 + 0.94 * smooth(0.5 + 0.42 * Math.sin(t * 0.37 + s) + 0.3 * Math.sin(t * 0.171 + s * 2.3)), 1 - smooth((t - called - 2.6) / 2.6));

  function draw(c, kind, x, y, h, t, a, o = {}) {
    if (a <= 0.01) return; const s = o.seed || 0, calm = !!o.calm, rgb = TINT[o.tint] || "188,224,236", was = c.globalCompositeOperation;
    const spot = (col, X, Y, w, v, k = 1) => { if (v > 0.003) { c.globalAlpha = Math.min(1, v); c.drawImage(dab(col), X - w, Y - w * k, w * 2, w * 2 * k); } };
    h *= TALL[kind] || 1;
    if (kind === "light") {   /* goes along near the ground, stops for a while as if it were sitting on something, and goes on */
      const q = t * 0.22 + s, k = Math.floor(q), f = smooth((q - k) * 2.4), N = (i) => Math.sin(i * 12.9898 + s) , X = x + (N(k) + (N(k + 1) - N(k)) * f) * h * 0.8, Y = y - h * (0.35 + 0.22 * (N(k + 40) + (N(k + 41) - N(k + 40)) * f)) - Math.sin(f * Math.PI) * h * 0.2, b = 0.7 + 0.2 * Math.sin(t * 2.3) + 0.1 * Math.sin(t * 7.1);
      for (let i = 9; i > 0; i--) { const g = Math.max(0, f - i * 0.045), z = x + (N(k) + (N(k + 1) - N(k)) * g) * h * 0.8; spot("150,190,255", z, Y + i, h * 0.09, 0.1 * a * (f < 1 ? 1 : 0)); }
      spot("128,170,255", X, Y, h * 0.75 * b, 0.24 * a); spot("255,214,130", X, Y, h * 0.26, 0.6 * b * a); spot("255,250,226", X, Y, h * 0.1, 0.95 * a); spot("150,190,255", X, y, h * 0.6, 0.16 * a, 0.22); c.globalAlpha = 1; return 1;
    }
    if (kind === "unseen") {   /* only the marks of feet coming, one after another, and somebody's breath where nobody is */
      const q = (t + s * 3) % 15, n = 9; for (let i = 0; i < n; i++) { const g = q - i * 0.95; if (g < 0) continue; const k = (i + 1) / n, w = h * (0.05 + 0.075 * k), Y = y - h * 0.3 + h * 0.42 * k * k, X = x + h * (0.34 * (1 - k) + 0.05 * Math.sin(i * 2.1)) + (i % 2 ? 1 : -1) * w * 1.15, v = a * Math.min(1, g * 7) * (1 - smooth((q - 10.2) / 3)) * (0.55 + 0.45 * Math.exp(-g * 1.6)); spot("206,236,240", X, Y, w * 1.9, 0.3 * v * Math.exp(-g * 0.9), 0.34); spot("190,226,236", X, Y, w * 0.8, 0.85 * v, 0.62); spot("190,226,236", X + w * 0.06, Y + w * 0.62, w * 0.46, 0.75 * v, 0.6); }
      const e = q - n * 0.95; if (e > 0 && e < 5) for (let i = 0; i < 9; i++) { const g = e - 0.4 - i * 0.12; if (g < 0) continue; const k = g / 3.6; spot("206,230,238", x + h * 0.05 * Math.sin(i * 2 + t * 0.5) + h * (i % 3 - 1) * 0.12 * k, y - h * (0.62 - 0.05 * k + 0.02 * (i % 4)), h * (0.05 + 0.24 * k), 0.24 * a * Math.max(0, Math.sin(Math.min(1, k) * Math.PI)), 0.8); }
      c.globalAlpha = 1; return q < n * 0.95 ? Math.floor(q / 0.95) + 1 : 0;
    }
    const P = set(kind), G = calm ? 1 : sure(t, s), few = h < 70 ? 3 : h < 140 ? 2 : 1, big = few === 1 ? 1 : few === 2 ? 1.25 : 1.6, up = few === 1 ? 1 : few === 2 ? 1.6 : 2.2, sway = calm ? 0 : Math.sin(t * 0.43 + s) * 0.035 + Math.sin(t * 0.19 + s * 2) * 0.05;
    const gait = kind === "rider" || kind === "coach" ? 3.4 : kind === "army" ? 2.7 : 1.5, spots = [], loose = P.loose || 0;
    for (let i = 0; i < P.length; i += few) { const p = P[i];
      /* some of it lets go before the rest, and the feet before the head */
      const g = smooth(G * 1.7 - 0.7 * (0.65 * p.u + 0.35 * (1 - p.y))) * (1 - loose * (0.5 + 0.5 * Math.sin(t * 0.5 + p.v * 9))), m = 1 - g, F = p.v * TAU;
      let X = p.x + sway * p.y + m * (0.34 * Math.sin(t * 0.21 + F) + 0.13 * Math.sin(t * 0.47 + p.y * 5 + F * 2)) + 0.011 * Math.sin(t * 1.3 + p.y * 8 + F), Y = p.y + m * (0.17 * Math.sin(t * 0.17 + p.u * 9) + 0.1 * Math.sin(t * 0.39 + p.x * 6 + F)) + 0.008 * Math.sin(t * 1.7 + F);
      if (p.leg && !calm) { if (p.leg < 5) X += Math.max(0, 0.5 - p.y) * 0.5 * Math.sin(t * gait + p.leg * 1.7); else Y += 0.022 * Math.abs(Math.sin(t * gait + p.leg * 0.4)); }
      spots.push([x + X * h, y - Y * h, p.s * h * (1.12 + 1.5 * m) * big, p.a * (0.2 + 0.8 * g) * a * up, p.w]); }
    if (P.dark) { c.globalCompositeOperation = "source-over"; for (const q of spots) spot("150,176,190", q[0], q[1] - q[2] * 0.12, q[2] * 1.3, q[3] * 0.16); for (const q of spots) spot("3,5,8", q[0], q[1], q[2], q[3] * 1.15); c.globalCompositeOperation = "lighter"; }
    else { c.globalCompositeOperation = "lighter"; for (const q of spots) spot(q[4] > 0.8 ? "236,246,250" : rgb, q[0], q[1], q[2], q[3] * (0.82 + 0.3 * Math.sin(t * 1.9 + q[4] * 20))); }
    /* what's left of it lying along the ground */
    if (kind !== "hare") for (let i = 0; i < 5; i++) spot(P.dark ? "110,130,146" : rgb, x + h * (0.34 * Math.sin(t * 0.13 + i * 1.7 + s)), y - h * 0.03, h * (0.2 + 0.05 * i), 0.07 * a, 0.3);
    if (P.eyes) { const b = smooth(G * 1.6 - 0.35) * (Math.sin(t * 0.9 + s) + Math.sin(t * 2.3) > -1.5 ? 1 : 0); for (const [X, Y] of P.eyes) { const U = x + (X + sway * Y) * h, V = y - Y * h; spot(P.eye, U, V, h * 0.075, 0.5 * b * a); spot(P.eye, U, V, h * 0.026, b * a); spot("255,240,210", U, V, h * 0.011, 0.9 * b * a); } }
    if (P.lamps) for (const [X, Y] of P.lamps) { spot("255,176,90", x + X * h, y - Y * h, h * 0.16, 0.4 * a); spot("255,226,170", x + X * h, y - Y * h, h * 0.035, 0.9 * a); }
    /* two dark places where the eyes would be, and only when it's nearly all there */
    if (/lady|man|child|soldier|half/.test(kind) && few === 1) { const v = smooth(G * 2.4 - 1.35) * 0.3 * a, k = kind === "child" ? 1.5 : 1, Y = kind === "child" ? 0.86 : 0.925; c.globalCompositeOperation = "source-over"; for (const X of [-0.021, 0.021]) spot("6,12,18", x + (X * k + sway * Y) * h, y - Y * h, h * 0.024 * k, v, 1.3); }
    if (kind === "monk" && few === 1) { c.globalCompositeOperation = "source-over"; spot("4,8,12", x + sway * 0.9 * h, y - 0.905 * h, h * 0.062, 0.8 * smooth(G * 2 - 0.9) * a, 1.25); }
    c.globalAlpha = 1; c.globalCompositeOperation = was; return G;
  }
  return { draw, NAMES, TINT, wake: (t) => (called = t), kinds: Object.keys(NAMES) };
})();
