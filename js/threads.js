/* The Haunted Isles: the way round a trip. Threads of amber light that wander round each other from stop to stop, thick in some places and thin in others, and a glow behind each number. */
window.Threads = function (box, points, map) {
  "use strict";
  const cv = document.createElement("canvas"), c = cv.getContext("2d"), still = matchMedia("(prefers-reduced-motion:reduce)").matches; cv.className = "tp-thread"; box.appendChild(cv);
  let W = 0, H = 0, P = [], on = true, last = 0;
  const size = () => { const D = Math.min(3, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight; cv.width = W * D; cv.height = H * D; c.setTransform(D, 0, 0, D, 0, 0); P = points(); };
  const path = (pt) => { c.beginPath(); pt.forEach((p, q) => (q ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
  function thread(a, b, no, sec) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy); if (L < 2) return;
    const nx = -dy / L, ny = dx / L, h = (Math.abs(Math.sin(no * 91.73 + 4.1)) * 437.5) % 1, bow = (h - 0.5) * Math.min(L * 0.3, 46), n = Math.max(16, Math.min(150, Math.round(L / 2.5))), amp = Math.min(6, L * 0.06), w = L / 60;
    for (let k = 0; k < 4; k++) {
      const pt = [], V = [];
      for (let q = 0; q <= n; q++) {
        const u = q / n, e = Math.sin(u * Math.PI), o = bow * e + (Math.sin(u * w * 2.1 + h * 30 + k * 2.1 + sec * 0.22) + 0.6 * Math.sin(u * w * 4.7 - h * 17 + k * 4.4 - sec * 0.31) + 0.35 * Math.sin(u * w * 9.3 + k * 7 + h * 50 + sec * 0.12)) * amp * (k ? 0.95 : 0.4) * Math.min(1, e * 2.6);
        pt.push([a.x + dx * u + nx * o, a.y + dy * u + ny * o]); V.push(0.5 + 0.5 * Math.sin((u * L) / 23 + h * 40 + k * 3 - sec * 0.5) * Math.sin((u * L) / 61 + k * 5 + sec * 0.13));
      }
      if (!k) for (const [lw, al] of [[18, 0.05], [11, 0.08], [6, 0.12]]) { c.strokeStyle = "rgba(233,150,62," + al + ")"; c.lineWidth = lw; path(pt); c.stroke(); }
      const g = c.createLinearGradient(a.x, a.y, b.x, b.y); for (let q = 0; q <= 16; q++) { const v = V[Math.round((q / 16) * n)]; g.addColorStop(q / 16, k ? "rgba(233,158,78," + (0.16 + 0.42 * v) + ")" : "rgba(246,188,112," + (0.5 + 0.45 * v) + ")"); }
      const A = [], B = []; pt.forEach((p, q) => { const x = pt[Math.min(n, q + 1)], y = pt[Math.max(0, q - 1)], l = Math.hypot(x[0] - y[0], x[1] - y[1]) || 1, r = k ? 0.3 + 0.45 * V[q] : 0.55 + V[q], ox = (-(x[1] - y[1]) / l) * r, oy = ((x[0] - y[0]) / l) * r; A.push([p[0] + ox, p[1] + oy]); B.unshift([p[0] - ox, p[1] - oy]); });
      c.fillStyle = g; path(A.concat(B)); c.closePath(); c.fill();
    }
  }
  function draw(sec) {
    c.clearRect(0, 0, W, H); c.lineCap = c.lineJoin = "round";
    P.forEach((p, i) => { const b = 0.86 + 0.14 * Math.sin(sec * 0.9 + i * 1.9), R = 40, g = c.createRadialGradient(p.x, p.y, 6, p.x, p.y, R); g.addColorStop(0, "rgba(255,184,96," + 0.34 * b + ")"); g.addColorStop(0.3, "rgba(245,158,72," + 0.17 * b + ")"); g.addColorStop(0.6, "rgba(233,140,60," + 0.055 * b + ")"); g.addColorStop(1, "rgba(233,140,60,0)"); c.fillStyle = g; c.fillRect(p.x - R, p.y - R, R * 2, R * 2); });
    for (let i = 1; i < P.length; i++) thread(P[i - 1], P[i], i, sec);
    P.forEach((p, i) => {
      const f = (i * 2.4) % 6, ring = (turn) => { c.beginPath(); for (let k = 0; k <= 48 * turn; k++) { const t = (k / 48) * Math.PI * 2 + f, r = 11 + Math.sin(t * 2 + f) * 0.5 + Math.sin(t * 3 + f * 2) * 0.3 + (k / 48) * 0.5; c[k ? "lineTo" : "moveTo"](p.x + Math.cos(t) * r, p.y + Math.sin(t) * r); } };
      ring(1); c.fillStyle = "rgba(38,26,11,.95)"; c.fill(); ring(1.12); c.strokeStyle = "rgba(240,184,108,.95)"; c.lineWidth = 1.3; c.stroke();
      c.fillStyle = "#ffe9c4"; c.font = "italic " + (i > 8 ? 14 : 16) + "px 'IM Fell English',Georgia,serif"; c.textAlign = "center"; c.fillText(String(i + 1), p.x - 0.5, p.y + 5);
    });
  }
  const now = () => { size(); draw(still ? 3 : performance.now() / 1000); };
  now(); map.on("resize", now); map.on("move", now); if (document.fonts && document.fonts.ready) document.fonts.ready.then(now); addEventListener("beforeprint", now);
  if (still) return;
  new IntersectionObserver((e) => { on = e[0].isIntersecting; }).observe(box);
  requestAnimationFrame(function tick(t) { requestAnimationFrame(tick); if (!on || document.hidden || t - last < 40) return; last = t; draw(t / 1000); });
};
