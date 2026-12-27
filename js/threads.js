/* The Haunted Isles: the way round a trip. Threads of amber light that wander round each other from stop to stop, thick in some places and thin in others, and a glow behind each number. Stops whose numbers would cover each other share one marker, such as 2–5; seen(groups, fresh) is told which they are and where, every time the map moves; fresh is true when the markers themselves have changed. */
window.Threads = function (box, points, map, seen, o) {
  "use strict"; o = o || {};
  /* a trip is amber and a theme is pink (James, 27 December). { pink, plain: no line between them, dots: no numbers, many: what a crowded marker counts }. It gives back a way to draw it again when the places have changed. */
  const C = o.pink ? { glow: "255,64,118", thin: "255,92,138", main: "255,150,180", h1: "255,96,142", h2: "255,74,124", h3: "255,64,118", fill: "58,12,28", edge: "255,150,180", text: "#ffe9ee" } : { glow: "233,150,62", thin: "233,158,78", main: "246,188,112", h1: "255,184,96", h2: "245,158,72", h3: "233,140,60", fill: "38,26,11", edge: "240,184,108", text: "#ffe9c4" };
  const cv = document.createElement("canvas"), c = cv.getContext("2d"), still = matchMedia("(prefers-reduced-motion:reduce)").matches; cv.className = "tp-thread"; box.appendChild(cv);
  let W = 0, H = 0, P = [], G = [], was = "", on = true, last = 0;
  const size = () => { const D = Math.min(3, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight; cv.width = W * D; cv.height = H * D; c.setTransform(D, 0, 0, D, 0, 0); gather(points()); };
  const FONT = "500 13.5px Spectral,Georgia,serif";
  /* 2, 3, 4, 7 is written 2–4, 7 */
  const label = (a) => { if (o.dots) return ""; const L = []; for (let i = 0; i < a.length; i++) { let j = i; while (a[j + 1] === a[j] + 1) j++; L.push(j > i ? a[i] + 1 + (j > i + 1 ? "–" : ", ") + (a[j] + 1) : String(a[i] + 1)); i = j; } const t = L.join(", "); return t.length > 9 ? a.length + " " + (o.many || "stops") : t; };
  function gather(Q) {
    c.font = FONT; const make = (i) => { const t = label(i), x = i.reduce((n, k) => n + Q[k].x, 0) / i.length, y = i.reduce((n, k) => n + Q[k].y, 0) / i.length; return { i, t, x, y, w: Math.max(0, c.measureText(t).width / 2 - 5) }; };
    G = Q.map((p, i) => make([i])); let again = true;
    while (again) { again = false; for (let a = 0; a < G.length && !again; a++) for (let b = a + 1; b < G.length; b++) if (Math.abs(G[a].x - G[b].x) < 24 + G[a].w + G[b].w && Math.abs(G[a].y - G[b].y) < 24) { const m = make(G[a].i.concat(G[b].i).sort((x, y) => x - y)); G.splice(b, 1); G.splice(a, 1, m); again = true; break; } }
    P = Q.map((p, i) => G.find((g) => g.i.includes(i)));
    const now = G.map((g) => g.t).join("|"); if (seen) { const fresh = now !== was; was = now; seen(G, fresh); }
  }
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
      if (!k) for (const [lw, al] of [[18, 0.05], [11, 0.08], [6, 0.12]]) { c.strokeStyle = "rgba(" + C.glow + "," + al + ")"; c.lineWidth = lw; path(pt); c.stroke(); }
      const g = c.createLinearGradient(a.x, a.y, b.x, b.y); for (let q = 0; q <= 16; q++) { const v = V[Math.round((q / 16) * n)]; g.addColorStop(q / 16, k ? "rgba(" + C.thin + "," + (0.16 + 0.42 * v) + ")" : "rgba(" + C.main + "," + (0.5 + 0.45 * v) + ")"); }
      const A = [], B = []; pt.forEach((p, q) => { const x = pt[Math.min(n, q + 1)], y = pt[Math.max(0, q - 1)], l = Math.hypot(x[0] - y[0], x[1] - y[1]) || 1, r = k ? 0.3 + 0.45 * V[q] : 0.55 + V[q], ox = (-(x[1] - y[1]) / l) * r, oy = ((x[0] - y[0]) / l) * r; A.push([p[0] + ox, p[1] + oy]); B.unshift([p[0] - ox, p[1] - oy]); });
      c.fillStyle = g; path(A.concat(B)); c.closePath(); c.fill();
    }
  }
  function draw(sec) {
    c.clearRect(0, 0, W, H); c.lineCap = c.lineJoin = "round";
    G.forEach((p, i) => { const b = 0.86 + 0.14 * Math.sin(sec * 0.9 + i * 1.9), R = 40, g = c.createRadialGradient(p.x, p.y, 6, p.x, p.y, R); g.addColorStop(0, "rgba(" + C.h1 + "," + 0.34 * b + ")"); g.addColorStop(0.3, "rgba(" + C.h2 + "," + 0.17 * b + ")"); g.addColorStop(0.6, "rgba(" + C.h3 + "," + 0.055 * b + ")"); g.addColorStop(1, "rgba(" + C.h3 + ",0)"); c.fillStyle = g; c.fillRect(p.x - R, p.y - R, R * 2, R * 2); });
    if (!o.plain) for (let i = 1; i < P.length; i++) if (P[i] !== P[i - 1]) thread(P[i - 1], P[i], i, sec);
    G.forEach((g) => {
      if (o.dots) { c.beginPath(); c.arc(g.x, g.y, 5.5, 0, 7); c.fillStyle = C.text; c.fill(); c.strokeStyle = "rgba(" + C.glow + ",.9)"; c.lineWidth = 2; c.stroke(); return; }
      const i = g.i[0], f = (i * 2.4) % 6, w = g.w, pt = (t) => { const r = 11 + Math.sin(t * 2 + f) * 0.5 + Math.sin(t * 3 + f * 2) * 0.3, x = Math.cos(t) * r; return [g.x + x + (x > 0 ? w : -w), g.y + Math.sin(t) * r]; };
      c.beginPath(); for (let k = 0; k <= 48; k++) { const q = pt((k / 48) * Math.PI * 2 + f); c[k ? "lineTo" : "moveTo"](q[0], q[1]); } c.closePath(); c.fillStyle = "rgba(" + C.fill + ",.95)"; c.fill(); c.strokeStyle = "rgba(" + C.edge + ",.95)"; c.lineWidth = 1.3; c.stroke();
      c.fillStyle = C.text; c.font = FONT; c.textAlign = "center"; const m = c.measureText(g.t); c.fillText(g.t, g.x, g.y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    });
  }
  const now = () => { size(); draw(still ? 3 : performance.now() / 1000); };
  now(); map.on("resize", now); map.on("move", now); if (document.fonts && document.fonts.ready) document.fonts.ready.then(now); addEventListener("beforeprint", now);
  if (still) return now;
  new IntersectionObserver((e) => { on = e[0].isIntersecting; }).observe(box);
  requestAnimationFrame(function tick(t) { requestAnimationFrame(tick); if (!on || document.hidden || t - last < 40) return; last = t; draw(t / 1000); });
  return now;
};
