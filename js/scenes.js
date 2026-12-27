/* The Haunted Isles: scenery for the stories. Night scenes drawn on a canvas. Each takes a state (numbers from 0 to 1) and draws one frame. */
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
  function fire(cv, photo, up) {
    /* up: how far to lift the whole scene, as a part of the height, so that the fire clears the bar at the foot of a phone */
    up = up || 0; let im = null, lit = null, B = null; if (photo) { im = new Image(); im.onload = () => { im.ok = true; if (W) fit(); }; im.src = photo.src; }
    function fit() {
      const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k, x = Math.min(0, Math.max(W - w, W * 0.5 - photo.x * w)), y = Math.min(0, Math.max(H - h, H * 0.83 - photo.y * h)) - H * up; B = { x, y, w, h, fx: x + photo.x * w, fy: y + photo.y * h, u: photo.u * w };
      /* a clear night: small stars in their hundreds, thicker along one band, down to where the hills begin (0.53 of the way down the picture). The brightest are drawn one at a time so that they can twinkle */
      { const sh = Math.max(1, y + h * 0.53), R = rng(77), n = Math.round(Math.min(1500, W * sh / 420)); B.sky = sh; let c; [ST, c] = off(W, sh); TW = [];
        for (let i = 0; i < n; i++) { let a = R() * W, b = Math.pow(R(), 1.15) * sh; if (R() < 0.42) { const q = R(); a = q * W; b = sh * (0.72 - q * 0.62) + (R() + R() + R() - 1.5) * sh * 0.2; if (b < 0) b = -b; } const f = clamp((sh - b) / (sh * 0.3), 0, 1), m = R(), z = Math.max(1, W / 620) * (m > 0.975 ? 1.9 : m > 0.86 ? 1.35 : 0.9), o = (m > 0.975 ? 0.95 : 0.16 + R() * 0.5) * f, tint = R() < 0.14 ? "255,226,196" : R() < 0.3 ? "196,214,255" : "228,234,244"; if (m > 0.975) TW.push([a, b, z, o, tint, R() * 50]); else { c.fillStyle = "rgba(" + tint + "," + o + ")"; c.beginPath(); c.arc(a, b, z * 0.62, 0, TAU); c.fill(); } } }
      /* the grass and stones round the fire, brighter, to be faded up and down as the flames move */
      const R = B.u * 5.4; let c; [lit, c] = off(R * 2, R * 1.5); c.filter = "none"; c.drawImage(im, x - B.fx + R, y - B.fy + R * 0.85, w, h); c.globalCompositeOperation = "color-dodge"; c.fillStyle = "rgb(120,62,24)"; c.fillRect(0, 0, R * 2, R * 1.5);
      c.globalCompositeOperation = "destination-in"; c.save(); c.translate(R, R * 0.85); c.scale(1, 0.6); const q = c.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, "rgba(0,0,0,1)"); q.addColorStop(0.45, "rgba(0,0,0,.6)"); q.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = q; c.fillRect(-R, -R * 2, R * 2, R * 4); c.restore(); lit.r = R;
    }
    const g = cv.getContext("2d"); let W, H, ST, TW = [], hill, P = [], E = [], buf = null, last = 0, wall;
    /* smooth noise: random values joined by smooth curves, so nothing repeats */
    const NH = new Float32Array(4096).map(() => Math.random()), NZ = (x, k) => { x += k * 97.3 + 4096; const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), a = NH[i & 4095], b = NH[(i + 1) & 4095]; return a + (b - a) * u; };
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
      const dt = Math.min(0.06, Math.max(0, t - last)); last = t; const pic = im && B, fx = pic ? B.fx : W * 0.5, fy = pic ? B.fy : H * 0.835, u = pic ? B.u : Math.min(W, H) * 0.115, lv = s.fire == null ? 0.8 : s.fire, fk = 0.7 + 0.22 * NZ(t * 3.1, 1) + 0.12 * NZ(t * 9.3, 2) + 0.06 * NZ(t * 21, 3);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      if (im) {
        if (!B) { g.fillStyle = "#04070c"; g.fillRect(0, 0, W, H); return; }
        /* the picture, the grass under it and the stars that keep still: put together once, not every frame, which was slow enough on a phone to hold up a tap */
        if (!B.still) { const [o, c] = off(W, H); c.fillStyle = "#04070c"; c.fillRect(0, 0, W, H); c.drawImage(im, B.x, B.y, B.w, B.h); if (up) { /* the grass carries on below the picture */ c.save(); c.translate(0, 2 * (B.y + B.h) - 1); c.scale(1, -1); c.drawImage(im, B.x, B.y, B.w, B.h); c.restore(); } if (B.sky > 1) { c.globalCompositeOperation = "lighter"; c.drawImage(ST, 0, 0); } B.still = o; }
        g.drawImage(B.still, 0, 0); g.globalCompositeOperation = "lighter";
        if (B.sky > 1) { TW.forEach(([a, b, z, o, c, k]) => { const q = o * (0.45 + 0.55 * NZ(t * 1.5 + k, 8)); glow(g, a, b, z * 3.4, c, 0.4 * q); g.fillStyle = "rgba(" + c + "," + q + ")"; g.beginPath(); g.arc(a, b, z * 0.72, 0, TAU); g.fill(); }); }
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
      if (s.eyes) { const n = [[0.1, 0.808, 1.05], [0.88, 0.727, 0.72], [0.27, 0.708, 0.55], [0.78, 0.862, 0.9]]; n.forEach(([ex, ey, z], i) => { const a = clamp(s.eyes * 4 - i, 0, 1) * ((t * 0.21 + i * 0.37) % 1 < 0.035 ? 0 : 1); for (const d of [-1, 1]) { glow(g, W * ex + d * u * 0.09 * z, H * (ey - up), u * 0.11 * z, "226,190,92", 0.95 * a); g.fillStyle = "rgba(250,226,140," + a + ")"; g.fillRect(W * ex + d * u * 0.09 * z - 1.2, H * (ey - up) - 1.2, 2.4, 2.4); } }); }
      g.globalCompositeOperation = "source-over";
      /* stones and logs */
      for (let i = 0; i < 11 && !pic; i++) { const a = Math.PI * 2 * i / 11 + 0.2, x = fx + Math.cos(a) * u * 1.3, y = fy + Math.sin(a) * u * 0.36 + u * 0.12; if (Math.sin(a) < 0) { g.fillStyle = "#1a1512"; g.beginPath(); g.ellipse(x, y, u * 0.2, u * 0.13, 0, 0, TAU); g.fill(); } }
      if (!pic) [[-0.32, "#2a1a10"], [0.3, "#23160d"], [0.03, "#1c110a"]].forEach(([a, c]) => { g.save(); g.translate(fx, fy + u * 0.04); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-u * 0.95, -u * 0.1, u * 1.9, u * 0.2, u * 0.1); g.fill(); g.fillStyle = "rgba(255,120,40," + 0.4 * lv * fk + ")"; g.beginPath(); g.roundRect(-u * 0.45, -u * 0.1, u * 0.9, u * 0.055, u * 0.02); g.fill(); g.restore(); });
      /* flames, drawn the way the Far Shore fire is in Strange Advantages (60-fire1.js): separate tongues, each born somewhere new with its own height, width,
         lean and life, swaying on smooth noise that never repeats, lifting off and fading. They are drawn small and enlarged, which softens their edges. */
      const fw = u * (0.62 + 0.42 * lv), fh = u * (1.05 + 2.35 * lv), gust = NZ(t * 0.35, 7), lean = (NZ(t * 0.22, 9) - 0.5) * 0.5;
      g.globalCompositeOperation = "lighter";
      /* embers under it, glowing and dimming, and the soft heart of the fire breathing in a few places at once */
      g.save(); g.translate(fx, fy + u * 0.06); g.scale(1, 0.42); glow(g, 0, 0, u * 1.15, "255,96,32", (0.3 + 0.3 * NZ(t * 1.7, 11) + 0.1 * NZ(t * 6.3, 12)) * (0.35 + 0.65 * lv)); g.restore();
      [[0, 0, 1], [0.5, 0.02, 0.62], [-0.48, 0, 0.66]].forEach(([ox, oy, z], n) => { const v = (0.45 + 0.75 * NZ(t * 0.45 + n * 13, 70 + n)) * z * lv; g.save(); g.translate(fx + (ox + (NZ(t * 0.3, 80 + n) - 0.5) * 0.2) * fw, fy + oy * u - fh * 0.15); g.scale(0.8, 1.15); glow(g, 0, 0, u * 0.72 * (0.6 + 0.4 * z), "255,112,34", 0.24 * v); g.restore(); });
      const bs = 84 / u, BW = 84 * 5, BH = 84 * 7, bx = BW / 2, by = BH - 84 * 0.6; if (!buf) buf = off(BW, BH); const [bc, q] = buf; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, BW, BH); q.setTransform(bs, 0, 0, bs, bx, by); q.globalCompositeOperation = "lighter";
      const rnd = Math.random, tgt = Math.round((13 + 9 * gust) * (0.45 + 0.75 * lv));
      for (let n = 0; n < 2 && P.length < tgt; n++) if (rnd() < dt * 20) { const c = (rnd() + rnd() + rnd()) / 1.5 - 1, m = 1 - Math.abs(c) * 0.62; P.push({ x: c * fw, y: (0.1 - Math.abs(c) * 0.12) * u, a: 0, L: (0.65 + rnd() * 1.05) * (0.7 + 0.45 * lv), h: fh * (0.36 + rnd() * 0.56) * m * (rnd() < 0.12 ? 1.28 : 1), w: u * (0.2 + rnd() * 0.24) * (0.55 + 0.6 * lv) * (0.6 + 0.4 * m), sd: rnd() * 1000, ln: (rnd() - 0.5) * 0.3 - c * 0.24, br: 0.65 + rnd() * 0.35 }); }
      /* now and then a small one by itself, out at the edge */
      if (rnd() < dt * 1.5 * lv) { const d = rnd() < 0.5 ? -1 : 1; P.push({ x: d * u * (0.5 + rnd() * 0.35), y: u * (0.02 + rnd() * 0.14), a: 0, L: 0.5 + rnd() * 0.7, h: u * (0.3 + rnd() * 0.42), w: u * (0.1 + rnd() * 0.08), sd: rnd() * 1000, ln: (rnd() - 0.5) * 0.3, br: 0.7 }); }
      P = P.filter((f) => (f.a += dt) < f.L);
      for (const f of P) {
        const z = f.a / f.L, grow = Math.min(1, z / 0.35), lift = z > 0.55 ? (z - 0.55) / 0.45 : 0, env = Math.pow(Math.sin(Math.PI * z), 0.8), h = f.h * (0.35 + 0.65 * grow) * (1 - 0.35 * lift), w = f.w * (1 - 0.4 * lift), yb = f.y - f.h * 0.5 * lift * lift;
        /* the line up the middle of the tongue: a slow wave runs up it, and it moves more the higher it gets */
        const N = 11, S = []; for (let i = 0; i <= N; i++) { const k = i / N; S.push([f.x + (NZ(f.sd + t * 1.7 - k * 1.5, 3) - 0.5) * w * 2.9 * k + (NZ(f.sd + 40 + t * 3.4 - k * 2.6, 5) - 0.5) * w * 1.1 * k + (f.ln + lean) * h * k * k, yb - h * k]); }
        const tongue = (ws, hs, c0, c1, al) => { const n = N * hs, L = [], Rr = []; for (let i = 0; i <= 12; i++) { const k = i / 12, j = k * n, i0 = Math.min(N - 1, j | 0), m = j - i0, x = S[i0][0] + (S[i0 + 1][0] - S[i0][0]) * m, y = S[i0][1] + (S[i0 + 1][1] - S[i0][1]) * m, wd = w * ws * (0.2 + 0.8 * Math.sin(Math.PI * Math.min(1, 0.12 + k * 1.15) * 0.62)) * Math.pow(1 - k, 1.05) * 1.25; L.push([x - wd, y]); Rr.unshift([x + wd, y]); }
          const top = yb - h * hs, gr = q.createLinearGradient(0, yb, 0, top); gr.addColorStop(0, "rgba(" + c0 + ",0)"); gr.addColorStop(0.16, "rgba(" + c0 + "," + al * env + ")"); gr.addColorStop(0.5, "rgba(" + c1 + "," + al * 0.95 * env + ")"); gr.addColorStop(0.82, "rgba(" + c1 + "," + al * 0.5 * env + ")"); gr.addColorStop(1, "rgba(" + c1 + ",0)"); q.fillStyle = gr;
          const O = L.concat(Rr); q.beginPath(); q.moveTo((O[0][0] + O[O.length - 1][0]) / 2, (O[0][1] + O[O.length - 1][1]) / 2); for (let i = 0; i < O.length; i++) { const A = O[i], C = O[(i + 1) % O.length]; q.quadraticCurveTo(A[0], A[1], (A[0] + C[0]) / 2, (A[1] + C[1]) / 2); } q.fill(); };
        const al = f.br * (0.45 + 0.55 * lv); tongue(1, 1, "214,72,16", "222,66,14", 0.3 * al); tongue(0.62, 0.84, "236,104,26", "255,122,30", 0.32 * al); tongue(0.3, 0.6, "255,160,76", "255,186,92", 0.22 * al);
      }
      q.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = "high"; g.drawImage(bc, fx - bx / bs, fy - by / bs, BW / bs, BH / bs);
      /* sparks: thrown up, slowing as they climb, and cooling from orange as they go out */
      const pop = s.pop || 0; if (Math.random() < dt * (3.4 * lv + pop * 60)) E.push([fx + (Math.random() - 0.5) * fw, fy - fh * 0.3, (Math.random() - 0.5) * u * 0.8, -u * (1.3 + Math.random() * 2.3), 0, 1.6 + Math.random() * 2.6, 0.7 + Math.random() * 1.1]);
      E = E.filter((e) => (e[4] += dt) < e[5]); const pz = Math.max(1, u / 110); E.forEach((e, i) => { e[2] = (e[2] + Math.sin(t * 2 + i + e[5] * 9) * u * 0.5 * dt) * Math.exp(-dt * 0.5); e[3] *= Math.exp(-dt * 0.4); e[0] += e[2] * dt; e[1] += e[3] * dt; const a = 1 - e[4] / e[5], r = e[6] * pz; glow(g, e[0], e[1], r * 4, "255,120,40", 0.35 * a); g.fillStyle = "rgba(255," + (130 + 90 * a | 0) + "," + (70 + 60 * a | 0) + "," + a * (0.6 + 0.4 * NZ(t * 7, i)) + ")"; g.beginPath(); g.arc(e[0], e[1], r, 0, TAU); g.fill(); });
      g.globalCompositeOperation = "source-over";
      for (let i = 0; i < 11 && !pic; i++) { const a = Math.PI * 2 * i / 11 + 0.2; if (Math.sin(a) >= 0) { const x = fx + Math.cos(a) * u * 1.3, y = fy + Math.sin(a) * u * 0.36 + u * 0.12; g.fillStyle = "#161210"; g.beginPath(); g.ellipse(x, y, u * 0.21, u * 0.14, 0, 0, TAU); g.fill(); g.fillStyle = "rgba(230,120,50," + 0.2 * lv * fk + ")"; g.beginPath(); g.ellipse(x - Math.cos(a) * u * 0.04, y - u * 0.06, u * 0.15, u * 0.05, 0, 0, TAU); g.fill(); } }
      if (s.heads) for (const [d, sc] of [[-1, 1], [1, 0.88]]) { const x = fx + d * u * 0.62, y = fy + u * (pic ? 0.5 : 0.92), r = u * (pic ? 0.38 : 0.34) * sc; g.save(); g.globalAlpha = s.heads; g.translate(x, y); g.rotate(-d * 0.1 + (s.turn || 0) * d * 0.5); const q = g.createRadialGradient(-d * r * 0.1, -r * 0.7, r * 0.1, 0, 0, r * 1.25); q.addColorStop(0, "#a06a40"); q.addColorStop(0.45, "#4c3626"); q.addColorStop(1, "#120d0a"); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, r * 0.82, r, 0, 0, TAU); g.fill();
        const sx = (s.turn || 0) * d * r * 0.3; g.fillStyle = "#0a0605"; g.beginPath(); g.ellipse(-r * 0.3 + sx, -r * 0.16, r * 0.15, r * 0.1, 0.15, 0, TAU); g.ellipse(r * 0.3 + sx, -r * 0.16, r * 0.15, r * 0.1, -0.15, 0, TAU); g.fill(); g.strokeStyle = "#0a0605"; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(sx - r * 0.03, -r * 0.12); g.lineTo(sx - r * 0.09, r * 0.2); g.lineTo(sx + r * 0.08, r * 0.21); g.moveTo(sx - r * 0.26, r * 0.48); g.lineTo(sx + r * 0.26, r * 0.46); g.stroke(); g.strokeStyle = "rgba(10,6,5,.5)"; g.lineWidth = r * 0.035; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * r * 0.18, -r * 0.62 + Math.abs(i) * r * 0.06); g.lineTo(i * r * 0.13, -r * 0.93 + Math.abs(i) * r * 0.06); g.stroke(); } g.restore(); }
    }
    return { size, draw };
  }
  /* ---------- the house beside the mill at Willington: a landing at night with one door at the end of it, the house from outside, and a fire downstairs ---------- */
  function house(cv) {
    const g = cv.getContext("2d"); let W, H, ST, vx, bw, by0, by1, buf, dust = [];
    const NH = new Float32Array(1024).map(() => Math.random()), NZ = (x, k) => { x += k * 97.3 + 1024; const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return NH[i & 1023] + (NH[(i + 1) & 1023] - NH[i & 1023]) * u; };
    const poly = (c, col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
    const lg = (c, x0, y0, x1, y1, st) => { const q = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, v]) => q.addColorStop(k, v)); return q; };
    function size(w, h) { W = w; H = h; const wide = W > H; vx = W * (wide ? 0.66 : 0.5); bw = wide ? H * 0.3 : W * 0.31; by0 = H * (wide ? 0.13 : 0.2); by1 = H * 0.66; ST = stars(W, H * 0.6, 170, 21); buf = off(W, H); dust = Array.from({ length: 46 }, () => [Math.random(), Math.random(), Math.random()]); }

    /* the woman: a bent head, one hand at her chest and the other pointing at the floor, and all of it hardly there. She is drawn very small and enlarged, so that she has no edges, and laid down several times slightly out of place. x and y are where her feet are, h is her height */
    function woman(c, x, y, h, a, t) {
      const [b, q] = woman.b || (woman.b = off(60, 104)), sw = Math.sin(t * 0.7) * 0.7; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, 60, 104); q.setTransform(1, 0, 0, 1, 30, 102); q.lineCap = "round"; q.lineJoin = "round";
      q.fillStyle = lg(q, 0, -94, 0, -4, [[0, "rgba(120,136,146,.62)"], [0.22, "rgba(118,134,145,.8)"], [0.5, "rgba(92,108,120,.55)"], [0.8, "rgba(74,90,102,.2)"], [1, "rgba(60,74,86,0)"]]);
      q.beginPath(); q.moveTo(-4, -78); q.bezierCurveTo(-10, -76, -10.5, -66, -8, -55); q.bezierCurveTo(-10, -36, -14 + sw, -16, -15 + sw, 0); q.lineTo(15 + sw * 0.6, 0); q.bezierCurveTo(13, -18, 10, -38, 8, -55); q.bezierCurveTo(10.5, -66, 10, -76, 4, -78); q.closePath(); q.fill();
      q.beginPath(); q.moveTo(-3.6, -92); q.quadraticCurveTo(1.5, -97, 5.6, -90); q.quadraticCurveTo(8.4, -82, 7.4, -73); q.lineTo(-7.4, -73); q.quadraticCurveTo(-7.6, -84, -3.6, -92); q.fill();
      /* where the face would be there is only more dark */
      { const f = q.createRadialGradient(1.8, -80, 0, 1.8, -80, 8); f.addColorStop(0, "rgba(0,0,0,.95)"); f.addColorStop(0.5, "rgba(0,0,0,.7)"); f.addColorStop(1, "rgba(0,0,0,0)"); q.globalCompositeOperation = "destination-out"; q.fillStyle = f; q.fillRect(-8, -90, 20, 20); q.globalCompositeOperation = "source-over"; }
      q.strokeStyle = "rgba(142,158,168,.5)"; q.lineWidth = 3; q.beginPath(); q.moveTo(-8, -72); q.lineTo(-10, -62); q.lineTo(-1, -65.5); q.stroke(); q.beginPath(); q.moveTo(8, -72); q.lineTo(12, -59); q.lineTo(13.6, -48); q.stroke(); q.strokeStyle = "rgba(168,182,190,.6)"; q.lineWidth = 1.5; q.beginPath(); q.moveTo(13.6, -48); q.lineTo(14.6, -41); q.stroke();
      const k = h / 100, fl = 0.72 + 0.28 * NZ(t * 1.3, 12); c.save(); c.imageSmoothingQuality = "high"; for (const [dx, dy, o] of [[0, 0, 0.5], [-1.1, 0.4, 0.2], [1.3, -0.3, 0.18], [0, -1.6, 0.12]]) { const ox = dx + (NZ(t * 0.6 + dx * 5, 13) - 0.5) * 1.8; c.globalAlpha = Math.min(1, a * o * (0.8 + 0.2 * fl) * 0.78); c.drawImage(b, x + (ox - 30) * k, y + (dy - 102) * k, 60 * k, 104 * k); } c.restore();
    }

    function landing(c, s, t) {
      const z = 1 + 0.95 * (s.zoom || 0), bare = s.bare || 0, cy = by0 + (by1 - by0) * 0.6, bh = by1 - by0, dh = bh * 0.74, dw = dh * 0.44, can = (s.candle || 0) * (0.82 + 0.13 * NZ(t * 2.6, 1) + 0.1 * NZ(t * 8, 2));
      c.fillStyle = "#050608"; c.fillRect(0, 0, W, H); c.save(); c.translate(vx, cy); c.scale(z, z); c.translate(-vx, -cy);
      const X = W * 1.6, l = vx - bw, r = vx + bw, k = (X / bw), fl = by1 + (H * 1.15 - by1), vy = by0 + bh * 0.55, far = (x, y) => [vx + (x - vx) * k, vy + (y - vy) * k];
      const wall = "#2c3038", warm = can;
      poly(c, "#121419", [[l, by0], [r, by0], far(r, by0), far(l, by0)]);
      poly(c, lg(c, l, 0, l - bw * 1.3, 0, [[0, "#23262d"], [1, "#0c0d11"]]), [[l, by0], [l, by1], far(l, by1), far(l, by0)]);
      poly(c, lg(c, r, 0, r + bw * 1.3, 0, [[0, "#272a31"], [1, "#0e0f13"]]), [[r, by0], [r, by1], far(r, by1), far(r, by0)]);
      c.fillStyle = lg(c, 0, by0, 0, by1, [[0, "#22252d"], [0.5, wall], [1, "#262930"]]); c.fillRect(l, by0, bw * 2, bh);
      /* paper on the walls, very faint, and the boarding below it */
      c.fillStyle = "rgba(150,160,176,.05)"; for (let i = 0; i < 11; i++) c.fillRect(l + bw * 2 * (i + 0.35) / 11, by0, bw * 0.055, bh * 0.66);
      const wy = by0 + bh * 0.68; c.fillStyle = "#1b1d23"; c.fillRect(l, wy, bw * 2, by1 - wy); c.fillStyle = "#3a3e47"; c.fillRect(l, wy, bw * 2, bh * 0.012); c.fillRect(l, by1 - bh * 0.035, bw * 2, bh * 0.012);
      for (const e of [l, r]) { poly(c, "rgba(12,13,17,.55)", [[e, wy], [e, by1], far(e, by1), far(e, wy)]); c.strokeStyle = "#343842"; c.lineWidth = bh * 0.01; c.beginPath(); c.moveTo(e, wy); c.lineTo(...far(e, wy)); c.stroke(); }
      c.strokeStyle = "#0d0f13"; c.lineWidth = 1.5; c.beginPath(); c.rect(l, by0, bw * 2, bh); c.stroke();
      /* the floor */
      poly(c, lg(c, 0, by1, 0, by1 + bh * 0.9, [[0, "#1f1b1a"], [0.5, "#2b2421"], [1, "#0f0d0d"]]), [[l, by1], [r, by1], far(r, by1), far(l, by1)]); c.strokeStyle = "rgba(4,4,6,.75)"; c.lineWidth = 1.6; for (let i = -9; i <= 19; i++) { const x = l + bw * 2 * i / 10; c.beginPath(); c.moveTo(clamp(x, l, r), i < 0 || i > 10 ? by1 : by1); if (i >= 0 && i <= 10) { c.lineTo(...far(x, by1)); c.stroke(); } }
      /* the closet: shallow, with a shelf across it */
      const dx = vx - dw / 2, dy = by1 - dh, bang = bare ? clamp((NZ(t * 0.8, 9) - 0.52) * 4.5, 0, 1) : 0, o = Math.max(s.door || 0, bang * bare);
      c.fillStyle = "#454a54"; c.fillRect(dx - dw * 0.13, dy - dw * 0.13, dw * 1.26, dh + dw * 0.13); c.fillStyle = "#15171b"; c.fillRect(dx - dw * 0.03, dy - dw * 0.03, dw * 1.06, dh + dw * 0.03);
      c.fillStyle = lg(c, 0, dy, 0, by1, [[0, "#020203"], [1, "#08090b"]]); c.fillRect(dx, dy, dw, dh); c.fillStyle = "#101216"; c.fillRect(dx, dy + dh * 0.24, dw, dh * 0.016);
      if (o > 0.02) { c.save(); c.globalCompositeOperation = "lighter"; c.beginPath(); c.rect(dx, dy, dw, dh); c.clip(); glow(c, vx, dy + dh * 0.7, dh * 0.5, "70,92,110", 0.05 * o * (0.6 + 0.4 * NZ(t * 1.1, 4))); c.restore(); }
      /* the door, hinged on the left and opening towards us */
      const th = o * 1.92, ex = dx + dw * Math.cos(th), gr = 1 + 0.2 * Math.sin(Math.min(th, Math.PI / 2)), yt = (y) => vy + (y - vy) * gr, face = Math.cos(th) < 0;
      const P = (u, v) => { const y = dy + dh * v; return [dx + (ex - dx) * u, y + (yt(y) - y) * u]; }; poly(c, face ? "#1c1f25" : "#383d47", [P(0, 0), P(1, 0), P(1, 1), P(0, 1)]);
      for (const [v0, v1] of [[0.06, 0.46], [0.54, 0.93]]) for (const [u0, u1] of [[0.12, 0.46], [0.54, 0.88]]) { poly(c, face ? "#15171c" : "#2b2f38", [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]); c.strokeStyle = face ? "#262a32" : "#4b515d"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(...P(u0, v1)); c.lineTo(...P(u1, v1)); c.lineTo(...P(u1, v0)); c.stroke(); }
      const kn = P(0.93, 0.52); c.fillStyle = "#a08a5a"; c.beginPath(); c.arc(kn[0], kn[1], dw * 0.03, 0, TAU); c.fill();
      /* a small table with the candle, and the easy chair with somebody asleep in it */
      const tx = vx + bw * 0.98, ty = by1 + bh * 0.09, tu = bh * 0.2;
      if (bare < 0.99) {
        c.globalAlpha = 1 - bare; c.fillStyle = "#0c0a0a"; c.fillRect(tx - tu * 0.45, ty - tu * 0.9, tu * 0.9, tu * 0.07); c.fillRect(tx - tu * 0.38, ty - tu * 0.85, tu * 0.06, tu); c.fillRect(tx + tu * 0.32, ty - tu * 0.85, tu * 0.06, tu); c.fillStyle = "#6e6450"; c.fillRect(tx - tu * 0.11, ty - tu * 0.94, tu * 0.22, tu * 0.05); c.fillStyle = "#cfc4a4"; c.fillRect(tx - tu * 0.04, ty - tu * 1.22, tu * 0.08, tu * 0.3);
        if (can > 0.02) { const fx = tx + (NZ(t * 2.2, 5) - 0.5) * tu * 0.05, fy = ty - tu * 1.24, fh = tu * (0.2 + 0.07 * NZ(t * 5, 6)); c.fillStyle = "rgba(255,214,130,.95)"; c.beginPath(); c.moveTo(tx - tu * 0.045, fy); c.quadraticCurveTo(tx - tu * 0.06, fy - fh * 0.5, fx, fy - fh); c.quadraticCurveTo(tx + tu * 0.06, fy - fh * 0.5, tx + tu * 0.045, fy); c.fill(); }
        c.globalAlpha = 1;
      }
      if (s.men) {
        const x = vx - bw * 0.93, y = by1 + bh * 0.24, m = bh * 0.52, br = Math.sin(t * 1.15) * m * 0.006; c.globalAlpha = s.men; c.fillStyle = "#08080a";
        c.beginPath(); c.moveTo(x - m * 0.4, y); c.lineTo(x - m * 0.43, y - m * 0.6); c.quadraticCurveTo(x - m * 0.44, y - m * 0.96, x - m * 0.16, y - m * 0.97); c.quadraticCurveTo(x + m * 0.05, y - m * 0.97, x + m * 0.04, y - m * 0.72); c.lineTo(x + m * 0.06, y - m * 0.44); c.lineTo(x + m * 0.38, y - m * 0.44); c.quadraticCurveTo(x + m * 0.46, y - m * 0.42, x + m * 0.44, y - m * 0.32); c.lineTo(x + m * 0.4, y); c.fill();
        c.fillStyle = "#15151a"; c.beginPath(); c.ellipse(x + m * 0.07, y - m * 0.71 + br, m * 0.095, m * 0.12, 0.55, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - m * 0.12, y - m * 0.6); c.quadraticCurveTo(x + m * 0.12, y - m * 0.64 + br, x + m * 0.2, y - m * 0.36); c.lineTo(x + m * 0.52, y - m * 0.3); c.lineTo(x + m * 0.56, y); c.lineTo(x + m * 0.42, y); c.lineTo(x + m * 0.4, y - m * 0.2); c.lineTo(x - m * 0.12, y - m * 0.2); c.fill();
        c.strokeStyle = "rgba(255,176,96," + 0.4 * can + ")"; c.lineWidth = m * 0.012; c.beginPath(); c.arc(x + m * 0.08, y - m * 0.71 + br, m * 0.105, -1.1, 0.75); c.stroke(); c.beginPath(); c.moveTo(x + m * 0.14, y - m * 0.55); c.lineTo(x + m * 0.21, y - m * 0.37); c.lineTo(x + m * 0.52, y - m * 0.31); c.stroke(); c.globalAlpha = 1;
      }
      /* the dark. The candle only reaches so far, and it breathes: past that the walls, the ceiling and the corners go */
      { const lx = bare > 0.5 ? vx + bw * 0.5 : tx, ly = bare > 0.5 ? by1 + bh * 0.25 : ty - tu * 1.1, R = bw * (bare > 0.5 ? 2.6 : 2.9 + 0.35 * (can - 0.8)), n = c.createRadialGradient(lx, ly, bw * 0.12, lx, ly, R); n.addColorStop(0, "rgba(2,2,4," + (bare ? 0.08 : 0) + ")"); n.addColorStop(0.3, "rgba(2,2,4," + (bare ? 0.2 : 0.2) + ")"); n.addColorStop(0.62, "rgba(2,2,4,.5)"); n.addColorStop(1, "rgba(2,2,4,.86)"); c.fillStyle = n; c.fillRect(vx - W * 2, cy - H * 2, W * 4, H * 4);
        /* and the shadow of the chair moves on the wall as the flame does */
        if (s.men) { const j = (NZ(t * 2.2, 5) - 0.5) * bw * 0.09, q = c.createRadialGradient(vx - bw * 0.86 + j, by0 + bh * 0.6, 0, vx - bw * 0.86 + j, by0 + bh * 0.6, bh * 0.5); q.addColorStop(0, "rgba(0,0,0," + 0.55 * s.men + ")"); q.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = q; c.fillRect(vx - bw * 2.4, by0, bw * 2.6, bh * 1.2); } }
      if (s.woman && s.come >= 0.12) woman(c, vx + dw * 0.1 * s.come, by1 + bh * 0.3 * s.come, dh * (0.88 + 0.5 * s.come), s.woman, t); else if (s.woman) woman(c, vx + dw * 0.04, by1 - dh * 0.01, dh * 0.88, s.woman, t);
      /* the light: the candle's, or the moon through a window out of sight */
      c.globalCompositeOperation = "lighter"; if (can * (1 - bare) > 0.02) { const q = can * (1 - bare); glow(c, tx, ty - tu * 1.3, bw * 2.2, "214,122,48", 0.27 * q); glow(c, tx, ty - tu * 1.3, bw * 0.42, "255,180,92", 0.42 * q); }
      if (bare) { poly(c, "rgba(96,124,148," + 0.06 * bare + ")", [[vx - bw * 0.15, by1 + bh * 0.06], [vx + bw * 0.75, by1 + bh * 0.06], [vx + bw * 1.5, by1 + bh * 0.6], [vx - bw * 0.2, by1 + bh * 0.6]]); glow(c, vx + bw * 0.4, by1, bw * 1.6, "84,112,136", 0.17 * bare); }
      if (s.feet || bare) { const a = Math.max(s.feet || 0, bare * 0.7); c.fillStyle = "rgba(210,190,160,1)"; dust.forEach(([p, v, e]) => { const f = (t * (0.05 + v * 0.07) + e) % 1; c.globalAlpha = a * 0.4 * Math.sin(Math.PI * f); c.fillRect(l + bw * 2 * p + Math.sin(t + e * 20) * 3, by0 + bh * 1.2 * f, 1.8, 1.8); }); c.globalAlpha = 1; }
      c.globalCompositeOperation = "source-over"; c.restore();
      /* the head of the stairs, close to us: a rail and its posts */
      const ry = H * 0.88 + (z - 1) * H * 0.2; if (ry < H * 1.02) { c.fillStyle = "#040405"; c.fillRect(0, ry, W, H * 0.02); const n = Math.ceil(W / (H * 0.06)); for (let i = 0; i <= n; i++) c.fillRect(i * W / n - H * 0.005, ry, H * 0.01, H); c.fillStyle = "rgba(226,150,80," + 0.22 * can * (1 - bare) + ")"; c.fillRect(W * 0.3, ry, W * 0.7, 1.6); }
      const v = c.createRadialGradient(vx, cy, bw * 0.7, vx, cy, Math.max(W, H) * 0.78); v.addColorStop(0, "rgba(3,4,6,0)"); v.addColorStop(1, "rgba(3,4,6,.9)"); c.fillStyle = v; c.fillRect(0, 0, W, H);
    }

    /* the house and the mill behind it, set out as in the engraving of 1887 */
    function outside(c, s, t) {
      c.fillStyle = lg(c, 0, 0, 0, H * 0.7, [[0, "#04060b"], [1, "#172336"]]); c.fillRect(0, 0, W, H); c.globalAlpha = 0.9; c.drawImage(ST, 0, 0); c.globalAlpha = 1; const wide = W > H, u = wide ? H * 0.5 : W * 0.62, x = vx - u * 0.5, gy = H * 0.72, h = u * 0.86;
      c.save(); c.globalCompositeOperation = "lighter"; c.translate(vx, gy); c.scale(1, 0.35); glow(c, 0, 0, u * 1.9, "92,122,146", 0.3); c.restore();
      const block = (a, b, top, col) => { poly(c, col, [[a, gy], [a, top], [a + (b - a) * 0.12, top - u * 0.13], [b - (b - a) * 0.12, top - u * 0.13], [b, top], [b, gy]]); };
      block(x - u * 0.42, x + u * 0.5, gy - u * 1.22, "#090d14"); block(x + u * 0.72, x + u * 1.7, gy - u * 1.2, "#0b1018"); c.fillStyle = "#111826"; for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) c.fillRect(x + u * (1.04 + i * 0.105), gy - u * (1.12 - j * 0.15), u * 0.04, u * 0.055);
      poly(c, "#0a0f17", [[x + u * 1.3, gy], [x + u * 1.325, gy - u * 1.6], [x + u * 1.385, gy - u * 1.6], [x + u * 1.41, gy]]);
      /* the house */
      c.fillStyle = lg(c, x, 0, x + u, 0, [[0, "#1a212c"], [1, "#222b38"]]); c.fillRect(x, gy - h, u, h); poly(c, "#0e131b", [[x - u * 0.03, gy - h], [x + u * 0.12, gy - h - u * 0.2], [x + u * 0.88, gy - h - u * 0.2], [x + u * 1.03, gy - h]]); c.fillStyle = "#0c1017"; c.fillRect(x + u * 0.02, gy - h - u * 0.3, u * 0.12, u * 0.3); c.fillRect(x + u * 0.86, gy - h - u * 0.3, u * 0.12, u * 0.3);
      const lit = s.lit || 0, pace = s.pace || 0, wx = (i) => x + u * (0.1 + i * 0.3), ww = u * 0.2, wh = h * 0.2, ys = [gy - h * 0.93, gy - h * 0.63, gy - h * 0.31], fl = 0.85 + 0.15 * NZ(t * 2, 3);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        if (j === 2 && i === 1) { c.fillStyle = "#0a0d13"; c.fillRect(wx(1) + ww * 0.1, gy - h * 0.34, ww * 0.8, h * 0.34); continue; }
        const on = j === 0 ? pace * 0.42 + lit * (i === 1 ? 0.75 : 0) : lit * [0, 0.75, 0.9][j] * (i === 1 ? 0.6 : 1); c.fillStyle = "#0a0e15"; c.fillRect(wx(i), ys[j], ww, wh); if (on > 0.02) { c.fillStyle = (j ? "rgba(236,166,84," : "rgba(168,190,204,") + on * fl * 0.8 + ")"; if (!j && lit > pace) c.fillStyle = "rgba(236,166,84," + on * fl * 0.8 + ")"; c.fillRect(wx(i), ys[j], ww, wh); }
      }
      /* somebody going up and down behind the top windows */
      if (pace) { const ph = (t * 0.085) % 1, q = ph < 0.5 ? ph * 2 : 2 - ph * 2, px = x + u * (0.04 + 0.92 * q), py = ys[0] + wh; c.save(); c.beginPath(); for (let i = 0; i < 3; i++) c.rect(wx(i), ys[0], ww, wh); c.clip(); c.globalAlpha = pace * 0.95; c.fillStyle = "#05070a"; c.beginPath(); c.ellipse(px, py - wh * 0.72, wh * 0.13, wh * 0.16, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(px - wh * 0.3, py); c.quadraticCurveTo(px - wh * 0.27, py - wh * 0.58, px, py - wh * 0.58); c.quadraticCurveTo(px + wh * 0.27, py - wh * 0.58, px + wh * 0.3, py); c.fill(); c.restore(); }
      c.strokeStyle = "#2b3543"; c.lineWidth = Math.max(1, u * 0.008); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { if (j === 2 && i === 1) continue; c.strokeRect(wx(i), ys[j], ww, wh); c.beginPath(); c.moveTo(wx(i) + ww / 2, ys[j]); c.lineTo(wx(i) + ww / 2, ys[j] + wh); c.moveTo(wx(i), ys[j] + wh / 2); c.lineTo(wx(i) + ww, ys[j] + wh / 2); c.stroke(); }
      if (lit) { c.globalCompositeOperation = "lighter"; glow(c, vx, gy - h * 0.4, u * 0.9, "220,140,66", 0.13 * lit * fl); c.globalCompositeOperation = "source-over"; }
      /* the bank and the water */
      c.fillStyle = lg(c, 0, gy, 0, H, [[0, "#0a0f12"], [1, "#030507"]]); c.fillRect(0, gy, W, H); c.fillStyle = "#121c28"; c.beginPath(); c.ellipse(vx + u * 0.15, gy + H * 0.13, u * 0.95, H * 0.05, 0, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.ellipse(vx + u * 0.15, gy + H * 0.13, u * 0.95, H * 0.05, 0, 0, TAU); c.clip(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 12; i++) { const y = gy + H * (0.085 + i * 0.0085), a = 0.05 + 0.1 * NZ(t * 0.7 + i, 7); c.fillStyle = "rgba(140,170,196," + a * 0.6 + ")"; c.fillRect(vx - u * 0.7 + Math.sin(t * 0.5 + i * 2) * u * 0.1 + i * u * 0.03, y, u * (0.5 + 0.7 * NZ(i, 8)), 1.4); } if (lit) glow(c, vx, gy + H * 0.11, u * 0.5, "220,140,66", 0.2 * lit); c.restore();
      c.fillStyle = "#05080a"; c.fillRect(0, gy - u * 0.025, W, u * 0.05);
    }

    /* downstairs: the fire made up in the middle of the night, one man holding a cup and another who can't stop shaking */
    function hearth(c, s, t) {
      const wide = W > H, u = wide ? H * 0.5 : W * 0.66, gy = H * 0.76, fk = 0.75 + 0.2 * NZ(t * 3, 1) + 0.12 * NZ(t * 8, 2); c.fillStyle = "#07080a"; c.fillRect(0, 0, W, H); c.fillStyle = "#0a0908"; c.fillRect(0, gy, W, H);
      c.fillStyle = "#0b0b0d"; c.fillRect(vx - u * 0.62, gy - u * 1.02, u * 1.24, u * 1.02); c.fillStyle = "#111114"; c.fillRect(vx - u * 0.7, gy - u * 1.08, u * 1.4, u * 0.08); c.fillStyle = "#020202"; c.beginPath(); c.moveTo(vx - u * 0.4, gy); c.lineTo(vx - u * 0.4, gy - u * 0.56); c.quadraticCurveTo(vx, gy - u * 0.74, vx + u * 0.4, gy - u * 0.56); c.lineTo(vx + u * 0.4, gy); c.fill();
      { const [fb, q] = hearth.b || (hearth.b = off(90, 80)), z = 90 / u; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, 90, 80); q.setTransform(z, 0, 0, z, 45, 74); q.globalCompositeOperation = "lighter";
        for (let i = 0; i < 13; i++) { const k = i / 12 - 0.5, hh = u * (0.1 + 0.5 * Math.pow(NZ(t * 1.7 + i * 7, 5), 1.5)) * (1 - Math.abs(k) * 1.2), x = k * u * 0.5, w = u * (0.05 + 0.03 * NZ(i * 3, 4)), ln = (NZ(t * 1.3 + i * 3, 6) - 0.5) * u * 0.16; q.fillStyle = lg(q, 0, 0, 0, -hh, [[0, "rgba(255,150,60,.1)"], [0.2, "rgba(255,150,60,.42)"], [0.55, "rgba(236,92,26,.3)"], [1, "rgba(200,50,10,0)"]]); q.beginPath(); q.moveTo(x - w, 0); q.bezierCurveTo(x - w * 1.1, -hh * 0.4, x + ln * 0.2 - w * 0.5, -hh * 0.6, x + ln, -hh); q.bezierCurveTo(x + ln * 0.5 + w * 0.5, -hh * 0.55, x + w * 1.1, -hh * 0.4, x + w, 0); q.fill(); }
        c.globalCompositeOperation = "lighter"; c.imageSmoothingQuality = "high"; c.drawImage(fb, vx - u * 0.5, gy - u * 0.03 - u * 74 / 90, u, u * 80 / 90); }
      glow(c, vx, gy - u * 0.1, u * 1.35, "206,98,36", 0.36 * fk); glow(c, vx, gy - u * 0.08, u * 0.42, "255,150,62", 0.4 * fk); c.globalCompositeOperation = "source-over";
      const jit = (Math.sin(t * 31) + Math.sin(t * 43.7)) * u * 0.0032, m = u * 0.72, x = vx - u * 0.42 + jit, y = gy + u * 0.16; c.fillStyle = "#050506";
      c.beginPath(); c.moveTo(x - m * 0.42, y); c.lineTo(x - m * 0.4, y - m * 0.34); c.quadraticCurveTo(x - m * 0.36, y - m * 0.68, x - m * 0.02, y - m * 0.68); c.quadraticCurveTo(x + m * 0.3, y - m * 0.62, x + m * 0.36, y - m * 0.3); c.lineTo(x + m * 0.44, y); c.fill(); c.beginPath(); c.ellipse(x + m * 0.09, y - m * 0.74, m * 0.11, m * 0.135, 0.42, 0, TAU); c.fill();
      c.strokeStyle = "rgba(255,150,70," + 0.6 * fk + ")"; c.lineWidth = u * 0.007; c.beginPath(); c.arc(x + m * 0.1, y - m * 0.74, m * 0.125, -1.2, 0.8); c.stroke(); c.beginPath(); c.moveTo(x + m * 0.12, y - m * 0.63); c.quadraticCurveTo(x + m * 0.31, y - m * 0.56, x + m * 0.365, y - m * 0.3); c.lineTo(x + m * 0.44, y); c.stroke();
      const X = vx + u * 0.56, Y = gy + u * 0.18, M = u * 1.06, sw = Math.sin(t * 0.6) * u * 0.006; c.fillStyle = "#060607"; c.beginPath(); c.ellipse(X + sw, Y - M * 0.93, M * 0.062, M * 0.078, -0.12, 0, TAU); c.fill(); c.beginPath(); c.moveTo(X - M * 0.13, Y); c.lineTo(X - M * 0.11, Y - M * 0.44); c.lineTo(X - M * 0.13 + sw, Y - M * 0.8); c.quadraticCurveTo(X + sw, Y - M * 0.88, X + M * 0.13 + sw, Y - M * 0.8); c.lineTo(X + M * 0.13, Y - M * 0.4); c.lineTo(X + M * 0.12, Y); c.fill();
      c.strokeStyle = "#060607"; c.lineWidth = M * 0.052; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(X - M * 0.11 + sw, Y - M * 0.77); c.lineTo(X - M * 0.17, Y - M * 0.6); c.lineTo(X - M * 0.29, Y - M * 0.63); c.stroke(); c.fillStyle = "#6e6757"; c.fillRect(X - M * 0.345, Y - M * 0.685, M * 0.05, M * 0.05); c.strokeStyle = "rgba(255,150,70," + 0.45 * fk + ")"; c.lineWidth = u * 0.006; c.beginPath(); c.moveTo(X - M * 0.13 + sw, Y - M * 0.8); c.lineTo(X - M * 0.115, Y - M * 0.44); c.lineTo(X - M * 0.13, Y); c.stroke(); c.lineCap = "butt";
      const v = c.createRadialGradient(vx, gy - u * 0.15, u * 0.3, vx, gy - u * 0.15, u * 1.9); v.addColorStop(0, "rgba(3,3,5,0)"); v.addColorStop(1, "rgba(3,3,5,.92)"); c.fillStyle = v; c.fillRect(0, 0, W, H);
    }
    function draw(s, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; const o = s.outside || 0, h = s.hearth || 0;
      if (o < 0.995 && h < 0.995) landing(g, s, t);
      for (const [a, f] of [[o, outside], [h, hearth]]) { if (a < 0.005) continue; if (a > 0.995) f(g, s, t); else { const q = buf[1]; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = "source-over"; f(q, s, t); g.globalAlpha = a; g.drawImage(buf[0], 0, 0); g.globalAlpha = 1; } }
    }
    return { size, draw };
  }

  /* the moor at night, with a ring of stones waiting for a fire (picture made for James with ChatGPT, 22 Dec 2026) */
  const MOOR = { src: "img/hub_moor.jpg", x: 0.491, y: 0.852, u: 0.088 };
  /* ---------- a lighthouse on a rock in the Atlantic ---------- */
  function light(cv) {
    const g = cv.getContext("2d"); let W, H, ST, SP;
    function size(w, h) { W = w; H = h; ST = stars(W, H * 0.62, 240, 19); const R = rng(5); SP = Array.from({ length: 54 }, () => [R(), R(), R(), R() * TAU]); }
    function draw(s, t) {
      const near = s.near || 0, storm = s.storm || 0, tower = s.tower == null ? 1 : s.tower, lamp = s.lamp || 0, wide = W > H, /* on a wide screen the rock is smaller and lower, so that the lighthouse is all on the picture */ y0 = H * ((wide ? 0.4 : 0.29) + 0.03 * near), day = s.day || 0;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      const sk = g.createLinearGradient(0, 0, 0, y0); sk.addColorStop(0, "#03060b"); sk.addColorStop(0.7, "#0b1722"); sk.addColorStop(1, "#18303b"); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.9 * (1 - 0.8 * storm) * (1 - day); g.drawImage(ST, 0, 0); g.globalAlpha = 1; if (day > 0.01) { g.fillStyle = "rgba(96,118,130," + 0.5 * day + ")"; g.fillRect(0, 0, W, y0); }
      g.globalCompositeOperation = "lighter"; glow(g, W * 0.2, H * 0.08, H * 0.22, "150,176,190", 0.2 * (1 - storm)); g.globalCompositeOperation = "source-over";
      if (storm > 0.02) for (let i = 0; i < 5; i++) { const x = ((i * 0.27 + t * 0.012 * (1 + i * 0.2)) % 1.4 - 0.2) * W; g.save(); g.translate(x, H * (0.05 + 0.035 * i)); g.scale(2.6, 0.6); glow(g, 0, 0, H * 0.2, "26,36,46", 0.75 * storm); g.restore(); }
      const cx = W * (0.57 - 0.05 * near), sz = Math.min(W * (0.16 + 0.2 * near), H * (wide ? 0.3 : 0.4)), top = y0 - sz * 0.6, tx = cx + sz * 0.1, th = sz * 0.36, ty = top - th;
      /* the two beams, turning */
      if (lamp > 0.01 && tower > 0.5) {
        g.globalCompositeOperation = "lighter"; const a = t * 0.55;
        for (const d of [0, Math.PI]) { const c = Math.cos(a + d), len = W * 1.2 * Math.abs(c), dir = c > 0 ? 1 : -1, sp = sz * 0.03 + len * 0.1; if (len < 4) continue; const q = g.createLinearGradient(tx, 0, tx + dir * len, 0); q.addColorStop(0, "rgba(255,236,190," + 0.36 * lamp + ")"); q.addColorStop(1, "rgba(255,236,190,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(tx, ty - 1); g.lineTo(tx + dir * len, ty - sp); g.lineTo(tx + dir * len, ty + sp); g.lineTo(tx, ty + 1); g.fill(); }
        glow(g, tx, ty, sz * (0.3 + 0.5 * Math.pow(Math.abs(Math.sin(a)), 6)), "255,228,170", 0.55 * lamp); g.globalCompositeOperation = "source-over";
      }
      /* the rock */
      const P = [[-1.3, 0.02], [-1.08, -0.18], [-0.86, -0.26], [-0.66, -0.5], [-0.34, -0.57], [0.3, -0.6], [0.52, -0.5], [0.72, -0.26], [0.98, -0.14], [1.2, -0.05], [1.36, 0.02]];
      g.fillStyle = "#04080a"; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(cx + x * sz, y0 + y * sz) : g.moveTo(cx + x * sz, y0 + y * sz)); g.lineTo(cx + sz * 1.36, y0 + 30); g.lineTo(cx - sz * 1.3, y0 + 30); g.fill();
      if (near > 0.3 && tower > 0.5) { g.strokeStyle = "rgba(128,140,142," + 0.4 * (near - 0.3) + ")"; g.lineWidth = Math.max(1, sz * 0.006); g.beginPath(); g.moveTo(cx - sz * 1.0, y0 - sz * 0.06); g.lineTo(cx - sz * 0.8, y0 - sz * 0.2); g.lineTo(cx - sz * 0.62, y0 - sz * 0.43); g.lineTo(cx - sz * 0.3, y0 - sz * 0.53); g.lineTo(tx - sz * 0.08, top + sz * 0.02); g.stroke(); }
      if (tower > 0.01) {
        g.globalAlpha = tower; g.fillStyle = "#0a1114"; g.beginPath(); g.moveTo(tx - sz * 0.3, top + 2); g.lineTo(tx - sz * 0.3, top - sz * 0.045); g.lineTo(tx - sz * 0.19, top - sz * 0.085); g.lineTo(tx - sz * 0.06, top - sz * 0.045); g.lineTo(tx - sz * 0.06, top + 2); g.fill(); g.fillRect(tx - sz * 0.27, top - sz * 0.1, sz * 0.018, sz * 0.05);
        const q = g.createLinearGradient(tx - sz * 0.03, 0, tx + sz * 0.03, 0); q.addColorStop(0, "#7f8a8c"); q.addColorStop(1, "#3a4346"); g.fillStyle = q; g.beginPath(); g.moveTo(tx - sz * 0.032, top + 2); g.lineTo(tx - sz * 0.022, ty + sz * 0.03); g.lineTo(tx + sz * 0.022, ty + sz * 0.03); g.lineTo(tx + sz * 0.032, top + 2); g.fill();
        g.fillStyle = "#05090b"; g.fillRect(tx - sz * 0.03, ty + sz * 0.022, sz * 0.06, sz * 0.012); g.fillRect(tx - sz * 0.02, ty - sz * 0.025, sz * 0.04, sz * 0.05); g.beginPath(); g.moveTo(tx - sz * 0.024, ty - sz * 0.025); g.lineTo(tx, ty - sz * 0.055); g.lineTo(tx + sz * 0.024, ty - sz * 0.025); g.fill();
        if (lamp > 0.01) { g.fillStyle = "rgba(255,236,190," + lamp + ")"; g.fillRect(tx - sz * 0.012, ty - sz * 0.015, sz * 0.024, sz * 0.03); }
        g.globalAlpha = 1;
      }
      /* the sea */
      const w = g.createLinearGradient(0, y0, 0, H); w.addColorStop(0, "#15343f"); w.addColorStop(0.3, "#0a222c"); w.addColorStop(1, "#02080b"); g.fillStyle = w; g.fillRect(0, y0, W, H - y0);
      for (let i = 0; i < 9; i++) { const y = y0 + Math.pow(i + 1, 1.7) * H * 0.0095, am = H * (0.002 + 0.0012 * i) * (1 + 1.3 * storm); g.strokeStyle = "rgba(176,210,214," + (0.07 + 0.012 * i * storm + 0.08 * storm) + ")"; g.lineWidth = 1 + i * 0.25; g.beginPath(); for (let x = 0; x <= W; x += W / 36) { const yy = y + Math.sin(x / W * (14 - i) + t * (0.6 + 0.12 * i) + i * 1.7) * am + Math.sin(x / W * 31 - t * 1.3 + i) * am * 0.4; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
      g.globalCompositeOperation = "lighter"; for (const sx of [-1.12, -0.5, 0.4, 1.15]) { const b = 0.5 + 0.5 * Math.sin(t * 0.9 + sx * 4); glow(g, cx + sx * sz, y0 + 2, sz * (0.14 + 0.22 * storm * b), "170,204,208", (0.1 + 0.5 * storm) * b); }
      /* the steamer */
      if (s.boat) { const bx = s.pass ? W * (((t * 0.011) % 1.3) - 0.15) : W * (0.16 + 0.05 * near), by = y0 + H * 0.022 + Math.sin(t * 0.8) * 2, u = Math.min(W * 0.05, H * 0.03); g.globalCompositeOperation = "source-over"; g.globalAlpha = s.boat; g.fillStyle = "#030607"; g.beginPath(); g.moveTo(bx - u * 1.5, by - u * 0.3); g.lineTo(bx + u * 1.6, by - u * 0.3); g.lineTo(bx + u * 1.25, by + u * 0.1); g.lineTo(bx - u * 1.3, by + u * 0.1); g.fill(); g.fillRect(bx - u * 0.5, by - u * 0.6, u * 0.9, u * 0.32); g.fillRect(bx - u * 0.15, by - u * 1.05, u * 0.22, u * 0.5); g.fillRect(bx + u * 0.95, by - u * 1.25, u * 0.05, u); g.globalCompositeOperation = "lighter"; glow(g, bx + u * 0.97, by - u * 1.25, u * 0.9, "255,214,150", 0.8 * s.boat);
        if (s.rocket) { const k = (t * 0.16) % 1, ry = by - u * 1.2 - H * 0.3 * Math.min(1, k * 2.2), a = s.rocket * (k < 0.45 ? 1 : Math.max(0, 1 - (k - 0.45) * 2.4)); glow(g, bx + u * 2 * k, ry, H * 0.16, "255,120,90", 0.5 * a); glow(g, bx + u * 2 * k, ry, H * 0.02, "255,236,220", a); }
        g.globalAlpha = 1; }
      /* the one great wave: a long back, a crest that curls over towards the rock, and a hollow face under the curl. It gathers, stands up against the west face, breaks and falls back, again and again */
      if (s.wave) { const k = s.wave, bx = cx - sz * 0.98, ph = (t * 0.13) % 1, up = Math.pow(Math.sin(Math.min(1, ph / 0.62) * Math.PI / 2), 1.5) * (ph < 0.62 ? 1 : Math.max(0, 1 - (ph - 0.62) / 0.38)), hit = ph < 0.5 ? 0 : Math.sin(Math.min(1, (ph - 0.5) / 0.5) * Math.PI), hh = sz * k * (0.34 + 0.62 * up), N = 30, T = [], c = 0.45 + 0.55 * up;
        const X = (x) => bx + x * sz, Y = (y) => y0 - y * hh;
        /* the back, left to right, ending at the top of the crest */
        for (let i = 0; i <= N; i++) { const u = i / N, bk = Math.pow(u, 2.3), rag = i === N ? 0 : (Math.sin(i * 1.7 + t * 3.1) + Math.sin(i * 3.3 - t * 4.7) + 0.6 * Math.sin(i * 0.7 + t * 1.9)) * sz * 0.012 * bk * (0.4 + up); T.push([X(-2.2 + u * 2.2), Y(bk) + rag]); }
        const back = (a) => { g.moveTo(T[a][0], T[a][1]); for (let i = a + 1; i < N; i++) g.quadraticCurveTo(T[i][0], T[i][1], (T[i][0] + T[i + 1][0]) / 2, (T[i][1] + T[i + 1][1]) / 2); g.lineTo(T[N][0], T[N][1]); };
        /* over the top, down to the tip of the curl, and back under it into the hollow */
        const tip = [X(0.25 * c), Y(0.86)], curl = () => { g.bezierCurveTo(X(0.12 * c), Y(1.04), X(0.25 * c), Y(0.98), tip[0], tip[1]); }, face = () => { g.bezierCurveTo(X(0.2 * c), Y(0.86), X(0.15 * c), Y(0.8), X(0.13 * c), Y(0.66)); g.bezierCurveTo(X(0.1), Y(0.36), X(0.22), Y(0.12), X(0.62), y0 + 10); };
        g.globalCompositeOperation = "source-over"; const q = g.createLinearGradient(0, y0 - hh, 0, y0 + 10); q.addColorStop(0, "rgba(92,146,154,.62)"); q.addColorStop(0.4, "rgba(38,92,104,.82)"); q.addColorStop(0.88, "rgba(21,52,63,.92)"); q.addColorStop(1, "rgba(21,52,63,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(T[0][0], y0 + 10); g.lineTo(T[0][0], T[0][1]); back(0); curl(); face(); g.fill();
        /* lines in the water that follow the hollow */
        g.strokeStyle = "rgba(190,222,224," + 0.16 * k + ")"; g.lineWidth = 1; for (let j = 1; j < 6; j++) { const o = j * 0.17; g.beginPath(); g.moveTo(X(0.06 - o * 0.6), Y(0.9 - o * 0.3)); g.bezierCurveTo(X(0.0 - o), Y(0.6 - o * 0.2), X(0.02 - o * 1.2), Y(0.28), X(0.4 - o * 1.6), Y(0.03)); g.stroke(); }
        /* foam along the top and round the curl */
        g.globalCompositeOperation = "lighter"; for (let i = 12; i <= N; i++) { const p = T[i], u = i / N, a = k * (0.08 + 0.4 * Math.pow(u, 3)) * (0.55 + 0.45 * Math.sin(i * 1.9 + t * 5)); glow(g, p[0], p[1], sz * (0.03 + 0.06 * u * (0.5 + up)), "226,240,240", a); }
        g.strokeStyle = "rgba(230,242,242," + 0.6 * k + ")"; g.lineWidth = Math.max(1.5, sz * 0.014); g.lineJoin = g.lineCap = "round"; g.beginPath(); back(14); curl(); g.stroke();
        /* the curl is white, and white water drops from its tip */
        for (let j = 0; j < 7; j++) { const f = j / 6, x = X((0.04 + 0.2 * f) * c), y = Y(1.0 - 0.13 * f * f) + Math.sin(t * 4 + j * 1.9) * sz * 0.012; glow(g, x, y, sz * (0.07 + 0.05 * Math.sin(j * 2.1 + t * 3)), "230,242,242", 0.3 * k * (0.5 + up)); }
        for (let j = 0; j < 8; j++) { const d = (t * 0.7 + j * 0.37) % 1, x = tip[0] + Math.sin(j * 2.3 + t) * sz * 0.05, y = tip[1] + (y0 - tip[1]) * d; glow(g, x, y, sz * (0.06 + 0.07 * d), "214,234,236", 0.24 * k * (0.4 + up) * (1 - d * 0.7)); }
        /* spray torn off the crest, and thrown up the rock when it lands */
        glow(g, X(0.15), Y(1) - sz * 0.05, sz * (0.35 + 0.35 * hit), "200,226,230", k * (0.12 + 0.3 * hit)); glow(g, X(0.36), Y(0.3), sz * (0.2 + 0.4 * hit), "200,226,230", 0.4 * k * hit);
        for (const p of SP) { const f = (t * (0.3 + 0.25 * p[1]) + p[2]) % 1, src = p[0] > 0.5 ? [X((0.25 * p[3] / TAU) * c), Y(1.0 - 0.14 * Math.pow(p[3] / TAU, 2))] : T[Math.round(N * (0.62 + 0.38 * p[0] * 2))], vx = sz * (0.1 + 0.55 * p[1]) * (0.5 + up), vy = sz * (0.12 + 0.5 * p[0] * (0.4 + hit)), x = src[0] + f * vx, y = src[1] - Math.sin(f * Math.PI * 0.85) * vy + f * f * sz * 0.12, r = Math.max(1, sz * 0.006 * (1 + 2 * p[2])) * (1 - 0.5 * f); g.fillStyle = "rgba(226,240,240," + 0.7 * k * (1 - f) * (0.4 + 0.6 * up) + ")"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
        /* white water at its foot */
        for (let j = 0; j < 6; j++) { const x = bx - sz * 1.4 + j * sz * 0.36, b = 0.5 + 0.5 * Math.sin(t * 1.4 + j * 2.1); glow(g, x, y0 + 4, sz * (0.12 + 0.1 * b), "190,220,222", 0.22 * k * b); } }
      g.globalCompositeOperation = "source-over";
      /* the bird-catchers' boat */
      if (s.sail) { const bx = W * (0.2 + 0.1 * Math.sin(t * 0.05)), by = y0 + H * 0.03 + Math.sin(t * 0.9) * 2, u = Math.min(W * 0.05, H * 0.03); g.globalAlpha = s.sail; g.fillStyle = "#030607"; g.beginPath(); g.moveTo(bx - u * 1.3, by - u * 0.25); g.quadraticCurveTo(bx, by + u * 0.35, bx + u * 1.3, by - u * 0.25); g.fill(); g.fillRect(bx - u * 0.04, by - u * 2.3, u * 0.08, u * 2.1); g.fillStyle = "rgba(150,150,138,.8)"; g.beginPath(); g.moveTo(bx + u * 0.1, by - u * 2.2); g.quadraticCurveTo(bx + u * 1.3, by - u * 1.4, bx + u * 1.0, by - u * 0.45); g.lineTo(bx + u * 0.1, by - u * 0.45); g.fill(); g.globalAlpha = 1; }
      const lant = (x, y, r, a) => { g.globalCompositeOperation = "lighter"; const f = 0.88 + 0.12 * Math.sin(t * 7) * Math.sin(t * 3.1); glow(g, x, y, r, "255,176,96", 0.34 * a * f); glow(g, x, y, r * 0.05, "255,236,200", a); g.globalCompositeOperation = "source-over"; };
      const view = (a, f) => { if (a > 0.01) { g.save(); g.globalAlpha = a; g.fillStyle = "#05070a"; g.fillRect(0, 0, W, H); f(); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; } };
      /* the steps up from the landing, in daylight */
      view(s.climb || 0, () => {
        const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "#5d727c"); q.addColorStop(1, "#2a3940"); g.fillStyle = q; g.fillRect(0, 0, W, H);
        g.fillStyle = "#0c1215"; g.beginPath(); g.moveTo(0, H * 0.41); g.lineTo(W * 0.2, H * 0.29); g.lineTo(W * 0.42, H * 0.27); g.lineTo(W * 0.6, H * 0.195); g.lineTo(W, H * 0.195); g.lineTo(W, H); g.lineTo(0, H); g.fill();
        g.fillStyle = "#12191d"; g.beginPath(); g.moveTo(0, H * 0.62); g.lineTo(W * 0.5, H * 0.5); g.lineTo(W, H * 0.58); g.lineTo(W, H); g.lineTo(0, H); g.fill();
        const tx = W * 0.8, ty = H * 0.197, lu = W * 0.02; g.fillStyle = "#0a0f12"; g.beginPath(); g.moveTo(tx - lu * 0.9, ty); g.lineTo(tx - lu * 0.6, ty - lu * 4.6); g.lineTo(tx + lu * 0.6, ty - lu * 4.6); g.lineTo(tx + lu * 0.9, ty); g.fill(); g.fillRect(tx - lu * 0.95, ty - lu * 4.75, lu * 1.9, lu * 0.22); g.fillRect(tx - lu * 0.5, ty - lu * 5.6, lu, lu * 0.9); g.beginPath(); g.moveTo(tx - lu * 0.62, ty - lu * 5.55); g.quadraticCurveTo(tx, ty - lu * 6.6, tx + lu * 0.62, ty - lu * 5.55); g.fill(); g.fillStyle = "rgba(150,166,170,.35)"; g.fillRect(tx - lu * 0.36, ty - lu * 5.45, lu * 0.72, lu * 0.62);
        g.fillStyle = "#0a0f12"; g.beginPath(); g.moveTo(tx - lu * 6, ty); g.lineTo(tx - lu * 6, ty - lu * 1.1); g.lineTo(tx - lu * 4.3, ty - lu * 1.9); g.lineTo(tx - lu * 2.6, ty - lu * 1.1); g.lineTo(tx - lu * 1.2, ty - lu * 1.1); g.lineTo(tx - lu * 1.2, ty); g.fill(); g.fillRect(tx - lu * 5.5, ty - lu * 2.2, lu * 0.35, lu * 0.9);
        const P = [[0.1, 0.97], [0.82, 0.86], [0.2, 0.72], [0.78, 0.4], [0.36, 0.31], [0.72, 0.2]];
        g.strokeStyle = "rgba(176,186,184,.55)"; g.lineWidth = Math.max(2, W * 0.008); g.lineJoin = "round"; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0] * W, p[1] * H) : g.moveTo(p[0] * W, p[1] * H)); g.stroke();
        g.strokeStyle = "rgba(20,26,28,.9)"; g.lineWidth = 1; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 14; k++) { const x = P[i][0] + (P[i + 1][0] - P[i][0]) * k / 14, y = P[i][1] + (P[i + 1][1] - P[i][1]) * k / 14; g.beginPath(); g.moveTo(x * W, y * H - W * 0.006); g.lineTo(x * W, y * H + W * 0.006); g.stroke(); }
        const k = ((t * 0.02) % 1) * (P.length - 1), i = Math.min(P.length - 2, k | 0), f = k - i, mx = (P[i][0] + (P[i + 1][0] - P[i][0]) * f) * W, my = (P[i][1] + (P[i + 1][1] - P[i][1]) * f) * H, u = H * 0.011 * (1.5 - my / H * 0.7 + 0.4);
        g.fillStyle = "#000"; g.beginPath(); g.ellipse(mx, my - u * 1.5, u * 0.5, u * 1.5, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(mx, my - u * 3.4, u * 0.42, 0, TAU); g.fill();
        g.strokeStyle = "rgba(190,214,216,.35)"; g.lineWidth = 1.5; for (let j = 0; j < 3; j++) { g.beginPath(); for (let x = 0; x <= W; x += W / 30) { const y = H * (0.955 + j * 0.016) + Math.sin(x / W * 12 + t * (0.8 + j * 0.2) + j) * H * 0.004; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      });
      /* the kitchen */
      view(s.kitchen || 0, () => {
        g.fillStyle = "#090c10"; g.fillRect(0, 0, W, H * 0.74); g.fillStyle = "#030405"; g.fillRect(0, H * 0.74, W, H);
        const wq = g.createLinearGradient(0, H * 0.09, 0, H * 0.25); wq.addColorStop(0, "#22343f"); wq.addColorStop(1, "#131f27"); g.fillStyle = wq; g.fillRect(W * 0.1, H * 0.09, W * 0.26, H * 0.16); g.strokeStyle = "#05070a"; g.lineWidth = 3; g.strokeRect(W * 0.1, H * 0.09, W * 0.26, H * 0.16); g.beginPath(); g.moveTo(W * 0.23, H * 0.09); g.lineTo(W * 0.23, H * 0.25); g.moveTo(W * 0.1, H * 0.17); g.lineTo(W * 0.36, H * 0.17); g.stroke();
        const cx2 = W * 0.66, cy = H * 0.135, r = H * 0.045; g.fillStyle = "#1a130d"; g.fillRect(cx2 - r * 0.5, cy, r, r * 3); g.beginPath(); g.arc(cx2, cy, r * 1.15, 0, TAU); g.fill(); g.fillStyle = "rgba(204,198,172,.62)"; g.beginPath(); g.arc(cx2, cy, r, 0, TAU); g.fill(); g.strokeStyle = "#0a0a0a"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx2, cy); g.lineTo(cx2 + r * 0.45, cy - r * 0.25); g.moveTo(cx2, cy); g.lineTo(cx2 - r * 0.2, cy + r * 0.72); g.stroke(); g.strokeStyle = "rgba(160,130,70,.6)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx2, cy + r * 1.15); g.lineTo(cx2, cy + r * 2.5); g.stroke(); g.fillStyle = "rgba(170,140,76,.7)"; g.beginPath(); g.arc(cx2, cy + r * 2.5, r * 0.2, 0, TAU); g.fill();
        g.fillStyle = "#1a130d"; g.fillRect(W * 0.08, H * 0.8, W * 0.5, H * 0.012); g.fillRect(W * 0.11, H * 0.8, W * 0.016, H * 0.2); g.fillRect(W * 0.53, H * 0.8, W * 0.016, H * 0.2);
        g.fillStyle = "#0b0d10"; g.fillRect(W * 0.66, H * 0.77, W * 0.3, H * 0.23); g.fillStyle = "#000"; g.fillRect(W * 0.71, H * 0.83, W * 0.2, H * 0.1); g.fillStyle = "rgba(120,120,118,.5)"; g.beginPath(); g.ellipse(W * 0.81, H * 0.93, W * 0.07, H * 0.012, 0, 0, TAU); g.fill();
        g.strokeStyle = "#1a130d"; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.62, H * 0.755); g.lineTo(W * 0.98, H * 0.755); g.stroke(); for (let i = 0; i < 3; i++) { const px = W * (0.7 + i * 0.1); g.fillStyle = "rgba(150,112,70,.55)"; g.beginPath(); g.ellipse(px, H * 0.745, W * 0.035, H * 0.008, 0, 0, TAU); g.fill(); g.fillRect(px - W * 0.03, H * 0.728, W * 0.06, H * 0.017); }
        lant(W * (0.32 + 0.05 * Math.sin(t * 0.35)), H * 0.775, H * 0.42, 1);
      });
      /* the lamp room, and the slate */
      view(s.lens || 0, () => {
        g.fillStyle = "#080b0e"; g.fillRect(0, 0, W, H);
        for (const x of [0.03, 0.8]) { g.fillStyle = "rgba(140,144,132,.3)"; g.fillRect(W * x, H * 0.07, W * 0.17, H * 0.25); g.strokeStyle = "rgba(8,10,12,.8)"; g.lineWidth = 1; for (let i = 1; i < 14; i++) { g.beginPath(); g.moveTo(W * x, H * (0.07 + i * 0.018)); g.lineTo(W * (x + 0.17), H * (0.07 + i * 0.018)); g.stroke(); } }
        const lx = W * 0.5, ly = H * 0.18; g.fillStyle = "#14100a"; g.beginPath(); g.moveTo(lx - W * 0.1, H * 0.3); g.lineTo(lx + W * 0.1, H * 0.3); g.lineTo(lx + W * 0.14, H * 0.345); g.lineTo(lx - W * 0.14, H * 0.345); g.fill();
        g.strokeStyle = "rgba(150,196,196,.4)"; g.lineWidth = 1.3; for (let i = 1; i <= 6; i++) { g.beginPath(); g.ellipse(lx, ly, W * 0.035 * i, H * 0.02 * i, 0, 0, TAU); g.stroke(); } for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(lx + i * W * 0.06, ly - H * 0.11); g.lineTo(lx + i * W * 0.06, ly + H * 0.11); g.stroke(); } g.globalCompositeOperation = "lighter"; glow(g, lx - W * 0.05, ly - H * 0.03, H * 0.06, "150,196,196", 0.14 + 0.05 * Math.sin(t * 0.6)); g.globalCompositeOperation = "source-over";
        g.fillStyle = "#0c1013"; g.fillRect(W * 0.2, H * 0.79, W * 0.6, H * 0.15); g.strokeStyle = "rgba(126,94,60,.75)"; g.lineWidth = 4; g.strokeRect(W * 0.2, H * 0.79, W * 0.6, H * 0.15);
        g.strokeStyle = "rgba(214,214,204,.55)"; g.lineWidth = 1.4; const R = rng(15); for (let r = 0; r < 4; r++) for (let x = 0.24; x < 0.74; ) { const w = 0.02 + R() * 0.05; g.beginPath(); g.moveTo(W * x, H * (0.815 + r * 0.03)); g.quadraticCurveTo(W * (x + w / 2), H * (0.815 + r * 0.03 + (R() - 0.5) * 0.012), W * (x + w), H * (0.815 + r * 0.03)); g.stroke(); x += w + 0.012 + R() * 0.02; if (r === 3 && x > 0.5) break; }
        lant(W * (0.74 + 0.03 * Math.sin(t * 0.3)), H * 0.72, H * 0.4, 1);
      });
      /* three pegs, and one coat */
      view(s.pegs || 0, () => {
        g.fillStyle = "#090c10"; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(118,88,58,.75)"; g.fillRect(W * 0.08, H * 0.105, W * 0.84, H * 0.012);
        for (const x of [0.25, 0.5, 0.75]) { g.fillStyle = "rgba(150,116,76,.85)"; g.fillRect(W * x - 3, H * 0.117, 6, H * 0.02); g.beginPath(); g.arc(W * x, H * 0.14, 5, 0, TAU); g.fill(); }
        const x = W * 0.75, y = H * 0.142, u = W * 0.1, sw = Math.sin(t * 0.5) * u * 0.02; g.fillStyle = "#28323c"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - u * 0.9, y + u * 0.2, x - u * 1.05, y + u * 0.7); g.lineTo(x - u * 1.25 + sw, y + u * 2.5); g.lineTo(x - u * 0.85 + sw, y + u * 2.55); g.lineTo(x - u * 0.8 + sw, y + u * 3.6); g.lineTo(x + u * 0.8 + sw, y + u * 3.6); g.lineTo(x + u * 0.85 + sw, y + u * 2.55); g.lineTo(x + u * 1.25 + sw, y + u * 2.5); g.lineTo(x + u * 1.05, y + u * 0.7); g.quadraticCurveTo(x + u * 0.9, y + u * 0.2, x, y); g.fill(); g.strokeStyle = "rgba(10,14,18,.9)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + u * 0.3); g.lineTo(x + sw, y + u * 3.6); g.stroke();
        g.strokeStyle = "rgba(20,26,30,.9)"; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, H * (0.8 + i * 0.04)); g.lineTo(W, H * (0.8 + i * 0.04)); g.stroke(); }
        lant(W * (0.4 + 0.04 * Math.sin(t * 0.33)), H * 0.3, H * 0.45, 1);
      });
    }
    return { size, draw };
  }

  /* ---------- the inside of a church in a thunderstorm ---------- */
  function church(cv) {
    const g = cv.getContext("2d"); let W, H; const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    function size(w, h) { W = w; H = h; }
    function draw(s, t) {
      const storm = s.storm || 0, dog = s.dog || 0, cand = s.candles == null ? 1 : s.candles, folk = s.folk == null ? 1 : s.folk, k = Math.floor(t * 1.3), fr = t * 1.3 - k;
      let fl = hash(k) < storm * 0.55 ? Math.exp(-fr * 4.5) * (0.5 + 0.5 * Math.pow(Math.sin(fr * 34), 2)) : 0; fl = Math.max(fl, s.flash || 0);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.fillStyle = "#020304"; g.fillRect(0, 0, W, H);
      const cx = W * 0.5, ww = Math.min(W * 0.17, H * 0.1), wt = H * 0.17, wb = H * 0.47, hz = H * 0.53, day = s.day || 0;
      /* the east window */
      const arch = () => { g.beginPath(); g.moveTo(cx - ww, wb); g.lineTo(cx - ww, wt + ww * 1.1); g.quadraticCurveTo(cx - ww * 0.95, wt + ww * 0.15, cx, wt - ww * 0.25); g.quadraticCurveTo(cx + ww * 0.95, wt + ww * 0.15, cx + ww, wt + ww * 1.1); g.lineTo(cx + ww, wb); g.closePath(); };
      const wa = 0.16 + 0.3 * day + 0.84 * fl, q = g.createLinearGradient(0, wt, 0, wb); q.addColorStop(0, "rgba(" + (60 + 150 * fl | 0) + "," + (84 + 140 * fl | 0) + "," + (120 + 135 * fl | 0) + "," + wa + ")"); q.addColorStop(1, "rgba(" + (34 + 150 * fl | 0) + "," + (46 + 150 * fl | 0) + "," + (70 + 160 * fl | 0) + "," + wa * 0.8 + ")"); g.fillStyle = q; arch(); g.fill();
      g.strokeStyle = "#020304"; g.lineWidth = Math.max(2, ww * 0.07); for (const d of [-0.34, 0.34]) { g.beginPath(); g.moveTo(cx + d * ww, wb); g.lineTo(cx + d * ww, wt + ww * 0.5); g.stroke(); } g.beginPath(); g.arc(cx, wt + ww * 0.55, ww * 0.3, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(cx - ww, wt + ww * 1.5); g.lineTo(cx + ww, wt + ww * 1.5); g.stroke();
      if (storm > 0.05) { g.strokeStyle = "rgba(190,210,235," + (0.1 + 0.3 * fl) * storm + ")"; g.lineWidth = 1; g.save(); arch(); g.clip(); for (let i = 0; i < 26; i++) { const x = cx - ww + hash(i + 3) * ww * 2.2, y = wt + ((hash(i * 7) + t * (1.4 + hash(i) * 0.8)) % 1) * (wb - wt); g.beginPath(); g.moveTo(x, y); g.lineTo(x - ww * 0.05, y + ww * 0.22); g.stroke(); } g.restore(); }
      g.globalCompositeOperation = "lighter"; glow(g, cx, (wt + wb) / 2, H * 0.4, "150,180,230", 0.1 + 0.5 * fl);
      /* the floor, and the light that falls on it */
      const fq = g.createLinearGradient(0, hz, 0, H); fq.addColorStop(0, "rgba(120,150,200," + (0.03 + 0.34 * fl) + ")"); fq.addColorStop(1, "rgba(120,150,200," + (0.01 + 0.1 * fl) + ")"); g.fillStyle = fq; g.beginPath(); g.moveTo(cx - ww * 1.2, hz); g.lineTo(cx + ww * 1.2, hz); g.lineTo(cx + W * 0.42, H); g.lineTo(cx - W * 0.42, H); g.fill();
      g.globalCompositeOperation = "source-over";
      /* pillars, the far ones first */
      for (let i = 0; i < 5; i++) { const z = i / 4, zz = Math.pow(z, 1.5), off = ww * 1.7 + (W * 0.56 - ww * 1.7) * zz, pw = W * (0.028 + 0.1 * zz), top = H * (0.3 - 0.32 * zz), bot = hz + (H - hz) * (0.04 + 1.1 * zz), c = 5 + (fl * 46 * (1 - z * 0.6)) | 0; for (const d of [-1, 1]) { const x = cx + d * off, pq = g.createLinearGradient(x - d * pw / 2, 0, x + d * pw / 2, 0); pq.addColorStop(0, "rgb(" + (c + 4) + "," + (c + 7) + "," + (c + 12) + ")"); pq.addColorStop(1, "rgb(2,3,4)"); g.fillStyle = pq; g.fillRect(x - pw / 2, top, pw, bot - top); g.fillStyle = "#020304"; g.beginPath(); g.moveTo(x - d * pw / 2, top); g.quadraticCurveTo(x - d * pw * 0.5, top - H * 0.16 * (0.4 + zz), x - d * (pw * 0.5 + off * 0.5), top - H * 0.2 * (0.4 + zz)); g.lineTo(x + d * W, top - H * 0.2); g.lineTo(x + d * W, top); g.fill(); } }
      /* the people, on their knees on either side of the aisle */
      if (folk > 0.01) { g.fillStyle = "#010102"; g.globalAlpha = folk; for (let r = 0; r < 5; r++) { const z = Math.pow(r / 5, 1.4), y = hz + (H - hz) * (0.1 + 0.8 * z), hr = H * (0.008 + 0.017 * z), gap = ww * 0.75 + W * 0.2 * z; for (const d of [-1, 1]) for (let n = 0; n < 4; n++) { const x = cx + d * (gap + n * hr * 3.4 + hash(r * 9 + n) * hr), bob = Math.sin(t * 0.6 + r + n) * hr * 0.06; g.beginPath(); g.arc(x, y - hr * 1.9 + bob, hr * 0.78, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - hr * 1.7, y + hr * 2.2); g.lineTo(x - hr * 1.6, y - hr * 0.6); g.quadraticCurveTo(x, y - hr * 2.1, x + hr * 1.6, y - hr * 0.6); g.lineTo(x + hr * 1.7, y + hr * 2.2); g.fill(); } } g.globalAlpha = 1; }
      /* two candles on the altar */
      if (cand > 0.01) { g.globalCompositeOperation = "lighter"; for (const d of [-0.6, 0.6]) { const f = 0.8 + 0.2 * Math.sin(t * 9 + d * 5) * Math.sin(t * 5.3); glow(g, cx + d * ww, wb + H * 0.02, H * 0.07, "255,180,90", 0.55 * cand * f); glow(g, cx + d * ww, wb + H * 0.02, H * 0.008, "255,236,190", cand); } g.globalCompositeOperation = "source-over"; }
      /* the dog, coming down the middle */
      if (dog > 0.01) { const z = Math.pow(clamp(dog, 0, 1), 1.5), u = H * (0.022 + 0.2 * z), x = cx + Math.sin(t * 2.3) * u * 0.08, y = hz + (H - hz) * (0.06 + 0.62 * z) - Math.abs(Math.sin(t * 8)) * u * 0.09, a = clamp(dog * 3, 0, 1);
        g.globalAlpha = a; g.fillStyle = "#000"; const st = Math.sin(t * 8) * u * 0.07;
        g.beginPath(); g.moveTo(x - u * 0.34, y + u * 0.1); g.quadraticCurveTo(x - u * 0.4, y - u * 0.52, x, y - u * 0.6); g.quadraticCurveTo(x + u * 0.4, y - u * 0.52, x + u * 0.34, y + u * 0.1); g.quadraticCurveTo(x, y + u * 0.3, x - u * 0.34, y + u * 0.1); g.fill();
        for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * u * 0.33, y - u * 0.1); g.lineTo(x + d * u * 0.3 + d * st, y + u * 0.95); g.lineTo(x + d * u * 0.17 + d * st, y + u * 0.95); g.lineTo(x + d * u * 0.14, y + u * 0.1); g.fill(); }
        const hy = y - u * 0.3; g.beginPath(); g.moveTo(x - u * 0.2, hy - u * 0.2); g.quadraticCurveTo(x, hy - u * 0.3, x + u * 0.2, hy - u * 0.2); g.lineTo(x + u * 0.11, hy + u * 0.22); g.quadraticCurveTo(x, hy + u * 0.36, x - u * 0.11, hy + u * 0.22); g.fill();
        for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * u * 0.07, hy - u * 0.22); g.lineTo(x + d * u * 0.2, hy - u * 0.52); g.lineTo(x + d * u * 0.22, hy - u * 0.14); g.fill(); }
        if (fl > 0.05) { g.strokeStyle = "rgba(170,195,235," + 0.5 * fl + ")"; g.lineWidth = Math.max(1, u * 0.02); g.beginPath(); g.moveTo(x - u * 0.36, y - u * 0.2); g.quadraticCurveTo(x - u * 0.36, y - u * 0.52, x, y - u * 0.6); g.quadraticCurveTo(x + u * 0.36, y - u * 0.52, x + u * 0.36, y - u * 0.2); g.stroke(); }
        g.globalCompositeOperation = "lighter"; const ea = a * (s.eyes == null ? 1 : s.eyes) * (1 - 0.6 * fl) * ((t * 0.19) % 1 < 0.03 ? 0 : 1); for (const d of [-1, 1]) { glow(g, x + d * u * 0.085, hy - u * 0.04, u * 0.1, "255,84,40", 0.8 * ea); glow(g, x + d * u * 0.085, hy - u * 0.04, u * 0.022, "255,226,190", ea); }
        g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; }
      if (fl > 0.01) { g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(170,195,240," + 0.07 * fl + ")"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over"; }
    }
    return { size, draw };
  }

  /* ---------- a ridge at night, with two armies in the air over it ---------- */
  function ridge(cv) {
    const g = cv.getContext("2d"); let W, H, ST, A, C, land; const hash = (n) => { const x = Math.sin(n * 78.233) * 43758.5453; return x - Math.floor(x); };
    function size(w, h) {
      W = w; H = h; ST = stars(W, H * 0.7, 260, 31); const R = rng(1642);
      A = [0, 1].map(() => Array.from({ length: 110 }, (_, i) => { const row = i % 5, col = (i / 5) | 0; return [(col + 0.5 + (R() - 0.5) * 0.5) / 22, (row + 0.5 + (R() - 0.5) * 0.3) / 5, 0.62 + row * 0.13, R() * TAU, R() < 0.07 ? 2 : (row === 4 && R() < 0.3) ? 1 : 0, (R() - 0.5) * 0.6]; }));
      C = Array.from({ length: 17 }, (_, i) => [i < 3 ? 0.16 + i * 0.07 : 0.05 + R() * 0.9, 0.86 + R() * 0.09, 0.8 + R() * 0.5, R() < 0.4]);
      let c; [land, c] = off(W, H); const hz = H * 0.72, top = (x) => hz - H * (0.045 + 0.03 * Math.sin(x / W * 2.6 + 0.4) + 0.006 * Math.sin(x / W * 23) + 0.005 * Math.max(0, Math.sin(x / W * 61)));
      c.fillStyle = "#070b0f"; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += W / 90) c.lineTo(x, top(x)); c.lineTo(W, H); c.fill();
      const q = c.createLinearGradient(0, hz, 0, H); q.addColorStop(0, "#05080a"); q.addColorStop(1, "#020304"); c.fillStyle = q; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += W / 40) c.lineTo(x, hz + H * (0.03 + 0.012 * Math.sin(x / W * 4 + 2))); c.lineTo(W, H); c.fill();
      c.strokeStyle = "rgba(20,28,34,.9)"; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, hz + H * (0.07 + i * 0.045)); c.quadraticCurveTo(W * 0.5, hz + H * (0.05 + i * 0.05), W, hz + H * (0.085 + i * 0.04)); c.stroke(); }
    }
    function draw(s, t) {
      const army = s.army || 0, fight = s.fight || 0, crowd = s.crowd || 0, dawn = s.dawn || 0, near = s.near || 0, hz = H * 0.72;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      const sk = g.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, "#03050a"); sk.addColorStop(0.75, "#0b131d"); sk.addColorStop(1, dawn > 0.3 ? "#2a2630" : "#131f2b"); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      g.globalAlpha = (1 - 0.55 * army) * (1 - 0.7 * dawn); g.drawImage(ST, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "lighter";
      if (dawn > 0.01) glow(g, W * 0.82, hz, H * 0.5, "210,130,96", 0.3 * dawn);
      if (army > 0.01) {
        const y1 = H * (0.14 + 0.05 * near), bh = H * (0.3 + 0.08 * near), sway = Math.sin(t * 0.18) * W * 0.012, close = W * 0.05 * fight;
        g.save(); g.translate(W * 0.5, y1 + bh * 0.5); g.scale(2.2, 1); glow(g, 0, 0, bh * 1.0, "120,140,160", 0.3 * army); g.restore();
        for (let side = 0; side < 2; side++) for (const m of A[side]) {
          const dir = side ? -1 : 1, x = (side ? W * 0.98 - m[0] * W * 0.44 : W * 0.02 + m[0] * W * 0.44) + dir * (sway + close) + Math.sin(t * 0.5 + m[3]) * 3, y = y1 + m[1] * bh + Math.sin(t * 0.7 + m[3]) * 2, u = H * 0.0058 * m[2] * (1 + 0.5 * near), a = army * (0.1 + 0.16 * m[2]) * (0.6 + 0.4 * Math.sin(t * 0.9 + m[3] * 3)), col = side ? "196,208,188" : "206,196,204";
          g.fillStyle = "rgba(" + col + "," + a + ")"; g.strokeStyle = g.fillStyle; g.lineWidth = Math.max(1, u * 0.22);
          if (m[4] === 1) { g.beginPath(); g.ellipse(x, y - u * 1.5, u * 1.6, u * 0.75, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + dir * u * 1.2, y - u * 1.9); g.lineTo(x + dir * u * 2.3, y - u * 3.1); g.lineTo(x + dir * u * 2.8, y - u * 2.6); g.lineTo(x + dir * u * 1.5, y - u * 1.2); g.fill(); g.beginPath(); g.moveTo(x - u * 1.2, y - u * 1.2); g.lineTo(x - u * 1.5, y + u * 0.3); g.moveTo(x + u * 1.1, y - u * 1.2); g.lineTo(x + u * 1.5, y + u * 0.3); g.stroke(); g.fillRect(x - u * 0.25, y - u * 3.6, u * 0.5, u * 1.8); g.beginPath(); g.arc(x, y - u * 4, u * 0.36, 0, TAU); g.fill(); }
          else { g.fillRect(x - u * 0.28, y - u * 2.2, u * 0.56, u * 2.2); g.beginPath(); g.arc(x, y - u * 2.65, u * 0.36, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + dir * u * 0.4, y - u * 0.4); g.lineTo(x + dir * u * (0.4 + m[5] + 1.2 * fight), y - u * (m[4] === 2 ? 7.5 : 5.2)); g.stroke(); if (m[4] === 2) { const fw = Math.sin(t * 2.2 + m[3]) * u * 0.5; g.fillStyle = "rgba(" + (side ? "150,170,210" : "214,150,130") + "," + a * 1.5 + ")"; g.beginPath(); g.moveTo(x + dir * u * 0.4, y - u * 7.5); g.lineTo(x + dir * u * 0.4 - dir * u * 2.8, y - u * 7 + fw); g.lineTo(x + dir * u * 0.4 - dir * u * 2.6, y - u * 5.6 + fw); g.lineTo(x + dir * u * 0.4, y - u * 5.8); g.fill(); } }
        }
        if (fight > 0.01) {
          for (let i = 0; i < 7; i++) { const kk = Math.floor(t * 9) * 13 + i; if (hash(kk) < fight * 0.42) glow(g, W * (0.28 + 0.44 * hash(kk + 0.3)), y1 + bh * hash(kk + 0.7), H * 0.035, "255,226,170", 0.85 * army); }
          for (let i = 0; i < 2; i++) { const tt = t * 0.55 + i * 0.5, kk = Math.floor(tt) * 7 + i * 3, fr = tt - Math.floor(tt); if (hash(kk + 0.11) < fight * 0.8) { const x = W * (0.15 + 0.7 * hash(kk + 0.5)), y = y1 + bh * (0.5 + 0.45 * hash(kk + 0.9)), a = Math.exp(-fr * 5) * army; glow(g, x, y, H * 0.2, "255,170,110", 0.6 * a); glow(g, x, y, H * 0.03, "255,240,210", a); } }
          g.save(); g.translate(W * 0.5, y1 + bh * 0.55); g.scale(1.6, 1); glow(g, 0, 0, bh * 0.6, "150,150,150", 0.12 * fight * army); g.restore();
        }
        const fq = g.createLinearGradient(0, hz, 0, H); fq.addColorStop(0, "rgba(140,160,180," + 0.09 * army + ")"); fq.addColorStop(1, "rgba(140,160,180,0)"); g.fillStyle = fq; g.fillRect(0, hz - H * 0.08, W, H);
      }
      g.globalCompositeOperation = "source-over"; g.drawImage(land, 0, 0);
      /* the people watching, from behind */
      C.forEach((c, i) => { if (i >= 3 && (i - 3) / 14 >= crowd) return; const x = W * c[0], y = H * c[1], u = H * 0.017 * c[2] * (0.7 + (c[1] - 0.86) * 5); g.fillStyle = "#000"; g.beginPath(); g.ellipse(x, y, u * 0.62, u * 1.5, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(x, y - u * 1.85, u * 0.42, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - u * 0.62, y); g.lineTo(x - u * 0.8, y + u * 3.2); g.lineTo(x + u * 0.8, y + u * 3.2); g.lineTo(x + u * 0.62, y); g.fill();
        if (i < 3) { g.strokeStyle = "#000"; g.lineWidth = Math.max(1, u * 0.12); g.beginPath(); g.moveTo(x + u * 0.9, y + u * 1.5); g.lineTo(x + u * 0.9, y - u * 2.8); g.quadraticCurveTo(x + u * 0.9, y - u * 3.4, x + u * 0.5, y - u * 3.2); g.stroke(); }
        else if (c[3] && s.lamps) { g.globalCompositeOperation = "lighter"; glow(g, x + u * 0.9, y + u * 0.3, u * 3, "255,176,90", 0.5 * s.lamps * (0.85 + 0.15 * Math.sin(t * 6 + i))); glow(g, x + u * 0.9, y + u * 0.3, u * 0.3, "255,230,180", s.lamps); g.globalCompositeOperation = "source-over"; } });
    }
    return { size, draw };
  }
  /* ---------- a wood at night with a road through it, seen from the side. Everything travels: the bus heads left, so the wood goes by to the right ---------- */
  function road(cv) {
    const g = cv.getContext("2d"); let W, H, ST, cx, L, hz, gy, far, mid, near, TW, S = 0, lt = 0, rid = 0;
    const poly = (c, col, p) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
    const nz = (t, k) => Math.sin(t * 1.7 + k) * 0.5 + Math.sin(t * 2.9 + k * 2.3) * 0.3 + Math.sin(t * 5.3 + k * 1.1) * 0.2;
    const lg = (c, y0, y1, st) => { const q = c.createLinearGradient(0, y0, 0, y1); st.forEach(([k, v]) => q.addColorStop(k, v)); return q; };
    /* bare trees, grown a branch at a time */
    function wood(seed, n, lo, hi, col, foot, thick, bush) {
      const [c, k] = off(TW, H), R = rng(seed); k.strokeStyle = k.fillStyle = col; k.lineCap = "round";
      const grow = (x, y, a, len, w, d) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len, bend = (R() - 0.5) * len * 0.3; for (const o of [0, -TW, TW]) { k.lineWidth = Math.max(0.6, w); k.beginPath(); k.moveTo(x + o, y); k.quadraticCurveTo((x + x2) / 2 + bend + o, (y + y2) / 2, x2 + o, y2); k.stroke(); } if (d <= 0 || len < 4) return; const m = d > 3 ? 2 : 2 + (R() * 2 | 0); for (let i = 0; i < m; i++) grow(x2, y2, a + (R() - 0.5) * 1.35 + (i - (m - 1) / 2) * 0.5, len * (0.62 + R() * 0.24), w * 0.64, d - 1); };
      for (let i = 0; i < n; i++) { const x = (i + 0.2 + R() * 0.6) / n * TW, h = (lo + R() * (hi - lo)) * H; grow(x, foot + 4, -Math.PI / 2 + (R() - 0.5) * 0.16, h * 0.34, h * thick, 6); }
      if (bush) for (let i = 0; i < 90; i++) { const x = R() * TW, r = H * bush * (0.4 + R()); for (const o of [0, -TW, TW]) { k.beginPath(); k.ellipse(x + o, foot + r * 0.35, r * 1.5, r, 0, 0, TAU); k.fill(); } }
      return c;
    }
    function size(w, h) {
      W = w; H = h; TW = Math.ceil(Math.max(W * 1.5, H * 0.9)); cx = W * (W > H ? 0.64 : 0.5); L = Math.min(W * 0.94, H * 0.72) * (W > H ? 0.92 : 1); hz = H * 0.6; gy = H * 0.665; ST = stars(W, H * 0.6, 150, 31);
      far = wood(7, 17, 0.2, 0.33, "#17222a", hz, 0.016, 0.02); mid = wood(19, 9, 0.36, 0.54, "#0c1418", H * 0.632, 0.02, 0.022); near = wood(43, 2, 0.95, 1.15, "#030506", H * 0.9, 0.03, 0.05);
    }
    /* she is drawn very small and enlarged, so that she has no edges. x and y are where her feet are */
    function lady(c, x, y, h, a, t, sit) {
      if (a < 0.01) return; const [b, q] = lady.b || (lady.b = off(64, 110)), sw = Math.sin(t * 0.8) * 0.9; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, 64, 110); q.setTransform(1, 0, 0, 1, 34, 106);
      q.fillStyle = lg(q, -98, 0, [[0, "rgba(138,152,162,.86)"], [0.3, "rgba(112,126,138,.86)"], [0.65, "rgba(82,96,108,.62)"], [1, "rgba(60,74,86,0)"]]);
      q.beginPath(); q.moveTo(-9, -95); q.bezierCurveTo(-2, -101, 6, -96, 7, -87); q.bezierCurveTo(12, -78, 13, -58, 14, -40); q.bezierCurveTo(16, -22, 17 + sw, -8, 18 + sw, 0); q.lineTo(-15 + sw, 0); q.bezierCurveTo(-13, -22, -12, -44, -10, -60); q.bezierCurveTo(-13, -70, -13, -76, -10, -80); q.bezierCurveTo(-14, -85, -13, -92, -9, -95); q.fill();
      { const f = q.createRadialGradient(-7.5, -86, 0, -7.5, -86, 7); f.addColorStop(0, "rgba(0,0,0,.92)"); f.addColorStop(0.55, "rgba(0,0,0,.6)"); f.addColorStop(1, "rgba(0,0,0,0)"); q.globalCompositeOperation = "destination-out"; q.fillStyle = f; q.fillRect(-16, -95, 18, 18); q.globalCompositeOperation = "source-over"; }
      const k = h / 100; c.save(); c.imageSmoothingQuality = "high"; for (const [dx, o] of [[0, 0.62], [-1.4, 0.22], [1.6, 0.2]]) { c.globalAlpha = Math.min(1, a * o * (0.85 + 0.15 * nz(t, dx))); c.drawImage(b, x + (dx - 34) * k, y - 106 * k, 64 * k, 110 * k); } c.restore();
    }
    const person = (c, x, y, h, col, cap) => { c.fillStyle = col; c.beginPath(); c.arc(x, y - h * 0.9, h * 0.085, 0, TAU); c.fill(); if (cap) { c.fillRect(x - h * 0.1, y - h * 1.0, h * 0.19, h * 0.055); c.fillRect(x - h * 0.15, y - h * 0.955, h * 0.12, h * 0.022); } c.beginPath(); c.moveTo(x - h * 0.05, y - h * 0.82); c.quadraticCurveTo(x - h * 0.15, y - h * 0.8, x - h * 0.15, y - h * 0.62); c.lineTo(x - h * 0.12, y); c.lineTo(x + h * 0.12, y); c.lineTo(x + h * 0.15, y - h * 0.62); c.quadraticCurveTo(x + h * 0.15, y - h * 0.8, x + h * 0.05, y - h * 0.82); c.fill(); };

    /* the bus is 100 long and 53 high, with its front at -50 and the open platform at the back. y is up from the road */
    const UP = Array.from({ length: 7 }, (_, i) => [-47 + i * 13.1, 11.6]), LOW = Array.from({ length: 5 }, (_, i) => [-35 + i * 13.8, 12.2]);
    /* the way she goes: from the verge on to the platform, up the stairs and along to the seat */
    const WAY = [[0, 58, 0], [0.3, 43, -7], [0.42, 44, -8], [0.72, 37, -27], [1, 11.4, -27]];
    const along = (u) => { let i = 0; while (i < WAY.length - 2 && u > WAY[i + 1][0]) i++; const a = WAY[i], b = WAY[i + 1], k = clamp((u - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
    function bus(c, s, t, o) {
      const lit = 0.93 + 0.07 * nz(t * 2.2, 1), warm = (a) => "rgba(236,190,112," + a * lit + ")";
      c.fillStyle = "rgba(0,0,0,.55)"; c.beginPath(); c.ellipse(0, 0.6, 52, 2, 0, 0, TAU); c.fill();
      /* inside, seen through the glass */
      const inside = (y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, warm(0.95)); q.addColorStop(1, "rgba(150,96,44,.9)"); return q; };
      c.fillStyle = "#1c0b0b"; c.beginPath(); c.moveTo(-48, -27); c.quadraticCurveTo(-50, -50, -45, -52.4); c.quadraticCurveTo(-42, -53.4, -36, -53.4); c.lineTo(42, -53.4); c.quadraticCurveTo(47.5, -53, 48, -47); c.lineTo(48.5, -4.5); c.lineTo(-37, -4.5); c.lineTo(-37, -27); c.fill();
      c.save(); c.beginPath(); UP.forEach(([x, w]) => c.rect(x, -45.4, w, 11.6)); LOW.forEach(([x, w]) => c.rect(x, -23.6, w, 10.6)); c.clip();
      c.fillStyle = inside(-46, -33); c.fillRect(-50, -46, 100, 13); c.fillStyle = inside(-24, -12); c.fillRect(-50, -24, 100, 12);
      c.fillStyle = "rgba(255,238,190,.9)"; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-40 + i * 13.1, -44.6, 0.62, 0, TAU); c.fill(); if (i < 5) { c.beginPath(); c.arc(-29 + i * 13.8, -23, 0.6, 0, TAU); c.fill(); } }
      /* rows of seats, and the people who were already there */
      for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? "#3a1710" : "#4a2015"; c.beginPath(); c.roundRect(-45 + i * 6.55, -38.2, 1.6, 9, 0.6); c.fill(); if (i > 1 && i < 12) { c.beginPath(); c.roundRect(-43 + i * 6.55, -16.8, 1.6, 9, 0.6); c.fill(); } }
      const sits = (x, y, z) => { c.fillStyle = "#170c0a"; c.beginPath(); c.arc(x, y, 1.45 * z, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 0.5, y + 4.7 * z, 2.7 * z, 3.6 * z, 0, 0, TAU); c.fill(); };
      sits(3.2, -40.2, 1.06); sits(-29.6, -39.8, 0.95); sits(-16.3, -40, 1); [-28, -13, 9].forEach((x, i) => sits(x, -18.6 + i * 0.25, 0.95));
      if (o.man != null) { const [x, y] = along(o.man); if (o.man > 0.72) person(c, x, y - 0.3, 14.6, "#100909", 1); }
      if (o.sat > 0.01) { c.globalCompositeOperation = "source-over"; const q = c.createRadialGradient(11.4, -38, 0.5, 11.4, -38, 8); q.addColorStop(0, "rgba(20,28,34," + 0.75 * o.sat + ")"); q.addColorStop(1, "rgba(20,28,34,0)"); c.fillStyle = q; c.fillRect(2, -47, 20, 16); lady(c, 11.6, -26.4, 15.6, o.sat, t); }
      if (o.up != null && o.up > 0.72) { const [x, y] = along(o.up); lady(c, x, y, 15.6, o.a, t); }
      c.restore();
      /* the platform at the back, open to the road, with the stairs going up from it */
      c.fillStyle = "#0a0606"; c.fillRect(35.6, -25, 11.4, 20.6); { const q = c.createLinearGradient(0, -25, 0, -5); q.addColorStop(0, warm(0.62)); q.addColorStop(1, "rgba(120,74,34,.5)"); c.fillStyle = q; c.fillRect(35.6, -25, 11.4, 20.6); }
      c.fillStyle = "#26110d"; for (let i = 0; i < 6; i++) c.fillRect(45.6 - i * 1.7, -9 - i * 2.8, 2.4, 2.9 + 0.2); c.strokeStyle = "#cbbf9a"; c.lineWidth = 0.45; c.beginPath(); c.moveTo(47.2, -5); c.lineTo(47.2, -25); c.stroke();
      if (o.man > 0.01 && o.man <= 0.72) { const [x, y] = along(Math.max(o.man, 0.3)); c.save(); c.beginPath(); c.rect(35.6, -25, 11.4, 20.6); c.clip(); person(c, x - 3, y + 1, 14.6, "#100909", 1); c.restore(); }
      if (o.up != null && o.up <= 0.72) { const [x, y] = along(o.up); if (o.up > 0.3) { c.save(); c.beginPath(); c.rect(35.6, -25, 12, 22); c.clip(); } lady(c, x, y, 15.8, o.a, t); if (o.up > 0.3) c.restore(); }
      /* panels */
      c.fillStyle = "#3b1112"; c.fillRect(-37, -12.9, 72.6, 8.6); c.fillStyle = "#45161650"; c.fillRect(-37, -12.9, 72.6, 1); c.fillStyle = "#33100f"; c.fillRect(-48, -33.6, 96, 6.4); c.fillStyle = "#8b7f62"; c.fillRect(-48.2, -27.4, 96.5, 1.6); c.fillRect(-48.6, -34.4, 97, 0.8); c.fillStyle = "#0d0707"; c.fillRect(-37, -4.8, 86, 1.1);
      for (const [x, w] of UP) { c.strokeStyle = "#1a0909"; c.lineWidth = 0.8; c.strokeRect(x, -45.4, w, 11.6); } for (const [x, w] of LOW) { c.strokeStyle = "#1a0909"; c.lineWidth = 0.8; c.strokeRect(x, -23.6, w, 10.6); }
      /* where it is going */
      c.fillStyle = "#0b0a08"; c.fillRect(34.6, -32.8, 12.6, 4.4); c.fillStyle = "rgba(244,226,176," + lit + ")"; c.font = "600 3.5px Georgia,serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("DEAL", 40.9, -30.4);
      /* the engine, out in front of the lower deck */
      poly(c, "#2f0f0f", [[-37, -4.5], [-37, -16], [-46.6, -15.2], [-48.6, -13.6], [-48.6, -4.5]]); c.fillStyle = "#6d6858"; c.fillRect(-49.3, -14.4, 1, 9.4); c.fillStyle = "#1a0909"; for (let i = 0; i < 5; i++) c.fillRect(-45 + i * 1.5, -12.6, 0.5, 5);
      c.globalCompositeOperation = "lighter"; for (const [x, w] of UP) { c.fillStyle = "rgba(255,230,170,.05)"; poly(c, "rgba(255,236,190,.07)", [[x + w * 0.2, -45.4], [x + w * 0.5, -45.4], [x + w * 0.3, -33.8], [x, -33.8]]); } c.globalCompositeOperation = "source-over";
      /* wheels */
      for (const x of [-40.5, 25]) { c.fillStyle = "#0a0607"; c.beginPath(); c.arc(x, -5, 6.1, Math.PI, 0); c.fill(); c.fillStyle = "#050505"; c.beginPath(); c.arc(x, -4.7, 4.7, 0, TAU); c.fill(); c.fillStyle = "#4a3a30"; c.beginPath(); c.arc(x, -4.7, 2.5, 0, TAU); c.fill(); c.strokeStyle = "#120c0a"; c.lineWidth = 0.6; const r = -S / (L / 100 * 4.7) * 0.9; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, -4.7); c.lineTo(x + Math.cos(r + i * Math.PI / 2) * 2.4, -4.7 + Math.sin(r + i * Math.PI / 2) * 2.4); c.stroke(); } }
      c.globalCompositeOperation = "lighter"; { const q = c.createLinearGradient(-49, 0, -135, 0); q.addColorStop(0, "rgba(255,226,160,.42)"); q.addColorStop(1, "rgba(255,226,160,0)"); c.fillStyle = q; c.beginPath(); c.moveTo(-49, -10.6); c.lineTo(-135, -20); c.lineTo(-135, 4); c.lineTo(-49, -8.6); c.fill(); } glow(c, -49.4, -9.6, 7, "255,232,176", 0.9); glow(c, 0, -34, 66, "226,150,70", 0.13 * lit); glow(c, 48.6, -8, 4, "220,30,20", 0.55); c.globalCompositeOperation = "source-over";
    }
    /* the house in the wood, with its roof gone */
    function court(c, x, y, u, a) {
      c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(u, u); c.fillStyle = "#0c141a"; const bat = (x0, x1, y0) => { for (let q = x0; q < x1 - 1; q += 5) c.fillRect(q, y0 - 3, 2.8, 3.2); };
      c.fillRect(-14, -96, 24, 120); bat(-14, 10, -96); c.fillRect(8, -112, 9, 136); bat(8, 17, -112); c.fillRect(-34, -66, 22, 90); bat(-34, -12, -66); poly(c, "#0c141a", [[14, 24], [14, -48], [40, -48], [46, -41], [60, -43], [68, -30], [84, -34], [92, -46], [104, -46], [104, 24]]); c.fillRect(100, -70, 15, 94); bat(100, 115, -70);
      c.fillStyle = "#3b4e59"; for (const [wx, wy, w, h] of [[-7, -86, 7, 11], [-7, -62, 7, 11], [-28, -52, 7, 13], [22, -38, 6, 11], [36, -38, 6, 11], [50, -34, 6, 9], [74, -24, 6, 8], [104, -58, 6, 10]]) { c.beginPath(); c.moveTo(wx, wy + h); c.lineTo(wx, wy + 3); c.quadraticCurveTo(wx + w / 2, wy - 3, wx + w, wy + 3); c.lineTo(wx + w, wy + h); c.fill(); } c.restore();
    }
    function town(c, x, y, u, a, t) {
      c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(u, u); const R = rng(5); let q = -190; while (q < 190) { const w = 22 + R() * 14, h = 40 + R() * 22; c.fillStyle = "#0d1317"; c.fillRect(q, -h, w + 0.5, h + 20); poly(c, "#0a0f13", [[q - 1, -h], [q + w / 2, -h - 11], [q + w + 1, -h]]); c.fillRect(q + w * 0.7, -h - 14, 4, 10); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const on = R() < 0.42; c.fillStyle = on ? "rgba(232,182,104," + (0.7 + 0.1 * nz(t, q + i)) + ")" : "#1a2329"; c.fillRect(q + w * (0.18 + i * 0.4), -h + 9 + j * 19, 5, 8); } q += w; }
      for (const lx of [-88, 62]) { c.fillStyle = "#07090a"; c.fillRect(lx, -58, 1.6, 78); c.fillRect(lx - 2, -61, 5.6, 4); c.globalCompositeOperation = "lighter"; glow(c, lx + 0.8, -58, 34, "240,196,120", 0.5 * a); c.globalCompositeOperation = "source-over"; } c.restore();
    }
    /* four horses and a coach, more light than anything else, and not touching the road */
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
    /* a car pulled in at the side of the road. It heads left like the bus, so the passenger is on our side */
    function car(c, x, y, u, s, t) {
      const blink = (t % 1.3) < 0.62 ? 1 : 0.06; c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.ellipse(0, 0.5, 50, 2.6, 0, 0, TAU); c.fill();
      c.fillStyle = "#141b20"; c.beginPath(); c.moveTo(-48, -8); c.quadraticCurveTo(-49, -17, -44, -19); c.lineTo(-24, -22.5); c.quadraticCurveTo(-12, -36, -2, -37.2); c.lineTo(20, -37.2); c.quadraticCurveTo(34, -36, 44, -23); c.quadraticCurveTo(49, -20, 48, -8); c.closePath(); c.fill();
      const win = () => { c.beginPath(); c.moveTo(-19, -23); c.quadraticCurveTo(-10, -33, -2, -34.4); c.lineTo(9, -34.6); c.lineTo(9, -23); c.closePath(); }; win(); c.fillStyle = "#26343b"; c.fill(); c.beginPath(); c.moveTo(12, -34.6); c.lineTo(20, -34.4); c.quadraticCurveTo(30, -32, 36, -23); c.lineTo(12, -23); c.closePath(); c.fillStyle = "#1a252b"; c.fill();
      c.save(); win(); c.clip(); c.globalCompositeOperation = "lighter"; glow(c, -14, -21, 22, "120,170,190", 0.35); c.globalCompositeOperation = "source-over"; c.fillStyle = "#0a0e10"; c.beginPath(); c.roundRect(5, -33, 4, 14, 1.5); c.fill(); c.globalAlpha = 0.75; c.beginPath(); c.arc(-3.4, -29.6, 2.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-2.8, -22, 4, 5, 0, 0, TAU); c.fill(); c.globalAlpha = 1; if (s.rider > 0.01) { const r = s.rider * (0.8 + 0.2 * nz(t * 0.6, 4)); c.globalCompositeOperation = "lighter"; glow(c, 2, -28, 11, "150,176,190", 0.4 * r); c.globalCompositeOperation = "source-over"; lady(c, 2, -9.5, 24, r, t); lady(c, 2, -9.5, 24, r, t); c.globalCompositeOperation = "lighter"; lady(c, 2, -9.5, 24, 0.55 * r, t); } c.globalCompositeOperation = "lighter"; glow(c, -13.5, -23.6, 3.4, "255,50,34", 0.9 * ((t % 1.3) < 0.8 ? 1 : 0.15)); c.restore();
      c.strokeStyle = "#0b1013"; c.lineWidth = 0.6; c.beginPath(); c.moveTo(10.5, -34); c.lineTo(10.5, -7); c.moveTo(-19, -22); c.lineTo(-20, -8); c.stroke(); c.fillStyle = "#2a353b"; c.fillRect(4, -20.6, 4, 0.9); c.strokeStyle = "rgba(170,190,200,.25)"; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-24, -22.5); c.quadraticCurveTo(-12, -36, -2, -37.2); c.lineTo(20, -37.2); c.quadraticCurveTo(34, -36, 44, -23); c.stroke();
      for (const wx of [-30, 30]) { c.fillStyle = "#050607"; c.beginPath(); c.arc(wx, -7, 8.6, 0, TAU); c.fill(); c.fillStyle = "#39434a"; c.beginPath(); c.arc(wx, -7, 4.8, 0, TAU); c.fill(); c.fillStyle = "#0b0e10"; c.beginPath(); c.arc(wx, -7, 1.6, 0, TAU); c.fill(); }
      c.globalCompositeOperation = "lighter"; const q = c.createLinearGradient(-48, 0, -150, 0); q.addColorStop(0, "rgba(226,236,248,.4)"); q.addColorStop(1, "rgba(226,236,248,0)"); c.fillStyle = q; c.beginPath(); c.moveTo(-47, -16.5); c.lineTo(-150, -28); c.lineTo(-150, 4); c.lineTo(-47, -13); c.fill(); glow(c, -47, -15, 7, "236,244,255", 0.9); glow(c, -44, -18, 20, "255,150,30", 0.75 * blink); glow(c, 47, -17, 20, "255,150,30", 0.75 * blink); glow(c, 48, -14, 6, "230,30,20", 0.6); c.restore();
    }
    function draw(s, t) {
      const dt = clamp(t - lt, 0, 0.1); lt = t; S += (s.run || 0) * dt * L * 0.34; const go = s.go || 0, z = 1 + (s.zoom || 0), tw = s.town || 0, D = S + go * W;
      const ax = (at, sp) => cx + (go - at) * W * sp;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = lg(g, 0, H * 0.66, [[0, "#04070c"], [0.55, "#0c1720"], [1, "#24343b"]]); g.fillRect(0, 0, W, H); g.globalAlpha = 0.75; g.drawImage(ST, 0, 0); g.globalAlpha = 1;
      const mx = W * (W > H ? 0.86 : 0.8), my = H * 0.17; g.globalCompositeOperation = "lighter"; glow(g, mx, my, H * 0.3, "150,176,190", 0.24); g.globalCompositeOperation = "source-over"; g.fillStyle = "#c9d0cc"; g.beginPath(); g.arc(mx, my, H * 0.018, 0, TAU); g.fill();
      /* on a phone the words are in the middle, so the road can be lifted to sit above them */
      const up = (s.lift || 0) * H * (W > H ? 0.12 : 1); g.save(); g.translate(0, -up);
      /* what stands still in the wood goes by as you go; the trees go by faster the nearer they are */
      const bz = 1 + (z - 1) * 0.32, tile = (c, sp, a) => { if (a < 0.01) return; const x = ((D * sp) % TW + TW) % TW; g.globalAlpha = a; for (let q = x - TW; q < W * 1.3; q += TW) g.drawImage(c, q, 0); g.globalAlpha = 1; };
      g.save(); g.translate(cx, hz); g.scale(bz, bz); g.translate(-cx, -hz);
      const hy = hz + H * 0.01, cu = H * 0.0032; { const x = ax(s.at || 3, 0.42); if (x > -W * 0.6 && x < W * 1.7) { g.globalCompositeOperation = "lighter"; glow(g, x + 10 * cu, hy - H * 0.27, H * 0.3, "130,160,176", 0.3 * (1 - tw)); g.globalCompositeOperation = "source-over"; court(g, x, hy - H * 0.1, cu, 1 - tw); } }
      g.fillStyle = lg(g, hz - H * 0.03, H, [[0, "#111b1f"], [0.3, "#0a1012"], [1, "#050809"]]); g.fillRect(-W, hz - H * 0.004, W * 3, H * 1.4);
      tile(far, 0.22, 1 - tw); if (tw > 0.01) town(g, cx, hz + H * 0.012, H * 0.0043, tw, t);
      { const m = lg(g, H * 0.46, H * 0.66, [[0, "rgba(130,152,158,0)"], [0.75, "rgba(130,152,158,.17)"], [1, "rgba(130,152,158,.05)"]]); g.fillStyle = m; g.fillRect(-W, H * 0.46, W * 3, H * 0.2); }
      tile(mid, 0.5, 1 - tw); g.restore();
      /* the road and everything on it, with the camera closing in on one part of the bus */
      const u = L / 100, fx = s.fx || 0, fy = s.fy || 0; g.save(); g.translate(cx, gy - (z - 1) * H * 0.13); g.scale(z, z); g.translate(-fx * u, -fy * u);
      g.fillStyle = lg(g, -H * 0.045, H * 0.1, [[0, "#12191b"], [0.18, "#1d2426"], [0.6, "#171d1f"], [1, "#0a0e0f"]]); g.fillRect(-W * 2, -H * 0.03, W * 4, H * 0.13); g.fillStyle = "rgba(196,196,176,.2)"; { const st = L * 0.24, o = ((D * 0.9) % st + st) % st; for (let x = -W * 2; x < W * 2; x += st) g.fillRect(x + o, H * 0.032, st * 0.42, H * 0.0035); }
      const stop = clamp(1 - (s.run || 0) * 1.6, 0, 1) * clamp(1 - go * 1.2, 0, 1); if (stop > 0.01) { const x = L * 0.63 + go * W * 0.9; g.globalAlpha = stop; g.fillStyle = "#30383a"; g.fillRect(x, -H * 0.125, L * 0.008, H * 0.115); g.fillStyle = "#6d6a5c"; g.fillRect(x - L * 0.022, -H * 0.14, L * 0.052, H * 0.024); g.globalAlpha = 1; }
      const put = (off, o) => { if (Math.abs(off) > W / L * 1.4 + 0.9) return; g.save(); g.translate(off * L, Math.sin(t * 11) * u * 0.12 * (s.run || 0)); g.scale(u, u); bus(g, s, t, o); g.restore(); };
      put(-(s.gone || 0) * 2.6, { up: s.up || 0, a: s.lady || 0, sat: s.sat || 0, man: s.man || 0 });
      if (s.next) put((1 - s.next) * 2.6, { sat: s.sat2 || 0, man: s.man2 || 0 });
      /* on foot at the side of the road, in somebody's headlights */
      if (s.wait) { g.globalCompositeOperation = "lighter"; glow(g, u * 56, -u * 9, L * 0.2, "150,170,182", 0.13 * s.wait); g.globalCompositeOperation = "source-over"; lady(g, u * 55, u * 0.8, L * 0.17, s.wait * (0.78 + 0.22 * nz(t * 0.4, 2)), t); }
      if (s.verge) { const a = s.verge, x = -L * 0.24 - Math.sin(t * 0.11) * L * 0.05, sway = Math.abs(Math.sin(t * 1.5)) * u * 0.7, sw = 0.5 + 0.5 * Math.sin(t * 0.42 - 0.8), hx = L * 0.78 + (1 - a) * L; g.globalCompositeOperation = "lighter"; const q = g.createLinearGradient(hx, 0, -L, 0); q.addColorStop(0, "rgba(255,232,182," + 0.13 * a + ")"); q.addColorStop(0.6, "rgba(255,226,170," + 0.05 * a + ")"); q.addColorStop(1, "rgba(255,226,170,0)"); g.fillStyle = q; for (let i = 0; i < 6; i++) { const e = i / 5; g.beginPath(); g.moveTo(hx, -u * 9); g.lineTo(-L * 1.2, -u * (14 + 24 * e)); g.lineTo(-L * 1.2, u * (1 + 10 * e)); g.lineTo(hx, -u * 6); g.fill(); } glow(g, hx, -u * 8, L * 0.2, "255,236,190", 0.9 * a); glow(g, hx + u * 7, -u * 8, L * 0.14, "255,236,190", 0.6 * a); glow(g, x, -u * 9, L * 0.17, "200,206,206", 0.14 * a); g.globalCompositeOperation = "source-over"; lady(g, x, u * 1.5 - sway, L * 0.2, a * (0.8 + 0.2 * sw), t); if (a > 0.3) { g.globalCompositeOperation = "lighter"; lady(g, x, u * 1.5 - sway, L * 0.2, a * 0.5, t); g.globalCompositeOperation = "source-over"; } }
      { const x = -(go - (s.sg || 6)) * W * 1.35 + Math.sin(t * 0.5) * W * 0.03; if (s.coach) stage(g, x, -u * 1.5 - Math.abs(Math.sin(t * 5)) * u * 0.6, Math.min(W * 0.0041, L * 0.0043), s.coach, t); }
      /* the seat is empty, then she's in it, then it's empty again. Round again every thirteen seconds, with a quick glimpse in between */
      rid = (s.car || 0) > 0.93 ? rid + dt : 0; if (s.car) { const q = rid % 13, on = (a, b) => clamp((q - a) / 0.14, 0, 1) * clamp((b - q) / 0.22, 0, 1); car(g, (1 - s.car) * W * 1.5, u * 1.2, u * 0.72, { rider: (s.rider || 0) * Math.max(on(2.6, 5.4), on(9, 9.7)) }, t); }
      g.restore();
      /* mist lying in the bottom, then the nearest trees */
      g.globalCompositeOperation = "lighter"; for (let i = 0; i < 5; i++) { const w = W * (0.7 + i * 0.16), x = ((i * 0.31 * W + t * W * 0.011 * (i % 2 ? 1 : 1.7) + D * 0.35) % (W * 1.9)) - W * 0.45, y = H * (0.63 + i * 0.022); g.save(); g.translate(x, y); g.scale(1, 0.13); glow(g, 0, 0, w * 0.62, "146,168,174", 0.13 * (0.7 + 0.3 * Math.sin(t * 0.2 + i)) * (1 - 0.6 * tw) / Math.sqrt(z)); g.restore(); } g.globalCompositeOperation = "source-over";
      { const a = clamp(1 - (z - 1) * 0.9, 0, 1) * (1 - tw) * (1 - (s.clear || 0)); g.save(); g.globalAlpha = 1; tile(near, 1.25, a * 0.96); g.restore(); }
      g.restore();
      g.fillStyle = lg(g, H * 0.76 - up, H - up, [[0, "rgba(3,5,6,0)"], [0.45, "rgba(3,5,6,.86)"], [1, "#030506"]]); g.fillRect(0, H * 0.76 - up, W, H * 0.24 + up + 1);
    }
    return { size, draw };
  }

  /* ---------- an orchard in January (customs/wassail/). It's walked through from left to right: an old apple tree, the one the boys of Fordwich go round, Gibbet Oak, and the tree at the farm with a ring of bonfires round it. Things sit in the branches until somebody makes a noise ---------- */
  function orchard(cv) {
    const g = cv.getContext("2d"); let W, H, ST, TW, far, mid, near, hz, gy, cx, lt = 0, hit = -9, fly = [], gone = 0; const T = [];
    const lg = (c, y0, y1, st) => { const q = c.createLinearGradient(0, y0, 0, y1); st.forEach(([k, v]) => q.addColorStop(k, v)); return q; };
    const nz = (t, k) => Math.sin(t * 1.7 + k) * 0.5 + Math.sin(t * 2.9 + k * 2.3) * 0.3 + Math.sin(t * 5.3 + k * 1.1) * 0.2;
    /* an apple tree: a short leaning trunk, then limbs that go out low and turn up at the ends */
    function apple(R, k, x, foot, h, col, tips, spread) {
      k.strokeStyle = col; k.lineCap = "round"; k.lineJoin = "round";
      const limb = (x0, y0, a, len, w, d) => {
        let px = x0, py = y0, b = a; const n = 5, turn = (R() - 0.5) * 0.7; for (let i = 0; i < n; i++) { b += turn / n + (R() - 0.5) * 0.42 + (d < 3 ? Math.sign(-Math.PI / 2 - b) * 0.05 : 0); const qx = px + Math.cos(b) * len / n, qy = py + Math.sin(b) * len / n; k.lineWidth = Math.max(0.7, w * (1 - 0.42 * i / n)); k.beginPath(); k.moveTo(px, py); k.lineTo(qx, qy); k.stroke(); if (d < 6 && d > 1 && R() < 0.5) limb(qx, qy, b + (R() < 0.5 ? -1 : 1) * (0.7 + R() * 0.7), len * (0.3 + R() * 0.25), w * 0.36, d - 2); px = qx; py = qy; }
        if (tips && d > 1 && d < 5) tips.push([px, py, w]); if (d <= 0 || len < 3) return; const m = d > 4 ? 3 : 2; for (let i = 0; i < m; i++) limb(px, py, b + (i - (m - 1) / 2) * (0.75 + R() * 0.35) + (R() - 0.5) * 0.3, len * (0.6 + R() * 0.2), w * 0.58, d - 1);
      };
      const lean = (R() - 0.5) * 0.24, tw = h * 0.085, th = h * 0.26; k.fillStyle = col; k.beginPath(); k.moveTo(x - tw * 1.25, foot + 3); k.quadraticCurveTo(x - tw * 0.55, foot - th * 0.3, x - tw * 0.56 + lean * th, foot - th); k.lineTo(x + tw * 0.56 + lean * th, foot - th); k.quadraticCurveTo(x + tw * 0.6, foot - th * 0.3, x + tw * 1.35, foot + 3); k.fill();
      for (const [a, l] of [[-2.62, 0.27], [-2.05, 0.28], [-1.45, 0.27], [-0.98, 0.27], [-0.5, 0.28]]) limb(x + lean * th + Math.cos(a) * tw * 0.3, foot - th * 0.96, a * 1 + (R() - 0.5) * 0.2, h * l * spread, tw * 0.62, 6);
    }
    function row(seed, n, lo, hi, col, foot) { const [c, k] = off(TW, H), R = rng(seed); for (let i = 0; i < n; i++) { const x = (i + 0.3 + R() * 0.4) / n * TW, h = (lo + R() * (hi - lo)) * H, s = 1 + (R() * 9999 | 0); for (const o of [0, -TW, TW]) if (x + o > -h && x + o < TW + h) apple(rng(s), k, x + o, foot, h, col, null, 0.86); } return c; }
    /* the four that are come up to: once in the dark and once with firelight on the bark */
    function grown(seed, h, spread, oak) {
      const S = Math.ceil(h * 2.1), [a, ka] = off(S, h * 1.2), [b, kb] = off(S, h * 1.2), tips = []; apple(rng(seed), ka, S / 2, h * 1.16, h, "#05080a", tips, spread); apple(rng(seed), kb, S / 2, h * 1.16, h, oak ? "#8a6c50" : "#a8764a", null, spread);
      kb.globalCompositeOperation = "source-atop"; const q = kb.createLinearGradient(0, h * 1.16, 0, 0); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(1, "rgba(10,6,4,.72)"); kb.fillStyle = q; kb.fillRect(0, 0, S, h * 1.2);
      const R = rng(seed + 5), P = tips.filter(([x, y, w]) => y < h * 0.78 && Math.abs(x - S / 2) < h * 0.62 && w > 1).sort(() => R() - 0.5), keep = []; for (const p of P) if (keep.length < 9 && keep.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > h * 0.12)) keep.push(p);
      return { a, b, S, h, P: keep.map(([x, y]) => [x - S / 2, y - h * 1.16, R() * TAU, 0.8 + R() * 0.5]) };
    }
    function size(w, h) {
      W = w; H = h; TW = Math.ceil(Math.max(W * 1.5, H * 0.9)); cx = W * (W > H ? 0.69 : 0.5); hz = H * (W > H ? 0.69 : 0.585); gy = hz + H * 0.105; ST = stars(W, H * 0.7, 210, 23); const u = Math.min(H * 0.62, W * (W > H ? 0.5 : 1.02));
      far = row(5, 11, 0.12, 0.17, "#18242a", hz + H * 0.008); mid = row(17, 6, 0.24, 0.32, "#0c1418", hz + H * 0.045); near = row(41, 1, 0.7, 0.8, "#020405", H * 1.04);
      T.length = 0; T.push([0, grown(71, u, 1, 0)], [1, grown(29, u * 0.94, 1, 0)], [2.3, grown(53, u * 1.12, 1.06, 1)], [4, grown(97, u, 1, 0)]);
    }
    /* somebody seen by the light of a fire. what: a stick, a torch, a pan or a horn */
    function man(x, y, h, dir, step, what, t, k, warm) {
      const u = h / 22, s = Math.sin(t * 5.2 + k) * step, body = warm > 0.05 ? "rgb(" + (16 + 62 * warm | 0) + "," + (13 + 34 * warm | 0) + "," + (13 + 17 * warm | 0) + ")" : "#05080a"; g.save(); g.translate(x, y - Math.abs(s) * 0.35 * u); g.scale(u * dir, u); g.fillStyle = g.strokeStyle = body; g.lineCap = "round";
      g.lineWidth = 2.5; for (const q of [s, -s]) { g.beginPath(); g.moveTo(0, -9); g.lineTo(q * 1.4 + 0.5, -4.6); g.lineTo(q * 3, 0); g.stroke(); }
      g.beginPath(); g.moveTo(-3.6, -7.5); g.bezierCurveTo(-4.3, -14, -3.2, -17.2, 0.2, -17.4); g.bezierCurveTo(3.4, -17.2, 4.2, -13.5, 3.8, -7.5); g.closePath(); g.fill(); g.beginPath(); g.arc(0.9, -19.4, 2.1, 0, TAU); g.fill();
      if (k % 3 < 1.2) { g.fillRect(-2.6, -21.3, 6.6, 0.9); g.fillRect(-1.2, -23.6, 3.8, 2.6); } else { g.beginPath(); g.ellipse(0.5, -20.6, 2.5, 1.7, 0, Math.PI, TAU); g.fill(); }
      g.lineWidth = 1.7;
      if (what === "torch") { g.beginPath(); g.moveTo(1.6, -15); g.lineTo(6, -15.6); g.stroke(); g.lineWidth = 0.9; g.beginPath(); g.moveTo(5.8, -12.5); g.lineTo(6.6, -24.5); g.stroke(); }
      else if (what === "stick") { const b = Math.max(0, Math.sin(t * (2.1 + (k % 1) * 0.9) + k * 7)); g.beginPath(); g.moveTo(1.6, -15); g.lineTo(5.6, -16 - b * 2.4); g.stroke(); g.lineWidth = 0.9; g.beginPath(); g.moveTo(5, -15 - b * 2); g.lineTo(11 - b * 4, -18 - b * 7); g.stroke(); }
      else if (what === "horn") { g.beginPath(); g.moveTo(1.6, -15); g.lineTo(5, -18.4); g.stroke(); g.beginPath(); g.moveTo(2.8, -19); g.quadraticCurveTo(7, -18.2, 9.8, -23); g.lineTo(7.2, -22.4); g.quadraticCurveTo(6, -19.8, 2.8, -19.7); g.fill(); }
      else if (what === "pan") { const b = Math.max(0, 1 - (t - hit) * 0.5) * Math.sin(t * 27 + k * 5); g.beginPath(); g.moveTo(1.4, -14.6); g.lineTo(6.4, -17); g.moveTo(-0.6, -14.6); g.lineTo(3.4, -12.6); g.stroke(); g.beginPath(); g.ellipse(8.6, -18, 2.9, 2.9, 0, 0, TAU); g.fill(); g.lineWidth = 0.8; g.beginPath(); g.moveTo(3.4, -12.6); g.lineTo(7.4, -15.4 - b * 1.3); g.stroke(); if (warm > 0.2) { g.strokeStyle = "rgba(255,206,140," + 0.7 * warm + ")"; g.lineWidth = 0.5; g.beginPath(); g.arc(8.6, -18, 2.9, 0.3, 2.6); g.stroke(); } }
      g.restore();
      if (what === "torch") flame(x + 6.6 * u * dir, y - 24.4 * u, h * 0.3, t, k);
    }
    function flame(x, y, h, t, k) {
      const f = 0.88 + 0.12 * nz(t * 4, k); g.save(); g.globalCompositeOperation = "lighter"; glow(g, x, y - h * 0.3, h * 3.6 * f, "255,130,46", 0.34); glow(g, x, y - h * 0.3, h * 1.1, "255,186,96", 0.65);
      for (const [w, l, c] of [[0.3, 1, "rgba(255,122,36,.85)"], [0.17, 0.66, "rgba(255,214,130,.95)"]]) { const b = nz(t * 3.2, k + w * 9) * h * 0.16; g.fillStyle = c; g.beginPath(); g.moveTo(x - h * w, y); g.quadraticCurveTo(x - h * w * 1.25, y - h * l * 0.45, x + b, y - h * l * f); g.quadraticCurveTo(x + h * w * 1.25, y - h * l * 0.4, x + h * w, y); g.closePath(); g.fill(); } g.restore();
    }
    /* a pyramid of split wood, lit or not */
    function pyre(x, y, h, a, t, k) {
      g.save(); g.translate(x, y); g.strokeStyle = a > 0.3 ? "#2a1509" : "#0a0d0e"; g.lineCap = "round"; g.lineWidth = h * 0.05; for (const [q, z] of [[-0.42, 0.04], [-0.2, -0.05], [0.06, 0.02], [0.24, -0.04], [0.44, 0.05]]) { g.beginPath(); g.moveTo(q * h, 0); g.lineTo(z * h, -h * 0.95); g.stroke(); } g.lineWidth = h * 0.035; for (const q of [0.22, 0.44, 0.64]) { g.beginPath(); g.moveTo(-h * 0.4 * (1 - q), -h * q); g.lineTo(h * 0.42 * (1 - q), -h * (q + 0.03)); g.stroke(); } g.restore();
      if (a > 0.01) { const f = 0.9 + 0.1 * nz(t * 3, k); g.save(); g.globalCompositeOperation = "lighter"; glow(g, x, y - h * 0.5, h * 2.3 * f, "255,110,36", 0.2 * a); glow(g, x, y - h * 0.32, h * 0.8 * f, "255,150,60", 0.5 * a);
        for (let i = 0; i < 15; i++) { const d = ((i * 0.618) % 1 - 0.5) * 0.78, q = (t * (0.9 + (i % 5) * 0.13) + i * 0.41) % 1, l = h * (1.45 - Math.abs(d) * 1.7) * (0.55 + 0.45 * Math.sin(q * Math.PI)) * a, bx = x + d * h, sw = nz(t * 2.6, i + k) * h * 0.12 - d * h * 0.35, w = h * (0.1 + 0.05 * (i % 3)), y0 = y - h * 0.04; const c = g.createLinearGradient(0, y0, 0, y0 - l); c.addColorStop(0, "rgba(255,196,96,.34)"); c.addColorStop(0.45, "rgba(255,120,34,.3)"); c.addColorStop(1, "rgba(200,40,10,0)"); g.fillStyle = c; g.beginPath(); g.moveTo(bx - w, y0); g.bezierCurveTo(bx - w * 1.2, y0 - l * 0.4, bx + sw * 0.4 - w * 0.3, y0 - l * 0.6, bx + sw, y0 - l); g.bezierCurveTo(bx + sw * 0.5 + w * 0.5, y0 - l * 0.55, bx + w * 1.2, y0 - l * 0.35, bx + w, y0); g.fill(); } g.restore(); for (let i = 0; i < 9; i++) { const q = (t * (0.16 + 0.05 * (i % 4)) + i * 0.37 + k) % 1; g.fillStyle = "rgba(255,170,80," + a * (1 - q) * 0.9 + ")"; g.fillRect(x + Math.sin(i * 9 + t * 1.3 + q * 5) * h * 0.4 * (0.4 + q), y - h * (0.7 + q * 2.8), 1.8, 1.8); } }
    }
    /* what sits in the branches: something hunched, with its eyes on you */
    function thing(x, y, r, a, t, k) {
      if (a < 0.02) return; const b = Math.sin(t * 0.7 + k) * r * 0.05, d = Math.sin(k * 7) < 0 ? -1 : 1; g.save(); g.translate(x, y); g.scale(d, 1); g.fillStyle = "rgba(2,3,4," + 0.97 * a + ")"; g.strokeStyle = g.fillStyle; g.lineCap = "round"; g.lineWidth = r * 0.2;
      g.beginPath(); g.moveTo(-r * 0.5, r * 0.6); g.bezierCurveTo(-r * 1.15, r * 0.1, -r * 0.95, -r * 0.95 + b, -r * 0.1, -r * 0.98 + b); g.bezierCurveTo(r * 0.12, -r * 1.12 + b, r * 0.72, -r * 1.02 + b, r * 0.74, -r * 0.6 + b); g.bezierCurveTo(r * 0.74, -r * 0.3 + b, r * 0.3, -r * 0.22, r * 0.26, r * 0.1); g.quadraticCurveTo(r * 0.3, r * 0.5, -r * 0.5, r * 0.6); g.fill();
      g.beginPath(); g.moveTo(-r * 0.2, -r * 0.2); g.quadraticCurveTo(r * 0.75, r * 0.1, r * 0.62, r * 1.25); g.moveTo(-r * 0.5, r * 0.3); g.quadraticCurveTo(-r * 0.2, r * 0.9, -r * 0.45, r * 1.5); g.stroke();
      const w = (t * 0.17 + k) % 1, lid = w < 0.03 ? 0.1 : 1; g.fillStyle = "rgba(226,204,150," + 0.85 * a * lid + ")"; for (const e of [0.27, 0.52]) { g.beginPath(); g.arc(r * e, -r * 0.66 + b, r * 0.07, 0, TAU); g.fill(); } g.globalCompositeOperation = "lighter"; glow(g, r * 0.4, -r * 0.66 + b, r * 0.7, "200,160,90", 0.16 * a * lid); g.restore();
    }
    function draw(s, t) {
      const dt = clamp(t - lt, 0, 0.1); lt = t; const D = (s.walk || 0) * W * 0.95, fire = s.fire || 0, tor = s.torch || 0, fl = 0.9 + 0.1 * nz(t * 2.4, 2), since = t - hit;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = lg(g, 0, hz, [[0, "#04070c"], [0.5, "#0b151d"], [1, "#27373d"]]); g.fillRect(0, 0, W, H); g.globalAlpha = 0.85; g.drawImage(ST, 0, 0); g.globalAlpha = 1;
      const mx = W * (W > H ? 0.88 : 0.515), my = H * (W > H ? 0.15 : 0.05), mr = H * 0.021; g.globalCompositeOperation = "lighter"; glow(g, mx, my, H * 0.34, "150,178,190", 0.3); g.globalCompositeOperation = "source-over"; g.fillStyle = "#d3d8d0"; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
      const tile = (c, sp, o) => { const x = ((-D * sp + (o || 0)) % TW + TW) % TW; for (let q = x - TW; q < W; q += TW) g.drawImage(c, q, 0); };
      g.fillStyle = lg(g, hz, H, [[0, "#182327"], [0.35, "#0d1416"], [1, "#040607"]]); g.fillRect(0, hz, W, H - hz); tile(far, 0.2);
      g.fillStyle = lg(g, hz - H * 0.19, hz + H * 0.07, [[0, "rgba(140,164,168,0)"], [0.72, "rgba(140,164,168,.2)"], [1, "rgba(140,164,168,.03)"]]); g.fillRect(0, hz - H * 0.19, W, H * 0.26); tile(mid, 0.48);
      /* the light of the fires on the grass and the mist */
      const at = (w) => cx + w * W * 0.95 - D, fxs = [[-0.4, 0.02, 0.13], [0.43, 0.012, 0.12], [-0.15, 0.052, 0.16], [0.22, 0.06, 0.17]], ux = Math.min(W, H * 0.62), warmAt = Math.max(fire, tor * 0.55);
      if (warmAt > 0.01) { g.globalCompositeOperation = "lighter"; g.save(); g.translate(fire > 0.02 ? at(4) : cx, gy); g.scale(1, 0.2); glow(g, 0, 0, ux * 1.1, "255,120,44", 0.4 * warmAt * fl); g.restore(); glow(g, fire > 0.02 ? at(4) : cx, gy - H * 0.1, ux * 0.95, "200,84,34", 0.17 * warmAt * fl); g.globalCompositeOperation = "source-over"; }
      T.forEach(([w, q], n) => {
        const x = at(w); if (x < -q.S * 0.6 || x > W + q.S * 0.6) return; g.save(); g.translate(x, gy); const sh = since < 2.4 ? Math.sin(since * 34) * 0.006 * (1 - since / 2.4) : 0; g.rotate(sh + 0.002 * nz(t * 0.5, n));
        g.globalCompositeOperation = "lighter"; glow(g, 0, -q.h * 0.55, q.h * 0.8, "120,148,156", 0.15); g.globalCompositeOperation = "source-over"; g.drawImage(q.a, -q.S / 2, -q.h * 1.16);
        const lit = (n === 3 ? Math.max(fire, tor * 0.4) : n === 1 ? (s.boys || 0) * 0.3 : tor * 0.4) * fl; if (lit > 0.01) { g.globalAlpha = clamp(lit * 0.72, 0, 0.8); g.drawImage(q.b, -q.S / 2, -q.h * 1.16); g.globalAlpha = 1; }
        /* the oak has the irons still hanging from it, with nothing in them */
        if (n === 2) { const X = q.h * 0.34, Y = -q.h * 0.6, a = Math.sin(t * 0.8) * 0.06, u = q.h / 100; g.strokeStyle = "#05080a"; g.lineCap = "round"; g.lineWidth = 3.2 * u; g.beginPath(); g.moveTo(0, -q.h * 0.3); g.quadraticCurveTo(X * 0.42, Y - 1 * u, X + 5 * u, Y); g.stroke(); g.save(); g.translate(X, Y); g.rotate(a); g.strokeStyle = "#020303"; g.lineWidth = 0.9 * u; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 6 * u); g.stroke(); for (const [y, r] of [[8, 2.2], [13, 3.6], [18, 3.2], [23, 2.4]]) { g.beginPath(); g.ellipse(0, y * u, r * u, r * 0.3 * u, 0, 0, TAU); g.stroke(); } for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(d * 1.6 * u, 7 * u); g.quadraticCurveTo(d * 4.6 * u, 15 * u, d * 1.8 * u, 24 * u); g.stroke(); } g.restore(); }
        const e = (s.eyes || 0) * (n === 2 ? 0 : 1); if (e > 0.02) q.P.forEach(([px, py, k, z], i) => { const show = clamp(e * q.P.length - i, 0, 1), out = n === 3 && gone && i ? 0 : 1; if (since < 0.05 && n === 3) return; thing(px, py, q.h * 0.036 * z, show * out, t, k); });
        g.restore();
      });
      /* going */
      fly = fly.filter((f) => t - f.t0 < 3.4); for (const f of fly) { const q = t - f.t0 - f.wait; if (q < 0) { thing(f.x, f.y, f.r, 1, t, f.k); continue; } const X = (z) => f.x + f.vx * z + Math.sin(z * 4 + f.k) * f.r * 1.4, Y = (z) => f.y + f.vy * z - H * 0.07 * z * z, a = clamp(1.5 - q * 0.62, 0, 1); for (let i = 7; i >= 0; i--) { const z = Math.max(0, q - i * 0.045), k = 1 - i / 8; const px = X(z) + Math.sin(i * 2 + q * 9 + f.k) * f.r * 0.35, py = Y(z), rr = f.r * (0.9 + 0.8 * (1 - k) + q * 0.5), sm = g.createRadialGradient(px, py, 0, px, py, rr); sm.addColorStop(0, "rgba(1,2,3," + a * k * 0.85 + ")"); sm.addColorStop(1, "rgba(1,2,3,0)"); g.fillStyle = sm; g.fillRect(px - rr, py - rr, rr * 2, rr * 2); } }
      const mh = H * 0.088;
      /* the boys, in a ring round the second tree */
      if (s.boys > 0.01) { g.globalAlpha = clamp(s.boys, 0, 1); [[-0.33, 0.004, 1, "stick"], [-0.2, 0.034, 1, "stick"], [0.31, 0.008, -1, "stick"], [0.19, 0.038, -1, "stick"], [0.42, 0.03, -1, "horn"], [-0.44, 0.03, 1, "stick"]].forEach(([dx, dy, d, what], i) => man(at(1) + dx * ux, gy + dy * H, mh * (0.84 + dy * 2.2 + (i % 2) * 0.05), d, 0, what, t, i * 1.31 + 0.2, 0.12)); g.globalAlpha = 1; }
      /* the procession, coming on from the left, and then standing in a ring */
      if (tor > 0.01) for (let i = 0; i < 9; i++) { const a = clamp(tor * 9 - i, 0, 1); if (a < 0.02) continue; const ring = s.ring || 0, x0 = cx + (0.42 - i * 0.135) * ux * 1.25 + (1 - a) * -W * 0.4, y0 = gy + H * (0.035 + 0.012 * (i % 3)), side = i % 2 ? 1 : -1, x1 = at(4) + side * ux * (0.17 + 0.085 * (i >> 1)), y1 = gy + H * (0.062 - 0.013 * (i >> 1)), x = x0 + (x1 - x0) * ring, y = y0 + (y1 - y0) * ring; g.globalAlpha = a; man(x, y, mh * (1 + (i % 4) * 0.05), ring > 0.5 ? -side : 1, 1 - ring, i % 3 === 1 || (fire > 0.4 && i % 3 !== 0) ? "pan" : "torch", t, i * 1.7, 0.75 * a); g.globalAlpha = 1; }
      if (s.pyres > 0.01) { g.globalAlpha = clamp(s.pyres, 0, 1); fxs.forEach(([dx, dy, z], i) => pyre(at(4) + dx * ux * 1.12, gy + dy * H, H * z * 0.62, clamp(fire * 1.5 - i * 0.12, 0, 1), t, i * 2.1)); g.globalAlpha = 1; }
      /* the nearest trees go by in front, and the grass */
      if (s.near > 0.01) { g.globalAlpha = 0.9 * clamp(s.near, 0, 1); tile(near, 1.3, W * 0.55); g.globalAlpha = 1; }
      g.fillStyle = lg(g, H * 0.88, H, [[0, "rgba(2,4,5,0)"], [1, "rgba(2,4,5,.92)"]]); g.fillRect(0, H * 0.88, W, H * 0.12);
      if (dt && since > 14) gone = 0;
    }
    /* a noise: everything in the nearest tree goes up at once, all but one */
    function strike(walk) {
      hit = lt; const [w, q] = T.reduce((a, b) => Math.abs(b[0] - walk) < Math.abs(a[0] - walk) ? b : a), x = cx + w * W * 0.95 - walk * W * 0.95; if (gone && lt - gone < 5) return; gone = lt || 0.01;
      q.P.forEach(([px, py, k, z], i) => { if (i) fly.push({ x: x + px, y: gy + py, r: q.h * 0.036 * z, k, t0: lt, wait: Math.random() * 0.35, vx: (px / q.h) * W * 0.55 + (Math.random() - 0.5) * W * 0.2, vy: -H * (0.12 + Math.random() * 0.16) }); });
    }
    return { size, draw, strike };
  }
  return { forest, sea, fire, light, church, ridge, house, road, orchard, moor: (cv, up) => fire(cv, MOOR, up) };
})();
