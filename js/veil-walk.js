/* The Haunted Isles: how far somebody has walked, for the camera page (veil.html), when the phone's own position is no use.
   James, 28 December 2026, 19:26: "there's still something with the GPS when you're indoors... you should be able to calculate how much movement is going forward or something, so that it still feels like you're getting closer to that object."
   Two ways, and neither leaves the phone:
   1. see(): the camera's picture, made very small, ten times a second. Walk forward and everything in it spreads out from the middle; walk back and it draws in. Turning, tilting and shaking slide the picture about but don't spread it, so they come out as nothing.
      How far that is depends on how far off the walls are, which can't be known, so it's taken to be a room (ROOM).
   2. sway(): the phone's rise and fall. A soft walk is too gentle to pick out one step at a time, but it keeps a beat, once or twice a second, and a hand that shakes doesn't. This one works with the camera off. */
window.Walk = (() => {
  "use strict";
  const W = 40, H = 54, N = W * H, ROOM = 3.2; let g = null, was = null, at = 0, pace = 0;
  const blank = () => { was = null; pace = 0; at = 0; };
  function grey(v, vw, vh) {
    if (!g) { const c = document.createElement("canvas"); c.width = W; c.height = H; g = c.getContext("2d", { willReadFrequently: true }); }
    const k = Math.max(W / vw, H / vh); g.imageSmoothingQuality = "medium"; g.drawImage(v, (W - vw * k) / 2, (H - vh * k) / 2, vw * k, vh * k); const d = g.getImageData(0, 0, W, H).data, a = new Float32Array(N), b = new Float32Array(N); let m = 0;
    for (let i = 0; i < N; i++) { a[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; m += a[i]; } m = m / N || 1;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const q = y * W + x; b[q] = (a[q] * 4 + 2 * (a[q - 1] + a[q + 1] + a[q - W] + a[q + W]) + a[q - W - 1] + a[q - W + 1] + a[q + W - 1] + a[q + W + 1]) / 16 / m * 100; } return b;
  }
  const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; if (Math.abs(A[p][i]) < 1e-6) return null; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } } for (let i = n - 1; i >= 0; i--) { for (let c = i + 1; c < n; c++) b[i] -= A[i][c] * b[c]; b[i] /= A[i][i]; } return b; };
  /* how the second picture has slid (x, y), turned and spread, against the first. Things that move by themselves, like a cat or a television, don't fit and count for less each time round */
  function shift(a, b) {
    let X = 0, Y = 0, R = 0, S = 0, left = 0, used = 0; for (let go = 0; go < 9; go++) {
      const A = Array.from({ length: 4 }, () => [0, 0, 0, 0]), B = [0, 0, 0, 0], soft = go < 3 ? 14 : 6; left = used = 0;
      for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const u = x - W / 2, v = y - H / 2, px = x + X + S * u - R * v, py = y + Y + S * v + R * u; if (px < 2 || py < 2 || px > W - 4 || py > H - 4) continue; const i = px | 0, j = py | 0, f = px - i, h = py - j, q = j * W + i;
        const at_ = (o) => (b[q + o] * (1 - f) + b[q + o + 1] * f) * (1 - h) + (b[q + o + W] * (1 - f) + b[q + o + W + 1] * f) * h, e = at_(0) - a[y * W + x], gx = (at_(1) - at_(-1)) / 2, gy = (at_(W) - at_(-W)) / 2, w = 1 / (1 + (e / soft) ** 2) ** 2, J = [gx, gy, gy * u - gx * v, gx * u + gy * v];
        for (let r = 0; r < 4; r++) { B[r] -= w * J[r] * e; for (let c = 0; c < 4; c++) A[r][c] += w * J[r] * J[c]; } left += w * Math.abs(e); used += w; }
      if (A[3][3] < 9e4) return null;   /* too dark, or a bare wall: there's nothing to go by */ const d = solve(A, B); if (!d) return null; X += d[0]; Y += d[1]; R += d[2]; S += d[3]; if (Math.hypot(X, Y) > 11 || Math.abs(S) > 0.2) return null; if (Math.abs(d[0]) + Math.abs(d[1]) < 0.01 && Math.abs(d[3]) < 1e-4) break; }
    return used < N * 0.3 || left / used > 5 ? null : { x: X, y: Y, turn: R, spread: S };
  }
  /* metres forward since the last look. now: thousandths of a second. turning: degrees a second */
  function see(v, now, turning) {
    const vw = v.videoWidth || v.width, vh = v.videoHeight || v.height; if (!vw) return 0; if (now - at < 95) return 0; const gap = now - at; at = now; const b = grey(v, vw, vh), a = was; was = b; if (!a || gap > 400 || turning > 55) { pace *= 0.5; return 0; }
    const m = shift(a, b); if (!m) { pace *= 0.6; return 0; } const go = Math.max(-1.6, Math.min(1.6, m.spread * ROOM / (gap / 1000))); pace += (go - pace) * 0.3; return Math.abs(pace) < 0.19 ? 0 : pace * gap / 1000;
  }
  /* ---------- the beat of walking ---------- */
  const HZ = 25, LEN = 60, buf = []; let next = 0, sum = 0, many = 0, beat = 0, last = 0;
  /* up: how hard the phone is being pushed up, without its weight. Gives nothing back: ask rate() */
  function sway(up, now) {
    if (!next || Math.abs(now - next) > 600) { next = now; buf.length = 0; sum = many = 0; beat = last = 0; } sum += up; many++; if (now < next + 1000 / HZ) return; next += 1000 / HZ; buf.push(sum / many); sum = many = 0; if (buf.length > LEN) buf.shift(); if (buf.length < LEN * 0.7 || now - last < 240) return; last = now;
    const n = buf.length, s = buf.map((_, i) => { let a = 0, k = 0, b = 0, l = 0; for (let j = i - 1; j <= i + 1; j++) if (j >= 0 && j < n) { a += buf[j]; k++; } for (let j = i - 12; j <= i + 12; j++) if (j >= 0 && j < n) { b += buf[j]; l++; } return a / k - b / l; }), e = Math.sqrt(s.reduce((x, y) => x + y * y, 0) / n); if (e < 0.09 || e > 6) { beat = 0; return; }
    let top = 0, lag = 0; const C = []; for (let L = 7; L <= 25; L++) { let a = 0, b = 0, c = 0; for (let i = L; i < n; i++) { a += s[i] * s[i - L]; b += s[i] * s[i]; c += s[i - L] * s[i - L]; } C[L] = a / Math.sqrt(b * c || 1); }
    for (let L = 9; L <= 24; L++) if (C[L] > C[L - 1] && C[L] >= C[L + 1] && C[L] > top + 0.08) { top = C[L]; lag = L; } beat = top > 0.62 ? HZ / lag : 0;
  }
  return { see, sway, shift, blank, rate: () => beat, pace: () => pace, back: () => pace < -0.3 };
})();
