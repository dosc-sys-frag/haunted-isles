/* The Haunted Isles: the map on the nights when something comes back. A small lit drawing stands over the place and moves a little.
   A TEST: it does nothing at all unless the address ends in ?night=test (all six) or ?night=ID (one of them).
   Each drawing is about 100 wide, stands on the line y = 0 and is given the time in seconds. */
window.Night = (function () {
  "use strict";
  const TAU = Math.PI * 2, S = Math.sin, C = Math.cos, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const PALE = "#e6f3ee", SHADE = "#8fb3ad", DEEP = "#12201f", WARM = "#ffc774";
  /* in, hold and out within a round of n seconds */
  const round = (t, n, a, b) => { const q = t % n; return ease(q / a) * (1 - ease((q - (n - b)) / b)); };
  const poly = (g, p, col) => { g.fillStyle = col; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); };
  const line = (g, p, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); };
  const glow = (g, x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(" + col + "," + a + ")"); q.addColorStop(0.45, "rgba(" + col + "," + a * 0.35 + ")"); q.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };

  /* a horse at a gallop, facing right, its feet on y = 0. head: false for the ones at Blickling */
  function horse(g, ph, head, col, far) {
    const leg = (hx, hy, p, back, c) => { const a = S(p) * 0.72 + (back ? -0.08 : 0.08), lift = Math.max(0, C(p)), k = a + (back ? 0.28 + lift * 0.55 : -0.05 - lift * 1.15), x1 = hx + S(a) * 9, y1 = hy + C(a) * 9, x2 = x1 + S(a - (back ? 0.35 + lift * 0.7 : lift * 1.25)) * 8.6, y2 = y1 + C(a - (back ? 0.35 + lift * 0.7 : lift * 1.25)) * 8.6; line(g, [[hx, hy], [x1, y1]], 4, c); line(g, [[x1, y1], [x2, y2]], 2.1, c); line(g, [[x2, y2], [x2 + 1.4, y2 + 0.5]], 2.4, c); };
    leg(-11, -17.5, ph + 2.6, true, far); leg(10, -17.5, ph + 0.5, false, far);
    g.fillStyle = col; g.beginPath(); g.moveTo(-15.5, -18); g.bezierCurveTo(-15, -25, -8, -25, -3, -23.2); g.bezierCurveTo(1, -22.4, 5, -24, 8, -25);
    if (head) { g.bezierCurveTo(12, -28, 14, -34, 19, -37.5); g.lineTo(19.4, -40.5); g.lineTo(21.6, -37.6); g.bezierCurveTo(25, -35, 27.5, -31.5, 29.4, -28.6); g.bezierCurveTo(30, -26.6, 28, -25.6, 26.6, -26.2); g.bezierCurveTo(24, -28, 22.4, -29, 20.8, -29); g.bezierCurveTo(19, -26, 17.6, -22, 16, -18); }
    else { g.bezierCurveTo(11.4, -27.5, 13, -31, 16, -34.4); g.lineTo(17.4, -32.8); g.lineTo(18.8, -33.4); g.lineTo(19.6, -31); g.lineTo(21, -30.2); g.bezierCurveTo(19, -26.5, 17.6, -22, 16, -18); }
    g.bezierCurveTo(15, -13.5, 11, -12.4, 6, -12.4); g.bezierCurveTo(0, -12, -5, -14.5, -9, -14); g.bezierCurveTo(-13, -12.8, -16, -14, -15.5, -18); g.fill();
    leg(-11.5, -17, ph + 3.3, true, col); leg(10.5, -17, ph, false, col);
    const w = S(ph * 0.5) * 2; g.beginPath(); g.moveTo(-14.6, -22); g.bezierCurveTo(-20, -25, -23, -21 + w, -29, -20 + w); g.bezierCurveTo(-25, -17 + w, -20, -17, -15.4, -18); g.fill();
    if (head) { g.beginPath(); g.moveTo(19, -38.4); g.bezierCurveTo(14, -37, 9, -34 + w * 0.4, 5.4, -31 + w * 0.5); g.bezierCurveTo(8, -30, 9, -28, 8, -25); g.lineTo(13, -29); g.fill(); }
  }

  const DRAW = {
    /* New Year's Eve: the house that isn't there. Its windows come on one at a time, people go past them, and it all goes out at once. Only the gateposts stay. */
    knighton: { n: "New Year’s Eve", w: 104, h: 74, at: [50.678, -1.1998], d(g, t) {
      const q = t % 13, up = ease(q / 2.2) * (q > 11.2 ? Math.max(0, 1 - (q - 11.2) * 5) : 1);
      if (up > 0.01) { g.save(); g.globalAlpha *= up; glow(g, 0, -26, 58, "255,190,104", 0.34);
        const wall = "#26403d", roof = "#1a2e2c", edge = "rgba(230,243,238,.75)";
        poly(g, [[-40, 0], [-40, -34], [40, -34], [40, 0]], wall);
        poly(g, [[-43, -34], [-37, -46], [37, -46], [43, -34]], roof);
        for (const x of [-27, 0, 27]) { poly(g, [[x - 11, 0], [x - 11, -36], [x, -54], [x + 11, -36], [x + 11, 0]], "#2e4b47"); line(g, [[x - 12.4, -34], [x, -54.6], [x + 12.4, -34]], 1.3, edge); }
        for (const x of [-15, 12]) { g.fillStyle = "#2e4b47"; g.fillRect(x, -60, 5, 15); line(g, [[x - 0.6, -60], [x + 5.6, -60]], 1.4, edge); }
        line(g, [[-40, 0], [-40, -34]], 1, edge); line(g, [[40, 0], [40, -34]], 1, edge);
        const win = [[-27, -40, 5, 6], [0, -40, 5, 6], [27, -40, 5, 6]]; for (const x of [-33, -21, -6, 6, 21, 33]) win.push([x, -24, 6, 9]); for (const x of [-33, -21, 21, 33]) win.push([x, -7, 6, 10]); win.push([-6.4, -7, 4.4, 10], [6.4, -7, 4.4, 10]);
        win.forEach((w, i) => { const on = ease((q - 1.1 - ((i * 7) % 15) * 0.13) * 3), fl = 0.88 + 0.12 * S(t * 7 + i * 3) * S(t * 3.1 + i); if (on <= 0) return; const [x, y, a, b] = w; g.globalAlpha = up * on; glow(g, x, y, 9, "255,176,84", 0.5 * fl); g.fillStyle = WARM; g.globalAlpha = up * on * fl; g.fillRect(x - a / 2, y - b / 2, a, b);
          const go = ((t * 0.16 + i * 0.37) % 1) * 3 - 1; if (i > 2 && Math.abs(go) < 0.9) { g.save(); g.beginPath(); g.rect(x - a / 2, y - b / 2, a, b); g.clip(); g.fillStyle = "#4a2a12"; const px = x + go * a * (i % 2 ? 1 : -1); g.beginPath(); g.arc(px, y - 1.6, 1.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(px - 2, y + b); g.lineTo(px - 1.1, y - 0.4); g.lineTo(px + 1.1, y - 0.4); g.lineTo(px + 2, y + b); g.fill(); g.restore(); }
          line(g, [[x, y - b / 2], [x, y + b / 2]], 0.6, wall); line(g, [[x - a / 2, y - 0.6], [x + a / 2, y - 0.6]], 0.6, wall); });
        g.globalAlpha = up; g.fillStyle = "#0c1716"; g.fillRect(-2.6, -11, 5.2, 11); g.restore(); }
      for (const x of [-49, 49]) { g.fillStyle = PALE; g.fillRect(x - 3, -15, 6, 17); g.fillRect(x - 4.2, -17, 8.4, 2.4); g.beginPath(); g.arc(x, -19.6, 2.7, 0, TAU); g.fill(); g.fillStyle = SHADE; g.fillRect(x + 0.8, -14.6, 2.2, 16.6); } } },

    /* New Year's Eve: the stone gets up on its legs, goes down to the water, drinks, and comes back */
    arthurstone: { n: "New Year’s Eve", w: 108, h: 62, at: [51.5937, -4.1794], d(g, t) {
      const q = t % 17, go = q < 2 ? 0 : q < 7 ? ease((q - 2) / 5) : q < 10 ? 1 : q < 15 ? 1 - ease((q - 10) / 5) : 0, walk = (q > 2 && q < 7) || (q > 10 && q < 15), up = q < 1 ? 0 : q < 2 ? ease(q - 1) : q < 15 ? 1 : 1 - ease(q - 15), x = 24 - go * 42, dip = q > 7.2 && q < 9.8 ? ease((q - 7.2) * 2) * (1 - ease((q - 9.2) * 2)) : 0, ph = t * 6;
      /* the edge of the water */
      for (let i = 0; i < 4; i++) { const y = 1 + i * 3.6, r = S(t * 0.9 + i * 1.3) * 2; line(g, Array.from({ length: 13 }, (_, k) => [-54 + k * (3.1 - i * 0.12) + r, y + S(k * 1.25 + t * 1.6 + i) * 0.9]), 1.1, "rgba(169,216,210," + (0.85 - i * 0.17) + ")"); }
      if (dip > 0.1) for (let i = 0; i < 2; i++) { const f = (t * 0.6 + i * 0.5) % 1; g.strokeStyle = "rgba(230,243,238," + (1 - f) * dip + ")"; g.lineWidth = 1; g.beginPath(); g.ellipse(-39, 3, 4 + f * 13, 1.2 + f * 3.6, 0, 0, TAU); g.stroke(); }
      g.save(); g.translate(x, 0); const bob = walk ? Math.abs(S(ph)) * 1.4 : 0, y0 = -9 - up * 7 - bob;
      [[-15, 0], [-5, 2.1], [6, 1.1], [16, 3.2]].forEach(([lx, o], i) => { const s = walk ? S(ph + o * 1.5) : 0, lift = walk ? Math.max(0, C(ph + o * 1.5)) * 3 : 0; poly(g, [[lx - 3, y0 + 2], [lx + 3, y0 + 2], [lx + 2.4 + s * 4, -lift], [lx - 2.6 + s * 4, -lift]], i % 2 ? SHADE : "#c3dcd6"); });
      g.translate(0, y0); g.rotate(-dip * 0.3 + (walk ? S(ph) * 0.035 : 0)); if (dip) g.translate(-3 * dip, 3 * dip);
      poly(g, [[-25, 2], [-29, -7], [-24, -18], [-11, -25], [6, -26], [20, -21], [28, -11], [26, 1], [12, 4], [-10, 5]], PALE);
      poly(g, [[-25, 2], [-29, -7], [-14, -9], [4, -6], [28, -11], [26, 1], [12, 4], [-10, 5]], "#a9c8c2"); poly(g, [[6, -26], [20, -21], [28, -11], [4, -6], [10, -15]], "#cfe4de");
      line(g, [[-14, -9], [-17, -16], [-11, -25]], 0.7, "rgba(60,90,86,.45)"); line(g, [[4, -6], [2, 1]], 0.7, "rgba(60,90,86,.45)"); g.restore(); } },

    /* 8 February: hoofprints in the snow, one in front of another, up over the roofs and down the other side */
    hoofmarks: { n: "8 February", w: 112, h: 58, at: [50.682, -3.4663], d(g, t) {
      const R = [[-60, 0], [-38, 0], [-34, -15], [-22, -32], [-10, -15], [-6, -15], [8, -38], [22, -15], [26, -15], [36, -29], [46, -15], [48, 0], [60, 0]];
      const wall = (a, b, y) => { g.fillStyle = "#1e3432"; g.fillRect(a, y, b - a, -y); }; wall(-32, -12, -17); wall(-4, 20, -17); wall(27, 45, -17);
      for (const [x, y] of [[-27, -9], [-17, -9], [2, -9], [14, -9], [36, -9]]) { g.fillStyle = "#0c1615"; g.fillRect(x - 2.2, y - 2.6, 4.4, 5.2); }
      g.fillStyle = "#1e3432"; g.fillRect(12, -42, 5, 14); g.fillStyle = PALE; g.fillRect(11, -43.6, 7, 2.4);
      for (const [a, b, c] of [[-36, -22, -8], [-8, 8, 24], [23, 36, 49]]) { const top = b === 8 ? -39 : b === -22 ? -34 : -31, k = 7; poly(g, [[a + 4, -11], [b, top + 8], [c - 4, -11]], "#1e3432"); poly(g, [[a, -14], [b, top], [c, -14], [c - 2, -11], [b, top + k * 1.9], [a + 2, -11]], PALE); poly(g, [[b, top], [c, -14], [c - 2, -11], [b, top + k * 1.9]], "#c9dfd9"); }
      g.fillStyle = PALE; g.beginPath(); g.moveTo(-60, 5); g.quadraticCurveTo(-58, -1.5, -44, -1); g.quadraticCurveTo(-10, -4, 20, -1); g.quadraticCurveTo(52, -3, 60, 5); g.quadraticCurveTo(0, 11, -60, 5); g.fill();
      const P = [[-55, 2.6, 1.4], [-49.5, 2.2, 1.5], [-44, 1.8, 1.5], [-38.5, 1.6, 1.5], [-31.6, -15.4, 0.6], [-27.4, -20.6, 0.6], [-23.4, -25.4, 0.7], [-18.4, -21.6, 2.4], [-14, -16.4, 2.4], [-3.4, -16, 0.6], [0.4, -21.4, 0.6], [4.2, -27, 0.7], [9.6, -29.4, 2], [13.8, -23.4, 2.4], [18.2, -16.8, 2.4], [27.4, -15.6, 0.7], [32, -21, 0.7], [37.6, -23, 2], [42.4, -17, 2.4], [48.6, 1.4, 1.6], [53.6, 2.2, 1.7]];
      const q = t % 15; P.forEach(([x, y, a], i) => { const on = clamp((q - 0.8 - i * 0.42) * 6, 0, 1) * (1 - ease((q - 13) / 1.6)); if (!on) return; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.95); g.globalAlpha *= on; g.strokeStyle = "#1b3532"; g.lineWidth = 1.35; g.lineCap = "round"; g.beginPath(); g.arc(0, 0, 1.75, 2.5, TAU + 0.65); g.stroke(); g.restore(); }); } },

    /* 19 May: the coach comes up the drive. Four horses and a driver, none with a head, and a red light round the woman inside. At the door it isn't there any more. */
    blickling: { n: "19 May", w: 150, h: 62, at: [52.8117, 1.2317], d(g, t) {
      const q = t % 9, x = -44 + q * 6.6, a = ease(q / 1.4) * (1 - ease((q - 7) / 1.4)), ph = t * 8.5, j = S(t * 11) * 0.5; if (a < 0.01) return; g.save(); g.globalAlpha *= a; g.translate(x, 0);
      line(g, [[-6, -15], [66, -15]], 0.9, "rgba(230,243,238,.7)");
      for (const [hx, o, c, f] of [[62, 1.7, SHADE, "#6f938d"], [28, 0.6, SHADE, "#6f938d"], [57, 0, PALE, SHADE], [23, 2.4, PALE, SHADE]]) { g.save(); g.translate(hx, -Math.abs(S(ph / 2 + o)) * 1.6); g.scale(0.82, 0.82); horse(g, ph + o, false, c, f); g.restore(); }
      /* the driver, holding the reins */
      g.save(); g.translate(0, j); line(g, [[-7, -36], [10, -26], [40, -22]], 0.7, "rgba(230,243,238,.8)"); poly(g, [[-15, -26], [-14.5, -38], [-11.5, -41.5], [-7.6, -41], [-5.4, -36], [-4, -27], [2, -26], [2, -23], [-15, -23]], PALE); line(g, [[-10, -37], [-3, -33]], 3, PALE); poly(g, [[-11.6, -41.2], [-10.4, -43.6], [-8.6, -43.4], [-7.6, -40.8]], "#c04a3a"); line(g, [[-6, -35], [6, -50], [20, -47]], 0.7, PALE);
      /* the coach */
      glow(g, -34, -28, 30, "255,64,44", 0.5); g.fillStyle = "#1d2b2b"; g.beginPath(); g.moveTo(-53, -41); g.quadraticCurveTo(-34, -46, -15, -41); g.lineTo(-17, -24); g.quadraticCurveTo(-22, -11, -34, -11); g.quadraticCurveTo(-47, -11, -51, -24); g.closePath(); g.fill(); g.strokeStyle = PALE; g.lineWidth = 1.5; g.stroke(); line(g, [[-54, -42], [-34, -47], [-14, -42]], 2.2, PALE); line(g, [[-42, -25], [-26, -25]], 1, PALE); line(g, [[-42, -25], [-41, -12]], 0.8, "rgba(230,243,238,.6)"); line(g, [[-26, -25], [-27, -12]], 0.8, "rgba(230,243,238,.6)");
      g.save(); g.beginPath(); g.rect(-42, -40, 16, 14.6); g.clip(); g.fillStyle = "#7d1d17"; g.fillRect(-42, -40, 16, 15); glow(g, -34, -30, 14, "255,96,64", 0.95); poly(g, [[-40.6, -25], [-39, -33], [-36, -35.4], [-35.2, -37.2], [-32.8, -37.2], [-32, -35.4], [-29, -33], [-27.4, -25]], "#fff6ee"); g.fillStyle = "#7d1d17"; g.beginPath(); g.arc(-34, -28.6, 3.5, 0, TAU); g.fill(); g.fillStyle = "#fff6ee"; g.beginPath(); g.arc(-34, -28.4, 2.3, 0, TAU); g.fill(); g.restore(); g.strokeStyle = PALE; g.lineWidth = 1.1; g.strokeRect(-42, -40, 16, 14.8);
      for (const lx of [-15.5]) { glow(g, lx, -33, 7, "255,190,104", 0.8); g.fillStyle = WARM; g.fillRect(lx - 1.1, -35, 2.2, 3.6); } g.restore();
      for (const [wx, r] of [[-46, 10], [-14, 7.6]]) { g.strokeStyle = PALE; g.lineWidth = 1.7; g.beginPath(); g.arc(wx, -r, r - 0.8, 0, TAU); g.stroke(); g.lineWidth = 0.8; for (let i = 0; i < 5; i++) { const w = t * 5 * 9 / r + i * Math.PI / 5; g.beginPath(); g.moveTo(wx - C(w) * (r - 1), -r - S(w) * (r - 1)); g.lineTo(wx + C(w) * (r - 1), -r + S(w) * (r - 1)); g.stroke(); } g.fillStyle = PALE; g.beginPath(); g.arc(wx, -r, 1.8, 0, TAU); g.fill(); }
      g.restore(); } },

    /* 1 May: O'Donoghue comes up out of the lake on a white horse, and rides across the top of a wave behind a shower of petals */
    odonoghue: { n: "1 May", w: 116, h: 74, at: [52.0411, -9.5314], d(g, t) {
      const q = t % 12, up = ease((q - 0.6) / 2) * (1 - ease((q - 9.6) / 1.8)), x = -20 + clamp(q - 1, 0, 9) * 3.8, ph = t * 6.4, W = (px, i) => 2 + i * 4 - (i ? 0 : 7 * up * Math.exp(-Math.pow((px - x - 6) / 24, 2))) + S(px * 0.16 - t * 2 + i) * 1.1; glow(g, x, -20, 46, "255,236,190", 0.26 * up);
      g.save(); g.beginPath(); g.moveTo(-70, -90); g.lineTo(70, -90); for (let k = 60; k >= -60; k -= 4) g.lineTo(k, W(k, 0)); g.closePath(); g.clip(); g.translate(x, -4 + (1 - up) * 46 - Math.abs(S(ph / 2)) * 1.5); g.rotate(-0.07);
      horse(g, ph, true, "#ffffff", "#a9c8c2");
      /* the rider, in armour, with a cloak */
      const w = S(t * 5) * 2; g.fillStyle = "#8fb3ad"; g.beginPath(); g.moveTo(0, -41); g.bezierCurveTo(-8, -40, -14, -35 + w, -24, -34 + w); g.bezierCurveTo(-18, -29 + w, -10, -26, -3, -26); g.fill(); poly(g, [[-3.4, -23], [-2.6, -36], [0, -41], [4.6, -41], [6.6, -36], [5, -23]], "#d6e6e2"); line(g, [[2, -24], [6.4, -17], [4.4, -11]], 3, "#d6e6e2"); line(g, [[4, -38], [9.6, -33], [14, -32]], 2.2, "#d6e6e2"); g.fillStyle = "#f4faf8"; g.beginPath(); g.arc(2.6, -44.4, 3.3, 0, TAU); g.fill(); line(g, [[3.6, -44.4], [5.8, -44.2]], 1, "#38504d"); g.fillStyle = "#ffd98f"; g.beginPath(); g.moveTo(2.4, -47.4); g.bezierCurveTo(-1, -52, -6, -50 + w * 0.6, -9, -47 + w * 0.6); g.bezierCurveTo(-5, -47, -1, -46.6, 1, -46.6); g.fill(); g.restore();
      for (let i = 0; i < 3; i++) line(g, Array.from({ length: 31 }, (_, k) => { const px = (-60 + k * 4) * (1 - i * 0.13); return [px, W(px, i)]; }), i ? 1.1 : 1.9, "rgba(200,232,226," + (i ? 0.75 - i * 0.2 : 1) + ")");
      for (let i = 0; i < 9; i++) { const f = (t * 0.28 + i * 0.113) % 1, a = Math.min(1, S(f * Math.PI) * 1.6) * up; g.save(); g.globalAlpha *= a; g.translate(x + 26 + ((i * 37) % 24) + f * 6, -40 - ((i * 23) % 14) + f * 40); g.rotate(t * 2 + i * 2); g.fillStyle = i % 3 ? "#ffd2dc" : "#fff3c9"; g.beginPath(); g.ellipse(0, 0, 1.9, 1.05, 0, 0, TAU); g.fill(); g.restore(); } } },

    /* 27 May: an aeroplane that comes in low over the airfield and never lands */
    montrose: { n: "27 May", w: 118, h: 66, at: [56.726, -2.462], d(g, t) {
      const q = t % 11, k = q / 11, a = ease(q / 2) * (1 - ease((q - 7.4) / 2.6)), x = -26 + k * 56, y = -46 + ease(k * 1.15) * 34; 
      line(g, [[-58, 4], [58, 4]], 1, "rgba(169,216,210,.7)"); for (let i = 0; i < 12; i++) line(g, [[-52 + i * 9.6, 4], [-51 + i * 9.6 + S(t * 1.4 + i), 1]], 0.7, "rgba(169,216,210,.6)");
      line(g, [[48, 4], [48, -20]], 1.1, PALE); { const s = S(t * 2.4) * 1.3; poly(g, [[48, -20], [48, -14.6], [37, -14.8 + s], [37, -17 + s]], PALE); }
      if (a < 0.01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(0.13 + S(t * 1.3) * 0.045); g.scale(1.12, 1.12);
      /* an open one of 1913: a slim body, a square tail, two wings with struts and wires */
      poly(g, [[-29, -3.4], [-29, -1.6], [10, 4], [16, 3], [17.4, -0.6], [15, -3.6], [6, -4.4]], PALE); poly(g, [[-29, -1.6], [10, 4], [16, 3], [17, 0.6]], SHADE); poly(g, [[-34, -11], [-28, -10], [-25, -3], [-33, -2]], PALE); poly(g, [[-36, -4], [-24, -4.6], [-23, -3.2], [-36, -2.6]], "#c9dfd9");
      g.fillStyle = "#1b3532"; g.beginPath(); g.ellipse(-1, -4.4, 4, 1.2, 0, 0, TAU); g.fill(); g.fillStyle = PALE; g.beginPath(); g.arc(-1.4, -7, 2.1, 0, TAU); g.fill(); line(g, [[-3.4, -6.4], [-8 - S(t * 9), -5.6]], 1, WARM);
      poly(g, [[-3, 5.4], [14, 5.4], [15.4, 6.6], [14, 7.6], [-4, 7.2]], "#c9dfd9"); poly(g, [[0, -16], [18, -16], [19.4, -14.6], [18, -13.6], [-1, -14]], PALE); for (const [u, v] of [[1, -1], [15, 13]]) line(g, [[u + 1, -14], [v + 1, 6]], 1, PALE); line(g, [[2, -14], [14, 6]], 0.45, PALE); line(g, [[16, -14], [0, 6]], 0.45, PALE);
      line(g, [[5, 7], [8, 12.4]], 1, PALE); line(g, [[11, 7], [8, 12.4]], 1, PALE); g.strokeStyle = PALE; g.lineWidth = 1.3; g.beginPath(); g.arc(8, 12.6, 3.1, 0, TAU); g.stroke();
      g.globalAlpha *= 0.55; g.fillStyle = PALE; g.beginPath(); g.ellipse(18.6, -0.6, 0.9, 9.6 * (0.55 + 0.45 * Math.abs(S(t * 21))), 0, 0, TAU); g.fill(); g.restore(); } },
  };

  /* one drawing at x, y and this many times its own size, with the dark drawn in round it so that the lights behind don't fill it in */
  function one(g, id, x, y, k, t) { const o = DRAW[id]; g.save(); g.translate(x, y); g.scale(k, k); g.save(); g.translate(0, -o.h * 0.4); g.scale(1, 0.72); glow(g, 0, 0, o.w * 0.72, "3,9,11", 0.96); g.restore(); o.d(g, t); g.restore(); }

  function start(map, ids) {
    const cv = document.createElement("canvas"), g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:fixed;inset:0;z-index:1;pointer-events:none;width:100%;height:100%"; (document.getElementById("light") || document.getElementById("map")).after(cv);
    let last = 0; const D = Math.min(2, devicePixelRatio || 1), size = () => { cv.width = innerWidth * D; cv.height = innerHeight * D; }; size(); addEventListener("resize", size);
    const draw = (n) => { const z = map.getZoom(), k = 0.56 + clamp((z - 4.6) / 4.4, 0, 1) * 1.05; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); ids.forEach((id, i) => { const o = DRAW[id], p = map.project([o.at[1], o.at[0]]); if (p.x > -150 && p.x < innerWidth + 150 && p.y > -60 && p.y < innerHeight + 160) { const half = (o.w / 2 + 16) * k, x = p.x > 0 && p.x < innerWidth ? clamp(p.x, half, innerWidth - half) : p.x; one(g, id, x, p.y - 9 * k, k, calm ? 6 : n / 1000 + i * 1.7); } }); };
    map.on("render", () => { if (map.isMoving() || calm) draw(performance.now()); }); if (calm) { draw(0); return; } const f = (n) => { requestAnimationFrame(f); if (document.hidden || n - last < 32) return; last = n; draw(n); }; requestAnimationFrame(f);
  }
  const want = new URLSearchParams(location.search).get("night"), ids = want === "test" ? Object.keys(DRAW) : DRAW[want] ? [want] : [];
  if (ids.length) { const wait = () => (window.__map && window.__map.loaded() ? start(window.__map, ids) : setTimeout(wait, 200)); wait(); }
  return { DRAW, one };
})();
