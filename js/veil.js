/* The Haunted Isles: the camera test (veil.html). Draws the ley lines, old roads, shapes and places over what the phone's camera sees, with the ground under them as motes of light (js/veil-ground.js),
   and looks for shapes in the picture (js/veil-scan.js). James tried the first one on 28 December 2026: "It worked really well", but "it's lacking in magic".
   The camera's picture never leaves the phone. The heights of the ground are asked for by the square mile or so, from a public map.

   How it knows where the camera points. A phone gives two readings. One is steady but doesn't know where north is (deviceorientation: alpha starts anywhere).
   The other knows north but wanders (webkitCompassHeading on an iPhone, deviceorientationabsolute on Android). So the picture turns with the steady one,
   and the compass only corrects it slowly. Once somebody has lined the picture up by hand, the compass is left out until they ask for it back.

   For checking on a computer: veil.html?at=51.3217,0.3728&face=91&tilt=-4   and &figures=1 for the numbers */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), RAD = Math.PI / 180, MI = 1609.344, TAU = Math.PI * 2;
  const wrap = (a) => ((a + 540) % 360 + 360) % 360 - 180, turn = (a) => ((a % 360) + 360) % 360;
  const cv = $("#see"), c = cv.getContext("2d"), wd = $("#words").getContext("2d"), cam = $("#cam"), Q = new URLSearchParams(location.search);
  const COL = { haunt: "150,226,214", folk: "104,158,235", strange: "255,142,82", stones: "236,200,104", ley: "255,214,120", road: "206,170,252", shape: "214,228,248", trail: "178,232,206", old: "232,214,178", crop: "240,208,110", sun: "255,196,96" };
  /* what is switched on. It is remembered on the phone */
  const LAY = { own: 0, places: 1, ley: 1, road: 1, trail: 1, old: 0, crop: 0, sky: 1 }; try { Object.assign(LAY, JSON.parse(localStorage.getItem("hi-veil-layers"))); } catch (e) { /* private window */ }
  let WAYS = [], waysFor = null, OLD = [], oldAt = null, CROPS = null, SUNS = [], sunsFor = "";
  const land = Ground($("#ground")), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const S = { me: null, near: 0, acc: null, fake: false, far: 10, fov: 60, zoom: 1, up: 30, hand: 0, held: false, look: { az: 0, el: -4 }, on: false };
  let DATA = null, LINES = [], LIGHTS = [], HERE = [], HIT = [], LHIT = [], close = null, sel = null, scan = null, lastKind = [], aim = null, walking = 0, paced = false, W = 0, H = 0, D = 1, watch = 0, stream = null, lock = null, began = 0;

  /* ---------- sums on the globe ---------- */
  /* metres east and north of where they're standing, by true direction and distance, so that a place a long way off still lies the right way */
  function lay(lon, lat) {
    const a = S.me.lat * RAD, b = lat * RAD, l = (lon - S.me.lon) * RAD, s = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(l / 2) ** 2;
    const d = 2 * 6371008.8 * Math.asin(Math.sqrt(s)), z = Math.atan2(Math.sin(l) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(l));
    return { e: d * Math.sin(z), n: d * Math.cos(z), d, az: turn(z / RAD) };
  }
  /* how far magnetic north is from true north, east positive: a curve fitted to the World Magnetic Model 2025 for the start of 2027, within 0.05 of a degree over these islands. 1.4 at Coldrum, -2.2 in Galway */
  const decl = (la, lo) => { const y = la - 54, x = lo + 3; return 0.02793 - 0.10684 * y + 0.37137 * x + 0.01136 * x * y - 0.00238 * x * x - 0.00242 * y * y; };

  /* ---------- which way the camera points ---------- */
  const qe = (al, be, ga) => { const a = al * RAD / 2, b = be * RAD / 2, g = ga * RAD / 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g); return [ca * cb * cg - sa * sb * sg, ca * sb * cg - sa * cb * sg, ca * cb * sg + sa * sb * cg, sa * cb * cg + ca * sb * sg]; };
  /* the phone's own right, up and outward-from-the-back, as east, north, up */
  function axes(q) {
    const [w, x, y, z] = q;
    return { r: [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], u: [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], f: [-2 * (x * z + y * w), -2 * (y * z - x * w), -(1 - 2 * (x * x + y * y))] };
  }
  /* the direction of the camera, or of the top of the phone if the camera is looking at the ground or the sky */
  const facing = (A) => { const flat = Math.hypot(A.f[0], A.f[1]) < 0.35, v = flat ? (A.f[2] < 0 ? A.u : A.u.map((x) => -x)) : A.f; return turn(Math.atan2(v[0], v[1]) / RAD); };
  const M = { q: null, last: 0, off: null, t: 0, first: 0, raw: null, acc: null, seen: 0, bad: false };
  function steady(e) {
    if (e.alpha == null || e.beta == null) return;
    const q = qe(e.alpha, e.beta, e.gamma), now = performance.now(), dt = Math.min(200, now - (M.last || now)); M.last = now; M.seen = now;
    if (!M.q) M.q = q; else { /* a very light smoothing, about a twentieth of a second, so that it doesn't lag behind the hand */
      const k = 1 - Math.exp(-dt / 50), s = M.q[0] * q[0] + M.q[1] * q[1] + M.q[2] * q[2] + M.q[3] * q[3] < 0 ? -1 : 1, m = M.q.map((v, i) => v + (s * q[i] - v) * k), L = Math.hypot(...m); M.q = m.map((v) => v / L);
    }
    if (typeof e.webkitCompassHeading === "number") {
      M.acc = e.webkitCompassAccuracy; M.bad = M.acc < 0; if (M.bad) return;
      const A = axes(q), side = Math.abs(A.r[2]), sure = side < 0.42 && A.f[2] < -0.03;   /* held upright and not looking up: every way of reading the compass agrees */
      if (side < 0.7) learn(e.webkitCompassHeading, facing(A), sure);
    } else if (e.absolute === true && !M.abs) learn(facing(axes(q)), facing(axes(q)), true);
  }
  function absolute(e) { if (e.alpha == null) return; M.abs = true; const A = axes(qe(e.alpha, e.beta, e.gamma)); if (M.q && Math.abs(A.r[2]) < 0.9) { M.b = facing(A); learn(M.b, facing(axes(M.q)), true); } }
  /* heading: what the compass says, from magnetic north. base: the same direction by the steady reading */
  function learn(heading, base, sure) {
    const now = performance.now(), h = heading + (S.me ? decl(S.me.lat, S.me.lon) : 1.4); let want = wrap(h - base);
    if (M.off == null) { if (!sure && now - began < 4000) return; M.off = want; M.first = M.t = now; }
    if (!sure && Math.abs(wrap(want - M.off)) > 90) want = wrap(want + 180);   /* tipped back, the compass can turn right round */
    M.raw = turn(base + want); const dt = Math.min(500, now - M.t); M.t = now;
    if (S.held) { M.gap = wrap(want - M.off - S.hand); return; }
    const d = wrap(want - M.off), age = now - M.first, slow = age < 3000 ? 600 : Math.abs(d) > 20 ? 1500 : 6000;
    M.off = wrap(M.off + d * (1 - Math.exp(-dt / slow)) * (sure ? 1 : 0.3));
  }
  const live = () => M.q && M.off != null && !S.fake;
  /* right, up and forward for the screen, whichever way round the phone is held */
  function view() {
    if (live()) {
      const A = axes(M.q), t = (M.off + S.hand) * RAD, C = Math.cos(t), N = Math.sin(t), spin = (v) => [v[0] * C + v[1] * N, v[1] * C - v[0] * N, v[2]];
      const o = ((screen.orientation && screen.orientation.angle != null ? screen.orientation.angle : window.orientation) || 0) * RAD, co = Math.cos(o), so = Math.sin(o), r = spin(A.r), u = spin(A.u);
      return { r: r.map((x, i) => x * co - u[i] * so), u: u.map((x, i) => x * co + r[i] * so), f: spin(A.f) };
    }
    const a = S.look.az * RAD, e = S.look.el * RAD, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e);
    return { r: [ca, -sa, 0], u: [-sa * se, -ca * se, ce], f: [sa * ce, ca * ce, se] };
  }

  /* ---------- what there is to draw ---------- */
  const got = Promise.all(["guide", "ancient", "shapes", "ghosts"].map((f) => fetch("data/" + f + ".json").then((r) => { if (!r.ok) throw Error(f); return r.json(); }))).then(([g, a, s, w]) => { DATA = { g, a, s, w }; ready(); });
  got.catch(() => { $("#go").textContent = "The map didn't load"; say("The map didn't load. Check your signal, then open this page again."); });
  /* what a tap says about something, and where on the site it goes */
  const pic = (im, et) => (im ? { f: "img/" + im.f + "_t.jpg", p: im.p } : et ? { f: "img/" + et.f + ".jpg" } : null);
  const few = (t) => { let o = ""; for (const z of (t || "").split("\n\n")[0].match(/[^.!?]+[.!?]+["\u201d\u2019']?\s*/g) || [t || ""]) { if (o && (o + z).length > 210) break; o += z; } return o.trim(); };
  /* what is said about a hollow way. Nothing about how it was found (James, 28 December: "That ruins the sentiment of it"). And nothing that needs explaining: "the wording on the hollow way, particularly at the end, starts making gobbledygook" (James, 18:57) */
  const HOLLOW = ["Feet and hooves went along here for so many years that the ground gave way underneath them. The road sank, and the people on it sank with it, until they were walking below the fields.",
    "Nobody ever dug a road like this. It was trodden down a little every year by whoever had to use it, with their animals and their carts, and most of them have been dead for hundreds of years.",
    "It's called a hollow way because it has sunk. So many people and animals used it that they wore it down below the fields, and somebody walking along it could go from one end to the other without being seen."];
  /* the extra layers fetch or work out what they need when it is first wanted */
  function gather() {
    const f = land.fine(); if (!f) { WAYS = []; waysFor = null; } else if (f.a !== waysFor) { waysFor = f.a; WAYS = LAY.trail ? Layers.sunken(f.a, 768, f.m).map((w) => ({ ll: w.P.map(([x, y]) => f.ll(x, y)), long: w.long })) : []; if (!LAY.trail) waysFor = null; }
    const mi = Math.min(12, Math.max(3, S.far)), k = S.me.lat.toFixed(2) + S.me.lon.toFixed(2) + mi; if (LAY.old && oldAt !== k) { oldAt = k; Layers.protected(S.me.lat, S.me.lon, mi).then((o) => { OLD = o; lay_all(); }).catch(() => { oldAt = null; }); }
    if (LAY.crop && !CROPS) { CROPS = []; fetch("data/crops.json").then((r) => r.json()).then((d) => { CROPS = d.c.map((x) => ({ lon: x[0], lat: x[1], n: x[2], pl: x[3], d: x[5].map((y) => y[0]), href: "index.html#c-" + x[0] + "," + x[1] })).concat(d.f.map((x) => ({ lon: x[0], lat: x[1], n: x[2], pl: x[3], d: [x[4]], t: x[5], href: x[6], go: "Read the old account" }))); lay_all(); }).catch(() => { CROPS = null; }); }
    const u = k + land.level(); if (LAY.sky && sunsFor !== u) { sunsFor = u; SUNS = suns(); }
  }
  /* where the sun comes up and goes down on the old nights, over the real hills */
  function suns() {
    const g = S.me.lon < -5.4 && S.me.lat > 51.3 && S.me.lat < 55.5 || S.me.lat > 56 && S.me.lon < -4.6, y = new Date().getFullYear() + 1, out = [], when = (t) => new Date(t).toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour: "numeric", minute: "2-digit", hour12: true }).replace(":", ".").replace(/\s?(am|pm)/i, "").trim();
    for (const [n, m, d, w] of [["Midwinter", 12, 21, "the shortest day"], [g ? "Samhain" : "Halloween", 10, 31, "the night the dead come home"], ["Equinox", 3, 20, "when the day and the night are the same length"], [g ? "Beltane" : "May Day", 5, 1, "when summer comes in"], ["Midsummer", 6, 21, "the longest day"]]) for (const up of [true, false]) {
      const e = Layers.edge(Date.UTC(y, m - 1, d, 12), S.me.lat, S.me.lon, up, land.skyline); if (!e) continue; const a = e.az * RAD, h = e.alt * RAD; out.push({ name: n + (up ? " sunrise" : " sunset"), sun: true, k: "sun", v: [1e5 * Math.sin(a), 1e5 * Math.cos(a), 1e5 * Math.tan(h)], sub: d + " " + ["", "", "", "March", "", "May", "June", "", "", "", "October", "", "December"][m], id: "sun" + n + up, h: 0.4, pl: d + " " + ["", "", "", "March", "", "May", "June", "", "", "", "October", "", "December"][m] + ", " + w, text: () => (up ? "The sun comes up over the land just here, at about " : "The sun goes down behind the land just here, at about ") + when(e.t) + ". That's by the shape of the hills, and there may be trees in the way." });
    } return out;
  }
  function lay_all() {
    if (!DATA || !S.me) return; gather(); loom(); const { g, a, s } = DATA, R = S.far * MI, P = [], was = sel && sel.id; LINES = []; HERE = []; close = null;
    const add = (lon, lat, n, k, rank, info) => { const p = lay(lon, lat); if (p.d > R || P.some((q) => Math.hypot(q.e - p.e, q.n - p.n) < (rank ? 350 : 60))) return; P.push(Object.assign(p, { lon, lat, name: n, k, rank, z: land.at(p.e, p.n), h: (Math.abs(lon * 7919 + lat * 104729) % 1), id: k + n }, info)); };
    if (LAY.places) g.places.forEach((p) => add(p.lon, p.lat, p.n, p.k, 0, { gid: p.id, noled: !p.led, pl: p.pl, tag: p.tag, text: () => few(p.story || p.rec), im: () => pic(p.im, p.et), href: "places/" + p.u + "/" }));
    if (LAY.places) g.haunts.forEach((h) => add(h[0], h[1], h[2], "haunt", 0, { gid: h[6], pl: h[7], text: () => few(h[3]), im: () => pic(h[9], h[8]), href: "index.html#s-" + h[6] })); if (LAY.places) a.forEach((h) => add(h[0], h[1], h[2], "stones", 0, { pl: h[7], text: () => few(h[4]), im: () => pic(h[9], h[8]), href: "index.html#a-" + h[6] }));
    const line = (n, k, ll, info) => {
      const L = Object.assign({ n, name: n, line: true, k, runs: [], d: 1e12, id: k + n }, info); let run = [];
      for (let i = 1; i < ll.length; i++) {
        const [x0, y0] = ll[i - 1], [x1, y1] = ll[i], len = Math.max(1, Math.hypot((x1 - x0) * Math.cos(y0 * RAD), y1 - y0) * 111195);
        for (let m = 0; ;) {   /* short steps close by and long ones far off */
          const u = Math.min(1, m / len), p = lay(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u);
          if (p.d < L.d) { L.d = p.d; L.az = p.az; } if (p.d <= R) { p.z = land.at(p.e, p.n); run.push(p); } else if (run.length) { L.runs.push(run); run = []; }
          if (u >= 1) break; m += p.d > R ? Math.max(20, p.d - R) : Math.max(5, p.d * 0.07);
        }
      }
      if (run.length) L.runs.push(run); if (L.runs.length) LINES.push(L); if (k !== "shape" && k !== "trail" && (!close || L.d < close.d)) close = L;
    };
    const WHAT = { ley: "Ley line", long: "Ley line", sky: "Line to the sun", built: "Built in a line", road: "Old road", path: "Corpse road" };
    g.leys.forEach((l) => { const k = l.k === "road" || l.k === "path" ? "road" : "ley"; if (!LAY[k]) return; line(l.n, k, l.ll, { pl: (WHAT[l.k] || "") + (l.who ? (l.who.length < 60 ? ", " + l.who : "") : ""), text: () => few((l.story || [])[0] || l.note), href: "index.html#l-" + l.id }); l.ll.forEach((q, i) => l.m && l.m[i] && add(q[0], q[1], l.m[i].split(",")[0], k, 1, { pl: "On " + l.n.replace(/^The /, "the "), text: () => few(l.note), go: "Read about " + l.n.replace(/^The /, "the "), href: "index.html#l-" + l.id })); });
    const at = (o, mi, t) => [o[0] + mi * Math.sin(t) / (69.17 * Math.cos((o[1] + mi * Math.cos(t) / 138.1) * RAD)), o[1] + mi * Math.cos(t) / 69.05];
    if (LAY.ley) s.forEach((x) => { if (x.ley) return; const inf = { pl: "Seen by " + x.who + " " + x.when, text: () => x.tag + ".", href: "index.html#g-" + x.id }; if (x.ring) line(x.n, "shape", Array.from({ length: 121 }, (_, i) => at(x.ring.o, x.ring.mi, i / 120 * TAU)), inf); if (x.poly) line(x.n, "shape", x.poly.concat([x.poly[0]]), inf); (x.pts || []).forEach((p) => add(p.lon, p.lat, p.n, "shape", 1, { pl: "On " + x.n.replace(/^The /, "the "), text: () => x.tag + ".", go: "See the shape", href: "index.html#g-" + x.id })); });
    if (LAY.trail) WAYS.forEach((w, i) => { const n = Math.round(w.long / 0.9144 / 10) * 10; line("A hollow way", "trail", w.ll, { id: "way" + i, pl: "About " + n + " yards long", text: () => HOLLOW[Math.floor(w.long * 7) % HOLLOW.length] + " Not every hollow was a road, though, and this one may have been made by a stream. It may be on private land, so look for a footpath before you go down there." }); });
    LINES.forEach((L) => { L.runs.forEach((r) => { let s = 0; r.forEach((p, i) => { if (i) s += Math.hypot(p.e - r[i - 1].e, p.n - r[i - 1].n); p.s = s; }); r.end = Math.min(s * 0.3, L.k === "trail" ? 40 : 700); }); });   /* how much of each end a line fades away over */
    if (LAY.old) OLD.forEach((o) => add(o.lon, o.lat, o.n.length > 34 ? o.n.slice(0, 32).replace(/[\s,]+\S*$/, "") + "\u2026" : o.n, "old", 1, { id: "old" + o.id, pl: "Protected ancient site", tag: o.n.length > 34 ? o.n : "", go: "Read its record", href: "https://historicengland.org.uk/listing/the-list/list-entry/" + o.id }));
    if (LAY.crop && CROPS) CROPS.forEach((o) => add(o.lon, o.lat, o.n, "crop", 1, { id: "crop" + o.lon + o.lat, pl: (o.t ? "" : "Crop circle, ") + o.pl, text: () => (o.t ? few(o.t) : "One was found here on " + (o.d.length > 4 ? o.d.slice(0, 4).join(", ") + ", and on " + (o.d.length - 4) + " other days" : o.d.length > 1 ? o.d.slice(0, -1).join(", ") + " and " + o.d[o.d.length - 1] : o.d[0]) + "."), go: o.go, href: o.href }));
    LIGHTS = P.filter((p) => p.d > 200).sort((p, q) => p.d - q.d); HERE = P.filter((p) => p.d <= 200); if (was) sel = LIGHTS.concat(HERE, LINES).find((x) => x.id === was) || null;
  }
  land.on = () => S.on && lay_all();

  /* ---------- the few buildings that come through the veil ---------- js/veil-walls.js. At a big one each ghost has a spot of its own, by what the story says, and is found one at a time (James, 28 December, 21:45: "how do we handle two ghosts at broadly the same location"). On the map it's still one light */
  const BIG = {}; let big = null, MET = {};
  function loom() {
    const p = LAY.places && !(aim && aim.test) && !document.body.classList.contains("trying") ? DATA.g.places.filter((x) => x.wl).map((x) => ({ x, d: lay(x.lon, x.lat).d })).filter((q) => q.d < 4000).sort((a, b) => a.d - b.d)[0] : null, id = p ? p.x.id : null; if (id === (big && big.id)) return;
    if (!id) { big = null; land.walls(null); return; } if (BIG[id]) { if (BIG[id].parts) { big = BIG[id]; land.walls(big); } return; }
    BIG[id] = {}; fetch("data/walls/" + id + ".json").then((r) => { if (!r.ok) throw Error(id); return r.json(); }).then((d) => { BIG[id] = Object.assign(d, { id, p: p.x }); if (S.on && S.me) loom(); }).catch(() => { delete BIG[id]; });
  }
  /* where one of them is now. The drummer goes along the wall and back, at a slow walk, and stands a while at each end */
  function spot(s, t) {
    if (!s.go || calm) return { lon: s.ll[0], lat: s.ll[1], v: 0 }; if (!s.L) { s.L = [0]; s.go.forEach((q, i) => i && s.L.push(s.L[i - 1] + Math.hypot((q[0] - s.go[i - 1][0]) * Math.cos(q[1] * RAD), q[1] - s.go[i - 1][1]) * 111195)); }
    const T = s.L[s.L.length - 1], V = 0.55, stop_ = 7, leg = T / V + stop_, q = (t + 40) % (2 * leg), back = q > leg, w = Math.min(T, (back ? q - leg : q) * V), m = back ? T - w : w; let i = 1; while (i < s.L.length - 1 && s.L[i] < m) i++; const a = s.go[i - 1], b = s.go[i], f = Math.min(1, (m - s.L[i - 1]) / (s.L[i] - s.L[i - 1] || 1)), k = back ? -1 : 1, x = (b[0] - a[0]) * Math.cos(a[1] * RAD), y = b[1] - a[1], h = Math.hypot(x, y) || 1;
    return { lon: a[0] + (b[0] - a[0]) * f, lat: a[1] + (b[1] - a[1]) * f, v: w < T ? V : 0, dx: k * x / h, dy: k * y / h };
  }
  const one = (s) => Object.assign(goal(big.p), { sp: s, gk: s.gk, who: s.who, called: s.who, up: s.up || 0, lon: s.ll[0], lat: s.ll[1], id: "spot" + s.id, h: 0.3, pl: big.p.n + ", " + big.p.pl, tag: s.tag, after: s.after, text: () => s.text });
  /* the nearest of them that hasn't been met yet, or nothing */
  const other = () => (big && S.me ? big.spots.filter((s) => !MET[s.id] && !(aim && aim.sp === s)).map((s) => ({ s, d: lay(s.ll[0], s.ll[1]).d })).sort((a, b) => a.d - b.d).map((q) => q.s)[0] : null);
  /* and the next one round from the one they're going to, so that Nearest ghost goes through them all before it looks any further. One counts as met when they've stood by it */
  const after_ = () => { const L = big.spots, i = L.indexOf(aim.sp); return L.slice(i + 1).concat(L.slice(0, i)).find((s) => !MET[s.id]) || null; };
  /* the mouth of the tunnels, a couple of yards behind him: brick round a dark way in, with a little light a long way down it. It always faces whoever's looking */
  function mouth(to, px, l, ez, t) {
    const ue = l.e / l.d, un = l.n / l.d, e = l.e + ue * 2.2, n = l.n + un * 2.2, g = land.at(l.e, l.n), at = (x, z) => { const p = to(e + un * x, n - ue * x, g + z - ez); return p[2] > 0.6 ? px(p) : null; }, R = 1.75, low = 1.5, m = shot.F / l.d, dim = Math.min(1, (260 - l.d) / 120) * Math.min(1, (l.d - 5) / 5); const mid = at(0, 1.35), deep = at(0, 1.2); if (!mid) return;
    c.globalCompositeOperation = "source-over"; for (let i = 0; i < 3; i++) haze(...mid, m * 2.6, m * 2.5, "2,5,8", 0.5 * dim); c.globalCompositeOperation = "lighter"; haze(...deep, m * 1.7, m * 1.8, "255,176,96", (0.13 + 0.02 * Math.sin(t * 0.9)) * dim); haze(...deep, m * 0.6, m * 0.7, "255,206,140", (0.16 + 0.03 * Math.sin(t * 2.1)) * dim);
    for (const [k, w, a] of [[1, 0.42, 0.2], [1.2, 0.34, 0.1]]) { const N = 34; for (let i = 0; i <= N; i++) { const u = i / N, q = 0.7 + 0.3 * Math.sin(i * 2.9 + t * 0.35), L = low + Math.PI * R + low, s = u * L; let x, z; if (s < low) { x = -R; z = s; } else if (s > L - low) { x = R; z = L - s; } else { const b = Math.PI - (s - low) / R; x = R * Math.cos(b); z = low + R * Math.sin(b); } const p = at(x * k, z < low ? z : low + (z - low) * k); if (p) haze(...p, m * w, m * w, "176,206,214", a * q * dim * Math.min(1, z / 0.5 + 0.25)); } }
  }
  function haunted(to, px, V, t, ez) {
    if (!big) return; big.near = lay(big.p.lon, big.p.lat).d; if (big.near < 900) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const k = big.parts[0]; for (const q of k.ll) { const l = lay(...q), e = l.e - C_[0], n = l.n - C_[1], g = land.at(e, n); for (const z of [g, g + k.h + 4]) { const v = to(e, n, z - ez); if (v[2] < 1) continue; const [x, y] = px(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } big.span = [x0, y0, x1, y1]; }   /* no names written across the keep */
    if (aim && aim.gid === big.id && !aim.sp && !aim.test) { const s = other() || big.spots[0]; Object.assign(aim, one(s)); $("#aim b").textContent = aim.who; } if (aim && aim.sp) { const q = spot(aim.sp, t); aim.lon = q.lon; aim.lat = q.lat; aim.pace = q; }
    for (const s of big.spots) { const q = spot(s, t), l = from_(...(({ e, n }) => [e - C_[0], n - C_[1]])(lay(q.lon, q.lat))), g = land.at(l.e, l.n), v = to(l.e, l.n, g + (s.up || 0) - ez); if (l.d > 1500) continue;
      if (s.arch && l.d > 5 && l.d < 260) mouth(to, px, l, ez, t);
      if (s.gk === "drummer") drumming(l, V, !!q.v || calm); if ((aim && aim.sp === s) || v[2] < 1) continue; const [x, y] = px(v), h = Math.max(15, Math.min(H * 0.9, shot.F * 1.85 / l.d)); s.dim = (s.dim == null ? 1 : s.dim) + ((land.behind(l.e, l.n, g + (s.up || 0) + 1) ? 0.4 : 1) - (s.dim == null ? 1 : s.dim)) * 0.08; if (x < -90 || x > W + 90) continue;
      Ghosts.draw(c, s.gk, x, y, h, t + s.id.length * 9, 0.85 * s.dim, { seed: s.id.length, calm, rest: !q.v || !playing(performance.now() / 1000), base: s.gk === "drummer" ? 0.82 : 0.5, flip: !!q.v && q.dx * V.r[0] + q.dy * V.r[1] < 0, back: q.v && q.dx * V.f[0] + q.dy * V.f[1] > 0.3 }); HIT.push([x - Math.max(20, h * 0.3), y - Math.max(34, h), x + Math.max(20, h * 0.3), y + 8, Object.assign(one(s), l)]); }
  }

  /* ---------- being led to a place ---------- */
  const near_ = () => { if (aim.p0) return Math.max(0.4, Math.min(1, 1.12 - aim.d / 22)); const d = Math.max(aim.d, 1); return Math.max(0, Math.min(1, 1 - Math.log(d / 25) / Math.log(320))); };   /* nothing at 5 miles, everything at 25 yards */
  function lead(p) {
    aim = Object.assign({}, p, { there: false }); if (S.me) { const l = where(); Object.assign(aim, l); if (aim.d > S.far * MI) { $("#far").value = Math.min(100, Math.ceil(Math.log(aim.d / MI * 1.15) / Math.log(150) * 100)); far(); } }
    shut(); $("#aim b").textContent = aim.who || aim.name; if (aim.gid) delete GONE[aim.gid]; $("#aim").hidden = false; document.body.classList.add("aimed"); VeilSound.start();
  }
  /* ---------- a ghost of one's own ---------- veil.html?ghost=1. Made up, to see what one is like close to. It's put in the room by hand, and only this phone knows where: the place is never in the site's code or sent anywhere.
     Indoors a phone can be thirty yards out, so inside that it's taken to be in the room, a few steps off, in the direction it was put. */
  /* The things for trying it out are only on the test site: a ghost of one's own, and every ghost one by one (James, 28 December: "on the live one, you don't have all the test pieces"). The files are the same in both places, so the two can't drift apart */
  const TRIAL = !/(^|\.)thehauntedisles\.co\.uk$/.test(location.hostname);
  const OWN = Q.has("ghost"), STEPS = 5.5; let room = null; try { room = JSON.parse(localStorage.getItem("hi-own-ghost")); } catch (e) { /* private window */ } if (OWN || (room && LAY.ownSet === undefined)) LAY.own = 1; if (!TRIAL) LAY.own = OWN || room ? 1 : 0;   /* once there is one, it is there every time, whatever the link says */
  /* James, 28 December: "a kind of secret Easter egg... some interesting shade that lived here. It shouldn't appear on any map, but it should appear in the ghost finder, and when you tap on it, it should give you some more information". She's invented, and nothing here says which house. It's for showing people: Nearest ghost finds her at once, and if nobody presses it she turns up by herself after twenty seconds. The buttons that move her are only there with ?ghost=1, so that nobody else sees how it's done */
  const own = () => ({ lon: room.lon, lat: room.lat, name: "Somebody in the room", called: "Nan Tally", k: "haunt", rank: 0, own: true, id: "own", d: 1e6, az: 0, pl: "In this house", tag: "She kept this house when it was smaller, and she has never got used to the new rooms.", text: () => NAN });
  const NAN = "Nan Tally looked after this house for somebody else, when there were only four rooms to look after. Last thing every night she went round with a candle, counting the rooms under her breath, and when she got to four she knew that everybody was in and she could go to bed.\n\nThen she died, and the house was made bigger. She still goes round it at night, but the rooms aren\u2019t where she left them. She walks to where a door used to be, and stops, and tries another way. The count comes out wrong every time, so she goes back to the beginning and starts again.\n\nIf she stops near you, say good night to her and tell her that\u2019s everybody. It\u2019s all she wants to know, and she\u2019ll leave you alone until the next time she counts.";
  /* James, 28 December, 15:50: "she needs to be wandering around down there, lost almost, because the rooms aren't where they used to be". So she goes a few steps, stops, stands there, and as often as not turns round and goes back the way she came. She keeps within about two yards of where she was put, so that she isn't walking through walls */
  function wander(dt, t) { const g = aim.g || (aim.g = { x: 0, y: 0, tx: 0, ty: 0, v: 0, wait: t + 2.5 }), f = view().f, seen = Math.abs(wrap(aim.az - Math.atan2(f[0], f[1]) / RAD)) < 16;
    /* when she's looked at she stops where she is, for eight seconds or so, and then goes on */ if (seen && t > (g.shy || 0)) { if (!g.held) g.held = t; if (t - g.held < 8) g.wait = Math.max(g.wait, t + 0.6); else { g.held = 0; g.shy = t + 7; } } else if (!seen) g.held = 0;
    const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy), R = Math.random; g.v += ((d > 0.12 && t > g.wait ? Math.min(0.42, 0.08 * aim.d) /* and never quicker across the picture than somebody can follow */ : 0) * Math.min(1, d / 0.5 + 0.25) - g.v) * Math.min(1, dt * 1.8); if (d > 0.02) { g.x += dx / d * g.v * dt; g.y += dy / d * g.v * dt; g.dx = dx / d; g.dy = dy / d; }
    if (d <= 0.12 && t > g.wait) { g.wait = t + 2 + 4 * R(); const a = R() < 0.45 && g.dx != null ? Math.atan2(-g.dx, -g.dy) + (R() - 0.5) * 0.8 : R() * TAU, r = 1.2 + 1.6 * R(), x = g.x + r * Math.sin(a), y = g.y + r * Math.cos(a), k = Math.min(1, 2 / (Math.hypot(x, y) || 1)); g.tx = x * k; g.ty = y * k; } }
  /* James, 28 December, 21:00: "she spent too much time directly by me, so I couldn't actually really get to look at her even when I turned around. It was almost like she was moving too fast around me." Close to, the least movement swings a ghost right round somebody. So none of them comes within about eight feet: walk at one and it draws back, slowly, and keeps facing you */
  const APART = 2.5; function apart(dt) {
    if (!aim || !aim.p0 || !kind_(aim) || /hare|unseen/.test(kind_(aim)[0])) return; const l = where(); if (l.d >= APART) return; const f = view().f, h = Math.hypot(f[0], f[1]) || 1, on = l.d < 0.5, x = on ? f[0] / h : l.e / l.d, y = on ? f[1] / h : l.n / l.d, m = (APART - l.d) * Math.min(1, dt * 4); aim.p0[0] += x * m; aim.p0[1] += y * m;
  }
  /* the nearest ghost that it's right to lead somebody to. Further off than five miles it only says where */
  function nearest() {
    if (!S.me || !DATA) return hush("It doesn't know where you are yet. Give it a moment."); if (LAY.own && room && !(aim && aim.own) && lay(room.lon, room.lat).d < 400) { lead(own()); return hush("There's one very close to you."); }
    if (big && aim && aim.sp) { const s = after_(); if (s) { const l = lay(s.ll[0], s.ll[1]); lead(one(s)); return hush("Now " + s.near + ", " + say_far(l.d) + " " + PTS[Math.round(l.az / 45) % 8] + ". Keep to the paths."); } }   /* the others at the same place come first */
    let b = null, m = 1e12; for (const p of DATA.g.places) if (p.k === "haunt" && p.led && !(aim && aim.gid === p.id)) { const d = lay(p.lon, p.lat).d; if (d < m) { m = d; b = p; } } if (!b) return; const l = lay(b.lon, b.lat);
    if (l.d > 5 * MI) { hush("The nearest is " + b.n + ", " + say_far(l.d) + " " + PTS[Math.round(l.az / 45) % 8] + "."); quietTill -= 1600; ROSE.at = l; ROSE.till = performance.now() + 15000; return;   /* James, 16:07: it "stays on screen way too long and gets in the way". The mark on the compass stays a little longer */ }
    lead(goal(b)); hush("Follow the lights, but keep to the paths.");
  }
  function put() { const f = view().f; room = { lat: S.me.lat, lon: S.me.lon, acc: S.acc || 20, az: turn(Math.atan2(f[0], f[1]) / RAD) }; try { localStorage.setItem("hi-own-ghost", JSON.stringify(room)); } catch (e) { /* only until the page closes */ } $("#put").hidden = true; lead(own()); VeilSound.tap("haunt"); }
  function away() { room = null; aimed_ = true; try { localStorage.removeItem("hi-own-ghost"); } catch (e) { /* nothing kept */ } shut(); leave(); }
  /* James, 28 December, 15:13: "it constantly says that it's 6 yards... It never gets any physically nearer." A phone's position is thirty yards out indoors, and a web page can't measure how the camera moves, so it counts steps: each one takes them two feet or so the way the phone is pointing.
     GONE_ is how far they've walked like that, and STILL catches up with it. A ghost in a room goes by those alone */
  const PACE = 0.66, GONE_ = [0, 0], STILL = [0, 0], J = { g: null, s: 0, hi: 0, lo: 0, up: false, last: 0, one: false, n: 0, at: -9e9 };
  /* where they are, in yards from where the land was laid out: T is the best guess and C catches up with it smoothly, so that nothing ever jumps. Steps move it. A position from the phone only nudges it, and hardly at all while they're standing still.
     James, 28 December, 16:10 and 16:12: Nearest ghost made everything "go all janky", because every jump in the position had the whole land worked out again, and indoors "I walk towards it and nothing changes" */
  const T_ = [0, 0], C_ = [0, 0], DONE = [0, 0]; let best = 1e9, laid = 0;
  function stride(m) { if (performance.now() - turned < 700) return;   /* feet going round on the spot aren't going anywhere */ if (m >= PACE && Walk.back()) m = -m;   /* the picture is drawing in: they're going backwards */ const f = view().f, h = Math.hypot(f[0], f[1]) || 1; for (const [i, k] of [[0, f[0] / h * m], [1, f[1] / h * m]]) { GONE_[i] += k; T_[i] += k; } J.n += Math.abs(m) > PACE ? 2 : 1; J.at = performance.now(); }
  /* a step: the phone goes up and down a little, about twice a second, along the line of gravity. Somebody walking carefully with a phone held up moves it very gently, so what's looked for is the rhythm and not the force. One bump by itself is only a wobble: it takes two */
  function jolt(e) { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; const now = performance.now(), G = J.g || (J.g = [a.x, a.y, a.z]); G[0] += (a.x - G[0]) * 0.03; G[1] += (a.y - G[1]) * 0.03; G[2] += (a.z - G[2]) * 0.03; const g = Math.hypot(...G) || 9.8, up = (a.x * G[0] + a.y * G[1] + a.z * G[2]) / g - g; Walk.sway(up, now); J.s += (up - J.s) * 0.28;
    if (J.up) { J.hi = Math.max(J.hi, J.s); if (J.s < J.hi - 0.34) { J.up = false; J.lo = J.s; } } else { J.lo = Math.min(J.lo, J.s); if (J.s > J.lo + 0.34) { J.up = true; J.hi = J.s; const gap = now - J.last; if (gap < 330) return; if (gap < 1250) { stride(J.one ? PACE * 2 : PACE); J.one = false; } else J.one = true; J.last = now; } } }
  /* the rest of walking, js/veil-walk.js: a soft walk that has a beat to it but no step hard enough to count, and then what the camera sees. Only the first of them that has something to say is used, so nothing is counted twice */
  let faced = null, stirred = 0, drag = null, turned = -9e9; function moved(dt, V) {
    if (S.fake || !S.on) return; const now = performance.now(), az = Math.atan2(V.f[0], V.f[1]) / RAD; drag = drag == null ? az : drag + wrap(az - drag) * Math.min(1, dt / 0.5); if (Math.abs(wrap(az - drag)) > 12) turned = now;   /* how far the way they face has got ahead of where it was half a second ago. A phone that swings a little with each step doesn't count, and somebody turning round does */
    const spin = faced == null ? 0 : Math.abs(wrap(az - faced)) / Math.max(dt, 0.01); faced = az; stirred += (spin - stirred) * 0.3; const near = aim && (aim.p0 || aim.d < 120);
    const saw = near && !scan && !dark && cam.videoWidth && document.body.classList.contains("on-cam") ? Walk.see(cam, now, stirred) : 0; if (now - J.at < 1100 || now - turned < 700) return; const b = Walk.rate(), m = b && stirred < 60 ? b * 0.55 * dt * (Walk.back() ? -1 : 1) : saw; if (!m) return; const at_ = J.at, n = J.n; stride(m); J.at = at_; J.n = n; crept = now; }
  let crept = -9e9;
  /* everything slides past by as much as they've moved */
  function slide(dt) { let e = 0, n = 0; for (const i of [0, 1]) C_[i] += (T_[i] - C_[i]) * Math.min(1, dt * 3); e = C_[0] - DONE[0]; n = C_[1] - DONE[1]; if (!S.me || Math.hypot(e, n) < 0.03) return; DONE[0] = C_[0]; DONE[1] = C_[1]; land.shift(C_[0], C_[1]);
    for (const L of LINES) for (const r of L.runs) for (const p of r) { p.e -= e; p.n -= n; } const far_ = Math.hypot(...C_), again = Math.abs(far_ - laid) > 12; for (const A of [LIGHTS, HERE]) for (const p of A) { p.e -= e; p.n -= n; p.d = Math.hypot(p.e, p.n); p.az = turn(Math.atan2(p.e, p.n) / RAD); }
    if (again) { laid = far_; for (const L of LINES) { L.d = 1e12; for (const r of L.runs) for (const p of r) { p.d = Math.hypot(p.e, p.n); if (p.d < L.d) { L.d = p.d; L.az = turn(Math.atan2(p.e, p.n) / RAD); } } } const P = LIGHTS.concat(HERE); LIGHTS = P.filter((p) => p.d > 200).sort((p, q) => p.d - q.d); HERE = P.filter((p) => p.d <= 200); }
    if (far_ > 160) { S.me = { lat: S.me.lat + C_[1] / 111195, lon: S.me.lon + C_[0] / (111195 * Math.cos(S.me.lat * RAD)) }; for (const i of [0, 1]) { T_[i] -= C_[i]; C_[i] = DONE[i] = 0; } laid = 0; land.me = S.me; land.here(S.me); lay_all(); } }
  const pin = (az, d) => { aim.p0 = [d * Math.sin(az * RAD), d * Math.cos(az * RAD)]; aim.c0 = [...STILL]; }, from_ = (e, n) => ({ e, n, d: Math.max(0.3, Math.hypot(e, n)), az: turn(Math.atan2(e, n) / RAD) });
  /* the white hare. James, 28 December, 16:29: it "should pop around the place occasionally". It sits up, listens, goes off in a few quick hops, and as often as not it isn't there any more, and then it's sitting somewhere else. Never more than about four yards from where it was seen */
  function bound(t) { const R = Math.random, g = aim.g || (aim.g = { x: 0, y: 0, up: 0, a: 1, dx: 1, dy: 0, hops: 0, t0: t, next: t + 2 }); g.up = 0;
    if (g.gone) { const u = t - g.gone; g.a = Math.max(0, 1 - u / 0.35); if (u > g.off) { const r = 1 + 2.6 * R(), a = R() * TAU; g.x = r * Math.sin(a); g.y = r * Math.cos(a); g.gone = 0; g.t0 = t; g.next = t + 1.6 + 3 * R(); } return; }
    g.a = Math.min(1, (t - g.t0) / 0.4 + (g.hops ? 1 : 0));
    if (g.hops) { const u = Math.min(1, (t - g.from) / 0.36); g.x = g.sx + g.dx * 0.75 * u; g.y = g.sy + g.dy * 0.75 * u; g.up = 0.3 * 4 * u * (1 - u); if (u === 1) { g.hops--; g.from = t; g.sx = g.x; g.sy = g.y; if (!g.hops) { if (R() < 0.5) { g.gone = t; g.off = 1.2 + 2.5 * R(); } else { g.t0 = t - 1; g.next = t + 1.5 + 3.5 * R(); } } } return; }
    if (t > g.next) { const back = Math.hypot(g.x, g.y) > 2.4, a = back ? Math.atan2(-g.x, -g.y) + (R() - 0.5) : R() * TAU; g.dx = Math.sin(a); g.dy = Math.cos(a); g.hops = 2 + (R() * 3 | 0); g.from = t; g.sx = g.x; g.sy = g.y; } }
  /* and once every few minutes, when nobody is looking for it, it dashes across in front of them and is gone (James, 28 December, 16:43). Not while they're with a ghost, reading, or scanning */
  const DASH = { next: 0, t0: 0 };
  function dash(to, px, V, t) {
    if (!DASH.next) DASH.next = t + 60 + 70 * Math.random(); if (!DASH.t0) { if (t < DASH.next) return; if (scan || !$("#card").hidden || (aim && (aim.p0 || aim.d < 60))) { DASH.next = t + 15; return; } const f = Math.hypot(V.f[0], V.f[1]) || 1, d = 7 + 4 * Math.random(), s = Math.random() < 0.5 ? -1 : 1, half = Math.min(6, d * W / 2 / shot.F + 0.8), fx = V.f[0] / f, fy = V.f[1] / f; Object.assign(DASH, { t0: t, x: fx * d - fy * -s * half, y: fy * d + fx * -s * half, dx: -fy * s * -1, dy: fx * s * -1, long: half * (1.5 + 0.5 * Math.random()) }); { const k = DASH.x * DASH.dx + DASH.y * DASH.dy; if (k > 0) { DASH.dx *= -1; DASH.dy *= -1; } } DASH.on = [C_[0], C_[1]]; }
    const u = t - DASH.t0, go = u * 3.6, left = DASH.long - go; if (left < -1.2 || u > 6) { DASH.t0 = 0; DASH.next = t + 170 + 150 * Math.random(); return; }
    const e = DASH.x + DASH.dx * go - C_[0] + DASH.on[0], n = DASH.y + DASH.dy * go - C_[1] + DASH.on[1], hop = (u / 0.27) % 1, p = to(e, n, -1.6 + 0.26 * 4 * hop * (1 - hop)); if (p[2] < 1) return; const [x, y] = px(p); Ghosts.draw(c, "hare", x, y, shot.F * 1.85 / Math.hypot(e, n), t, 0.95 * Math.min(1, u * 5) * Math.max(0, Math.min(1, (left + 1.2) / 1.2)), { seed: 4, base: 0.75, flip: DASH.dx * V.r[0] + DASH.dy * V.r[1] < 0 });
  }
  function where() {
    if (aim.test && !aim.p0) pin(aim.az0, tryd());
    if (!aim.test) { const l = lay(aim.lon, aim.lat); if (aim.own && room) { aim.inside = Math.hypot(l.e - C_[0], l.n - C_[1]) < Math.max(aim.inside ? 60 : 38, (S.acc || 0) + 12); if (!aim.inside) aim.p0 = null; else if (!aim.p0) pin(room.az, STEPS); } if (!aim.p0) { const g = aim.g && aim.g.up != null ? aim.g : null; return C_[0] || C_[1] || g ? from_(l.e - C_[0] + (g ? g.x : 0), l.n - C_[1] + (g ? g.y : 0)) : l; } }
    aim.inside = true; const g = aim.g || { x: 0, y: 0 }; return from_(aim.p0[0] - STILL[0] + aim.c0[0] + g.x, aim.p0[1] - STILL[1] + aim.c0[1] + g.y);
  }
  const GONE = {}; function leave() { if (aim && aim.gid) GONE[aim.gid] = 1; aim = null; $("#aim").hidden = true; document.body.classList.remove("aimed"); VeilSound.quiet(); }

  /* ---------- drawing ---------- */
  const say_near = (d) => (d < 1.4 ? "1 yard" : d < 90 ? Math.round(d / 0.9144) + " yards" : say_far(d));
  const say_far = (d) => (d < 0.1 * MI ? Math.round(d / 0.9144 / 10) * 10 + " yards" : d < 0.5 * MI ? Math.round(d / 0.9144 / 50) * 50 + " yards" : (d / MI < 10 ? (d / MI).toFixed(1) : Math.round(d / MI)) + " miles").replace(/^1\.0 miles/, "1 mile");
  /* James, 28 December: "it's killing the processor... the whole thing's just juddering around everywhere". Everything that glows is soft, so it's drawn at about a third of the size of a phone's screen, and only the names are drawn sharp, on a sheet of their own.
     It's drawn thirty times a second, which is as often as the camera gives a picture. If the phone still can't keep up it goes down a step, and stays there */
  const EASY = [1.2, 0.9, 0.7]; let easy = matchMedia("(pointer:coarse)").matches ? 1 : 0, D2 = 1, wrote = 0, drew = 0, slow = [];
  function size() { const r = devicePixelRatio || 1; D = Math.min(EASY[easy], r); D2 = Math.min(2, r); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; wd.canvas.width = W * D2; wd.canvas.height = H * D2; wrote = 0; land.lite = easy; aimY = 0; }
  function pace(now) { const g = now - drew; drew = now; if (g > 400) { slow = []; return; } slow.push(g); if (slow.length < 40) return; const m = slow.sort((a, b) => a - b)[26]; slow = []; if (m > 42 && easy < 2) { easy++; land.lite = 1; size(); } }
  let aimY = 0;
  /* how many dots on the screen one unit of slope is. The figure for the camera's view is for the long side of its picture, and part of that picture is cut off to fill the screen */
  function lens() { let vw = cam.videoWidth, vh = cam.videoHeight; if (!vw || !document.body.classList.contains("on-cam")) { vw = W < H ? 9 : 16; vh = W < H ? 16 : 9; } return Math.max(W / vw, H / vh) * Math.max(vw, vh) / 2 / Math.tan(S.fov * RAD / 2) * S.zoom; }
  /* two fingers bring things nearer: the camera, the ground and everything on it together */
  function zoom(z) { S.zoom = Math.max(1, Math.min(6, z)); if (S.zoom < 1.04) S.zoom = 1; const k = S.zoom * 100, o = (100 - k) / 2 + "%"; Object.assign(cam.style, { width: k + "%", height: k + "%", left: o, top: o, right: "auto", bottom: "auto" }); const b = $("#zm"); b.hidden = S.zoom === 1; b.textContent = S.zoom.toFixed(1) + "\u00d7"; }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* ---------- things painted once ---------- */
  const paint = (w, h, f) => { const x = document.createElement("canvas"); x.width = w; x.height = h; f(x.getContext("2d")); return x; };
  const GLOW = {}, glow = (rgb) => GLOW[rgb] || (GLOW[rgb] = paint(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.09, "rgba(" + rgb + ",.95)"); q.addColorStop(0.3, "rgba(" + rgb + ",.34)"); q.addColorStop(0.62, "rgba(" + rgb + ",.09)"); q.addColorStop(1, "rgba(" + rgb + ",0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }));
  const FOG = paint(512, 160, (g) => { for (let i = 0, r = 5; i < 60; i++) { const n = () => (r = (r * 16807) % 2147483647) / 2147483647, x = 90 + n() * 332, y = 50 + n() * 62, z = 28 + n() * 58, q = g.createRadialGradient(x, y, 0, x, y, z); q.addColorStop(0, "rgba(168,206,224,.085)"); q.addColorStop(1, "rgba(168,206,224,0)"); g.fillStyle = q; g.fillRect(0, 0, 512, 160); }
    /* and it has gone to nothing before it gets to any edge. It hadn't, and James could see the boxes (28 December, 15:16) */
    g.globalCompositeOperation = "destination-in"; g.setTransform(256, 0, 0, 80, 256, 80); const m = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 10; i++) m.addColorStop(i / 10, "rgba(0,0,0," + (Math.cos(i / 10 * Math.PI) * 0.5 + 0.5).toFixed(3) + ")"); g.fillStyle = m; g.fillRect(-1, -1, 2, 2); });
  const puff = (rgb, x, y, r, a) => { if (a <= 0.01) return; c.globalAlpha = Math.min(1, a); c.drawImage(glow(rgb), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };

  /* ---------- the wisps ---------- lights that wander about in front of you. They're curious, and they don't like being looked at for long */
  const WISP = Array.from({ length: 7 }, (_, i) => ({ az: i * 51 + 11, el: -3 + (i % 3) * 3, v: 0, seen: 0, t: i * 9.7, rgb: ["150,226,214", "168,206,255", "255,190,120"][i % 3], tail: [], away: 0 }));
  function wisps(to, px, V, dt, t) {
    const az = Math.atan2(V.f[0], V.f[1]) / RAD, el = Math.asin(V.f[2]) / RAD;
    for (const w of WISP) {
      const d = wrap(w.az - az), look = Math.hypot(d, w.el - el) < 7; w.seen = look ? w.seen + dt : Math.max(0, w.seen - dt * 0.5); if (w.seen > 2.4 && !w.away) w.away = t; if (w.away && t - w.away > 2.2) { w.away = 0; w.seen = 0; }
      const go = w.away ? 26 * Math.sin(Math.min(1, (t - w.away) / 2.2) * Math.PI) * (d < 0 ? -1 : 1) : Math.sin(t * 0.23 + w.t) * 2.6 + Math.sin(t * 0.61 + w.t * 3) * 1.7 + (Math.abs(d) > 38 && Math.abs(d) < 80 ? -Math.sign(d) * 1.4 : 0);
      w.az += go * dt; const wantEl = -1.5 + Math.sin(t * 0.31 + w.t * 2) * 4 + Math.sin(t * 0.83 + w.t) * 1.6 + (w.away ? 5 : 0); w.el += (wantEl - w.el) * Math.min(1, dt * 0.8);
      const D = 30 + 14 * Math.sin(t * 0.17 + w.t), ce = Math.cos(w.el * RAD), q = [D * Math.sin(w.az * RAD) * ce, D * Math.cos(w.az * RAD) * ce, D * Math.sin(w.el * RAD)]; w.tail.unshift(q); if (w.tail.length > 26) w.tail.pop();
      const a = (0.55 + 0.45 * Math.sin(t * 1.3 + w.t * 5)) * (w.away ? 0.5 : 1); for (let i = w.tail.length - 1; i >= 0; i -= i > 6 ? 2 : 1) { const p = to(...w.tail[i]); if (p[2] < 1) continue; const [x, y] = px(p), k = 1 - i / 27; puff(w.rgb, x, y, i ? 3 + 7 * k : 17 + 5 * Math.sin(t * 2.1 + w.t), i ? 0.2 * k * a : a); }
    }
  }
  /* now and then something crosses the sky, slowly, and nobody says what it was */
  const SKY = { next: 24, from: 0, at: 0, el: 0 };
  function sky(to, px, V, t) {
    if (t > SKY.next) { SKY.at = t; SKY.from = Math.atan2(V.f[0], V.f[1]) / RAD - 34; SKY.el = 14 + 9 * Math.abs(Math.sin(t)); SKY.next = t + 55 + 40 * Math.abs(Math.sin(t * 3)); } const u = (t - SKY.at) / 13; if (!SKY.at || u > 1) return;
    for (let i = 0; i < 3; i++) { const a = (SKY.from + 68 * (u * u * (3 - 2 * u)) + (i - 1) * 1.5) * RAD, e = (SKY.el + 3 * Math.sin(u * 5) + (i === 1 ? 1.3 : 0)) * RAD, p = to(1e4 * Math.sin(a) * Math.cos(e), 1e4 * Math.cos(a) * Math.cos(e), 1e4 * Math.sin(e)); if (p[2] > 1) puff("255,176,110", ...px(p), 9 + 3 * Math.sin(t * 5 + i), Math.sin(u * Math.PI) * 0.9); }
  }

  /* a ring lying on the ground, laid down in soft lights like the rest. James, 28 December, on the crop circles: "needs to feel more organic as well, because that's highly vectorized" */
  const flat = (x, y, q, from, long, a, r0, col, warm, t, seed) => soft(Array.from({ length: 41 }, (_, i) => { const g = from + i / 40 * long, w = q * (1 + 0.035 * Math.sin(g * 3 + seed * 2 + t * 0.2)); return [x + w * Math.cos(g), y + w * 0.31 * Math.sin(g)]; }), a, r0, col, warm, t, seed);
  /* each kind of place has a light that behaves in its own way */
  function light(p, x, y, near, t, dim) {
    const rgb = COL[p.k] || COL.haunt, s = p.h * 50, b = 0.72 + 0.2 * Math.sin(t * (0.9 + p.h) + s) + 0.12 * Math.sin(t * 5.3 + s * 3), r = (15 + 38 * near) * (p.rank ? 0.7 : 1), a = b * dim * (p.rank ? 0.6 : 1); puff(rgb, x, y, r * (0.9 + 0.15 * b), a); if (p.k === "crop") { for (let i = 0; i < 3; i++) { const q = (8 + i * 9) * (0.7 + near + 2.8 * near * near), g = t * (i % 2 ? -0.09 : 0.07) + s; flat(x, y, q, g, 5.5 + 0.5 * Math.sin(t * 0.2 + i), (0.85 - i * 0.16) * dim, 1.5 + 1.5 * near, rgb, "250,232,170", t, s + i); } return; } if (p.rank || calm) return;
    if (p.k === "haunt") for (let i = 0; i < 9; i++) { const u = (t * 0.16 + i / 9 + p.h) % 1; puff(rgb, x + Math.sin(u * 7 + t * 0.8 + s) * (3 + 12 * u) * (0.6 + near), y - u * (38 + 56 * near), (4 + 10 * u) * (0.7 + near), 0.34 * Math.sin(u * Math.PI) * dim); }   /* breath going up */
    else if (p.k === "strange") for (let i = 0; i < 6; i++) { const u = (t * (0.3 + 0.07 * i) + i * 0.37 + p.h) % 1, g = i * 2.4 + s; puff(rgb, x + Math.cos(g) * u * (18 + 30 * near), y - u * (22 + 40 * near) + u * u * 12, 3.4 * (1 - u * 0.6), 0.9 * (1 - u) * dim); }   /* embers */
    else if (p.k === "folk") for (let i = 0; i < 4; i++) { const g = t * (0.9 + 0.1 * i) + i * TAU / 4 + s, q = 11 + 17 * near; puff(rgb, x + Math.cos(g) * q, y + Math.sin(g) * q * 0.34 - 4, 5, (0.55 + 0.3 * Math.sin(g)) * dim); }   /* a dance in a ring */
    else if (p.k === "stones") { const h = (46 + 76 * near) * (0.86 + 0.14 * Math.sin(t * 0.6 + s)), w = 5 + 9 * near; for (let i = 0; i < 17; i++) { const u = (i / 17 + t * 0.035 + p.h) % 1, o = (Math.sin(u * 4.3 - t * 0.5 + s) * 0.9 + Math.sin(u * 9.1 + t * 0.8 + s * 2) * 0.4) * w * (0.15 + u), z = 0.6 + 0.4 * Math.sin(u * 7 - t * 0.9 + s * 3); haze(x + o, y - u * h * 1.6, w * (0.8 + 1.1 * u + 0.3 * z), h * 0.21, rgb, 0.42 * z * Math.pow(1 - u, 1.1) * Math.min(1, u * 9) * dim); } }   /* a shaft standing on it */
  }

  /* a line of them going along each sunken way, one behind another and never evenly. Close to, they have a shape */
  function walkers(to, px, t, ez) {
    for (const L of LINES) { if (L.k !== "trail") continue; for (const r of L.runs) { const T = r[r.length - 1].s, n = Math.min(12, 3 + Math.floor(T / 38)); for (let i = 0; i < n; i++) {
      const u = ((t * (1.5 + 0.25 * Math.sin(i * 7.3)) + T * ((i * 0.618) % 1) + 9 * Math.sin(t * 0.11 + i * 4)) % (T + 30)) - 15; if (u < 0 || u > T) continue; let k = 1; while (k < r.length - 1 && r[k].s < u) k++; const a = r[k - 1], b = r[k], f = (u - a.s) / (b.s - a.s || 1), e = a.e + (b.e - a.e) * f, m = a.n + (b.n - a.n) * f, z = a.z + (b.z - a.z) * f, v = to(e, m, z - ez); if (v[2] < 2) continue; const [x, y] = px(v); if (x < -30 || x > W + 30 || y < -30 || y > H + 60) continue;
      const d = Math.hypot(e, m), h = Math.max(d < 330 ? 24 : 0, shot.F * 2 / d), fade = Math.min(1, u / 14, (T - u) / 14) * (land.hidden(e, m, z + 1.5) ? 0.22 : 1), bob = Math.sin(t * 3.1 + i * 2) * Math.min(2, h * 0.02); if (h > 15) Ghosts.draw(c, i % 3 ? "man" : "lady", x, y + bob, Math.min(h, H * 0.6), t + i * 9, 0.8 * fade, { seed: i * 2.1, calm }); else { puff(COL.trail, x, y - 5 + bob, 7, 0.75 * fade); puff("240,255,246", x, y - 6 + bob, 3, 0.8 * fade); } } } }
  }
  /* a soft light with no middle to it, as wide and as tall as it's asked to be */
  const HAZE = {}, WARM = {}; function haze(x, y, w, h, rgb, a) { const g = HAZE[rgb] || (HAZE[rgb] = paint(128, 128, (k) => { const q = k.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, "rgba(" + rgb + "," + Math.pow(1 - i / 8, 2.2).toFixed(3) + ")"); k.fillStyle = q; k.fillRect(0, 0, 128, 128); })); if (a <= 0.004) return; c.globalAlpha = Math.min(1, a); c.drawImage(g, x - w, y - h, w * 2, h * 2); c.globalAlpha = 1; }
  /* the real moon, from the picture that the calendar uses, with the dark part left dark and a soft edge to it */
  const MOON = new Image(); MOON.src = "img/moon.webp"; let discAt = -1, DISC = null;
  function disc(age) { if (DISC && Math.abs(age - discAt) < 0.002 && MOON.complete) return DISC; discAt = MOON.complete ? age : -1; return (DISC = paint(136, 136, (g) => { if (!MOON.naturalWidth) return; const X = 68, r = 62, right = age < 0.5, C = Math.cos(age * TAU), n = 9; g.globalAlpha = 0.1; g.drawImage(MOON, X - r, X - r, r * 2, r * 2); for (let i = 0; i < n; i++) { const k = Math.max(-1, Math.min(1, C + (i / (n - 1) - 0.5) * 0.24)); g.save(); g.beginPath(); g.arc(X, X, r, -Math.PI / 2, Math.PI / 2, !right); g.ellipse(X, X, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, right ? k > 0 : k < 0); g.closePath(); g.clip(); g.globalAlpha = 0.26; g.drawImage(MOON, X - r, X - r, r * 2, r * 2); g.restore(); } })); }
  /* the sun's way across today's sky, the sun and the moon where they are now, and the places on the skyline that belong to the old nights */
  let PATH = [], pathDay = "";
  function heavens(to, px, t, ARR) {
    const now = Date.now(), la = S.me.lat, lo = S.me.lon, day = new Date().toDateString() + la.toFixed(1) + lo.toFixed(1), dir = (q) => { const a = q.az * RAD, h = q.alt * RAD; return to(1e5 * Math.sin(a) * Math.cos(h), 1e5 * Math.cos(a) * Math.cos(h), 1e5 * Math.sin(h)); };
    if (day !== pathDay) { pathDay = day; const n = new Date(); n.setHours(0, 0, 0, 0); PATH = Array.from({ length: 96 }, (_, i) => Layers.sun(+n + i * 9e5, la, lo)).filter((q) => q.alt > -0.5); }
    /* James, 28 December, 22:27: "The moon can be seen in the ground". So nothing in the sky is drawn below the top of the land, and what has gone behind it isn't named */
    const up = (az) => land.rim(az), f0 = Math.atan2(shot.V.f[0], shot.V.f[1]) / RAD, edge = []; for (let a = -72; a <= 72; a += 1.5) { const z = (f0 + a) * RAD, v = to(1e5 * Math.sin(z), 1e5 * Math.cos(z), 1e5 * up(f0 + a)); if (v[2] > 1e4) edge.push(px(v)); } c.save(); if (edge.length > 2) { c.beginPath(); c.moveTo(edge[0][0], -4e3); edge.forEach((q) => c.lineTo(q[0], q[1] + 1)); c.lineTo(edge[edge.length - 1][0], -4e3); c.closePath(); c.clip(); }
    PATH.forEach((q, i) => { const v = dir(q); if (v[2] < 1) return; const [x, y] = px(v); if (x > -9 && x < W + 9 && y > -9 && y < H) puff(COL.sun, x, y, 4, 0.1 + 0.05 * Math.sin(t * 0.7 - i * 0.6)); });
    const s = Layers.sun(now, la, lo), m = Layers.moon(now, la, lo); for (const [q, n] of [[s, "The sun"], [m, "The moon"]]) { if (q.alt < -1 || q.alt + 0.15 < Math.atan(up(q.az)) / RAD) continue; const v = dir(q); if (v[2] < 1) continue; const [x, y] = px(v); if (x < -90 || x > W + 90 || y < -90 || y > H) continue;
      if (q === s) { haze(x, y, 78, 78, "255,176,104", 0.2 + 0.03 * Math.sin(t * 0.5)); haze(x, y, 30, 30, "255,214,160", 0.34); } else { haze(x, y, 54, 54, "196,212,232", 0.16); c.save(); c.globalCompositeOperation = "source-over"; c.globalAlpha = 0.72; c.drawImage(disc(q.age), x - 17, y - 17, 34, 34); c.restore(); }
      if (Math.abs(x - W / 2) < W / 2 && y > 60) ARR.push({ p: { name: n, sub: "", k: "sun", rank: 1, bare: 1 }, x, y, near: 0.2 }); } c.restore();
    /* where the sun comes up on an old night: only a glow behind the hill, with a little of it getting out along the top, and never quite still */
    for (const p of SUNS) { const v = to(p.v[0], p.v[1], 1e5 * land.rim(Math.atan2(p.v[0], p.v[1]) / RAD) + 260); if (v[2] < 1) continue; const [x, y] = px(v); if (x < -90 || x > W + 90 || y < -20 || y > H) continue; const b = 0.8 + 0.12 * Math.sin(t * 0.43 + p.v[0]) + 0.08 * Math.sin(t * 1.3 + p.v[1]); c.save(); c.beginPath(); c.rect(x - 130, y - 90, 260, 91); c.clip(); haze(x, y + 4, 104, 46, "214,104,52", 0.22 * b); haze(x, y + 5, 46, 26, "255,150,78", 0.34 * b); haze(x + 3 * Math.sin(t * 0.3), y + 5, 15, 10, "255,206,150", 0.42 * b); c.restore();
      if (!calm) for (let i = 0; i < 4; i++) { const u = (t * 0.07 + i / 4 + p.h) % 1; haze(x + Math.sin(u * 5 + i * 2 + t * 0.2) * 16, y - u * 40, 9 + 12 * u, 5 + 9 * u, "240,140,84", 0.13 * Math.sin(u * Math.PI)); } p.rank = 1; ARR.push({ p, x, y, near: 0.2 }); HIT.push([x - 26, y - 26, x + 26, y + 14, p]); }
  }
  /* the compass. James, 28 December, 15:54: "an arcane looking compass... when you click on something and it says 550 yards to the west, you kind of want to know where the west is".
     The first was an engraved one, and he said (16:44) that it was "too solid and crisp... it needs to be cruder looking, not like a modern compass, more like an ancient pentagram of sorts". So it's a five pointed star that somebody has scratched in a ring by hand, with its long point to the north, in the same uneven light as everything else. The card swings, overshoots and settles, as a real one does. The amber mark is whatever has been tapped or is being gone to. It's painted once and only turned, so it costs next to nothing */
  const ROSE = { a: null, v: 0, on: 0 };
  function rose() {
    const k = $("#rose canvas").getContext("2d"), P = (r, a) => [120 + r * Math.sin(a * RAD), 120 - r * Math.cos(a * RAD)]; let r_ = 41; const R = () => (r_ = (r_ * 16807) % 2147483647) / 2147483647, dab = (rgb) => paint(48, 48, (g) => { const q = g.createRadialGradient(24, 24, 0, 24, 24, 24); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, "rgba(" + rgb + "," + Math.pow(1 - i / 6, 1.8).toFixed(3) + ")"); g.fillStyle = q; g.fillRect(0, 0, 48, 48); }), hot = dab("246,226,178"), glow_ = dab("214,160,88"); k.clearRect(0, 0, 240, 240);
    { const q = k.createRadialGradient(120, 120, 0, 120, 120, 118); q.addColorStop(0, "rgba(4,8,12,.5)"); q.addColorStop(0.7, "rgba(4,8,12,.4)"); q.addColorStop(1, "rgba(4,8,12,0)"); k.fillStyle = q; k.fillRect(0, 0, 240, 240); }
    /* one scratch: it wanders, it presses hard and then hardly at all, and here and there it misses */
    const scratch = (Q, w, a, plain) => { let v = 0; const at = R() * 9, L = Q.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - Q[i][0], q[1] - Q[i][1]), 0); for (let i = 1; i < Q.length; i++) { const [x0, y0] = Q[i - 1], X = Q[i][0] - x0, Y = Q[i][1] - y0, len = Math.hypot(X, Y) || 1; for (let m = 0; m < len; m += 0.8) { const u = v + m, o = plain ? 0.5 * Math.sin(u * 0.3 + at) : 1.5 * Math.sin(u * 0.045 + at) + 0.8 * Math.sin(u * 0.13 + at * 2) + (R() - 0.5) * 0.8, z = plain ? 0.85 + 0.15 * Math.sin(u * 0.3 + at) : 0.62 + 0.3 * Math.sin(u * 0.06 + at * 3) + 0.24 * Math.sin(u * 0.19 + at), miss = Math.sin(u * 0.033 + at * 5) + Math.sin(u * 0.11 + at) > 1.55 && !plain ? 0.12 : 1, end = plain ? 1 : Math.min(1, (u + 3) / 14, (L - u + 3) / 14), x = x0 + X * m / len - Y / len * o, y = y0 + Y * m / len + X / len * o, r = w * z * (0.4 + 0.6 * end); k.globalAlpha = a * 0.09 * z * miss; k.drawImage(glow_, x - r * 4, y - r * 4, r * 8, r * 8); k.globalAlpha = a * 0.5 * z * miss * end; k.drawImage(hot, x - r, y - r, r * 2, r * 2); } v += len; } };
    const loop = (r, from, long, wob) => Array.from({ length: 61 }, (_, i) => { const a = from + i / 60 * long; return P(r + wob * Math.sin(a * RAD * 2 + 1) + wob * 0.6 * Math.sin(a * RAD * 5), a); });
    k.globalCompositeOperation = "lighter"; scratch(loop(77, 20, 372, 1.7), 2.1, 0.9); scratch(loop(80, 200, 215, 2.2), 1.4, 0.5);   /* the ring, gone round once and then half as much again */
    /* the star, in one go without lifting, a little past each point. North is the long one */
    const T = [0, 144, 288, 72, 216].map((a) => P(a ? 74 : 82, a + (R() - 0.5) * 3)); for (let i = 0; i < 5; i++) { const A = T[i], B = T[(i + 1) % 5], X = B[0] - A[0], Y = B[1] - A[1], o = 0.03 + 0.03 * R(); scratch([[A[0] - X * o, A[1] - Y * o], [B[0] + X * o, B[1] + Y * o]], 2.4, 1); if (i === 0 || i === 4) scratch([[A[0] + 2, A[1] + 1], [B[0] + 1.5, B[1] - 1]], 1.5, 0.6); }
    /* the four letters, cut as anybody would cut them with a nail, and a dot in the middle */
    const cut = (a, r, S_, z) => S_.forEach((q) => scratch(q.map(([x, y]) => { const [cx, cy] = P(r, a), c1 = Math.cos(a * RAD), s1 = Math.sin(a * RAD); return [cx + (x * c1 - y * s1) * z, cy + (x * s1 + y * c1) * z]; }), 1.7, 0.95, 1));
    cut(0, 101, [[[-5, 8], [-5, -8]], [[-5, -8], [5, 8]], [[5, 8], [5, -8]]], 1.15); cut(90, 98, [[[-4, -7], [-4, 7]], [[-4, -7], [5, -7]], [[-4, 0], [3, 0]], [[-4, 7], [5, 7]]], 1.1); cut(180, 98, [[[5, -6], [0, -8], [-4, -4], [4, 3], [0, 8], [-5, 6]]], 1.1); cut(270, 99, [[[-7, -7], [-3, 7]], [[-3, 7], [0, -3]], [[0, -3], [3, 7]], [[3, 7], [7, -7]]], 1.1);
    scratch(loop(5, 0, 340, 0.6), 1.6, 0.9); k.globalAlpha = 1; k.globalCompositeOperation = "source-over";
  }
  function turnRose(V, dt) {
    const az = Math.atan2(V.f[0], V.f[1]) / RAD, on = S.me || live() ? 1 : 0; if (on !== ROSE.on) { ROSE.on = on; $("#rose").hidden = !on; } if (!on) return; if (ROSE.a == null) ROSE.a = az; const d = wrap(az - ROSE.a); if (calm) { ROSE.a = az; ROSE.v = 0; } else { ROSE.v += (d * 34 - ROSE.v * 6.2) * dt; ROSE.a += ROSE.v * dt; if (Math.abs(d) > 100) { ROSE.a = az; ROSE.v = 0; } }
    $("#rose canvas").style.transform = "rotate(" + (-ROSE.a).toFixed(1) + "deg)"; const x = aim && S.me ? where() : sel && sel.az != null && !sel.sun ? sel : ROSE.at && performance.now() < ROSE.till ? ROSE.at : null, m = $("#rose i"); if (m.hidden !== !x) m.hidden = !x; if (x) m.style.transform = "rotate(" + (x.az - ROSE.a).toFixed(1) + "deg)";
  }
  /* what was seen in the sky at a place: js/veil-sky.js */
  const seen_ = (p) => p.sk || (p.k === "strange" && Sky.OF[p.gid]) || null, sky_ = (p, l, s, a, to, px, V, dt, t) => Sky.draw(c, seen_(p), { to, px, F: shot.F, W, H, t, s, d: l.d, z: (l.z0 != null ? l.z0 : p.z || 0) - eye(), soil: (e, n) => (p === aim ? soil(e, n) : land.at(e, n)) - shot.z, az: l.az, me: Math.atan2(V.f[0], V.f[1]) / RAD, dt, a, seed: p.sk ? -p.t0 : (p.h || 0.3) * 40 });
  /* what the ghost of a place looks like, from what people say they saw there: content/ghosts.json and js/veil-ghosts.js */
  const kind_ = (p) => (p.gk ? [p.gk] : p.own ? ["lady"] : p.k === "haunt" ? (DATA && DATA.w[p.gid]) || ["unseen"] : null);
  /* the places with something of the war's radios, radar or airfields in their own stories, and what the Morse there spells. Within about a mile and a half it can be heard. A new one goes here */
  const RADIO = { dover: "DOVER", richborough: "RICHBOROUGH", elsham: "ELSHAM", eastkirkby: "KIRKBY", montrose: "MONTROSE", rendlesham: "WOODBRIDGE", rissington: "RISSINGTON", westfreugh: "LUCE BAY" }, REACH = 2400; let tuned = 0, SETS = null;
  /* the drummer boy: a slow march while he's walking, that breaks off now and then, and starts again further along. His sticks keep time with it (TAPS seconds, and js/veil-ghosts.js) */
  const TAPS = Math.PI / 8.4, MARCH = [2, 0, 1, 0, 1, 0, 3, 0, 2, 0, 1, 1, 1, 0, 3, 0]; let tapped = -1;
  const playing = (t) => t % 27 < 20;
  function drumming(l, V, on) {
    if (l.d > 450) return; const t = performance.now() / 1000, i = Math.floor(t / TAPS) + 1; if (i === tapped) return; tapped = i; const m = MARCH[i % 16]; if (!m || !on || !playing(i * TAPS)) return; const off = wrap(l.az - Math.atan2(V.f[0], V.f[1]) / RAD); VeilSound.drum(i * TAPS - t, m, Math.max(0.03, Math.min(1, 1 - Math.log(Math.max(l.d, 9) / 9) / Math.log(50))) * (aim && (aim.gk === "drummer" || !aim.sp) ? 1 : 0.45), Math.sin(off * RAD));
  }
  function listen(V, now) {
    if (aim && aim.gk === "drummer") return VeilSound.radio(0); if (now - tuned < 250) return; tuned = now; let w = null, d = REACH, az = 0; if (aim && aim.radio) { const l = where(); w = aim.radio; d = l.d; az = l.az; } else if (S.me && DATA && !(aim && aim.test)) { SETS = SETS || DATA.g.places.filter((p) => RADIO[p.id]); for (const p of SETS) { const own_ = big && big.id === p.id && big.spots.find((s) => s.radio), l = own_ ? lay(...own_.ll) : aim && aim.gid === p.id ? aim : lay(p.lon, p.lat); if (l.d < d) { d = l.d; az = l.az; w = RADIO[p.id]; } } }
    if (!w || d >= REACH) return VeilSound.radio(0); const off = wrap(az - Math.atan2(V.f[0], V.f[1]) / RAD); VeilSound.radio(Math.max(0.05, Math.min(1, 1 - Math.log(Math.max(d, 60) / 60) / Math.log(REACH / 60))), Math.sin(off * RAD), Math.max(0, Math.cos(off * RAD)) ** 3, w);
  }
  let trod = 0;
  /* the ground under whatever they're being led to. In somebody's house it's a flat floor, and so it is for the ones to try out while the camera's on, because the floor in the picture is theirs. With the camera off those stand on the real land that's drawn (James, 28 December, 19:23) */
  const flat_ = () => !!(aim && aim.inside && (aim.own || !aim.test || document.body.classList.contains("on-cam"))), soil = (e, n) => (flat_() ? 0 : land.at(e, n));
  function led(to, px, V, t, ez) {
    const l = where(), z = soil(l.e, l.n) + (aim.up || 0), hid = !flat_() && ((l.d > 60 && land.hidden(l.e, l.n, z + 2)) || land.behind(l.e, l.n, z + 1)); Object.assign(aim, l); aim.dim = (aim.dim == null ? 1 : aim.dim) + ((hid ? 0.5 : 1) - (aim.dim == null ? 1 : aim.dim)) * 0.08;   /* behind a hill it fades, and is never cut off by the top of it (James, 28 December, 19:25) */ const s = near_(), az = Math.atan2(V.f[0], V.f[1]) / RAD, off = wrap(l.az - az), rgb = COL[aim.k] || COL.haunt; if (aim.gk !== "drummer") VeilSound.feel(s, Math.sin(off * RAD), Math.max(0, Math.cos(off * RAD)) ** 2, aim.inside); else { VeilSound.quiet(); if (aim.test) drumming(l, V, true); }
    /* the way there: a ribbon of light lying on the ground. James, 28 December, 15:55: "a little bit like a snaking river, but not too much... slightly wider here and goes to a point... by the time it gets to the thing".
       It's as wide on the ground all the way, so it's the distance that narrows it. It swings a little from side to side, slowly, and less and less as it gets there. Something brighter keeps going along it, away from you */
    const ue = l.e / l.d, un = l.n / l.d, ghost = !!kind_(aim); if (l.d > 2.6 && !(aim.g && aim.g.up != null)) {   /* not to the hare, which is never where it was */
      const up_ = Math.max(1, (ez - soil(0, 0)) / 1.6), d0 = Math.min(1.5 * up_, l.d * 0.4), span = Math.log(l.d / d0), n_ = Math.round(Math.min(110, 34 + 16 * span)), way = ghost ? "176,216,224" : rgb, lit = ghost ? "226,244,246" : "255,246,226";
      let brow = -1e9; const Q_ = []; for (let i = 0; i <= n_; i++) { const u = i / n_, d = d0 * Math.exp(u * span), left = 1 - d / l.d, calm_ = calm ? 0 : t, k = Math.log(d / up_ + 0.6), sw = up_ * 0.55 * Math.sqrt(left) * (Math.sin(k * 3.1 - calm_ * 0.34) + 0.35 * Math.sin(k * 6.3 + calm_ * 0.21)), e = ue * d + un * sw, m = un * d - ue * sw, p = to(e, m, soil(e, m) - ez + 0.02); const k_ = (soil(e, m) - ez) / d, lost = k_ < brow - 0.012; brow = Math.max(brow, k_); Q_.push(p[2] < 0.5 || lost ? null : [...px(p), Math.max(1.4, shot.F * 0.2 * up_ / p[2]), u]); }   /* where a bank is in the way it stops, and doesn't show through (James, 28 December, 22:29: "why is there a line running through him") */
      /* and it's gone before it gets there. James, 28 December, 18:59: "the path just stopping like that, and also at the same level of brightness all the way down, just looks really odd... It should fade out gradually". So it's brightest at their feet and has faded to nothing by nine tenths of the way, and close to the thing there's hardly any of it */
      const faint = Math.min(1, (l.d - 2.6) / 5) * (l.d < 40 ? 0.72 : 1), gone_ = (u) => { const x = Math.max(0, Math.min(1, (u - 0.18) / 0.72)); return faint * (1 - x * x * (3 - 2 * x)); };
      /* filled in between, so that it's one ribbon and never rungs */
      for (let i = 1; i <= n_; i++) { const A = Q_[i - 1], B = Q_[i]; if (!A || !B || Math.min(A[1], B[1]) > H + 30 || Math.max(A[0], B[0]) < -40 || Math.min(A[0], B[0]) > W + 40) continue; const len = Math.hypot(B[0] - A[0], B[1] - A[1]), w0 = (A[2] + B[2]) / 2, tall = Math.max(1.4, w0 * 0.5), c_ = Math.max(1, Math.min(14, Math.ceil(len / (tall * 0.8)))), f_ = 1 / Math.max(1, tall * 0.8 / (len || 1));
        for (let j = 0; j < c_; j++) { const f = (j + 0.5) / c_, x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f, w = A[2] + (B[2] - A[2]) * f, u = A[3] + (B[3] - A[3]) * f, calm_ = calm ? 0 : t, run = Math.pow(0.5 + 0.5 * Math.sin(u * 13 - calm_ * 1.5), 4), a = gone_(u) * f_ * Math.min(1, u * 8) * (0.7 + 0.3 * Math.sin(u * 21 + calm_ * 0.4)); haze(x, y, w * 2.1, tall * 2, way, 0.15 * a * (1 + run)); haze(x, y, w * 0.8, tall, lit, (0.13 + 0.27 * run) * a); } }
    }
    const v = to(l.e, l.n, z - ez); if (v[2] > 0.5) { const [x, y] = px(v), r = 44 + 120 * s, h = aim.p0 ? Math.min(H * 1.3 * S.zoom, shot.F * 1.85 / l.d) : Math.max(40 + (kind_(aim) ? 30 : 140) * s, Math.min(H * 0.9 * S.zoom, shot.F * 1.85 / l.d));   /* as big as somebody that far off would be */ const who = kind_(aim), dark = who && /hound|thing|unseen/.test(who[0]); const up = seen_(aim), big = Math.max(s * 0.6, Math.min(aim.k === "crop" ? 1.7 : 2.6, (shot.F * 2.6 / l.d - 46) / 76));   /* it grows as they get nearer, as something about nine feet high would */ if (up); else if (!who) light(Object.assign({ h: 0.4 }, aim, { rank: 0 }), x, y, big, t, aim.dim); else if (!dark && !aim.p0) puff(rgb, x, y - 6, h * 0.3, 0.1);
      if (!who && !up) for (let i = 0; i < 3; i++) { const u = (t * (0.2 + 0.35 * s) + i / 3) % 1; flat(x, y, 10 + u * (50 + 90 * s), i, TAU, 0.5 * (1 - u), 1.6, rgb, "236,246,244", t, i * 2); }
      if (!who && !up) for (let i = 0; i < 4 + 8 * s; i++) { const u = (t * (0.24 + 0.05 * (i % 4)) + i * 0.39) % 1, g = i * 2.4 + t * 0.5; puff(i % 3 ? rgb : "255,226,170", x + Math.cos(g) * (8 + 34 * s) * (1 - u * 0.5), y - u * h * 1.15, 3, 0.5 * Math.sin(u * Math.PI)); }
      if (who) { const h_ = Math.min(h, Math.max(W, 300) * S.zoom * ({ rider: 0.33, coach: 0.27, army: 0.37, hound: 0.44 }[who[0]] || 9) * (aim.p0 ? 1.5 : 1)), hare = who[0] === "hare" && aim.g, n = Ghosts.draw(c, who[0], x, y - (hare ? hare.up * shot.F / l.d : 0), h_, t, (hare ? hare.a : 1) * aim.dim * (0.5 + 0.5 * s) * Math.max(0, Math.min(1, (l.d - 0.45) / 0.9)), { rest: !!aim.sp && (!(aim.pace && aim.pace.v) || !playing(performance.now() / 1000)), floor: l.d < 40 ? (a, b) => { const e = ue * (l.d + b) + un * a, m = un * (l.d + b) - ue * a, p = to(e, m, soil(e, m) - ez); return p[2] > 0.4 ? px(p) : null; } : null, tint: who[1], seed: aim.born ? -aim.born / 3 : (aim.h || 0.3) * 9, calm, base: aim.sp && who[0] === "drummer" ? 0.82 : aim.p0 ? 0.62 : 0.4, float: !!aim.p0, flip: aim.pace && aim.pace.v ? aim.pace.dx * V.r[0] + aim.pace.dy * V.r[1] < 0 : hare && hare.dx * V.r[0] + hare.dy * V.r[1] < 0, lean: aim.g && aim.g.v ? aim.g.v * (aim.g.dx * V.r[0] + aim.g.dy * V.r[1] || 0) * 0.16 : 0, back: aim.pace ? aim.pace.v > 0 && aim.pace.dx * V.f[0] + aim.pace.dy * V.f[1] > 0.3 : aim.g && aim.g.v > 0.12 && aim.g.dx * V.f[0] + aim.g.dy * V.f[1] > 0.3 }), w = h_ * Ghosts.wide(who[0]); if (aim.own) { const g = aim.g || {}, over = g.v ? (g.dx * V.r[0] + g.dy * V.r[1]) : 0; aim.side = (aim.side == null ? 1 : aim.side) + ((over < -0.25 ? -1 : over > 0.25 ? 1 : aim.side || 1) - (aim.side == null ? 1 : aim.side)) * 0.06; const X = x + h_ * 0.14 * aim.side, Y = y - h_ * (0.56 + 0.012 * Math.sin(t * 3) * Math.min(1, (g.v || 0) * 3)), f = 0.8 + 0.12 * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 17.1); haze(X, Y, h_ * 0.3 * f, h_ * 0.3 * f, "255,176,92", 0.34); haze(X, Y, h_ * 0.022, h_ * 0.045 * f, "255,226,160", 0.95); }   /* her candle */ if (who[0] === "unseen" && n !== trod) { if (n) VeilSound.step(s * (0.09 + 0.013 * n)); trod = n; } HIT.push([x - w, y - h, x + w, y, aim]); } }
    if (seen_(aim)) { l.z0 = z; const b = sky_(aim, l, aim.p0 ? Math.min(1, 1.3 - l.d / 60) : s, aim.dim, to, px, V, 0.033, t); if (b) HIT.push([...b, aim]); }
    /* the detector: a thread along the top that shivers, more as you get nearer and turn towards it */
    const face = Math.max(0, Math.cos(off * RAD)) ** 4, amp = (2 + 17 * s) * (0.18 + 0.82 * face), y0 = aimY || (aimY = $("#aim").getBoundingClientRect().bottom + 20); for (const [w, a] of [[6, 0.14], [1.6, 0.95]]) { c.beginPath(); for (let x = 20; x <= W - 20; x += 3) { const m = Math.exp(-(((x - W / 2 - Math.max(-1, Math.min(1, off / 60)) * W * 0.4) / (W * 0.16)) ** 2)), y = y0 + amp * m * (Math.sin(x * 0.19 + t * 9) * 0.6 + Math.sin(x * 0.31 - t * 13.7) * 0.4 + Math.sin(x * 0.07 + t * 3.1) * 0.5); x === 20 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = "rgba(" + rgb + "," + a + ")"; c.lineWidth = w; c.stroke(); }
    if (Math.abs(off) > 24) { const r = off > 0, x = r ? W - 26 : 26, y = H * 0.44, b = 7 * Math.sin(t * 2.6); c.strokeStyle = "rgba(255,226,170,.95)"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - (r ? 10 : -10) + (r ? b : -b), y - 17); c.lineTo(x + (r ? b : -b), y); c.lineTo(x - (r ? 10 : -10) + (r ? b : -b), y + 17); c.stroke(); puff(rgb, r ? W : 0, y, 90, 0.4); }
    const text = aim.test ? say_near(l.d) + (Math.abs(off) < 14 ? ", in front of you" : Math.abs(off) > 140 ? ", behind you" : off > 0 ? ", to your right" : ", to your left") : aim.inside ? (l.d < 1.4 ? "Right beside you" : say_near(l.d) + " off") + (Math.abs(off) < 14 ? ", in front of you" : Math.abs(off) > 140 ? ", behind you" : off > 0 ? ", to your right" : ", to your left") : l.d < 30 ? "You're there" : say_far(l.d) + " " + PTS[Math.round(l.az / 45) % 8] + (Math.abs(off) < 12 ? ", straight ahead" : Math.abs(off) > 150 ? ", behind you" : off > 0 ? ", to your right" : ", to your left"), el = $("#aim small"); if (el.textContent !== text) el.textContent = text;
    if (l.d < 30 && !aim.there && !aim.own && !aim.test) { aim.there = true; if (aim.sp) MET[aim.sp.id] = 1; const p = aim; VeilSound.tap(p.k); setTimeout(() => { if (aim === p && $("#card").hidden && !scan) card(p); }, 1600); }
  }

  let LAST = { f: [0, 0, 0], r: [0, 0, 0], F: 0, z: 0, n: 9 }, shot = { V: null, F: 1 }, was = 0;
  /* the lines are drawn as if from a little way up. Close to a place they are being led to, that comes down to their own eyes, so that the light stands where the place is */
  const eye = () => soil(0, 0) + 1.6 + S.up * (aim && aim.test ? 0 : aim && S.me ? Math.min(1, Math.max(0, (aim.d - 40) / 700)) : 1);
  function draw() {
    const V = view(), F = lens(), R = S.far * MI, now = performance.now(), t = calm ? 3 : now / 1000, dt = Math.min(0.06, (now - was) / 1000 || 0.016), ez = eye(); was = now; moved(dt, V); listen(V, now); for (const i of [0, 1]) STILL[i] += (GONE_[i] - STILL[i]) * Math.min(1, dt * 4.5); apart(dt); if (aim && aim.own && aim.p0 && !calm) wander(dt, t); else if (aim && S.me && !calm && (kind_(aim) || [])[0] === "hare" && (aim.p0 || aim.d < 120)) bound(t); slide(dt); turnRose(V, dt); shot = { V, F, z: ez }; land.eye(Math.round(ez * 2) / 2); const spun = Math.abs(V.f[0] - LAST.f[0]) + Math.abs(V.f[1] - LAST.f[1]) + Math.abs(V.f[2] - LAST.f[2]) + Math.abs(V.r[2] - LAST.r[2]) + Math.abs(F - LAST.F) + Math.abs(ez - LAST.z); LAST.n++;   /* the dots move slowly, so while the phone is held still they are only drawn one time in three */
    const bare = !document.body.classList.contains("on-cam"), walled = land.walled && land.walled(); document.body.classList.toggle("hills", bare); document.body.classList.toggle("walled", !!walled); if ((bare || walled || +$("#gr").value) && (bare !== LAST.bare || spun > 0.0025 || LAST.n > 2 || scan)) { LAST = { f: V.f, r: V.r, F, z: ez, n: 0, bare }; land.draw(V, F, W, H, ez, t, R, scan ? (now - scan.t0) / 1000 : -1, bare ? 0.12 + 0.9 * $("#gr").value / 100 : 0, walled ? $("#gr").value / 100 : 1); }
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); HIT = []; LHIT = [];
    const to = (e, n, z) => { const p = [e, n, z]; return [dot(p, V.r), dot(p, V.u), dot(p, V.f)]; }, px = (p) => [W / 2 + F * p[0] / p[2], H / 2 - F * p[1] / p[2]];
    /* a piece from a to b, with whatever is behind the camera cut off */
    const seg = (a, b) => { const N = 1; if (a[2] < N && b[2] < N) return null; if (a[2] < N || b[2] < N) { const t = (N - a[2]) / (b[2] - a[2]), m = a.map((v, i) => v + (b[i] - v) * t); if (a[2] < N) a = m; else b = m; } return [px(a), px(b)]; };
    if (!document.body.classList.contains("on-cam")) { const e = Math.asin(V.f[2]); $("#land").style.transform = "translateY(" + Math.max(-H * 0.49, Math.min(H * 0.49, F * Math.tan(e))) + "px) scaleY(2.2)"; }
    c.globalCompositeOperation = "lighter";
    /* mist lying along the skyline, and moving */
    for (let i = 0; i < 16; i++) { const a = (i * 22.5 + t * (0.25 + 0.11 * (i % 4)) * (i % 2 ? 1 : -1)) * RAD, p = to(1e4 * Math.sin(a), 1e4 * Math.cos(a), -110 - 130 * (i % 3)); if (p[2] < 3000) continue; const [x, y] = px(p), w = F * 0.62, h = F * 0.15; c.globalAlpha = 0.36 + 0.22 * Math.sin(t * 0.21 + i * 2); c.drawImage(FOG, x - w / 2, y - h / 2, w, h); } c.globalAlpha = 1;
    if (!calm) sky(to, px, V, t);
    const taken = [], TAG = [], ARR = []; c.lineCap = "round";
    /* the lines, laid over the real ground. Light runs along them, away from you, and where a hill is in the way they show through it faintly */
        /* how much light has gone into each small square of the screen already. James, 28 December, 16:07, looking 150 miles: "it shouldn't be whiting out". Far off, every line runs into the same skyline and their light adds up, so once a square has as much as one good line would give it, the rest only add a little, and then nothing */
    const gw = Math.ceil(W / 9) + 1, FULL = new Float32Array(gw * (Math.ceil(H / 9) + 1)), room_ = (x, y, a, most) => { const q = (y / 9 | 0) * gw + (x / 9 | 0); if (!(q >= 0 && q < FULL.length)) return 1; const was_ = FULL[q]; if (was_ > most * 2.4) return 0; FULL[q] = was_ + a; return was_ < most ? 1 : (most / was_) ** 3; };
    for (const L of LINES) {
      let best = null; const on = sel === L ? 1.7 : 1;
      for (const run of L.runs) { let a = to(run[0].e, run[0].n, run[0].z + 0.5 - ez); for (let i = 1; i < run.length; i++) {
        const r = run[i], b = to(r.e, r.n, r.z + 0.5 - ez), s = seg(a, b); a = b; if (!s) continue; const [p, q] = s; if (Math.max(p[0], q[0]) < -60 || Math.min(p[0], q[0]) > W + 60 || Math.max(p[1], q[1]) < -60 || Math.min(p[1], q[1]) > H + 60) continue;
        const way = L.k === "trail" ? 0.45 : 1, d = (r.d + run[i - 1].d) / 2, hid = land.hidden(r.e, r.n, r.z), T_e = run[run.length - 1].s, tail = run.end ? Math.min(1, 0.06 + Math.min((r.s + run[i - 1].s) / 2, T_e - (r.s + run[i - 1].s) / 2) / run.end) : 1, f = Math.max(0.14, 1 - Math.sqrt(d / R)) * (hid ? 0.3 : 1) * on * way, w = Math.max(1.1, Math.min(6, 900 / (d + 160))), g = Math.log(d + 30) * 5.2 - t * 1.9 + L.d % 7, v = Math.pow(0.5 + 0.5 * Math.sin(g), 5), m = 0.62 + 0.38 * Math.sin(g * 0.31 + 2);
        /* James, 28 December: "more organic and not as vector based. Still a good strength, but not quite as hard edged". So it isn't a stroke: it's soft lights laid along it, that wander a little to either side and are thicker in some places than others */
        { const X = q[0] - p[0], Y = q[1] - p[1], len = Math.hypot(X, Y) || 1, r0 = (w * 1.25 + 2.2) * Math.sqrt(S.zoom), n_ = Math.max(1, Math.min(900, Math.ceil(len / (r0 * 0.6)))), nx = -Y / len, ny = X / len, b0 = Math.log(run[i - 1].d + 30) * 23 + L.d % 11, b1 = Math.log(r.d + 30) * 23 + L.d % 11, A = tail * Math.min(1, (0.2 + 0.7 * f) * m + 0.6 * v * f);
          for (let k = 0; k < n_; k++) { const u = (k + 0.5) / n_, B = b0 + (b1 - b0) * u, o = (Math.sin(B * 0.9 + t * 0.35) + 0.6 * Math.sin(B * 2.3 - t * 0.6)) * r0 * 0.42, z = 0.62 + 0.3 * Math.sin(B * 1.7 - t * 0.5) + 0.22 * Math.sin(B * 4.1 + t * 0.9), x = p[0] + X * u + nx * o, y = p[1] + Y * u + ny * o; if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue; const q_ = x < 0 || x > W ? 1 : room_(x, y, A * (0.35 + 0.8 * z), d > 11000 ? 0.75 : 2.6); if (!q_) continue; if (!(k & 1)) haze(x, y, r0 * (2.6 + z), r0 * (2.6 + z), COL[L.k], 0.27 * q_ * A * (0.5 + z)); haze(x, y, r0 * (0.75 + 0.6 * z), r0 * (0.75 + 0.6 * z), WARM[L.k] || (WARM[L.k] = COL[L.k].split(",").map((c_) => Math.round(+c_ + (255 - c_) * 0.45)).join(",")), 0.5 * q_ * A * (0.35 + 0.8 * z)); } }
        LHIT.push([p, q, L]); if (v > 0.93 && !hid && !calm && tail > 0.6) puff(COL[L.k], q[0], q[1], 6 + 3 * w, 0.2 * f);
        const y = Math.abs(q[1] - H * 0.6); if (!hid && q[0] > W * 0.12 && q[0] < W * 0.88 && q[1] < H - 170 && (!best || y < best.y)) best = { x: q[0], q: q[1], y, d };
      } }
      if (best) TAG.push(Object.assign(best, { L }));
    }
    const CROWD = {}; for (const p of LIGHTS) { const z = p.z - ez, v = to(p.e, p.n, z); if (v[2] < 1) continue; const [x, y] = px(v); if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue; const near = 1 - Math.sqrt(p.d / R), hid = land.hidden(p.e, p.n, p.z + 6); p.hid = hid; const c1 = x / 34 | 0, many = (CROWD[c1] = (CROWD[c1] || 0) + 1); light(p, x, y, near, t, (many > 2 ? Math.max(0.16, 0.8 / many) : 1) * (aim && aim.name === p.name ? 0.35 : hid ? 0.5 : 1) * (sel === p ? 1.4 : 1)); if (seen_(p) && !(aim && aim.name === p.name)) { const b = sky_(p, p, Math.max(0, Math.min(1, 1 - Math.log(p.d / 25) / Math.log(640))), hid ? 0.5 : 0.85, to, px, V, dt, t); if (b) HIT.push([...b, p]); } ARR.push({ p, x, y, near, hid }); HIT.push([x - 22, y - 22, x + 22, y + 22, p]); }
    walkers(to, px, t, ez);
    if (LAY.sky && S.me) heavens(to, px, t, ARR);
    if (aim && S.me && !scan && kind_(aim)) { const l = where(); Near.draw(c, { to, px, V, F, W, H, t, near: near_(), az: l.az, calm }); }   /* before the ghost, so that it stands in front of the dark */
    if (S.me) haunted(to, px, V, t, ez); if (aim && S.me) led(to, px, V, t, ez); if (!calm) dash(to, px, V, t);
    if (!calm && !(aim && S.me && kind_(aim) && near_() > 0.45)) wisps(to, px, V, dt, t);   /* they keep away from a ghost */
    c.globalCompositeOperation = "source-over";
    if (sel && !sel.line) { const o = ARR.find((o) => o.p === sel); if (o) { c.strokeStyle = "#ffcf87"; c.lineWidth = 1.6; c.beginPath(); c.arc(o.x, o.y, 15 + 1.5 * Math.sin(t * 2.4), 0, TAU); c.stroke(); } }
    const busy = scan && now - scan.t0 < 1e9 ? 0.28 : 1;   /* the names step back while a shape is being looked at */
    const free = (x, y, w, h) => !taken.some((b) => x < b[2] + 5 && x + w > b[0] - 5 && y < b[3] + 2 && y + h > b[1] - 2);
    wd.setTransform(D2, 0, 0, D2, 0, 0); if (wrote) wd.clearRect(0, 0, W, H); wrote = ARR.length + TAG.length;
    const word = (t, x, y, col) => { wd.lineWidth = 4; wd.lineJoin = "round"; wd.strokeStyle = "rgba(4,8,12,.8)"; wd.strokeText(t, x, y); wd.fillStyle = col; wd.fillText(t, x, y); };
    { const g = aim && HIT.find((q) => q[4] === aim); if (g) taken.push([g[0] - 14, g[1], g[2] + 14, g[3]]); if (ROSE.on && H > 480) taken.push([W - 112, 140, W, 256]); if (big && big.near < 900) taken.push(big.span); }   /* no names written across a ghost */
    wd.textBaseline = "top"; let shown = 0; ARR.sort((a, b) => (a.p.rank || 0) - (b.p.rank || 0));   /* the haunted places are named first, the nearest of them lowest */
    for (const { p, x, y, near, hid } of ARR) {
      if (shown > 14 || x < 0 || x > W) continue; const rgb = COL[p.k] || COL.haunt, fs = Math.round(14 + 5 * near); wd.font = fs + 'px "IM Fell English",Georgia,serif'; const w1 = wd.measureText(p.name).width, far = p.sub != null ? p.sub : say_far(p.d); wd.font = "13px Spectral,Georgia,serif"; const w = Math.max(w1, wd.measureText(far).width), h = fs + 17, x0 = Math.max(8, Math.min(W - w - 8, x - w / 2));
      for (let k = 0; k < 8; k++) { const y0 = y - 30 - 18 * near - h - k * 19; if (y0 < 30 || !free(x0, y0, w, h)) continue; taken.push([x0, y0, x0 + w, y0 + h]); shown++; if (!p.bare) HIT.push([x0 - 4, y0 - 4, x0 + w + 4, y0 + h + 4, p]); wd.globalAlpha = busy * (hid ? 0.72 : 1);
        const q = wd.createLinearGradient(0, y0 + h, 0, y); q.addColorStop(0, "rgba(" + rgb + ",0)"); q.addColorStop(1, "rgba(" + rgb + ",.6)"); wd.strokeStyle = q; wd.lineWidth = 1; wd.beginPath(); wd.moveTo(x, y - 5); wd.lineTo(x, y0 + h + 1); wd.stroke();
        wd.font = fs + 'px "IM Fell English",Georgia,serif'; word(p.name, x0 + (w - w1) / 2, y0, p.rank ? "#d5d9d6" : "#fff"); wd.font = "13px Spectral,Georgia,serif"; word(far, x0 + (w - wd.measureText(far).width) / 2, y0 + fs + 1, "#c4cdd0"); wd.globalAlpha = 1; break; }
    }
    /* the lines' own names, nearest first */
    wd.globalAlpha = busy; wd.font = 'italic 15px "IM Fell English",Georgia,serif'; TAG.sort((a, b) => a.d - b.d).filter((x, i, A) => x.L.k !== "trail" || A.findIndex((y) => y.L.k === "trail") === i).slice(0, 6).forEach((t) => { const w = wd.measureText(t.L.n).width, x = Math.min(W - w - 8, t.x + 9), y = t.q + 3; if (y > 30 && free(x, y, w, 17)) { taken.push([x, y, x + w, y + 17]); HIT.push([x - 4, y - 8, x + w + 4, y + 26, t.L]); word(t.L.n, x, y, "rgb(" + COL[t.L.k] + ")"); } }); wd.globalAlpha = 1;
    if (scan) found(to, px, now); else if (left) remain(to, px, now);
    return V;
  }

  /* ---------- the scan ---------- a light goes across, the edges it finds catch fire, the old rules are tried on them, and one holds or none does */
  const kept = (Q, V, F) => Q.map(([x, y]) => { const a = (x - W / 2) / F, b = (H / 2 - y) / F; return V.f.map((v, i) => v + a * V.r[i] + b * V.u[i]); });   /* a spot on the screen, kept as a direction, so that it stays where it was when the phone moves */
  function begin_scan() {
    shut(true); wipe(); const V = view(), F = lens(), ez = eye(), top = 40, foot = Math.max($("#foot").offsetHeight + 6, H > W ? H * 0.42 : 0); let P = [];
    const see = (e, n, z) => { const p = [e, n, z - ez], w = dot(p, V.f); if (w < 1) return null; const x = W / 2 + F * dot(p, V.r) / w, y = H / 2 - F * dot(p, V.u) / w; return x > 6 && x < W - 6 && y > top && y < H - foot ? [x, y] : null; };
    LIGHTS.forEach((p) => { if (P.length > 7) return; const s = see(p.e, p.n, p.z); if (s && P.every((q) => Math.hypot(q.x - s[0], q.y - s[1]) > 26)) P.push({ x: s[0], y: s[1], w: 1e9, name: p.name }); });
    const film = document.body.classList.contains("on-cam") && cam.videoWidth; let E = null; if (film) try { E = Eye.see(cam, cam.videoWidth, cam.videoHeight, W, H, top, foot, S.zoom); P = P.concat(E.points); if (P.length < 9) P = P.concat(Scan.points(cam, W, H, top, foot, S.zoom)); } catch (e) { E = null; }
    if (S.me && land.level()) P = P.concat(land.marks(see).slice(0, 900).map((p) => Object.assign(p, { ground: true })));
    P = Scan.thin(P, Math.min(W, H) * 0.06, 28); let J = P.length > 3 || E ? Scan.judge(P, [10, top, W - 10, H - foot], lastKind, E) : null; if (shapes_) { const x = Scan.sample(shapes_, [30, top + 60, W - 30, H - foot - 20]); P = x.P; J = { step: () => performance.now() - scan.t0 > 1800, best: () => x.r }; }
    const K = (Q) => kept(Q, V, F); scan = { t0: performance.now(), P: P.map((p) => ({ x: p.x / W, q: K([[p.x, p.y]])[0], name: p.name })), J, K, r: null, edges: E && !shapes_ ? E.segs.slice(0, 36).map((g) => ({ x: Math.min(g.x0, g.x1) / W, q: K([[g.x0, g.y0], [g.x1, g.y1]]) })).concat(E.arcs.map((a) => ({ x: a.x / W, q: K(Array.from({ length: 13 }, (_, i) => [a.x + a.r * Math.cos(a.from + a.span * i / 12), a.y + a.r * Math.sin(a.from + a.span * i / 12)])) }))) : [], lines: [], guide: [], on: [], pairs: Array.from({ length: 16 }, () => [Math.floor(Math.random() * P.length), Math.floor(Math.random() * P.length)]), done: false };
    document.body.classList.add("scanning");
  }
  /* a line of the found shape. James, 28 December: "don't make everything quite so vector... a bit more organic, like the ley lines. They can still be strong". So nothing in a scan is stroked: soft lights are laid along it,
     wandering a little to either side, thick here and nearly gone there. P is where it goes on the screen. Gives back where it has got to */
  function soft(P, a, r0, col, warm, t, seed) {
    let s = 0, tip = P[0]; const step = r0 * 0.55; let next = step / 2;
    for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], X = P[i][0] - x0, Y = P[i][1] - y0, len = Math.hypot(X, Y); if (len < 0.01) continue; const nx = -Y / len, ny = X / len;
      if (len > 6000 || Math.max(x0, x0 + X) < -40 || Math.min(x0, x0 + X) > W + 40 || Math.max(y0, y0 + Y) < -40 || Math.min(y0, y0 + Y) > H + 40) { s += len; next = Math.max(next, s); tip = P[i]; continue; }
      for (; next < s + len; next += step) { const u = (next - s) / len, B = next / (r0 * 3.1) + seed * 5, o = (Math.sin(B * 0.42 + t * 0.35) + 0.6 * Math.sin(B * 1.13 - t * 0.6)) * r0 * 0.4, z = Math.max(0.08, 0.62 + 0.34 * Math.sin(B * 0.53 - t * 0.5 + seed) + 0.24 * Math.sin(B * 1.37 + t * 0.9)), m = 0.7 + 0.3 * Math.sin(B * 0.17 - t * 0.8), x = x0 + X * u + nx * o, y = y0 + Y * u + ny * o;
        haze(x, y, r0 * (2.7 + 1.3 * z), r0 * (2.7 + 1.3 * z), col, 0.12 * a * m * (0.5 + z)); haze(x, y, r0 * (0.7 + 0.65 * z), r0 * (0.7 + 0.65 * z), warm, 0.58 * a * m * (0.3 + 0.8 * z)); }
      s += len; tip = P[i]; } return tip;
  }
  function found(to, px, now) {
    if (scan.J && scan.J.step(9)) { const r = (scan.r = scan.J.best(true)); scan.J = null; if (r) { lastKind = [r.kind, ...lastKind].slice(0, 3); Object.assign(scan, { lines: r.lines.map(scan.K), guide: r.guide.map(scan.K), on: scan.K(r.on.map((p) => [p.x, p.y])) }); } }
    if (scan.J && now - scan.t0 > 2900) scan.t0 = now - 2900;   /* still working it out */
    const u = (now - scan.t0) / 1000, sp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x)), at = (q) => { const p = to(...q); return p[2] > 0.05 ? px(p) : null; }; c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = c.lineJoin = "round";
    if (u < 1.8) { const x = (u / 1.5) * (W + 160) - 80, g = c.createLinearGradient(x - 120, 0, x + 34, 0); [[0, 0], [0.45, 0.06], [0.7, 0.2], [0.8, 0.42], [0.88, 0.2], [1, 0]].forEach(([k, a]) => g.addColorStop(k, "rgba(176,236,226," + a + ")")); c.fillStyle = g; c.fillRect(x - 120, 0, 154, H); }
    const fade = scan.r ? 1 - 0.55 * sp((u - 4.6) / 1.5) : 1 - sp((u - 4) / 1.5);
    for (const g of scan.edges) { const a = u - g.x * 1.4; if (a < 0) continue; const Q = g.q.map(at); if (Q.some((q) => !q)) continue; const k = Math.min(1, a * 2.5), v = (0.34 + 0.5 * Math.exp(-a * 1.6)) * fade * (scan.r ? 0.6 : 1); for (let i = 1; i < Q.length; i++) { const L = Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]), n = Math.max(1, Math.min(40, Math.round(L * k / 6))); for (let j = 0; j < n; j++) { const f = (j + 0.5) / n * k, z = 0.7 + 0.5 * Math.sin(j * 1.9 + now / 300 + i); haze(Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * f + Math.sin(j * 2.7 + now / 500) * 0.8, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * f + Math.cos(j * 3.1 + now / 460) * 0.8, 5 * z + 2, 5 * z + 2, "150,220,232", v * z * 0.6); } } }
    for (const p of scan.P) { const a = u * 1.0 - p.x * 1.4; if (a < 0) continue; const s = at(p.q); if (!s) continue; const k = Math.exp(-a * 2.2); puff("190,236,240", s[0], s[1], 7 + 20 * k, (0.5 + 0.5 * k) * fade); }
    if (u > 1.5 && u < 3.3) { const k = Math.floor((u - 1.5) / 0.12), w = 1 - ((u - 1.5) / 0.12 % 1); for (let j = 0; j < 3; j++) { const q = scan.pairs[(k + j * 5) % 16], a = scan.P[q[0]], b = scan.P[q[1]], A = a && at(a.q), B = b && at(b.q); if (!A || !B || a === b) continue; const D = Math.hypot(B[0] - A[0], B[1] - A[1]); soft((k + j) % 2 ? [A, B] : Array.from({ length: 33 }, (_, i) => [A[0] + D * Math.cos(i / 32 * TAU), A[1] + D * Math.sin(i / 32 * TAU)]), 0.5 * w, 1.6, "170,216,236", "220,240,246", now / 1000, k + j); } }
    const dim = scan.r && scan.r.faint ? 0.55 + 0.2 * Math.sin(now / 900) : 1;
    const run = (Q, v, a, r0, col, warm, seed) => { if (v <= 0) return; let part = []; const go = (P, last) => { if (P.length > 1) { const tip = soft(P, a * dim, r0, col, warm, now / 1000, seed); if (last && v < 1 && tip) puff("255,220,150", ...tip, 24, 0.9); } }, n = (Q.length - 1) * v, k = Math.floor(n); for (let i = 0; i <= Math.min(Q.length - 1, k + 1); i++) { let q = Q[i]; if (i > k) { const f = n - k, b = Q[k]; q = b.map((x, j) => x + (q[j] - x) * f); } const s = at(q); if (!s) { go(part); part = []; continue; } part.push(s); } go(part, true); };
    if (scan.r) { const b = 0.88 + 0.12 * Math.sin(now / 620); scan.guide.forEach((g, i) => run(g, sp((u - 3 - i * 0.12) / 1.5), 0.42, 1.9, "168,204,236", "214,230,246", i * 3.1)); scan.lines.forEach((l, i) => run(l, sp((u - 4) / 1.9), b, 4.6, "255,190,92", "255,236,196", 7 + i * 2.3)); scan.on.forEach((q, i) => { const s = at(q), k = sp((u - 4.2 - i * 0.2) / 0.6) * dim; if (s) { haze(...s, 30 + 5 * Math.sin(now / 700 + i * 2), 30 + 5 * Math.cos(now / 830 + i), "255,206,124", 0.5 * k); puff("255,206,124", ...s, 15 + 4 * Math.sin(now / 520 + i), k); puff("255,246,224", ...s, 6, k); } }); }
    c.restore(); if (!scan.done && u > (scan.r ? 6.1 : 3.9)) { scan.done = true; document.body.classList.remove("scanning"); told_scan(); }
  }
  function told_scan() {
    const r = scan.r; if (!r) { const [h, t] = Scan.none(); return card({ name: h, text: () => t, scan: true }); } const [h, look, lore] = Scan.say(r), n = [...new Set(r.on.map((p) => p.name).filter(Boolean))];
    card(scan.said = { k: "shape", name: h, text: () => look, more: lore, tag: n.length ? (n.length > 1 ? n.slice(0, -1).join(", ") + " and " : "") + n[n.length - 1] + (n.length > 1 ? " are on it" : " is on it") : "", after: Scan.odds(r), scan: true, keep: true });
  }
  /* the picture, with the shape on it, made only when it's asked for and handed to the phone */
  async function keep() {
    const z = Math.min(2, devicePixelRatio || 1), o = paint(W * z, H * z, (g) => { g.scale(z, z); g.fillStyle = "#0a1420"; g.fillRect(0, 0, W, H); if (document.body.classList.contains("on-cam")) { const k = Math.max(W / cam.videoWidth, H / cam.videoHeight) * S.zoom, w = cam.videoWidth * k, h = cam.videoHeight * k; g.drawImage(cam, (W - w) / 2, (H - h) / 2, w, h); g.globalCompositeOperation = "saturation"; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "multiply"; g.fillStyle = "#3a5f85"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over"; } draw(); g.globalAlpha = +getComputedStyle($("#ground")).opacity; g.drawImage($("#ground"), 0, 0, W, H); g.globalAlpha = 1; g.drawImage(cv, 0, 0, W, H); g.drawImage(wd.canvas, 0, 0, W, H); g.font = '16px "IM Fell English",Georgia,serif'; g.fillStyle = "rgba(233,226,208,.85)"; g.textAlign = "center"; g.fillText("The Haunted Isles", W / 2, H - 22); });
    const b = await new Promise((ok) => o.toBlob(ok, "image/jpeg", 0.9)), f = new File([b], "secret-geometry.jpg", { type: "image/jpeg" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {}); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  }

  /* ---------- the card ---------- what a tap says, and the way on to the site */
  function card(x) {
    const i = x.im && x.im(), t = x.text ? x.text() : "", b = $("#card"), far = x.own ? "" : x.line ? (x.d < 30 ? "under your feet" : say_far(x.d) + " " + PTS[Math.round(x.az / 45) % 8]) : x.d != null ? say_far(x.d) + " " + PTS[Math.round(x.az / 45) % 8] + (x.hid ? ", behind the hills" : "") : "";
    b.innerHTML = '<button type="button" class="v-x" aria-label="Close">&times;</button><div class="v-top">' + (i ? '<img src="' + esc(i.f) + '" alt=""' + (i.p ? ' style="object-position:' + esc(i.p) + '"' : "") + ">" : "") + "<div><h2>" + esc(x.called || x.name) + "</h2>" + (x.pl || far ? "<small>" + [x.pl, far].filter(Boolean).map(esc).join("<br>") + "</small>" : "") + "</div></div>" + (x.tag ? '<p class="v-tag">' + esc(x.tag) + "</p>" : "") + (t ? t.split("\n\n").map((q) => "<p>" + esc(q) + "</p>").join("") : "") + (x.more ? "<p>" + esc(x.more) + "</p>" : "") + (x.after ? '<p class="v-sm">' + esc(x.after) + "</p>" : "") + '<div class="v-end">' + (x.href ? '<a class="v-go" href="' + esc(x.href) + '" target="_blank">' + esc(x.go || "Read about it") + "</a>" : "") + (x.own ? !OWN ? "" : '<button type="button" data-c="move">Move her</button><button type="button" data-c="gone">Take her away</button>' : x.lat != null && !x.noled && x.d > 30 && !(aim && (aim.who || aim.name) === (x.who || x.name)) ? '<button type="button" data-c="lead">Lead me there</button>' : "") + (aim && x === aim && aim.there && next() ? '<button type="button" class="v-go" data-c="next">On to ' + esc(next().n) + "</button>" : "") + (aim && x === aim && aim.there && aim.sp && after_() ? '<button type="button" class="v-go" data-c="spot">On to ' + esc(after_().near) + "</button>" : "") + (aim && x === aim && aim.there ? '<a href="diary.html">Write it in your ghost diary</a>' : "") + (x.scan ? '<button type="button" class="v-go" data-c="again">Scan again</button>' : "") + (x.keep ? '<button type="button" data-c="keep">Save the picture</button><button type="button" data-c="wipe">Clear the shape</button>' : "") + "</div>";
    b.classList.toggle("v-scan", !!x.scan); b.hidden = false; b.scrollTop = 0; /* in this order: something hidden can't be scrolled, so a long one used to open wherever the last one was left (James, 28 December, 19:31) */ $("#foot").hidden = true;
  }
  /* what a scan found stays where it is when its words are put away, a little quieter, until it's wiped off or something else is scanned (James, 28 December, 19:31). A tap on it brings the words back, and the button that clears it is in there with them: on the screen by itself it was "really intrusive" (20:02) */
  let left = null; const wipe = () => { left = null; shut(true); };
  function remain(to, px, now) {
    const at = (q) => { const p = to(...q); return p[2] > 0.05 ? px(p) : null; }, up = Math.min(1, (now - left.since) / 900), a = (left.faint ? 0.36 : 0.62) * (1 - 0.1 * Math.sin(now / 900)) * (0.6 + 0.4 * up); c.save(); c.globalCompositeOperation = "lighter"; let k = 0;
    for (const [G, v, r0, col, warm] of [[left.guide, 0.3, 1.7, "168,204,236", "214,230,246"], [left.lines, 1, 3.8, "255,190,92", "255,236,196"]]) for (const g of G) { let part = [], was_ = null; k++; const go = () => { if (part.length > 1) soft(part, a * v, r0, col, warm, now / 1000, k * 2.3); part = []; }; for (const q of g) { const s = at(q); if (!s) { go(); was_ = null; continue; } if (was_ && v === 1) LHIT.push([was_, s, left]); part.push(s); was_ = s; } go(); }
    for (const q of left.on) { const s = at(q); if (s) { haze(...s, 24, 24, "255,206,124", 0.4 * a); puff("255,246,224", ...s, 6, a); HIT.push([s[0] - 20, s[1] - 20, s[0] + 20, s[1] + 20, left]); } } c.restore();
  }
  function shut(all) { if ($("#card").hidden && !scan) return; if (scan && scan.done && scan.r && !all) left = Object.assign({ lines: scan.lines, guide: scan.guide, on: scan.on, faint: scan.r.faint, since: performance.now() }, scan.said); $("#card").hidden = true; $("#foot").hidden = false; sel = null; scan = null; document.body.classList.remove("scanning"); }
  /* James, 28 December, 15:52: he'd gone through to Watling Street and the way back was "List". So whatever is read opens on top, with this page still running underneath, and its way back is "The veil", which shuts it (js/nav.js and js/app.js) */
  $("#card").addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (!a) return; e.preventDefault(); const out = new URL(a.href).origin !== location.origin; if (!out) try { sessionStorage.setItem("hi-back", JSON.stringify(["The veil", "veil.html", Date.now()])); } catch (x) { /* private window */ } if (out) window.open(a.href, "_blank", "noopener"); else if (!window.open(a.href, "_blank")) location.href = a.href; try { sessionStorage.removeItem("hi-back"); } catch (x) { /* private window */ } });
  $("#card").addEventListener("click", (e) => { const k = e.target.closest("[data-c]"); if (e.target.closest(".v-x")) shut(); else if (k && k.dataset.c === "again") begin_scan(); else if (k && k.dataset.c === "wipe") wipe(); else if (k && k.dataset.c === "lead") lead(sel); else if (k && k.dataset.c === "spot") nearest(); else if (k && k.dataset.c === "next") { const n = next(); stop++; lead(goal(n)); } else if (k && k.dataset.c === "gone") away(); else if (k && k.dataset.c === "move") { away(); aimed_ = false; hush("Point the phone at where you want her."); } else if (k) keep(); });
  const gap = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
  function tap(x, y) {
    quietTill = 0;
    if (scan && !scan.done) return; let best = null, m = 1e9; for (const [a, b, c1, d, p] of HIT) if (x > a && x < c1 && y > b && y < d) { const q = Math.hypot(x - (a + c1) / 2, (y - (b + d) / 2) * 1.6); if (q < m) { m = q; best = p; } }
    if (!best) { m = 20; for (const [a, b, L] of LHIT) { const d = gap([x, y], a, b); if (d < m) { m = d; best = L; } } } if (!best) return shut(); shut(); sel = best; VeilSound.tap(best.k); if (kind_(best)) Ghosts.wake(performance.now() / 1000); if (best.test) return; card(best);
  }

  /* ---------- the figures at the foot ---------- */
  const PTS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"], LOG = []; const FIG = TRIAL && Q.has("figures"); let told = 0;
  const swing = (k) => { let m = 0, n = LOG.length; if (n < 5) return null; const b = LOG[0][k]; if (b == null) return null; const A = LOG.map((x) => wrap((x[k] == null ? b : x[k]) - b)); m = Math.max(...A) - Math.min(...A); return m.toFixed(1) + "\u00b0"; };
  function figures(V, now) {
    const az = turn(Math.atan2(V.f[0], V.f[1]) / RAD), el = Math.asin(Math.max(-1, Math.min(1, V.f[2]))) / RAD; LOG.push({ t: now, az, raw: M.raw }); while (LOG.length && now - LOG[0].t > 5000) LOG.shift();
    if (!FIG || now - told < 250) return; told = now; const row = [], add = (a, b) => row.push("<dt>" + a + "</dt><dd>" + b + "</dd>");
    add("Steps", J.n + ", " + Math.hypot(...GONE_).toFixed(1) + " m"); add("Facing", Math.round(az) % 360 + "\u00b0, " + PTS[Math.round(az / 45) % 8] + (Math.abs(el) < 0.5 ? ", level" : ", tilted " + Math.abs(Math.round(el)) + "\u00b0 " + (el < 0 ? "down" : "up")));
    if (live()) { add("Compass", (M.bad ? "not sure of north" : M.acc > 0 ? "right to within " + Math.round(M.acc) + "\u00b0" : "working, gives no accuracy") + (S.held ? ", not being used" : "")); add("Moved in 5 seconds", "picture " + (swing("az") || "\u2013") + ", compass " + (swing("raw") || "\u2013")); }
    add("Moved by hand", (S.hand > 0 ? "+" : "") + S.hand.toFixed(1) + "\u00b0" + (S.held && M.gap != null ? ", compass now " + Math.abs(M.gap).toFixed(1) + "\u00b0 away" : ""));
    add("Standing", (HERE.length ? "at " + esc(HERE[0].name) : S.me.lat.toFixed(4) + ", " + S.me.lon.toFixed(4)) + (S.fake ? " (pretend)" : S.acc != null ? ", to within " + Math.round(S.acc / 0.9144) + " yards" : ""));
    if (close) add("Nearest line", esc(close.n) + (close.d < 30 ? ", under your feet" : ", " + say_far(close.d) + " " + PTS[Math.round(close.az / 45) % 8])); $("#nums").innerHTML = row.join("");
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);

  /* ---------- plain messages, one at a time ---------- */
  let quietly = "", quietTill = 0; const hush = (t) => { quietly = t; quietTill = performance.now() + 5000; };
  let aimed_ = false, stop = 0; const next = () => TO[stop + 1] && DATA.g.places.find((p) => p.id === TO[stop + 1]); const TELL = {}; const say = (t) => { const b = $("#say"); b.textContent = t || ""; b.hidden = !t; };
  function tell() {
    if (!S.on) return; const now = performance.now(); let t = "";
    document.body.classList.toggle("walking", !!walking && performance.now() - walking < 4000);   /* no words: the lights sink a little while they walk, and come back when they stop */
    if (live()) delete TELL.motion; $("#as").hidden = !(!S.me && TELL.pos) || !!scan; $("#put").hidden = !(LAY.own && !room && S.me && (live() || S.fake) && !scan && $("#card").hidden); if (LAY.own && room && S.me && !S.fake && !aim && !aimed_ && !TO.length && (OWN || (performance.now() - began > 20000 && lay(room.lon, room.lat).d < 400))) { aimed_ = true; lead(own()); } if (!aim && !scan && S.me && LAY.places && $("#card").hidden && performance.now() - began > 4000) { const h = HERE.find((p) => p.k === "haunt" && !p.noled && !GONE[p.gid]); if (h) lead(h); } if (TELL.motion || TELL.cam || TELL.pos) t = [TELL.pos, TELL.motion, TELL.cam].filter(Boolean).join("\n\n"); else if (!S.me) t = "Finding where you are\u2026";
    else if (!S.fake && M.bad && !S.held) t = "The compass isn't sure of north. Wave the phone in a figure of eight, away from cars and gates."; else if (!S.fake && !live() && now - began > 5000) t = M.q ? "Hold the phone upright, as if you were taking a picture." : "This has no compass, so drag the picture to turn it."; if (!t && performance.now() < quietTill) t = quietly; if ($("#say").textContent !== t) say(t);
  }

  /* ---------- starting and stopping ---------- */
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function here(p) { const q = { lat: p.coords.latitude, lon: p.coords.longitude }; const w = p.coords.speed > 0.8 && p.coords.accuracy < 20; if (w && paced && !(aim && aim.own)) walking = performance.now(); paced = w;   /* two readings running, out of doors: indoors a phone thinks it is walking when it isn't */ S.acc = p.coords.accuracy; delete TELL.pos; if (!S.me) { S.me = q; for (const i of [0, 1]) T_[i] = C_[i] = DONE[i] = 0; laid = 0; best = S.acc; land.me = q; land.here(q); lay_all(); miles_off(); return; }
    const l = lay(q.lon, q.lat), off = Math.hypot(l.e - T_[0], l.n - T_[1]), now = performance.now(), going = now - Math.max(J.at, crept) < 4000 || p.coords.speed > 0.7, k = S.acc > 14 && best < 1e8 && now - Math.max(J.at, crept) < 90000 ? (off > S.acc * 1.4 + 4 ? Math.min(0.5, (off - S.acc * 1.4) / off) : 0) /* indoors. It only knows that they're somewhere in a ring that wide, so while they're inside it the steps are believed, and it doesn't pull them back to the middle (James, 28 December, 19:26) */ : off > 3 * S.acc + 40 || (S.acc < best * 0.7 && now - began < 40000) ? 1 : going ? Math.max(0.06, Math.min(0.6, 5 / S.acc)) : off > S.acc * 1.6 + 6 ? 0.2 : 0.02; best = Math.min(best, S.acc); T_[0] += (l.e - T_[0]) * k; T_[1] += (l.n - T_[1]) * k; miles_off(); }
  /* ---------- trying them out ---------- James, 28 December: "give me some examples that I can click on just for the moment". Nothing here is a real place: it stands wherever the phone is pointing, and the slider brings it nearer */
  const tryd = () => 2.6 * Math.pow(300, 1 - $("#near").value / 100); let shapes_ = null;
  function trying([k, n, what]) {
    document.querySelectorAll("#try button").forEach((b) => { const on = b.textContent === n; b.setAttribute("aria-pressed", on); if (on) b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.offsetLeft - 60, behavior: calm ? "auto" : "smooth" }); }); shut(true); wipe(); shapes_ = null; const f = view().f, az0 = turn(Math.atan2(f[0], f[1]) / RAD);
    if (what === "shape") { aim = null; $("#aim").hidden = true; document.body.classList.remove("aimed"); VeilSound.quiet(); shapes_ = k; return setTimeout(begin_scan, 60); }
    if (what === "sky") { SKY.next = 0; hush("Look up a little. It's crossing from the left."); return; }
    lead({ test: true, name: n, radio: k === "operator" ? RADIO.dover : null, k: what === "place" ? k : what === "seen" ? "strange" : "haunt", sk: what === "seen" ? k : null, gk: what === "ghost" ? k : null, az0, az: az0, d: tryd(), h: Math.random(), born: /^(unseen|rider|coach|hound)$/.test(k) ? performance.now() / 1000 : 0, rank: 0, id: "try", t0: performance.now() / 1000 }); Ghosts.wake(performance.now() / 1000); VeilSound.tap(aim.k);
  }
  const TRY = Ghosts.kinds.map((k) => [k, Ghosts.NAMES[k], "ghost"]).concat([["stones", "Old stones", "place"], ["folk", "An old story", "place"], ["strange", "A strange sighting", "place"], ["crop", "A crop circle", "place"], ["sky", "Something in the sky", "sky"], ...Sky.kinds.map((k) => [k, Sky.NAMES[k], "seen"]), ["line", "A line", "shape"], ["circle", "A ring", "shape"], ["triangle", "A triangle", "shape"], ["almond", "The almond", "shape"], ["star", "A star", "shape"], ["belt", "Three in a row", "shape"], ["thom", "Three, four, five", "shape"], ["roof60", "A roof", "shape"], ["roof90", "A square roof", "shape"], ["roof108", "A star in a roof", "shape"], ["roof120", "A flower in a roof", "shape"], ["roof135", "Eight sides", "shape"], ["roof36", "A spire", "shape"], ["arch", "An arch", "shape"], ["round", "A wheel", "shape"], ["eye", "The eye", "shape"], ["square", "A square", "shape"], ["root", "The swung cord", "shape"], ["gold", "The golden door", "shape"], ["double", "Two squares", "shape"], ["none", "Nothing there", "shape"]]);
  TRY.forEach((x) => { const b = document.createElement("button"); b.type = "button"; b.textContent = x[1]; b.onclick = () => trying(x); $("#try div").append(b); });
  /* sent to lead them to somewhere that's miles off: it says so once, and shows what's round them */
  const miles_off = () => { if (!TO.length || !aim || aim.gid !== TO[stop] || S.fake || S.told) return; const d = lay(aim.lon, aim.lat).d; S.told = true; if (d < 5 * MI) return; const n = aim.name; leave(); S.far = 10; $("#far").value = 46; far(); hush(n + " is " + say_far(d) + " away. Come back to this when you're close. For now, here's what's round you."); quietTill += 6000; };
  /* the order matters: an iPhone only answers about motion straight from a tap, so that one is asked first */
  async function begin(fake, test) {
    const D0 = window.DeviceOrientationEvent, ask = !fake && D0 && D0.requestPermission ? D0.requestPermission().catch(() => "denied") : null; { const D1 = window.DeviceMotionEvent; if (!fake && D1 && D1.requestPermission) D1.requestPermission().catch(() => {}); }   /* the same question, so it only asks once. This one is for the steps */
    VeilSound.start(); land.me = null; for (const i of [0, 1]) T_[i] = C_[i] = DONE[i] = 0; laid = 0; best = 1e9; land.shift(0, 0); walking = 0; aimed_ = false; const to_ = TO.length && DATA.g.places.find((p) => p.id === TO[0]); stop = 0;
    MET = {}; began = performance.now(); S.on = true; S.fake = !!fake; S.told = false; document.body.classList.toggle("trying", !!test); $("#try").hidden = !test; S.hand = 0; S.held = false; Object.assign(M, { q: null, last: 0, off: null, raw: null, acc: null, bad: false, abs: false, gap: null }); LOG.length = 0; for (const k in TELL) delete TELL[k];
    $("#start").hidden = true; $("#foot").hidden = false; $("#ground").hidden = $("#see").hidden = false; $("#zero").hidden = true; $("#as").hidden = true; $("#card").hidden = true; sel = scan = null; size();
    if (fake) { S.me = { lat: fake.lat, lon: fake.lon }; land.here(S.me); S.look = { az: fake.face, el: fake.tilt == null ? -4 : fake.tilt }; lay_all(); if (to_) lead(goal(to_)); requestAnimationFrame(tick); return; }
    S.me = test ? { lat: 51.3217, lon: 0.3728 } : null; S.look = { az: 0, el: -4 }; if (test) { land.here(S.me); lay_all(); trying(test); }   /* with the land and the lines behind it, as it will be out there */ requestAnimationFrame(tick);
    if (to_) lead(goal(to_));
    if (ask && (await ask) !== "granted") TELL.motion = "Motion is switched off, so the picture can't follow the phone. " + (IOS ? "Close Safari completely, open this page again and choose Allow." : "Allow motion sensors for this site in your browser's settings, then open this page again.") + " Until then, drag to turn it.";
    if (!S.on) return; addEventListener("deviceorientationabsolute", absolute); addEventListener("deviceorientation", steady); addEventListener("devicemotion", jolt);
    await film(); if (!S.on || test) return;
    if (!navigator.geolocation) TELL.pos = "This browser can't say where you are."; else watch = navigator.geolocation.watchPosition(here, (e) => { if (!S.me) TELL.pos = e.code === 1 ? (IOS ? "It needs your location to show what's round you. In the iPhone's Settings, open Privacy & Security, Location Services, Safari Websites, and choose While Using the App. Then reload this page and press Start. You can still scan without it." : "It needs your location to show what's round you. Allow it for this site in your browser's settings, then reload this page and press Start. You can still scan without it.") : "Your phone can't find where you are yet. You can still scan without it. For the rest, stand in the open and wait a minute."; }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
    if (navigator.wakeLock) navigator.wakeLock.request("screen").then((l) => { if (S.on) lock = l; else l.release(); }).catch(() => {});
  }
  /* James, 28 December, 16:03: "we need a thing that turns off the camera so the background stops interfering with it... so that you can just see it against a dark background". It stops the camera altogether, which saves the phone a good deal of work too, and if it's off when somebody presses Start their phone never asks about it */
  let dark = false; try { dark = localStorage.getItem("hi-veil-cam") === "off"; } catch (e) { /* private window */ }
  function lens_cap() { dark = !dark; try { localStorage.setItem("hi-veil-cam", dark ? "off" : "on"); } catch (e) { /* private window */ } if (dark) { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; cam.srcObject = null; document.body.classList.remove("on-cam"); delete TELL.cam; } else if (S.on && !S.fake) film(); }
  async function film() {
    Walk.blank();
    if (dark) return;
    try {
      if (!navigator.mediaDevices) throw Error("none"); const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } } });
      if (!S.on || dark) return s.getTracks().forEach((t) => t.stop()); stream = s; cam.srcObject = s; await cam.play().catch(() => {}); document.body.classList.add("on-cam"); delete TELL.cam;
    } catch (e) { TELL.cam = e.name === "NotAllowedError" ? (IOS ? "The camera is switched off for this site. Tap the button beside the address, open the website settings, and set Camera to Allow. The lines still work without it." : "The camera is switched off for this site. Allow it in your browser's settings. The lines still work without it.") : "No camera could be opened. The lines still work without it."; setTimeout(() => delete TELL.cam, 12000); }
  }
  const TO = (Q.get("to") || "").split(",").filter(Boolean), goal = (p) => ({ gid: p.id, lon: p.lon, lat: p.lat, name: p.n, k: p.k, rank: 0, pl: p.pl, tag: p.tag, text: () => few(p.story || p.rec), im: () => pic(p.im, p.et), href: "places/" + p.u + "/", d: 1e6, az: 0, id: p.k + p.n });   /* veil.html?to=coldrum starts by leading somebody there */
  function end() {
    S.on = false; zoom(1); leave(); VeilSound.stop(); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; cam.srcObject = null; document.body.classList.remove("on-cam"); if (watch) navigator.geolocation.clearWatch(watch); watch = 0; if (lock) lock.release().catch(() => {}); lock = null;
    removeEventListener("devicemotion", jolt); removeEventListener("deviceorientation", steady); removeEventListener("deviceorientationabsolute", absolute); c.clearRect(0, 0, cv.width, cv.height); wd.clearRect(0, 0, W, H); aimY = 0; $("#ground").hidden = $("#see").hidden = true; document.body.classList.remove("walking"); $("#land").style.transform = ""; say(""); $("#rose").hidden = true; ROSE.on = 0; ROSE.a = null; $("#as").hidden = $("#put").hidden = $("#card").hidden = true; sel = scan = left = null; document.body.classList.remove("scanning", "trying"); $("#try").hidden = true; shapes_ = null; $("#start").hidden = false; $("#foot").hidden = true;
  }
  document.addEventListener("visibilitychange", () => { if (!S.on || S.fake || document.hidden) return; M.off = null; if (S.held) { S.held = false; S.hand = 0; $("#zero").hidden = true; } if (stream && stream.getTracks().every((t) => t.readyState === "live")) cam.play().catch(() => {}); else film(); });
  function tick(now) { if (!S.on) return; if (now - drew < 27) return requestAnimationFrame(tick); pace(now); const V = draw(); if (S.me) figures(V, now); tell(); requestAnimationFrame(tick); }
  $("#as").onclick = () => { S.me = { lat: 51.3217, lon: 0.3728 }; delete TELL.pos; land.here(S.me); lay_all(); };   /* the real camera and compass, with Coldrum's lines */

  /* ---------- the controls ---------- */
  { let a = null, two = null; const F2 = new Map(), apart = () => { const [p, q] = [...F2.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; }; $("#zm").onclick = () => zoom(1); cv.addEventListener("wheel", (e) => { if (S.on) { e.preventDefault(); zoom(S.zoom * Math.exp(-e.deltaY / 500)); } }, { passive: false }); const per = () => 1 / lens() / RAD;
    cv.addEventListener("pointerdown", (e) => { if (!S.on) return; F2.set(e.pointerId, [e.clientX, e.clientY]); if (F2.size === 2) { two = { d: apart(), z: S.zoom }; a = null; return; } if (a || F2.size > 1) return; a = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, x0: e.clientX, y0: e.clientY, far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", (e) => { if (F2.has(e.pointerId)) F2.set(e.pointerId, [e.clientX, e.clientY]); if (two && F2.size === 2) return zoom(two.z * apart() / two.d); if (!a || e.pointerId !== a.id) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; a.x = e.clientX; a.y = e.clientY; a.moved += Math.abs(dx); a.far = Math.max(a.far, Math.hypot(e.clientX - a.x0, e.clientY - a.y0)); if (a.far < 10) return;
      if (live()) { S.hand = wrap(S.hand - dx * per()); S.held = true; $("#zero").hidden = false; } else { S.look.az = turn(S.look.az - dx * per()); S.look.el = Math.max(-80, Math.min(80, S.look.el + dy * per())); } });
    const up = (e) => { F2.delete(e.pointerId); if (F2.size < 2) two = null; if (!a || e.pointerId !== a.id) return; const t = a.far < 10 && e.type === "pointerup"; a = null; if (t) tap(e.clientX, e.clientY); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); }
  $("#zero").onclick = () => { S.hand = 0; S.held = false; M.off = null; $("#zero").hidden = true; };
  [["places", "Haunted places"], ["ley", "Ley lines"], ["road", "Old roads"], ["trail", "Hollow ways"], ["old", "Ancient sites"], ["crop", "Crop circles"], ["sky", "Sun and moon"], ["own", "Your own ghost"]].filter((x) => TRIAL || x[0] !== "own").forEach(([k, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.setAttribute("aria-pressed", !!LAY[k]); b.onclick = () => { LAY[k] = LAY[k] ? 0 : 1; b.setAttribute("aria-pressed", !!LAY[k]); try { localStorage.setItem("hi-veil-layers", JSON.stringify(LAY)); } catch (e) { /* private window */ } if (k === "own") { LAY.ownSet = 1; try { localStorage.setItem("hi-veil-layers", JSON.stringify(LAY)); } catch (e) { /* private window */ } if (!LAY.own && aim && aim.own) leave(); aimed_ = false; } lay_all(); if (LAY[k] && k === "trail" && land.level() === 15 && !WAYS.length) hush("There are no hollow ways near here."); if (LAY[k] && k === "old" && S.me && (S.me.lat > 55.8 || S.me.lon < -5.8)) hush("The list of ancient sites only covers England so far."); }; $("#lay").append(b); });
  $("#put").onclick = put; $("#find").onclick = nearest; rose(); $("#rose").onclick = () => { const f = view().f; hush("You're facing " + PTS[Math.round(turn(Math.atan2(f[0], f[1]) / RAD) / 45) % 8] + "."); }; $("#near").oninput = () => { if (aim && aim.test) pin(where().az, tryd()); }; $("#find").hidden = false; $("#scan").onclick = begin_scan; $("#aim button").onclick = leave;
  { const b = $("#camb"), show = () => { b.textContent = dark ? "Camera off" : "Camera on"; }; b.onclick = () => { lens_cap(); show(); }; show(); }
  { const b = $("#snd"), show = () => { b.textContent = VeilSound.loud() ? "Sound on" : "Sound off"; }; b.onclick = () => { VeilSound.turn(); show(); }; show(); }
  $("#stop").onclick = end;
  const far = () => { S.far = Math.pow(150, $("#far").value / 100); S.far = S.far < 10 ? Math.round(S.far * 2) / 2 : Math.round(S.far); $("#farn").textContent = S.far + (S.far === 1 ? " mile" : " miles"); lay_all(); };
  $("#far").oninput = far;
  const lift = () => { const v = +$("#up").value; S.up = v ? Math.round(2 * Math.pow(150, v / 100)) : 0; $("#upn").textContent = S.up ? S.up + " m up" : "eye level"; }; $("#up").oninput = lift; lift();
  /* how bright the ground is. James, 28 December: "a bit too bright". It is remembered on the phone */
  const dim = () => { const v = +$("#gr").value; document.body.style.setProperty("--gr", v / 100); $("#grn").textContent = v ? v + "%" : "off"; }; try { const v = localStorage.getItem("hi-veil-ground2"); if (v !== null) $("#gr").value = v; } catch (e) { /* private window */ } $("#gr").oninput = () => { dim(); try { localStorage.setItem("hi-veil-ground2", $("#gr").value); } catch (e) { /* private window */ } }; dim();
  addEventListener("resize", () => S.on && size()); far(); size();
  function ready() {
    for (let i = TO.length; i--; ) { const p = DATA.g.places.find((x) => x.id === TO[i]); if (!p || !p.led) TO.splice(i, 1); } const go = $("#go"), to = TO.map((i) => DATA.g.places.find((p) => p.id === i)); go.disabled = false; if (to.length) { $("#to").textContent = "It will lead you to " + (to.length > 1 ? to.slice(0, -1).map((p) => p.n).join(", ") + " and then " : "") + to[to.length - 1].n + "."; $("#to").hidden = false; } go.textContent = "Start"; go.onclick = () => { try { localStorage.setItem("hi-veil-used", "1"); } catch (e) { /* private window */ } begin(); };
    if (to.length) { const g = $("#get"); g.href = "https://www.google.com/maps/dir/?api=1&destination=" + to[0].lat + "," + to[0].lon; g.hidden = false; $("#intro").textContent = "Get close to it first. Then hold your phone up, and it will point to it and show you what people have seen there."; }
    /* on a computer there's nothing to hold up */
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) { $("#desk").hidden = false; ["#go", "#intro", "#scans", "#asks", "#to"].forEach((q) => ($(q).hidden = true)); } const big = !$("#desk").hidden; $("#ex").hidden = !TRIAL; $("#every").hidden = !IOS; $("#from").hidden = $("#fromp").hidden = !TRIAL && !big; $("#elsewhere").hidden = !TRIAL && !big; $("#ex").onclick = () => begin(null, TRY[0]);
    [["Coldrum", 51.3217, 0.3728, 82], ["Dover, Western Heights", 51.11792, 1.29849, 60], ["Dover Castle", 51.12745, 1.3203, 25], ["Avebury", 51.4262, -1.8528, 352], ["Maiden Castle", 50.69486, -2.46912, 200], ["Selborne, on a sunken lane", 51.1014, -0.9573, 118]].forEach(([n, lat, lon, face]) => { const p = { lat, lon }; const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.onclick = () => begin({ lat: p.lat, lon: p.lon, face }); $("#from").append(b); });
    if (Q.get("at")) { const [lat, lon] = Q.get("at").split(",").map(Number); if (isFinite(lat) && isFinite(lon)) begin({ lat, lon, face: +Q.get("face") || 0, tilt: Q.get("tilt") == null ? null : +Q.get("tilt") }); }
  }
  /* the way back goes to wherever they came from, by its name, as it does everywhere else on the site */
  { const b = $("#back"), go1 = TO[0] && got.then(() => { const p = DATA.g.places.find((x) => x.id === TO[0]); if (p && !/trip\.html/.test(document.referrer)) { b.textContent = "\u2190 " + p.n; b.href = "places/" + p.u + "/"; } }); let r = null; try { r = new URL(document.referrer); } catch (e) { /* they came straight here */ }
    if (r && r.origin === location.origin && !/veil/.test(r.pathname)) { const N = [[/almanac/, "The almanac"], [/trip\.html/, "Your trip"], [/plan/, "Trips"], [/about/, "About"], [/privacy/, "Privacy"], [/places\//, ""], [/index|\/$/, "The map"]].find((x) => x[0].test(r.pathname)); if (N && N[1] && !(TO[0] && N[1] === "The map")) b.textContent = "\u2190 " + N[1]; b.addEventListener("click", (e) => { if (history.length > 1) { e.preventDefault(); history.back(); } }); } }
  /* for checking the sums without a phone: tools/test/veil.py */
  window.Veil = { left: () => left, zoom, trying, TRY, S, M, view, axes, qe, facing, decl, lay, steady, absolute, lights: () => LIGHTS, lines: () => LINES, land, LAY, ways: () => WAYS, suns: () => SUNS, relay: lay_all, tap, hit: () => HIT, scan: begin_scan, scanned: () => scan, card, keep, lead, leave, dash: () => (DASH.next = 1e-6), dashing: () => DASH.t0 > 0, steps: () => J.n, aim: () => aim, here, jolt, stride, nearest, land_: () => land, big: () => big, spot };
})();
