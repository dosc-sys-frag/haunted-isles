/* The Haunted Isles: the ghosts of Chigasaki. A trial, on the test site only (ghosts-japan.html). Nothing else fetches this yet.
   James, 1 January 2027: the brief is claude/BRIEF-chigasaki-ghosts.md in the project. It works as js/veil-ghosts.js and js/veil-pet.js do: soft lights that forget what shape they were, drift off, and gather somewhere else. Limbs are jointed and their bones never change length, one part leads and the rest follows, and nothing only fades.
   This is the woman, and she comes in two ways:
     hand   for the What-Time Bridge: wet, and she rises whole out of the dark and sinks the same way
     print  for Okiku, as the old paintings have her: loose hair, a pale kimono, hands that hang from the wrists, and no feet
   She's only there. She doesn't ask for anything or wait to be answered (James, 12:17: "They just come up and they're there and they're doing stuff"). The others are in js/ghosts-folk.js and js/ghosts-serpent.js.
   She's a model in the round: x across (to the right of the picture), y up from where her feet would be, z towards you, all in her own height. So when she turns, she turns.
   The dead are dressed with the right side of the kimono over the left, the opposite way to the living. From the front that's the long edge of the collar running from the top left of the picture down to the right. So never mirror her. */
window.GhostsJapan = (function () {
  "use strict";
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), mix = (a, b, k) => a + (b - a) * k;
  const HAZE = {}, dab = (rgb) => HAZE[rgb] || (HAZE[rgb] = (() => { const v = document.createElement("canvas"); v.width = v.height = 64; const g = v.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, "rgba(" + rgb + "," + Math.pow(1 - i / 8, 1.8).toFixed(3) + ")"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return v; })());
  const CLOTH = "186,208,218", PALE = "222,234,238", MIST = "150,186,200", DARK = "3,6,10", SHEEN = "150,180,196", INK = "8,14,22", WET = "190,226,232";
  /* how wide she is at each height. Nothing below the knee but what the mist makes of it */
  const WIDE = [[0, 0.012], [0.08, 0.03], [0.18, 0.062], [0.3, 0.09], [0.44, 0.104], [0.56, 0.086], [0.68, 0.104], [0.75, 0.108], [0.79, 0.088], [0.82, 0.045], [0.84, 0.028], [1.2, 0.028]];
  const wide = (y) => { let i = 1; while (i < WIDE.length - 1 && WIDE[i][0] < y) i++; const A = WIDE[i - 1], B = WIDE[i]; return A[1] + (B[1] - A[1]) * smooth(clamp((y - A[0]) / (B[0] - A[0]), 0, 1)); };
  /* a wedding robe doesn't narrow at the foot. It spreads, and trails */ const girth = (y, K) => (K.hood && y < 0.44 ? Math.max(wide(y), 0.1 + 0.13 * (0.44 - y)) : wide(y)) * K.slim;
  const HEAD = 0.905, UP = 0.165, FORE = 0.15, norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

  const KIND = {
    print: { cloth: 1, hair: 1, strands: 46, long: [0.46, 0.66], slim: 1, face: 1, hem: 0.1, drips: 0 },
    hand: { cloth: 0.82, hair: 1.1, strands: 50, long: [0.4, 0.6], slim: 0.9, face: 1, hem: 0.3, drips: 1 },
    /* a bride in the heavy white wedding robe, with the round white hood that hides her hair. She's dressed as the living are, left side over right. Osen has a face. The one who was found with no head has nothing in the hood but dark, and that's all that's ever shown of it */
    bride: { cloth: 1.1, hair: 0, strands: 0, long: [0, 0], slim: 1.2, face: 1, hem: 0.05, drips: 0, hood: 1, living: 1 },
    nobride: { cloth: 1.1, hair: 0, strands: 0, long: [0, 0], slim: 1.2, face: 1, hem: 0.05, drips: 0, hood: 1, living: 1, empty: 1 }
  };

  /* ---------- what she's made of ---------- */
  function make(kind) {
    const K = KIND[kind]; let r = 4801 + kind.length * 37; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, L = [];
    /* come: when it takes its place, first 0 to last 1. go: when it leaves */
    const add = (o) => { o.u = R(); o.v = R(); o.w = R(); o.g = 0; L.push(o); return o; };
    /* the cloth: a soft fill, and folds that run down it */
    for (let i = 0; i < 110; i++) { const y = K.hem + (0.8 - K.hem) * Math.pow((i + R()) / 110, 0.85), f = i * 2.39996; add({ p: "cloth", f, y, l: 0.05, s: 0.028 + 0.2 * wide(y), a: 0.115 }); }
    for (let i = 0; i < 24; i++) { const f = (i + 0.6 * R()) / 24 * TAU, n = 9, m = 0.05 + 0.13 * R() * R(), wave = R() * 6, top = 0.785 - 0.05 * R(), foot = K.hem + 0.13 * R(); for (let j = 0; j < n; j++) { const k = (j + 0.5) / n, y = top + (foot - top) * k; add({ p: "cloth", f: f + 0.1 * Math.sin(k * 5 + wave), y, l: (top - foot) / n * 1.3, s: 0.011 + 0.014 * R(), a: m * (0.75 + 0.5 * R()), fold: 1 }); } }
    /* the collar, right over left, and the narrow sash */
    for (let i = 0; i < 15; i++) { const k = i / 14; add({ p: "collar", x: mix(-0.04, 0.05, k), y: mix(0.83, 0.585, Math.pow(k, 0.85)), l: 0.04, s: 0.0125, a: 0.17, b: 1 }); }
    for (let i = 0; i < 8; i++) { const k = i / 7; add({ p: "collar", x: mix(0.04, 0.004, k), y: mix(0.83, 0.725, Math.pow(k, 0.85)), l: 0.034, s: 0.0125, a: 0.17, b: 2 }); }
    /* arms in their sleeves. A sleeve hangs off the forearm by its own weight */
    for (const q of [-1, 1]) {
      for (let i = 0; i < 9; i++) add({ p: "upper", q, k: (i + 0.3) / 9, l: 0.034, s: 0.043 - 0.005 * i / 9, a: 0.15 });
      for (let i = 0; i < 8; i++) add({ p: "fore", q, k: i / 7 * 0.92, l: 0.03, s: 0.036 - 0.013 * i / 7, a: 0.16 });
      for (let i = 0; i < 15; i++) { const k = -0.25 + 1.12 * ((i * 0.618) % 1), d0 = 0.15 + 0.08 * Math.max(0, k) + 0.04 * R(), o = 0.075 * (R() - 0.5), m = 0.035 + 0.05 * R(); for (let j = 0; j < 5; j++) add({ p: "sleeve", q, k, o, d: d0 * (j + 0.9 * R()) / 5, l: d0 / 5 * 1.7, s: 0.018 + 0.014 * R(), a: m * (j ? 1 - 0.17 * j : 0.5) }); }
      /* the hand: a narrow palm, and four fingers and a thumb that each bend in one curve */
      for (let i = 0; i < 8; i++) add({ p: "palm", q, k: (i >> 1) / 3, o: i % 2 ? 0.007 : -0.007, l: 0.021, s: 0.0155, a: 0.13 });
      for (let n = 0; n < 5; n++) for (let j = 0; j < 7; j++) add({ p: "finger", q, n, j, s: 0.0078 - 0.0005 * j, a: 0.27 - 0.022 * j });
    }
    /* her neck and her face. The face is a pale patch with a light in it */
    for (let i = 0; i < 7; i++) add({ p: "neck", k: i / 6, l: 0.024, s: 0.021, a: 0.085 });
    for (let i = 0; i < 64; i++) { const k = i * 2.39996, q = Math.sqrt((i + 0.5) / 64), y = q * Math.sin(k), x = q * Math.cos(k) * (y < 0 ? 1 - 0.4 * y * y : 1); add({ p: "face", x: 0.041 * x, y: 0.053 * y - 0.007, z: 0.05 * Math.sqrt(Math.max(0, 1 - q * q * 0.8)), l: 0.021, s: 0.021, a: 0.15 }); }
    for (const q of [-1, 1]) add({ p: "face", x: q * 0.021, y: -0.014, z: 0.046, l: 0.017, s: 0.017, a: 0.12 }); add({ p: "face", x: 0, y: 0.034, z: 0.048, l: 0.018, s: 0.016, a: 0.2 });
    for (let i = 0; i < 4; i++) add({ p: "face", x: 0, y: 0.014 - 0.0085 * i, z: 0.053 + 0.003 * i, l: 0.011, s: 0.007, a: 0.085, nose: 1 });
    /* what's dark in it: long narrow eyes, faint high brows, and a small mouth that's laughing at you a little */
    for (const q of [-1, 1]) { for (let i = 0; i < 5; i++) { const k = i / 4; add({ p: "ink", x: q * (0.0085 + 0.022 * k), y: -0.0005 + 0.0048 * Math.sin(k * 2.9), z: 0.05 - 0.008 * k, l: 0.0072, s: 0.0034, a: 0.66, tilt: -q * 0.42 * (k - 0.45), lid: 1 }); } add({ p: "ink", x: q * 0.0195, y: 0.0004, z: 0.05, l: 0.0062, s: 0.0052, a: 0.75, eye: 1 }); add({ p: "ink", x: q * 0.021, y: 0.001, z: 0.045, l: 0.018, s: 0.009, a: 0.1 });
      for (let i = 0; i < 4; i++) { const k = i / 3; add({ p: "ink", x: q * (0.01 + 0.019 * k), y: 0.0205 + 0.0045 * Math.sin(k * 2.9), z: 0.05 - 0.007 * k, l: 0.0085, s: 0.0036, a: 0.14, tilt: -q * 0.45 * (k - 0.35) }); } add({ p: "ink", x: q * 0.0042, y: -0.0165, z: 0.056, l: 0.004, s: 0.003, a: 0.13 }); }
    for (let i = 0; i < 7; i++) add({ p: "ink", x: 0.0095 * (i / 3 - 1), y: -0.032, z: 0.052, l: 0.0044, s: 0.0031, a: 0.42, lip: i / 3 - 1 }); add({ p: "ink", x: 0, y: -0.0352, z: 0.052, l: 0.0065, s: 0.0045, a: 0.2 }); add({ p: "ink", x: 0, y: -0.066, z: 0.03, l: 0.03, s: 0.011, a: 0.3, chin: 1 });
    for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const k = i / 4; add({ p: "ink", x: q * (0.002 + 0.037 * k), y: 0.053 - 0.03 * k * k, z: 0.045 - 0.018 * k, l: 0.014, s: 0.0105, a: 0.5, tilt: -q * 0.9 * k, hair: 1 }); }   /* her hair comes down on both sides of the parting */
    if (K.hood) { for (let i = 0, n = 0; n < 150 && i < 1500; i++) { const f = R() * TAU, y = -0.125 + 0.222 * Math.sqrt(R()), up = y > 0.01, w = up ? Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.01) / 0.094, 2))) : 1 + 2.1 * (0.01 - y), x = Math.sin(f) * w, z = Math.cos(f) * w; if (z > 0 && Math.abs(Math.sin(f)) < (y < -0.055 ? 0.45 : 0.68) && y < 0.045) continue; n++; add({ p: "hood", x: x * 0.077, y, z: 0.08 * z, l: 0.05, s: 0.042, a: 0.088, t: f }); }
      /* its edge, rolled over, which is what you see first */ for (let i = 0; i < 26; i++) { const k = i / 25, g = -0.55 + (Math.PI + 1.1) * k; add({ p: "hood", rim: 1, x: 0.056 * Math.cos(g) * (Math.sin(g) < 0 ? 1.12 : 1), y: 0.0 + (Math.sin(g) < 0 ? 0.1 : 0.052) * Math.sin(g), z: 0.064, l: 0.022, s: 0.016, a: 0.13, t: g }); }
      for (let i = 0; i < 9; i++) add({ p: "hollow", x: 0.02 * Math.sin(i * 2.4), y: -0.002 + 0.026 * Math.cos(i * 2.4), z: 0.02, l: 0.045, s: 0.04, a: K.empty ? 0.5 : 0.16 }); /* her hands are in her sleeves */ for (let i = L.length - 1; i >= 0; i--) if (/palm|finger/.test(L[i].p) || (K.empty && /face|ink|neck/.test(L[i].p))) L.splice(i, 1); }
    /* order: her body first, then her hair, and her face the last of all. Going, it's the hem first and the face last */
    for (const o of L) { const y = o.y == null ? 0.6 : o.y, face = /face|ink|neck/.test(o.p); o.come = face ? (o.p === "ink" ? 0.86 + 0.14 * o.u : 0.66 + 0.2 * o.u) : clamp(0.1 + 0.3 * Math.abs(y - 0.6) + 0.3 * o.u, 0, 0.7); if (o.p === "hood" || o.p === "hollow") { o.come = 0.45 + 0.35 * o.u; o.go = 0.8 + 0.18 * o.u; continue; } o.go = face ? (o.p === "ink" ? 0.9 + 0.1 * o.u : 0.78 + 0.2 * o.u) : o.p === "sleeve" ? 0.2 + 0.3 * o.u : /palm|finger|fore|upper/.test(o.p) ? 0.35 + 0.3 * o.u : clamp(0.78 * (y - K.hem) / (0.82 - K.hem) * 0.8 + 0.2 * o.u, 0, 0.8); }
    if (kind === "hand") for (const o of L) if (!/face|ink|neck/.test(o.p)) o.come *= 0.5;
    /* her hair: every lock starts at the parting, goes round her head and hangs. None of it starts over her face */
    const H = []; for (let i = 0; i < K.strands; i++) { const s = i % 2 ? 1 : -1, k = ((i >> 1) + 0.5) / (K.strands / 2), f = s * mix(0.86, Math.PI, Math.pow(k, 0.9)), n = 11, S = { f, n, long: mix(K.long[0], K.long[1], R()) * (k < 0.2 ? 0.86 : 1), wave: R() * 6, amp: 0.005 + 0.008 * R(), part: 0.006 * (R() - 0.5), lit: R() < 0.42 ? 0.5 + 0.5 * R() : 0, w: 0.0105 + 0.007 * R(), P: [] };
      for (let j = 0; j < n; j++) S.P.push({ u: R(), v: R(), w: R(), g: 0, come: clamp(0.3 + 0.3 * j / n + 0.16 * R(), 0, 0.85) * (kind === "hand" ? 0.6 : 1), go: clamp(0.8 - 0.55 * j / n + 0.16 * R(), 0, 0.96), p: "hair" }); H.push(S); }
    return { kind, K, L, H, all: L.concat(...H.map((s) => s.P)) };
  }

  /* ---------- how she stands, and what she does ---------- */
  const chase = (o, to, w, dt) => { o.v += ((to - o.x) * w * w - 2 * w * o.v) * dt; o.x += o.v * dt; }, V = (x) => ({ x, v: 0 });
  /* the way her arm goes: upper arm, forearm and hand, for the arm on the right of the picture. The other is the other way about */
  const ARMS = { down: [[0.2, -0.97, 0.12], [0.06, -0.97, 0.24], [0, -1, 0.1]], hang: [[0.16, -0.93, 0.32], [-0.5, 0.42, 0.76], [-0.04, -0.98, 0.2]], low: [[0.16, -0.96, 0.22], [-0.42, -0.1, 0.9], [-0.04, -0.99, 0.14]], reach: [[0.2, -0.74, 0.64], [-0.2, 0.36, 0.91], [0.04, -0.72, 0.69]] };
  const who = {};
  function born(key, kind, t) {
    const M = make(kind), S = { M, kind, t, t0: t, ph: "", pt: 0, mode: 0, since: t, span: 3, dur: 1.6, handMode: 0, handSince: t, x: V(0), y: V(0), yaw: V(0.3), nod: V(0), roll: V(0), turn: V(0), lean: V(0), lid: V(0.4), smile: V(0), near: V(0), tail: V(0), arms: [], T: {}, past: [], side: 1, called: -99, drip: [] };
    for (const q of [0, 1]) S.arms.push([0, 1, 2].map((i) => ARMS.down[i].map(V))); S.T = { x: 0, y: 0, yaw: 0.45, nod: 0.1, roll: 0, turn: 0, lean: 0, lid: 0.3, smile: 0, near: 0, arms: ["down", "down"] }; return (who[key] = S);
  }
  const rnd = (a, b) => a + (b - a) * Math.random();
  const shape = (S, on, span, dur) => { if (S.mode !== on || on) { S.mode = on; S.since = S.t; } S.span = span; S.dur = dur; };
  const phase = (S, ph) => { S.ph = ph; S.pt = 0; S.fresh = true; };

  const ACT = {
    /* gathers, does two or three things, forgets herself from the feet up, and gathers again a yard or so away, facing another way */
    print(S) { const T = S.T, p = S.pt;
      if (!S.ph) phase(S, "gone"), (S.len = 0.6);
      if (S.ph === "gone") { if (S.fresh) { S.side = S.x.x > 0.12 ? -1 : S.x.x < -0.12 ? 1 : Math.random() < 0.5 ? -1 : 1; T.x = S.side * rnd(0.08, 0.28); T.yaw = -S.side * rnd(0.35, 0.75); T.arms = ["down", "down"]; T.nod = 0.3; T.turn = 0; T.near = 0; T.lid = 0; T.smile = 0; T.lean = 0; } if (p > S.len) { phase(S, "come"); shape(S, 1, 3.1, 1.7); } }
      else if (S.ph === "come") { if (p > 1.6) { T.arms = Math.random() < 0.5 ? ["hang", "low"] : ["low", "hang"]; } if (p > 4.6) { phase(S, "look"); S.todo = ["near", "away", "hands"].sort(() => Math.random() - 0.5).slice(0, 2); } else if (p > 1.7) S.fresh = false; }
      else if (S.ph === "look") { if (S.fresh) { T.nod = 0.02; T.lid = 1; T.turn = -T.yaw * 0.72; T.arms = ["hang", "hang"]; } if (p > 5) phase(S, S.todo.pop() || "leave"); }
      else if (S.ph === "near") { if (S.fresh) { T.x += S.side * -0.1; T.near = 0.16; T.lean = -S.side * 0.07; T.arms = ["reach", "hang"]; T.smile = 0.8; T.nod = -0.05; } if (p > 4.4) { T.near = 0.05; T.lean = 0; phase(S, S.todo.pop() || "leave"); } }
      else if (S.ph === "away") { if (S.fresh) { T.turn = T.yaw > 0 ? 0.75 : -0.75; T.nod = 0.24; T.lid = 0.2; T.smile = 0; } if (p > 3.6 && p < 3.8) { T.turn = -T.yaw * 0.72; T.nod = 0.03; T.lid = 1; } if (p > 6) phase(S, S.todo.pop() || "leave"); }
      else if (S.ph === "hands") { if (S.fresh) { T.arms = ["low", "low"]; T.nod = 0.3; T.lid = 0.1; } if (p > 2.4) { T.arms = ["hang", "reach"]; T.nod = 0; T.lid = 1; } if (p > 5) phase(S, S.todo.pop() || "leave"); }
      else if (S.ph === "leave") { if (S.fresh) { shape(S, 0, 4.4, 2.9); T.near = 0; T.nod = 0.1; } if (p > 7) { S.len = rnd(1.4, 2.6); phase(S, "gone"); } }
    },
    /* stands with her head bowed and her hands folded low, looks up once, looks round, and goes */
    bride(S) { const T = S.T, p = S.pt; if (!S.ph) phase(S, "gone"), (S.len = 0.5);
      if (S.ph === "gone") { if (S.fresh) { S.side = S.x.x > 0 ? -1 : 1; T.x = S.side * rnd(0.04, 0.2); T.yaw = -S.side * rnd(0.2, 0.45); T.arms = ["low", "low"]; T.nod = 0.5; T.turn = 0; T.near = 0; T.lid = 0; T.smile = 0; T.lean = 0; } if (p > S.len) { phase(S, "come"); shape(S, 1, 3.3, 1.8); } }
      else if (S.ph === "come") { if (p > 6) phase(S, "up"); }
      else if (S.ph === "up") { T.nod = p < 4.2 ? 0.02 : 0.32; T.lid = p < 4.2 ? 1 : 0.2; T.turn = p < 4.2 ? -T.yaw * 0.9 : p < 7.5 ? S.side * 0.8 : 0; T.x += p > 5 && p < 5.04 ? S.side * 0.03 : 0; if (p > 9.5) phase(S, "leave"); }
      else if (S.ph === "leave") { if (S.fresh) { shape(S, 0, 4.4, 2.9); T.nod = 0.45; } if (p > 7) { S.len = rnd(1.2, 2.4); phase(S, "gone"); } } },
    /* She rises whole out of the dark, hair and all together, looks about, comes a little nearer, and sinks the same way. She used to come up over an edge, hand first, and the hand was the last of her to go, but with no bridge drawn for it to hold it looked like a piece left lying on the ground (James, 1 January 2027, 18:12: "This ghost glitches in quite a few places", and 18:30) */
    hand(S) { const T = S.T, p = S.pt;
      if (!S.ph) phase(S, "gone"), (S.len = 0.5);
      if (S.ph === "gone") { if (S.fresh) { S.side = S.hx == null ? -1 : -S.side; S.at = S.hx = S.side * rnd(0.02, 0.16); T.x = S.x.x = S.at; S.x.v = 0; T.y = S.y.x = -0.42; S.y.v = 0; T.yaw = -S.side * 0.5; T.turn = 0; T.nod = 0.35; T.lid = 0; T.smile = 0; T.near = 0; T.lean = 0; T.roll = 0; T.arms = ["hang", "hang"]; S.lift = 0; } if (p > S.len) { phase(S, "rise"); shape(S, 1, 2.9, 1.5); S.handMode = 1; S.handSince = S.t; } }
      else if (S.ph === "rise") { T.y = 0; T.nod = p < 2.6 ? 0.34 : 0.05; if (p > 2.8) { T.turn = -T.yaw * 0.8; T.lid = 1; } if (p > 4.6) phase(S, "look"); }
      else if (S.ph === "look") { const n = Math.floor(p / 4.3); /* looks at you, looks away along the water, and comes a bit nearer */ T.near = [0, 0.05, 0.2][n] || 0; T.turn = n === 1 ? S.side * 1.1 : -T.yaw * 0.8; T.nod = n === 1 ? 0.14 : 0.02; T.roll = [0, 0.12, -0.08][n] * S.side || 0; T.smile = n === 2 ? 0.8 : 0.2; T.lean = S.side * (0.05 - 0.05 * n); T.arms = n === 2 ? ["reach", "hang"] : ["hang", "hang"]; if (p > 12.9) phase(S, "sink"); }
      else if (S.ph === "sink") { if (S.fresh) { T.smile = 0.5; T.arms = ["hang", "hang"]; } if (p > 0.9) { T.y = -0.42; T.near = 0; T.roll = 0; T.lid = 0.5; } if (p > 1.2 && S.mode) { shape(S, 0, 1.6, 1.4); S.handMode = 0; S.handSince = S.t; } if (p > 5.2) { S.len = rnd(1.2, 2.4); phase(S, "gone"); } }
    }
  };

  function step(S, t, far) {
    const dt = clamp(t - S.t, 0, 0.05); S.t = t; S.pt += dt; const f = S.fresh; (ACT[S.kind] || ACT.bride)(S); if (f && S.fresh && S.pt > 0) S.fresh = false;
    const T = S.T, hw = S.kind === "hand" ? (S.ph === "sink" ? 1.25 : 1.7) : 0.75; chase(S.x, T.x, 0.8, dt); chase(S.y, T.y, hw, dt); chase(S.yaw, T.yaw, 1.15, dt); chase(S.turn, T.turn, 1.9, dt); chase(S.nod, T.nod, 1.7, dt); chase(S.roll, T.roll || 0, 1.3, dt); chase(S.lean, T.lean, 1.2, dt); chase(S.lid, T.lid, 3, dt); chase(S.smile, T.smile, 1.6, dt); chase(S.near, T.near, 1.1, dt); chase(S.tail, clamp(-S.x.v * 1.1, -0.2, 0.2) + 0.05 * Math.sin(t * 0.37), 0.9, dt);
    /* the hands come after the forearms, and the forearms after the shoulders */
    S.arms.forEach((A, i) => A.forEach((B, j) => B.forEach((o, k) => chase(o, ARMS[T.arms[i]][j][k], 2 - 0.35 * j, dt))));
    /* each light goes to its place, or leaves it, when its turn comes, and always from wherever it had got to */
    const hurry = t - S.called < 2.5 ? 2.1 : 1; for (const o of S.M.all) { const hand = S.kind === "hand" && o.q === S.side && /palm|finger|fore|upper/.test(o.p), m = hand ? S.handMode : S.mode, e = t - (hand ? S.handSince : S.since); if (e > (m ? o.come : o.go) * (hand ? 0.9 : S.span) / hurry) o.g = clamp(o.g + (m ? 1 : -1) * dt / (S.dur / hurry), 0, 1); }
    /* where she was a moment ago, for everything that follows after */
    S.past.push([t, S.x.x, S.yaw.x, S.turn.x, S.y.x]); while (S.past.length > 2 && S.past[1][0] < t - 1.8) S.past.shift();
  }
  function ago(S, d, i) { const P = S.past, at = S.t - d; let k = P.length - 1; while (k > 0 && P[k][0] > at) k--; const A = P[k], B = P[Math.min(k + 1, P.length - 1)], f = B[0] > A[0] ? clamp((at - A[0]) / (B[0] - A[0]), 0, 1) : 0; return A[i] + (B[i] - A[i]) * f; }

  /* ---------- drawing her ---------- x and y: where her feet would be (or the edge that she comes up over). h: her height. o.most: how much of a shape she may have, 0 to 1, by how far off she is */
  function draw(c, kind, x, y, h, t, a, o = {}) {
    const key = o.key || kind, S = who[key] && who[key].kind === kind ? who[key] : born(key, kind, t), K = S.M.K; if (o.fixed) { if (!S.set) { S.set = true; let T = t - 9; S.t = T; S.since = T; for (let i = 0; i < 400; i++) step(S, (T += 0.0225)); } } else step(S, t);
    if (a < 0.01) return S; const most = o.most == null ? 1 : o.most, edge = false /* nobody comes up over an edge any more */, B = c.getTransform(), k0 = B.a, was = c.globalCompositeOperation; h *= 1 + S.near.x; y += edge ? 0 : S.near.x * 0.25 * h;
    const few = h < 90 ? 3 : h < 180 ? 2 : 1, more = few === 1 ? 1 : few === 2 ? 1.5 : 1.9, br = Math.sin(t * 0.9) * 0.5 + 0.5;
    const OUT = { back: [], light: [], ink: [], front: [], top: [] };
    /* a soft mark, longer one way than the other. X, Y in her height; l and s: half its length and half its width; n: the way it lies */
    const put = (bin, rgb, X, Y, l, s, n, v) => { if (v > 0.004) OUT[bin].push(rgb, X, Y, l, s, n, v); };
    const paint = (bin, op) => { c.globalCompositeOperation = op; const Q = OUT[bin]; for (let i = 0; i < Q.length; i += 7) { const l = Q[i + 3] * h, s = Math.max(0.7, Q[i + 4] * h), co = Math.cos(Q[i + 5]), si = -Math.sin(Q[i + 5]); c.globalAlpha = Math.min(1, Q[i + 6] * a); c.setTransform(k0 * co * l, k0 * si * l, -k0 * si * s, k0 * co * s, B.e + k0 * (x + Q[i + 1] * h), B.f + k0 * (y - Q[i + 2] * h)); c.drawImage(dab(Q[i]), -1, -1, 2, 2); } c.setTransform(B); };
    /* from her to the picture. Lower down comes later, so her head and shoulders lead. She bends over from the hips in a curve */
    const sway = (d) => 0.012 * Math.sin((t - d) * 0.62) + 0.007 * Math.sin((t - d) * 1.13 + 1), LEAN = S.lean.x + 0.025 * Math.sin(t * 0.41);
    const world = (px, py, pz, d = Math.max(0, 0.8 - py) * 1.1) => { const w = ago(S, d, 2), C = Math.cos(w), N = Math.sin(w); let X = px * C + pz * N; const Z = pz * C - px * N, q = clamp((0.45 - py) / 0.45, 0, 1.4), g = LEAN * smooth((py - 0.25) / 0.55), e = py - 0.4; X += S.tail.x * q * q + 0.03 * q * Math.sin(t * 0.7 - q * 2.6); return [ago(S, d, 1) + sway(d) + X * Math.cos(g) + e * Math.sin(g), (edge ? S.y.x : 0) + py + (Math.cos(g) - 1) * e - X * Math.sin(g) * 0.6 + 0.004 * br * smooth((py - 0.5) / 0.3), Z]; };
    /* her head turns by itself on her neck, and the rest of her comes round after it */
    const headAt = (px, py, pz) => { const n = S.nod.x, r = S.roll.x + 0.03 * Math.sin(t * 0.53), w = S.turn.x; let Y = py * Math.cos(n) - pz * Math.sin(n), Z = pz * Math.cos(n) + py * Math.sin(n), X = px * Math.cos(r) - Y * Math.sin(r); Y = Y * Math.cos(r) + px * Math.sin(r); return [X * Math.cos(w) + Z * Math.sin(w), HEAD - 0.01 * n + Y, Z * Math.cos(w) - X * Math.sin(w) + 0.012 + 0.07 * n]; };
    /* where a piece has got to. When it has let go it swells into mist and wanders */
    const drift = (p, X, Y) => { const g = smooth(p.g) * smooth(most * 1.8 - 0.8 * p.come), m = 1 - g, F = p.v * TAU; return [X + m * (0.25 * Math.sin(t * 0.21 + F) + 0.12 * Math.sin(t * 0.47 + Y * 5 + F * 2)) + 0.0016 * Math.sin(t * 1.3 + F), Y + m * (0.14 * Math.sin(t * 0.17 + p.u * 9) + 0.08 * Math.sin(t * 0.39 + X * 6 + F) + (edge ? 0.03 : 0.02)) + 0.0014 * Math.sin(t * 1.7 + F), g, m]; };
    const over = (Y) => (edge ? smooth((Y + 0.004) / 0.05) : 1);
    const lay = (bin, rgb, p, X0, Y0, l, s, n, v, clip = 1) => { const [X, Y, g, m] = drift(p, X0, Y0), q = smooth(m * 1.5), s1 = s + (0.05 + 0.035 * p.w) * q, l1 = mix(l, s1 * 1.25, q), thin = Math.pow((s * l) / (s1 * l1), 0.62); put(bin, rgb, X, Y, l1 * (few > 1 ? 1.15 : 1), s1 * (few > 1 ? 1.3 : 1), n + m * 2 * Math.sin(t * 0.3 + p.u * 6), v * thin * (0.13 + 0.87 * g) * more * (clip ? over(Y) : 1)); };

    /* the cold that hangs about her. It's what her hair shows dark against */
    for (let i = 0; i < 9; i++) { const Y = (edge ? 0.02 : 0.1) + 0.1 * i * (edge ? 0.6 : 1), q = i * 1.7; put("back", MIST, S.x.x * 0.8 + 0.1 * Math.sin(t * 0.13 + q), Y + 0.03 * Math.sin(t * 0.19 + q), 0.24 + 0.05 * Math.sin(q), 0.17, 0, 0.036 * (0.5 + 0.5 * most) * (0.5 + 0.5 * S.M.L[i].g) * (edge ? smooth(0.3 + Y * 3) * (0.3 + 0.7 * S.M.L[i].g) : 1)); }
    paint("back", "lighter"); OUT.back.length = 0;

    /* arms, from the shoulder down */
    const ARM = [-1, 1].map((q, i) => { const A = S.arms[i], dir = (j) => norm([A[j][0].x * q, A[j][1].x, A[j][2].x]), s = [q * 0.088 * K.slim, 0.77, 0.005], u = dir(0), f = dir(1), e = [s[0] + u[0] * UP, s[1] + u[1] * UP, s[2] + u[2] * UP], w = [e[0] + f[0] * FORE, e[1] + f[1] * FORE, e[2] + f[2] * FORE]; let n = dir(2); n = norm([n[0], n[1], n[2] + 0.08 * Math.sin(t * 0.8 + i * 2)]); return { s: world(...s, 0.03), e: world(...e, 0.12), w: world(...w, 0.2), n: (() => { const W = ago(S, 0.24, 2); return [n[0] * Math.cos(W) + n[2] * Math.sin(W), n[1]]; })(), on: !edge, q }; });
    /* the one that has hold of the edge. Her hand stays where it was put, and the elbow bends to let the rest of her move */
    /* The elbow is on the ring of places that both bones allow, always on the side that's away from her and behind. It used to change sides as her shoulder came past the edge, and the whole arm snapped (James, 1 January 2027, 12:04: "breaks when the arm and body comes up"). Don't choose its side by which is higher */
    if (edge) { const i = S.side > 0 ? 1 : 0, A = ARM[i], W = [S.hx / (1 + S.near.x), 0.012 - 0.1 * (1 - S.lift) + 0.004 * Math.sin(t * 1.1), 0.05], D = [A.s[0] - W[0], A.s[1] - W[1], 0] /* level, so that behind her is always a clear way for it to go */, d0 = Math.hypot(...D), d = clamp(d0, 0.06, UP + FORE - 0.003), U = D.map((v) => v / d0), k = (FORE * FORE - UP * UP + d * d) / (2 * d), r_ = Math.sqrt(Math.max(0, FORE * FORE - k * k)), P = [S.side * 0.1, 0.1, -1], f = P[0] * U[0] + P[1] * U[1] + P[2] * U[2], N = norm(P.map((v, j) => v - f * U[j]));
      A.w = W; A.e = W.map((v, j) => v + U[j] * k + N[j] * r_); A.s = W.map((v, j) => v + U[j] * d); A.grip = true; A.on = true; }
    const between = (P, Q, k) => [P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k], way = (P, Q) => Math.atan2(Q[1] - P[1], Q[0] - P[0]);

    for (let i = 0; i < S.M.L.length; i++) { const p = S.M.L[i], body = /cloth|sleeve|upper|fore/.test(p.p); if (few > 1 && body && !p.fold && i % few) continue;
      if (p.p === "cloth") { const w = girth(p.y, K), [X, Y, Z] = world(w * Math.sin(p.f), p.y, 0.72 * w * Math.cos(p.f)), [X2, Y2] = world(girth(p.y - 0.02, K) * Math.sin(p.f), p.y - 0.02, 0.72 * girth(p.y - 0.02, K) * Math.cos(p.f)), fr = smooth(0.5 + Z / (w + 0.01) * 0.9), low = smooth((p.y - K.hem + 0.02) / (kind === "print" ? 0.36 : 0.3)); lay("light", p.w > 0.8 ? PALE : CLOTH, p, X, Y, p.l, p.s, Math.atan2(Y2 - Y, X2 - X), p.a * K.cloth * (0.25 + 0.75 * fr) * low * (Math.abs(p.y - 0.57) < 0.018 ? 0.35 : 1)); }
      else if (p.p === "collar") { const w = girth(p.y, K), q = clamp(p.x / (w || 1), -0.95, 0.95), zz = 0.74 * w * Math.sqrt(1 - q * q) + 0.008, [X, Y, Z] = world(K.living ? -p.x : p.x, p.y, zz); const slope = (K.living ? -1 : 1) * (p.b === 1 ? -1.22 : -1.9) + (K.living ? Math.PI : 0); lay("light", PALE, p, X, Y, p.l, p.s, slope, p.a * K.cloth * 0.8 * smooth(Z * 24 + 0.3)); }
      else if (p.p === "hood" || p.p === "hollow") { const q = headAt(p.x, p.y, p.z), [X, Y, Z] = world(q[0], q[1], q[2], 0), c0 = world(...headAt(0, 0, 0), 0), fr = smooth((Z - c0[2]) * 22 + 0.55); if (p.p === "hollow") lay(K.empty ? "ink" : "front", DARK, p, X, Y, p.l, p.s, 0, p.a * smooth((Z - c0[2]) * 60 + 0.2)); else if (fr > 0.02) lay("top", PALE, p, X, Y, p.l * (p.rim ? 1 : 0.6 + 0.4 * fr), p.s, p.rim ? p.t + 1.57 : 0.5 * Math.cos(p.t), p.a * fr * (0.85 + 0.15 * Math.sin(t * 0.6 + p.u * 6))); }
      else if (p.p === "neck") { const [X, Y] = world(0, 0.805 + 0.055 * p.k, 0.018); lay("light", CLOTH, p, X, Y, p.l, p.s, 1.57, p.a * 0.8); }
      else if (p.p === "face" || p.p === "ink") { let yy = p.y, al = p.a; if (p.lid) yy += 0.0014 * S.lid.x; if (p.eye) al *= smooth(S.lid.x * 1.3 - 0.2); if (p.lip != null) { const sm = S.smile.x; yy += p.lip * p.lip * (0.0008 + 0.0042 * sm) + 0.0014 * sm * p.lip; } const q = headAt(p.lip != null ? p.x * (1 + 0.25 * S.smile.x) : p.x, yy, p.z), [X, Y, Z] = world(q[0], q[1], q[2], 0), mid = world(...headAt(0, 0, 0), 0), fr = smooth((Z - mid[2]) * 34 - 0.05); if (fr < 0.01) continue; if (p.p === "face") lay("light", PALE, p, X, Y, p.l * (0.35 + 0.65 * fr), p.s, p.nose ? 1.57 : 0, p.a * K.face * fr * (0.88 + 0.12 * Math.sin(t * 0.7 + p.u * 6))); else { const [, , g] = drift(p, X, Y); if (few === 1) lay("ink", INK, p, X, Y, p.l * (0.45 + 0.55 * fr), p.s, S.roll.x + (p.tilt || 0), al * fr * g * g); } }
      else { const A = ARM[p.q > 0 ? 1 : 0], ar = 1; if (!A.on && /palm|finger/.test(p.p)) continue; const sh = (P, Q, L) => 0.3 + 0.7 * Math.min(1, Math.hypot(Q[0] - P[0], Q[1] - P[1]) / L), dim = (A.on ? 1 : 0.6) * ar * (p.p === "upper" ? (A.grip ? sh(A.s, A.e, UP) : 1) : p.p === "sleeve" && A.grip ? 0.6 * (0.3 + 0.7 * sh(A.s, A.e, UP)) : p.p === "sleeve" ? 0.35 + 0.65 * sh(A.e, A.w, FORE) : sh(A.e, A.w, FORE));
        if (p.p === "upper") { const [X, Y] = between(A.s, A.e, p.k); lay("light", CLOTH, p, X, Y, p.l, p.s, way(A.s, A.e), p.a * K.cloth * dim); }
        else if (p.p === "fore") { const [X, Y] = between(A.e, A.w, p.k); if (A.grip) lay("top", p.k > 0.45 ? PALE : CLOTH, p, X, Y, p.l, p.s * 0.92, way(A.e, A.w), p.a * (p.k > 0.45 ? 0.85 : 0.6) * sh(A.e, A.w, FORE)); else lay("light", CLOTH, p, X, Y, p.l, p.s, way(A.e, A.w), p.a * 0.6 * K.cloth * dim); }
        else if (p.p === "sleeve") { const k = A.grip ? p.k * 0.5 : p.k, [X, Y] = k < 0 ? between(A.s, A.e, 1 + k * 2) : between(A.e, A.w, k), sw = p.d * (0.3 * Math.sin(t * 0.8 - p.d * 7 + p.q) * 0.35 - (S.x.v + 0.06 * S.yaw.v) * 1.4), yy = Y - p.d * (A.grip ? 0.6 : 1); lay("light", CLOTH, p, X + sw + p.o * (0.6 + 3 * p.d), yy, p.l, p.s, -1.57 + sw * 2, p.a * K.cloth * dim); }
        else { const open = A.grip ? 0.24 : 0.13; let n = A.grip ? [S.side * 0.1, -1] : A.n; const nl = Math.hypot(n[0], n[1]) || 1, L_ = A.grip ? 0.034 : 0.04 * mix(0.55, 1, Math.min(1, nl)), N = [n[0] / nl, n[1] / nl], C = [N[1], -N[0]];   /* N goes down the hand and C goes across it */
          const wob = (q) => 0.05 * Math.sin(t * 1.1 + q * 1.3); if (p.p === "palm") { const k = A.grip ? p.k * 1.25 - 0.3 : p.k * 1.05 - 0.1, o = p.o * (A.grip ? 1.25 : 0.85) * (0.75 + 0.35 * p.k), X = A.w[0] + N[0] * L_ * k + C[0] * o, Y = A.w[1] + N[1] * L_ * k + C[1] * o + (A.grip ? 0.008 : 0); lay("top", PALE, p, X, Y, p.l, p.s, Math.atan2(N[1], N[0]), p.a * ar, 0); }
          else { /* one curve from the knuckle to the tip, bending a little more as it goes. The thumb comes off the side of the palm */ const th = p.n === 4, f = th ? 2 * p.q : p.n - 1.5, long = (th ? 0.042 : [0.05, 0.057, 0.054, 0.045][p.n]) * (A.grip ? 1.05 : 1), root = th ? 0.3 : 0.8, gap = A.grip ? 0.0105 : 0.0082, tap = A.grip && S.ph === "feel" ? Math.max(0, Math.sin(t * 2.6 - p.n * 0.7)) * smooth(S.pt - 1) * smooth(3.4 - S.pt) : 0, curl = -f * open * 0.9 + (A.grip ? 0 : 0.42 * (N[0] >= 0 ? -1 : 1)) + 0.1 * Math.sin(t * 0.8 + p.n); let an = Math.atan2(N[1], N[0]) + f * open * (th ? 0.75 : 1) + wob(p.n) + tap * 0.14 * S.side, X = A.w[0] + N[0] * L_ * root - C[0] * f * gap, Y = A.w[1] + N[1] * L_ * root - C[1] * f * gap; const st = long / 7;
            for (let j = 0; j <= p.j; j++) { const q = j === p.j ? 0.5 : 1; X += Math.cos(an) * st * q; Y += Math.sin(an) * st * q * (1 - 0.35 * tap) + tap * 0.0012 * q; an += curl / 7; } lay("top", PALE, p, X, Y, st * 1.75, p.s, an, p.a * ar, 0); } } } }

    /* hair. It's darkness, with a wet light on some of it. Each lock follows the head, later and later on the way down */
    const mid = world(...headAt(0, 0, 0), 0), wetLook = K.drips; for (let i = 0; i < S.M.H.length; i++) { if (few > 1 && i % few) continue; const s = S.M.H[i]; let A = null; for (let j = 0; j <= s.n; j++) { const k = j / s.n; let P;
        if (k < 0.22) { const q = k / 0.22, e = q * 1.5; P = headAt(Math.sin(s.f) * 0.052 * Math.sin(e) + s.part, 0.078 * Math.cos(e) + 0.004, 0.06 * Math.cos(s.f) * Math.sin(e) + 0.008 * (1 - q)); P = world(P[0], P[1], P[2], 0); }
        else { const d = (k - 0.22) / 0.78 * s.long, yy = HEAD + 0.004 - d, lag = 0.1 + d * 1.25, hd = 1 - smooth(d / 0.3), R = Math.max(0.052, girth(yy, K) * 0.9 + 0.012) * (1 - (wetLook ? 0.18 : 0.06) * smooth((d - 0.15) / 0.5)), w = ago(S, Math.min(1.6, lag), 3) * hd, f = s.f + w, x0 = R * Math.sin(f) + s.amp * Math.sin(d * 17 + s.wave + t * 0.35) * smooth(d * 5), z0 = Math.max(0.05, R * 0.86) * Math.cos(f) + 0.07 * S.nod.x * hd, yn = yy - 0.03 * S.nod.x * hd * Math.cos(f); P = world(x0, yn, z0, Math.min(1.6, lag * 0.8)); P[0] -= (S.x.v * 0.35 + S.roll.x * 0.16 * hd) * smooth(d * 3); }
        if (A) { const p = s.P[j - 1], X = (A[0] + P[0]) / 2, Y = (A[1] + P[1]) / 2, Z = (A[2] + P[2]) / 2 - mid[2] * 0, l = Math.hypot(P[0] - A[0], P[1] - A[1]) * 0.5 * 1.75 + 0.004, n = Math.atan2(P[1] - A[1], P[0] - A[0]), fr = Z > -0.005, e = 1 - smooth((k - 0.62) / 0.4) * 0.75, wd = s.w * (1 - 0.5 * k), bin = fr ? "front" : "back"; lay(bin, DARK, p, X, Y, l, wd, n, (fr ? 0.62 : 0.5) * K.hair * e * (0.15 + 0.85 * p.g));
          if (s.lit) { const sh = Math.pow(0.5 + 0.5 * Math.sin(k * 7 + s.wave - t * 0.25), 2) * smooth((k - 0.16) / 0.2); lay(fr ? "top" : "light", SHEEN, p, X + 0.002, Y, l, wd * 0.26, n, s.lit * (wetLook ? 0.3 : 0.17) * (0.25 + 0.75 * sh) * smooth((k - 0.2) / 0.2) * e * (fr ? 1 : 0.22)); } }
        A = P; } }
    /* water off her: drops from the ends of her hair and from the hand */
    if (K.drips && !o.fixed) { const on = S.M.L[3].g * most, hand = edge ? S.handMode * S.lift * most : 0; if (few === 1 && Math.random() < 0.1 * (on + hand)) { const H_ = edge && (Math.random() < 0.45 || on < 0.4); S.drip.push({ x: H_ ? S.hx + rnd(-0.03, 0.03) : S.x.x + rnd(-0.11, 0.11), y: H_ ? -0.07 : edge ? rnd(0.1, 0.25) : rnd(0.1, 0.5), v: 0, h: H_ }); }
      for (const d of S.drip) { d.v += 0.018; d.y -= d.v * 0.3; const low = d.h ? -0.25 : 0; put("top", WET, d.x, d.y, 0.006 + d.v * 0.12, 0.0024, 1.57, 0.5); if (d.y < low) { d.dead = true; } } S.drip = S.drip.filter((d) => !d.dead); }
    paint("back", "source-over"); paint("light", "screen"); paint("ink", "source-over"); paint("front", "source-over"); paint("top", "screen");
    c.globalAlpha = 1; c.globalCompositeOperation = was; return S;
  }
  /* somebody has tapped her, or scanned her. She comes from wherever she'd got to, and quicker */
  const call = (key) => { const S = who[key]; if (!S) return; if (S.ph === "gone") S.len = 0; if (S.ph === "leave") { S.called = S.t; phase(S, "come"); shape(S, 1, 2.6, 1.5); return; } if (S.ph === "gone" || S.ph === "come" || S.ph === "feel") S.called = S.t; };
  return { draw, call, state: (key) => who[key], kinds: Object.keys(KIND) };
})();
