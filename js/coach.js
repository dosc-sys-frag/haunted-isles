/* The Haunted Isles: the coach on the Patterns page, going through the wood at Oxney Bottom. The coach is the one from the Fireside tale (js/scenes.js, road).
   The camera keeps up with it, so the trees go by, the nearest ones fastest, and scrolling the page pushes them along as well. There are eyes in the wood. */
window.Coach = (function () {
  const TAU = Math.PI * 2, rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const off = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return [c, c.getContext("2d")]; };
  const glow = (g, x, y, r, col, a) => { if (a <= 0.004 || r <= 0) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(" + col + "," + a + ")"); q.addColorStop(0.35, "rgba(" + col + "," + a * 0.35 + ")"); q.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const nz = (t, k) => Math.sin(t * 1.7 + k) * 0.5 + Math.sin(t * 2.9 + k * 2.3) * 0.3 + Math.sin(t * 5.3 + k * 1.1) * 0.2;
  function stage(c, x, y, u, a, t) {
    if (a < 0.01) return; const [b, q] = stage.b || (stage.b = off(260, 96)); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 260, 96); q.setTransform(1, 0, 0, 1, 10, 84); q.strokeStyle = q.fillStyle = "rgba(186,204,214,.9)"; q.lineCap = "round";
    const horse = (hx, ph, o) => { const w = t * 9 + ph, b1 = Math.sin(w) * 2; q.globalAlpha = o; q.beginPath(); q.ellipse(hx + 16, -27 + b1, 15, 6.4, -0.05, 0, TAU); q.fill(); q.lineWidth = 6; q.beginPath(); q.moveTo(hx + 5, -30 + b1); q.quadraticCurveTo(hx - 2, -38 + b1, hx - 6, -45 + b1); q.stroke(); q.lineWidth = 4.4; q.beginPath(); q.moveTo(hx - 6, -45 + b1); q.lineTo(hx - 13, -41 + b1); q.stroke(); q.lineWidth = 1.6; q.beginPath(); q.moveTo(hx - 3, -47 + b1); q.lineTo(hx + 5, -40 + b1 + Math.sin(w * 0.8)); q.moveTo(hx + 30, -30 + b1); q.quadraticCurveTo(hx + 39, -34, hx + 43, -27 + Math.sin(w) * 3); q.stroke(); q.lineWidth = 2.4; for (const [lx, p] of [[6, 0], [9, 0.9], [25, 2.9], [28, 3.7]]) { const k = Math.sin(w + p), m = Math.cos(w + p); q.beginPath(); q.moveTo(hx + lx, -23 + b1); q.lineTo(hx + lx - k * 7, -13 + b1 * 0.5); q.lineTo(hx + lx - k * 10 + (m > 0 ? 5 * m : 0), -2 - Math.max(0, m) * 6); q.stroke(); } q.globalAlpha = 1; };
    horse(20, 1.4, 0.45); horse(14, 0, 0.95); horse(70, 3.4, 0.45); horse(64, 2.2, 0.95); q.lineWidth = 1; q.beginPath(); q.moveTo(8, -38); q.lineTo(136, -34); q.stroke();
    const r = Math.sin(t * 7) * 1.2; q.save(); q.translate(0, r); q.beginPath(); q.moveTo(144, -45); q.bezierCurveTo(150, -49.5, 188, -49.5, 195, -45); q.bezierCurveTo(198, -33, 194, -21, 183, -15.5); q.bezierCurveTo(174, -12, 163, -12, 156, -15.5); q.bezierCurveTo(145, -21, 142, -33, 144, -45); q.fill(); q.fillRect(128, -36, 14, 3); q.fillRect(130, -36, 3, 18); /* the driver: hunched in a caped coat, leaning into the reins, with his hat pulled down */
    q.beginPath(); q.moveTo(130.5, -54); q.bezierCurveTo(124, -52, 122, -43, 123.5, -36); q.bezierCurveTo(122, -31, 121, -27, 122, -22); q.lineTo(137, -26); q.bezierCurveTo(140, -33, 141.5, -43, 138.5, -50); q.bezierCurveTo(137, -54, 134, -55.5, 130.5, -54); q.fill();
    q.beginPath(); q.moveTo(129, -53.5); q.bezierCurveTo(123, -50, 121.5, -45, 122.5, -41.5); q.bezierCurveTo(128, -39.5, 136, -40, 141.5, -43); q.bezierCurveTo(141, -49, 137.5, -54.5, 133, -55); q.closePath(); q.fill();
    q.beginPath(); q.ellipse(129.8, -57.6, 3.1, 3.7, 0.2, 0, TAU); q.fill();
    q.save(); q.translate(130, -60.2); q.rotate(-0.13); q.beginPath(); q.ellipse(0, 0, 6.6, 1.25, 0, 0, TAU); q.fill(); q.beginPath(); q.moveTo(-3.6, 0); q.bezierCurveTo(-3.3, -3, -4.1, -5.6, -4.3, -7.4); q.quadraticCurveTo(0, -8.9, 4.3, -7.4); q.bezierCurveTo(4, -5.4, 3.3, -3, 3.6, 0); q.fill(); q.restore();
    q.lineWidth = 3; q.beginPath(); q.moveTo(127, -47); q.quadraticCurveTo(121, -42, 116.5, -42.5); q.stroke(); q.lineWidth = 0.8; q.beginPath(); q.moveTo(117, -43); q.quadraticCurveTo(110, -58, 98, -66 + Math.sin(t * 3) * 2); q.stroke(); q.beginPath(); q.moveTo(116.5, -42); q.quadraticCurveTo(100, -34, 84, -35); q.stroke(); q.beginPath(); q.ellipse(160, -50.5, 8, 3.4, 0, 0, TAU); q.ellipse(177, -50, 9, 2.8, 0, 0, TAU); q.fill(); q.globalCompositeOperation = "destination-out"; q.beginPath(); q.moveTo(161, -28); q.lineTo(161, -37); q.quadraticCurveTo(169, -44, 177, -37); q.lineTo(177, -28); q.closePath(); q.fill(); q.lineWidth = 0.6; q.beginPath(); q.moveTo(156.500, -42); q.lineTo(157.500, -18); q.moveTo(181.500, -42); q.lineTo(180.500, -18); q.stroke(); q.globalCompositeOperation = "source-over"; q.restore();
    for (const [wx, wr] of [[146, 11], [190, 14]]) { q.lineWidth = 1.7; q.beginPath(); q.arc(wx, -wr, wr, 0, TAU); q.stroke(); q.lineWidth = 0.9; for (let i = 0; i < 6; i++) { const z = -t * 6 + i * Math.PI / 3; q.beginPath(); q.moveTo(wx, -wr); q.lineTo(wx + Math.cos(z) * wr, -wr + Math.sin(z) * wr); q.stroke(); } }
    c.save(); c.imageSmoothingQuality = "high"; c.globalCompositeOperation = "lighter"; for (const [dx, o] of [[0, 0.5], [2.5, 0.2], [6, 0.13], [11, 0.08]]) { c.globalAlpha = a * o * (0.85 + 0.15 * nz(t * 2, dx)); c.drawImage(b, x + dx * u - 120 * u, y - 86 * u, 260 * u, 96 * u); } glow(c, x, y - 34 * u, 130 * u, "150,180,196", 0.12 * a); c.restore();
  }
  return function (cv) {
    const g = cv.getContext("2d"); let W, H, TW, far, mid, near, sky, ST, D = 0, last = 0;
    function wood(seed, n, lo, hi, col, foot, thick, bush) {
      const [c, k] = off(TW, H), R = rng(seed); k.strokeStyle = k.fillStyle = col; k.lineCap = "round";
      const grow = (x, y, a, len, w, d) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len, bend = (R() - 0.5) * len * 0.3; for (const o of [0, -TW, TW]) { k.lineWidth = Math.max(0.7, w); k.beginPath(); k.moveTo(x + o, y); k.quadraticCurveTo((x + x2) / 2 + bend + o, (y + y2) / 2, x2 + o, y2); k.stroke(); } if (d <= 0 || len < 4) return; const m = d > 3 ? 2 : 2 + (R() * 2 | 0); for (let i = 0; i < m; i++) grow(x2, y2, a + (R() - 0.5) * 1.35 + (i - (m - 1) / 2) * 0.5, len * (0.62 + R() * 0.24), w * 0.64, d - 1); };
      for (let i = 0; i < n; i++) { const x = (i + 0.2 + R() * 0.6) / n * TW, h = (lo + R() * (hi - lo)) * H; grow(x, foot + 4, -Math.PI / 2 + (R() - 0.5) * 0.16, h * 0.34, h * thick, 6); }
      for (let i = 0; i < 70; i++) { const x = R() * TW, r = H * bush * (0.4 + R()); for (const o of [0, -TW, TW]) { k.beginPath(); k.ellipse(x + o, foot + r * 0.35, r * 1.5, r, 0, 0, TAU); k.fill(); } }
      return c;
    }
    /* where the eyes are in the middle wood, how far apart, and when each pair is open */
    const EYES = [[0.13, 0.5, 1, 0], [0.44, 0.56, 0.75, 5.5], [0.71, 0.45, 1.1, 9.5]];
    function size() {
      const r = cv.getBoundingClientRect(), z = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * z), h = Math.round(r.height * z); if (!w || (w === W && h === H)) return; W = cv.width = w; H = cv.height = h; TW = Math.ceil(W * 1.7);
      far = wood(7, 15, 0.42, 0.62, "#15212a", H * 0.84, 0.014, 0.03); mid = wood(19, 7, 0.75, 1, "#0a1217", H * 0.89, 0.018, 0.035); near = wood(43, 2, 1.7, 1.9, "#020405", H * 1.04, 0.026, 0.05);
      sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#050a11"); sky.addColorStop(0.55, "#0e1a24"); sky.addColorStop(0.86, "#263a44"); sky.addColorStop(1, "#141d20");
      const [c, k] = off(W, H), R = rng(31); for (let i = 0; i < 70; i++) { k.fillStyle = "rgba(226,232,240," + (0.12 + R() * 0.6) + ")"; const s = (R() < 0.1 ? 2 : 1.1) * W / 640; k.fillRect(R() * W, Math.pow(R(), 1.3) * H * 0.7, s, s); } ST = c;
    }
    function draw(t, push) {
      if (!W) size(); if (!W) return; const dt = Math.min(0.1, Math.max(0, t - last)); last = t; D += dt * W * 0.2 + push * W * 0.0011;
      const at = (sp) => ((D * sp) % TW + TW) % TW, tile = (c, sp) => { for (let q = at(sp) - TW; q < W; q += TW) g.drawImage(c, q, 0); };
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.fillStyle = sky; g.fillRect(0, 0, W, H); g.globalAlpha = 0.65 + 0.2 * nz(t * 0.5, 3); g.drawImage(ST, 0, 0); g.globalAlpha = 1;
      const mx = W * 0.84, my = H * 0.17; g.globalCompositeOperation = "lighter"; glow(g, mx, my, H * 0.42, "150,176,190", 0.26); g.globalCompositeOperation = "source-over"; g.fillStyle = "#cfd6d1"; g.beginPath(); g.arc(mx, my, H * 0.032, 0, TAU); g.fill();
      tile(far, 0.2); { const m = g.createLinearGradient(0, H * 0.55, 0, H * 0.92); m.addColorStop(0, "rgba(130,152,158,0)"); m.addColorStop(0.8, "rgba(130,152,158,.2)"); m.addColorStop(1, "rgba(130,152,158,.04)"); g.fillStyle = m; g.fillRect(0, H * 0.55, W, H * 0.37); }
      tile(mid, 0.5);
      g.globalCompositeOperation = "lighter"; for (const [ex, ey, ez, d] of EYES) for (let q = at(0.5) - TW; q < W; q += TW) {
        const x = q + ex * TW, y = ey * H, c = (t + d) % 14, open = Math.max(0, Math.min(1, (c - 1) / 0.5, (8 - c) / 0.3)) * (Math.abs(c - 4.2) < 0.09 || Math.abs(c - 4.6) < 0.08 ? 0.05 : 1); if (open < 0.02 || x < -20 || x > W + 20) continue;
        const s = H * 0.0085 * ez; for (const e of [-1, 1]) { glow(g, x + e * s * 1.9, y, s * 3, "226,206,140", 0.3 * open); g.fillStyle = "rgba(246,230,170," + 0.85 * open + ")"; g.beginPath(); g.ellipse(x + e * s * 1.9, y, s * 0.8, s * 0.55 * open, e * 0.25, 0, TAU); g.fill(); }
      } g.globalCompositeOperation = "source-over";
      g.fillStyle = "#101a1d"; g.fillRect(0, H * 0.915, W, H * 0.1);
      const u = W * 0.00345; stage(g, W * (0.5 + 0.035 * Math.sin(t * 0.32)), H * 0.94 - Math.abs(Math.sin(t * 5)) * u * 0.6, u, 0.86 + 0.14 * nz(t * 0.35, 5), t);
      g.globalCompositeOperation = "lighter"; for (let i = 0; i < 4; i++) { const w = W * (0.7 + i * 0.16), x = ((i * 0.37 * W + t * W * 0.012 + D * 0.7) % (W * 1.9)) - W * 0.45; g.save(); g.translate(x, H * (0.84 + i * 0.03)); g.scale(1, 0.14); glow(g, 0, 0, w * 0.6, "146,168,174", 0.17); g.restore(); } g.globalCompositeOperation = "source-over";
      tile(near, 1.25);
    }
    return { size, draw };
  };
})();
