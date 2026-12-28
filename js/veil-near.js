/* The Haunted Isles: what gathers as somebody gets near a ghost (veil.html).
   James, 28 December 2026: "as you get nearer a ghost, there should be more wisps around in the environment and little sparks and fluorescent pieces... and maybe the odd eyes looking out within the scenery...
   potential darkness. They could be darker wisps moving around as well."
   Everything here has a place of its own round the person, so it stays put when they turn, and there is something behind them too. k is how near they are, 0 far off to 1 beside it. az is which way the ghost is, in degrees. */
window.Near = (() => {
  const TAU = Math.PI * 2, RAD = Math.PI / 180, S = {}, wrap = (d) => ((d + 540) % 360) - 180, ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const paint = (w, h, f) => { const v = document.createElement("canvas"); v.width = w; v.height = h; f(v.getContext("2d")); return v; };
  const dab = (rgb, p = 2) => S[rgb + p] || (S[rgb + p] = paint(96, 96, (k) => { const q = k.createRadialGradient(48, 48, 0, 48, 48, 48); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, "rgba(" + rgb + "," + Math.pow(1 - i / 8, p).toFixed(3) + ")"); k.fillStyle = q; k.fillRect(0, 0, 96, 96); }));
  /* the edges of the picture going dark, drawn once and stretched */
  const EDGE = paint(160, 160, (k) => { const q = k.createRadialGradient(80, 80, 26, 80, 80, 112); q.addColorStop(0, "rgba(2,4,8,0)"); q.addColorStop(0.45, "rgba(2,4,8,.34)"); q.addColorStop(1, "rgba(1,2,5,1)"); k.fillStyle = q; k.fillRect(0, 0, 160, 160); });
  const DARK = Array.from({ length: 11 }, (_, i) => ({ az: i * 137.5, s: i * 5.3, tail: [] })), GLOW = ["132,255,214", "160,146,255", "112,206,255", "196,255,150"];
  let eyes = [], next = 0, at = 0;

  /* a pair of eyes: two slits of light with a dark middle, that open, look, blink once and are gone. They never like being looked straight at */
  function look(c, to, px, V, F, W, t, k, az) {
    const me = Math.atan2(V.f[0], V.f[1]) / RAD, up = Math.asin(V.f[2]) / RAD, R = Math.random;
    if (t > next && k > 0.12 && eyes.length < 2) { const n = 1 + (k > 0.7 && R() < 0.35 ? 1 : 0); for (let i = 0; i < n; i++) { const d = (R() < 0.5 ? -1 : 1) * Math.min(26, Math.atan(W / 2 / F) / RAD) * (0.34 + 0.44 * R()); eyes.push({ az: R() < 0.2 ? az + d : me + d, el: Math.max(-14, Math.min(1.5, up - 9 + 13 * R())), w: 0.2 + 0.26 * R() * (0.5 + 0.5 * k), tilt: (R() - 0.5) * 0.24, t0: t + i * 0.7, long: 3 + 3.5 * R(), blink: 1 + 1.4 * R(), rgb: ["206,255,190", "255,206,120", "190,226,255"][Math.floor(R() * 2.6)] }); } next = t + (20 - 11 * k) * (0.6 + 0.8 * R()); }
    eyes = eyes.filter((e) => t < e.t0 + e.long);
    for (const e of eyes) { const g = t - e.t0; if (g < 0) continue; if (Math.hypot(wrap(e.az - me), e.el - up) < 3.5 && g > 0.8) e.long = Math.min(e.long, g + 0.25);
      const ce = Math.cos(e.el * RAD), p = to(Math.sin(e.az * RAD) * ce * 9, Math.cos(e.az * RAD) * ce * 9, Math.sin(e.el * RAD) * 9); if (p[2] < 1) continue; const [x, y] = px(p), w = F * e.w * 0.034, open = ease(g / 0.7) * ease((e.long - g) / 0.22) * (1 - Math.exp(-(((g - e.blink) / 0.09) ** 2))), a = 0.42 + 0.16 * k; if (open < 0.02) continue;
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 0.6 * ease(g / 0.7) * ease((e.long - g) / 0.5); c.drawImage(dab("2,4,8", 1.4), x - w * 4.2, y - w * 3.6, w * 8.4, w * 8.4); c.globalCompositeOperation = "lighter";
      for (const s of [-1, 1]) { c.save(); c.translate(x + s * w * Math.cos(e.tilt), y + s * w * Math.sin(e.tilt)); c.rotate(e.tilt + s * 0.2); c.globalAlpha = 0.3 * a * open; c.drawImage(dab(e.rgb), -w * 1.1, -w * 1.1, w * 2.2, w * 2.2); c.globalAlpha = a; c.drawImage(dab(e.rgb, 1), -w * 0.46, -w * 0.3 * open, w * 0.92, w * 0.6 * open); c.globalAlpha = a * 0.6; c.drawImage(dab("255,255,240", 1), -w * 0.24, -w * 0.16 * open, w * 0.48, w * 0.32 * open);
        c.globalCompositeOperation = "source-over"; c.globalAlpha = 0.7; c.drawImage(dab("2,4,8", 1), -w * 0.09, -w * 0.3 * open, w * 0.18, w * 0.6 * open); c.restore(); } }
    c.globalAlpha = 1; c.globalCompositeOperation = "lighter";
  }
  const LOW = document.createElement("canvas"), lo = LOW.getContext("2d");
  function draw(c, { to, px, V, F, W, H, t, near, az, calm }) {
    const dt = Math.min(0.1, Math.max(0, t - at)); at = t; const k = ease((near - 0.18) / 0.72); if (k < 0.01) { eyes = []; return; }
    /* the light goes out of the edges, and comes back a little, like breathing */
    c.save(); c.globalCompositeOperation = "source-over"; c.globalAlpha = k * (0.6 + (calm ? 0 : 0.09 * Math.sin(t * 0.55))); c.drawImage(EDGE, 0, 0, W, H);
    if (calm) { c.restore(); return; }
    { const w = Math.ceil(W / 4), h = Math.ceil(H / 4); if (LOW.width !== w || LOW.height !== h) { LOW.width = w; LOW.height = h; } lo.setTransform(0.25, 0, 0, 0.25, 0, 0); lo.clearRect(0, 0, W, H); }   /* smoke is soft enough to be drawn at a quarter of the size, which is a sixteenth of the work */
    /* dark ones: smoke with nothing burning. They go low and slow round the person, and pass across the front of things. A little cold light on one side is all that shows them */
    const n = Math.round(3 + 8 * k); for (let j = 0; j < n; j++) { const w = DARK[j]; w.az += (Math.sin(t * 0.19 + w.s) * 7 + Math.sin(t * 0.47 + w.s * 3) * 5 + wrap(az - w.az) * 0.02 * (j % 3 ? 0 : 1)) * dt * (0.6 + 0.8 * k); const D = 7 + 3 * Math.sin(t * 0.13 + w.s), el = (-5 + 7 * Math.sin(t * 0.21 + w.s * 2) + 3 * Math.sin(t * 0.6 + w.s)) * RAD;
      if (!w.t || t - w.t > 0.07) { w.t = t; w.tail.unshift([D * Math.sin(w.az * RAD), D * Math.cos(w.az * RAD), D * Math.sin(el)]); if (w.tail.length > 34) w.tail.pop(); }
      w.tail.forEach((q, i) => { if (i % 2) return; const p = to(q[0], q[1], q[2] + i * 0.012); if (p[2] < 1) return; const [x, y] = px(p); if (x < -160 || x > W + 160) return; const u = i / 34, r = F * (0.05 + 0.1 * u) * (0.8 + 0.3 * Math.sin(w.s + i * 0.6 + t)), a = k * 0.42 * Math.sin((1 - u) * Math.PI * 0.94 + 0.12); if (a <= 0) return;
        lo.globalAlpha = a; lo.drawImage(dab("2,4,9", 1.3), x - r, y - r * 1.15, r * 2, r * 2.3); if (i % 4 === 0) { lo.globalAlpha = 0.07 * k * (1 - u); lo.drawImage(dab("120,170,205"), x - r * 0.95, y - r * 1.3, r * 1.3, r * 1.6); } }); }
    c.globalAlpha = 1; c.drawImage(LOW, 0, 0, W, H);
    c.globalCompositeOperation = "lighter";
    /* small lights: specks that glow like something under the sea, drifting round and up, winking out and coming back. Now and then one goes off like a spark */
    const m = Math.round(24 + 100 * k); for (let i = 0; i < m; i++) { const h = (i * 0.61803) % 1, g = (i * 0.75488) % 1, a = (h * 360 + t * (1.2 + 2.4 * g) * (i % 2 ? 1 : -1) + 9 * Math.sin(t * 0.3 + i)) * RAD, D = 2.4 + 9 * g, u = (t * (0.035 + 0.05 * g) + h * 7) % 1, z = -1.5 + 3.4 * u + 0.2 * Math.sin(t * 0.9 + i), p = to(D * Math.sin(a), D * Math.cos(a), z); if (p[2] < 0.8) continue; const [x, y] = px(p); if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
      const b = Math.max(0, Math.sin(t * (0.7 + 1.1 * h) + i * 2.1)), v = Math.sin(u * Math.PI) * b * b * (0.45 + 0.55 * k), fl = Math.max(0, Math.sin(t * (1.9 + g) + i * 5)) ** 40, r = F * (0.003 + 0.005 * h) * Math.min(1.7, 4 / D + 0.6), G = GLOW[i % 7 === 6 ? 3 : i % 3];
      if (v > 0.02) { c.globalAlpha = 0.34 * v; c.drawImage(dab(G), x - r * 4, y - r * 4, r * 8, r * 8); c.globalAlpha = Math.min(1, 0.95 * v); c.drawImage(dab(G, 1.2), x - r, y - r, r * 2, r * 2); }
      if (fl > 0.05) { for (let j = 0; j < 7; j++) { const e = (1 - fl) * (12 + 17 * ((j * 0.618 + g) % 1)) + 1, q = i + j * 2.3, z = 1.3 + 1.5 * ((j * 0.41 + h) % 1); c.globalAlpha = fl * 0.85 * k; c.drawImage(dab(j % 2 ? "236,255,246" : G, 1), x + Math.cos(q) * e - z, y + Math.sin(q) * e + (1 - fl) * 9 - z, z * 2, z * 2); } } }
    /* and more wisps, long thin ones, that come from every side and all go the same way: to it */
    const l = Math.round(2 + 7 * k); for (let j = 0; j < l; j++) { const q = t * (0.06 + 0.012 * (j % 4)) + j * 0.37, u = q % 1, r = Math.floor(q), a0 = ((r * 97 + j * 71) % 200) - 100; for (let i = 0; i < 40; i++) { const v = u - i * 0.0045; if (v < 0) break; const e = (az + a0 * (1 - ease(v)) + 7 * Math.sin(v * 13 + j * 2) * (1 - v)) * RAD, D = 5 + 3 * Math.sin(j), p = to(D * Math.sin(e), D * Math.cos(e), -0.7 + 0.6 * Math.sin(v * 9 + j * 1.7) + (j % 3) * 0.35); if (p[2] < 0.8) continue; const [x, y] = px(p), f = 1 - i / 40, R = F * 0.0042 * (0.5 + f + 0.35 * Math.sin(i * 0.4 + t * 2 + j)); c.globalAlpha = 0.3 * k * f * Math.sin(Math.min(1, v) * Math.PI); c.drawImage(dab(GLOW[j % 3]), x - R * 2, y - R * 2, R * 4, R * 4); } }
    look(c, to, px, V, F, W, t, k, az); c.restore(); c.globalAlpha = 1;
  }
  return { draw, soon: () => (next = 0), eyes: () => eyes.length };
})();
