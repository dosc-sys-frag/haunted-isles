/* The Haunted Isles: the mist at the edge of a place that somebody's going round from a chair. Fetched by js/veil-visit.js once the land is up. ADDING.md, "The edge".
   James, 1 January 2027, 22:49: "a wall of mist, swirling and transparent in places and not just a grey solid wall, around the boundaries of chigasaki when we get closer to the boundary of travel".
   It stands on the land along the edge (edge() in js/veil-visit.js). Each piece is a slow whirl of wisps, half of them turning one way and half the other, in three rows, and gaps open and close along it. From about a mile and a half it's a paleness on the skyline, and it grows as they come, until they're in it */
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
  /* Six rows of it, one behind another, from 480 metres inside the edge to just past it, so that they go into it and it closes round them. [metres past the edge, how tall, how strong]. James, 2 January 2027, 08:11: "be a little bit more sophisticated and have a little bit more depth and slow you down and get thicker as you go through it". Nothing in here may switch on or off: it all comes and goes by how far off it is, and what a hill hides fades. It used to jump, because half of the dark came on at once at 600 metres, and a hill turned a piece off in one picture */
  const SEE = 2500, ROWS = [[-470, 34, 0.2], [-340, 46, 0.27], [-215, 58, 0.32], [-105, 74, 0.36], [0, 92, 0.38], [95, 116, 0.34]], DIM = [[-260, 90, 0.34], [110, 130, 0.66]]; let near_ = 0; const KEEP = new Map();
  function draw(c, to, px, F, W, H, t, ez, land) {
    if (!L) points(); const [x0, y0] = V.out(), rm = V.room(); near_ = 0; if (rm > SEE * 1.3) { KEEP.clear(); return; } if (calm) t = 9; const Q = [], in_ = V.deep(rm);
    for (let i = 0; i < L.length; i++) { const p = L[i], e = p[0] - x0, n = p[1] - y0, d = Math.hypot(e, n); if (d > SEE) continue; /* fewer of them far off, each one bigger, and the ones between come up softly */ const k = i % 2 ? ss(1000, 620, d) : i % 4 ? ss(1950, 1350, d) : 1; if (k > 0.01) Q.push([i, e, n, d, p[2], p[3], k]); } Q.sort((a, b) => b[3] - a[3]); c.save();
    /* from up high it stands up towards them, so that it's still a wall and not a ring on the ground */
    const high = clamp((ez - land.seen(0, 0) - 40) / 260, 0, 1);
    for (const dark of [1, 0]) { c.globalCompositeOperation = dark ? "source-over" : "lighter"; const R = dark ? DIM : ROWS; for (const [i, e, n, d, ue, un, k] of Q) for (let row = 0; row < R.length; row++) {
      const [past, tall0, much] = R[row], far = dark ? 1 : row % 2 ? ss(1500, 900, d) : row === 4 ? 1 : ss(2200, 1300, d); if (far * k < 0.02) continue; const s = hash(i, row + 2 + dark * 9), go = 22 * Math.sin(t * (0.09 + 0.06 * s) + i * 1.7 + row * 2), back = past + 34 * (s - 0.5), E = e + ue * back - un * go, M = n + un * back + ue * go, r = Math.hypot(E, M), v0 = to(E, M, 0); if (v0[2] < 8) continue;
      const big = 1 + 0.55 * ss(700, 2000, d), tall = tall0 * (0.75 + 0.5 * s) * big * (1 + 1.1 * high), broad = tall * (1.25 + 0.4 * s), w = F * broad / v0[2], h = F * tall / v0[2]; if (r < broad * 0.35) continue;
      const id = (i * 8 + row) * 2 + dark, g = land.seen(E, M), z = g + tall * (0.3 + 0.05 * Math.sin(t * 0.3 + s * 9)) + high * 0.35 * (ez - g), hid = land.hidden(E, M, z + tall * 0.4) ? 0.12 : 1; let q = KEEP.get(id); if (!q || t - q.t > 2) KEEP.set(id, (q = { z, h: hid, t })); const u = clamp((t - q.t) * 1.8); q.z += (z - q.z) * Math.min(1, u * 2); q.h += (hid - q.h) * u; q.t = t;
      const [x, y] = px(to(E, M, q.z - ez)); if (x < -w || x > W + w || y < -h || y > H + h) continue;
      /* gaps come and go along it, and nothing's ever quite still or quite solid. They close as somebody gets further in */
      const gap = dark ? 0.75 : 0.12 + 0.88 * ss(0.36 - 0.14 * in_, 0.68 - 0.14 * in_, noise(i * 0.34 + row * 7, t * 0.085 + row * 3, 5)), a = gap * k * far * ss(SEE, 1300, d) * ss(broad * 0.35, broad * 1.25, r) * q.h * much * (dark ? 1 : 0.72 - 0.2 * ss(900, 350, d) * ss(120, 300, d)) /* seen along its length, many lie over each other, and together they burnt white */; if (a < 0.008) continue; if (!dark) near_ = Math.max(near_, a);
      c.save(); c.translate(x, y); c.scale(1, h / w); c.rotate((i % 2 ? 1 : -1) * t * (0.1 + 0.09 * s) + s * TAU); c.globalAlpha = Math.min(1, a); c.drawImage(dark ? DARK : PALE[(i + row) % 3], -w, -w, w * 2, w * 2); c.restore(); } }
    if (in_ > 0.01) inside(c, W, H, F, t, in_, to); c.restore();
  }
  /* in the mist itself: everything dims, more the way that's out than the way that's back, so turning round clears it. And wisps go by close to */
  const ray = (e, n) => { let q = 0; for (const m of [30, 90, 170, 270, 390]) q += V.deep(V.room(e * m, n * m)) * (m < 100 ? 0.7 : 1); return 1 - Math.exp(-q * 0.62); };
  function inside(c, W, H, F, t, k, to) {
    const f = to(0, 1, 0), g = to(1, 0, 0), az = Math.atan2(g[2], f[2]), n = 6, G = [c.createLinearGradient(0, 0, W, 0), c.createLinearGradient(0, 0, W, 0)], A = []; for (let i = 0; i <= n; i++) { const a = az + Math.atan((i / n - 0.5) * W / F), v = Math.sqrt(k) * ray(Math.sin(a), Math.cos(a)); A.push(v); G[0].addColorStop(i / n, `rgba(13,21,30,${(0.78 * v).toFixed(3)})`); G[1].addColorStop(i / n, `rgba(96,122,134,${(0.13 * v).toFixed(3)})`); }
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; for (const q of G) { c.fillStyle = q; c.fillRect(0, 0, W, H); } c.globalCompositeOperation = "lighter";
    /* each keeps its own place round them, so it goes by as they turn, and it swells and thins as if it passed */
    for (let i = 0; i < 11; i++) { const s = hash(i, 40), life = (t * (0.045 + 0.03 * s) + s * 7) % 1, a = (((i + 0.5 * s) / 11 * TAU + 0.05 * Math.sin(t * 0.11 + i) + (s - 0.5) * 0.25 * life - az) % TAU + TAU * 1.5) % TAU - Math.PI; if (Math.abs(a) > 1.2) continue; const x = W / 2 + F * Math.tan(a), w = F * (0.34 + 0.5 * life) * (0.8 + 0.5 * s), h = w * (0.5 + 0.2 * s); if (x < -w || x > W + w) continue; const v = A[Math.round(clamp(x / W) * n)], y = H * (0.3 + 0.44 * hash(i, 41)) + 14 * Math.sin(t * 0.17 + i * 2);
      c.save(); c.translate(x, y); c.scale(1, h / w); c.rotate((i % 2 ? 1 : -1) * t * 0.06 + s * TAU); c.globalAlpha = 0.62 * v * Math.sin(Math.PI * life) ** 2; c.drawImage(PALE[i % 3], -w, -w, w * 2, w * 2); c.restore(); near_ = Math.max(near_, 0.4 * v); }
  }
  /* the land's own zero moved (js/veil-visit.js), and the mist stays where it was */
  const moved = (h) => KEEP.forEach((q) => { q.z -= h; });
  return { draw, moved, thick: () => near_, points: () => (L || points(), L) };
})();
