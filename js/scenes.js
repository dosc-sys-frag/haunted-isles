/* The Haunted Isles: scenery for the stories. Three night scenes drawn on a canvas. Each takes a state (numbers from 0 to 1) and draws one frame. */
window.Scenes = (function () {
  "use strict";
  const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const off = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return [c, c.getContext("2d")]; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
  const glow = (g, x, y, r, col, a) => { if (a <= 0.004 || r <= 0) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(" + col + "," + a + ")"); q.addColorStop(0.35, "rgba(" + col + "," + a * 0.35 + ")"); q.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const stars = (w, h, n, seed) => { const [c, g] = off(w, h), R = rng(seed); for (let i = 0; i < n; i++) { g.fillStyle = "rgba(226,232,240," + (0.12 + R() * 0.6) + ")"; const z = R() < 0.08 ? 2 : 1.1; g.fillRect(R() * w, Math.pow(R(), 1.3) * h, z, z); } return c; };

  /* ---------- pines ---------- */
  function forest(cv) {
    const g = cv.getContext("2d"); let W, H, L, sky, ST;
    function trees(seed, n, w0, w1, col, crown, foot) {
      const w = W * 1.6, [c, k] = off(w, H), R = rng(seed);
      for (let i = 0; i < n; i++) {
        const x = (i + 0.15 + R() * 0.7) / n * w, tw = (w0 + R() * (w1 - w0)) * H / 800, lean = (R() - 0.5) * tw * 2.2, top = -20;
        for (const dx of [0, -w, w]) {
          const X = x + dx; if (X < -w * 0.2 || X > w * 1.2) continue;
          k.fillStyle = col; k.beginPath(); k.moveTo(X - tw * 0.75, foot + 6); k.lineTo(X - tw * 0.36 + lean, top); k.lineTo(X + tw * 0.36 + lean, top); k.lineTo(X + tw * 0.75, foot + 6); k.fill();
          const Q = rng(seed * 31 + i * 97 + 1); k.strokeStyle = col; k.lineWidth = Math.max(1, tw * 0.09);
          for (let b = 0; b < 9; b++) { const y = foot * (0.12 + Q() * 0.62), d = Q() < 0.5 ? -1 : 1, l = tw * (0.7 + Q() * 2.4), bx = X + lean * (1 - y / foot); k.beginPath(); k.moveTo(bx, y); k.quadraticCurveTo(bx + d * l * 0.6, y - l * 0.05, bx + d * l, y + l * (Q() * 0.5 - 0.1)); k.stroke(); }
          for (let b = 0; b < 16; b++) { const y = Math.pow(Q(), 1.7) * foot * crown * 1.9, rr = tw * (1.1 + Q() * 2.1) * (1 - y / foot * 0.8); k.globalAlpha = 0.34; k.beginPath(); k.ellipse(X + lean + (Q() - 0.5) * tw * 7, y, rr, rr * 0.36, 0, 0, TAU); k.fill(); k.globalAlpha = 1; }
        }
      }
      return c;
    }
    function size(w, h) {
      W = w; H = h; ST = stars(W, H * 0.7, 150, 11);
      L = [trees(5, 26, 7, 13, "#16221f", 0.26, H * 0.75), trees(9, 13, 16, 27, "#0b1311", 0.22, H * 0.82), trees(23, 4, 34, 54, "#040706", 0.12, H * 1.02)];
      sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#050a10"); sky.addColorStop(0.55, "#101c22"); sky.addColorStop(0.76, "#1c2b2c"); sky.addColorStop(1, "#070b0a");
    }
    function draw(s, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = sky; g.fillRect(0, 0, W, H);
      const f = s.field || 0, walk = s.walk || 0, hz = H * 0.75; g.globalAlpha = 0.3 + 0.7 * f; g.drawImage(ST, 0, 0); g.globalAlpha = 1;
      g.fillStyle = "#070c0b"; g.fillRect(0, hz, W, H - hz);
      const put = (i, sp, a) => { if (a < 0.01) return; const c = L[i], x = -(((walk * sp) % 1.6) * W); g.globalAlpha = a; g.drawImage(c, x, 0); g.drawImage(c, x + c.width, 0); g.globalAlpha = 1; };
      /* lights stand between the far trees and the near ones, so the trunks cross them */
      g.globalCompositeOperation = "lighter";
      const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.1);
      if (s.ship) { const x = W * (0.5 + 0.03 * Math.sin(t * 0.5)), y = H * 0.56 + Math.sin(t * 0.8) * 5, a = s.ship; glow(g, x, y, H * 0.85, "196,216,226", 0.5 * a * fl); glow(g, x, y, H * 0.2, "240,248,255", 0.95 * a); }
      g.globalCompositeOperation = "source-over";
      if (f < 0.99) put(0, 0.35, 1 - f); if (f > 0.01) { g.globalAlpha = f; g.drawImage(L[0], 0, H * 0.3, L[0].width, H * 0.42, -W * 0.2, H * 0.675, L[0].width, H * 0.08); g.globalAlpha = 1; }
      g.globalCompositeOperation = "lighter";
      if (s.ship) { const x = W * (0.5 + 0.03 * Math.sin(t * 0.5)), y = H * 0.56 + Math.sin(t * 0.8) * 5, a = s.ship, p = 0.5 + 0.5 * Math.sin(t * 4); glow(g, x, y - H * 0.05, H * 0.07, "255,60,40", a * p); for (const d of [-1, 0, 1]) glow(g, x + d * H * 0.03, y + H * 0.035, H * 0.035, "90,140,255", 0.8 * a); }
      /* one flash in every five seconds */
      const five = (t % 5) / 5, beat = Math.exp(-Math.pow((five - 0.12) / 0.045, 2));
      if (s.red) { const x = W * 0.56, y = H * (0.655 + 0.045 * f), a = s.red * (0.16 + 0.84 * beat); glow(g, x, y, H * 0.3, "210,60,34", 0.62 * a); glow(g, x, y, H * 0.045, "255,168,120", a); }
      if (s.house) { const x = W * 0.56, y = H * 0.7, a = s.house * beat; glow(g, x, y, H * 0.75, "250,238,200", 0.4 * a); glow(g, x, y, H * 0.05, "255,250,232", a); g.save(); g.translate(x, y); g.fillStyle = "rgba(250,240,210," + 0.1 * a + ")"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-W * 1.2, -H * 0.09); g.lineTo(-W * 1.2, H * 0.05); g.fill(); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, -H * 0.09); g.lineTo(W, H * 0.05); g.fill(); g.restore(); }
      if (s.moons) for (const [i, mx] of [[0, 0.33], [1, 0.62]]) {
        const x = W * mx + Math.sin(t * 0.7 + i * 2) * 14, y = H * (0.27 + i * 0.05) + Math.cos(t * 0.9 + i) * 9, r = H * 0.019, a = s.moons, full = clamp((s.full || 0) * 2 - 1, -1, 1);
        glow(g, x, y, H * 0.12, "190,214,235", 0.35 * a); g.fillStyle = "rgba(235,242,250," + 0.92 * a + ")"; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, Math.PI / 2); g.ellipse(x, y, Math.abs(full) * r, r, 0, Math.PI / 2, -Math.PI / 2, full < 0); g.fill();
        [["255,70,60", -1], ["80,230,130", 0], ["90,140,255", 1]].forEach(([c, k]) => glow(g, x + k * r * 0.9, y + r * 1.5, r * 0.9, c, a * (0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k * 2 + i)))));
      }
      if (s.beam) { const x = W * (0.54 + 0.04 * Math.sin(t * 0.35)), y = H * 0.19, a = s.beam * (0.8 + 0.2 * Math.sin(t * 7)); const q = g.createLinearGradient(0, y, 0, H * 0.8); q.addColorStop(0, "rgba(225,238,250," + 0.5 * a + ")"); q.addColorStop(1, "rgba(190,215,235," + 0.1 * a + ")"); g.fillStyle = q; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.lineTo(x + W * 0.13, H * 0.79); g.lineTo(x - W * 0.13, H * 0.79); g.fill(); glow(g, x, y, H * 0.2, "215,232,250", 0.6 * a); glow(g, x, y, H * 0.03, "255,255,255", a); g.save(); g.translate(x, H * 0.79); g.scale(1, 0.16); glow(g, 0, 0, W * 0.3, "210,228,240", 0.5 * a); g.restore(); }
      g.globalCompositeOperation = "source-over";
      /* mist, then the nearer trees */
      const m = g.createLinearGradient(0, H * 0.5, 0, H * 0.84); m.addColorStop(0, "rgba(120,146,142,0)"); m.addColorStop(0.7, "rgba(120,146,142," + (0.13 - 0.06 * f) + ")"); m.addColorStop(1, "rgba(120,146,142,0)"); g.fillStyle = m; g.fillRect(0, H * 0.5, W, H * 0.34);
      put(1, 0.8, 1 - f);
      if (s.torch) { g.globalCompositeOperation = "lighter"; const x = W * (0.5 + 0.17 * Math.sin(t * 0.43) + 0.05 * Math.sin(t * 1.3)), y = H * 0.83; g.save(); g.translate(x, y); g.scale(1, 0.32); glow(g, 0, 0, H * 0.34, "232,206,140", 0.42 * s.torch); g.restore(); glow(g, x, y - H * 0.05, H * 0.24, "232,206,140", 0.1 * s.torch); g.globalCompositeOperation = "source-over"; }
      put(2, 1.7, 1 - f);
    }
    return { size, draw };
  }

  /* ---------- the boat and what is under it ---------- */
  function sea(cv) {
    const g = cv.getContext("2d"); let W, H, ST, P;
    function size(w, h) { W = w; H = h; ST = stars(W, H * 0.8, 230, 7); const R = rng(77); P = Array.from({ length: 70 }, () => [R(), R(), 0.4 + R() * 1.3, R() * TAU]); }
    const isle = (x, y, s, lit, t) => {
      g.fillStyle = "#05090b"; g.beginPath(); g.moveTo(x - s * 1.5, y); g.bezierCurveTo(x - s * 1.2, y - s * 0.12, x - s, y - s * 0.34, x - s * 0.62, y - s * 0.42); g.bezierCurveTo(x - s * 0.3, y - s * 0.5, x - s * 0.18, y - s * 0.7, x + s * 0.08, y - s * 0.66); g.bezierCurveTo(x + s * 0.4, y - s * 0.6, x + s * 0.55, y - s * 0.26, x + s * 0.95, y - s * 0.2); g.bezierCurveTo(x + s * 1.2, y - s * 0.16, x + s * 1.3, y - s * 0.05, x + s * 1.5, y); g.lineTo(x + s * 1.5, y + 40); g.lineTo(x - s * 1.5, y + 40); g.fill();
      if (lit > 0.01) { const hx = x + s * 0.28, hy = y - s * 0.555, u = s * 0.035; g.fillStyle = "#030506"; g.fillRect(hx - u * 2, hy - u * 1.6, u * 4, u * 3); g.beginPath(); g.moveTo(hx - u * 2.4, hy - u * 1.5); g.lineTo(hx, hy - u * 3.4); g.lineTo(hx + u * 2.4, hy - u * 1.5); g.fill(); g.globalCompositeOperation = "lighter"; glow(g, hx, hy, s * 0.28, "240,176,90", 0.45 * lit * (0.9 + 0.1 * Math.sin(t * 5))); g.fillStyle = "rgba(255,210,130," + lit + ")"; g.fillRect(hx - u * 0.5, hy - u * 0.6, u, u * 1.1); g.globalCompositeOperation = "source-over"; }
    };
    const whale = (x, y, s, a, t) => {
      g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.1 + Math.sin(t * 0.25) * 0.03); const tail = Math.sin(t * 0.7) * 0.12;
      const q = g.createLinearGradient(0, -0.3, 0, 0.3); q.addColorStop(0, "rgba(98,146,156," + 0.36 * a + ")"); q.addColorStop(0.55, "rgba(28,58,66," + 0.75 * a + ")"); q.addColorStop(1, "rgba(8,20,26," + 0.9 * a + ")"); g.fillStyle = q;
      g.beginPath(); g.moveTo(-1, 0.03); g.bezierCurveTo(-0.92, -0.1, -0.6, -0.2, -0.2, -0.18); g.bezierCurveTo(0.05, -0.17, 0.12, -0.2, 0.2, -0.15); g.bezierCurveTo(0.45, -0.08, 0.7, -0.03 + tail * 0.5, 0.92, tail); g.bezierCurveTo(1.0, -0.12 + tail, 1.14, -0.17 + tail, 1.26, -0.16 + tail); g.bezierCurveTo(1.18, -0.06 + tail, 1.12, 0.0 + tail, 1.08, 0.03 + tail); g.bezierCurveTo(1.14, 0.08 + tail, 1.2, 0.15 + tail, 1.22, 0.2 + tail); g.bezierCurveTo(1.08, 0.18 + tail, 0.98, 0.12 + tail, 0.92, 0.05 + tail); g.bezierCurveTo(0.6, 0.12, 0.3, 0.2, -0.1, 0.21); g.bezierCurveTo(-0.6, 0.23, -0.95, 0.16, -1, 0.03); g.fill();
      g.strokeStyle = "rgba(120,160,168," + 0.13 * a + ")"; g.lineWidth = 0.007; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-0.95 + i * 0.012, 0.055 + i * 0.022); g.quadraticCurveTo(-0.6, 0.12 + i * 0.02, -0.2 + i * 0.03, 0.12 + i * 0.014); g.stroke(); }
      g.fillStyle = "rgba(20,44,52," + 0.92 * a + ")"; g.save(); g.translate(-0.42, 0.1); g.rotate(0.35 + Math.sin(t * 0.5) * 0.14); g.beginPath(); g.moveTo(0, -0.04); g.bezierCurveTo(0.12, 0.1, 0.3, 0.3, 0.42, 0.5); g.bezierCurveTo(0.3, 0.46, 0.04, 0.26, -0.08, 0.05); g.fill(); g.restore(); g.restore();
    };
    function draw(s, t) {
      const d = s.depth || 0, y0 = H * (0.37 - d * 0.95), boat = s.boat == null ? 1 : s.boat, wave = (x) => y0 + Math.sin(x / W * 9 + t * 0.7) * H * 0.006 + Math.sin(x / W * 21 - t * 1.1) * H * 0.003;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
      const sk = g.createLinearGradient(0, y0 - H * 0.75, 0, y0); sk.addColorStop(0, "#04070d"); sk.addColorStop(0.7, "#0d1a26"); sk.addColorStop(1, "#1c3340"); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      if (y0 > -H * 0.2) {
        g.globalAlpha = 0.9; g.drawImage(ST, 0, y0 - H * 0.8); g.globalAlpha = 1;
        const mx = W * 0.76, my = y0 - H * 0.24; g.globalCompositeOperation = "lighter"; glow(g, mx, my, H * 0.36, "170,196,206", 0.26); g.globalCompositeOperation = "source-over"; g.fillStyle = "#d9dccf"; g.beginPath(); g.arc(mx, my, H * 0.021, 0, TAU); g.fill();
        const big = s.isle || 0; isle(W * (0.14 + 0.34 * big), y0 + 4, W * (0.17 + 0.36 * big) * (W > H ? 0.6 : 1), big, t);
        if (s.lights) { g.globalCompositeOperation = "lighter"; for (let i = 0; i < 11; i++) { const u = ((t * 0.016 + i * 0.052) % 1.15) - 0.08, x = W * u, y = y0 - H * (0.2 + 0.1 * Math.sin(u * 3.1)) + Math.sin(t * 1.2 + i) * 3; glow(g, x, y, H * 0.05, "174,226,214", 0.55 * s.lights); glow(g, x, y, H * 0.009, "236,255,248", s.lights); } g.globalCompositeOperation = "source-over"; }
      }
      /* the water, cut through */
      const w = g.createLinearGradient(0, y0, 0, y0 + H * 1.5); w.addColorStop(0, "#173a45"); w.addColorStop(0.22, "#0b2530"); w.addColorStop(0.6, "#051219"); w.addColorStop(1, "#02070a"); g.fillStyle = w; g.beginPath(); g.moveTo(0, H); g.lineTo(0, wave(0)); for (let x = 0; x <= W; x += W / 40) g.lineTo(x, wave(x)); g.lineTo(W, H); g.fill();
      g.strokeStyle = "rgba(180,214,216,.32)"; g.lineWidth = 1.4; g.beginPath(); for (let x = 0; x <= W; x += W / 40) x ? g.lineTo(x, wave(x)) : g.moveTo(x, wave(x)); g.stroke();
      g.globalCompositeOperation = "lighter"; const sh = clamp(1.15 - d * 0.9, 0, 1);
      for (let i = 0; i < 5; i++) { const x = W * (0.62 + i * 0.09) + Math.sin(t * 0.3 + i) * 14, q = g.createLinearGradient(0, y0, 0, y0 + H * 1.15); q.addColorStop(0, "rgba(150,200,206," + 0.085 * sh + ")"); q.addColorStop(1, "rgba(150,200,206,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + W * 0.05, y0); g.lineTo(x - W * 0.26 + i * 14, y0 + H * 1.15); g.lineTo(x - W * 0.42 + i * 14, y0 + H * 1.15); g.fill(); }
      g.globalCompositeOperation = "source-over";
      if (s.whale) { const k = (t * 0.018) % 1; whale(W * (0.5 + 0.2 * Math.cos(k * TAU)), H * (0.8 - 0.1 * d) + Math.sin(t * 0.2) * H * 0.02, Math.min(W * 0.46, H * 0.4), s.whale, t); }
      for (const p of P) { const x = ((p[0] + Math.sin(t * 0.1 + p[3]) * 0.02) % 1) * W, y = ((p[1] - t * 0.004 * p[2] - d * 0.5 * p[2]) % 1 + 1) % 1 * H; if (y > y0 + 12) { g.fillStyle = "rgba(170,206,206," + 0.2 * p[2] * clamp(0.3 + d, 0, 1) + ")"; g.fillRect(x, y, p[2] * 1.4, p[2] * 1.4); } }
      if (boat > 0.01 && y0 > -H * 0.15) {
        const bx = W * 0.5, by = wave(bx) + 2, u = Math.min(W * 0.17, H * 0.1), r = Math.sin(t * 0.75) * 0.035; g.save(); g.globalAlpha = boat; g.translate(bx, by); g.rotate(r); const row = Math.sin(t * 1.5 * (1 - (s.still || 0))) * (1 - (s.still || 0));
        g.strokeStyle = "#0a1215"; g.lineWidth = u * 0.03; for (const ox of [-0.45, 0.05, 0.5]) { g.beginPath(); g.moveTo(u * ox, -u * 0.16); g.lineTo(u * (ox - 0.34 - row * 0.2), u * (0.2 - 0.1 * Math.abs(row))); g.stroke(); }
        g.fillStyle = "#05090a"; for (const ox of [-0.42, 0.08, 0.53]) { const ln = row * 0.05; g.beginPath(); g.ellipse(u * (ox + ln), -u * 0.3, u * 0.085, u * 0.2, ln * 2, 0, TAU); g.fill(); g.beginPath(); g.arc(u * (ox + ln * 1.8), -u * 0.56, u * 0.075, 0, TAU); g.fill(); }
        g.beginPath(); g.moveTo(-u * 1.3, -u * 0.34); g.quadraticCurveTo(-u * 0.9, -u * 0.13, -u * 0.5, -u * 0.12); g.lineTo(u * 0.7, -u * 0.12); g.quadraticCurveTo(u * 0.98, -u * 0.13, u * 1.12, -u * 0.22); g.quadraticCurveTo(u * 0.95, u * 0.17, u * 0.4, u * 0.2); g.lineTo(-u * 0.5, u * 0.2); g.quadraticCurveTo(-u * 1.05, u * 0.12, -u * 1.3, -u * 0.34); g.fill();
        g.globalCompositeOperation = "lighter"; if (s.ring) for (let i = 0; i < 4; i++) { const k = (t * 0.22 + i / 4) % 1; g.strokeStyle = "rgba(169,216,210," + 0.42 * s.ring * (1 - k) + ")"; g.lineWidth = 1.5; g.beginPath(); g.arc(0, u * 3.6 * (1 - k * 0.94) + u * 0.4, u * (0.4 + (1 - k) * 1.5), Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
        g.restore(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      }
    }
    return { size, draw };
  }

  /* ---------- a fire on the moor ---------- */
  /* photo: a picture of the moor to light instead of the drawn one. { src, x, y } is where the ring of stones is in it, u is half the width of the ring, all as parts of the picture. */
  function fire(cv, photo) {
    let im = null, lit = null, B = null; if (photo) { im = new Image(); im.onload = () => { im.ok = true; if (W) fit(); }; im.src = photo.src; }
    function fit() {
      const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k, x = Math.min(0, Math.max(W - w, W * 0.5 - photo.x * w)), y = Math.min(0, Math.max(H - h, H * 0.83 - photo.y * h)); B = { x, y, w, h, fx: x + photo.x * w, fy: y + photo.y * h, u: photo.u * w };
      /* the grass and stones round the fire, brighter, to be faded up and down as the flames move */
      const R = B.u * 5.4; let c; [lit, c] = off(R * 2, R * 1.5); c.filter = "none"; c.drawImage(im, x - B.fx + R, y - B.fy + R * 0.85, w, h); c.globalCompositeOperation = "color-dodge"; c.fillStyle = "rgb(120,62,24)"; c.fillRect(0, 0, R * 2, R * 1.5);
      c.globalCompositeOperation = "destination-in"; c.save(); c.translate(R, R * 0.85); c.scale(1, 0.6); const q = c.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, "rgba(0,0,0,1)"); q.addColorStop(0.45, "rgba(0,0,0,.6)"); q.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = q; c.fillRect(-R, -R * 2, R * 2, R * 4); c.restore(); lit.r = R;
    }
    const g = cv.getContext("2d"); let W, H, ST, hill, P = [], E = [], sp, last = 0, wall;
    const [spr, k] = off(64, 64); { const q = k.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,190,90,.9)"); q.addColorStop(0.3, "rgba(250,120,36,.5)"); q.addColorStop(0.7, "rgba(190,44,10,.14)"); q.addColorStop(1, "rgba(120,16,0,0)"); k.fillStyle = q; k.fillRect(0, 0, 64, 64); }
    function size(w, h) {
      W = w; H = h; ST = stars(W, H * 0.62, 260, 3); P = []; E = []; if (im && im.ok) fit(); const R = rng(41);
      let c; [hill, c] = off(W, H); c.fillStyle = "#0b1117"; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += W / 60) c.lineTo(x, H * (0.672 + 0.018 * Math.sin(x / W * 5 + 0.6) + 0.006 * Math.sin(x / W * 17))); c.lineTo(W, H); c.fill();
      c.fillStyle = "#070a0d"; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += W / 60) c.lineTo(x, H * (0.705 + 0.012 * Math.sin(x / W * 6 + 2))); c.lineTo(W, H); c.fill();
      wall = (x) => H * (0.7 + 0.012 * Math.sin(x / W * 6 + 2));
      for (let r = 0; r < 4; r++) for (let x = -10; x < W; ) { const sw = H * (0.014 + R() * 0.018), sh = H * 0.0105; c.fillStyle = "rgb(" + (13 + R() * 8 | 0) + "," + (16 + R() * 8 | 0) + "," + (19 + R() * 8 | 0) + ")"; c.beginPath(); c.roundRect(x, wall(x) - r * sh + R() * 2, sw, sh * 0.9, 2); c.fill(); x += sw + 1; }
    }
    const wolf = (x, y, s, a, t) => {
      g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); g.fillStyle = "#020304"; const hd = Math.sin(t * 0.35) * 0.03;
      g.beginPath(); g.moveTo(0.62, -0.62); g.bezierCurveTo(0.45, -0.68, 0.2, -0.64, -0.02, -0.66); g.bezierCurveTo(-0.16, -0.72, -0.26, -0.8, -0.36, -0.86 + hd); g.lineTo(-0.4, -1.0 + hd); g.lineTo(-0.47, -0.89 + hd); g.lineTo(-0.52, -0.99 + hd); g.lineTo(-0.56, -0.85 + hd); g.bezierCurveTo(-0.62, -0.8 + hd, -0.74, -0.75 + hd, -0.8, -0.71 + hd); g.lineTo(-0.79, -0.66 + hd); g.bezierCurveTo(-0.68, -0.64 + hd, -0.58, -0.63 + hd, -0.5, -0.6 + hd); g.bezierCurveTo(-0.44, -0.5, -0.4, -0.42, -0.35, -0.36); g.lineTo(-0.36, 0); g.lineTo(-0.27, 0); g.lineTo(-0.24, -0.3); g.lineTo(-0.2, 0); g.lineTo(-0.12, 0); g.lineTo(-0.12, -0.32); g.bezierCurveTo(0.05, -0.3, 0.2, -0.34, 0.34, -0.38); g.bezierCurveTo(0.36, -0.28, 0.44, -0.24, 0.42, -0.16); g.lineTo(0.38, 0); g.lineTo(0.46, 0); g.lineTo(0.52, -0.2); g.lineTo(0.56, -0.02); g.lineTo(0.64, -0.02); g.lineTo(0.61, -0.28); g.bezierCurveTo(0.66, -0.36, 0.68, -0.44, 0.67, -0.5); g.bezierCurveTo(0.78, -0.42, 0.84, -0.28, 0.85, -0.14); g.bezierCurveTo(0.93, -0.3, 0.86, -0.54, 0.62, -0.62); g.fill(); g.restore();
    };
    function draw(s, t) {
      const dt = Math.min(0.06, Math.max(0, t - last)); last = t; const pic = im && B, fx = pic ? B.fx : W * 0.5, fy = pic ? B.fy : H * 0.835, u = pic ? B.u : Math.min(W, H) * 0.115, lv = s.fire == null ? 0.8 : s.fire, fk = 0.82 + 0.1 * Math.sin(t * 11) + 0.08 * Math.sin(t * 17.3 + 1);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      if (im) {
        g.fillStyle = "#04070c"; g.fillRect(0, 0, W, H); if (!B) return; g.drawImage(im, B.x, B.y, B.w, B.h); g.globalCompositeOperation = "lighter";
        g.globalAlpha = 0.34 + 0.12 * Math.sin(t * 0.9); g.drawImage(ST, 0, 0); g.globalAlpha = 1;
        /* mist moving along the dips behind the wall */
        for (let i = 0; i < 4; i++) { g.save(); g.translate(((t * (0.006 + i * 0.002) + i * 0.31) % 1.6 - 0.3) * W, B.y + B.h * (0.59 + i * 0.018)); g.scale(1, 0.13); glow(g, 0, 0, B.w * 0.36, "96,122,134", 0.085 + 0.03 * Math.sin(t * 0.3 + i)); g.restore(); }
        g.globalAlpha = Math.min(1, 0.62 * lv * (0.2 + fk)); g.drawImage(lit, fx - lit.r, fy - lit.r * 0.85); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      } else {
      const sk = g.createLinearGradient(0, 0, 0, H * 0.62); sk.addColorStop(0, "#03050a"); sk.addColorStop(1, "#16243a"); g.fillStyle = sk; g.fillRect(0, 0, W, H); g.drawImage(ST, 0, 0);
      g.globalCompositeOperation = "lighter"; g.save(); g.translate(W * 0.74, H * 0.66); g.scale(1, 0.4); glow(g, 0, 0, W * 0.8, "96,128,150", 0.4); g.restore(); g.globalCompositeOperation = "source-over";
      g.drawImage(hill, 0, 0);
      }
      if (pic) {
        /* the picture's own light is fixed, so when the fire is low the night closes in */
        if (lv < 0.8) { g.fillStyle = "rgba(2,4,9," + (0.8 - lv) * 0.75 + ")"; g.fillRect(0, 0, W, H); }
        if (s.wolf) { const a = clamp(s.wolf * 1.4, 0, 1), wide = W > 900, x = B.x + B.w * (wide ? 0.87 : 0.655), y = B.y + B.h * (wide ? 0.621 : 0.642), sz = Math.min(B.h * 0.092, H * 0.15); g.globalCompositeOperation = "lighter"; g.save(); g.translate(x, y - sz * 0.5); g.scale(1, 0.62); glow(g, 0, 0, sz * 2.1, "112,140,156", 0.42 * a); g.restore(); g.globalCompositeOperation = "source-over"; wolf(x, y, sz, a, t); }
      } else if (s.wolf) wolf(W * 0.76, wall(W * 0.76) - H * 0.03, Math.min(H * 0.13, W * 0.24), clamp(s.wolf * 1.4, 0, 1), t);
      if (s.thing) {
        /* something tall on the far side of the fire. It has no shape; the stars go out where it is, and it looks back */
        const a = clamp(s.thing, 0, 1), hx = W * (0.5 + 0.012 * Math.sin(t * 0.4)), ey = H * 0.525, dark = (x, y, rx, ry, k) => { g.save(); g.translate(x, y); g.scale(rx / 100, ry / 100); const q = g.createRadialGradient(0, 0, 0, 0, 0, 100); q.addColorStop(0, "rgba(1,1,2," + k + ")"); q.addColorStop(0.55, "rgba(1,1,2," + k * 0.86 + ")"); q.addColorStop(1, "rgba(1,1,2,0)"); g.fillStyle = q; g.fillRect(-100, -100, 200, 200); g.restore(); };
        if (pic) { g.globalCompositeOperation = "lighter"; glow(g, hx, H * 0.62, H * 0.27, "70,92,108", 0.3 * a); g.globalCompositeOperation = "source-over"; }
        dark(hx, H * 0.7, H * 0.17, H * 0.21, 0.97 * a); dark(hx, H * 0.6, H * 0.13, H * 0.12, 0.95 * a); dark(hx, ey, H * 0.066, H * 0.085, 0.98 * a);
        const bl = (t * 0.17) % 1 < 0.03 ? 0 : 1; g.globalCompositeOperation = "lighter"; for (const d of [-1, 1]) { glow(g, hx + d * H * 0.0155, ey, H * 0.018, "228,150,56", 0.95 * a * a * bl); g.fillStyle = "rgba(255,214,130," + 0.9 * a * a * bl + ")"; g.beginPath(); g.ellipse(hx + d * H * 0.0155, ey, H * 0.0032, H * 0.0021, d * 0.35, 0, TAU); g.fill(); } g.globalCompositeOperation = "source-over";
      }
      g.globalCompositeOperation = "lighter"; g.save(); g.translate(fx, fy + u * 0.3); g.scale(1, 0.42); glow(g, 0, 0, u * 7.5, "214,104,34", (pic ? 0.16 : 0.36) * lv * fk); g.restore(); glow(g, fx, fy - u, u * 5.5, "200,84,24", 0.2 * lv * fk);
      if (s.eyes) { const n = [[0.13, 0.765, 0.9], [0.87, 0.75, 1], [0.25, 0.738, 0.6], [0.75, 0.772, 0.7]]; n.forEach(([ex, ey, z], i) => { const a = clamp(s.eyes * 4 - i, 0, 1) * ((t * 0.21 + i * 0.37) % 1 < 0.035 ? 0 : 1); for (const d of [-1, 1]) { glow(g, W * ex + d * u * 0.09 * z, H * ey, u * 0.11 * z, "226,190,92", 0.95 * a); g.fillStyle = "rgba(250,226,140," + a + ")"; g.fillRect(W * ex + d * u * 0.09 * z - 1.2, H * ey - 1.2, 2.4, 2.4); } }); }
      g.globalCompositeOperation = "source-over";
      /* stones and logs */
      for (let i = 0; i < 11 && !pic; i++) { const a = Math.PI * 2 * i / 11 + 0.2, x = fx + Math.cos(a) * u * 1.3, y = fy + Math.sin(a) * u * 0.36 + u * 0.12; if (Math.sin(a) < 0) { g.fillStyle = "#1a1512"; g.beginPath(); g.ellipse(x, y, u * 0.2, u * 0.13, 0, 0, TAU); g.fill(); } }
      if (!pic) [[-0.32, "#2a1a10"], [0.3, "#23160d"], [0.03, "#1c110a"]].forEach(([a, c]) => { g.save(); g.translate(fx, fy + u * 0.04); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-u * 0.95, -u * 0.1, u * 1.9, u * 0.2, u * 0.1); g.fill(); g.fillStyle = "rgba(255,120,40," + 0.4 * lv * fk + ")"; g.beginPath(); g.roundRect(-u * 0.45, -u * 0.1, u * 0.9, u * 0.055, u * 0.02); g.fill(); g.restore(); });
      /* flames */
      const want = 18 + 70 * lv; P = P.filter((p) => p[3] < 90); let many = P.length; while (P.length < want) P.push([0, 0, 0, 9, 1, 0]);
      g.globalCompositeOperation = "lighter";
      for (const p of P) { p[3] += dt; if (p[3] > p[4]) { if (many > want + 6) { many--; p[3] = 99; continue; } const q = (Math.random() + Math.random() + Math.random()) / 1.5 - 1; p[0] = q * u * (0.6 + 0.6 * lv); p[1] = 0; p[2] = u * (0.36 + Math.random() * 0.4) * (1 - Math.abs(q) * 0.5) * (0.55 + 0.6 * lv); p[3] = Math.random() * 0.1; p[4] = (0.45 + Math.random() * 0.75) * (0.55 + 0.6 * lv) * (1.15 - Math.abs(q)); p[5] = Math.random() * TAU; }
        const z = p[3] / p[4]; if (z > 1) continue; const y = fy - u * 0.05 - z * u * (1.5 + 2.1 * lv) * (0.6 + p[4] * 0.5), x = fx + p[0] * (1 - z * 0.6) + Math.sin(t * 5 + p[5] + z * 5) * u * 0.09 * z, r = p[2] * (1 - z * 0.72); g.globalAlpha = (1 - z) * 0.62 * Math.min(1, z * 9); g.drawImage(spr, x - r, y - r * 1.5, r * 2, r * 3); }
      g.globalAlpha = 1;
      glow(g, fx, fy - u * 0.05, u * 1.05, "255,170,70", 0.5 * lv * fk);
      const pop = s.pop || 0; if (Math.random() < dt * (1.6 * lv + pop * 60)) E.push([fx + (Math.random() - 0.5) * u, fy - u * 0.3, (Math.random() - 0.5) * u * 0.7, -u * (1.2 + Math.random() * 2.4), 0, 1.4 + Math.random() * 2]);
      E = E.filter((e) => (e[4] += dt) < e[5]); for (const e of E) { e[0] += (e[2] + Math.sin(t * 3 + e[5] * 9) * u * 0.4) * dt; e[1] += e[3] * dt; const a = 1 - e[4] / e[5]; g.fillStyle = "rgba(255," + (120 + 90 * a | 0) + ",60," + a + ")"; g.fillRect(e[0], e[1], 2, 2); }
      g.globalCompositeOperation = "source-over";
      for (let i = 0; i < 11 && !pic; i++) { const a = Math.PI * 2 * i / 11 + 0.2; if (Math.sin(a) >= 0) { const x = fx + Math.cos(a) * u * 1.3, y = fy + Math.sin(a) * u * 0.36 + u * 0.12; g.fillStyle = "#161210"; g.beginPath(); g.ellipse(x, y, u * 0.21, u * 0.14, 0, 0, TAU); g.fill(); g.fillStyle = "rgba(230,120,50," + 0.2 * lv * fk + ")"; g.beginPath(); g.ellipse(x - Math.cos(a) * u * 0.04, y - u * 0.06, u * 0.15, u * 0.05, 0, 0, TAU); g.fill(); } }
      if (s.heads) for (const [d, sc] of [[-1, 1], [1, 0.88]]) { const x = fx + d * u * 0.62, y = fy + u * (pic ? 0.5 : 0.92), r = u * (pic ? 0.38 : 0.34) * sc; g.save(); g.globalAlpha = s.heads; g.translate(x, y); g.rotate(-d * 0.1 + (s.turn || 0) * d * 0.5); const q = g.createRadialGradient(-d * r * 0.1, -r * 0.7, r * 0.1, 0, 0, r * 1.25); q.addColorStop(0, "#a06a40"); q.addColorStop(0.45, "#4c3626"); q.addColorStop(1, "#120d0a"); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, r * 0.82, r, 0, 0, TAU); g.fill();
        const sx = (s.turn || 0) * d * r * 0.3; g.fillStyle = "#0a0605"; g.beginPath(); g.ellipse(-r * 0.3 + sx, -r * 0.16, r * 0.15, r * 0.1, 0.15, 0, TAU); g.ellipse(r * 0.3 + sx, -r * 0.16, r * 0.15, r * 0.1, -0.15, 0, TAU); g.fill(); g.strokeStyle = "#0a0605"; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(sx - r * 0.03, -r * 0.12); g.lineTo(sx - r * 0.09, r * 0.2); g.lineTo(sx + r * 0.08, r * 0.21); g.moveTo(sx - r * 0.26, r * 0.48); g.lineTo(sx + r * 0.26, r * 0.46); g.stroke(); g.strokeStyle = "rgba(10,6,5,.5)"; g.lineWidth = r * 0.035; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * r * 0.18, -r * 0.62 + Math.abs(i) * r * 0.06); g.lineTo(i * r * 0.13, -r * 0.93 + Math.abs(i) * r * 0.06); g.stroke(); } g.restore(); }
    }
    return { size, draw };
  }
  /* the moor at night, with a ring of stones waiting for a fire (picture made for James with ChatGPT, 22 Dec 2026) */
  const MOOR = { src: "img/hub_moor.jpg", x: 0.491, y: 0.852, u: 0.088 };
  return { forest, sea, fire, moor: (cv) => fire(cv, MOOR) };
})();
