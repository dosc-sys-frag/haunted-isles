/* The Haunted Isles: what changes as somebody gets near a ghost (veil.html).
   James asked for wisps, sparks, eyes and darker wisps (28 December 2026, 14:31). The first go had all of them, and he said (15:13): "it was too much. It looked like a disco for Disney in there, and the darkened bits didn't work either... It's really unsubtle."
   So it's nearly nothing now: the light goes down a little, a thin mist lies on the floor, there's dust in the air as there would be in torchlight, and once in a long while something looks back. No colours. If in doubt, take away.
   k is how near they are, 0 far off to 1 beside it. */
window.Near = (() => {
  const TAU = Math.PI * 2, RAD = Math.PI / 180, S = {}, wrap = (d) => ((d + 540) % 360) - 180, ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const paint = (w, h, f) => { const v = document.createElement("canvas"); v.width = w; v.height = h; f(v.getContext("2d")); return v; };
  const dab = (rgb, p = 2) => S[rgb + p] || (S[rgb + p] = paint(96, 96, (k) => { const q = k.createRadialGradient(48, 48, 0, 48, 48, 48); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, "rgba(" + rgb + "," + Math.pow(1 - i / 8, p).toFixed(3) + ")"); k.fillStyle = q; k.fillRect(0, 0, 96, 96); }));
  const EDGE = paint(160, 160, (k) => { const q = k.createRadialGradient(80, 80, 30, 80, 80, 116); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, "rgba(2,4,8," + (0.9 * Math.pow(i / 8, 2)).toFixed(3) + ")"); k.fillStyle = q; k.fillRect(0, 0, 160, 160); });
  let eye = null, next = 0;
  /* two dull points, low down and off to one side. They open, look, blink once and are gone, and sooner if they're looked at */
  function look(c, to, px, V, F, W, t, k) {
    const me = Math.atan2(V.f[0], V.f[1]) / RAD, up = Math.asin(V.f[2]) / RAD, R = Math.random; if (!next) next = t + 14 + 16 * R();
    if (!eye && t > next && k > 0.5) { eye = { az: me + (R() < 0.5 ? -1 : 1) * Math.min(26, Math.atan(W / 2 / F) / RAD) * (0.4 + 0.4 * R()), el: Math.max(-14, Math.min(0, up - 8 + 9 * R())), w: 0.15 + 0.1 * R(), tilt: (R() - 0.5) * 0.2, t0: t, long: 2.6 + 2.4 * R(), blink: 0.9 + R() }; next = t + 35 + 45 * R(); }
    const e = eye; if (!e) return; const g = t - e.t0; if (g > e.long || g < 0) { eye = null; return; } if (Math.hypot(wrap(e.az - me), e.el - up) < 3.5 && g > 0.8) e.long = Math.min(e.long, g + 0.25);
    const ce = Math.cos(e.el * RAD), p = to(Math.sin(e.az * RAD) * ce * 9, Math.cos(e.az * RAD) * ce * 9, Math.sin(e.el * RAD) * 9); if (p[2] < 1) return; const [x, y] = px(p), w = F * e.w * 0.034, open = ease(g / 1.1) * ease((e.long - g) / 0.25) * (1 - Math.exp(-(((g - e.blink) / 0.09) ** 2))); if (open < 0.02) return;
    for (const s of [-1, 1]) { c.save(); c.translate(x + s * w * Math.cos(e.tilt), y + s * w * Math.sin(e.tilt)); c.rotate(e.tilt + s * 0.2); c.globalAlpha = 0.34 * open; c.drawImage(dab("206,204,176", 1), -w * 0.44, -w * 0.28 * open, w * 0.88, w * 0.56 * open); c.restore(); }
  }
  function draw(c, { to, px, V, F, W, H, t, near, calm }) {
    const k = ease((near - 0.35) / 0.6); if (k < 0.01) { eye = null; return; } c.save();
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 0.16 * k; c.fillStyle = "#03060b"; c.fillRect(0, 0, W, H); c.globalAlpha = 0.42 * k; c.drawImage(EDGE, 0, 0, W, H); c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 9; i++) { const a = (i * 40 + (calm ? 0 : t * (i % 2 ? 0.5 : -0.35)) + 6 * Math.sin(i * 5)) * RAD, D = 7 + 3 * (i % 3), p = to(D * Math.sin(a), D * Math.cos(a), -1.35); if (p[2] < 2) continue; const [x, y] = px(p), w = F * 2.4 / D, h = w * 0.16; if (x < -w || x > W + w) continue; c.globalAlpha = 0.085 * k * (0.75 + 0.25 * Math.sin(t * 0.23 + i * 2)); c.drawImage(dab("158,174,186", 1.5), x - w, y - h, w * 2, h * 2); }
    if (!calm) { for (let i = 0; i < 40; i++) { const h = (i * 0.61803) % 1, g = (i * 0.75488) % 1, a = (h * 360 + 5 * Math.sin(t * 0.09 + i)) * RAD, D = 1.8 + 3.5 * g, u = (t * (0.008 + 0.01 * g) + h * 7) % 1, p = to(D * Math.sin(a), D * Math.cos(a), 1 - 2.2 * u + 0.08 * Math.sin(t * 0.4 + i)); if (p[2] < 0.8) continue; const [x, y] = px(p), r = 0.9 + 1.1 * g; c.globalAlpha = 0.24 * k * Math.sin(u * Math.PI) * (0.5 + 0.5 * Math.sin(t * 0.35 + i * 2)); c.drawImage(dab("186,196,200", 1), x - r, y - r, r * 2, r * 2); }
      look(c, to, px, V, F, W, t, k); }
    c.restore(); c.globalAlpha = 1;
  }
  return { draw, soon: () => (next = 1e-6), eyes: () => (eye ? 1 : 0) };
})();
