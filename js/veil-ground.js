/* The Haunted Isles: the ground, for the camera test (veil.html). Fetches the real heights of the land round somebody, and draws it as motes of light.
   Heights: the Terrain Tiles on AWS, about 3 metres to a dot close by, which in much of England come from the Environment Agency's laser survey, so banks and ditches show, under trees too. A bank glows gold and a ditch violet.
   Where the survey didn't go (Scotland, Ireland and some of England) it is only the shape of the hills.
   The order (James, 29 December 2026: "The skyline and ground should be sooner rather than later as it starts to feel like you're in a place"): the skyline first, from our own small squares (img/hills, tools/hills.py), then the ground at their feet, then what's between. Everything that comes is kept on the phone, so it's there again without a signal, and a piece that doesn't answer never holds up the rest: it's tried again later. */
window.Ground = function (cv) {
  "use strict";
  const RAD = Math.PI / 180, TAU = Math.PI * 2, M = 111195, AZ = 720, RG = 192, R0 = 2.5, R1 = 42000, STEP = Math.log(R1 / R0) / (RG - 1), URL_ = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/";
  const gl = cv.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  let lv = [], me = null, turnN = 0, base = 0, dirty = false, n = AZ * RG, H = new Float32Array(n), slope = new Float32Array(n), DD = new Float32Array(n), LIT = new Float32Array(n), eyeAt = null, from = null; const P = new Float32Array(n * 5), rnd = new Float32Array(n * 3);
  for (let i = 0, s = 7; i < rnd.length; i++) { s = (s * 16807) % 2147483647; rnd[i] = s / 2147483647; }

  /* ---------- heights ---------- */
  const X = (lo, z) => (lo + 180) / 360 * 2 ** z * 256, Y = (la, z) => (1 - Math.asinh(Math.tan(la * RAD)) / Math.PI) / 2 * 2 ** z * 256;
  /* which squares of the skyline there are: written here by tools/hills.py */
  const HAVE = { x: 480, y: 284, w: 40, h: 66, b: "003e000000003c000000000c000000000c0000000008000000000c0000000000000000000000000000000004000000001c000000001c000000001c000000007c000000000800000000080000000010000000015000000001c00000031380000000038000000043000000067f0000002eff0000001efe0000001dfc0000011fff6000003fffe000003fffe0000037ffe0000037ffe0000027ffc000000fffc000000fff80000007ff80000003ffc0000007ffe0000007fff0000033fff00000fffff00001ff7ff80001ff7ff80003fffffc0001ff97fe001fffb3ff003fff33ff003ffe01ff803ffe01ff803ffe3fff801ffe3fffc00ffe3ffff00ffe3ffff81ffe0ffffc3ffe1ffffc7ffe3ffff87fe0fffff83fc0fffff03f007fffe000003ffff900003fffff00003fffef00007ffc8f00007e400f0001ec001f0007c0007f00000078ff000000fcff" };
  const has = (x, y) => { x -= HAVE.x; y -= HAVE.y; if (x < 0 || y < 0 || x >= HAVE.w || y >= HAVE.h) return false; const i = y * HAVE.w + x; return !!(parseInt(HAVE.b[i >> 2], 16) >> (3 - i % 4) & 1); };
  /* a piece of ground, from the phone if it's been here before */
  const KEEP = "hi-ground-1", MOST = 420; let shelf = null, put_ = 0; const open_ = () => shelf || (shelf = "caches" in window ? caches.open(KEEP).catch(() => null) : Promise.resolve(null));
  async function piece(u) {
    const c = await open_(), had = (c && await c.match(u).catch(() => null)) || ("caches" in window && await caches.match(u).catch(() => null)); /* or from a trip that was kept for when there's no signal: js/keep.js */ if (had) return had.blob();
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 25000);
    try { const r = await fetch(u, { signal: stop.signal }); if (!r.ok) throw Error(r.status); const b = await r.blob(); if (c) c.put(u, new Response(b)).then(async () => { if (++put_ % 20) return; const k = await c.keys(); for (const q of k.slice(0, Math.max(0, k.length - MOST))) c.delete(q); }).catch(() => {}); return b; } finally { clearTimeout(t); }
  }
  const dots = (b, S) => new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(b); i.onload = () => { const c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0); URL.revokeObjectURL(u); ok(g.getImageData(0, 0, S, S).data); }; i.onerror = () => { URL.revokeObjectURL(u); no(Error("picture")); }; i.src = u; });
  const tile = (z, x, y) => piece(URL_ + z + "/" + x + "/" + y + ".png").then((b) => dots(b, 256));
  /* where the nine squares round somebody start. The skyline goes by the squares of zoom 10, at half the detail, so it's zoom 9 in smaller pieces */
  const SKY = 9, corner = (z, p) => { const q = z === SKY ? 10 : z; return [Math.round(X(p.lon, q) / 256 - 1.5), Math.round(Y(p.lat, q) / 256 - 1.5)]; };
  async function skyline_(id) {
    const [x0, y0] = corner(SKY, me), S = 384, a = new Float32Array(S * S), L = []; for (let k = 0; k < 9; k++) { const i = k % 3, j = (k - i) / 3; if (has(x0 + i, y0 + j)) L.push([i, j]); }
    if (!L.length) return level(10, id);   /* somewhere else in the world, so from the far-off server */
    await Promise.all(L.map(async ([i, j]) => { const d = await dots(await piece("img/hills/" + (x0 + i) + "_" + (y0 + j) + ".webp"), 128); for (let r = 0; r < 128; r++) for (let c = 0, q = r * 512; c < 128; c++, q += 4) a[(j * 128 + r) * S + i * 128 + c] = d[q] * 256 + d[q + 1] - 32768; }));
    if (id === turnN) come({ z: SKY, a, rel: null, S, x0: x0 * 128, y0: y0 * 128 });
  }
  /* in some countries the heights were taken from space, and a big building is a hill 25 metres high. On low ground whatever is narrower than about 120 metres is taken off and the rest smoothed. Real hills are left alone */
  function strip(a, S) {
    const b = new Float32Array(a), R = 4, run = (f, step, far) => { const L = new Float32Array(S); for (let i = 0; i < S; i++) { const o = i * far; for (let k = 0; k < S; k++) { let m = b[o + k * step]; for (let j = Math.max(0, k - R); j <= Math.min(S - 1, k + R); j++) { const v = b[o + j * step]; if (f > 0 ? v > m : v < m) m = v; } L[k] = m; } for (let k = 0; k < S; k++) b[o + k * step] = L[k]; } };
    run(-1, 1, S); run(-1, S, 1); run(1, 1, S); run(1, S, 1);
    const soft = (step, far) => { const L = new Float32Array(S); for (let i = 0; i < S; i++) { const o = i * far; let t = 0, n = 0; for (let j = 0; j < R; j++) { t += b[o + j * step]; n++; } for (let k = 0; k < S; k++) { if (k + R < S) { t += b[o + (k + R) * step]; n++; } if (k - R - 1 >= 0) { t -= b[o + (k - R - 1) * step]; n--; } L[k] = t / n; } for (let k = 0; k < S; k++) b[o + k * step] = L[k]; } };
    soft(1, S); soft(S, 1); soft(1, S); soft(S, 1); for (let i = 0; i < a.length; i++) { const k = Math.max(0, Math.min(1, (b[i] - 25) / 25)); a[i] = b[i] + (a[i] - b[i]) * k; }
  }
  async function level(z, id) {
    const S = 768, [x0, y0] = corner(z, me), a = new Float32Array(S * S);
    await Promise.all(Array.from({ length: 9 }, async (_, k) => { const i = k % 3, j = (k - i) / 3, d = await tile(z, x0 + i, y0 + j); for (let r = 0; r < 256; r++) for (let c = 0, q = r * 1024; c < 256; c++, q += 4) a[(j * 256 + r) * S + i * 256 + c] = d[q] * 256 + d[q + 1] + d[q + 2] / 256 - 32768; }));
    if (id !== turnN) return; let rel = null;
    if (api.strip && z > 11) strip(a, S);
    if (z > 13) { /* what stands up from, or sinks below, the ground just round it. A sudden step is where one survey meets another, and is left out */
      const I = new Float64Array((S + 1) * (S + 1)), w = z === 15 ? 8 : 5, jump = z === 15 ? 2.6 : 5; rel = new Float32Array(S * S);
      for (let r = 0; r < S; r++) for (let c = 0, s = 0; c < S; c++) { s += a[r * S + c]; I[(r + 1) * (S + 1) + c + 1] = I[r * (S + 1) + c + 1] + s; }
      const bad = new Uint8Array(S * S); for (let r = 1; r < S; r++) for (let c = 1; c < S; c++) { const q = r * S + c; if (Math.abs(a[q] - a[q - 1]) > jump || Math.abs(a[q] - a[q - S]) > jump) bad[q >> 5 << 5] = 1; }
      for (let r = w; r < S - w; r++) for (let c = w; c < S - w; c++) { const q = r * S + c, t = (S + 1), m = (I[(r + w + 1) * t + c + w + 1] - I[(r - w) * t + c + w + 1] - I[(r + w + 1) * t + c - w] + I[(r - w) * t + c - w]) / (2 * w + 1) ** 2; let near = 0; for (const y of [r - w, r, r + w - 1]) { const k = y * S; near |= bad[(k + c - w) >> 5 << 5] | bad[(k + c + w) >> 5 << 5] | bad[(k + c) >> 5 << 5]; } rel[q] = near ? 0 : a[q] - m; }
    }
    come({ z, a, rel, S, x0: x0 * 256, y0: y0 * 256 });
  }
  function come(l) { lv.push(l); lv.sort((p, q) => q.z - p.z); spread(); if (api.on) api.on(); }
  function pick(e, no, not) { const la = me.lat + no / M, lo = me.lon + e / (M * Math.cos((me.lat + no / M / 2) * RAD)); for (const l of lv) { if (not && l.z >= not.z) continue; const x = X(lo, l.z) - l.x0 - 0.5, y = Y(la, l.z) - l.y0 - 0.5; if (x >= 9 && y >= 9 && x < l.S - 10 && y < l.S - 10) return [l, x, y]; } return null; }
  function mix(a, x, y, S) { const i = x | 0, j = y | 0, u = x - i, v = y - j, q = j * S + i; return (a[q] * (1 - u) + a[q + 1] * u) * (1 - v) + (a[q + S] * (1 - u) + a[q + S + 1] * u) * v; }
  const fall = (d) => d * d * 0.87 / 12742000;   /* the curve of the earth */
  /* the height of the ground there, against the ground at their feet */
  /* the few buildings that come through the veil: js/veil-walls.js */ let WALL = null; const raise = () => WALL.raise(me, (e, no) => { const k = lv.length ? pick(e, no) : null; const d = Math.hypot(e, no), h = (k ? mix(k[0].a, k[1], k[2], k[0].S) - base : 0) - fall(d); return LIGHTS && LIGHTS.on() && d > 12 ? Math.max(h, ring(e, no, d)[0]) : h; /* on the land as it's drawn */ });
  let OX = 0, OY = 0;   /* how far they have come since the ground was laid out. It slides under them, and isn't made again until they have gone a good way */
  const shift = (e, n) => { OX = e; OY = n; };
  let CX = 0, CY = 0;   /* and how far off the view is from them, when it goes with the minecart (js/veil-cart.js). Only what's drawn moves: at() still answers from where they stand */
  function at(e, no) { e += OX; no += OY; const d = Math.hypot(e, no), k = me && lv.length ? pick(e, no) : null; return (k ? mix(k[0].a, k[1], k[2], k[0].S) - base : 0) - fall(d); }
  /* ---------- where things stand ---------- at() is the true height. These two are the land as it's drawn, so that whatever lies on it lies on what can be seen (James, 1 January 2027: "all lines, locations etc still need to feel grounded in this new landscape").
     seen: the height there, or the top of the piece of solid hill drawn over it if that's a little higher. lift: how far the dots stand off the land that far away, and the wave going out through it, which lifts the hills and has to lift what's on them as well */
  let T_ = 0, ZE = 0, wave = 0, waved = 0; const seen = (e, no) => { const h = at(e, no); if (!LIGHTS || !LIGHTS.on()) return h; const d = Math.hypot(e + OX, no + OY); return d < 12 || !lv.length ? h : Math.max(h, ring(e + OX, no + OY, d)[0]); };
  const lift = (d) => { if (!LIGHTS || !LIGHTS.on()) return 0; let r = 0; if (wave) { const q = Math.log(Math.max(d, R0) / R0) - (T_ * 1.1) % 15; r = Math.exp(-q * q * (q > 0 ? 16 : 1.1)) * (0.62 + 0.38 * Math.cos(q * 8.5)); } return d * (0.0016 + 0.009 * r * wave); };
  /* is the ground all here, and still? A building waits for it. Dover Castle used to begin on the flat plain that's there before anything has come, and leapt up when its hill did (James, 1 January 2027, 13:49: "why Dover castle glitches when it first builds in"). If some of it never comes, eight seconds after the ground at their feet is long enough */
  let near_ = 0; const settled = () => { const got = (z) => lv.some((l) => l.z === z || (z === SKY && l.z === 10)); if (!got(api.most)) { near_ = 0; return false; } if (!near_) near_ = performance.now(); return !(LIGHTS && LIGHTS.waits()) && part() >= 1 && (wants.every(got) || performance.now() - near_ > 8000); };
  /* something behind a hill: the height at which it would just show over the top of what's in the way */
  const over = (e, no) => { const d = Math.hypot(e, no), i = Math.round(((Math.atan2(e, no) / TAU + 1) % 1) * AZ) % AZ, j = Math.max(0, Math.min(RG - 1, Math.floor(Math.log(Math.max(d, R0) / R0) / STEP) - 2)); return eyeAt + slope[i * RG + j] * d; };
  /* the land comes up out of the flat, from their feet outwards, and each finer piece eases in over the one before. Nothing snaps. The dots and hills are drawn between WAS and where they are now, by the graphics chip */
  const WAS = new Float32Array(n * 2), SLOW = 1700, still = matchMedia("(prefers-reduced-motion:reduce)").matches; let rose = -9e9; const part = () => (LIGHTS && LIGHTS.waits() ? 0 : still ? 1 : Math.min(1, (performance.now() - rose) / SLOW)), up = (d, q) => { const k = Math.max(0, Math.min(1, q * 1.6 - Math.log(Math.max(d, R0) / R0) / 9.74 * 0.6)); return k * k * (3 - 2 * k); };
  /* same: they have only walked on, and it's the same land seen from a few yards further, so there's nothing to rise. Easing from the old shape to the new made the hills swim */
  function spread(same) {
    { const q = LIGHTS && LIGHTS.waits() ? 0 : part(); for (let i = 0; i < n; i++) { const k = up(DD[i], q); WAS[i * 2] += (H[i] - WAS[i * 2]) * k; WAS[i * 2 + 1] += (LIT[i] - WAS[i * 2 + 1]) * k; } rose = performance.now(); }
    const k = me && pick(0, 0); base = k ? mix(k[0].a, k[1], k[2], k[0].S) : 0;
    for (let i = 0; i < AZ; i++) for (let j = 0; j < RG; j++) {
      const q = i * RG + j, d = R0 * Math.exp((j + (rnd[q * 3 + 1] - 0.5) * 0.9) * STEP), t = (i + (rnd[q * 3] - 0.5) * 0.9) / AZ * TAU, e = d * Math.sin(t), no = d * Math.cos(t), p = lv.length ? pick(e, no) : null, h = (p ? mix(p[0].a, p[1], p[2], p[0].S) - base : 0) - fall(d);
      H[q] = h; DD[q] = d; P[q * 5] = e; P[q * 5 + 1] = no; P[q * 5 + 2] = h; P[q * 5 + 3] = p && p[0].rel ? mix(p[0].rel, p[1], p[2], p[0].S) : 0; P[q * 5 + 4] = rnd[q * 3 + 2];
    }
    /* how much moonlight each piece of ground gets, for the hills that are drawn when the camera's off. The light's low, in the south-west, so that a slope and the one behind it are never the same */
    for (let i = 0; i < AZ; i += 2) for (let j = 0; j < RG; j += 2) { const q = i * RG + j, a = (i * RG + Math.min(RG - 2, j + 2)) * 5, a0 = (i * RG + Math.max(0, j - 2)) * 5, b = (((i + 2) % AZ) * RG + j) * 5, b0 = (((i + AZ - 2) % AZ) * RG + j) * 5, x1 = P[a] - P[a0], y1 = P[a + 1] - P[a0 + 1], z1 = P[a + 2] - P[a0 + 2], x2 = P[b] - P[b0], y2 = P[b + 1] - P[b0 + 1], z2 = P[b + 2] - P[b0 + 2]; let X_ = y1 * z2 - z1 * y2, Y_ = z1 * x2 - x1 * z2, Z_ = x1 * y2 - y1 * x2; const L = Math.hypot(X_, Y_, Z_) * (Z_ < 0 ? -1 : 1) || 1; X_ /= L; Y_ /= L; LIT[q] = Math.max(-1, Math.min(1, (-0.75 * X_ - 0.66 * Y_) * 3.2)); }
    if (same) for (let i = 0; i < n; i++) { WAS[i * 2] = H[i]; WAS[i * 2 + 1] = LIT[i]; }
    dirty = true; eyeAt = null; if (WALL && me) raise(); if (LIGHTS) LIGHTS.lay();
  }
  /* the land drawn in lights, as in the crossing: js/veil-lights.js. Put ?land=0 on the address for the old ground */
  let LIGHTS = null; const ring = (e, no, d) => { const x = ((Math.atan2(e, no) / TAU + 1) % 1) * AZ, y = Math.max(0, Math.min(RG - 2, Math.log(Math.max(d, R0) / R0) / STEP)), i = x | 0, j = y | 0, u = x - i, v = y - j, a = i % AZ * RG + j, b = (i + 1) % AZ * RG + j, f = (A, m, o) => (A[a * m + o] * (1 - v) + A[(a + 1) * m + o] * v) * (1 - u) + (A[b * m + o] * (1 - v) + A[(b + 1) * m + o] * v) * u; return [f(H, 1, 0), f(WAS, 2, 0)]; };
  /* sky: only a rough idea of where they are has come, so only the skyline is worth fetching */
  let wants = [15]; const nap = (ms) => new Promise((ok) => setTimeout(ok, ms)), thin = () => { const c = navigator.connection; return !!c && (c.saveData || /2g/.test(c.effectiveType || "")); };
  /* snap: they've glided on over land that's already here (js/veil-visit.js), so it's put down where it is and doesn't come up again */
  const settle = () => { for (let i = 0; i < n; i++) { WAS[i * 2] = H[i]; WAS[i * 2 + 1] = LIT[i]; } rose = -9e9; };
  function here(p, sky, snap) { here_(p, sky); if (snap && lv.length) settle(); }
  function here_(p, sky) {
    me = p; OX = OY = 0; ROWS.clear(); if (from && lv.length > 2 && Math.hypot((p.lat - from.lat) * M, (p.lon - from.lon) * M * Math.cos(p.lat * RAD)) < 450) { spread(true); return; }   /* the heights they have still cover it: walking on a bit mustn't fetch and work out everything again */
    from = p; lv = lv.filter((l) => { const [x, y] = corner(l.z, p), k = l.z === SKY ? 128 : 256; return l.x0 === x * k && l.y0 === y * k; }); const id = ++turnN; spread(); load(id, sky);
  }
  async function load(id, sky) {
    const got = (z) => lv.some((l) => l.z === z || (z === SKY && l.z === 10)), want = sky ? [SKY] : (thin() ? [SKY, api.most] : [SKY, 15, 13, 14]).filter((z) => z <= api.most); wants = want;
    for (let go = 0; go < 40; go++) {
      for (const z of want) { if (id !== turnN) return; if (got(z)) continue; const job = (z === SKY ? skyline_(id) : level(z, id)).catch(() => { if (id === turnN) api.failed = true; }); await Promise.race([job, nap(9000)]); }   /* one that is slow to answer carries on by itself, and the next is begun */
      if (id !== turnN) return; if (want.every(got)) { api.failed = false; return; }
      await Promise.race([nap(Math.min(60000, 6000 * 1.6 ** go)), new Promise((ok) => addEventListener("online", ok, { once: true }))]);
    }
  }
  /* before anything is known: a dark plain with the dots moving on it, so that there's something there the moment they press Start */
  function flat() { turnN++; me = from = null; lv = []; OX = OY = 0; api.failed = false; spread(); WAS.fill(0); for (let i = 0; i < n; i++) WAS[i * 2] = H[i]; }
  /* the steepest ground between them and each ring, so that it's known what is behind a hill */
  function eye(z) { spare = 70; if (eyeAt === z) return; eyeAt = z; for (let i = 0; i < AZ; i++) for (let j = 0, m = -1e9; j < RG; j++) { const q = i * RG + j, k = (H[q] - z) / DD[q]; if (k > m) m = k; slope[q] = m; } }
  function hidden(e, no, h) { const d = Math.hypot(e, no); if (!lv.length || d < 40) return false; const i = Math.round(((Math.atan2(e, no) / TAU + 1) % 1) * AZ) % AZ, j = Math.min(RG - 1, Math.floor(Math.log(d / R0) / STEP) - 2); return j > 0 && (h - eyeAt) / d + 0.0015 < slope[i * RG + j]; }
  /* the same two, once they've gone on from where the land was laid out. The table above is made round that spot, so at Dover it was wrong about half of the time after 150 metres: names and roads in plain sight went out, and jumped back when the land was laid out again (James, 1 January 2027, 21:35: "everything is constantly glitching"). So there's another made round where they are now, one direction at a time, as each is asked for. ADDING.md, "What's behind a hill" */
  const NA = 720, NR = 112, R9 = 12, S9 = Math.log(1100) / (NR - 1), ROWS = new Map(); let spare = 0;
  function row(e, no) { const i = Math.round(((Math.atan2(e, no) / TAU + 1) % 1) * NA) % NA; let w = ROWS.get(i); const old = w ? Math.hypot(w.x - OX, w.y - OY) + 4 * Math.abs(w.z - eyeAt) : 1e9; if (old < 5 || (old < 90 && spare <= 0)) return w; spare--; if (!w) ROWS.set(i, (w = { s: new Float32Array(NR) })); w.x = OX; w.y = OY; w.z = eyeAt; const a = i / NA * TAU, E = Math.sin(a), N = Math.cos(a); for (let j = 0, m = -1e9; j < NR; j++) { const d = R9 * Math.exp(j * S9), k = (at(E * d, N * d) - eyeAt) / d; if (k > m) m = k; w.s[j] = m; } return w; }
  const gone = () => OX * OX + OY * OY > 64 && lv.length && eyeAt !== null, ring9 = (d) => Math.min(NR - 1, Math.floor(Math.log(Math.max(d, R9) / R9) / S9) - 1);
  const hides = (e, no, h) => { if (!gone()) return hidden(e, no, h); const d = Math.hypot(e, no); if (d < 40) return false; const j = ring9(d); return j > 0 && (h - eyeAt) / d + 0.002 < row(e, no).s[j]; }, above = (e, no) => { if (!gone()) return over(e, no); const d = Math.hypot(e, no); return eyeAt + row(e, no).s[Math.max(0, ring9(d))] * d; };
  /* how high the land stands in a direction, in degrees, from somebody's own eyes */
  function skyline(az) { if (!lv.length) return 0; const i = Math.round(((az / 360 + 1) % 1) * AZ) % AZ; let m = -0.02; for (let j = 48; j < RG; j++) { const q = i * RG + j; m = Math.max(m, (H[q] - 1.6) / Math.hypot(P[q * 5], P[q * 5 + 1])); } return Math.atan(m) / RAD; }
  /* the finest heights that have come, and how to get from a dot on them to a place */
  const fine = () => { const l = lv.find((x) => x.z === 15); return l && { a: l.a, m: 40075016 * Math.cos(me.lat * RAD) / 2 ** 15 / 256, ll: (x, y) => [(l.x0 + x + 0.5) / 256 / 2 ** 15 * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * (l.y0 + y + 0.5) / 256 / 2 ** 15))) / RAD] }; };
  /* the sharpest banks and tops that can be seen, for the scan */
  function marks(see) { const out = []; for (let q = 0; q < n; q += 1) { const r = Math.abs(P[q * 5 + 3]), j = q % RG; if (j < 32) continue; const top = q >= RG && q < n - RG && j < RG - 3 && slope[q] === (H[q] - eyeAt) / Math.hypot(P[q * 5], P[q * 5 + 1]) && slope[q] > slope[q - RG + RG - 1 - j] && slope[q] > slope[q + RG + RG - 1 - j] && slope[q] === slope[q + RG - 1 - j]; if (r < 0.7 && !top) continue; if (hidden(P[q * 5], P[q * 5 + 1], H[q])) continue; const s = see(P[q * 5] - OX, P[q * 5 + 1] - OY, H[q]); if (s) out.push({ x: s[0], y: s[1], w: top ? 3 : r, top }); } return out.sort((a, b) => b.w - a.w); }

  /* ---------- drawing ---------- */
  const rim = (az) => { const i = Math.round(((az / 360 + 1) % 1) * AZ) % AZ; return lv.length && eyeAt !== null ? slope[i * RG + RG - 1] : 0; };   /* the top of the land that way as it is being drawn */
  const api = { from: (e, n) => { CX = e; CY = n; }, flat, rising: () => !(LIGHTS && LIGHTS.waits()) && part() < 1, shift, lite: 0, most: 15 /* the finest squares worth fetching */, strip: false, sharp: false, shown: 1, grown: 1, /* how much of a building there is to see, and how far up it has come */ rim, skyline, fine, here, at, seen, settled, lift, over: above, eye, hidden: hides, marks, draw() {}, level: () => (lv.length ? lv[0].z : 0), on: null, failed: false, behind: () => false }; if (!gl) return api;
  const HEAD = "#version 300 es\nprecision highp float;", CAM = "uniform vec3 R,U,F;uniform vec2 K,O;uniform float E;vec4 cam(vec3 p){p.z-=E;float w=dot(F,p);return vec4(dot(R,p)*K.x,dot(U,p)*K.y,w*1.00004-3.0,w);}";
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, HEAD + s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, "a"); gl.bindAttribLocation(p, 1, "b"); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const m = gl.getActiveUniform(p, i).name; u[m] = gl.getUniformLocation(p, m); } return { p, u }; };
  const RISE = "layout(location=3) in vec2 w;uniform float Q;float up(vec2 p){float k=clamp(Q*1.6-log(max(length(p),2.5)/2.5)/9.74*.6,0.,1.);return k*k*(3.-2.*k);}";
  const land = make(CAM + RISE + "layout(location=0) in vec3 a;void main(){gl_Position=cam(vec3(a.xy-O,mix(w.x,a.z,up(a.xy))));}", "out vec4 o;void main(){o=vec4(0.);}");
  /* the hills themselves, when there's no camera to show them: dark close to, and paler and bluer with every ridge, until the last one is nearly the sky (James, 28 December, 19:23: "are we supposed to show hills with this rather than a flat horizon") */
  const hills = make(CAM + RISE + "layout(location=0) in vec3 a;layout(location=2) in float l_;out vec3 c;void main(){float r=up(a.xy),l=mix(w.y,l_,r);vec3 p=vec3(a.xy-O,mix(w.x,a.z,r));float d=length(p.xy),f=clamp(log(d/60.)/5.8,0.,1.);f=f*f*(3.-2.*f);vec3 k=mix(vec3(.028,.05,.058),vec3(.072,.134,.186),f);c=k*(1.+.62*l*smoothstep(8.,120.,d));gl_Position=cam(p);}", "in vec3 c;out vec4 o;void main(){o=vec4(c,1.);}");
  /* each mote breathes at its own pace. A slow ring of light goes out from their feet over the ground, and what it passes over wakes up */
  const motes = make(CAM + RISE + `layout(location=0) in vec3 a0;layout(location=1) in vec2 b;uniform float T,S,D,L,G;out vec4 c;
    void main(){float r_=up(a0.xy);vec3 a=vec3(a0.xy-O,mix(w.x,a0.z,r_));float d=length(a.xy),l=log(d/2.5),s=b.y*6.283;vec3 p=a;p.xy+=d*.004*vec2(sin(T*.5+s*7.),cos(T*.43+s*5.));p.z+=.25+d*.0025*(1.+sin(T*.7+s*3.));
    float g_=l-mod(T*1.1,15.),ring=exp(-g_*g_*(g_>0.?26.:1.6)),v=l-S*3.4,sc=exp(-v*v*(v>0.?40.:.9))*step(0.,S);p.z+=d*.012*(ring*.5+sc)*b.y;
    float bank=clamp(b.x*1.5-.12,0.,1.6)*r_,dip=clamp(-b.x*1.5-.12,0.,1.6)*r_,br=.5+.5*sin(T*(.5+b.y*1.6)+s*9.);br*=br;
    float drift=.5+.5*sin(a.x*.013*18./(18.+d*.05)+T*.21)*sin(a.y*.011*18./(18.+d*.05)-T*.17);
    vec3 col=mix(vec3(.16,.42,.62),vec3(.45,.85,.86),br*drift);col=mix(col,vec3(1.,.78,.36),clamp(bank,0.,1.));col=mix(col,vec3(.62,.42,1.),clamp(dip,0.,1.));
    float g=(.17+.5*br*drift+.8*min(bank,1.1)+.8*min(dip,1.1))*(1.+ring*1.6)+ring*.42+sc*.9;g*=smoothstep(5.,26.,d)*(1.-smoothstep(D*.75,D*1.25+300.,d));
    c=vec4(col+sc*.35,clamp(g,0.,1.)*G);gl_Position=cam(p);gl_PointSize=L*clamp(2.3+60./(d+16.)+ring*1.1+sc*1.8+min(bank+dip,1.)*1.2,2.,7.);}`,
    "in vec4 c;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=c.a*(1.-smoothstep(.15,1.,r));o=vec4(c.rgb*a,a*.25);}");
  const va = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), ix = new Uint32Array(AZ / 2 * (RG / 2 - 1) * 6); { let k = 0; for (let i = 0; i < AZ; i += 2) for (let j = 0; j < RG - 2; j += 2) { const p = i * RG + j, q = ((i + 2) % AZ) * RG + j; ix[k++] = p; ix[k++] = p + 2; ix[k++] = q; ix[k++] = q; ix[k++] = p + 2; ix[k++] = q + 2; } }
  gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, P.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); const lb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, lb); gl.bufferData(gl.ARRAY_BUFFER, LIT.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 4, 0); const wb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, wb); gl.bufferData(gl.ARRAY_BUFFER, WAS.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 8, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  /* every other dot, for a phone that is finding it hard */
  const vl = gl.createVertexArray(); gl.bindVertexArray(vl); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 40, 12); gl.bindBuffer(gl.ARRAY_BUFFER, wb); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 16, 0);
  let lost = false; cv.addEventListener("webglcontextlost", () => { lost = true; });
  /* V: right, up and forward. f: dots to a unit of slope. t: seconds. scan: seconds since the scan began, or below nought */
  api.walls = (d) => { if (!WALL) { if (!d) return; WALL = Walls(gl, CAM, make, M); } WALL.set(d); if (me) raise(); }; api.walled = () => !!WALL && WALL.on(); api.behind = (e, no, z) => !!WALL && WALL.behind(e, no, z, eyeAt === null ? 1.6 : eyeAt, OX, OY); api.wallrim = (a) => (WALL && WALL.on() && LIGHTS && LIGHTS.on() && api.grown > 0 && api.shown > 0.5 ? WALL.rim(a, eyeAt === null ? 1.6 : eyeAt, OX, OY, api.grown) : -9); api.wall = () => WALL && WALL.size();
  api.draw = function (V, f, W, Hh, z, t, far, scan, solid, soft = 1) {   /* soft: how strong the dots are over the camera, when there are walls to draw as well */   /* solid: how strong the dots are when the hills are drawn too, or nothing when the camera shows them */
    if (lost) return; T_ = t; ZE = z; { const now = performance.now(), calm_ = WALL && WALL.on() && api.grown > 0 && api.shown > 0.02; wave = CX || CY ? 0 : Math.max(0, Math.min(1, wave + (calm_ ? -1 : 1) * Math.min(0.1, (now - waved) / 1000) * 0.9)); waved = now; }   /* not under the minecart or a castle, which are built on the land as it is */ const NEW = LIGHTS && LIGHTS.on(), D = Math.min(NEW ? (api.lite > 2 ? 1 : api.lite > 1 ? 1.4 : 2) : api.sharp ? 1.5 : api.lite ? 0.8 : 1.2, devicePixelRatio || 1), w = Math.round(W * D), h = Math.round(Hh * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h);
    gl.bindVertexArray(va); if (dirty) { gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P); gl.bindBuffer(gl.ARRAY_BUFFER, lb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, LIT); gl.bindBuffer(gl.ARRAY_BUFFER, wb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, WAS); dirty = false; }
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    const put = (x) => { gl.useProgram(x.p); gl.uniform3fv(x.u.R, V.r); gl.uniform3fv(x.u.U, V.u); gl.uniform3fv(x.u.F, V.f); gl.uniform2f(x.u.K, 2 * f / W, 2 * f / Hh); gl.uniform1f(x.u.E, z); gl.uniform2f(x.u.O, OX + CX, OY + CY); if (x.u.Q) gl.uniform1f(x.u.Q, part()); };
    put(solid ? (NEW ? LIGHTS.hills : hills) : land); if (NEW && solid) { gl.uniform1f(LIGHTS.hills.u.M, LIGHTS.tint()); gl.uniform1f(LIGHTS.hills.u.N, wave); gl.uniform1f(LIGHTS.hills.u.T, t); } gl.disable(gl.BLEND); if (!solid) gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true);
    if (NEW) LIGHTS.draw(put, t, scan, far, D, solid, soft, api.lite /* every phone starts at 1. One that is finding it hard goes to 2, and then to 3 */, V, f, Math.hypot(W, Hh * 0.5), CX || CY ? 2 : OX * OX + OY * OY > 400 ? 1 : 0 /* 2 in the minecart, where all of it is drawn */, wave); else { put(motes); gl.uniform1f(motes.u.T, t); gl.uniform1f(motes.u.S, scan); gl.uniform1f(motes.u.D, far); gl.uniform1f(motes.u.L, D); gl.uniform1f(motes.u.G, solid || soft); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (api.lite) { gl.bindVertexArray(vl); gl.drawArrays(gl.POINTS, 0, n / 2); } else gl.drawArrays(gl.POINTS, 0, n); }
    if (WALL && WALL.on()) { WALL.look(hidden, performance.now(), OX, OY); WALL.draw(put, t, D, (solid ? 1 : 0.95) * api.shown, api.grown, NEW, !!solid); }
  };
  if (window.VeilLights) { const ask = new URLSearchParams(location.search).get("land"); try { LIGHTS = VeilLights(gl, CAM, make, { all: () => ({ P, lv, me, base, H, WAS, AZ, RG, R0, STEP }), ready: () => { rose = performance.now(); } /* the land doesn't begin to rise until its dots are there to rise with it */, since: (s) => { const o = s && s.me && me ? [(me.lon - s.me.lon) * M * Math.cos(me.lat * RAD), (me.lat - s.me.lat) * M] : [0, 0]; return [OX + CX + o[0], OY + CY + o[1], ZE + (s && s.me && me ? base - s.base : 0)]; } }); api.look = (k) => LIGHTS.set(k); api.lights = LIGHTS; LIGHTS.set(ask === null ? 3 : +ask || 0); } catch (e) { LIGHTS = null; console.warn(e); /* a phone that can't manage it has the old ground */ } }
  return api;
};
