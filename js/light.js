/* The Haunted Isles: the light on the map. Every marker is a small living light drawn over the map: it breathes at its own pace,
   wisps travel between hauntings, embers come off the strange places and light runs along the ley lines.
   The map's own circles are still there underneath, invisible, so that tapping works as before. */
window.Light = function (map, opt) {
  "use strict";
  const cv = document.createElement("canvas"); cv.id = "light"; cv.setAttribute("aria-hidden", "true"); map.getContainer().after(cv);
  const fogs = window.Mist && Mist(matchMedia("(prefers-reduced-motion: reduce)").matches); if (fogs) { map.getContainer().after(fogs.cv); if (opt.clip) fogs.cv.style.opacity = 0; }
  const c = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = Math.PI * 2, R = Math.random, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  let W = 0, H = 0, D = 1, pts = [], leys = [], t0 = performance.now(), last = 0, raf = 0, moving = false, sel = null, selLey = null, spot = null, trail = [], z = 5, ws = 1, ox = 0, oy = 0;
  let wisps = [], embers = [], rings = [], nextWisp = 2600, nextPing = 3600, nextRun = 1800, runs = [];

  /* ---------- sprites, painted once ---------- */
  const COL = { haunt: [150, 226, 214], stones: [236, 200, 104], strange: [255, 142, 82], folk: [104, 158, 235], cold: [118, 188, 210], crop: [240, 208, 110], hollow: [164, 232, 200], trail: [255, 74, 124], witch: [186, 146, 232], road: [206, 170, 252], bone: [255, 244, 222], snow: [214, 226, 246], mist: [74, 146, 146], sea: [48, 96, 124] };
  const rgba = (k, a) => "rgba(" + COL[k].join(",") + "," + a + ")";
  const page = (s) => { const x = document.createElement("canvas"); x.width = x.height = s; return [x, x.getContext("2d")]; };
  function blob(g, x, y, r, k, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(k, a)); q.addColorStop(0.35, rgba(k, a * 0.42)); q.addColorStop(0.7, rgba(k, a * 0.1)); q.addColorStop(1, rgba(k, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  let seed = 7; const S = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* a halo that isn't quite round: a few soft lobes leaning different ways */
  const halo = (k) => Array.from({ length: 5 }, () => { const [x, g] = page(128); g.globalCompositeOperation = "lighter"; blob(g, 64, 64, 60, k, 0.3); for (let i = 0; i < 6; i++) { const a = S() * TAU, d = 8 + S() * 20; blob(g, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 16 + S() * 22, k, 0.1 + S() * 0.13); } return x; });
  const core = (k) => { const [x, g] = page(64); g.globalCompositeOperation = "lighter"; blob(g, 32, 32, 30, k, 0.9); blob(g, 32, 32, 17, k, 0.9); blob(g, 32, 32, 12, "bone", 1); return x; };
  const cloud = (k) => Array.from({ length: 3 }, () => { const [x, g] = page(256); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const a = S() * TAU, d = Math.pow(S(), 0.7) * 78; blob(g, 128 + Math.cos(a) * d * 1.05, 128 + Math.sin(a) * d * 0.7, 24 + S() * 34, k, 0.05 + S() * 0.08); } return x; });
  const ring = (k) => { const [x, g] = page(128), q = g.createRadialGradient(64, 64, 34, 64, 64, 62); q.addColorStop(0, rgba(k, 0)); q.addColorStop(0.55, rgba(k, 0.5)); q.addColorStop(0.7, rgba(k, 0.28)); q.addColorStop(1, rgba(k, 0)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return x; };
  const swirl = () => Array.from({ length: 6 }, () => { const [x, g] = page(128); g.globalCompositeOperation = "lighter"; const n = 46 + S() * 30, gap = S() * TAU, wide = 0.5 + S() * 1.1, r0 = 34 + S() * 8, tw = S() < 0.5 ? 1 : -1; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, miss = Math.max(0, 1 - Math.abs(((a - gap + TAU * 1.5) % TAU) - Math.PI) / wide), d = r0 + (S() - 0.5) * 11 + Math.sin(a * 3 + gap) * 3; blob(g, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 5 + S() * 7, "crop", (0.1 + S() * 0.2) * (1 - miss * 0.9)); }
    for (let i = 0; i < 34; i++) { const u = i / 34, a = gap + tw * u * TAU * 1.6, d = 4 + u * (r0 - 6); blob(g, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 4 + S() * 5, "crop", 0.05 + S() * 0.1); } blob(g, 64, 64, 26, "crop", 0.12); return x; });
  const SWIRL = swirl();
  const HALO = {}, CORE = {}, RING = {}; for (const k of ["cold", "haunt", "folk", "stones", "strange", "crop", "witch", "hollow"]) { HALO[k] = halo(k); CORE[k] = core(k); RING[k] = ring(k); }
  /* the featured ghost (js/featured.js): a paler, wider light than her neighbours, and snow coming down round her */
  const FT = window.HI_FEATURED, SNOWH = FT && halo("snow"), FLAKE = FT && (() => { const [x, g] = page(32); blob(g, 16, 16, 15, "snow", 1); return x; })();
  /* James had the snow taken off the map on 29 December 2026 (10:29), so none falls unless js/featured.js says snowMap. It fell round every place in her row (Places), and the nearer you go the thicker it falls. One set of flakes serves them all: each place sees it from a different corner. */
  const SNOWY = new Set(FT && FT.snowMap ? [FT.id].concat(FT.row ? FT.row.list.map((x) => x[0]) : []) : []);
  const flakes = SNOWY.size ? Array.from({ length: 620 }, (_, i) => ({ li: i % 8 ? i % 3 ? 0 : 1 : 2, x: R() * 2, y: R() * 2, v: 0.75 + R() * 0.5, ph: R() * TAU, sw: 0.5 + R() * 1.1, a: 0.5 + R() * 0.5 })) : []; let gust = 0, gustT = 0, gustN = 5, snowT = 0;
  const DEPTH = [[0.95, 1.9, 13], [1, 2.9, 22], [0.55, 5.4, 38]]; /* strength, size, speed */
  let snowF = 1; /* fades in and out when it is switched on the map */
  function snowAll(sec, near, on, few) {
    snowF = calm ? +on : clamp(snowF + (on ? 0.06 : -0.06), 0, 1); if (!snowF) return;
    const deep = clamp((z - 4.4) / 8.6, 0, 1), r = 26 + deep * 70 + deep * deep * 150, dt = clamp(sec - snowT, 0, 0.06); snowT = sec;
    const here = pts.filter((p) => p.sort === "place" && SNOWY.has(p.id) && p.f > 0.05 && p.sx > -r && p.sx < W + r && p.sy > -r && p.sy < H + r); if (!here.length) return;
    if (sec > gustN) { gustT = gustT ? 0 : 0.55 + R() * 0.45; gustN = sec + (gustT ? 3 + R() * 3.5 : 9 + R() * 13); } gust += (gustT - gust) * Math.min(1, dt * (gustT ? 0.9 : 0.5));
    for (const f of flakes) { const s = DEPTH[f.li][2] * f.v * (0.6 + near * 0.9) / r; f.ph += dt * f.sw; f.y = (f.y + s * (1 + 0.3 * gust) * dt) % 2; f.x = (f.x + (Math.cos(f.ph) * 4 + 3 + gust * (26 + 34 * f.li)) / r * dt + 2) % 2; }
    for (const p of here) {
      const mine = p.id === FT.id, n = Math.round((mine ? 60 : 26) * few + 180 * deep + 400 * deep * deep), ox2 = p.h * 2, oy2 = p.h2 * 2, k0 = (p.h3 * 97) | 0;
      for (let i = 0; i < n && i < flakes.length; i++) { const f = flakes[(i + k0) % flakes.length], D2 = DEPTH[f.li], x = ((f.x + ox2) % 2) - 1, y = ((f.y + oy2) % 2) - 1, e = clamp(1.05 - Math.hypot(x, y), 0, 1); if (e < 0.03) continue;
        put(FLAKE, p.sx + x * r, p.sy + y * r, D2[1] * (mine ? 1.05 : 0.95) * (1 + deep * 0.5), Math.min(1, e * 2.6) * Math.min(1, f.a * 1.25) * D2[0] * p.f * snowF); }
    }
  }
  const MIST = cloud("mist"), SEA = cloud("sea"); RING.bone = ring("bone"); CORE.bone = core("bone");

  /* ---------- where things are ---------- */
  const mx = (lon) => lon / 360 + 0.5, my = (lat) => 0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / TAU;
  /* size and brightness of each sort: [core, halo, brightness] */
  const SORT = { ghost: [0.8, 0.72, 1], place: [1, 1, 1], pin: [0.58, 0.64, 0.92], anc: [0.38, 0.36, 0.5], crop: [0.3, 0.34, 0.42], cropf: [0.62, 0.6, 0.8], witch: [0.4, 0.5, 0.55], hollow: [0.62, 0.62, 0.85] };
  /* a big place with more than one ghost is one light from far off, and close in it parts into one for each of them, where each was seen (James, 28 December 2026, 22:30: "when you zoom in you should see some separation between them"). PART: the zooms it happens between */
  const PART = [12.4, 13.6];
  function add(sort, k, list) {
    pts = pts.filter((p) => p.sort !== sort);
    list.forEach((o) => { const h = Math.abs(Math.sin(o.lon * 91.7 + o.lat * 47.3) * 43758.5) % 1, h2 = (h * 97.13) % 1, h3 = (h * 641.7) % 1; pts.push({ sort, k: k || o.k, id: o.id, x: mx(o.lon), y: my(o.lat), n: o.w || 1, h, h2, h3, v: (h * 5) | 0, sp: !!o.sp, home: o.home && [mx(o.home.lon), my(o.home.lat)], born: calm ? 0 : 300 + (58.5 - o.lat) * 90 + h2 * 1500, f: 0 }); });
    pts.forEach((p) => { let n = 0; for (const q of pts) if (q !== p && Math.abs(q.x - p.x) < 0.0009 && Math.abs(q.y - p.y) < 0.0009) n += q.sort === "witch" ? (p.sort === "witch" ? 0.5 : 0) : p.sort === "witch" ? 0 : q.sort === "crop" ? 0.35 : 1; p.c = n; }); pts.sort((a, b) => (a.sort === "place") - (b.sort === "place")); crowd(); kick();
  }
  /* With the whole country on the screen the lights lie on top of each other, and all that light added together burned out to white (James, 27 December 2026).
     So each light knows how crowded it is, by the kinds that are showing, and when the map is zoomed right out it draws in and dims by that much. From zoom 6.6 inwards nothing is changed. */
  /* Another island can be one town's worth of places, which burn together from much closer in (James, 1 January 2027, of Chigasaki: "This shouldn't be burning out"). Its own map says where the same rule starts and stops, and how near counts as crowded (ISLE.crowd, from tools/visit.py) */
  const [FAR0, FAR1, REACH, MORE_, LOW_] = opt.crowd || (window.ISLE || {}).crowd || [5.2, 6.6, 0.0013, 1, 1], CROWD = { place: 1, pin: 0.6, anc: 0.35, crop: 0.12, cropf: 0.3, hollow: 0.3 }, kin = (p) => p.sort === "place" ? p.k : p.sort;
  /* From far out every place is the same cold blue, most of them faint and a few bright, so that the map gets deeper and not more colourful as places are added, and the lines are the only other colour
     (James, 27 December 2026: "it looks more like a Christmas tree"). The colours of the kinds come through between these two zooms, or straight away when somebody taps a kind (see().tint). */
  const COLD0 = 5.9, COLD1 = 7.4; let tint = -1;
  /* two kinds keep their own light even from far out (James, the same evening): the hauntings, which are the brightest things on the map, and the strange places, as orange among the blue. [how much of its own colour, faintest, brightest] */
  const KEEP = { haunt: [1, 0.7, 1.3], strange: [0.9, 0.6, 1.1] };
  function crowd() {
    const cells = new Map(), key = (i, j) => i * 100003 + j, at = (v) => Math.floor(v / (REACH * 2));
    for (const p of pts) { p.near = {}; if (!CROWD[p.sort]) continue; const k = key(at(p.x), at(p.y)); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); }
    for (const p of pts) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of cells.get(key(at(p.x) + i, at(p.y) + j)) || []) { if (q === p) continue; const d = ((q.x - p.x) ** 2 + (q.y - p.y) ** 2) / (REACH * REACH); if (d < 4) p.near[kin(q)] = (p.near[kin(q)] || 0) + CROWD[q.sort] * Math.exp(-d); }
  }
  function lines(L) { leys = L.map((l) => ({ id: l.id, k: l.k, road: l.k === "road" || l.k === "path", p: l.ll.map((q) => [mx(q[0]), my(q[1])]), h: R() })); leys.forEach((l) => { let n = 0; l.f = l.p.map((q, i) => (n += i ? Math.hypot(q[0] - l.p[i - 1][0], q[1] - l.p[i - 1][1]) : 0)).map((x) => x / (n || 1)); });   /* every line goes through its own places (James, 28 December 2026). f: how far along each one is, so that a ley is still one thread and doesn't fade at every stop */
  if (fogs) fogs.activity(pts.filter((p) => p.sort === "place" || p.sort === "pin" || p.sort === "anc").map((p) => [p.x, p.y, p.sort === "place" ? 1 : 0.6]), leys.map((l) => l.p)); }
  /* the mist: big slow clouds that belong to the map, thickest where the hauntings are */
  const FOG = [[-1.6, 52.2, 3.3, 0], [0.7, 51.3, 2.6, 0], [-3.9, 50.8, 2.8, 0], [-3.6, 52.4, 2.8, 0], [-1.6, 54.3, 3, 0], [-3.4, 56, 3.1, 0], [-4.6, 57.6, 3.4, 0], [-7.2, 54.2, 3.1, 0], [-8.4, 52.4, 3.3, 0], [-6.4, 53.1, 2.4, 0], [-2.8, 59.2, 2.4, 0],
    [-5, 53.6, 4.4, 1], [2.6, 54.6, 5.4, 1], [-10.5, 55.6, 5.6, 1], [-6.5, 50, 5, 1], [-0.4, 58, 5, 1], [-11.5, 51.6, 4.6, 1]].map((f, i) => ({ x: mx(f[0]), y: my(f[1]), r: f[2] / 360 * 1.5, s: f[3], i }));

  function size() { D = Math.min(1.75, devicePixelRatio || 1); W = opt.box ? opt.box.clientWidth : innerWidth; H = opt.box ? opt.box.clientHeight : innerHeight; cv.width = W * D; cv.height = H * D; cv.style.width = W + "px"; cv.style.height = H + "px"; if (fogs) fogs.size(W, H); draw(performance.now()); }
  function aim() { const q = map.getCenter(), a = map.project(q); z = map.getZoom(); ws = 512 * Math.pow(2, z); ox = a.x - mx(q.lng) * ws; oy = a.y - my(q.lat) * ws; }
  const X = (p) => p.x * ws + ox, Y = (p) => p.y * ws + oy;
  const put = (im, x, y, r, a) => { if (a < 0.004) return; c.globalAlpha = a > 1 ? 1 : a; c.drawImage(im, x - r, y - r, r * 2, r * 2); };
  function turn(im, x, y, r, a, w) { if (a < 0.004) return; c.globalAlpha = a > 1 ? 1 : a; const s = Math.sin(w) * D, k = Math.cos(w) * D; c.setTransform(k, s, -s, k, x * D, y * D); c.drawImage(im, -r, -r, r * 2, r * 2); c.setTransform(D, 0, 0, D, 0, 0); }

  function draw(now) {
    const t = calm ? 9000 : now - t0, sec = t / 1000, see = opt.see(); aim();
    c.setTransform(D, 0, 0, D, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, W, H); c.globalCompositeOperation = "lighter";
    const near = clamp((z - 4.4) / 6, 0, 1), rise = clamp(t / 2600, 0, 1);

    /* mist */
    if (fogs && fogs.ok) fogs.draw(now, sec, ws, ox, oy, z, see.glow, rise); else for (const f of FOG) { if (!f.s && !see.glow) continue; const r = f.r * ws * (1 + Math.sin(sec / 9 + f.i * 1.7) * 0.07), x = X(f) + Math.sin(sec / 13 + f.i * 2.1) * r * 0.1, y = Y(f) + Math.cos(sec / 17 + f.i) * r * 0.07; if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) continue;
      const a = (f.s ? 0.55 : 1) * (0.78 + Math.sin(sec / 7 + f.i * 2.3) * 0.2) * rise * clamp(1 - Math.max(0, z - 6) * 0.2, 0.18, 1), S2 = f.s ? SEA : MIST; turn(S2[f.i % 3], x, y, r, a, sec / 70 * (f.i % 2 ? 1 : -1) + f.i); turn(S2[(f.i + 1) % 3], x + r * 0.18, y - r * 0.08, r * 0.8, a * 0.7, -sec / 55 + f.i * 2); }

    /* ley lines: a thread of light that is brighter in some places than others, and the bright places move */
    if (opt.clip) { c.save(); c.beginPath(); for (const r of opt.clip()) r.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.clip(); }
    if (see.ley || see.road) for (const l of leys) { if (l.road ? !see.road : !see.ley) continue; const on = selLey === l.id, dim = selLey && !on ? 0.35 : 1, k = l.road ? "road" : l.k === "built" ? "bone" : "stones", B = l.road ? 2.1 : 1.7;   /* how strong: James, 24 December, about 30% up, and the purple more, because the mist swallows it */
      for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1], b = l.p[i], x0 = a[0] * ws + ox, y0 = a[1] * ws + oy, x1 = b[0] * ws + ox, y1 = b[1] * ws + oy; if (Math.max(x0, x1) < -40 || Math.min(x0, x1) > W + 40 || Math.max(y0, y1) < -40 || Math.min(y0, y1) > H + 40) continue;
        const far = see.leyOnly ? 1.3 : 0.62 + 0.38 * clamp((z - 5.2) / 2.2, 0, 1), long = l.id === "apollo" && !on ? 0.55 : 1, lit = on ? 1 : far * long;
        const g = c.createLinearGradient(x0, y0, x1, y1); for (let q = 0; q <= 14; q++) { const v = q / 14, u = l.road ? v : l.f[i - 1] + (l.f[i] - l.f[i - 1]) * v, e = Math.sin(u * Math.PI), s = 0.5 + 0.5 * Math.sin(u * 13 - sec * 0.55 + l.h * 40) * Math.sin(u * 5 + sec * 0.23 + l.h * 9); g.addColorStop(v, rgba(k, Math.min(1, B * (0.13 + 0.5 * s * s) * (0.12 + 0.88 * e)))); }
        c.strokeStyle = g; c.lineCap = "round"; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.globalAlpha = 0.16 * rise * dim * lit * (on ? 2.4 : 1); c.lineWidth = 7 + near * 5; c.stroke(); c.globalAlpha = 0.3 * rise * dim * lit * (on ? 2 : 1); c.lineWidth = 2.6 + near * 2; c.stroke(); c.globalAlpha = (on ? 1 : 0.8) * rise * dim * Math.max(lit, 0.7); c.lineWidth = on ? 2.4 : 1.1; c.stroke(); } }
    for (const r of runs) { const l = r.l, p = (t - r.t) / r.d; if (p > 1 || p < 0) continue; for (let k = 0; k < 9; k++) { const u = clamp(r.back ? 1 - p + k * 0.012 : p - k * 0.012, 0, 1), n = Math.max(1, l.f.findIndex((f) => f >= u)), a = l.p[n - 1], b = l.p[n], w = (u - l.f[n - 1]) / (l.f[n] - l.f[n - 1] || 1), x = (a[0] + (b[0] - a[0]) * w) * ws + ox, y = (a[1] + (b[1] - a[1]) * w) * ws + oy; put(CORE.stones, x, y, (k ? 4.5 : 8) - k * 0.35, (1 - k / 9) * 0.7 * Math.sin(Math.PI * p)); } }

    if (opt.clip) c.restore();
    /* the lights */
    const want = see.tint ? 1 : clamp((z - COLD0) / (COLD1 - COLD0), 0, 1); tint = tint < 0 || calm || Math.abs(want - tint) < 0.01 ? want : tint + (want - tint) * 0.12;
    const cr = 4.9 + near * 9, hr = 19 + near * 36, far = clamp((FAR1 - z) / (FAR1 - FAR0), 0, 1), shows = { haunt: see.place && see.haunt, stones: see.place && see.stones, strange: see.place && see.strange, folk: see.place && see.folk, pin: see.pin, anc: see.anc, crop: see.crop, cropf: see.cropf, hollow: see.hollow };
    for (const p of pts) { const on = p.sort === "ghost" ? see.place && see.haunt : see[p.sort] && (p.sort !== "place" || see[p.k]); p.f += ((on ? see.quiet || 1 : 0) - p.f) * (calm || moving ? 1 : 0.09); if (p.f < 0.01) continue;
      const wx = Math.sin(sec * (0.35 + p.h * 0.4) + p.h2 * TAU) * (1 + near * 1.6), wy = Math.cos(sec * (0.3 + p.h3 * 0.4) + p.h * TAU) * (1 + near * 1.6), from = p.home && z < PART[1] ? Math.max(0, 1 - (z - PART[0]) / (PART[1] - PART[0])) : 0, x = X(p) + wx + (from ? (p.home[0] - p.x) * ws * from : 0), y = Y(p) + wy + (from ? (p.home[1] - p.y) * ws * from : 0); p.sx = x; p.sy = y; if (x < -60 || x > W + 60 || y < -60 || y > H + 60) { p.off = true; continue; } p.off = false;
      const b = clamp((t - p.born) / 1100, 0, 1); if (!b) continue; const flash = b < 1 ? Math.sin(b * Math.PI) * 0.8 : 0;
      const Q = SORT[p.sort], thin = 1 - Math.min(0.8, (p.c || 0) * 0.075) * (1 - near * 0.8), big = p.sort === "crop" || p.sort === "witch" ? 1 + Math.min(1.2, Math.sqrt(p.n) * 0.12) : 1;
      /* breathing: slow, uneven, and out of step with its neighbours. The strange places gutter a little, like a candle. */
      let br = 0.72 + 0.2 * Math.sin(sec * (0.55 + p.h * 0.7) + p.h2 * TAU) + 0.12 * Math.sin(sec * (1.3 + p.h3) + p.h * 30); if (p.k === "strange") br += 0.1 * Math.sin(sec * 7.3 + p.h * 50) * Math.sin(sec * 2.9 + p.h2 * 20); if (p.k === "stones") br = 0.8 + 0.16 * Math.sin(sec * (0.3 + p.h * 0.25) + p.h2 * TAU);
      if (p.hit) { const q = (t - p.hit) / 1500; if (q < 1) br += (1 - q) * (1 - q) * 0.9; else p.hit = 0; }
      const mine = sel && p.sort === "place" && p.id === sel, dim = (sel || spot) && !mine ? 0.5 : 1, apart = p.sp || p.sort === "ghost" ? clamp((z - PART[0]) / (PART[1] - PART[0]), 0, 1) : 0, a = Q[2] * p.f * (p.sort === "ghost" ? apart : 1 - apart * 0.9) * b * dim * (p.sort === "crop" ? (see.cropOnly ? 2.1 : z < 9 ? 0.6 : 0.85) : p.sort === "witch" ? (see.witchOnly ? 0.8 : 0.13) : 1); if (mine) br += 0.5;
      let m = 0; if (far && !mine) for (const k in p.near) if (shows[k]) m += p.near[k]; m = p.m = p.m === undefined || calm || moving ? m : p.m + (m - p.m) * 0.09;
      const less = (k, low) => 1 - far * (1 - Math.max(low * LOW_, 1 / (1 + k * MORE_ * m))), dimH = less(0.07, 0.36), dimC = less(0.02, 0.66), smallH = less(0.006, 0.94), smallC = less(0.035, 0.74);
      const own = mine || (FT && p.id === FT.id && p.sort === "place") ? 1 : Math.max(tint, KEEP[p.k] ? KEEP[p.k][0] : 0), lift = KEEP[p.k] && !mine ? 1 + (KEEP[p.k][1] + p.h3 * p.h3 * (KEEP[p.k][2] - KEEP[p.k][1]) - 1) * (1 - tint) : 1, vary = p.h3 > 0.86 ? 1.25 : 0.3 + p.h3 * 0.45;   /* own: how much of its own colour it shows */
      const rh = hr * Q[1] * big * (0.82 + br * 0.28) * (mine ? 1.5 : 1) * smallH;
      if (p.sort !== "crop" || z > 9) { const A = a * (0.5 + 0.42 * br) * (see.glow || mine ? 1 : 0.35) * thin * dimH, w = p.h * TAU + sec * (p.h2 - 0.5) * 0.35; turn(HALO.cold[p.v], x, y, rh, A * (1 - own) * vary * 0.8, w); turn(HALO[p.k][p.v], x, y, rh, A * own * lift, w); }
      if (FT && p.sort === "place" && p.id === FT.id) { const s = 0.5 + 0.5 * Math.sin(sec * 0.42); turn(SNOWH[p.v], x, y, rh * (1.9 + 0.5 * s), a * (0.34 + 0.3 * s), sec * 0.12); put(RING.bone, x, y, rh * (0.75 + 0.12 * s), a * (0.1 + 0.12 * s)); }
      if ((p.sort === "crop" || p.sort === "cropf") && z > 7.4) turn(SWIRL[(p.h2 * 6) | 0], x, y, (5 + near * 11) * big * (0.75 + p.h3 * 0.55) * (0.95 + 0.06 * br), a * (0.75 + 0.5 * br) * clamp((z - 7.4) / 1.2, 0, 1), p.h * TAU + sec * (p.h - 0.5) * 0.25);
      { const r = cr * Q[0] * big * (0.86 + br * 0.2 + flash * 0.7) * (mine ? 1.35 : 1) * smallC, A = a * (0.62 + 0.42 * br + flash) * (0.3 + 0.7 * thin) * dimC; put(CORE.cold, x, y, r * (0.55 + vary * 0.4), A * (1 - own) * vary); put(CORE[p.k], x, y, r * (0.5 + lift * 0.5), A * own * lift); }
      if (p.sort === "place" && p.k === "strange" && !calm && !moving && embers.length < 70 && R() < 0.0035 * (1 + near * 5)) embers.push({ p, x: (R() - 0.5) * 4, t, d: 1800 + R() * 1900, s: (R() - 0.5) * 14, u: 12 + R() * 18 + near * 22, w: R() * TAU });
    }
    /* a trail: three threads that wander round each other from stop to stop, thick in some places and thin in others, and never quite still */
    if (trail.length > 1) { c.lineCap = "round"; c.lineJoin = "round"; const A = calm ? 0 : sec;
      for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], ax = X(a), ay = Y(a), dx = X(b) - ax, dy = Y(b) - ay, L = Math.hypot(dx, dy); if (L < 2) continue; const nx = -dy / L, ny = dx / L, h = (Math.abs(Math.sin(a.x * 9173 + b.y * 4099)) * 437.5) % 1, bow = (h - 0.5) * Math.min(L * 0.22, 46), n = Math.max(8, Math.min(90, Math.round(L / 7))), amp = Math.min(9, L * 0.06);
        for (let k = 0; k < 3; k++) { const pt = []; for (let q = 0; q <= n; q++) { const u = q / n, e = Math.sin(u * Math.PI), w = L / 60; const o = bow * e + (Math.sin(u * w * 2.1 + h * 30 + k * 2.1 + A * 0.22) + 0.6 * Math.sin(u * w * 4.7 - h * 17 + k * 4.4 - A * 0.31) + 0.35 * Math.sin(u * w * 9.3 + k * 7 + h * 50)) * amp * (k ? 0.75 : 0.42) * Math.min(1, e * 2.6); pt.push([ax + dx * u + nx * o, ay + dy * u + ny * o]); }
          if (Math.max(ax, ax + dx) < -80 || Math.min(ax, ax + dx) > W + 80 || Math.max(ay, ay + dy) < -80 || Math.min(ay, ay + dy) > H + 80) continue;
          if (!k) { c.strokeStyle = rgba("trail", 1); c.globalAlpha = 0.2 * rise; c.lineWidth = 11; c.beginPath(); pt.forEach((p, q) => q ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
          for (let q = 1; q <= n; q++) { const u = q / n, v = 0.5 + 0.5 * Math.sin(u * L / 23 + h * 40 + k * 3 - A * 0.5) * Math.sin(u * L / 61 + k * 5 + A * 0.13); c.strokeStyle = rgba("trail", 1); c.globalAlpha = (k ? 0.3 + 0.45 * v : 0.8 + 0.2 * v) * rise; c.lineWidth = k ? 0.8 + 1.5 * v : 2.1 + 2.7 * v; c.beginPath(); c.moveTo(pt[q - 1][0], pt[q - 1][1]); c.lineTo(pt[q][0], pt[q][1]); c.stroke(); } } } }
    if (spot) { const x = X(spot), y = Y(spot), q = (sec % 2.6) / 2.6; put(CORE.bone, x, y, 13, 0.7); put(RING.bone, x, y, 16 + q * 26, (1 - q) * 0.75); }
    if (sel && !calm) { const p = pts.find((o) => o.sort === "place" && o.id === sel); if (p && !p.off) { const q = (sec % 2.8) / 2.8; put(RING[p.k], p.sx, p.sy, 14 + q * 34, (1 - q) * 0.7); } }
    if (flakes.length) snowAll(sec, near, true, 1 - far * 0.45);
    if (opt.shapes) opt.shapes(c, (lon, lat) => [mx(lon) * ws + ox, my(lat) * ws + oy], { W, H });   /* Secret geometry, over everything: js/shapes.js */
    if (calm) return;

    embers = embers.filter((e) => { const p = (t - e.t) / e.d; if (p >= 1) return false; if (!e.p.off && e.p.f > 0.5) { const x = e.p.sx + e.x + e.s * p + Math.sin(p * 9 + e.w) * 2.4, y = e.p.sy - e.u * p; put(CORE.strange, x, y, 2.5 * (1 - p * 0.5), Math.sin(Math.PI * Math.min(1, p * 1.3)) * 0.9 * (1 - p * 0.4)); } return true; });
    rings = rings.filter((r) => { const p = (t - r.t) / 1900; if (p >= 1) return false; if (!r.p.off) { const e = 1 - Math.pow(1 - p, 2.4); put(RING[tint > 0.5 || KEEP[r.p.k] ? r.p.k : "cold"], r.p.sx, r.p.sy, 6 + e * (r.big ? 34 : 20), (1 - p) * (1 - p) * (r.big ? 0.75 : 0.45)); } return true; });
    /* wisps: they leave one haunting, wander, and settle on another */
    wisps = wisps.filter((w) => { const p = (t - w.t) / w.d; if (p >= 1) { w.b.hit = t; rings.push({ p: w.b, t }); return false; } const A = w.a, B = w.b, dx = X(B) - X(A), dy = Y(B) - Y(A), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      for (let k = 0; k < 11; k++) { const u = Math.max(0, e - k * 0.021), s = Math.sin(u * Math.PI), wob = Math.sin(u * 11 + w.h * 9) * 0.05 * s, x = X(A) + dx * u - dy * (w.c * s + wob), y = Y(A) + dy * u + dx * (w.c * s + wob); put(CORE.haunt, x, y, k ? 4.6 - k * 0.3 : 7.5, (1 - k / 11) * 0.72 * Math.min(1, Math.sin(Math.PI * p) * 2)); } return true; });
    runs = runs.filter((r) => t - r.t < r.d);
    if (moving) return;
    const vis = (f) => pts.filter((p) => !p.off && p.f > 0.9 && t > p.born + 1200 && f(p));
    if (t > nextWisp) { nextWisp = t + 500 + R() * 1100; const v = vis((p) => p.k === "haunt" && p.sort !== "crop"); if (v.length > 3 && wisps.length < 6) { const a = v[(R() * v.length) | 0], o = v.filter((p) => { const d = Math.hypot(p.sx - a.sx, p.sy - a.sy); return d > 28 && d < 170; }); if (o.length) { const b = o[(R() * o.length) | 0]; wisps.push({ a, b, t, d: 1700 + R() * 1700, c: (R() - 0.5) * 0.6, h: R() }); a.hit = t; } } }
    if (t > nextPing) { nextPing = t + 1500 + R() * 2300; const v = vis((p) => p.sort === "place"); if (v.length) { const p = v[(R() * v.length) | 0]; p.hit = t; rings.push({ p, t, big: true }); } }
    if (see.ley && t > nextRun) { nextRun = t + 1500 + R() * 2400; const v = leys.filter((l) => l.k !== "built" && !l.road && Math.hypot((l.p[0][0] - l.p[l.p.length - 1][0]) * ws, (l.p[0][1] - l.p[l.p.length - 1][1]) * ws) > 30); if (v.length) { const l = v[(R() * v.length) | 0]; runs.push({ l, t, d: 2600 + R() * 2600, back: R() < 0.5 }); } }
  }

  /* While the map is moving, the light is drawn in the same frame as the map so that nothing slides. At rest it runs by itself, and the map underneath doesn't have to redraw. */
  /* under the title sheet it's blurred and mostly hidden, and every picture drawn there has the whole screen blurred again, just as the map is loading. So it's drawn a few times a second until the sheet goes (James, 1 January 2027, 14:47: opened from his home screen, "everything was lagging, sound, graphics") */
  const sheet = document.getElementById("cover"), under = () => sheet && !window.HI_OPENED && sheet.isConnected;
  function frame(n) { raf = 0; if (document.hidden || calm) return; raf = requestAnimationFrame(frame); if (moving || n - last < (under() ? 140 : 30)) return; if (opt.covered()) return; last = n; draw(n); }
  function kick() { if (calm) { requestAnimationFrame(() => draw(performance.now())); return; } if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
  map.on("movestart", () => { moving = true; }); map.on("moveend", () => { moving = false; kick(); }); map.on("render", () => { if (moving || calm) draw(performance.now()); });
  addEventListener("resize", size); document.addEventListener("visibilitychange", kick); size(); kick();
  /* somebody has come for one place: no slow opening */
  return { size, ready() { t0 -= 9000; }, add, lines, trail(S) { trail = (S || []).map((p) => ({ x: mx(p.lon), y: my(p.lat) })); kick(); }, select(p, l) { sel = p || null; selLey = l || null; kick(); }, spot(q) { spot = q ? { x: mx(q.lon), y: my(q.lat) } : null; kick(); }, refresh: kick, stats: () => ({ wisps: wisps.length, embers: embers.length, rings: rings.length, runs: runs.length, pts: pts.length }), time(n) { for (let i = 0; i < n; i++) draw(performance.now()); } };
};

/* The ground under it all: OpenFreeMap's dark map, recoloured, with moonlight on the coast. The main map and the county pages use the same one. */
window.Ground = function (style) {
  for (const l of style.layers) {
    const p = (l.paint = l.paint || {}), id = l.id;
    if (l.type === "background") p["background-color"] = "#101917";
    else if (l.type === "fill") {
      if (/water/.test(id)) p["fill-color"] = "#04080b";
      else if (/wood|park|landcover/.test(id)) { p["fill-color"] = "#141c18"; p["fill-opacity"] = 0.7; }
      else if (/building/.test(id)) p["fill-color"] = "#1a201d";
      else if (/residential/.test(id)) p["fill-color"] = "#151b18";
    } else if (l.type === "line") {
      if (/waterway/.test(id)) p["line-color"] = "#04080b";
      else if (/motorway/.test(id)) p["line-color"] = /casing/.test(id) ? "#0d100f" : "#3b4741";
      else if (/highway|road/.test(id)) p["line-color"] = /casing/.test(id) ? "#0d100f" : "#28312d";
      else if (/railway/.test(id)) p["line-color"] = "#1d2421";
      else if (/boundary/.test(id)) (l.layout = l.layout || {}).visibility = "none";
    } else if (l.type === "symbol") {
      p["text-color"] = /city|country|state/.test(id) ? "#b8b3a2" : "#7f7c70";
      p["text-halo-color"] = "#0d100f"; p["text-halo-width"] = 1.2;
    }
  }
  for (const l of style.layers) {
    const p = l.paint, id = l.id;
    if (l.type === "line" && !/waterway|boundary/.test(id)) p["line-opacity"] = ["interpolate", ["linear"], ["zoom"], 6.2, 0, 8, 1];
    if (l.type === "symbol") { if (/country|state|continent/.test(id)) (l.layout = l.layout || {}).visibility = "none"; else p["text-opacity"] = ["interpolate", ["linear"], ["zoom"], 5.4, 0, 6.4, 0.85]; }
  }
  /* Nothing is fetched before it can be seen (James, 29 December 2026: "make everything load faster"). No name from the map shows further out than 5.4, so none is asked for there, which was ten files of lettering. The towns ask for a dot that the map's
     own sheet of icons hasn't got, and all that was ever used from that sheet, 116 KB of it, is the arrow on a one-way street: Arrow(map) brings that by itself */
  for (const l of style.layers) if (l.type === "symbol") { l.minzoom = Math.max(l.minzoom || 0, 5.4); if (l.layout && /circle-11/.test(JSON.stringify(l.layout["icon-image"] || ""))) delete l.layout["icon-image"]; }
  delete style.sprite;
  /* and names in our own letters only: the others brought nine more files of lettering, for countries that are off this map */
  for (const l of style.layers) if (l.layout && Array.isArray(l.layout["text-field"]) && l.layout["text-field"][0] === "case") { if (document.documentElement.lang === "ja") l.layout["text-field"] = ["coalesce", ["get", "name:ja"], ["get", "name:latin"], ["get", "name"]]; else l.layout["text-field"][2] = ["get", "name:latin"]; }   /* the Japanese pages: the phone draws those letters itself */
  /* moonlight on the coast */
  { const wi = style.layers.findIndex((l) => l.type === "fill" && l["source-layer"] === "water"); if (wi >= 0) { const w = style.layers[wi], base = { type: "line", source: w.source, "source-layer": "water", filter: ["match", ["get", "class"], ["ocean", "sea"], true, false] };
    style.layers.splice(wi + 1, 0, Object.assign({}, base, { id: "coast-glow", paint: { "line-color": "#3f7f80", "line-width": ["interpolate", ["linear"], ["zoom"], 4, 5, 10, 16], "line-blur": ["interpolate", ["linear"], ["zoom"], 4, 5, 10, 14], "line-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0.5, 8, 0.2, 11, 0.1] } }), Object.assign({}, base, { id: "coast", paint: { "line-color": "#7fb3ae", "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.6, 10, 1.2], "line-blur": 0.8, "line-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0.4, 9, 0.25] } })); } }
  };

/* the arrow for one-way streets, when somebody has come close enough to see one */
window.Arrow = function (map) {
  let asked = false; map.on("styleimagemissing", (e) => { if (e.id !== "oneway" || asked) return; asked = true; map.loadImage("img/map-oneway.png").then((r) => { if (!map.hasImage("oneway")) map.addImage("oneway", r.data, { pixelRatio: 2 }); }).catch(() => { asked = false; }); });
};
