/* The scenery and the two sounds of one tale, story-aberdyfi.html, which is reached only from the ferryman's star (ADDING.md). Old paintings, darkened to one night, with the water moved in front of them. It goes down: her window, the drowned street, two wells, and up again into an empty room. Pictures are img/ab_*.webp */
(function () {
  "use strict";
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, TAU = Math.PI * 2;
  const off = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return [c, c.getContext("2d")]; };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, P = {}, NAMES = ["bay", "room", "street", "stones", "door", "ripple", "light", "lake", "bed", "sea", "ferry", "ferry_dark"];

  Scenes.deep = function (cv) {
    const g = cv.getContext("2d"); let W = 0, H = 0, lid = null, dot = null, vig = null, last = 0, lvl = 0, shut = 0, gush = 0, was = false, wx = 0, wy = 0, low = null, lg = null;
    NAMES.forEach((n) => { if (P[n]) return; const i = (P[n] = new Image()); i.decoding = "async"; i.onload = () => { i.ok = true; if (n === "door" && W) planks(); if (calm) window.dispatchEvent(new Event("resize")); }; i.src = "img/" + (/^ferry/.test(n) ? "" : "ab_") + n + ".webp"; });
    /* a picture filling the screen. fx, fy: the part of it that stays in view. z: how close */
    function fill(i, fx, fy, z, a, c) { if (!i.ok || a < 0.004) return null; const k = Math.max(W / i.width, H / i.height) * z, w = W / k, h = H / k, x = clamp(fx * i.width - w / 2, 0, i.width - w), y = clamp(fy * i.height - h / 2, 0, i.height - h); (c || g).globalAlpha = a; (c || g).drawImage(i, x, y, w, h, 0, 0, W, H); (c || g).globalAlpha = 1; return { x, y, k }; }
    const glow = (x, y, r, col, a) => { if (a < 0.005) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(" + col + "," + a + ")"); q.addColorStop(0.4, "rgba(" + col + "," + a * 0.3 + ")"); q.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    /* light coming down through water, and moving over whatever it falls on */
    function caustic(t, a, x0, y0, w, h, sz) { const i = P.light; if (!i.ok || a < 0.01) return; g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.globalCompositeOperation = "lighter"; for (let n = 0; n < 2; n++) { const s = sz * (n ? 1.37 : 1), dx = (t * (n ? -11 : 8) * sz / 500) % s, dy = (Math.sin(t * 0.21 + n * 2) * 0.12 + t * (n ? 0.011 : -0.008)) % 1 * s; g.globalAlpha = a * (n ? 0.55 : 0.8); for (let y = y0 - s + ((dy + s) % s); y < y0 + h; y += s) for (let x = x0 - s + ((dx + s) % s); x < x0 + w; x += s) g.drawImage(i, x, y, s + 1, s + 1); } g.restore(); }
    /* moonlight broken up on the sea */
    function glitter(t, x, y, w, h, n, a) { g.globalCompositeOperation = "lighter"; for (let i = 0; i < n; i++) { const q = (i * 0.618034) % 1, r = (i * 0.754877) % 1, d = Math.sin(t * (0.7 + q * 1.3) + i * 2.4); if (d < 0.2) continue; const yy = y + r * h, sp = 0.25 + r * 0.9; g.globalAlpha = a * (d - 0.2); g.fillStyle = "#c9dcd6"; g.fillRect(x + (q - 0.5) * w * sp + Math.sin(t * 0.5 + i) * w * 0.02, yy, w * 0.05 * (0.4 + r), Math.max(1, H * 0.0016)); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }

    /* the door of the well, made once out of the planks */
    function planks() {
      const s = Math.round(Math.min(W, H) * 0.7), [c, k] = off(s, s); lid = null;
      if (P.door.ok) { k.save(); k.beginPath(); k.arc(s / 2, s / 2, s * 0.485, 0, TAU); k.clip(); k.drawImage(P.door, 0, 0, s, s);
        /* two battens across the planks, and an iron ring */
        for (const y of [0.24, 0.66]) { k.fillStyle = "rgba(0,0,0,.55)"; k.fillRect(0, s * (y + 0.012), s, s * 0.105); k.save(); k.beginPath(); k.rect(0, s * y, s, s * 0.09); k.clip(); k.translate(s / 2, s * (y + 0.045)); k.rotate(Math.PI / 2); k.drawImage(P.door, 100, 0, 150, 640, -s * 0.07, -s / 2, s * 0.14, s); k.restore(); k.fillStyle = "rgba(255,240,210,.07)"; k.fillRect(0, s * y, s, s * 0.008); }
        const q = k.createRadialGradient(s * 0.42, s * 0.38, s * 0.1, s / 2, s / 2, s * 0.5); q.addColorStop(0, "rgba(190,220,215,.10)"); q.addColorStop(0.6, "rgba(0,0,0,0)"); q.addColorStop(1, "rgba(0,0,0,.62)"); k.fillStyle = q; k.fillRect(0, 0, s, s); k.restore();
        k.lineWidth = s * 0.017; k.strokeStyle = "rgba(0,0,0,.7)"; k.beginPath(); k.arc(s * 0.505, s * 0.505, s * 0.062, 0, TAU); k.stroke(); k.strokeStyle = "#4a4d4c"; k.lineWidth = s * 0.012; k.beginPath(); k.arc(s / 2, s / 2, s * 0.062, 0, TAU); k.stroke(); k.fillStyle = "#33383a"; k.fillRect(s * 0.485, s * 0.425, s * 0.03, s * 0.03); lid = c; }
    }
    function size(w, h) {
      W = w; H = h; planks();
      const [d, dk] = off(32, 32), q2 = dk.createRadialGradient(16, 16, 0, 16, 16, 16); q2.addColorStop(0, "rgba(214,240,234,1)"); q2.addColorStop(0.4, "rgba(170,214,208,.35)"); q2.addColorStop(1, "rgba(170,214,208,0)"); dk.fillStyle = q2; dk.fillRect(0, 0, 32, 32); dot = d;
      vig = g.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.hypot(W, H) * 0.56); vig.addColorStop(0, "rgba(1,4,7,0)"); vig.addColorStop(1, "rgba(1,4,7,.8)"); [low, lg] = off(W / 2, H / 2);
    }

    /* the bay at night, and her window over it */
    function above(s, t, a) {
      const z = 1.02 + 0.03 * Math.sin(t * 0.06), v = fill(P.bay, W < H ? 0.5 : 0.52, 0.5, z, a); if (v) { const x = (0.505 * P.bay.width - v.x) * v.k, y = (0.735 * P.bay.height - v.y) * v.k; glitter(t, x, y, P.bay.width * 0.1 * v.k, P.bay.height * 0.27 * v.k, 60, 0.5 * a); glow((0.51 * P.bay.width - v.x) * v.k, (0.53 * P.bay.height - v.y) * v.k, H * 0.3, "190,214,206", 0.12 * a * (0.8 + 0.2 * Math.sin(t * 0.31))); }
      const r = (s.room || 0) * a; if (r > 0.004) { const k = ease(s.lean || 0), fx = W < H ? mix(0.6, 0.77, k) : mix(0.5, 0.62, k), u = fill(P.room, fx, mix(0.5, 0.42, k), mix(1.0, 1.14, k), r); if (u) { g.fillStyle = "rgba(2,6,11," + 0.16 * r + ")"; g.fillRect(0, 0, W, H); const X = (0.915 * P.room.width - u.x) * u.k, Y = (0.33 * P.room.height - u.y) * u.k; glow(X, Y, H * 0.36, "150,186,196", 0.2 * r * (0.85 + 0.15 * Math.sin(t * 0.4)));
        glitter(t, X, Y + 0.035 * P.room.height * u.k, P.room.width * 0.05 * u.k, P.room.height * 0.05 * u.k, 16, 0.5 * r); } }
    }

    /* the drowned street, under the water */
    const LAMPS = [[0.107, 0.652], [0.268, 0.652], [0.232, 0.758], [0.095, 0.752], [0.552, 0.70], [0.488, 0.345], [0.61, 0.72], [0.845, 0.66]];
    function street(s, t, a) {
      const i = P.street; if (!i.ok || a < 0.004) return; const up = ease(s.tower || 0), port = W < H, k = Math.max(W / i.width, H / i.height) * mix(1.03, 1.12, up), w = W / k, h = H / k, x = clamp((port ? mix(0.36, 0.53, up) : 0.5) * i.width - w / 2, 0, i.width - w), y = clamp(mix(0.6, 0.38, up) * i.height - h / 2, 0, i.height - h);
      g.globalAlpha = a; const n = 46, sh = h / n, dh = H / n; for (let q = 0; q < n; q++) { const o = Math.sin(t * 0.9 + q * 0.33) * 0.0024 * i.width + Math.sin(t * 0.53 + q * 0.13) * 0.002 * i.width; g.drawImage(i, clamp(x + o, 0, i.width - w), y + q * sh, w, sh + 0.6, 0, q * dh, W, dh + 1); } g.globalAlpha = 1;
      /* some of the windows are lit */
      g.globalCompositeOperation = "lighter"; LAMPS.forEach(([lx, ly], n) => { const on = ease((s.lamps || 0) * 1.7 - n * 0.09), X = (lx * i.width - x) * k + Math.sin(t * 0.9 + ly * 15) * 2, Y = (ly * i.height - y) * k; if (X < -80 || X > W + 80) return; const f = 0.75 + 0.25 * Math.sin(t * (1.1 + n * 0.23) + n * 2); glow(X, Y, H * 0.055, "232,178,96", 0.55 * a * on * f); glow(X, Y, H * 0.014, "255,220,150", 0.9 * a * on * f); });
      /* the bell: rings going out from the top of the tower */
      const b = s.toll || 0; if (b > 0.01) { const X = (0.497 * i.width - x) * k, Y = (0.24 * i.height - y) * k; for (let q = 0; q < 4; q++) { const e = ((t * 0.13 + q / 4) % 1); g.globalAlpha = a * b * 0.34 * Math.sin(Math.PI * e) * (1 - e); g.strokeStyle = "#bfe3da"; g.lineWidth = 1 + H * 0.004 * (1 - e); g.beginPath(); g.ellipse(X, Y, H * (0.03 + e * 0.6), H * (0.022 + e * 0.42), 0, 0, TAU); g.stroke(); } }
      /* shafts of moonlight, and bits hanging in the water */
      for (let q = 0; q < 5; q++) { const X = W * (0.12 + q * 0.2) + Math.sin(t * 0.13 + q) * W * 0.05, wd = W * (0.05 + 0.03 * Math.sin(q * 3)), L = g.createLinearGradient(0, 0, 0, H * 0.75); L.addColorStop(0, "rgba(120,196,190," + 0.13 * a * (0.6 + 0.4 * Math.sin(t * 0.37 + q * 1.7)) + ")"); L.addColorStop(1, "rgba(120,196,190,0)"); g.globalAlpha = 1; g.fillStyle = L; g.beginPath(); g.moveTo(X, 0); g.lineTo(X + wd, 0); g.lineTo(X + wd * 2.4 - W * 0.12, H * 0.75); g.lineTo(X - W * 0.16, H * 0.75); g.fill(); }
      for (let q = 0; q < 34; q++) { const a1 = (q * 0.618) % 1, b1 = (q * 0.7548 + t * 0.006 * (1 + a1)) % 1, z = (1 + 2.6 * ((q * 0.4142) % 1)) * H / 700; g.globalAlpha = a * 0.34 * Math.sin(Math.PI * b1); g.drawImage(dot, a1 * W + Math.sin(t * 0.2 + q) * 14, (1 - b1) * H, z * 2, z * 2); }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; caustic(t, 0.12 * a, 0, H * 0.72, W, H * 0.28, H * 0.34);
    }

    /* the top of the water, coming up the screen over whatever was there. k: 0 below the bottom, 1 over the top */
    function rising(k, t, under) {
      if (k < 0.004) return; const y = H * (1.06 - 1.14 * k), wave = (x) => y + Math.sin(x / W * 7 + t * 1.3) * H * 0.009 + Math.sin(x / W * 17 - t * 1.9) * H * 0.004;
      g.save(); g.beginPath(); g.moveTo(0, H + 2); for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, wave(x)); g.lineTo(W + 12, H + 2); g.closePath(); g.clip(); under(); g.restore();
      if (k < 0.985) { g.globalCompositeOperation = "lighter"; for (const [d, al, lw] of [[0, 0.5, 2.2], [H * 0.008, 0.16, 7]]) { g.beginPath(); for (let x = 0; x <= W + 12; x += 12) { const Y = wave(x) + d; x ? g.lineTo(x, Y) : g.moveTo(x, Y); } g.strokeStyle = "rgba(176,220,212," + al + ")"; g.lineWidth = lw; g.stroke(); } g.globalCompositeOperation = "source-over"; }
    }

    /* water, looked straight down on */
    function pool(t, x, y, w, h, a, bright) { const i = P.ripple; g.fillStyle = "rgba(2,13,18," + a + ")"; g.fillRect(x, y, w, h); if (!i.ok) return; const s = Math.max(w, h) * 1.25; g.globalCompositeOperation = "lighter"; for (let n = 0; n < 2; n++) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(t * (n ? -0.016 : 0.021) + n * 2.1); const q = s * (1.12 + 0.07 * Math.sin(t * 0.5 + n * 2)); g.globalAlpha = a * bright * (n ? 0.5 : 0.62); g.drawImage(i, -q * 0.62, -q * 0.68, q * 1.3, q * 1.3); g.restore(); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }

    /* a well, from right above it. door: it has one. The reader can hold it shut */
    function well(s, t, dt, a) {
      const door = clamp(s.door == null ? 1 : s.door, 0, 1), two = s.plain || 0, i = P.stones; if (a < 0.004) return;
      const R = Math.min(W * 0.27, H * 0.2, 190 * (W / innerWidth)) * mix(1, 0.62, two), tx = s.hx ? s.hx : W / 2, ty = clamp(s.hy || H * 0.5, H * 0.2, H * 0.72); if (!wy || a < 0.05) { wx = tx; wy = ty; } { const q = calm ? 1 : Math.min(1, dt * 14); wx += (tx - wx) * q; wy += (ty - wy) * q; } const X = wx, Y = mix(wy, H * 0.27, two);
      const open = 1 - door, held = s.held || 0, flood = s.flood || 0;
      /* how far the water has got: it works at the door, goes back down while it's held, and comes up when it's let go */
      if (held > 0.5) { was = true; gush = 0; } else if (was) { was = false; gush = 1; }
      gush = two > 0.3 ? 0 : Math.max(0, gush - dt * 0.085); const want = Math.max(held > 0.1 ? 0.02 : 0.16 + 0.05 * Math.sin(t * 0.7), gush > 0 ? 0.42 + gush * 0.5 : 0, flood); lvl += (want - lvl) * (calm ? 1 : Math.min(1, dt * (held > 0.1 ? 1.5 : gush > 0.6 ? 2.6 : 1.1))); shut += (held - shut) * (calm ? 1 : Math.min(1, dt * 6));
      const push = (1 - shut) * (0.5 + 0.5 * Math.sin(t * 2.1) * Math.sin(t * 0.83)) * clamp(lvl * 3, 0, 1), out = clamp((lvl - 0.12) / 0.88, 0, 1);
      g.globalAlpha = a; g.fillStyle = "#03070b"; g.fillRect(0, 0, W, H); if (i.ok) { const k = R / (0.1935 * i.width), w = i.width * k, h = i.height * k, far = Math.max(1, Math.max(W, H * 1.3) / w * 1.25); 
        /* one photograph doesn't reach the edges of a phone, so it's laid again, turned, further out, and the join is lost in the dark */
        g.save(); g.translate(X, Y); if (two < 0.9) for (const [rx, ry, an] of [[-1, 0, Math.PI], [1, 0, Math.PI], [0, -1, Math.PI], [0, 1, Math.PI], [-1, -1, 0], [1, -1, 0], [-1, 1, 0], [1, 1, 0]]) { const cx = rx * w * 0.985 + 0.02 * w, cy = ry * h * 0.985 - 0.04 * h; if (Math.abs(cx + X - W / 2) > (W + w) / 2 || Math.abs(cy + Y - H / 2) > (H + h) / 2) continue; g.save(); g.translate(cx, cy); g.rotate(an); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); }
        g.drawImage(i, -0.48 * w, -0.5405 * h, w, h); g.restore(); }
      /* round Mererid's there's nothing but the dark plain */
      const D = g.createRadialGradient(X, Y, R * mix(1.2, 1.05, two), X, Y, R * mix(3.7, 2.5, two)); D.addColorStop(0, "rgba(2,6,9,0)"); D.addColorStop(1, "rgba(2,6,9," + mix(0.9, 0.97, two) + ")"); g.fillStyle = D; g.fillRect(0, 0, W, H);
      /* wet stone */
      const wet = clamp(out * 2.2, 0, 1); if (wet > 0.01) { const q = R * (1 + out * 5.5); const Q = g.createRadialGradient(X, Y, R * 0.8, X, Y, q); Q.addColorStop(0, "rgba(3,20,26," + 0.72 * wet + ")"); Q.addColorStop(0.75, "rgba(3,20,26," + 0.5 * wet + ")"); Q.addColorStop(1, "rgba(3,20,26,0)"); g.fillStyle = Q; g.fillRect(0, 0, W, H); }
      /* the shaft, and the water in it */
      g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); g.fillStyle = "#010406"; g.fillRect(X - R, Y - R, R * 2, R * 2); const m = mix(0.62, 1, clamp(lvl * 1.7, 0, 1)); g.beginPath(); g.arc(X, Y, R * m, 0, TAU); g.clip(); g.globalAlpha = 1; pool(t * 1.5, X - R, Y - R, R * 2, R * 2, a, mix(0.75, 1.5, lvl)); g.restore();
      g.globalAlpha = a; const sh = g.createRadialGradient(X, Y, R * 0.72, X, Y, R * 1.05); sh.addColorStop(0, "rgba(0,2,4,0)"); sh.addColorStop(0.93, "rgba(0,2,4," + 0.85 * (1 - out) + ")"); sh.addColorStop(1, "rgba(0,2,4,0)"); g.fillStyle = sh; g.beginPath(); g.arc(X, Y, R * 1.05, 0, TAU); g.fill();
      /* the door: it shivers and lifts on the water, sits hard down when it's held, and slides off when she forgets it */
      if (two < 0.99 && lid) { const j = push * (0.4 + lvl), L = R * 2.03 * (1 - 0.02 * shut + 0.03 * j), ox = open * R * 2.3 + Math.sin(t * 13) * j * R * 0.012, oy = -open * R * 1.0 + Math.cos(t * 11) * j * R * 0.012, sd = R * (0.05 + 0.1 * j + 0.06 * open) * (1 - 0.7 * shut); g.save(); g.globalAlpha = a * (1 - two) * (1 - ease(open * 1.6 - 0.7)); g.translate(X + ox, Y + oy); g.rotate(-0.12 + open * 1.1 + Math.sin(t * 1.7) * 0.012 * j); g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = sd * 3; g.shadowOffsetY = sd; g.drawImage(lid, -L / 2, -L / 2, L, L); g.restore(); g.globalAlpha = 1;
        /* water getting out round the edge of it */
        const jets = (1 - shut) * (1 - open) * clamp(lvl * 2.4, 0, 1); if (jets > 0.02) { g.globalCompositeOperation = "lighter"; for (let q = 0; q < 46; q++) { const an = q * 2.39996, e = (t * (0.5 + (q % 5) * 0.11) + q * 0.37) % 1, r = R * (0.98 + e * (0.16 + 0.85 * lvl)), z = R * 0.05 * (1 - e * 0.5); g.globalAlpha = a * jets * 0.6 * Math.sin(Math.PI * e); g.drawImage(dot, X + Math.cos(an) * r - z, Y + Math.sin(an) * r - z, z * 2, z * 2); } g.globalCompositeOperation = "source-over"; }
      }
      /* and out over the ground */
      if (out > 0.04) { const q = R * (0.9 + Math.pow(out, 1.4) * Math.hypot(W, H) / R * 0.95); lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = "source-over"; lg.clearRect(0, 0, W, H); lg.beginPath(); for (let n = 0; n <= 72; n++) { const an = n / 72 * TAU, r = q * (1 + 0.09 * Math.sin(an * 3 + t * 0.5) + 0.05 * Math.sin(an * 7 - t * 0.8) + 0.02 * Math.sin(an * 13 + t)); lg.lineTo((X + Math.cos(an) * r) / 2, (Y + Math.sin(an) * r) / 2); } lg.closePath(); lg.fillStyle = "rgba(4,24,31,.9)"; lg.fill(); lg.globalCompositeOperation = "source-atop"; const u = P.ripple; if (u.ok) for (let n = 0; n < 2; n++) { lg.save(); lg.translate(X / 2, Y / 2); lg.rotate(t * (n ? -0.02 : 0.026) + n * 2); lg.globalCompositeOperation = "source-atop"; lg.globalAlpha = n ? 0.42 : 0.62; const z = Math.max(q, Math.max(W, H) * 0.7) * (1.05 + 0.05 * Math.sin(t * 0.6 + n)); lg.drawImage(u, -z * 0.62, -z * 0.68, z * 1.3, z * 1.3); lg.restore(); } lg.globalAlpha = 1;
        g.globalAlpha = a * clamp(out * 3, 0, 1) * mix(0.86, 0.96, out); g.drawImage(low, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = "lighter"; for (let n = 0; n < 5; n++) { const e = (t * 0.22 + n / 5) % 1; g.globalAlpha = a * out * 0.28 * Math.sin(Math.PI * e); g.strokeStyle = "#a9d8d0"; g.lineWidth = Math.max(1, R * 0.018); g.beginPath(); g.arc(X, Y, R * (0.3 + e * 3.4), 0, TAU); g.stroke(); } g.globalCompositeOperation = "source-over"; caustic(t, 0.12 * out * a, 0, 0, W, H, H * 0.42); }
      g.globalAlpha = 1;
    }

    /* the lake that it made, with somebody up on the high ground */
    function lake(s, t, a) {
      const i = P.lake, port = W < H, v = fill(i, port ? 0.56 : 0.5, port ? 0.55 : 0.62, port ? 1.12 : 1.02, a); if (!v) return; const at = (x, y) => [(x * i.width - v.x) * v.k, (y * i.height - v.y) * v.k], [lx, ly] = at(0.44, 0.83); glitter(t, lx, ly, i.width * 0.3 * v.k, i.height * 0.12 * v.k, 34, 0.35 * a);
      const w = (s.woman || 0) * a; if (w > 0.01) { /* she goes along the ridge, stops, and turns back */ const q = t * 0.055, k = 0.5 + 0.5 * Math.sin(q + 0.35 * Math.sin(q * 2.3)), rx = port ? mix(0.55, 0.735, k) : mix(0.6, 0.86, k), ry = 0.592 - 0.055 * ease((rx - 0.55) / 0.27) + (rx > 0.84 ? (rx - 0.84) * 0.3 : 0), [x, y] = at(rx, ry), h = i.height * 0.026 * v.k, b = 0.72 + 0.28 * Math.sin(t * 0.6), bow = 0.1 + 0.06 * Math.sin(t * 0.9); glow(x, y - h * 0.5, h * 2.2, "168,204,206", 0.26 * w * b); g.save(); g.translate(x, y); g.globalAlpha = w * 0.62 * b; g.fillStyle = "#c3d7d4"; g.shadowColor = "rgba(190,220,216,.8)"; g.shadowBlur = h * 0.3; g.beginPath(); g.moveTo(-h * 0.2, 0); g.quadraticCurveTo(-h * 0.13, -h * 0.5, h * (bow - 0.09), -h * 0.74); g.quadraticCurveTo(h * (bow + 0.02), -h * 0.8, h * (bow + 0.1), -h * 0.72); g.quadraticCurveTo(h * 0.16, -h * 0.4, h * 0.2, 0); g.fill(); g.beginPath(); g.ellipse(h * (bow + 0.05), -h * 0.86, h * 0.075, h * 0.1, 0.3, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1; }
      const L = g.createLinearGradient(0, H * 0.55, 0, H * 0.72); L.addColorStop(0, "rgba(120,160,170,0)"); L.addColorStop(0.5, "rgba(120,160,170," + 0.09 * a + ")"); L.addColorStop(1, "rgba(120,160,170,0)"); g.save(); g.translate(Math.sin(t * 0.05) * W * 0.05, 0); g.fillStyle = L; g.fillRect(-W * 0.1, H * 0.5, W * 1.2, H * 0.25); g.restore();
    }

    /* the open sea, over the whole of the land */
    function sea(t) { g.fillStyle = "#03111a"; g.fillRect(0, 0, W, H); const i = P.sea; if (i.ok) { const k = Math.max(W / i.width, H / i.height) * 1.1, w = W / k, h = H / k, n = 40; for (let q = 0; q < n; q++) { const o = Math.sin(t * 0.7 + q * 0.4) * i.width * 0.004 * (0.4 + q / n), v = Math.sin(t * 0.9 - q * 0.55) * i.height * 0.004 * (q / n); g.drawImage(i, (i.width - w) / 2 + o, clamp((i.height - h) / 2 + q * h / n + v, 0, i.height - h / n), w, h / n + 0.6, 0, q * H / n, W, H / n + 1); } }
      /* swells coming in */ for (let q = 0; q < 6; q++) { const e = (t * 0.05 + q / 6) % 1, y = H * (0.02 + e * e), L = g.createLinearGradient(0, y - H * 0.05 * (0.3 + e), 0, y + H * 0.05 * (0.3 + e)); L.addColorStop(0, "rgba(150,205,198,0)"); L.addColorStop(0.5, "rgba(150,205,198," + 0.09 * Math.sin(Math.PI * e) + ")"); L.addColorStop(0.56, "rgba(0,4,8," + 0.34 * Math.sin(Math.PI * e) + ")"); L.addColorStop(1, "rgba(0,4,8,0)"); g.fillStyle = L; g.fillRect(0, y - H * 0.08, W, H * 0.16); } glitter(t, W / 2, 0, W * 0.7, H, 70, 0.28); }

    /* his room, with nobody in it */
    function empty(s, t, a) {
      const i = P.bed, v = fill(i, W < H ? 0.4 : 0.45, W < H ? 0.45 : 0.52, 1.03, a); if (!v) return; g.fillStyle = "rgba(2,6,11," + 0.06 * a + ")"; g.fillRect(0, 0, W, H); const x = (0.07 * i.width - v.x) * v.k, y = (0.36 * i.height - v.y) * v.k, b = 0.8 + 0.2 * Math.sin(t * 0.27);
      glow(x, y, H * 0.42, "150,190,200", 0.16 * a * b); /* the moon goes in, and comes out again */ const m = ease(0.5 + 0.5 * Math.sin(t * 0.17)); g.fillStyle = "rgba(1,4,8," + 0.26 * a * m + ")"; g.fillRect(0, 0, W, H);
      /* a door behind us has been opened: its light comes over the floor and up the empty bed */
      const o = ease((s.near || 0) * 2.4) * a; if (o > 0.01) { const X = W * 0.5, wd = W * (W < H ? 0.34 : 0.16) * o, top = H * 0.44, L = g.createLinearGradient(0, top, 0, H); L.addColorStop(0, "rgba(176,206,204,0)"); L.addColorStop(0.25, "rgba(176,206,204," + 0.16 * o + ")"); L.addColorStop(1, "rgba(176,206,204," + 0.36 * o + ")"); g.globalCompositeOperation = "lighter"; g.fillStyle = L; for (let e = 1.3; e > 0.55; e -= 0.05) { g.globalAlpha = 0.085; g.beginPath(); g.moveTo(X - wd * 0.42 * e, top); g.lineTo(X + wd * 0.5 * e, top); g.lineTo(X + wd * 1.35 * e, H); g.lineTo(X - wd * 0.75 * e, H); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    }

    /* the ferryman's lantern, the one on his own page. It stands there cold when the boat is waiting, and lights when the younger man takes the pole: the man in the poem is who he was (James, 29 December 2026) */
    function lantern(s, t, a) {
      if (a < 0.004 || !P.ferry_dark.ok) return; const z = W < H ? 1.02 : 1.0, fy = W < H ? 0.5 : 0.56, v = fill(P.ferry_dark, 0.5, fy, z, a), l = ease(s.lit || 0), f = 0.9 + 0.07 * Math.sin(t * 5.1) * Math.sin(t * 1.9) + 0.03 * Math.sin(t * 11); if (!v || l < 0.004) return;
      fill(P.ferry, 0.5, fy, z, a * l * f); const x = (0.5 * 1254 - v.x) * v.k, y = (0.63 * 1254 - v.y) * v.k; g.globalCompositeOperation = "lighter"; glow(x, y, 1254 * 0.3 * v.k, "255,168,78", 0.24 * a * l * f); g.globalCompositeOperation = "source-over"; glitter(t, x, 1254 * 0.7 * v.k - v.y * v.k, 1254 * 0.5 * v.k, 1254 * 0.2 * v.k, 22, 0.16 * a);
    }

    const s_ferry = (s) => s.ferry || 0;
    /* his room again, from under the water */
    function sunk(s, t) {
      const i = P.bed; g.fillStyle = "#03151b"; g.fillRect(0, 0, W, H); if (!i.ok) return; const fx = W < H ? 0.4 : 0.45, fy = W < H ? 0.45 : 0.52, k = Math.max(W / i.width, H / i.height) * 1.05, w = W / k, h = H / k, x = clamp(fx * i.width - w / 2, 0, i.width - w), y = clamp(fy * i.height - h / 2, 0, i.height - h), n = 46;
      g.globalAlpha = 0.95; for (let q = 0; q < n; q++) g.drawImage(i, clamp(x + (Math.sin(t * 0.9 + q * 0.33) * 0.005 + Math.sin(t * 0.53 + q * 0.13) * 0.004) * i.width, 0, i.width - w), y + q * h / n, w, h / n + 0.6, 0, q * H / n, W, H / n + 1);
      const T = g.createLinearGradient(0, 0, 0, H); T.addColorStop(0, "rgba(14,84,92,.6)"); T.addColorStop(0.55, "rgba(6,52,62,.66)"); T.addColorStop(1, "rgba(2,22,30,.84)"); g.globalAlpha = 1; g.fillStyle = T; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter"; for (let q = 0; q < 4; q++) { const X = W * (0.1 + q * 0.24) + Math.sin(t * 0.13 + q) * W * 0.05, wd = W * 0.06, L = g.createLinearGradient(0, 0, 0, H * 0.7); L.addColorStop(0, "rgba(120,196,190," + 0.12 * (0.6 + 0.4 * Math.sin(t * 0.37 + q * 1.7)) + ")"); L.addColorStop(1, "rgba(120,196,190,0)"); g.fillStyle = L; g.beginPath(); g.moveTo(X, 0); g.lineTo(X + wd, 0); g.lineTo(X + wd * 2.4 - W * 0.1, H * 0.7); g.lineTo(X - W * 0.14, H * 0.7); g.fill(); }
      for (let q = 0; q < 30; q++) { const a1 = (q * 0.618) % 1, b1 = (q * 0.7548 + t * 0.006 * (1 + a1)) % 1, z = (1 + 2.6 * ((q * 0.4142) % 1)) * H / 700; g.globalAlpha = 0.3 * Math.sin(Math.PI * b1); g.drawImage(dot, a1 * W + Math.sin(t * 0.2 + q) * 14, (1 - b1) * H, z * 2, z * 2); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; caustic(t, 0.12, 0, H * 0.5, W, H * 0.5, H * 0.34);
      /* his light, up on the top of the water. The boat has stopped, and only rocks */ if (s_ferry(s) > 0.5) { const x = W * (0.52 + 0.014 * Math.sin(t * 0.31)), y = H * 0.3 + Math.sin(t * 0.6) * H * 0.006, f = 0.85 + 0.15 * Math.sin(t * 3.7) * Math.sin(t * 1.3), r = Math.min(W, H); g.globalCompositeOperation = "lighter"; glow(x, y, r * 0.34, "255,178,92", 0.42 * f); glow(x, y, r * 0.05, "255,232,190", 0.85 * f); g.globalCompositeOperation = "source-over"; }
    }

    function draw(s, t) {
      const dt = clamp(t - last, 0, 0.1); last = t; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.fillStyle = "#04070a"; g.fillRect(0, 0, W, H);
      const dw = s.down || 0, wl = s.well || 0, lk = s.lake || 0, bd = s.bed || 0, sa = s.sea || 0; if (wl < 0.02) { lvl = 0; gush = 0; was = false; }
      if (wl < 0.995 && lk < 0.995 && bd < 0.995) { if (dw < 0.99) above(s, t, 1); rising(dw, t, () => { g.fillStyle = "#03141a"; g.fillRect(0, 0, W, H); street(s, t, 1); }); }
      if (wl > 0.004 && lk < 0.995 && sa < 0.985) well(s, t, dt, wl); lake(s, t, lk); if (sa > 0.004 && bd < 0.995) rising(sa, t, () => sea(t)); empty(s, t, bd); lantern(s, t, ease(s.ferry || 0) * bd); if (bd > 0.9 && (s.fill || 0) > 0.004) rising(s.fill, t, () => sunk(s, t));
      g.fillStyle = vig; g.fillRect(0, 0, W, H);
    }
    return { size, draw, quick: (s) => (s.well || 0) > 0.3 || ((s.down || 0) > 0.03 && s.down < 0.97) || ((s.sea || 0) > 0.03 && s.sea < 0.97) || ((s.fill || 0) > 0.03 && s.fill < 0.97) };
  };

  /* ---------- its own sounds ---------- each is given the desk (ac), where to play (g), how much echo (send) and how to turn it up (set) */
  const rand = Math.random, loop = (ac, n) => { const s = ac.createBufferSource(); s.buffer = SACore.noise(ac, n, 3); s.loop = true; return s; };
  Scenes.sounds = {
    /* bells under the sea: three strokes, a long way down, and then nothing. Not again until the reader has gone away and come back */
    toll(ac, g, send, set) {
      send.gain.value = 1.5; let done = false; const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1150; lp.Q.value = 0.3; lp.connect(g);
      const strike = (t, f, v) => [[0.5, 0.5, 5.5], [1, 1, 4.6], [1.19, 0.5, 3.4], [1.5, 0.32, 2.4], [2, 0.42, 2], [2.66, 0.12, 1.1]].forEach(([m, a, d]) => { const o = ac.createOscillator(), e = ac.createGain(), w = ac.createOscillator(), wg = ac.createGain(); o.frequency.value = f * m; w.frequency.value = 0.35; wg.gain.value = f * m * 0.0035; w.connect(wg); wg.connect(o.frequency); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(0.021 * a * v, t + 0.05); e.gain.exponentialRampToValueAtTime(0.0002, t + d); o.connect(e); e.connect(lp); [o, w].forEach((x) => { x.start(t); x.stop(t + d + 0.05); }); });
      return { set: (v) => { set(v < 0.03 ? 0 : 1); if (v < 0.03) done = false; else if (v > 0.5 && !done) { done = true; const t = ac.currentTime + 0.3; strike(t, 466, 0.7); strike(t + 2.3, 392, 0.9); strike(t + 4.9, 466, 0.5); } }, stop() {} };
    },
    /* a weight of water shifting in a stone shaft: it heaves up, slowly, and sinks back, and the door over it takes the strain. No bubbles and no drips: James found them "almost childish and comical" (28 December 2026, 22:41) */
    well(ac, g, send, set) {
      let on = true, lvl = 0, a = 0, b = 0; send.gain.value = 0.9; const N = [["brown", 150, 0.5, 0.9], ["brown", 390, 1.6, 1.5], ["pink", 610, 2.2, 0.32]].map(([n, f, q, k]) => { const s = loop(ac, n), p = ac.createBiquadFilter(), e = ac.createGain(); p.type = "bandpass"; p.frequency.value = f; p.Q.value = q; e.gain.value = 0.0001; s.connect(p); p.connect(e); e.connect(g); s.start(0, rand() * 2); return { s, p, e, f, k }; });
      /* one heave: up over two or three seconds, held, and away again. The hollow of the shaft closes a little as the water comes up it */
      const heave = () => { if (!on) return; const t = ac.currentTime, up = 1.8 + rand() * 1.8, down = 2.4 + rand() * 2.4, v = 0.55 + rand() * 0.45; N.forEach(({ p, e, f, k }, i) => { const d = i * 0.25; e.gain.cancelScheduledValues(t); e.gain.setTargetAtTime(k * v, t + d, up * 0.42); e.gain.setTargetAtTime(k * (0.22 + 0.3 * lvl), t + d + up, down * 0.4); p.frequency.setTargetAtTime(f * (1.1 + rand() * 0.16), t + d, up * 0.5); p.frequency.setTargetAtTime(f * (0.86 + rand() * 0.08), t + d + up, down * 0.5); }); a = setTimeout(heave, (up + down * (0.55 + rand() * 0.45)) * 1000); };
      /* old boards taking a load: a slow, low groan of wood that catches as it goes */
      const strain = () => { if (!on) return; if (lvl > 0.15 && lvl < 0.55) { const t = ac.currentTime + 0.05, d = 0.9 + rand() * 1.3, f = 92 + rand() * 38, o = ac.createOscillator(), k = ac.createGain(), n = 12 + (rand() * 10 | 0); o.type = "sawtooth"; o.frequency.setValueAtTime(f, t); k.gain.setValueAtTime(0.0001, t); for (let i = 1; i <= n; i++) { const q = i / n; o.frequency.linearRampToValueAtTime(f * (1 + 0.16 * Math.sin(q * 2.6) + (rand() - 0.5) * 0.05), t + d * q); k.gain.linearRampToValueAtTime(i === n ? 0.0001 : Math.sin(Math.PI * q) * (0.05 + rand() * 0.11), t + d * q); } [[320, 6, 1], [560, 8, 0.45]].forEach(([c, q, w]) => { const h = ac.createBiquadFilter(), z = ac.createGain(); h.type = "bandpass"; h.frequency.value = c; h.Q.value = q; z.gain.value = w; o.connect(h); h.connect(z); z.connect(k); }); k.connect(g); o.start(t); o.stop(t + d + 0.05); } b = setTimeout(strain, 2600 + rand() * 4200); };
      heave(); b = setTimeout(strain, 1200); return { set: (v) => { lvl = v; set(v); }, stop() { on = false; clearTimeout(a); clearTimeout(b); N.forEach((x) => { try { x.s.stop(); } catch (q) {} }); } };
    },
    /* somebody moaning, low, and a long way back, and crying underneath it. The moan is on top (James, 28 December 2026, 22:41): one long breath with a voice in it, that swells, gives way and sinks. It isn't a wail: it stays low, and it's never held level. The crying is a caught breath or two and a few short falling notes with the mouth nearly shut */
    weep(ac, g, send, set) {
      let on = true, lvl = 0, tm = 0, tq = 0; send.gain.value = 1.7; const pk = SACore.noise(ac, "pink", 7), lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500; lp.Q.value = 0.3; lp.connect(g);
      const breath = (t, d, v, f0, f1) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = pk; s.loop = true; b.type = "bandpass"; b.Q.value = 1.6; b.frequency.setValueAtTime(f0, t); b.frequency.linearRampToValueAtTime(f1, t + d); k.gain.setValueAtTime(0.0001, t); k.gain.linearRampToValueAtTime(v, t + d * 0.6); k.gain.linearRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(k); k.connect(lp); s.start(t, rand() * 5); s.stop(t + d + 0.05); };
      const note = (t, d, f, v) => { const k = ac.createGain(), m = [[430, 5, 1], [980, 7, 0.35]].map(([q, Q, a]) => { const b = ac.createBiquadFilter(), z = ac.createGain(); b.type = "bandpass"; b.frequency.value = q * (0.94 + rand() * 0.12); b.Q.value = Q; z.gain.value = a; k.connect(b); b.connect(z); z.connect(lp); return b; }); k.gain.setValueAtTime(0.0001, t); k.gain.linearRampToValueAtTime(v, t + d * 0.22); k.gain.linearRampToValueAtTime(v * 0.55, t + d * 0.6); k.gain.linearRampToValueAtTime(0.0001, t + d); m[0].frequency.linearRampToValueAtTime(380, t + d);
        const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 5.5 + rand() * 1.8; vg.gain.value = f * 0.02; vib.connect(vg); vib.start(t); vib.stop(t + d + 0.05); for (const [n, a] of [[1, 0.6], [1.004, 0.4]]) { const o = ac.createOscillator(), z = ac.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * n * 1.03, t); o.frequency.linearRampToValueAtTime(f * n * 0.84, t + d); vg.connect(o.frequency); z.gain.value = a; o.connect(z); z.connect(k); o.start(t); o.stop(t + d + 0.05); } breath(t, d, v * 0.9, 900, 600); };
      const cry = () => { if (!on) return; if (lvl < 0.06) { tm = setTimeout(cry, 300); return; } let t = ac.currentTime + 0.05, f = 232 + rand() * 22; const n = 3 + (rand() * 4 | 0); for (let i = 0; i < 1 + (rand() * 2 | 0); i++) { breath(t, 0.16 + rand() * 0.1, 0.075, 900, 1500); t += 0.24 + rand() * 0.08; } for (let i = 0; i < n; i++) { const d = (i === n - 1 ? 0.95 : 0.24) + rand() * 0.24; note(t, d, f, 0.075 * (0.65 + rand() * 0.35) * (1 - i * 0.06)); t += d + 0.05 + rand() * 0.12; f *= 0.965; if (rand() < 0.3) { breath(t, 0.2, 0.1, 900, 1450); t += 0.28; } } breath(t + 0.25, 1.3, 0.07, 700, 1000); tm = setTimeout(cry, (t - ac.currentTime + 2.6 + rand() * 4.5) * 1000); };
      /* the mouth opens from "mm" towards "oh" and shuts again. The voice shakes as it gives way, and breaks off into breath */
      const moan = () => { if (!on) return; if (lvl < 0.06) { tq = setTimeout(moan, 300); return; } const t = ac.currentTime + 0.05, kind = rand(), d = kind < 0.28 ? 1.5 + rand() * 0.8 : 3 + rand() * 3, f = 168 + rand() * 40, top = 0.18 + rand() * 0.26, v = 0.3 * (kind < 0.28 ? 0.6 : 0.8 + rand() * 0.2), two = kind > 0.7 ? 0.62 + rand() * 0.1 : 0,
          /* no two are the same shape. Some swell twice, and some are only a short one, let go of. The pitch wanders and sags instead of going in a line */
          bump = (q, c, w) => Math.exp(-Math.pow((q - c) / w, 2)), w1 = rand() * 6, w2 = rand() * 6, sag = 0.16 + rand() * 0.12, line = (n, fn) => { const c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = fn(i / (n - 1)); return c; }, tune = (q) => 0.95 + 0.11 * bump(q, top, 0.26) + (two ? 0.07 * bump(q, two, 0.12) : 0) - sag * Math.pow(q, 2.4) + 0.012 * Math.sin(q * 9 + w1) + 0.008 * Math.sin(q * 21 + w2), loud = (q) => Math.max(0.0001, Math.min(1, q * 9) * Math.min(1, (1 - q) * 5) * (0.28 + 0.72 * bump(q, top, 0.3) + (two ? 0.4 * bump(q, two, 0.1) : 0)) * (1 + 0.09 * Math.sin(q * 26 + w2))), e = ac.createGain(), src = ac.createGain(), sh = ac.createOscillator(), sg = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain();
        e.gain.value = 0; e.gain.setValueCurveAtTime(line(90, (q) => v * loud(q)), t, d); e.connect(lp);
        [[310, 470, 5, 1], [760, 900, 7, 0.42], [2300, 2300, 6, 0.05]].forEach(([c0, c1, q, a]) => { const b = ac.createBiquadFilter(), z = ac.createGain(); b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(c0, t); b.frequency.linearRampToValueAtTime(c1, t + d * (top + 0.1)); b.frequency.linearRampToValueAtTime(c0 * 1.04, t + d); z.gain.value = a; src.connect(b); b.connect(z); z.connect(e); });
        vib.frequency.setValueAtTime(3.6, t); vib.frequency.linearRampToValueAtTime(5.6, t + d); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.022, t + d * 0.7); vib.connect(vg); sh.frequency.value = 6.5 + rand() * 2; sg.gain.setValueAtTime(0, t); sg.gain.setValueAtTime(0, t + d * 0.5); sg.gain.linearRampToValueAtTime(0.32, t + d * 0.85); src.gain.value = 0.8; sh.connect(sg); sg.connect(src.gain);
        for (const [m, a] of [[1, 0.55], [1.005, 0.35], [0.5, 0.12]]) { const o = ac.createOscillator(), z = ac.createGain(); o.type = "sawtooth"; const q = o.frequency; q.setValueCurveAtTime(line(90, (z) => f * m * tune(z)), t, d); vg.connect(q); z.gain.value = a; o.connect(z); z.connect(src); o.start(t); o.stop(t + d + 0.05); } [vib, sh].forEach((o) => { o.start(t); o.stop(t + d + 0.05); });
        breath(t + d * 0.05, d * 0.9, 0.06, 520, 700); breath(t + d + 0.15, 0.5, 0.075, 700, 1300); tq = setTimeout(moan, (d + 0.7 + rand() * 3) * 1000); };
      tm = setTimeout(cry, 2600); tq = setTimeout(moan, 700); return { set: (v) => { lvl = v; set(v); }, stop() { on = false; clearTimeout(tm); clearTimeout(tq); } };
    }
  };
})();
