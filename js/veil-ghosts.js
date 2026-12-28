/* The Haunted Isles: what the ghosts of the camera test look like (veil.html).
   James, 28 December 2026, on the first one: "a little bit too solid and not amorphous enough, or hazing in and out, and I think we should have varied different types of ghosts", and "maybe they change based on the type of ghost that's been reported".
   So nobody here is a picture. Each is a crowd of soft lights that keeps forgetting what shape it was: it's mist, then it's nearly somebody, and then it's mist again. Touch it and it pulls itself together for a moment.
   Which place has which is in content/ghosts.json, and goes by what people there have said they saw. Everything is measured in the height of a grown person: x from the middle, y up from the ground. */
window.Ghosts = (function () {
  "use strict";
  const TAU = Math.PI * 2, HAZE = {}, SETS = {};
  const NAMES = { lady: "A woman", man: "A man", clown: "A clown", monk: "A monk", child: "A child", soldier: "A soldier", airman: "An airman", operator: "A wartime radio", headless: "No head", drummer: "The drummer boy", half: "Only half of somebody", legs: "Only the legs", rider: "A rider", coach: "The death coach", army: "An army", hound: "The black dog", hare: "The white hare", thing: "Something else", light: "A light", unseen: "Nobody there" };
  const TINT = { white: "226,236,244", grey: "176,190,204", green: "140,214,164", blue: "128,176,246", brown: "214,178,136", red: "240,150,132", pink: "244,178,196", black: "" };
  const TALL = { clown: 1.04, rider: 1.36, coach: 1.36, hound: 0.84, hare: 0.34, thing: 1.12, child: 0.68, drummer: 0.86, army: 1, light: 1 };
  const dab = (rgb) => HAZE[rgb] || (HAZE[rgb] = (() => { const v = document.createElement("canvas"); v.width = v.height = 96; const g = v.getContext("2d"), q = g.createRadialGradient(48, 48, 0, 48, 48, 48); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, "rgba(" + rgb + "," + Math.pow(1 - i / 8, 1.9).toFixed(3) + ")"); g.fillStyle = q; g.fillRect(0, 0, 96, 96); return v; })());

  /* the clown's face. It's a patch of mist, and his eyes and his mouth are where it has worn thin, with soft edges, so you see through them (James, 28 December, 22:54: "the eyes and mouth look drawn on and should be integrated as part of it"). 256 across is 0.3 of his height, and 256 down is 0.34 */
  let face_ = null; const FACE = () => face_ || (face_ = (() => { const v = document.createElement("canvas"); v.width = v.height = 256; const g = v.getContext("2d"), at = (x, y) => [128 + x / 0.3 * 256, 128 - (y - 0.95) / 0.34 * 256];
    const dot = (x, y, r, a, q = 1) => { const [X, Y] = at(x, y), w = r / 0.3 * 256; g.save(); g.translate(X, Y); g.scale(1, q); const e = g.createRadialGradient(0, 0, 0, 0, 0, w); e.addColorStop(0, "rgba(200,228,238," + a + ")"); e.addColorStop(0.45, "rgba(200,228,238," + a * 0.62 + ")"); e.addColorStop(1, "rgba(200,228,238,0)"); g.fillStyle = e; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); };
    for (let i = 0; i < 90; i++) { const k = i * 2.39996, r = Math.sqrt((i + 0.5) / 90); dot(0.074 * r * Math.cos(k), 0.95 + 0.096 * r * Math.sin(k), 0.034 + 0.012 * ((i * 0.618) % 1), 0.1 + 0.07 * ((i * 0.377) % 1)); }
    /* thicker on his cheeks, his brow and his chin, and round his mouth */
    for (const s of [-1, 1]) { dot(s * 0.062, 0.93, 0.034, 0.34); dot(s * 0.04, 1.022, 0.034, 0.24, 0.5); } dot(0, 0.85, 0.042, 0.3, 0.6); dot(0, 0.94, 0.02, 0.55);
    g.globalCompositeOperation = "destination-out";
    /* his eyes are hollows, wider at the top, that run down a little at the bottom. No two edges are the same */
    for (const s of [-1, 1]) { for (const [a, b, r, k] of [[0, 0.99, 0.024, 0.62], [0.006, 0.985, 0.022, 0.55], [-0.007, 0.982, 0.02, 0.5], [0, 0.972, 0.018, 0.5], [0.002, 0.96, 0.013, 0.4], [0.001, 0.948, 0.009, 0.3], [0, 1.004, 0.013, 0.35]]) dot(s * (0.038 + a), b + (s > 0 ? 0.002 : 0), r, k); }
    /* and his mouth is a wide grin, open in the middle and torn at the corners */
    for (let i = 0; i < 23; i++) { const k = i / 11 - 1, w = 0.024 - 0.011 * Math.abs(k) + 0.003 * Math.sin(i * 2.1); dot(k * 0.064, 0.882 + 0.036 * k * k + 0.002 * Math.sin(i * 1.7), w, 0.48, 0.95); } for (const s of [-1, 1]) dot(s * 0.071, 0.926, 0.01, 0.3, 1.4); return v; })());

  /* ---------- the shapes ---------- each is a list of soft spots: where, how big, how bright */
  function make(kind) {
    let r = 7 + kind.length * 991; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, P = [], put = (x, y, s, a) => P.push({ x, y, s, a, u: R(), v: R(), w: R() });
    /* a limb, or anything long: spots strung from one end to the other, spread about it */
    const limb = (x0, y0, x1, y1, w0, w1, n, a) => { for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, w = w0 + (w1 - w0) * k; put(x0 + (x1 - x0) * k + (R() - 0.5) * w * 0.9, y0 + (y1 - y0) * k, Math.max(0.036, w * (0.95 + 0.45 * R())), a * (0.75 + 0.4 * R())); } };
    /* a body: how wide it is at each height, fading away towards the ground */
    const body = (W, n, a, foot, ox = 0, oy = 0, k = 1) => { for (let i = 0; i < n; i++) { const u = (i + R()) / n, y = W[0][0] + (W[W.length - 1][0] - W[0][0]) * u; let j = 1; while (j < W.length - 1 && W[j][0] > y) j++; const A = W[j - 1], B = W[j], f = (y - A[0]) / (B[0] - A[0] || 1), w = A[1] + (B[1] - A[1]) * f, x = (i % 3 === 0 ? 0.3 * (R() - 0.5) : (i % 2 ? 1 : -1) * (0.45 + 0.4 * R())) * w; put(ox + x * k, oy + y * k, Math.max(0.058, (0.045 + 0.34 * w) * k), a * Math.min(1, Math.max(0, (y - foot) / 0.42 + 0.08))); } };
    const head = (x, y, k, a) => { put(x, y, 0.082 * k, a * 1.5); put(x, y + 0.02 * k, 0.062 * k, a * 1.5); put(x, y - 0.035 * k, 0.05 * k, a * 1.1); };
    const GOWN = [[0.84, 0.03], [0.8, 0.1], [0.72, 0.125], [0.58, 0.085], [0.45, 0.12], [0.2, 0.18], [0, 0.23]], COAT = [[0.85, 0.04], [0.81, 0.13], [0.7, 0.145], [0.52, 0.115], [0.36, 0.13]], ROBE = [[0.88, 0.05], [0.8, 0.13], [0.6, 0.17], [0.3, 0.2], [0, 0.23]];
    const man = (o, k, hd, oy = 0) => { if (hd) head(o, oy + 0.93 * k, k, 0.34); body(COAT, Math.round(34 * Math.max(0.5, k)), 0.2, -0.4, o, oy, k); limb(o - 0.135 * k, oy + 0.78 * k, o - 0.16 * k, oy + 0.42 * k, 0.05 * k, 0.04 * k, 6, 0.16); limb(o + 0.135 * k, oy + 0.78 * k, o + 0.16 * k, oy + 0.42 * k, 0.05 * k, 0.04 * k, 6, 0.16); };
    const legs = (o, k, a) => { limb(o - 0.06 * k, 0.42 * k, o - 0.075 * k, 0.02, 0.07 * k, 0.05 * k, 10, a); limb(o + 0.06 * k, 0.42 * k, o + 0.075 * k, 0.02, 0.07 * k, 0.05 * k, 10, a); };
    if (kind === "lady") { head(0, 0.92, 1, 0.34); limb(-0.055, 0.93, -0.085, 0.7, 0.05, 0.06, 7, 0.14); limb(0.055, 0.93, 0.085, 0.7, 0.05, 0.06, 7, 0.14); body(GOWN, 62, 0.19, -0.02); limb(-0.12, 0.76, -0.05, 0.52, 0.045, 0.035, 6, 0.15); limb(0.12, 0.76, 0.05, 0.52, 0.045, 0.035, 6, 0.15); }
    else if (kind === "man") { man(0, 1, true); legs(0, 1, 0.09); }
    else if (kind === "soldier") { man(0, 1, true); legs(0, 1, 0.14); limb(0.17, 0.7, 0.2, 1.22, 0.03, 0.02, 16, 0.12); }
    /* James, 28 December, 21:23: the wartime radio should have somebody at it, and the airfields' ghosts had a musket. An airman: his helmet, the thick collar of his flying jacket, his gloves and his boots */
    else if (kind === "airman") { man(0, 1, true); legs(0, 1, 0.17); for (let i = 0; i < 16; i++) { const g = Math.PI * i / 15; put(0.066 * Math.cos(g), 0.93 + 0.062 * Math.sin(g), 0.044, 0.1); } put(-0.024, 0.985, 0.026, 0.26); put(0.024, 0.985, 0.026, 0.26); for (let i = 0; i < 16; i++) { const k = (i - 7.5) / 7.5; put(0.115 * k, 0.825 + 0.025 * Math.abs(k), 0.055, 0.11); } limb(-0.12, 0.38, 0.12, 0.38, 0.05, 0.05, 7, 0.2); put(-0.165, 0.4, 0.045, 0.3); put(0.165, 0.4, 0.045, 0.3); limb(-0.075, 0.2, -0.08, 0.02, 0.09, 0.09, 7, 0.2); limb(0.075, 0.2, 0.08, 0.02, 0.09, 0.09, 7, 0.2); }
    /* and somebody sitting at a radio, bent over it, with headphones on and one hand on the dial. The only thing in colour is its little lamp */
    else if (kind === "operator") { head(0.05, 0.735, 0.95, 0.34); for (let i = 0; i < 20; i++) { const g = Math.PI * (0.04 + 0.92 * i / 19); put(0.05 + 0.07 * Math.cos(g), 0.745 + 0.072 * Math.sin(g), 0.027, 0.13); } put(0.035, 0.735, 0.046, 0.42); limb(0.02, 0.65, -0.12, 0.36, 0.13, 0.16, 26, 0.075); limb(-0.13, 0.33, 0.16, 0.335, 0.1, 0.085, 14, 0.1); limb(0.16, 0.33, 0.15, 0.03, 0.075, 0.055, 11, 0.15); limb(0.15, 0.03, 0.22, 0.02, 0.05, 0.04, 4, 0.18);
      limb(0, 0.6, 0.14, 0.45, 0.06, 0.05, 7, 0.2); limb(0.14, 0.45, 0.33, 0.52, 0.045, 0.035, 8, 0.24); limb(-0.24, 0.29, -0.06, 0.29, 0.03, 0.03, 7, 0.14); limb(-0.22, 0.28, -0.22, 0.02, 0.022, 0.022, 7, 0.1); limb(0.27, 0.4, 0.66, 0.4, 0.024, 0.024, 14, 0.18); limb(0.63, 0.39, 0.63, 0.02, 0.022, 0.022, 9, 0.1);
      for (const [a, b, c, d] of [[0.36, 0.43, 0.6, 0.43], [0.36, 0.64, 0.6, 0.64], [0.36, 0.43, 0.36, 0.64], [0.6, 0.43, 0.6, 0.64]]) limb(a, b, c, d, 0.022, 0.022, 9, 0.22); P.lamps = [[0.42, 0.57]]; }
    /* the dead clown of Bearsted Green. James, 28 December, 22:12: "You can't really tell it's a clown it need a bit more definition". So everything that says clown is drawn bigger than life and in finer spots than the others: a white face with a painted grin, hair sticking out at the sides, a pointed hat with a bobble, a great ruff, pompoms, baggy legs and long shoes. Still mist, and still no colours */
    else if (kind === "clown") {
      const ring = (x, y, a, b, n, s, v, g0 = 0, g1 = TAU) => { for (let i = 0; i < n; i++) { const g = g0 + (g1 - g0) * i / (g1 - g0 === TAU ? n : n - 1); put(x + a * Math.cos(g), y + b * Math.sin(g), s, v); } };
      body([[0.8, 0.13], [0.7, 0.17], [0.52, 0.2], [0.4, 0.21], [0.33, 0.19]], 60, 0.11, -0.1);
      for (const q of [-1, 1]) { limb(q * 0.085, 0.36, q * 0.15, 0.1, 0.1, 0.125, 26, 0.06); ring(q * 0.155, 0.085, 0.08, 0.018, 11, 0.026, 0.26); limb(q * 0.13, 0.03, q * 0.33, 0.022, 0.045, 0.06, 16, 0.15); put(q * 0.345, 0.04, 0.05, 0.35); }
      limb(-0.17, 0.74, -0.3, 0.56, 0.1, 0.1, 12, 0.16); limb(-0.3, 0.56, -0.24, 0.42, 0.09, 0.07, 9, 0.16); put(-0.23, 0.4, 0.045, 0.42); limb(0.17, 0.74, 0.33, 0.86, 0.1, 0.1, 12, 0.16); limb(0.33, 0.86, 0.36, 1.04, 0.09, 0.07, 10, 0.17); put(0.365, 1.075, 0.048, 0.45); for (const g of [-0.5, 0, 0.5]) limb(0.365, 1.09, 0.365 + 0.06 * Math.sin(g), 1.09 + 0.06 * Math.cos(g), 0.02, 0.016, 4, 0.3);
      ring(0, 0.79, 0.185, 0.042, 26, 0.042, 0.27); ring(0, 0.8, 0.12, 0.026, 16, 0.036, 0.2);
      for (const q of [-1, 1]) for (let i = 0; i < 15; i++) { const g = i * 2.4, r = Math.sqrt((i + 0.5) / 15); put(q * 0.143 + 0.052 * r * Math.cos(g), 0.985 + 0.062 * r * Math.sin(g), 0.036, 0.25); }
      for (let i = 0; i < 46; i++) { const k = i / 45, w = 0.072 * (1 - k) + 0.006; put(((i * 0.618) % 1 * 2 - 1) * w + 0.03 * k, 1.055 + 0.235 * k, 0.046 - 0.016 * k, 0.2); } limb(-0.075, 1.055, 0.028, 1.29, 0.012, 0.01, 16, 0.24); limb(0.075, 1.055, 0.032, 1.29, 0.012, 0.01, 16, 0.24); put(0.032, 1.315, 0.05, 0.6); put(0.032, 1.315, 0.028, 0.6);
      for (const y of [0.68, 0.55, 0.42]) { put(0, y, 0.05, 0.62); put(0, y, 0.026, 0.62); }
      P.keep = 0.9;
      /* his face is one soft patch of mist (FACE, below) */
      P.face = true;
    }
    /* the drummer boy of Dover. James, 28 December, 22:26: "I'm not sure how successful the drummer boy is". He'd been a man holding his own head, and nobody says that he carries it. So: a boy in a soldier's coat, nothing at all above the collar, a big drum on his hip, and both sticks going */
    else if (kind === "drummer") { body([[0.8, 0.05], [0.77, 0.12], [0.68, 0.115], [0.56, 0.075], [0.48, 0.09], [0.4, 0.115]], 44, 0.2, -0.6); limb(-0.055, 0.42, -0.085, 0.03, 0.055, 0.04, 14, 0.26); limb(0.055, 0.42, 0.075, 0.03, 0.055, 0.04, 14, 0.26); limb(-0.085, 0.03, -0.03, 0.02, 0.04, 0.03, 4, 0.26); limb(0.075, 0.03, 0.13, 0.02, 0.04, 0.03, 4, 0.26);
      limb(-0.05, 0.835, 0.05, 0.835, 0.03, 0.03, 8, 0.34); limb(-0.11, 0.78, 0.1, 0.47, 0.024, 0.024, 16, 0.2);
      const X = 0.16, Y = 0.385, r = 0.145, d = 0.19; for (const [k, a] of [[0.5, 0.24], [-0.5, 0.17]]) for (let i = 0; i < 48; i++) { const g = TAU * i / 48; put(X + r * Math.cos(g) + k * 0.05, Y + k * d + r * 0.26 * Math.sin(g), 0.021, a); } for (let i = 0; i < 34; i++) put(X + r * 1.8 * (R() - 0.5), Y + d * 0.8 * (R() - 0.5), 0.045, 0.085);
      limb(-0.115, 0.74, -0.16, 0.6, 0.045, 0.036, 8, 0.2); limb(-0.16, 0.6, -0.01, 0.6, 0.036, 0.03, 8, 0.24); limb(0.115, 0.74, 0.21, 0.63, 0.045, 0.036, 8, 0.2); limb(0.21, 0.63, 0.29, 0.66, 0.034, 0.03, 5, 0.24);
      const n1 = P.length; limb(-0.01, 0.61, 0.15, 0.53, 0.014, 0.011, 22, 0.34); const n2 = P.length; limb(0.3, 0.66, 0.2, 0.53, 0.014, 0.011, 20, 0.34); P.forEach((p, i) => { if (i >= n1) p.tap = i < n2 ? 1 : 2; }); for (let i = n1; i < P.length; i++) P[i].s = 0.017; for (let i = n1; i < P.length; i++) P[i].far = i < n2 ? (i - n1) / (n2 - n1) : (i - n2) / (P.length - n2); }
    else if (kind === "headless") { man(0, 1, false); legs(0, 1, 0.1); head(0.2, 0.56, 0.95, 0.36); }
    else if (kind === "monk") { [[-0.07, 0.9], [0.07, 0.9], [-0.05, 0.98], [0.05, 0.98], [0, 1.02], [-0.08, 0.84], [0.08, 0.84]].forEach(([x, y]) => put(x, y, 0.066, 0.3)); body(ROBE, 66, 0.2, -0.05); limb(-0.15, 0.72, -0.01, 0.6, 0.06, 0.06, 7, 0.15); limb(0.15, 0.72, 0.01, 0.6, 0.06, 0.06, 7, 0.15); }
    else if (kind === "child") { head(0, 0.86, 1.65, 0.3); body([[0.72, 0.07], [0.66, 0.15], [0.5, 0.15], [0.3, 0.21], [0.16, 0.23]], 44, 0.2, -0.1); limb(-0.07, 0.18, -0.08, 0.02, 0.05, 0.04, 5, 0.12); limb(0.07, 0.18, 0.08, 0.02, 0.05, 0.04, 5, 0.12); }
    else if (kind === "half") { head(0, 0.92, 1, 0.36); body([[0.84, 0.03], [0.8, 0.12], [0.7, 0.135], [0.52, 0.1], [0.36, 0.13]], 52, 0.22, 0.34); limb(-0.13, 0.77, -0.15, 0.45, 0.045, 0.035, 7, 0.16); limb(0.13, 0.77, 0.15, 0.45, 0.045, 0.035, 7, 0.16); }
    else if (kind === "legs") { limb(-0.07, 0.48, -0.09, 0.03, 0.09, 0.055, 17, 0.26); limb(0.07, 0.48, 0.09, 0.03, 0.09, 0.055, 17, 0.26); limb(-0.09, 0.03, -0.03, 0.02, 0.05, 0.04, 4, 0.26); limb(0.09, 0.03, 0.15, 0.02, 0.05, 0.04, 4, 0.26); }
    else if (kind === "hare") { limb(-0.4, 0.34, 0.2, 0.42, 0.24, 0.17, 20, 0.075); put(-0.34, 0.28, 0.25, 0.2); limb(0.24, 0.52, 0.42, 0.6, 0.14, 0.11, 8, 0.14); limb(0.3, 0.68, 0.16, 1.02, 0.075, 0.055, 9, 0.15); limb(0.38, 0.68, 0.33, 1.05, 0.075, 0.055, 9, 0.15); limb(0.16, 0.3, 0.2, 0.04, 0.07, 0.05, 6, 0.2); limb(-0.3, 0.14, -0.1, 0.05, 0.09, 0.06, 6, 0.22); }
    else if (kind === "thing") { body([[1, 0.1], [0.86, 0.2], [0.6, 0.3], [0.3, 0.34], [0, 0.42]], 78, 0.36, -0.6); P.dark = true; P.eyes = [[-0.055, 0.82], [0.065, 0.835]]; P.eye = "206,226,190"; P.loose = 0.55; }
    return P;
  }
  /* James, 28 December, 12:49, on the first horse, coach and dog: "they're not the right shapes, and they look again too much like animated sticks". So these come from life. The horse and its rider are Eadweard Muybridge's galloping mare, fifteen photographs of one stride,
     and the dog is his mastiff running, both from Animal Locomotion, 1887 (Wellcome Collection, out of copyright). tools/ghosts/ cut out each outline and filled it with spots, so that every spot knows where to be at each moment of the stride */
  let LIFE = null; fetch("data/ghostshapes.json").then((r) => r.json()).then((j) => (LIFE = j)).catch(() => {});
  const ORDER = {};
  /* where the spots of one of them are at a moment: u counts strides */
  function life(k, u, out) {
    const L = LIFE && LIFE[k]; if (!L) return 0; const F = L.f, m = F.length, c_ = Math.floor(u), f = (u - c_) * m, a = Math.floor(f), w = f - a, O = ORDER[k] || (ORDER[k] = [Array.from({ length: L.n }, (_, i) => i)]);
    if (L.turn) while (O.length < 9) O.push(O[O.length - 1].map((i) => L.turn[i])); const I = O[((c_ % 8) + 8) % 8], J = a + 1 < m ? I : L.turn ? I.map((i) => L.turn[i]) : I, A = F[a], B = F[(a + 1) % m];
    for (let i = 0; i < L.n; i++) { const p = I[i] * 3, q = J[i] * 3; out(i, (A[p] + (B[q] - A[p]) * w) / 1000, (A[p + 1] + (B[q + 1] - A[p + 1]) * w) / 1000, (A[p + 2] + (B[q + 2] - A[p + 2]) * w) / 1000); } return L.n;
  }
  /* a bare foot, seen from above, toes at the bottom because it's coming this way. Not a clean print: it's patchy, like breath on a cold floor */
  const FOOT = (() => { const v = document.createElement("canvas"); v.width = 120; v.height = 260; const g = v.getContext("2d"), b = document.createElement("canvas"); b.width = 120; b.height = 260; const q = b.getContext("2d"); q.fillStyle = "#fff"; q.beginPath(); q.ellipse(62, 44, 25, 32, 0, 0, TAU); q.fill();
    q.beginPath(); q.moveTo(42, 56); q.bezierCurveTo(48, 104, 28, 132, 24, 170); q.bezierCurveTo(22, 202, 50, 206, 66, 202); q.bezierCurveTo(96, 198, 100, 164, 94, 134); q.bezierCurveTo(90, 100, 88, 76, 84, 54); q.closePath(); q.fill();
    for (const [x, y, r, k] of [[32, 226, 13, 1.25], [53, 228, 8.5, 1.25], [69, 222, 7.5, 1.25], [83, 213, 6.8, 1.2], [94, 200, 6, 1.15]]) { q.beginPath(); q.ellipse(x, y, r, r * k, 0, 0, TAU); q.fill(); }
    q.globalCompositeOperation = "destination-out"; let r = 77; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { q.globalAlpha = 0.05 + 0.16 * R(); q.beginPath(); q.arc(120 * R(), 250 * R(), 3 + 11 * R(), 0, TAU); q.fill(); } q.globalAlpha = 1;
    g.shadowColor = "rgb(202,232,238)"; g.shadowOffsetX = 1000; for (const [z, a] of [[14, 0.5], [5, 0.8]]) { g.shadowBlur = z; g.globalAlpha = a; g.drawImage(b, -1000, 0); } return v; })();
  const set = (k) => SETS[k] || (SETS[k] = make(k));

  let called = -99; const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  /* how much of itself it has remembered, 0 mist to 1 somebody. Two slow swells that never line up, so there's no telling when */
  let low = 0.06; const sure = (t, s) => Math.max(low + (1 - low) * smooth(0.5 + 0.42 * Math.sin(t * 0.37 + s) + 0.3 * Math.sin(t * 0.171 + s * 2.3)), 1 - smooth((t - called - 2.6) / 2.6));

  function draw(c, kind, x, y, h, t, a, o = {}) {
    low = o.base || 0.06; if (a <= 0.01) return; const s = o.seed || 0, calm = !!o.calm, rgb = TINT[o.tint] || "188,224,236", was = c.globalCompositeOperation;
    const spot = (col, X, Y, w, v, k = 1) => { if (v > 0.003) { c.globalAlpha = Math.min(1, v); c.drawImage(dab(col), X - w, Y - w * k, w * 2, w * 2 * k); } };
    h *= TALL[kind] || 1;
    if (kind === "light") {   /* a will-o'-the-wisp: a cold little flame that hasn't got anything under it. It hangs, leans, goes on a bit as if it wanted to be followed, and there are one or two more behind it */
      const N = (i) => Math.sin(i * 12.9898 + s * 3), at = (T) => { const q = T * 0.2 + s, k = Math.floor(q), f = smooth((q - k) * 1.8); return [(N(k) + (N(k + 1) - N(k)) * f) * h * 0.42 + Math.sin(T * 0.9) * h * 0.03, h * (0.52 + 0.2 * (N(k + 40) + (N(k + 41) - N(k + 40)) * f)) + Math.sin(T * 1.3) * h * 0.035 + Math.sin(f * Math.PI) * h * 0.12]; };
      const flame = (T, z, v) => { const [X, Y] = at(T), x0 = x + X, y0 = y - Y, f = 0.78 + 0.13 * Math.sin(t * 3.1 + T) + 0.09 * Math.sin(t * 8.3 + T * 2), g = h * 0.17 * z; spot("70,120,255", x0, y0, g * 5.2 * f, 0.24 * v * a); spot("96,170,255", x0, y0, g * 2.4 * f, 0.26 * v * a);
        for (let i = 0; i < 13; i++) { const u = ((t * 0.75 + i / 13 + z) % 1), w = Math.sin(t * 4.2 + i * 1.9 + u * 5) * u, b = 1 - u; spot(u < 0.3 ? "214,240,255" : u < 0.62 ? "120,196,255" : "92,120,255", x0 + w * g * 0.62 + (at(T - u * 0.5)[0] - X) * u, y0 - u * g * 2.7 * f + g * 0.35, g * (0.72 * b + 0.16), (0.3 * b + 0.03) * v * a, 1.3); }
        spot("255,226,160", x0, y0 + g * 0.24, g * 0.42 * f, 0.7 * v * a, 1.3); spot("255,250,232", x0, y0 + g * 0.3, g * 0.17, 0.9 * v * a, 1.4); spot("84,140,255", x0, y, g * 4.4, 0.3 * v * f * a, 0.2); };
      for (let i = 0; i < 16; i++) { const [X, Y] = at(t - 0.12 * i); spot("104,160,255", x + X + Math.sin(i * 2.2 + t) * i * h * 0.004, y - Y + i * h * 0.004, h * 0.05 * (1 - i / 18), 0.26 * a * (1 - i / 16)); }
      flame(t - 2.3, 0.55, 0.5 + 0.4 * Math.sin(t * 0.7)); flame(t - 4.4, 0.4, 0.4 + 0.4 * Math.sin(t * 0.53 + 2)); flame(t, 1, 1); c.globalAlpha = 1; return 1;
    }
    if (kind === "unseen") {   /* bare feet coming towards you, one and then the other, big toes to the middle and the feet turned out a little, and nobody in them. Then somebody breathes out */
      const q = (t + s * 3) % 16, n = 9, F = o.floor; for (let i = 0; i < n; i++) { const g = q - i * 0.95; if (g < 0) continue; const side = i % 2 ? 1 : -1, v = a * Math.min(1, g * 5) * (1 - smooth((q - 11) / 3.5)) * (0.27 + 0.2 * Math.exp(-g * 1.4)); let X, Y, U, V;
        if (F) { const e = side * 0.17 + 0.07 * Math.sin(i * 1.7), d = 3.2 - i * 0.7, p = F(e, d), r = F(e + 0.17, d), f = F(e, d - 0.52); if (!p || !r || !f) continue; X = p[0]; Y = p[1]; U = [r[0] - p[0], r[1] - p[1]]; V = [f[0] - p[0], f[1] - p[1]]; }
        else { const k = (i + 1) / n, w = h * (0.03 + 0.05 * k); X = x + side * w * 1.3; Y = y - h * 0.3 + h * 0.42 * k * k; U = [w, 0]; V = [0, w * 1.2]; }
        c.save(); c.globalAlpha = Math.min(1, v); c.transform(U[0] * (side < 0 ? -1 : 1) / 100, U[1] * (side < 0 ? -1 : 1) / 100, V[0] / 250, V[1] / 250, X, Y); c.rotate(-0.06); c.drawImage(FOOT, -60, 0); c.restore(); spot("190,226,236", X + V[0] / 2, Y + V[1] / 2, Math.hypot(...U) * 2.2, 0.16 * v * Math.exp(-g * 0.7) + 0.05 * v, 0.5); }
      const e = q - n * 0.95; if (e > 0 && e < 5) for (let i = 0; i < 12; i++) { const g = e - 0.3 - i * 0.12; if (g < 0) continue; const k = g / 3.8; spot("206,230,238", x + h * 0.05 * Math.sin(i * 2 + t * 0.5) + h * (i % 3 - 1) * 0.13 * k, y - h * (0.86 - 0.05 * k + 0.02 * (i % 4)), h * (0.05 + 0.24 * k), 0.26 * a * Math.max(0, Math.sin(Math.min(1, k) * Math.PI)), 0.8); }
      c.globalAlpha = 1; return q < n * 0.95 ? Math.floor(q / 0.95) + 1 : 0;
    }
    if (kind === "army") {   /* three ranks of them, coming on. The nearest are nearly solid, and the ones at the back are hardly there */
      const S_ = set("soldier"), R = [[7, 0.54, 0.2, 3, 0.16, 0.42], [4, 0.76, 0.42, 2, 0.06, 0.62], [3, 1.12, 0.95, 1, -0.07, 0.84]]; let G = 0;
      R.forEach(([n, z, v, few, up, gap], r) => { for (let i = 0; i < n; i++) { const q = i + r * 7, g_ = calm ? 1 : sure(t * 0.8, s + q * 2.1), X = x + ((i - (n - 1) / 2) * gap + 0.07 * Math.sin(q * 3.7)) * h * z + Math.sin(t * 0.2 + q) * h * 0.012, st = Math.sin(t * 2.5 + (i % 2) * 0.3 + r), Y = y - up * h - Math.abs(st) * 0.014 * h * z, H_ = h * z * (0.97 + 0.06 * Math.sin(q * 5.1)); if (r === 2) G = Math.max(G, g_);
        for (let j = i % few; j < S_.length; j += few) { const p = S_[j], g = smooth(g_ * 1.7 - 0.7 * (0.65 * p.u + 0.35 * (1 - p.y))), m = 1 - g, F = p.v * TAU, leg = p.y < 0.42 ? (p.x < 0 ? st : -st) * 0.05 * (0.42 - p.y) / 0.42 : 0; spot(p.w > 0.8 ? "236,246,250" : rgb, X + (p.x + m * 0.26 * Math.sin(t * 0.21 + F)) * H_, Y - (p.y + Math.max(0, leg) + m * 0.16 * Math.sin(t * 0.17 + p.u * 9)) * H_, p.s * H_ * (1.15 + 1.3 * m) * (few === 1 ? 1 : few === 2 ? 1.25 : 1.6), p.a * (0.3 + 0.7 * g) * a * v * (few === 1 ? 1.15 : few === 2 ? 1.4 : 1.8)); }
        spot(rgb, X, Y, H_ * 0.3, 0.12 * a * v, 0.25); } });
      c.globalAlpha = 1; return G;
    }
    if (/^(rider|coach|hound)$/.test(kind)) {   /* these don't stand about. They come out of nothing on one side, go by, and are gone on the other, much slower than they would in life */
      const dark = kind === "hound", long = kind === "coach" ? 11 : dark ? 10 : 9, q = calm ? 0.5 : ((t + s * 3) % long) / long, wide = kind === "coach" ? 2.3 : dark ? 1.9 : 1.7, X0 = x + (q * 2 - 1) * wide * h, fade = Math.min(1, q * 5, (1 - q) * 5), G = calm ? 1 : Math.max(smooth(1.25 - 2.1 * Math.abs(q - 0.5)), 1 - smooth((t - called - 2.6) / 2.6)), stride = t / (dark ? 1.5 : 1.35), few = h < 110 ? 2 : 1;
      if (!LIFE) return 0;
      /* it's thick in one place and nearly gone in the next, and that wanders about in it */
      const thick = (px, py) => { const n = Math.sin(px * 5.1 - t * 0.55) + Math.sin(py * 6.3 + t * 0.41 + px * 2.2) + Math.sin((px - py) * 9.7 - t * 0.83); return Math.max(0.12, 0.5 + 0.3 * n) * (0.4 + 0.6 * Math.min(1, py * 2.4)); };
      const cloud = (k, ox, oy, z, u, v, col, col2) => life(k, u, (i, px, py, pr) => { if (i % few) return; const F = (i * 0.618 % 1) * TAU, U = (i * 0.377) % 1, g = smooth(G * 1.6 - 0.6 * (0.7 * U + 0.3 * (1 - py))), m = 1 - g; spot(i % 6 ? col : col2 || col, X0 + (ox + (px + m * (0.24 * Math.sin(t * 0.3 + F) - 0.22 * U) + 0.006 * Math.sin(t * 2 + F)) * z) * h, y - (oy + (py + m * 0.13 * Math.sin(t * 0.27 + U * 9) + 0.005 * Math.sin(t * 2.3 + F * 2)) * z) * h, (pr * 3.5 + 0.022 + 0.09 * m) * z * h * (few > 1 ? 1.3 : 1), v * (dark ? 0.75 + 0.25 * thick(px, py) : thick(px, py)) * (0.2 + 0.8 * g) * fade * a * (few > 1 ? 1.6 : 1)); });
      if (dark) { c.globalCompositeOperation = "source-over"; spot("2,4,7", X0, y - 0.55 * h, h * 1.15, 0.3 * fade * a, 0.6); cloud("hound", 0, 0, 1, stride, 0.42, "2,4,7"); spot("2,4,7", X0, y, h * 0.8, 0.4 * fade * a, 0.16); c.globalCompositeOperation = "lighter";
        /* the eyes stay a moment longer than the dog does */
        /* where the eye is in each of the photographs, moved on in step with the rest of it, so that it stays in the face (James, 28 December: "They should lock to where its face is and move with it") */
        const Q = LIFE.hound.eye, f = (stride - Math.floor(stride)) * Q.length, i = Math.floor(f), w = f - i, A = Q[i], C = Q[(i + 1) % Q.length], b = Math.min(1, fade * 1.6) * a, HX = X0 + (A[0] + (C[0] - A[0]) * w) / 1000 * h, HY = y - (A[1] + (C[1] - A[1]) * w) / 1000 * h; for (const [u, v, z] of [[0, 0, 1], [0.034, 0.004, 0.35]]) { spot("255,60,20", HX + u * h, HY + v * h, h * 0.1, 0.42 * b * z); spot("255,120,50", HX + u * h, HY + v * h, h * 0.026, 0.9 * b * z); } }
      else { c.globalCompositeOperation = "lighter"; const w = "232,244,250";
        if (kind === "rider") cloud("rider", 0, 0, 1, stride, 0.3, rgb, w); else { cloud("horse", 1.62, 0.03, 0.96, stride + 0.42, 0.14, rgb); cloud("horse", 1.5, 0, 1, stride, 0.3, rgb, w); life("coach", 0, (i, px, py, pr) => { const j = Math.sin(t * 3.1) * 0.006, F = (i * 0.618 % 1) * TAU, m = 1 - smooth(G * 1.6 - 0.6 * ((i * 0.377) % 1)); spot(i % 6 ? rgb : w, X0 + (px - 0.35 + m * 0.2 * Math.sin(t * 0.3 + F)) * h, y - (py + j + m * 0.12 * Math.sin(t * 0.27 + F * 2)) * h, (pr * 3.4 + 0.022 + 0.08 * m) * h, 0.3 * thick(px * 1.4, py) * (1 - 0.7 * m) * fade * a); });
          for (const [wx, r] of [[-0.87, 0.27], [0.1, 0.21]]) { const n = 38; for (let i = 0; i < n; i++) { const g = i / n * TAU; spot(rgb, X0 + (wx + r * Math.cos(g)) * h, y - (r + r * Math.sin(g)) * h, 0.075 * h, 0.13 * fade * a * (0.3 + 0.7 * G) * (0.55 + 0.45 * Math.sin(g * 2 + t * 0.7))); } for (let i = 0; i < 10; i++) { const g = i / 10 * TAU - q * 2 * wide / r; for (let k = 1; k < 5; k++) spot(rgb, X0 + (wx + r * k / 5 * Math.cos(g)) * h, y - (r + r * k / 5 * Math.sin(g)) * h, 0.05 * h, 0.055 * fade * a * G); } }
          spot("255,170,84", X0 + 0.02 * h, y - 0.66 * h, h * 0.2, 0.4 * fade * a); spot("255,228,176", X0 + 0.02 * h, y - 0.66 * h, h * 0.04, 0.9 * fade * a); }
        for (let i = 0; i < 22; i++) { const u = (t * (0.32 + 0.05 * (i % 5)) + i * 0.618) % 1, l = i % 3; spot(rgb, X0 + (0.25 * Math.sin(i * 5) - (kind === "coach" ? 1 : 0.35) - u * 1.3) * h, y - (l ? 0.45 + 0.3 * Math.sin(i * 3.3) + 0.06 * Math.sin(t + i) : 0.03 + 0.08 * u) * h, h * (0.1 + 0.24 * u), (l ? 0.1 : 0.14) * Math.sin(Math.min(1, u * 1.4) * Math.PI) * fade * a, 0.55); } }
      c.globalAlpha = 1; return G;
    }
    const P = set(kind), G = calm ? 1 : sure(t, s), few = kind === "drummer" && h > 34 ? 1 : h < 70 ? 3 : h < 140 ? 2 : 1, big = few === 1 ? 1 : few === 2 ? 1.25 : 1.6, up = few === 1 ? 1 : few === 2 ? 1.6 : 2.2, sway = (o.lean || 0) + (calm ? 0 : Math.sin(t * 0.43 + s) * 0.035 + Math.sin(t * 0.19 + s * 2) * 0.05);
    const gait = 1.5, thin = o.float && /lady|man|clown|monk|child|soldier|headless/.test(kind) && kind !== "operator" /* in a room there are chairs and tables in the way, and the camera can't tell what is in front. So they thin out to nothing below the waist, and never seem to stand on top of the furniture */, spots = [], loose = P.loose || 0;
    for (let i = 0; i < P.length; i += few) { const p = P[i];
      /* some of it lets go before the rest, and the feet before the head */
      const g_ = smooth(G * 1.7 - 0.7 * (0.65 * p.u + 0.35 * (1 - p.y))) * (1 - loose * (0.5 + 0.5 * Math.sin(t * 0.5 + p.v * 9))), g = P.keep ? P.keep + (1 - P.keep) * g_ : g_, m = 1 - g, F = p.v * TAU;
      let X = p.x + sway * p.y + m * (0.34 * Math.sin(t * 0.21 + F) + 0.13 * Math.sin(t * 0.47 + p.y * 5 + F * 2)) + 0.011 * Math.sin(t * 1.3 + p.y * 8 + F), Y = p.y + m * (0.17 * Math.sin(t * 0.17 + p.u * 9) + 0.1 * Math.sin(t * 0.39 + p.x * 6 + F)) + 0.008 * Math.sin(t * 1.7 + F);
      if (p.leg && !calm) { if (p.leg < 5) X += Math.max(0, 0.5 - p.y) * 0.5 * Math.sin(t * gait + p.leg * 1.7); else Y += 0.022 * Math.abs(Math.sin(t * gait + p.leg * 0.4)); }
      if (p.tap && !calm && !o.rest) Y += 0.13 * p.far * Math.pow(Math.abs(Math.sin(t * 4.2 + (p.tap === 2 ? 1.57 : 0))), 1.5);   /* the sticks turn in his hands, one and then the other */
      if (o.flip) X = -X; spots.push([x + X * h, y - Y * h, p.s * h * (1.12 + 1.5 * m) * big, p.a * (0.2 + 0.8 * g) * a * up * (thin ? smooth((p.y - 0.06) / 0.5) : 1), p.w]); }
    if (P.dark) { c.globalCompositeOperation = "source-over"; spot("2,4,7", x, y - 0.5 * h, h * 0.85, 0.3 * a, 1.1); for (const q of spots) spot("2,4,7", q[0], q[1], q[2], q[3] * 1.15); c.globalCompositeOperation = "lighter"; }
    else { c.globalCompositeOperation = "lighter"; for (const q of spots) spot(q[4] > 0.8 ? "236,246,250" : rgb, q[0], q[1], q[2], q[3] * (0.82 + 0.3 * Math.sin(t * 1.9 + q[4] * 20))); }
    /* what's left of it lying along the ground */
    if (kind !== "hare" && !P.dark && !thin) for (let i = 0; i < 5; i++) spot(rgb, x + h * (0.34 * Math.sin(t * 0.13 + i * 1.7 + s)), y - h * 0.03, h * (0.2 + 0.05 * i), 0.07 * a, 0.3);
    if (P.eyes) { const b = smooth(G * 1.6 - 0.35) * (Math.sin(t * 0.9 + s) + Math.sin(t * 2.3) > -1.5 ? 1 : 0); for (const [X, Y] of P.eyes) { const U = x + (X + sway * Y) * h * (o.flip ? -1 : 1), V = y - Y * h; spot(P.eye, U, V, h * 0.075, 0.5 * b * a); spot(P.eye, U, V, h * 0.026, b * a); spot("255,240,210", U, V, h * 0.011, 0.9 * b * a); } }
    if (P.lamps) for (const [X, Y] of P.lamps) { const f = kind === "operator" ? (0.45 + 0.12 * Math.sin(t * 9) * Math.sin(t * 2.3)) : 1; spot("255,176,90", x + X * h, y - Y * h, h * 0.16, 0.4 * f * a); spot("255,226,170", x + X * h, y - Y * h, h * (f < 1 ? 0.022 : 0.035), 0.9 * a); }
    /* it leans and swells a little as the rest of him does, with a fainter one drifting off behind it, and some of his mist goes across in front */
    if (P.face && !o.back) { const q = FACE(), S_ = calm ? 0 : 1; c.globalCompositeOperation = "lighter"; for (const [k, v] of [[0, 0.85], [1, 0.26]]) { c.save(); c.globalAlpha = Math.min(1, v * (0.3 + 0.7 * G) * a * (0.92 + 0.08 * Math.sin(t * 1.7 + k))); c.translate(x + (sway * 0.95 * (o.flip ? -1 : 1) + S_ * (k ? 0.016 * Math.sin(t * 0.7) : 0.004 * Math.sin(t * 1.3))) * h, y - (0.95 + S_ * (k ? 0.012 * Math.sin(t * 0.53) : 0.003 * Math.sin(t * 1.7))) * h); c.transform((o.flip ? -1 : 1) * (1 + S_ * 0.03 * Math.sin(t * 0.9 + k)), 0, S_ * 0.07 * Math.sin(t * 0.6 + k) - sway * (o.flip ? -1 : 1), 1 + S_ * 0.03 * Math.sin(t * 0.77 + k), 0, 0); c.drawImage(q, -0.15 * h, -0.17 * h, 0.3 * h, 0.34 * h); c.restore(); }
      for (let i = 0; i < 7; i++) { const u = (t * 0.06 + i / 7) % 1; spot(rgb, x + (sway * 0.95 + 0.075 * Math.sin(i * 2.4 + t * 0.35)) * h, y - (0.86 + 0.2 * u) * h, 0.05 * h, 0.09 * Math.sin(u * Math.PI) * a * (0.4 + 0.6 * G)); } }
    /* two dark places where the eyes would be, and only when it's nearly all there */
    if (/lady|man|child|soldier|half/.test(kind) && few === 1 && !o.back) { const v = smooth(G * 2.4 - 1.35) * 0.3 * a, k = kind === "child" ? 1.5 : 1, Y = kind === "child" ? 0.86 : 0.925; c.globalCompositeOperation = "source-over"; for (const X of [-0.021, 0.021]) spot("6,12,18", x + (X * k + sway * Y) * h, y - Y * h, h * 0.024 * k, v, 1.3); }
    if (kind === "monk" && few === 1) { c.globalCompositeOperation = "source-over"; spot("4,8,12", x + sway * 0.9 * h, y - 0.905 * h, h * 0.062, 0.8 * smooth(G * 2 - 0.9) * a, 1.25); }
    c.globalAlpha = 1; c.globalCompositeOperation = was; return G;
  }
  return { draw, NAMES, TINT, wide: (k) => ({ rider: 2.2, coach: 3, hound: 1.6, army: 1.1 })[k] || 0.3, ready: () => !!LIFE, wake: (t) => (called = t), kinds: Object.keys(NAMES) };
})();
