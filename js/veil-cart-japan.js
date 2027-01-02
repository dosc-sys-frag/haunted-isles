/* The Haunted Isles: what the minecart goes past in Japan. Only Second sight at an end abroad fetches this (tools/visit.py puts it in as #cartisle), and js/veil-pet.js brings it before js/veil-cart.js, which reads window.CartIsle. A pilot, on the test site only.
   James, 1 January 2027, 19:35: "the roller coaster game in Japan is to change based on the scenery that's about it". Out there it was still going past standing stones, gabled houses and a gate of two stones and a lintel. So it's the same ride, with the same tracks and the same one thing to do on each (James, 15:34: "We shouldn't be inventing two ways of doing this"), and everything that stands beside it is what stands beside a road in Chigasaki: the black pines of the shore and the avenue, stone lanterns, Jizo at the roadside, town houses with paper windows, bamboo, and shrine gates where these islands have arches and a stone circle.
   Each thing is painted once on a picture 200 wide and 300 high, standing on the bottom edge, as js/veil-cart.js paints its own (sprite). Nothing here is fetched anywhere else, so it costs Britain and Ireland nothing. */
window.CartIsle = (function () {
  "use strict";
  const TAU = Math.PI * 2;

  /* the names it goes by where there's no line of that kind near, and what the buttons call each kind. There are no hollow ways abroad (ADDING.md), so the third is a path through bamboo */
  const kinds = { ley: { any: "A spirit road", side: "toro", every: 11 }, road: { side: "chochin", every: 9 }, trail: { any: "A path through the bamboo", side: "bamboo", every: 4.5 } }, label = { ley: "Spirit road", trail: "Bamboo path" };
  /* the same kinds of country, and the same thing to do in each. Only what stands there is different, and the old stones are a row of shrine gates */
  const lands = {
    sea: { set: ["pine", "iwa", "marram", "pine"] },
    river: { set: ["reeds", "willow", "reeds", "giboshi"] },
    wood: { set: ["bamboo", "cedar", "fern", "bamboo"] },
    hill: { set: ["jizo", "pine", "gorinto", "pine"] },
    road: { set: ["machiya", "andon", "machiya", "toro"] },
    stone: { say: "It goes through a row of shrine gates, where the rails stay lit for longer.", set: ["toro", "kitsune", "toro", "jizo"] }
  };
  /* and what stands beside a road that's known for it, whatever country it's in: the avenue's pines, the pines of the Tokaido, and the fox god's foxes where the lanterns go */
  const along = { "The avenue of pines": ["pine"], "The Tokaido": ["pine", "toro"], "The way the foxes go": ["kitsune", "chochin", "toro"] };
  /* how tall each is in metres, how much that varies, and how much further off it stands than a post does. A town house only fills the lower part of its picture, so that it can be low and wide */
  const tall = { pine: [7, 3, 0.8], iwa: [2.4, 1.2, 1.2], willow: [6.5, 2, 1.4], giboshi: [1.5, 0.2, 0], bamboo: [8.5, 3, 0.3], cedar: [11, 4, 0.9], jizo: [1.05, 0.25, 0], gorinto: [1.5, 0.5, 0.2], machiya: [9.5, 1.5, 3.6], andon: [2.7, 0.3, 0.2], toro: [2, 0.5, 0.2], kitsune: [1.5, 0.2, 0.2], chochin: [2.5, 0.6, 0] };
  const room = { machiya: 4.2, willow: 2.6, iwa: 2.4, cedar: 2 };
  /* who waits on the platform: the woman from the What-Time Bridge (never Okiku, who was killed), a fox, a kappa, a bride and a white fox. js/veil-visit.js knows how big each is */
  const folk = ["hand", "fox", "kappa", "bride", "whitefox"];

  /* ---------- painting ---------- lit from the left, as everything beside the rails is */
  const stone = (g, a, b) => { const G = g.createLinearGradient(a, 0, b, 0); G.addColorStop(0, "#56666c"); G.addColorStop(0.45, "#27343a"); G.addColorStop(1, "#0d1519"); return G; };
  const wood = (g, a, b) => { const G = g.createLinearGradient(a, 0, b, 0); G.addColorStop(0, "#4a3b2e"); G.addColorStop(0.4, "#2b2520"); G.addColorStop(1, "#14110f"); return G; };
  const glow = (g, x, y, R, k = 1) => { const G = g.createRadialGradient(x, y, 1, x, y, R); G.addColorStop(0, "rgba(255,240,205," + k + ")"); G.addColorStop(0.16, "rgba(255,186,104," + 0.95 * k + ")"); G.addColorStop(0.42, "rgba(255,150,70," + 0.26 * k + ")"); G.addColorStop(1, "rgba(255,140,60,0)"); g.fillStyle = G; g.fillRect(x - R, y - R, 2 * R, 2 * R); };
  const shape = (g, P, fill) => { g.beginPath(); P.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) g.fillStyle = fill; g.fill(); };
  /* lichen and moss, only where there's something to grow on */
  const moss = (g, r, x, w, y0, y1, n) => { g.save(); g.globalCompositeOperation = "source-atop"; for (let j = 0; j < n; j++) { g.fillStyle = j % 4 ? "rgba(150,176,170,.13)" : "rgba(140,170,96,.3)"; g.beginPath(); g.ellipse(x + (r() - 0.5) * w, y0 + (y1 - y0) * r(), 3 + 7 * r(), 2 + 5 * r(), r() * 3, 0, TAU); g.fill(); } g.restore(); };
  const edge = (g, k = 0.34) => { g.save(); g.globalCompositeOperation = "source-atop"; const G = g.createLinearGradient(0, 0, 200, 0); G.addColorStop(0, "rgba(130,170,160," + k + ")"); G.addColorStop(0.6, "rgba(130,170,160,0)"); g.fillStyle = G; g.fillRect(0, 0, 200, 300); g.restore(); };
  /* a bib, as people tie on a Jizo or a fox */
  const bib = (g, draw) => { g.save(); g.beginPath(); draw(); g.closePath(); g.fillStyle = "#7d2a22"; g.fill(); g.clip(); const G = g.createLinearGradient(60, 0, 130, 0); G.addColorStop(0, "rgba(232,128,98,.55)"); G.addColorStop(1, "rgba(232,128,98,0)"); g.fillStyle = G; g.fillRect(0, 0, 200, 300); g.restore(); };

  const PAINT = {
    /* a black pine: a trunk that the wind has bent more than once, and flat pads of needles at the ends of its arms */
    pine(g, r) {
      const l = (r() - 0.5) * 90, top = 64 + 26 * r(), A = [100, 298], B = [100 - l * 0.45, 212], C = [100 + l * 1.25, 168], D = [100 + l * 0.55, top], at = (t) => { const u = 1 - t; return [u * u * u * A[0] + 3 * u * u * t * B[0] + 3 * u * t * t * C[0] + t * t * t * D[0], u * u * u * A[1] + 3 * u * u * t * B[1] + 3 * u * t * t * C[1] + t * t * t * D[1]]; };
      g.strokeStyle = "#1c2323"; for (let j = 0; j < 24; j++) { const a = at(j / 24), b = at((j + 1.3) / 24); g.lineWidth = 19 - 12 * (j / 24); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      const pad = (x, y, w, h) => { g.fillStyle = "#16231f"; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.fill(); for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 1.5, y - h * 0.3 + (r() - 0.5) * h, w * (0.3 + 0.25 * r()), h * (0.5 + 0.3 * r()), 0, 0, TAU); g.fill(); } g.fillStyle = "rgba(112,158,140,.2)"; g.beginPath(); g.ellipse(x - w * 0.12, y - h * 0.5, w * 0.72, h * 0.42, 0, Math.PI, TAU); g.fill(); };
      for (let j = 0; j < 5; j++) { const t = 0.5 + 0.12 * j, p = at(t), s = j % 2 ? 1 : -1, reach = (58 - 8 * j) * (0.75 + 0.5 * r()), x = Math.max(34, Math.min(166, p[0] + s * reach)), y = p[1] - 8 - 10 * r(); g.strokeStyle = "#1c2323"; g.lineWidth = 7 - j; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo((p[0] + x) / 2, p[1] - 2, x, y); g.stroke(); pad(x, y - 4, 34 - 3 * j + 8 * r(), 11 + 3 * r()); }
      pad(D[0], D[1] - 6, 36, 13); edge(g);
    },
    /* bamboo: a few canes that lean out over the way, ringed at every joint, with their leaves at the top */
    bamboo(g, r) {
      for (let j = 0; j < 5; j++) { const x = 52 + 24 * j + 10 * (r() - 0.5), l = 18 + 44 * r(), top = 14 + 50 * r(), w = 8.5 - 3 * r(), at = (t) => [x + l * t * t, 298 + (top - 298) * t]; g.strokeStyle = j % 2 ? "#1f3128" : "#283d31"; g.lineWidth = w; g.beginPath(); g.moveTo(x, 298); g.quadraticCurveTo(x, 150, x + l, top); g.stroke();
        g.strokeStyle = "rgba(150,196,164,.32)"; g.lineWidth = 1.6; for (let t = 0.07; t < 0.8; t += 0.085) { const p = [x + l * t * t * 0.96, 298 + (top - 298) * t]; g.beginPath(); g.moveTo(p[0] - w / 2, p[1]); g.lineTo(p[0] + w / 2, p[1] - 1); g.stroke(); }
        g.strokeStyle = j % 2 ? "#26402f" : "#1d3226"; g.lineWidth = 2.6; for (let n = 0; n < 15; n++) { const t = 0.52 + 0.5 * r(), p = at(t), a = (r() - 0.35) * 2.2, d = 16 + 18 * r(); g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + Math.sin(a) * d * 0.6, p[1] - 4, p[0] + Math.sin(a) * d, p[1] + 6 + Math.abs(Math.cos(a)) * d * 0.7); g.stroke(); } }
      edge(g, 0.26);
    },
    /* a cedar: straight, very tall, with its branches hanging in tiers */
    cedar(g, r) {
      { const G = g.createLinearGradient(90, 0, 110, 0); G.addColorStop(0, "#3a2f28"); G.addColorStop(1, "#14100e"); g.fillStyle = G; } g.beginPath(); g.moveTo(90, 298); g.lineTo(95, 60); g.lineTo(105, 60); g.lineTo(110, 298); g.fill(); for (let y = 176, w = 38; y > 14; y -= 17 + 5 * r(), w *= 0.9) { const a = 6 * (r() - 0.5); g.fillStyle = y % 2 > 1 ? "#14211d" : "#182722"; g.beginPath(); g.moveTo(100 + a, y - 36); g.bezierCurveTo(100 + w * 0.7, y - 30, 100 + w, y - 8, 100 + w + 5 * r(), y + 12); g.quadraticCurveTo(100 + w * 0.5, y + 2, 100, y + 4); g.quadraticCurveTo(100 - w * 0.5, y + 2, 100 - w - 5 * r(), y + 12); g.bezierCurveTo(100 - w, y - 8, 100 - w * 0.7, y - 30, 100 + a, y - 36); g.fill(); }
      edge(g, 0.28);
    },
    /* a willow by the water, which is where a ghost stands in the old pictures: a short trunk, and everything else hanging */
    willow(g, r) {
      const l = (r() - 0.5) * 36, fork = [100 + l, 150]; g.strokeStyle = "#1c2323"; g.lineCap = "round"; for (let j = 0; j < 12; j++) { const t = j / 12, u = (j + 1.3) / 12, at = (v) => [100 - l * 0.6 * Math.sin(v * 3.1) + l * v, 298 - 148 * v]; const p = at(t), q = at(u); g.lineWidth = 22 - 9 * t; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
      const arm = []; for (let j = 0; j < 6; j++) { const s = j % 2 ? 1 : -1, out = (22 + 16 * (j >> 1)) * s * (0.8 + 0.4 * r()), up = 112 - 14 * (j >> 1) + 22 * r(), A = [fork[0], fork[1] + 4], B = [fork[0] + out * 0.4, fork[1] - up], C = [Math.max(14, Math.min(186, fork[0] + out * 1.8)), fork[1] - up * 0.86 + 12]; g.lineWidth = 7 - (j >> 1); g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(B[0], B[1], C[0], C[1]); g.stroke(); arm.push([A, B, C]); }
      g.lineWidth = 1.6; for (const [A, B, C] of arm) for (let n = 0; n < 11; n++) { const t = 0.42 + 0.6 * r(), u = 1 - t, x = u * u * A[0] + 2 * u * t * B[0] + t * t * C[0], y = u * u * A[1] + 2 * u * t * B[1] + t * t * C[1], long = 70 + 120 * r() * t, s = 14 * (r() - 0.5) + (x - 100) * 0.06; g.strokeStyle = n % 3 ? "rgba(64,98,82,.85)" : "rgba(108,150,126,.75)"; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s * 0.2, y + long * 0.3, x + s, y + long * 0.7, x + s * 0.7, Math.min(290, y + long)); g.stroke(); }
      edge(g, 0.2);
    },
    /* a stone lantern: a foot, a shaft, a box for the flame with a broad roof over it, and a jewel on top. Half of them are lit */
    toro(g, r, i) {
      const S = stone(g, 40, 160); g.save(); g.translate(100, 298); g.rotate((r() - 0.5) * 0.06); g.translate(-100, -298);
      shape(g, [[50, 298], [57, 274], [143, 274], [150, 298]], S); shape(g, [[66, 274], [73, 256], [127, 256], [134, 274]]); g.beginPath(); g.moveTo(83, 256); g.quadraticCurveTo(91, 204, 86, 152); g.lineTo(114, 152); g.quadraticCurveTo(109, 204, 117, 256); g.fill(); shape(g, [[60, 152], [70, 134], [130, 134], [140, 152]]); g.fillRect(76, 94, 48, 40);
      g.beginPath(); g.moveTo(34, 84); g.quadraticCurveTo(52, 92, 64, 84); g.lineTo(90, 58); g.lineTo(110, 58); g.lineTo(136, 84); g.quadraticCurveTo(148, 92, 166, 84); g.lineTo(158, 99); g.lineTo(42, 99); g.closePath(); g.fill(); g.beginPath(); g.moveTo(100, 24); g.quadraticCurveTo(118, 46, 100, 60); g.quadraticCurveTo(82, 46, 100, 24); g.fill();
      moss(g, r, 100, 110, 30, 298, 22); const on = i % 2 === 0; g.fillStyle = on ? "#ffd08a" : "#081014"; g.fillRect(89, 101, 22, 26); g.strokeStyle = "#1a2429"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(100, 101); g.lineTo(100, 127); g.moveTo(89, 114); g.lineTo(111, 114); g.stroke(); g.restore(); if (on) glow(g, 100, 114, 64, 0.8);
    },
    /* a Jizo at the roadside, no higher than a child, in the red bib that somebody has tied on him */
    jizo(g, r, i) {
      const S = stone(g, 48, 152); g.fillStyle = S; g.beginPath(); g.moveTo(54, 298); g.bezierCurveTo(50, 226, 60, 156, 80, 126); g.lineTo(120, 126); g.bezierCurveTo(140, 156, 150, 226, 146, 298); g.closePath(); g.fill(); g.beginPath(); g.ellipse(100, 84, 36, 39, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(63, 88, 6, 13, 0, 0, TAU); g.ellipse(137, 88, 6, 13, 0, 0, TAU); g.fill();
      moss(g, r, 100, 90, 60, 298, 16); g.strokeStyle = "rgba(6,12,16,.75)"; g.lineWidth = 2.6; g.lineCap = "round"; for (const x of [86, 114]) { g.beginPath(); g.arc(x, 84, 7, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } g.beginPath(); g.arc(100, 100, 5, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
      bib(g, () => { g.moveTo(70, 118); g.quadraticCurveTo(100, 136, 130, 118); g.bezierCurveTo(140, 146, 134, 176, 100, 186); g.bezierCurveTo(66, 176, 60, 146, 70, 118); }); if (i % 2) { g.fillStyle = "#7d2a22"; g.beginPath(); g.ellipse(100, 70, 38, 30, 0, Math.PI, TAU); g.fill(); g.fillRect(62, 66, 76, 7); }
    },
    /* a grave tower of five stones: a block, a ball, a roof, a bowl and a jewel */
    gorinto(g, r) {
      g.fillStyle = stone(g, 44, 156); g.fillRect(58, 228, 84, 70); g.beginPath(); g.ellipse(100, 190, 41, 40, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(42, 146); g.quadraticCurveTo(76, 142, 100, 100); g.quadraticCurveTo(124, 142, 158, 146); g.lineTo(152, 158); g.lineTo(48, 158); g.closePath(); g.fill(); g.beginPath(); g.arc(100, 80, 25, 0, Math.PI); g.closePath(); g.fill(); g.beginPath(); g.moveTo(100, 34); g.quadraticCurveTo(122, 62, 100, 80); g.quadraticCurveTo(78, 62, 100, 34); g.fill(); moss(g, r, 100, 110, 40, 298, 24);
    },
    /* the fox that sits at a fox god's gate, on its block, with its tail up behind it */
    kitsune(g, r) {
      const S = stone(g, 40, 160); shape(g, [[46, 298], [50, 238], [150, 238], [154, 298]], S); g.fillRect(42, 230, 116, 10);
      g.beginPath(); g.moveTo(130, 232); g.lineTo(127, 172); g.quadraticCurveTo(128, 150, 122, 138); g.lineTo(136, 126); g.lineTo(160, 114); g.lineTo(151, 104); g.lineTo(134, 94); g.lineTo(136, 64); g.lineTo(121, 88); g.lineTo(112, 66); g.lineTo(106, 98); g.quadraticCurveTo(96, 116, 100, 132); g.quadraticCurveTo(80, 168, 72, 206); g.lineTo(70, 232); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(84, 226); g.bezierCurveTo(40, 226, 22, 150, 50, 84); g.bezierCurveTo(56, 72, 70, 76, 70, 92); g.bezierCurveTo(56, 140, 66, 184, 90, 200); g.closePath(); g.fill(); moss(g, r, 100, 110, 60, 298, 18);
      bib(g, () => { g.moveTo(101, 128); g.quadraticCurveTo(114, 140, 127, 138); g.quadraticCurveTo(130, 158, 120, 168); g.quadraticCurveTo(104, 164, 99, 150); }); g.fillStyle = "rgba(6,12,16,.8)"; g.beginPath(); g.ellipse(139, 108, 4, 2.2, -0.3, 0, TAU); g.fill();
    },
    /* a town house: low, with a tiled roof, a lattice in front of the paper windows, a pent roof over the door and a short curtain hung in it */
    machiya(g, r, i) {
      const top = 122 + 10 * r(), eave = top + 34, mid = eave + 58, W = g.createLinearGradient(10, 0, 190, 0); W.addColorStop(0, "#29343a"); W.addColorStop(1, "#11181c"); g.fillStyle = W; g.fillRect(20, eave, 160, 299 - eave);
      const roof = (y0, y1, out) => { const R_ = g.createLinearGradient(0, y0, 0, y1); R_.addColorStop(0, "#232d33"); R_.addColorStop(1, "#0c1216"); g.fillStyle = R_; g.beginPath(); g.moveTo(20 - out, y1); g.quadraticCurveTo(24, y1 - 5, 28, y0); g.lineTo(172, y0); g.quadraticCurveTo(176, y1 - 5, 180 + out, y1); g.closePath(); g.fill(); g.strokeStyle = "rgba(150,178,182,.16)"; g.lineWidth = 1.4; for (let x = 30; x < 174; x += 9) { g.beginPath(); g.moveTo(x, y0 + 1); g.lineTo(100 + (x - 100) * (1 + out / 80), y1 - 1); g.stroke(); } g.strokeStyle = "#070b0e"; g.lineWidth = 5; g.beginPath(); g.moveTo(18 - out, y1); g.lineTo(182 + out, y1); g.stroke(); };
      roof(top, eave, 12); g.fillStyle = "#0a0f12"; g.fillRect(26, top - 6, 148, 8); g.strokeStyle = "rgba(150,178,182,.3)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(26, top - 6); g.lineTo(174, top - 6); g.stroke();
      const pane = (x, y, w, h, on) => { g.fillStyle = on ? "#f6c886" : "#0a1013"; g.fillRect(x, y, w, h); if (on) { const H = g.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, w * 0.9); H.addColorStop(0, "rgba(255,190,110,.34)"); H.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = H; g.fillRect(x - w * 0.5, y - h, w * 2, h * 3); } g.strokeStyle = "#0b1114"; g.lineWidth = 2.2; for (let u = x; u <= x + w + 0.5; u += w / Math.round(w / 6.5)) { g.beginPath(); g.moveTo(u, y); g.lineTo(u, y + h); g.stroke(); } g.lineWidth = 3; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x, y + h * 0.5); g.lineTo(x + w, y + h * 0.5); g.stroke(); };
      pane(36, eave + 12, 58, 32, r() < 0.5); pane(106, eave + 12, 58, 32, r() < 0.35); roof(mid - 12, mid + 6, 8); const d = i % 2 ? 34 : 112; pane(d === 34 ? 100 : 30, mid + 20, 70, 299 - mid - 34, r() < 0.55);
      g.fillStyle = "#070b0e"; g.fillRect(d, mid + 8, 54, 299 - mid - 8); g.fillStyle = "#f0c482"; g.fillRect(d + 5, mid + 40, 44, 299 - mid - 40); { const H = g.createRadialGradient(d + 27, 262, 4, d + 27, 262, 60); H.addColorStop(0, "rgba(255,196,120,.42)"); H.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = H; g.fillRect(d - 34, 200, 122, 99); } for (let n = 0; n < 3; n++) { g.fillStyle = "#1c2c40"; g.fillRect(d + 3 + 16.5 * n, mid + 10, 15, 34 + 3 * Math.sin(n * 2 + i)); g.fillStyle = "rgba(226,232,226,.7)"; g.beginPath(); g.arc(d + 10.5 + 16.5 * n, mid + 27, 3.4, 0, TAU); g.fill(); }
      g.fillStyle = "#0b1013"; g.fillRect(16, 290, 168, 9);
    },
    /* a street lantern: a post with a paper box on top, under a little roof */
    andon(g, r) {
      g.fillStyle = wood(g, 92, 108); g.fillRect(95, 136, 10, 162); g.fillRect(89, 270, 22, 28); g.fillStyle = "#f8d296"; g.fillRect(78, 74, 44, 58); g.strokeStyle = "#1a1512"; g.lineWidth = 4; g.strokeRect(78, 74, 44, 58); g.lineWidth = 2; g.beginPath(); g.moveTo(100, 74); g.lineTo(100, 132); g.moveTo(78, 103); g.lineTo(122, 103); g.stroke(); shape(g, [[64, 76], [100, 50], [136, 76], [130, 80], [70, 80]], "#15110f"); g.fillStyle = "#15110f"; g.fillRect(74, 130, 52, 7); glow(g, 100, 103, 76, 0.85);
    },
    /* a crooked post with a paper lantern hung from its arm, for an old road */
    chochin(g, r, i) {
      const l = (r() - 0.5) * 44, d = i % 2 ? 1 : -1, x = 100 + l * 0.9 + d * 42; g.strokeStyle = "#2b2520"; g.lineCap = "round"; g.lineWidth = 13; g.beginPath(); g.moveTo(100, 298); g.quadraticCurveTo(100 + l * 0.3, 170, 100 + l, 44); g.stroke(); g.strokeStyle = "rgba(150,150,140,.35)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(95, 298); g.quadraticCurveTo(95 + l * 0.3, 170, 95 + l, 44); g.stroke(); g.strokeStyle = "#2b2520"; g.lineWidth = 7; g.beginPath(); g.moveTo(100 + l * 0.9, 62); g.lineTo(x + d * 4, 54); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(x, 56); g.lineTo(x, 70); g.stroke();
      g.fillStyle = "#f4c98c"; g.beginPath(); g.ellipse(x, 98, 21, 28, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(120,70,30,.45)"; g.lineWidth = 1.3; for (let y = 78; y < 120; y += 7) { const w = 21 * Math.sqrt(Math.max(0, 1 - ((y - 98) / 28) ** 2)); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); } g.fillStyle = "#15110f"; g.fillRect(x - 11, 67, 22, 7); g.fillRect(x - 11, 122, 22, 7); glow(g, x, 98, 70, 0.8);
    },
    /* the post at the end of a bridge's rail, with its bronze cap shaped like an onion */
    giboshi(g, r, i) {
      const d = i % 2 ? 1 : -1; g.fillStyle = "#3f1712"; g.fillRect(100 + (d > 0 ? 0 : -100), 166, 100, 16); g.fillRect(100 + (d > 0 ? 0 : -100), 228, 100, 12); g.fillStyle = "rgba(210,110,84,.22)"; g.fillRect(100 + (d > 0 ? 0 : -100), 166, 100, 3); g.fillStyle = "#5c1f18"; g.fillRect(84, 118, 32, 180); g.fillStyle = "rgba(210,110,84,.28)"; g.fillRect(84, 118, 8, 180); const B = g.createLinearGradient(78, 0, 122, 0); B.addColorStop(0, "#5f7468"); B.addColorStop(0.5, "#2c3c36"); B.addColorStop(1, "#111a18"); g.fillStyle = B; g.fillRect(80, 106, 40, 14); g.beginPath(); g.moveTo(100, 38); g.bezierCurveTo(104, 60, 126, 66, 122, 90); g.quadraticCurveTo(118, 106, 100, 106); g.quadraticCurveTo(82, 106, 78, 90); g.bezierCurveTo(74, 66, 96, 60, 100, 38); g.fill();
    },
    /* two rocks in the sea with a straw rope tied between them, and the paper on it */
    iwa(g, r) {
      const S = stone(g, 10, 190), a = [68 + 10 * r(), 84 + 20 * r()], b = [154, 176 + 16 * r()]; g.fillStyle = S; g.beginPath(); g.moveTo(8, 298); g.bezierCurveTo(14, 210, 34, a[1] + 40, a[0] - 18, a[1] + 4); g.quadraticCurveTo(a[0], a[1] - 12, a[0] + 20, a[1] + 14); g.bezierCurveTo(118, a[1] + 70, 124, 230, 128, 298); g.closePath(); g.fill(); g.beginPath(); g.moveTo(122, 298); g.bezierCurveTo(126, 250, 132, b[1] + 14, b[0] - 8, b[1]); g.quadraticCurveTo(b[0] + 6, b[1] - 8, b[0] + 14, b[1] + 12); g.bezierCurveTo(182, 230, 190, 270, 192, 298); g.closePath(); g.fill(); moss(g, r, 100, 180, 110, 298, 26);
      const p0 = [a[0] + 8, a[1] + 26], p1 = [b[0] - 2, b[1] + 14], c = [(p0[0] + p1[0]) / 2 - 6, Math.max(p0[1], p1[1]) + 26]; g.strokeStyle = "#b9a678"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(c[0], c[1], p1[0], p1[1]); g.stroke(); g.strokeStyle = "rgba(60,46,24,.6)"; g.lineWidth = 1.2; for (let t = 0.04; t < 1; t += 0.06) { const u = 1 - t, x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]; g.beginPath(); g.moveTo(x - 2, y - 3); g.lineTo(x + 2, y + 3); g.stroke(); }
      g.fillStyle = "rgba(236,240,232,.86)"; for (const t of [0.25, 0.5, 0.75]) { const u = 1 - t, x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1] + 3; shape(g, [[x - 2, y], [x + 4, y], [x + 1, y + 9], [x + 7, y + 9], [x + 3, y + 19], [x - 4, y + 19], [x - 1, y + 10], [x - 6, y + 10]]); }
    }
  };
  const paint = (k, i, g, r) => { if (!PAINT[k]) return false; PAINT[k](g, r, i); return true; };

  /* ---------- a shrine gate ---------- two posts that lean in a little, a tie through them, and a top beam that turns up at its ends under a black cap. Where the ride starts and ends it's stone for a spirit road, red for an old road and bare wood for the bamboo; a row of them is always red. spot(m, across, up) is a place beside the rails, and bar draws a beam between two of them */
  const COAT = { ley: ["#1b262b", "#3a4b52", "#141c20"], road: ["#5a1c15", "#a23d2a", "#120d0c"], trail: ["#231b15", "#4b3a2a", "#100c0a"] };
  function gate(q) {
    const { m, spot, bar, wide, high } = q, [dark, light, cap] = COAT[q.kind] || COAT.road, fat = q.fat || 1, beam = (a, b, w) => { bar(a, b, w * fat, dark); bar(a, b, w * fat * 0.45, light); };
    for (const d of [-1, 1]) { beam(spot(m, d * wide, -0.3), spot(m, d * (wide - 0.32), high), 0.52); bar(spot(m, d * wide, -0.3), spot(m, d * (wide - 0.03), 0.55), 0.6 * fat, cap); }
    beam(spot(m, -wide - 0.6, high - 1.25), spot(m, wide + 0.6, high - 1.25), 0.3); beam(spot(m, 0, high - 1.2), spot(m, 0, high - 0.1), 0.26);
    const out = wide + 1.15, top = (x, lift) => spot(m, x, high + lift + 0.5 * Math.pow(Math.abs(x) / out, 2.6)), N = 6; for (let j = 0; j < N; j++) { const a = -out + 2 * out * j / N, b = -out + 2 * out * (j + 1) / N; beam(top(a, 0), top(b, 0), 0.46); } for (let j = 0; j < N; j++) { const o2 = out + 0.22, a = -o2 + 2 * o2 * j / N, b = -o2 + 2 * o2 * (j + 1) / N; bar(top(a * out / o2, 0.36), top(b * out / o2, 0.36), 0.3 * fat, cap); }
  }
  /* where the gates of a row stand, between two places along the rails */
  const row = (a, b) => { const L = []; for (let m = a + 5; m < b - 3; m += 5.5) L.push(m); return L; };

  return { kinds, label, lands, along, tall, room, folk, paint, gate, row };
})();
