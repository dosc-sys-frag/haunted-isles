/* The Haunted Isles: where the sea is, in Second sight (veil.html), at either end and here. Fetched by js/veil.js once the land is up. ADDING.md, "Land and sea in Second sight".
   James, 1 January 2027, 18:01: "We should be able to tell the difference between land and see when in the veil", and 21:50: "I still can't see the [sea] around Chigasaki, and I've been flagging that for quite some time".
   It asks the same map the site uses, OpenFreeMap, for the sea round where somebody is, by square, as any map does, and works out how far every bit of ground about six miles each way is from the shore. Then three things go by that: the heights, which are made level there (sea() in js/veil-ground.js), the water and its surf (water in js/veil-lights.js), and the sound of it (surf in js/veil-sound.js).
   Inland nothing is fetched twice and nothing changes. Where somebody is stays on their phone. Rivers and lakes are left as land for now. */
(function () {
  "use strict";
  const V = window.Veil, L = V && V.land && V.land.lights; if (!L || !L.sea || !window.GuideLand || !GuideLand.tile) return;
  const RAD = Math.PI / 180, Z = 11, N = 2 ** Z, S = 1024, HALF = 10000, CAP = 240, X = (lo) => (lo + 180) / 360 * N, Y = (la) => (1 - Math.asinh(Math.tan(la * RAD)) / Math.PI) / 2 * N;
  /* where the cliffs are chalk: west, south, east, north. A cliff near the sea in here is white (chalk() in js/veil-lights.js). Dover first, from Folkestone Warren to Kingsdown (James, 2 January 2027, 07:05: "Try it"). Another stretch is another line */
  const CHALK = [[1.2, 51.085, 1.42, 51.195]];
  /* the white cliffs, from the survey and not from the land as it's drawn, which is made of big flat pieces. u is four numbers to a spot: how far the shore is, what a white cliff gives back to the water in front of it, whether it's a cliff, and how high that cliff's top edge is, above which it's turf. Nothing at all if there's no chalk round here */
  function white(u, d, cx, cy, r) {
    let any = null; const px_ = (v, c) => Math.round(((v - c) / r + 1) * S / 2);
    for (const [w, so, e, no] of CHALK) {
      const i0 = Math.max(0, px_(X(w), cx)), i1 = Math.min(S - 1, px_(X(e), cx)), j0 = Math.max(0, px_(Y(no), cy)), j1 = Math.min(S - 1, px_(Y(so), cy)), w_ = i1 - i0 + 1, h_ = j1 - j0 + 1; if (w_ < 8 || h_ < 8) continue; any = true;
      const m = w_ * h_, H = new Float32Array(m), K = new Float32Array(m), P = new Float32Array(m), lon = (i) => (cx + ((i + 0.5) / S * 2 - 1) * r) / N * 360 - 180, lat = (j) => Math.atan(Math.sinh(Math.PI * (1 - 2 * (cy + ((j + 0.5) / S * 2 - 1) * r) / N))) / RAD; let got = 0;
      for (let j = 0; j < h_; j++) { const la = lat(j + j0); for (let i = 0; i < w_; i++) { const v = d[(j + j0) * S + i + i0]; if (v > 60 || v < -640) continue; const h = V.land.height(la, lon(i + i0)); if (h == null) continue; got++; H[j * w_ + i] = Math.max(0, h); } } if (!got) continue;
      /* a cliff is where the land climbs a long way in forty metres. By the shore it needn't be as high */
      for (let j = 1; j < h_ - 1; j++) for (let i = 1; i < w_ - 1; i++) { const q = j * w_ + i, v = d[(j + j0) * S + i + i0]; if (v > 40 || v < -560) continue; let a = 1e9, b = 0; for (let y = -w_; y <= w_; y += w_) for (let x = -1; x < 2; x++) { const h = H[q + y + x]; if (h < a) a = h; if (h > b) b = h; } const k = Math.max(0, Math.min(1, v > -70 ? (b - a - 11) / 13 : (b - a - 27) / 14)) * Math.max(0, Math.min(1, (560 + v) / 120)); K[q] = k; if (k > 0.15) P[q] = b; }
      /* the top edge is handed on to the spots beside it, so that it doesn't sink between one and the next */
      for (let t = 0; t < 5; t++) { const o = P.slice(); for (let q = w_ + 1; q < m - w_ - 1; q++) { let a = 0, c = 0; for (const z of [0, 1, -1, w_, -w_]) if (o[q + z] > 0) { a += o[q + z]; c++; } if (c) P[q] = a / c; } }
      const g = 24, gw = Math.ceil(w_ / g) + 1, gh = Math.ceil(h_ / g) + 1; let G = new Float32Array(gw * gh); for (let j = 0; j < h_; j++) for (let i = 0; i < w_; i++) G[(j / g | 0) * gw + (i / g | 0)] += K[j * w_ + i] / 40; G = G.map((v) => Math.min(1, v)); G = G.map((v, q) => { let a = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) a = Math.max(a, (G[q + y * gw + x] || 0) * (x || y ? 0.6 : 1)); return a; });
      for (let j = 1; j < h_ - 1; j++) for (let i = 1; i < w_ - 1; i++) { const q = j * w_ + i, o = ((j + j0) * S + i + i0) * 4, v = d[o / 4]; let a = 0; for (let y = -w_; y <= w_; y += w_) for (let x = -1; x < 2; x++) a = Math.max(a, K[q + y + x] * (x && y ? 0.7 : x || y ? 0.9 : 1)); u[o + 2] = 255 * a; u[o + 3] = Math.min(255, P[q] * 1.25);
        if (v > 0 && v < 900) { const x = i / g - 0.5, y = j / g - 0.5, a_ = Math.max(0, Math.floor(x)), b_ = Math.max(0, Math.floor(y)), f = Math.max(0, x - a_), k = Math.max(0, y - b_), z = b_ * gw + a_; u[o + 1] = 255 * ((G[z] * (1 - f) + G[z + 1] * f) * (1 - k) + ((G[z + gw] || 0) * (1 - f) + (G[z + gw + 1] || 0) * f) * k) * (1 - v / 900); } }
    }
    return any;
  }
  let at = null, busy = false, pale = '', again = null, D = null, id = 0, away = 1e9;
  async function paint(me) {
    const per = 40075016 * Math.cos(me.lat * RAD) / N, cx = X(me.lon), cy = Y(me.lat), r = HALF / per, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d", { willReadFrequently: true }); g.fillStyle = "#000"; g.fillRect(0, 0, S, S); g.fillStyle = "#fff"; let any = false; const T = [];
    for (let tx = Math.floor(cx - r); tx <= Math.floor(cx + r); tx++) for (let ty = Math.floor(cy - r); ty <= Math.floor(cy + r); ty++) T.push(GuideLand.tile(tx, ty, Z));
    for (const F of await Promise.all(T)) for (const f of F) { if (f.l !== "water" || f.k !== "ocean" || f.type !== 3) continue; any = true; g.beginPath(); for (const ring of f.L) { ring.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"]((x - cx) / r * S / 2 + S / 2, (y - cy) / r * S / 2 + S / 2)); g.closePath(); } g.fill("evenodd"); }
    at = { lat: me.lat, lon: me.lon }; const where = () => { const l = V.lay(at.lon, at.lat), C = V.C_ || [0, 0]; return [l.e - C[0], l.n - C[1], 2 * HALF]; }; if (!any) { D = null; away = 1e9; L.sea(null); return; }
    /* how far it is to the shore, in metres, more than nought in the sea and less on land: a sweep down and a sweep back, and then smoothed, so that the surf doesn't go round corners in steps */
    const P = g.getImageData(0, 0, S, S).data, px = 2 * HALF / S, n = S * S, d = new Float32Array(n).fill(1e5), wet = (i) => P[i * 4] > 127; for (let i = 0; i < n; i++) { const a = wet(i), v = P[i * 4]; if ((i % S && wet(i - 1) !== a) || (i >= S && wet(i - S) !== a) || (i % S < S - 1 && wet(i + 1) !== a) || (i < n - S && wet(i + S) !== a)) d[i] = v > 0 && v < 255 ? Math.abs(v / 255 - 0.5) * px : px / 2; }
    const q = px * 1.4142, low = (i, j, w) => { if (d[j] + w < d[i]) d[i] = d[j] + w; }; for (let y = 1; y < S; y++) for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) { low(i, i - 1, px); low(i, i - S, px); low(i, i - S - 1, q); low(i, i - S + 1, q); } for (let y = S - 2; y >= 0; y--) for (let x = S - 2, i = y * S + x; x > 0; x--, i--) { low(i, i + 1, px); low(i, i + S, px); low(i, i + S + 1, q); low(i, i + S - 1, q); }
    for (let i = 0; i < n; i++) if (!wet(i)) d[i] = -d[i]; for (let k = 0; k < 2; k++) { const b = d.slice(); for (let i = S + 1; i < n - S - 1; i++) if (Math.abs(b[i]) < 400) d[i] = (b[i] * 4 + (b[i - 1] + b[i + 1] + b[i - S] + b[i + S]) * 2 + b[i - S - 1] + b[i - S + 1] + b[i + S - 1] + b[i + S + 1]) / 16; }
    const u = new Uint8Array(n * 4); for (let i = 0; i < n; i++) u[i * 4] = Math.round(127.5 + 127.5 * Math.max(-1, Math.min(1, d[i] / CAP))); D = d; id++;
    const x0 = cx / N - r / N, y0 = cy / N - r / N, k = S * N / (2 * r); V.land.sea({ id, at: (x, y) => { const i = Math.floor((x - x0) * k), j = Math.floor((y - y0) * k); return i < 1 || j < 1 || i > S - 2 || j > S - 2 ? null : d[j * S + i]; } }); const img = { d: u, w: S, near: () => away < 5200 }; pale = V.land.mid(); const some = white(u, d, cx, cy, r); again = some === null ? null : () => { pale = V.land.mid(); for (let i = 0; i < n; i++) u[i * 4 + 1] = u[i * 4 + 2] = 0; white(u, d, cx, cy, r); L.sea(img, where); }; L.sea(img, where);
  }
  const far = (a, b) => Math.hypot((a.lat - b.lat) * 111195, (a.lon - b.lon) * 111195 * Math.cos(a.lat * RAD));
  /* how far they are from the water: nought out over it */
  const off = () => { const me = V.S.me; if (!D || !me) return 1e9; const C = V.C_ || [0, 0], e = (me.lon - at.lon) * 111195 * Math.cos(at.lat * RAD) + C[0], n = (me.lat - at.lat) * 111195 + C[1], i = Math.round((e / HALF + 1) * S / 2), j = Math.round((1 - n / HALF) * S / 2); return i < 1 || j < 1 || i > S - 2 || j > S - 2 ? 1e9 : Math.max(0, -D[j * S + i]); };
  const look = () => { const me = V.S.me; if (!V.S.on || !me || busy || V.S.rough) return; if (at && far(me, at) < 3600) { if (again && V.land.mid() !== pale) again(); /* more ground has come, so more of the cliffs can be seen */ return; } busy = true; paint(me).catch((e) => { console.warn(e); }).then(() => { busy = false; }); };
  look(); setInterval(look, 2500); setInterval(() => { away = off(); if (window.VeilSound && VeilSound.surf) { const up = V.shotz ? Math.max(0, V.shotz()) : 0, k = V.S.on && !document.hidden ? Math.max(0, 1 - Math.hypot(away, up * 1.2) / 900) : 0; VeilSound.surf(k * k); } }, 350);
  window.Sea = { off, at: () => at };
})();
