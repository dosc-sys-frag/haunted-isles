/* The Haunted Isles: the mist at the edge of a place that somebody's going round from a chair. Fetched by js/veil-visit.js once the land is up. ADDING.md, "The edge".
   James, 1 January 2027, 22:49: "a wall of mist, swirling and transparent in places and not just a grey solid wall, around the boundaries of chigasaki when we get closer to the boundary of travel".
   It stands on the land along the edge (edge() in js/veil-visit.js). Each piece is a slow whirl of wisps, half of them turning one way and half the other, in three rows, and gaps open and close along it. From about three quarters of a mile it's a paleness on the skyline, and it grows as they come */
window.Edge = (function () {
  "use strict";
  const V = window.Visit, RAD = Math.PI / 180, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hash = (i, k) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };
  const noise = (x, y, k) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => hash(p + q * 57, k); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  /* a whirl: noise drawn out along a spiral, so that it's wisps with clear air between them. Made once. pale is the mist, and dark is the same shape in the colour of the night, which goes behind it so that the land beyond is lost */
  const N = 176; function whirl(k, rgb, full) {
    const d = document.createElement("canvas"); d.width = d.height = N; const x = d.getContext("2d"), I = x.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = (i - N / 2) / (N / 2), b = (j - N / 2) / (N / 2), r = Math.hypot(a, b); if (r >= 1) continue; const q = Math.atan2(b, a) + 2.2 * Math.log(r + 0.18), X = Math.cos(q) * (1.1 + 2.2 * r), Y = Math.sin(q) * (1.1 + 2.2 * r), n = 0.62 * noise(X * 1.3 + 9, Y * 1.3 + 9, k) + 0.25 * noise(X * 2.8 + 30, Y * 2.8 + 30, k + 1) + 0.13 * noise(i / 9, j / 9, k + 2), w = full ? 0.35 + 0.65 * ss(0.3, 0.6, n)  : 0.16 * ss(0.22, 0.6, n) + 0.84 * ss(0.42, 0.8, n), o = (j * N + i) * 4; I.data[o] = rgb[0]; I.data[o + 1] = rgb[1]; I.data[o + 2] = rgb[2]; I.data[o + 3] = 255 * w * Math.pow(1 - r, 0.9) * (0.5 + 0.5 * ss(0, 0.25, r)); }
    x.putImageData(I, 0, 0); return d;
  }
  const PALE = [[176, 204, 212], [150, 190, 200], [196, 208, 218]].map((q, i) => whirl(3 + i * 5, q)), DARK = whirl(21, [9, 15, 24], true);
  /* the edge as points about seventy yards apart, in metres from the portal */
  let L = null; function points() { const R = V.edge(); L = []; let a = 0; while (a < 360) { const m = R[a | 0]; L.push([m * Math.sin(a * RAD), m * Math.cos(a * RAD), Math.sin(a * RAD), Math.cos(a * RAD)]); a += clamp(64 / m / RAD, 0.15, 6); } }
  const SEE = 1250; let near_ = 0;
  function draw(c, to, px, F, W, H, t, ez, land) {
    if (!L) points(); const [x0, y0] = V.out(); near_ = 0; if (V.room() > SEE * 1.3) return; if (calm) t = 9; const Q = [];
    for (let i = 0; i < L.length; i++) { const p = L[i], e = p[0] - x0, n = p[1] - y0, d = Math.hypot(e, n); if (d < SEE) Q.push([i, e, n, d, p[2], p[3]]); } if (!Q.length) return; Q.sort((a, b) => b[3] - a[3]); c.save();
    for (const dark of [1, 0]) { c.globalCompositeOperation = dark ? "source-over" : "lighter"; for (const [i, e, n, d, ue, un] of Q) for (let row = 0; row < (dark ? 1 : 3); row++) {
      if (dark && i % 2 && d > 600) continue; const s = hash(i, row + 2), go = 22 * Math.sin(t * (0.09 + 0.06 * s) + i * 1.7 + row * 2), back = dark ? 90 : [0, 46, 105][row] + 16 * s, E = e + ue * back - un * go, M = n + un * back + ue * go, r = Math.hypot(E, M), v0 = to(E, M, 0); if (v0[2] < 8) continue; const tall = [44, 72, 104][row] * (0.75 + 0.5 * s) * (dark ? 1.5 : 1), broad = tall * (1.25 + 0.4 * s), z = land.seen(E, M) + tall * (0.3 + 0.05 * Math.sin(t * 0.3 + s * 9)), [x, y] = px(to(E, M, z - ez)), w = F * broad / v0[2], h = F * tall / v0[2]; if (x < -w || x > W + w || y < -h || y > H + h) continue;
      /* gaps come and go along it, and nothing's ever quite still or quite solid */
      const gap = dark ? 0.7 : 0.1 + 0.9 * ss(0.34, 0.66, noise(i * 0.34 + row * 7, t * 0.085 + row * 3, 5)), a = gap * ss(SEE, 380, d) * ss(10, 70, r) * (land.hidden(E, M, z + tall * 0.4) ? 0.12 : 1) * (dark ? 0.62 + 0.14 * ss(600, 150, d) : [0.32, 0.38, 0.32][row] * (0.72 + 0.28 * ss(60, 300, d)) /* close to, one piece fills the screen, and it mustn't be a grey wall (James, 22:49) */); if (a < 0.008) continue; if (!dark) near_ = Math.max(near_, a);
      c.save(); c.translate(x, y); c.scale(1, h / w); c.rotate((i % 2 ? 1 : -1) * t * (0.1 + 0.09 * s) + s * TAU); c.globalAlpha = Math.min(1, a); c.drawImage(dark ? DARK : PALE[(i + row) % 3], -w, -w, w * 2, w * 2); c.restore(); } }
    c.restore();
  }
  return { draw, thick: () => near_, points: () => (L || points(), L) };
})();
