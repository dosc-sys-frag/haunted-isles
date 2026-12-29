/* The Haunted Isles: what's behind the hidden land. Old pictures, darkened to one night, that fill the screen and stand still while the words go over them, in the manner of the drowned tale but quieter (James, 29 December 2026).
   Each has its own way of moving as the page is scrolled: on the land the ground comes past quicker than the sky, inside the hill you go further in, and under the sea you sink. A level with an id that isn't in PLACE keeps the picture before it.
   Nothing moves by itself for somebody who has asked for less movement */
(function () {
  "use strict";
  const cv = document.getElementById("hl-c"), g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches, TAU = Math.PI * 2;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  /* the picture, the part of it that stays in view across and down, how it moves, and how far down a phone's screen that part is held, so that the words don't cover it. The ground in front runs on into the dark */
  const PLACE = { top: ["dawn", 0.76, 0.675, "land", 0.27], sky: ["sky", 0.42, 0.45, "land"], land: ["land", 0.6, 0.66, "land", 0.37], hill: ["hill", 0.7, 0.62, "in"], sea: ["sea", 0.4, 0.5, "down"] };
  const P = {}; let W = 0, H = 0, S = [], y = scrollY, want = scrollY, raf = 0, last = 0, mist;
  function get(n, then) { if (P[n]) return; const i = (P[n] = new Image()); i.decoding = "async"; i.onload = () => { i.ok = performance.now(); wake(); then && then(); }; i.onerror = () => then && then(); i.src = "img/" + (n === "light" ? "ab_light" : "hl_" + n) + ".webp"; }
  /* the first picture, then the rest one after another, so that none of them holds up the page */
  get("dawn", () => get("sky", () => get("land", () => get("hill", () => get("light", () => get("sea"))))));
  const glow = (x, y0, r, col, a) => { if (a < 0.005) return; const q = g.createRadialGradient(x, y0, 0, x, y0, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(0.35, `rgba(${col},${a * 0.36})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r, y0 - r, r * 2, r * 2); };
  /* one picture. k goes from -1, as it comes, through 0, when it's by itself on the screen, to 1, as it goes */
  function paint(L, k, a, t) {
    const [n, fx, fy, how, up] = L.p, i = P[n]; if (!i || !i.ok || a < 0.004) return; g.globalAlpha = a * (calm ? 1 : ease((performance.now() - i.ok) / 900));
    const z = how === "in" ? 1.06 + (k + 1) * 0.34 : 1.2, s = Math.max(W / i.width, H / i.height) * z, w = i.width * s, h = i.height * s, X = cl(W / 2 - fx * w, W - w, 0), tall = up && H > W, free = tall ? H * 0.3 : h - H, Y0 = tall ? Math.min(0, up * H - fy * h) : cl(H / 2 - fy * h, H - h, 0);
    if (how === "land") {
      /* in strips from the sky down. The sky hardly moves, and the ground in front moves the most */
      const N = 40, at = (v) => { const q = v * h + Y0, d = 0.12 + 0.88 * Math.pow(cl(v, 0, 1), 2.4); return q - k * d * Math.min(H * 0.16, free * 0.9); };
      for (let j = 0; j < N; j++) { const v0 = j / N, v1 = (j + 1) / N, p = at(v0), q = at(v1); if (q < 0 || p > H) continue; g.drawImage(i, 0, v0 * i.height, i.width, i.height / N, X, p, w, q - p + 1); }
      const b = at(1); if (b < H) { const q = g.createLinearGradient(0, b - H * 0.2, 0, b); q.addColorStop(0, "rgba(4,7,11,0)"); q.addColorStop(1, "#04070b"); g.fillStyle = q; g.fillRect(0, b - H * 0.2, W, H * 0.2); g.fillStyle = "#04070b"; g.fillRect(0, b - 1, W, H - b + 2); }
    } else g.drawImage(i, X, cl(Y0 - (how === "down" ? k * Math.min(H * 0.12, free * 0.5) : 0), H - h, 0), w, h);
    g.globalAlpha = 1; L.extra && L.extra(k, a, t, (u) => X + u * w, (v) => Y0 + v * h);
  }
  const EXTRA = {
    /* lights that hang over the hills. One of them goes off sideways now and then */
    sky(k, a, t) { g.globalCompositeOperation = "lighter"; const u = Math.min(W, H) * 0.055, hop = Math.pow(cl(Math.sin(t * 0.33), 0, 1), 7); for (const [x, v, o] of [[0.24, 0.3, 0], [0.4, 0.255, 2], [0.56, 0.29, 4]]) { const X = (x + Math.sin(t * 0.4 + o) * 0.01 + (o === 4 ? hop * 0.3 : 0)) * W, Y = (v - k * 0.1 + Math.sin(t * 0.55 + o) * 0.006 - (o === 4 ? hop * 0.07 : 0)) * H, b = a * (0.75 + 0.25 * Math.sin(t * 2.1 + o * 3)); glow(X, Y, u * 1.7, "255,170,86", 0.5 * b); glow(X, Y, u * 0.24, "255,240,214", b); } g.globalCompositeOperation = "source-over"; },
    /* a line of light through the stones, from one side of the plain to the other */
    land(k, a, t, X, V) { g.globalCompositeOperation = "lighter"; const e = ease((k + 0.75) / 0.8) * 1.06, Y = (u) => V(0.735) - H * (k * 0.075 + u * 0.06); if (e > 0.01) { for (const [w, o] of [[22, 0.05], [8, 0.12], [1.7, 0.75]]) { const q = g.createLinearGradient(0, 0, W * e, 0); q.addColorStop(0, "rgba(236,206,122,0)"); q.addColorStop(0.2, `rgba(236,206,122,${o * a})`); q.addColorStop(1, `rgba(246,222,150,${o * a})`); g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(e * W, Y(e)); g.stroke(); } const r = (t * 0.09) % 1.1; if (r < e) glow(r * W, Y(r), 34, "255,228,156", 0.65 * a); if (e < 1) glow(e * W, Y(e), 46, "255,228,156", 0.7 * a); } g.globalCompositeOperation = "source-over"; },
    /* somebody's lamp, a long way in */
    hill(k, a, t, X, Y) { g.globalCompositeOperation = "lighter"; const f = 0.8 + 0.12 * Math.sin(t * 6.1) * Math.sin(t * 2.3) + 0.08 * Math.sin(t * 11); glow(X(0.7), Y(0.66), Math.min(W, H) * (0.42 + k * 0.1), "255,166,76", 0.36 * a * f); g.globalCompositeOperation = "source-over"; },
    /* light coming down through the water */
    sea(k, a, t) { const i = P.light; if (!i || !i.ok) return; g.globalCompositeOperation = "lighter"; for (let n = 0; n < 2; n++) { const s = Math.max(W, 420) * (n ? 0.86 : 0.62), dx = (((t * (n ? -9 : 7)) % s) + s) % s, dy = (((t * (n ? 5 : -4) - k * H * (n ? 0.3 : 0.18)) % s) + s) % s; g.globalAlpha = a * (n ? 0.09 : 0.13); for (let q = dy - s; q < H; q += s) for (let x = dx - s; x < W; x += s) g.drawImage(i, x, q, s + 1, s + 1); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
  };
  /* mist that goes by in front of everything, quicker than the page */
  function haze(t, a) { if (a < 0.02) return; if (!mist) { mist = document.createElement("canvas"); mist.width = 256; mist.height = 96; const k = mist.getContext("2d"), q = k.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, "rgba(160,184,194,.55)"); q.addColorStop(1, "rgba(160,184,194,0)"); k.translate(128, 48); k.scale(126, 46); k.fillStyle = q; k.fillRect(-1, -1, 2, 2); }
    for (let i = 0; i < 6; i++) { const w = W * (0.9 + (i % 3) * 0.4), h = H * 0.24, span = H * 1.6, x = ((i * 0.37 * W + t * W * (0.006 + i * 0.0015)) % (W * 2)) - W * 0.7, q = ((((i * 0.29 * span - y * (0.32 + i * 0.05)) % span) + span) % span) - H * 0.3; g.globalAlpha = 0.17 * a; g.drawImage(mist, x, q, w, h); } g.globalAlpha = 1; }
  function draw(t) {
    g.fillStyle = "#04070b"; g.fillRect(0, 0, W, H); let i = 0; while (i < S.length - 1 && y > S[i].to) i++; const L = S[i], N = S[i + 1], k = cl(y < L.mid ? (y - L.mid) / Math.max(1, L.mid - L.from) : (y - L.mid) / Math.max(1, L.to - L.mid), -1, 1);
    paint(L, k, 1, t);
    if (N && y > L.to - H * 0.5) { const f = ease((y - (L.to - H * 0.5)) / (H * 0.5));
      if (N.id === "sea") { /* the water comes up over what was there */ const e = H * (1 - f), wv = (x) => Math.sin(x * 9 + t * 0.8) * 5 + Math.sin(x * 21 - t) * 2.5; g.save(); g.beginPath(); g.moveTo(0, H + 9); for (let j = 0; j <= 40; j++) g.lineTo(j / 40 * W, e + wv(j / 40)); g.lineTo(W, H + 9); g.clip(); g.fillStyle = "#04161c"; g.fillRect(0, 0, W, H); paint(N, -1, 1, t); g.restore(); if (f < 1) { g.strokeStyle = "rgba(190,226,226,.5)"; g.lineWidth = 1.3; g.beginPath(); for (let j = 0; j <= 40; j++) g.lineTo(j / 40 * W, e + wv(j / 40)); g.stroke(); } }
      else { if (N.id === "hill") { g.fillStyle = `rgba(4,4,4,${Math.min(1, f * 1.6)})`; g.fillRect(0, 0, W, H); } paint(N, -1, N.id === "hill" ? cl(f * 2 - 0.9, 0, 1) : f, t); }
    }
    const open = L.id === "sea" || L.id === "hill" ? 0 : N && N.id === "hill" ? cl((L.to - H * 0.3 - y) / (H * 0.4), 0, 1) : 1; haze(t, open);
    const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, "rgba(3,6,9,.4)"); v.addColorStop(0.22, "rgba(3,6,9,0)"); v.addColorStop(0.62, "rgba(3,6,9,0)"); v.addColorStop(1, "rgba(3,6,9,.66)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  /* where each level begins, where its picture has the screen to itself, and where the next one has taken over */
  function measure() {
    const z = Math.min(1.6, devicePixelRatio || 1); W = innerWidth; H = cv.getBoundingClientRect().height || innerHeight; if (cv.width !== Math.round(W * z) || cv.height !== Math.round(H * z)) { cv.width = Math.round(W * z); cv.height = Math.round(H * z); } g.setTransform(z, 0, 0, z, 0, 0);
    { /* the stones stand just above the title, wherever it comes on this phone */ const q = document.querySelector(".hl h1").getBoundingClientRect().top + scrollY; PLACE.top[4] = cl((q - 6) / H, 0.16, 0.6); }
    S = [{ id: "top", p: PLACE.top, from: -H, mid: 0 }]; document.querySelectorAll(".hl-lv").forEach((e) => { if (!PLACE[e.id]) return; const q = e.getBoundingClientRect().top + scrollY; S[S.length - 1].to = q; S.push({ id: e.id, p: PLACE[e.id], from: q - H * 0.5, mid: q + H * 0.18, extra: EXTRA[e.id] }); }); S[S.length - 1].to = Math.max(S[S.length - 1].mid + 1, document.documentElement.scrollHeight - innerHeight);
  }
  function frame(now) { raf = 0; const go = Math.abs(want - y) > 0.4; y = calm ? want : y + (want - y) * 0.24; if (go || now - last > 45) { last = now; draw(calm ? 3 : now / 1000); } if (!document.hidden && (!calm || go)) raf = requestAnimationFrame(frame); }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  measure(); wake(); addEventListener("scroll", () => { want = scrollY; wake(); }, { passive: true });
  let wide = innerWidth; addEventListener("resize", () => { if (innerWidth === wide && Math.abs(innerHeight - H) < 130) return; wide = innerWidth; measure(); wake(); });
  addEventListener("load", () => { measure(); y = want = scrollY; wake(); }); document.addEventListener("visibilitychange", wake);
})();
