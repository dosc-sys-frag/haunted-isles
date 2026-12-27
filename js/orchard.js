/* The Haunted Isles: the orchard on the wassail page (customs/wassail/). It's walked through from left to right: an old apple tree, the one the boys of
   Fordwich go round, the oldest tree with the Apple Tree Man in it, Gibbet Oak, and the tree at the farm with a ring of bonfires round it.
   It has to be light enough for a phone (James's lagged and crashed on the first one). So whatever keeps still is put together once and laid down whole, every
   glow is a small picture used again and again, and the fire is a strip of drawings made once. Nothing here should make a gradient on every frame. */
Scenes.orchard = function (cv) {
  "use strict";
  const g = cv.getContext("2d", { alpha: false }), TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const off = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return [c, c.getContext("2d")]; };
  const lg = (c, y0, y1, st) => { const q = c.createLinearGradient(0, y0, 0, y1); st.forEach(([k, v]) => q.addColorStop(k, v)); return q; };
  const nz = (t, k) => Math.sin(t * 1.7 + k) * 0.5 + Math.sin(t * 2.9 + k * 2.3) * 0.3 + Math.sin(t * 5.3 + k * 1.1) * 0.2;
  let W, H, TW, far, mid, near, sky, base, bk, seen = null, U, hz, gy, cx, mh, ux, lt = 0, hit = -9, gone = 0, gibT = 0, slow = 0, low = false; const T = []; let fly = [], sparks = [];

  /* a soft round light, made once for each colour */
  const LIGHT = {}; const soft = (col) => LIGHT[col] || (LIGHT[col] = (() => { const [c, k] = off(64, 64), q = k.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(" + col + ",1)"); q.addColorStop(0.35, "rgba(" + col + ",.35)"); q.addColorStop(1, "rgba(" + col + ",0)"); k.fillStyle = q; k.fillRect(0, 0, 64, 64); return c; })());
  const glow = (k, x, y, r, col, a, ry) => { if (a < 0.006) return; k.globalAlpha = Math.min(1, a); k.drawImage(soft(col), x - r, y - (ry || r), r * 2, (ry || r) * 2); k.globalAlpha = 1; };

  /* ---------- trees ---------- */
  /* a short leaning trunk, then limbs that go out low and turn up at the ends. fat and tall are for the trunk */
  function apple(R, k, x, foot, h, col, tips, spread, fat, tall) {
    k.strokeStyle = col; k.lineCap = "round"; k.lineJoin = "round";
    const limb = (x0, y0, a, len, w, d) => {
      let px = x0, py = y0, b = a; const n = 5, turn = (R() - 0.5) * 0.7; for (let i = 0; i < n; i++) { b += turn / n + (R() - 0.5) * 0.42 + (d < 3 ? Math.sign(-Math.PI / 2 - b) * 0.05 : 0); const qx = px + Math.cos(b) * len / n, qy = py + Math.sin(b) * len / n; k.lineWidth = Math.max(0.7, w * (1 - 0.42 * i / n)); k.beginPath(); k.moveTo(px, py); k.lineTo(qx, qy); k.stroke(); if (d < 6 && d > 1 && R() < 0.5) limb(qx, qy, b + (R() < 0.5 ? -1 : 1) * (0.7 + R() * 0.7), len * (0.3 + R() * 0.25), w * 0.36, d - 2); px = qx; py = qy; }
      if (tips && d > 1 && d < 5) tips.push([px, py, w]); if (d <= 0 || len < 3) return; const m = d > 4 ? 3 : 2; for (let i = 0; i < m; i++) limb(px, py, b + (i - (m - 1) / 2) * (0.75 + R() * 0.35) + (R() - 0.5) * 0.3, len * (0.6 + R() * 0.2), w * 0.58, d - 1);
    };
    const lean = tall ? 0 : (R() - 0.5) * 0.24, lw = h * 0.085, tw = lw * (fat || 1), th = h * 0.26 * (tall || 1); k.fillStyle = col; k.beginPath(); k.moveTo(x - tw * 1.25, foot + 3); k.quadraticCurveTo(x - tw * 0.55, foot - th * 0.3, x - tw * 0.56 + lean * th, foot - th); k.lineTo(x + tw * 0.56 + lean * th, foot - th); k.quadraticCurveTo(x + tw * 0.6, foot - th * 0.3, x + tw * 1.35, foot + 3); k.fill();
    for (const [a, l] of [[-2.62, 0.27], [-2.05, 0.28], [-1.45, 0.27], [-0.98, 0.27], [-0.5, 0.28]]) limb(x + lean * th + Math.cos(a) * tw * 0.42, foot - th * 0.96, a + (R() - 0.5) * 0.2, h * l * spread, lw * 0.62 * Math.sqrt(fat || 1), 6);
  }
  /* a strip of trees that repeats. Only as tall as it needs to be */
  function row(seed, n, lo, hi, col, foot) { const top = Math.max(0, foot - hi * H * 1.25), bh = Math.min(H, foot + 4) - top, [c, k] = off(TW, bh), R = rng(seed); for (let i = 0; i < n; i++) { const x = (i + 0.3 + R() * 0.4) / n * TW, h = (lo + R() * (hi - lo)) * H, s = 1 + (R() * 9999 | 0); for (const o of [0, -TW, TW]) if (x + o > -h && x + o < TW + h) apple(rng(s), k, x + o, foot - top, h, col, null, 0.86); } return { c, top }; }

  /* something hunched in the branches, without its eyes. r is its size */
  function hunch(k, r, fill) {
    k.fillStyle = k.strokeStyle = fill; k.lineCap = "round"; k.lineWidth = r * 0.17; k.beginPath(); k.moveTo(-r * 0.5, r * 0.6); k.bezierCurveTo(-r * 1.15, r * 0.1, -r * 0.95, -r * 0.95, -r * 0.1, -r * 0.98); k.bezierCurveTo(r * 0.12, -r * 1.12, r * 0.72, -r * 1.02, r * 0.74, -r * 0.6); k.bezierCurveTo(r * 0.74, -r * 0.3, r * 0.3, -r * 0.22, r * 0.26, r * 0.1); k.quadraticCurveTo(r * 0.3, r * 0.5, -r * 0.5, r * 0.6); k.fill();
    k.beginPath(); k.moveTo(-r * 0.2, -r * 0.2); k.quadraticCurveTo(r * 0.75, r * 0.1, r * 0.62, r * 1.2); k.moveTo(-r * 0.5, r * 0.3); k.quadraticCurveTo(-r * 0.2, r * 0.9, -r * 0.45, r * 1.4); k.stroke();
  }
  /* one of the trees that are come up to. a: in the dark. low and high: with firelight on it, as far up as torches reach, and as far as bonfires do */
  function grown(seed, h, o) {
    const S = Math.ceil(h * 1.9), foot = h * (o.tall ? 1.34 : 1.14), th = foot + h * 0.04, [a, ka] = off(S, th), tips = []; apple(rng(seed), ka, S / 2, foot, h, "#05080a", tips, o.spread || 1, o.fat, o.tall); const t = { a, S, h, foot, P: [] };
    if (o.lit) {
      const [b, kb] = off(S, th); apple(rng(seed), kb, S / 2, foot, h, "#b27a48", null, o.spread || 1, o.fat, o.tall); kb.globalCompositeOperation = "source-atop"; { const Q = rng(seed + 9), tw = h * 0.1; kb.lineCap = "round"; for (let i = 0; i < 90; i++) { const x = S / 2 + (Q() * 2 - 1) * tw, y = foot - h * 0.3 * Q(), f = 1 + (x - S / 2) / tw * 0.12; kb.strokeStyle = i % 3 ? "rgba(40,16,6," + (0.25 + Q() * 0.35) + ")" : "rgba(255,196,130," + (0.12 + Q() * 0.2) + ")"; kb.lineWidth = h * (0.0016 + Q() * 0.0035); kb.beginPath(); kb.moveTo(x, y); kb.quadraticCurveTo(x + (Q() - 0.5) * h * 0.02, y + h * 0.05, x + (x - S / 2) * 0.35 * f, y + h * (0.07 + Q() * 0.07)); kb.stroke(); } const sh = kb.createLinearGradient(S / 2 - tw, 0, S / 2 + tw, 0); sh.addColorStop(0, "rgba(16,7,3,.5)"); sh.addColorStop(0.3, "rgba(16,7,3,0)"); sh.addColorStop(0.68, "rgba(16,7,3,0)"); sh.addColorStop(1, "rgba(16,7,3,.55)"); kb.fillStyle = sh; for (let i = 0; i < 16; i++) { kb.globalAlpha = Math.min(1, i / 10); kb.fillRect(S / 2 - tw * 1.5, foot - h * (0.26 - i * 0.018), tw * 3, h * 0.0182); } kb.globalAlpha = 1; } kb.fillStyle = lg(kb, foot, 0, [[0, "rgba(60,22,8,.1)"], [0.45, "rgba(34,16,8,.42)"], [1, "rgba(20,11,8,.72)"]]); kb.fillRect(0, 0, S, th);
      const mask = (st) => { const [c, k] = off(S, th); k.drawImage(b, 0, 0); k.globalCompositeOperation = "destination-in"; k.fillStyle = lg(k, foot, 0, st); k.fillRect(0, 0, S, th); return c; }; t.low = mask([[0, "rgba(0,0,0,0)"], [0.045, "rgba(0,0,0,.9)"], [0.22, "rgba(0,0,0,.8)"], [0.5, "rgba(0,0,0,.16)"], [0.66, "rgba(0,0,0,0)"]]); if (o.lit > 1) t.high = mask([[0, "rgba(0,0,0,0)"], [0.045, "rgba(0,0,0,1)"], [0.4, "rgba(0,0,0,.92)"], [1, "rgba(0,0,0,.5)"]]);
    }
    if (o.things) {
      const R = rng(seed + 5), keep = []; for (const p of tips.filter(([x, y, w]) => y < h * 0.78 && y > h * 0.12 && Math.abs(x - S / 2) < h * 0.5 && w > 1).sort(() => R() - 0.5)) if (keep.length < 9 && keep.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > h * 0.12)) keep.push(p);
      /* each is drawn once in the dark and once by the fire, with the twigs that are in front of it laid back over it, so that it sits in the tree */
      t.P = keep.map(([x, y]) => { const r = h * 0.033 * (0.8 + R() * 0.5), z = Math.ceil(r * 4), d = R() < 0.5 ? -1 : 1, make = (fill, over) => { const [c, k] = off(z, z); k.save(); k.translate(z / 2, z / 2); k.scale(d, 1); hunch(k, r, fill(k)); k.restore(); k.globalCompositeOperation = "source-atop"; k.drawImage(over, x - z / 2, y - z / 2, z, z, 0, 0, z, z); return c; };
        return { x: x - S / 2, y: y - foot, r, z, d, k: R() * TAU, up: clamp((foot - y) / h, 0, 1), dark: make(() => "#04070a", a), lit: t.high ? make((k) => lg(k, r * 1.4, -r, [[0, "#b06d38"], [0.4, "#5d371d"], [1, "#1d110b"]]), t.high) : null }; });
    }
    return t;
  }

  /* ---------- the Apple Tree Man: a face in the bark. It's worked out as a carving, with a height at every point, and lit by the moon from the left. A hundred across, with its middle at 0,0 ---------- */
  let face = null;
  function carve(z, tree) {
    const w = Math.ceil(z * 1.9), hh = Math.ceil(z * 2.1), [c, k] = off(w, hh), im = k.createImageData(w, hh), HT = new Float32Array(w * hh), R = rng(8), G = Array.from({ length: 1024 }, () => R()), vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, p = (a, b) => G[((a * 57 + b * 131) % 1024 + 1024) % 1024], a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (p(X, Y) * (1 - a) + p(X + 1, Y) * a) * (1 - b) + (p(X, Y + 1) * (1 - a) + p(X + 1, Y + 1) * a) * b; };
    const B = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) * (x - cx)) / (sx * sx) - ((y - cy) * (y - cy)) / (sy * sy)), OX = w / 2, OY = hh * 0.42, U = 100 / z;
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
      const x = (i - OX) * U, y = (j - OY) * U, m = Math.abs(x), skew = vn(x * 0.05 + 9, y * 0.05) * 5 - 2.5, a = m + skew * 0.5;
      /* the grain runs down the trunk and parts round the eyes and the mouth */
      const push = 9 * B(m, y, 21, -1, 20, 13) * Math.sign(y + 1) + 0, gx = x + Math.sign(x) * (7 * B(m, y, 15, -1, 14, 16) + 5 * B(x, y, 0, 46, 22, 12)) + (vn(x * 0.07, y * 0.028) - 0.5) * 13, beard = clamp((y - 50) / 14, 0, 1) * B(x, 0, 0, 0, 34, 99), ridge = Math.abs((vn(gx * 0.21, y * 0.03 + push * 0.02) - 0.5) * 2), fine = vn(gx * 0.55, y * 0.075);
      let e = (1 - ridge) * (4.2 + 3.4 * beard) + fine * 2.2;
      const by = -15 + 0.012 * (a - 20) * (a - 20) - (a < 9 ? (9 - a) * -0.5 : 0); e += 10 * Math.exp(-((y - by) * (y - by)) / 30) * B(a, 0, 22, 0, 21, 99);   /* the brow */
      e -= 17 * B(a, y, 20, -2, 11.5, 7) + 4 * B(a, y, 20, 8, 12, 4); e += 3 * B(a, y, 20, 5, 11, 2.4);   /* the eyes, and the bags under them */
      const nw = 5 + clamp(y + 12, 0, 40) * 0.12; e += 12 * Math.exp(-(x + skew * 0.6) * (x + skew * 0.6) / (nw * nw)) * clamp((y + 16) / 14, 0, 1) * clamp((31 - y) / 6, 0, 1) + 5 * B(m, y, 7, 24, 5, 5) - 8 * B(m, y, 5.5, 30, 3, 2);   /* the nose */
      e += 7 * B(a, y, 32, 15, 11, 9); { const fx = 13 + (y - 20) * 0.46; if (y > 14 && y < 62) e -= 6 * Math.exp(-(a - fx) * (a - fx) / 9) * clamp((y - 14) / 8, 0, 1) * clamp((62 - y) / 14, 0, 1); }   /* cheeks, and the folds down from the nose */
      const my = 45 + 0.006 * x * x + (vn(x * 0.09, 3) - 0.5) * 5; e -= 15 * Math.exp(-(y - my) * (y - my) / 11) * B(x, 0, 0, 0, 21, 99); e += 5 * Math.exp(-(y - my + 6) * (y - my + 6) / 9) * B(x, 0, 0, 0, 19, 99) + 6 * Math.exp(-(y - my - 7) * (y - my - 7) / 14) * B(x, 0, 0, 0, 15, 99);   /* the mouth */
      HT[j * w + i] = e;
    }
    for (let j = 1; j < hh - 1; j++) for (let i = 1; i < w - 1; i++) { const q = j * w + i, x = (i - OX) * U, y = (j - OY) * U, dx = (HT[q + 1] - HT[q - 1]) / U * 0.5 * U, dy = (HT[q + w] - HT[q - w]) * 0.5, n = 1 / Math.sqrt(dx * dx + dy * dy + 1.3), l = Math.max(0, (dx * 0.62 * 1 + dy * 0.6 + 0.42) * n) , deep = clamp((HT[q] + 9) / 15, 0.05, 1), v = l * deep, fade = clamp(1.25 - Math.pow(Math.abs(x) / 78, 2) - Math.pow((y - 12) / 92, 2), 0, 1); im.data[q * 4] = 5 + 84 * v; im.data[q * 4 + 1] = 8 + 98 * v; im.data[q * 4 + 2] = 10 + 98 * v; im.data[q * 4 + 3] = 255 * Math.min(1, fade * 1.5); }
    k.putImageData(im, 0, 0);
    /* only where there is trunk */
    k.globalCompositeOperation = "destination-in"; k.drawImage(tree.a, tree.S / 2 - OX, tree.foot - tree.h * 0.215 - OY, w, hh, 0, 0, w, hh); return { c, z, OX, OY };
  }
  function appleman(t, x, y, a, n) {
    const h = t.h, fy = y - h * 0.215, z = face.z, o = clamp((a - 0.5) / 0.5, 0, 1), arm = clamp(a * 1.3, 0, 1);
    /* the two lowest limbs are his arms, let down as he wakes */
    g.strokeStyle = "#04070a"; g.lineCap = "round"; g.globalAlpha = clamp(a * 3, 0, 1); for (const d of [-1, 1]) { const sw = nz(n * 0.35, d) * h * 0.008, sx = x + d * h * 0.09, sy = y - h * 0.34, ex = x + d * h * (0.31 - 0.03 * arm), ey = y - h * (0.42 - 0.17 * arm), wx = x + d * h * (0.3 - 0.06 * arm) + sw, wy = y - h * (0.4 - 0.31 * arm); g.lineWidth = h * 0.03; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(x + d * h * 0.24, y - h * 0.41, ex, ey); g.stroke(); g.lineWidth = h * 0.019; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex + d * h * 0.02, (ey + wy) / 2, wx, wy); g.stroke(); g.lineWidth = h * 0.007; for (let i = 0; i < 5; i++) { const b = 1.57 + (i - 2) * 0.32 - d * 0.14 + nz(n * 0.5, i + d * 3) * 0.05, l = h * (0.055 + (i % 2) * 0.014), mx = wx + Math.cos(b) * l * 0.55, my = wy + Math.sin(b) * l * 0.55; g.beginPath(); g.moveTo(wx, wy); g.lineTo(mx, my); g.lineTo(mx + Math.cos(b - d * 0.3) * l * 0.6, my + Math.sin(b - d * 0.3) * l * 0.6); g.stroke(); } }
    g.globalAlpha = clamp(a * 1.25, 0, 1); g.drawImage(face.c, x - face.OX, fy - face.OY); g.globalAlpha = 1;
    if (o > 0.01) { const s = z / 100, w = (n * 0.11) % 1, lid = o * (w < 0.025 ? 0.1 : 1), lx = nz(n * 0.22, 3) * 1.6 * s; for (const d of [-1, 1]) { const ex = x + d * 20 * s + lx, ey = fy - 1.5 * s; g.globalCompositeOperation = "lighter"; glow(g, ex, ey, 15 * s, "214,132,48", 0.34 * lid); g.globalCompositeOperation = "source-over"; g.fillStyle = "rgba(226,166,82," + lid + ")"; g.beginPath(); g.ellipse(ex, ey, 5 * s, 2.9 * s * lid, d * 0.12, 0, TAU); g.fill(); g.fillStyle = "#120a04"; g.beginPath(); g.ellipse(ex, ey, 1.4 * s, 2.7 * s * lid, 0, 0, TAU); g.fill(); } }
  }

  /* ---------- the gibbets: a man in an iron cage, a hundred tall, hung from its top ---------- */
  let cages = [];
  function cage(z, pose, up) {
    const [c, k] = off(z * 0.7, z * 1.12), s = z / 100, R = rng(31 + pose * 7); k.setTransform(s, 0, 0, s, z * 0.35, 2); k.lineCap = "round"; k.lineJoin = "round"; const B = "#05080a", E = "rgba(150,174,180,", side = pose % 2 ? 1 : -1;
    const fig = (dx, col) => { k.save(); k.translate(dx, 0); k.fillStyle = k.strokeStyle = col;
      /* the head, dropped on to the chest, or lifted */
      k.beginPath(); if (up) k.ellipse(side * 1.5, 23, 5.6, 7.2, side * -0.08, 0, TAU); else k.ellipse(side * 4.6, 28.5, 6, 7, side * 0.75, 0, TAU); k.fill();
      k.beginPath(); k.moveTo(-4, 29); k.quadraticCurveTo(-13, 31, -12.5, 40); k.lineTo(-10.5, 60); k.lineTo(-11, 71); for (let x = -11; x < 11; x += 3.4) { k.lineTo(x + 1.6, 77 + R() * 9); k.lineTo(x + 3.2, 70 + R() * 3); } k.lineTo(10.5, 58); k.lineTo(12.5, 40); k.quadraticCurveTo(12, 31, 4, 29); k.closePath(); k.fill();
      k.lineWidth = 3.6; k.beginPath(); k.moveTo(-10.5, 37); k.quadraticCurveTo(-14.5 - (pose === 1 ? 4 : 0), 50, -11.5 - (pose === 1 ? 6 : 0), 63); k.moveTo(10.5, 37); k.quadraticCurveTo(14.5, 50, 10 + (pose === 2 ? 5 : 0), 62); k.stroke(); k.lineWidth = 3.4; k.beginPath(); k.moveTo(-4.5, 70); k.lineTo(-5.5, 94); k.moveTo(4.5, 70); k.lineTo(3.6 + pose, 95); k.stroke(); k.lineWidth = 2.4; k.beginPath(); k.moveTo(-5.5, 94); k.lineTo(-8.6, 97.500); k.moveTo(3.6 + pose, 95); k.lineTo(7 + pose, 98); k.stroke();
      k.lineWidth = 1; for (let i = 0; i < 7; i++) { const x = -12 + R() * 24, y = 44 + R() * 26; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + side * 2, y + 6, x + side * (2 + R() * 4), y + 9 + R() * 8); k.stroke(); } k.restore(); };
    fig(1.3, "rgba(124,148,156,.7)"); fig(-0.6, "rgba(70,88,94,.6)"); fig(0, B);
    if (up) { k.fillStyle = "#000"; for (const d of [-1, 1]) { k.beginPath(); k.ellipse(side * 1.5 + d * 2.3, 22, 1.5, 1.8, 0, 0, TAU); k.fill(); } k.fillStyle = "rgba(196,214,214,.85)"; for (const d of [-1, 1]) k.fillRect(side * 1.5 + d * 2.3 - 0.45, 21.6, 0.9, 0.9); }
    /* the irons round him */
    const hoop = [[10, 5], [19, 9.5], [36, 16.5], [54, 16], [72, 14], [89, 11], [99, 7]]; for (const [col, w, o] of [["#030506", 2.6, 0], [E + ".3)", 0.6, -0.7]]) { k.strokeStyle = col; k.lineWidth = w; for (const [y, r] of hoop) { k.beginPath(); k.ellipse(0, y + o, r, r * 0.2, 0, 0, TAU); k.stroke(); } for (const d of [-1, -0.36, 0.36, 1]) { k.beginPath(); hoop.forEach(([y, r], i) => i ? k.lineTo(d * r + o, y) : k.moveTo(d * r + o, y)); k.stroke(); } k.beginPath(); k.moveTo(o, 0); k.lineTo(o, 6); k.moveTo(-5 + o, 10); k.quadraticCurveTo(o, 3, 5 + o, 10); k.stroke(); }
    return { c, z };
  }

  /* ---------- fire: forty-eight drawings of one, made once, that join up end to end. Every fire on the page plays them from a different place, at its own speed ---------- */
  const FW = 116, FH = 184, FN = 48, tongues = (() => { const R = rng(4711); return Array.from({ length: 34 }, (_, i) => { const c = (R() + R() + R()) / 1.5 - 1, m = 1 - Math.abs(c) * 0.68; return { b: (i + R()) / 34, L: 0.24 + R() * 0.26, x: c * 31, h: (52 + R() * 84) * m * (R() < 0.14 ? 1.25 : 1), w: (8.5 + R() * 9) * (0.55 + 0.45 * m), ln: (R() - 0.5) * 0.24 - c * 0.3, br: 0.7 + R() * 0.3, n: [1 + (R() * 3 | 0), 2 + (R() * 3 | 0), R() * TAU, R() * TAU] }; }); })();
  let strip = null, sk, made = 0;
  function kindle(n) {
    if (!strip) { [strip, sk] = off(FW * 8, FH * 6); }
    for (; n > 0 && made < FN; n--, made++) {
      const p = made / FN; sk.save(); sk.translate((made % 8) * FW + FW / 2, (made / 8 | 0) * FH + FH - 12); sk.beginPath(); sk.rect(-FW / 2 + 1, -FH + 13, FW - 2, FH - 2); sk.clip(); sk.globalCompositeOperation = "lighter";
      for (const f of tongues) { const age = ((p - f.b) % 1 + 1) % 1; if (age > f.L) continue; const z = age / f.L, env = Math.pow(Math.sin(Math.PI * z), 0.8), lift = z > 0.55 ? (z - 0.55) / 0.45 : 0, h = f.h * (0.35 + 0.65 * Math.min(1, z / 0.35)) * (1 - 0.35 * lift), w = f.w * (1 - 0.4 * lift), y0 = -f.h * 0.55 * lift * lift, N = 11, S = [];
        for (let i = 0; i <= N; i++) { const k = i / N; S.push([f.x + Math.sin(p * TAU * f.n[0] - k * 3.2 + f.n[2]) * w * 0.95 * k + Math.sin(p * TAU * f.n[1] * 2 - k * 6 + f.n[3]) * w * 0.4 * k + f.ln * h * k * k, y0 - h * k]); }
        for (const [ws, hs, c0, c1, al] of [[1, 1, "206,58,12", "214,54,10", 0.42], [0.62, 0.82, "236,98,22", "252,112,26", 0.46], [0.3, 0.56, "255,158,72", "255,190,98", 0.4]]) { const l = [], r = []; for (let i = 0; i <= 10; i++) { const k = i / 10, j = Math.min(N - 0.001, k * N * hs), a = j | 0, m = j - a, x = S[a][0] + (S[a + 1][0] - S[a][0]) * m, y = S[a][1] + (S[a + 1][1] - S[a][1]) * m, wd = w * ws * (0.2 + 0.8 * Math.sin(Math.PI * Math.min(1, 0.12 + k * 1.15) * 0.62)) * Math.pow(1 - k, 1.05) * 1.25; l.push([x - wd, y]); r.unshift([x + wd, y]); }
          const v = al * env * f.br, q = sk.createLinearGradient(0, y0, 0, y0 - h * hs); q.addColorStop(0, "rgba(" + c0 + ",0)"); q.addColorStop(0.16, "rgba(" + c0 + "," + v + ")"); q.addColorStop(0.5, "rgba(" + c1 + "," + v * 0.95 + ")"); q.addColorStop(0.82, "rgba(" + c1 + "," + v * 0.45 + ")"); q.addColorStop(1, "rgba(" + c1 + ",0)"); sk.fillStyle = q; const O = l.concat(r), e = O[O.length - 1]; sk.beginPath(); sk.moveTo((O[0][0] + e[0]) / 2, (O[0][1] + e[1]) / 2); for (let i = 0; i < O.length; i++) { const A = O[i], B = O[(i + 1) % O.length]; sk.quadraticCurveTo(A[0], A[1], (A[0] + B[0]) / 2, (A[1] + B[1]) / 2); } sk.fill(); }
      }
      sk.restore();
    }
  }
  /* h: how high it stands. lean: how far the top is blown over */
  function flame(x, y, h, t, k, a, lean, wide) { if (!made) return; const i = ((t * (13 + (k * 7 % 1) * 5) + k * 11.3) % made) | 0, s = h / 98, z = (Math.floor(k * 3) % 2 ? -1 : 1) * s * (wide || 1); g.save(); g.transform(z, 0, -(lean || 0) * s, s, x, y); g.globalAlpha = a; g.drawImage(strip, (i % 8) * FW, (i / 8 | 0) * FH, FW, FH, -FW / 2, -FH + 12, FW, FH); g.restore(); }
  function torch(x, y, h, t, k, blown, a) { g.globalCompositeOperation = "lighter"; const f = 0.86 + 0.2 * nz(t * 3.7, k); glow(g, x, y - h * 0.3, h * 2.7, "240,110,36", 0.42 * f * a); glow(g, x, y - h * 0.12, h * 0.5, "255,170,80", 0.75 * f * a); flame(x, y + h * 0.05, h * (0.78 + 0.13 * nz(t * 1.3, k + 4)), t, k, a, blown + nz(t * 0.9, k) * 0.22, 0.86); flame(x, y + h * 0.05, h * 0.5, t, k + 0.41, a, blown, 0.8); g.globalCompositeOperation = "source-over"; if (!low && sparks.length < 44 && Math.random() < 0.035 * a) spark(x, y - h * 0.5, h * 0.5, -blown * h); }
  const spark = (x, y, w, vx) => sparks.push([x + (Math.random() - 0.5) * w, y, (vx || 0) * 0.4 + (Math.random() - 0.5) * w * 0.6, -H * (0.07 + Math.random() * 0.13), 0, 1 + Math.random() * 2, Math.random() * TAU]);
  /* a pyramid of split wood. It catches at the bottom and climbs */
  function pyre(x, y, h, a, t, k) {
    const f = 0.85 + 0.2 * nz(t * 3.1, k), on = a > 0.01, up = clamp(a * 1.25 - 0.1, 0, 1); g.lineCap = "round";
    if (on) { g.globalCompositeOperation = "lighter"; glow(g, x, y + h * 0.02, h * 1.7, "226,88,26", 0.5 * a * f, h * 0.34); glow(g, x, y - h * 0.55 * up, h * 1.9, "224,86,26", 0.34 * a * f); glow(g, x, y - h * 0.2, h * 0.75, "255,140,56", 0.6 * a * f); flame(x + h * 0.05, y, h * (0.5 + 1.25 * up), t, k + 0.37, 0.9 * a, nz(t * 0.4, k) * 0.12, 1.12); g.globalCompositeOperation = "source-over"; }
    g.save(); g.translate(x, y); const logs = [[-0.42, 0.05], [-0.23, -0.06], [0.03, 0.03], [0.22, -0.05], [0.43, 0.04]]; g.strokeStyle = on ? "#140a06" : "#070a0b"; g.lineWidth = h * 0.062; g.beginPath(); for (const [q, z] of logs) { g.moveTo(q * h, h * 0.02); g.lineTo(z * h, -h * 0.94); } g.stroke(); g.lineWidth = h * 0.04; g.beginPath(); for (const q of [0.2, 0.42, 0.62]) { g.moveTo(-h * 0.42 * (1 - q), -h * q); g.lineTo(h * 0.43 * (1 - q), -h * (q + 0.035)); } g.stroke();
    if (on) { g.strokeStyle = "rgba(255," + (110 + 40 * f | 0) + ",40," + 0.75 * a * f + ")"; g.lineWidth = h * 0.014; g.beginPath(); for (const [q, z] of logs) { const e = up * 0.8; g.moveTo(q * h + h * 0.022, 0); g.lineTo(q * h + (z - q) * h * e + h * 0.022, -h * 0.94 * e); } g.stroke(); } g.restore();
    if (on) { g.globalCompositeOperation = "lighter"; flame(x - h * 0.06, y + h * 0.05, h * (0.35 + 1.15 * up), t, k, a, nz(t * 0.5, k + 2) * 0.14, 1.05); flame(x - h * 0.24, y + h * 0.05, h * (0.3 + 0.5 * up), t, k + 0.71, 0.85 * a, -0.05, 0.8); flame(x + h * 0.25, y + h * 0.05, h * (0.3 + 0.58 * up), t, k + 0.19, 0.85 * a, 0.05, 0.8); glow(g, x, y + h * 0.03, h * 0.5, "255,112,34", 0.7 * a * f, h * 0.1); g.globalCompositeOperation = "source-over";
      if (!low) { for (let i = 0; i < 4; i++) { const q = (t * 0.09 + i / 4 + k * 0.3) % 1; glow(g, x + Math.sin(q * 5 + k + i) * h * 0.35 * q + h * 0.5 * q, y - h * (1.2 + q * 3.4), h * (0.5 + q * 0.9), "74,62,58", 0.2 * a * Math.sin(Math.PI * q)); } if (sparks.length < 44 && Math.random() < 0.16 * a) spark(x, y - h * (0.5 + 0.6 * up), h * 0.6); } }
  }

  /* somebody seen by the light of a fire. what: a stick, a torch, a pan or a horn */
  function man(x, y, h, dir, step, what, t, k, warm, blown, a) {
    const u = h / 22, s = Math.sin(t * 5.2 + k) * step; let body = "#05080a"; if (warm > 0.05) { const f = warm * (0.88 + 0.14 * nz(t * 3, k * 0.4)); body = g.createLinearGradient(0, 0, 0, -22); body.addColorStop(0, "#0c0807"); body.addColorStop(0.35, "rgb(" + (16 + 20 * f | 0) + "," + (10 + 10 * f | 0) + "," + (8 + 5 * f | 0) + ")"); body.addColorStop(1, "rgb(" + (26 + 78 * f | 0) + "," + (14 + 40 * f | 0) + "," + (10 + 18 * f | 0) + ")"); }
    g.save(); g.translate(x, y - Math.abs(s) * 0.35 * u); g.scale(u * dir, u); g.fillStyle = g.strokeStyle = body; g.lineCap = "round"; g.lineWidth = 2.5; for (const q of [s, -s]) { g.beginPath(); g.moveTo(0, -9); g.lineTo(q * 1.4 + 0.5, -4.6); g.lineTo(q * 3 + (step ? 0 : q ? 0 : 0.4), 0); g.stroke(); }
    g.beginPath(); g.moveTo(-3.6, -7.5); g.bezierCurveTo(-4.3, -14, -3.2, -17.2, 0.2, -17.4); g.bezierCurveTo(3.4, -17.2, 4.2, -13.5, 3.8, -7.5); g.closePath(); g.fill(); g.beginPath(); g.arc(0.9, -19.4, 2.1, 0, TAU); g.fill(); if (k % 3 < 1.2) { g.fillRect(-2.6, -21.3, 6.6, 0.9); g.fillRect(-1.2, -23.6, 3.8, 2.6); } else { g.beginPath(); g.ellipse(0.5, -20.6, 2.5, 1.7, 0, Math.PI, TAU); g.fill(); } g.lineWidth = 1.7;
    if (what === "torch") { g.beginPath(); g.moveTo(1.6, -15); g.lineTo(6, -15.6); g.stroke(); g.lineWidth = 0.9; g.beginPath(); g.moveTo(5.8, -12.5); g.lineTo(6.6, -24.5); g.stroke(); }
    else if (what === "stick") { const b = Math.max(0, Math.sin(t * (2.1 + (k % 1) * 0.9) + k * 7)); g.beginPath(); g.moveTo(1.6, -15); g.lineTo(5.6, -16 - b * 2.4); g.stroke(); g.lineWidth = 0.9; g.beginPath(); g.moveTo(5, -15 - b * 2); g.lineTo(11 - b * 4, -18 - b * 7); g.stroke(); }
    else if (what === "horn") { g.beginPath(); g.moveTo(1.6, -15); g.lineTo(5, -18.4); g.stroke(); g.beginPath(); g.moveTo(2.8, -19); g.quadraticCurveTo(7, -18.2, 9.8, -23); g.lineTo(7.2, -22.4); g.quadraticCurveTo(6, -19.8, 2.8, -19.7); g.fill(); }
    else { const b = Math.max(0, 1 - (t - hit) * 0.5) * Math.sin(t * 27 + k * 5); g.beginPath(); g.moveTo(1.4, -14.6); g.lineTo(6.4, -17); g.moveTo(-0.6, -14.6); g.lineTo(3.4, -12.6); g.stroke(); g.beginPath(); g.arc(8.6, -18, 2.9, 0, TAU); g.fill(); g.lineWidth = 0.8; g.beginPath(); g.moveTo(3.4, -12.6); g.lineTo(7.4, -15.4 - b * 1.3); g.stroke(); if (warm > 0.2) { g.strokeStyle = "rgba(255,196,124," + 0.6 * warm + ")"; g.lineWidth = 0.45; g.beginPath(); g.arc(8.6, -18, 2.9, 0.3, 2.6); g.stroke(); } }
    g.restore(); if (what === "torch") torch(x + 6.6 * u * dir, y - 24.2 * u, h * 0.42, t, k, blown, a);
  }

  function size(w, h) {
    W = w; H = h; const wide = W > H; TW = Math.ceil(Math.max(W * 1.5, H * 0.9)); cx = W * (wide ? 0.69 : 0.5); hz = H * (wide ? 0.69 : 0.585); gy = hz + H * 0.105; U = W * 0.95; mh = H * 0.088; ux = Math.min(W, H * 0.62); const u = Math.min(H * 0.62, W * (wide ? 0.5 : 1.02));
    let k; [sky, k] = off(W, H); k.fillStyle = lg(k, 0, hz, [[0, "#04070c"], [0.5, "#0b151d"], [1, "#27373d"]]); k.fillRect(0, 0, W, H); { const R = rng(23); for (let i = 0; i < 210; i++) { k.fillStyle = "rgba(226,232,240," + (0.1 + R() * 0.5) + ")"; const z = R() < 0.08 ? 2 : 1.1; k.fillRect(R() * W, Math.pow(R(), 1.3) * H * 0.55, z, z); } }
    { const mx = W * (wide ? 0.88 : 0.515), my = H * (wide ? 0.15 : 0.05); k.globalCompositeOperation = "lighter"; glow(k, mx, my, H * 0.34, "150,178,190", 0.3); k.globalCompositeOperation = "source-over"; k.fillStyle = "#d3d8d0"; k.beginPath(); k.arc(mx, my, H * 0.021, 0, TAU); k.fill(); } k.fillStyle = lg(k, hz, H, [[0, "#182327"], [0.35, "#0d1416"], [1, "#040607"]]); k.fillRect(0, hz, W, H - hz);
    far = row(5, 11, 0.12, 0.17, "#18242a", hz + H * 0.008); mid = row(17, 6, 0.24, 0.32, "#0c1418", hz + H * 0.045); near = row(41, 1, 0.7, 0.8, "#020405", H * 1.04); [base, bk] = off(W, H); seen = null;
    T.length = 0; T.push({ w: 0, t: grown(71, u, { things: 1 }) }, { w: 1, t: grown(29, u * 0.94, { things: 1 }) }, { w: 1.6, man: 1, t: grown(113, u, { things: 1, fat: 2.5, tall: 1.42 }) }, { w: 2.5, oak: 1, t: grown(53, u * 1.1, { spread: 1.06, tall: 1.25, fat: 1.15 }) }, { w: 4.2, ring: 1, t: grown(97, u, { things: 1, lit: 2 }) });
    face = carve(Math.round(u * 0.235), T[2].t); const z = u * 1.1; cages = [[-0.39, -0.63, 0.25, 0], [0.4, -0.6, 0.27, 1], [-0.2, -0.47, 0.29, 2], [0.215, -0.5, 0.35, 3]].map(([x, y, s, p], i) => ({ x: x * z, y: y * z, k: i * 1.9, a: cage(z * s, p), b: i === 3 ? cage(z * s, p, 1) : null }));
  }
  /* everything that keeps still, for where we're standing */
  function still(D, s) {
    bk.globalAlpha = 1; bk.globalCompositeOperation = "source-over"; bk.drawImage(sky, 0, 0); const tile = (r, sp, o) => { const x = ((-D * sp + (o || 0)) % TW + TW) % TW; for (let q = x - TW; q < W; q += TW) bk.drawImage(r.c, q, r.top); };
    tile(far, 0.2); bk.globalCompositeOperation = "lighter"; for (const [x, a] of [[0.1, 0.2], [0.62, 0.24], [1.05, 0.18]]) glow(bk, W * x, hz + H * 0.01, W * 0.75, "110,132,138", a, H * 0.1); bk.globalCompositeOperation = "source-over"; tile(mid, 0.48); bk.fillStyle = lg(bk, hz + H * 0.02, hz + H * 0.075, [[0, "rgba(17,26,29,0)"], [0.5, "rgba(17,26,29,.85)"], [1, "rgba(17,26,29,0)"]]); bk.fillRect(0, hz + H * 0.02, W, H * 0.055);
    for (const o of T) { const x = cx + o.w * U - D, t = o.t; if (x < -t.S * 0.6 || x > W + t.S * 0.6) continue; bk.globalCompositeOperation = "lighter"; glow(bk, x, gy - t.h * 0.5, t.h * 0.85, "112,140,148", o.oak ? 0.3 : 0.18); bk.globalCompositeOperation = "source-over"; bk.drawImage(t.a, x - t.S / 2, gy - t.foot); const fw = t.h * (o.man ? 0.4 : 0.26); glow(bk, x, gy + H * 0.006, fw, "7,11,12", 1, H * 0.022); glow(bk, x, gy + H * 0.004, fw * 0.75, "5,8,9", 1, H * 0.014); bk.strokeStyle = "#080d0e"; bk.lineCap = "round"; const G = rng(7 + (o.w * 10 | 0)); for (let i = 0; i < 70; i++) { const q = x + (G() + G() - 1) * fw * 0.95, l = H * (0.004 + G() * 0.011); bk.lineWidth = 0.8 + G(); bk.beginPath(); bk.moveTo(q, gy + H * 0.006); bk.quadraticCurveTo(q, gy - l * 0.4, q + (G() - 0.5) * l, gy - l + H * 0.004); bk.stroke(); } }
    if (s.near > 0.01) { bk.globalAlpha = 0.9 * clamp(s.near, 0, 1); tile(near, 1.3, W * 0.55); bk.globalAlpha = 1; } bk.fillStyle = lg(bk, H * 0.88, H, [[0, "rgba(2,4,5,0)"], [1, "rgba(2,4,5,.92)"]]); bk.fillRect(0, H * 0.88, W, H * 0.12);
  }
  function draw(s, t) {
    const raw = t - lt, dt = clamp(raw, 0, 0.1); lt = t; if (raw < 1) { slow += ((raw > 0.062 ? 1 : 0) - slow) * 0.03; if (slow > 0.7) low = true; } if (made < FN) kindle(s.walk > 2 ? 6 : 2);
    const walk = s.walk || 0, D = walk * U, fire = s.fire || 0, tor = clamp(((s.torch || 0) - 0.3) / 0.7, 0, 1), since = t - hit, at = (w) => cx + w * U - D, now = Math.round(D * 2) + ":" + Math.round((s.near || 0) * 40);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; if (now !== seen) { still(D, s); seen = now; } g.drawImage(base, 0, 0);
    const fk = 0.86 + 0.16 * nz(t * 2.6, 2) + 0.06 * nz(t * 6, 5), jolt = Math.max(0, 1 - since * 1.4) * 0.12;
    for (const o of T) {
      const x = at(o.w), q = o.t; if (x < -q.S * 0.6 || x > W + q.S * 0.6) continue; const X = x - q.S / 2, Y = gy - q.foot, lo = clamp(tor * 0.62 * fk + jolt, 0, 1) * (o.ring ? 1 : 0), hi = clamp(fire * 0.95 * fk, 0, 1);
      if (o.ring && (lo > 0.01 || hi > 0.01)) { g.globalCompositeOperation = "lighter"; glow(g, x, gy, ux * 1.15, "214,92,34", (0.34 * tor + 0.3 * fire) * fk, H * 0.075); glow(g, x, gy - H * 0.06, ux * 0.8, "190,74,28", (0.1 * tor + 0.2 * fire) * fk); g.globalCompositeOperation = "source-over"; if (hi < 0.98 && lo > 0.01) { g.globalAlpha = lo; g.drawImage(q.low, X, Y); } if (hi > 0.01) { g.globalAlpha = hi; g.drawImage(q.high, X, Y); } g.globalAlpha = 1; }
      const e = (s.eyes || 0) * (o.man ? 1 : 1); if (e > 0.02 && !(o.ring && since < 0.05)) q.P.forEach((p, i) => { const show = clamp(e * q.P.length - i, 0, 1) * (o.ring && gone && i ? 0 : 1); if (show < 0.02) return; const px = x + p.x, py = gy + p.y, br = 1 + 0.025 * Math.sin(t * 0.8 + p.k), warm = clamp(lo * (1.25 - p.up * 1.7), 0, 1) + hi * (1.05 - 0.45 * p.up);
        g.globalAlpha = show; g.drawImage(p.dark, px - p.z / 2, py - p.z * br / 2, p.z, p.z * br); if (warm > 0.02 && p.lit) { g.globalAlpha = show * clamp(warm, 0, 1); g.drawImage(p.lit, px - p.z / 2, py - p.z * br / 2, p.z, p.z * br); } g.globalAlpha = 1;
        const w = (t * 0.17 + p.k) % 1, lid = (w < 0.03 ? 0.1 : 1) * show * (o.man ? 1 - clamp((s.tam || 0) * 1.6, 0, 1) : 1); if (lid > 0.02) { const wm = clamp(warm, 0, 1); g.fillStyle = "rgba(" + (216 + 34 * wm | 0) + "," + (196 - 46 * wm | 0) + "," + (146 - 82 * wm | 0) + "," + (0.62 + 0.25 * wm) * lid + ")"; for (const v of [0.27, 0.52]) { g.beginPath(); g.arc(px + p.d * p.r * v, py - p.r * 0.66, p.r * 0.066, 0, TAU); g.fill(); } } });
      if (o.man && s.tam > 0.01) appleman(q, x, gy, clamp(s.tam, 0, 1), t);
      if (o.oak && s.gib > 0.01) { const a = clamp(s.gib, 0, 1); gibT = a > 0.85 ? gibT + dt : 0; const up = clamp((gibT - 4) / 2.6, 0, 1), rise = up * up * (3 - 2 * up);
        cages.forEach((c, i) => { const v = clamp(a * 2.2 - i * 0.35, 0, 1); if (v < 0.01) return; const X = x + c.x, Y = gy + c.y, z = c.a.z; g.globalCompositeOperation = "lighter"; glow(g, X, Y + z * 0.55, z * 0.95, "104,130,138", 0.4 * v); g.globalCompositeOperation = "source-over"; g.save(); g.translate(X, Y); g.rotate(nz(t * 0.42, c.k) * 0.055); g.globalAlpha = v; g.strokeStyle = "#030506"; g.lineWidth = Math.max(1, z * 0.016); g.setLineDash([z * 0.03, z * 0.014]); g.beginPath(); g.moveTo(0, -z * 0.34); g.lineTo(0, 3); g.stroke(); g.setLineDash([]); const turn = 0.93 + 0.07 * Math.cos(t * 0.31 + c.k); g.scale(turn, 1); const put = (m, al) => { if (al < 0.01) return; g.globalAlpha = v * al; g.drawImage(m.c, -m.c.width / 2, 0); }; if (c.b) { put(c.a, 1 - rise); put(c.b, rise); } else put(c.a, 1); g.restore(); }); }
    }
    /* what goes up out of the tree */
    if (fly.length) { fly = fly.filter((f) => t - f.t0 < 3.2); for (const f of fly) { const q = t - f.t0 - f.wait; if (q < 0) continue; const a = clamp(1.4 - q * 0.6, 0, 1); for (let i = low ? 3 : 5; i >= 0; i--) { const z = Math.max(0, q - i * 0.06), k = 1 - i / 6; glow(g, f.x + f.vx * z + Math.sin(z * 4 + f.k) * f.r * 1.4 + Math.sin(i * 2 + q * 9 + f.k) * f.r * 0.35, f.y + f.vy * z - H * 0.07 * z * z, f.r * (1.5 + 1.1 * (1 - k) + q * 0.7), "1,2,3", a * k); } } }
    /* the boys, in a ring round the second tree */
    if (s.boys > 0.01) { [[-0.33, 0.004, 1, "stick"], [-0.2, 0.034, 1, "stick"], [0.31, 0.008, -1, "stick"], [0.19, 0.038, -1, "stick"], [0.42, 0.03, -1, "horn"], [-0.44, 0.03, 1, "stick"]].forEach(([dx, dy, d, what], i) => { const x = at(1) + dx * ux; if (x < -mh || x > W + mh) return; g.globalAlpha = clamp(s.boys, 0, 1); man(x, gy + dy * H, mh * (0.84 + dy * 2.2 + (i % 2) * 0.05), d, 0, what, t, i * 1.31 + 0.2, 0, 0, 1); }); g.globalAlpha = 1; }
    if (s.pyres > 0.01) [[-0.4, 0.004, 0.13], [0.43, 0, 0.12]].forEach(([dx, dy, z], i) => { g.globalAlpha = clamp(s.pyres, 0, 1); pyre(at(4.2) + dx * ux * 1.12, gy + dy * H, H * z * 0.62, clamp(fire * 1.5 - 0.3 - i * 0.12, 0, 1), t, 0.13 + i * 2.17); });
    /* the procession, coming on from the left, and then standing in a ring */
    if (tor > 0.01) { const ring = s.ring || 0; for (let i = 0; i < 9; i++) { const a = clamp(tor * 9 - i, 0, 1); if (a < 0.02) continue; const x0 = cx + (0.42 - i * 0.135) * ux * 1.25 + (1 - a) * -W * 0.4, y0 = gy + H * (0.03 + 0.012 * (i % 3)), side = i % 2 ? 1 : -1, x1 = at(4.2) + side * ux * (0.15 + 0.08 * (i >> 1)), y1 = gy + H * (0.03 - 0.008 * (i >> 1)), x = x0 + (x1 - x0) * ring, y = y0 + (y1 - y0) * ring, dir = ring > 0.5 ? -side : 1, what = i % 3 === 1 || (fire > 0.4 && i % 3 !== 0) ? "pan" : "torch"; g.globalAlpha = a; man(x, y, mh * (1 + (i % 4) * 0.05), dir, 1 - ring, what, t, i * 1.7, clamp(0.62 * a + fire * 0.38, 0, 1), (1 - ring) * 0.55, a); } g.globalAlpha = 1; }
    if (s.pyres > 0.01) [[-0.17, 0.05, 0.155], [0.23, 0.056, 0.165]].forEach(([dx, dy, z], i) => { g.globalAlpha = clamp(s.pyres, 0, 1); pyre(at(4.2) + dx * ux * 1.12, gy + dy * H, H * z * 0.62, clamp(fire * 1.5 - i * 0.14, 0, 1), t, 0.52 + i * 1.63); }); g.globalAlpha = 1;
    if (sparks.length) { g.globalCompositeOperation = "lighter"; sparks = sparks.filter((e) => (e[4] += dt) < e[5]); for (const e of sparks) { e[0] += (e[2] + Math.sin(t * 3 + e[6]) * H * 0.012) * dt; e[1] += e[3] * dt; e[3] *= 1 - 0.35 * dt; const a = 1 - e[4] / e[5]; glow(g, e[0], e[1], 5, "255,120,40", 0.5 * a); g.fillStyle = "rgba(255," + (120 + 90 * a | 0) + ",70," + a + ")"; g.fillRect(e[0] - 0.8, e[1] - 0.8, 1.6, 1.6); } g.globalCompositeOperation = "source-over"; }
    if (since > 14) gone = 0;
  }
  /* a noise: everything in the nearest tree goes up at once, all but one */
  function strike(walk) {
    hit = lt; const o = T.reduce((a, b) => Math.abs(b.w - walk) < Math.abs(a.w - walk) ? b : a), q = o.t, x = cx + (o.w - walk) * U; if (gone && lt - gone < 5) return; gone = lt || 0.01;
    q.P.forEach((p, i) => { if (i) fly.push({ x: x + p.x, y: gy + p.y, r: p.r, k: p.k, t0: lt, wait: Math.random() * 0.3, vx: (p.x / q.h) * W * 0.55 + (Math.random() - 0.5) * W * 0.2, vy: -H * (0.12 + Math.random() * 0.16) }); });
  }
  return { size, draw, strike };
};
