/* The Haunted Isles: the camera test (veil.html). Draws the ley lines, old roads, shapes and places over what the phone's camera sees.
   A test: it answers whether the picture holds still enough to be worth doing. Nothing leaves the phone.

   How it knows where the camera points. A phone gives two readings. One is steady but doesn't know where north is (deviceorientation: alpha starts anywhere).
   The other knows north but wanders (webkitCompassHeading on an iPhone, deviceorientationabsolute on Android). So the picture turns with the steady one,
   and the compass only corrects it slowly. Once somebody has lined the picture up by hand, the compass is left out until they ask for it back.

   For checking on a computer: veil.html?at=51.3217,0.3728&face=91&tilt=-4 */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), RAD = Math.PI / 180, MI = 1609.344, TAU = Math.PI * 2;
  const wrap = (a) => ((a + 540) % 360 + 360) % 360 - 180, turn = (a) => ((a % 360) + 360) % 360;
  const cv = $("#see"), c = cv.getContext("2d"), cam = $("#cam"), Q = new URLSearchParams(location.search);
  const COL = { haunt: "150,226,214", folk: "104,158,235", strange: "255,142,82", stones: "236,200,104", ley: "255,214,120", road: "206,170,252", shape: "214,228,248" };
  const S = { me: null, near: 0, acc: null, fake: false, far: 10, fov: 60, up: 60, hand: 0, held: false, look: { az: 0, el: -4 }, on: false };
  let DATA = null, LINES = [], LIGHTS = [], HERE = [], close = null, W = 0, H = 0, D = 1, watch = 0, stream = null, lock = null, began = 0;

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
  const got = Promise.all(["guide", "ancient", "shapes"].map((f) => fetch("data/" + f + ".json").then((r) => { if (!r.ok) throw Error(f); return r.json(); }))).then(([g, a, s]) => { DATA = { g, a, s }; ready(); });
  got.catch(() => { $("#go").textContent = "The map didn't load"; say("The map didn't load. Check your signal, then open this page again."); });
  function lay_all() {
    if (!DATA || !S.me) return; const { g, a, s } = DATA, R = S.far * MI, P = []; LINES = []; HERE = []; close = null;
    const add = (lon, lat, n, k, rank) => { const p = lay(lon, lat); if (p.d > R || P.some((q) => Math.hypot(q.e - p.e, q.n - p.n) < (rank ? 350 : 60))) return; P.push(Object.assign(p, { name: n, k, rank })); };
    g.places.forEach((p) => add(p.lon, p.lat, p.n, p.k, 0)); g.haunts.forEach((h) => add(h[0], h[1], h[2], "haunt", 0)); a.forEach((h) => add(h[0], h[1], h[2], "stones", 0));
    const line = (n, k, ll) => {
      const L = { n, k, runs: [], d: 1e12 }; let run = [];
      for (let i = 1; i < ll.length; i++) {
        const [x0, y0] = ll[i - 1], [x1, y1] = ll[i], len = Math.max(1, Math.hypot((x1 - x0) * Math.cos(y0 * RAD), y1 - y0) * 111195);
        for (let m = 0; ;) {   /* short steps close by and long ones far off */
          const u = Math.min(1, m / len), p = lay(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u);
          if (p.d < L.d) { L.d = p.d; L.az = p.az; } if (p.d <= R) run.push(p); else if (run.length) { L.runs.push(run); run = []; }
          if (u >= 1) break; m += p.d > R ? Math.max(20, p.d - R) : Math.max(5, p.d * 0.07);
        }
      }
      if (run.length) L.runs.push(run); if (L.runs.length) LINES.push(L); if (k !== "shape" && (!close || L.d < close.d)) close = L;
    };
    g.leys.forEach((l) => { const k = l.k === "road" || l.k === "path" ? "road" : "ley"; line(l.n, k, l.ll); l.ll.forEach((q, i) => l.m && l.m[i] && add(q[0], q[1], l.m[i].split(",")[0], k, 1)); });
    const at = (o, mi, t) => [o[0] + mi * Math.sin(t) / (69.17 * Math.cos((o[1] + mi * Math.cos(t) / 138.1) * RAD)), o[1] + mi * Math.cos(t) / 69.05];
    s.forEach((x) => { if (x.ley) return; if (x.ring) line(x.n, "shape", Array.from({ length: 121 }, (_, i) => at(x.ring.o, x.ring.mi, i / 120 * TAU))); if (x.poly) line(x.n, "shape", x.poly.concat([x.poly[0]])); (x.pts || []).forEach((p) => add(p.lon, p.lat, p.n, "shape", 1)); });
    LIGHTS = P.filter((p) => p.d > 200).sort((p, q) => p.d - q.d); HERE = P.filter((p) => p.d <= 200);
  }

  /* ---------- drawing ---------- */
  const say_far = (d) => (d < 0.1 * MI ? Math.round(d / 0.9144 / 10) * 10 + " yards" : d < 0.5 * MI ? Math.round(d / 0.9144 / 50) * 50 + " yards" : (d / MI < 10 ? (d / MI).toFixed(1) : Math.round(d / MI)) + " miles").replace(/^1\.0 miles/, "1 mile");
  function size() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }
  /* how many dots on the screen one unit of slope is. The figure for the camera's view is for the long side of its picture, and part of that picture is cut off to fill the screen */
  function lens() { let vw = cam.videoWidth, vh = cam.videoHeight; if (!vw || !document.body.classList.contains("on-cam")) { vw = W < H ? 9 : 16; vh = W < H ? 16 : 9; } return Math.max(W / vw, H / vh) * Math.max(vw, vh) / 2 / Math.tan(S.fov * RAD / 2); }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function draw() {
    const V = view(), F = lens(), R = S.far * MI; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); if (!S.me) return V;
    const to = (e, n, z) => { const p = [e, n, z]; return [dot(p, V.r), dot(p, V.u), dot(p, V.f)]; }, px = (p) => [W / 2 + F * p[0] / p[2], H / 2 - F * p[1] / p[2]];
    /* a piece from a to b, with whatever is behind the camera cut off */
    const seg = (a, b) => { const N = 1; if (a[2] < N && b[2] < N) return null; if (a[2] < N || b[2] < N) { const t = (N - a[2]) / (b[2] - a[2]), m = a.map((v, i) => v + (b[i] - v) * t); if (a[2] < N) a = m; else b = m; } return [px(a), px(b)]; };
    /* the level skyline, faint, to judge the tilt by */
    if (!live() && !document.body.classList.contains("on-cam")) { const e = Math.asin(V.f[2]); document.getElementById("land").style.transform = "translateY(" + Math.max(-H * 0.49, Math.min(H * 0.49, F * Math.tan(e))) + "px) scaleY(2.2)"; }
    c.lineCap = "round"; c.lineWidth = 1; c.strokeStyle = "rgba(190,214,236,.28)"; c.beginPath();
    for (let i = 0; i < 72; i++) { const a = i * 5 * RAD, b = (i + 1) * 5 * RAD, s = seg(to(1e5 * Math.sin(a), 1e5 * Math.cos(a), 0), to(1e5 * Math.sin(b), 1e5 * Math.cos(b), 0)); if (s) { c.moveTo(...s[0]); c.lineTo(...s[1]); } } c.stroke();
    const taken = [], TAG = [];
    c.lineCap = "butt";
    for (const L of LINES) {
      let best = null;
      for (const run of L.runs) { let a = to(run[0].e, run[0].n, -S.up); for (let i = 1; i < run.length; i++) {
        const b = to(run[i].e, run[i].n, -S.up), s = seg(a, b); a = b; if (!s) continue; const [p, q] = s; if (Math.max(p[0], q[0]) < -60 || Math.min(p[0], q[0]) > W + 60 || Math.max(p[1], q[1]) < -60 || Math.min(p[1], q[1]) > H + 60) continue;
        const d = (run[i].d + run[i - 1].d) / 2, f = Math.max(0.16, 1 - Math.sqrt(d / R)), w = Math.max(1.2, Math.min(7, 1500 / (d + 200)));
        c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.strokeStyle = "rgba(" + COL[L.k] + "," + 0.2 * f + ")"; c.lineWidth = w * 4 + 3; c.stroke(); c.strokeStyle = "rgba(" + COL[L.k] + "," + Math.min(1, 0.25 + 0.8 * f) + ")"; c.lineWidth = w; c.stroke();
        const y = Math.abs(q[1] - H * 0.62); if (q[0] > W * 0.12 && q[0] < W * 0.88 && q[1] < H - 150 && (!best || y < best.y)) best = { x: q[0], q: q[1], y, d };
      } }
      if (best) TAG.push(Object.assign(best, { L }));
    }
    const free = (x, y, w, h) => !taken.some((b) => x < b[2] + 5 && x + w > b[0] - 5 && y < b[3] + 2 && y + h > b[1] - 2);
    const word = (t, x, y, col) => { c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgba(4,8,12,.85)"; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
    /* the places: a light on the skyline at its true direction, and its name on a stem above. The nearest are written first and take the lowest room */
    c.textBaseline = "top"; const up = V.u[2] < 0 ? -1 : 1; let shown = 0;
    for (const p of LIGHTS) {
      const v = to(p.e, p.n, 0); if (v[2] < 1) continue; const [x, y] = px(v); if (x < -20 || x > W + 20 || y < -40 || y > H + 40) continue;
      const near = 1 - Math.sqrt(p.d / R), r = 9 + 24 * near, rgb = COL[p.k] || COL.haunt, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.16, "rgba(" + rgb + ",.9)"); g.addColorStop(0.5, "rgba(" + rgb + ",.25)"); g.addColorStop(1, "rgba(" + rgb + ",0)"); c.globalAlpha = p.rank ? 0.7 : 1; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
      if (shown > 16 || x < 0 || x > W) continue; const fs = Math.round(14 + 5 * near); c.font = fs + 'px "IM Fell English",Georgia,serif'; const w1 = c.measureText(p.name).width, far = say_far(p.d); c.font = "13px Spectral,Georgia,serif"; const w = Math.max(w1, c.measureText(far).width), h = fs + 17, x0 = Math.max(8, Math.min(W - w - 8, x - w / 2));
      for (let k = 0; k < 8; k++) { const y0 = y - 22 - h - k * 19; if (y0 < 30 || !free(x0, y0, w, h)) continue; taken.push([x0, y0, x0 + w, y0 + h]); shown++;
        c.strokeStyle = "rgba(" + rgb + ",.45)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x, y0 + h + 1); c.stroke();
        c.font = fs + 'px "IM Fell English",Georgia,serif'; word(p.name, x0 + (w - w1) / 2, y0, p.rank ? "#d5d9d6" : "#fff"); c.font = "13px Spectral,Georgia,serif"; word(far, x0 + (w - c.measureText(far).width) / 2, y0 + fs + 1, "#c4cdd0"); break; }
    }
    /* the lines' own names, nearest first, below the skyline */
    c.font = 'italic 15px "IM Fell English",Georgia,serif'; TAG.sort((a, b) => a.d - b.d).slice(0, 7).forEach((t) => { const w = c.measureText(t.L.n).width, x = Math.min(W - w - 8, t.x + 9), y = t.q + 3; if (y > 30 && free(x, y, w, 17)) { taken.push([x, y, x + w, y + 17]); word(t.L.n, x, y, "rgb(" + COL[t.L.k] + ")"); } });
    return V;
  }

  /* ---------- the figures at the foot ---------- */
  const PTS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"], LOG = []; let told = 0;
  const swing = (k) => { let m = 0, n = LOG.length; if (n < 5) return null; const b = LOG[0][k]; if (b == null) return null; const A = LOG.map((x) => wrap((x[k] == null ? b : x[k]) - b)); m = Math.max(...A) - Math.min(...A); return m.toFixed(1) + "\u00b0"; };
  function figures(V, now) {
    const az = turn(Math.atan2(V.f[0], V.f[1]) / RAD), el = Math.asin(Math.max(-1, Math.min(1, V.f[2]))) / RAD; LOG.push({ t: now, az, raw: M.raw }); while (LOG.length && now - LOG[0].t > 5000) LOG.shift();
    if (now - told < 250) return; told = now; const row = [], add = (a, b) => row.push("<dt>" + a + "</dt><dd>" + b + "</dd>");
    add("Facing", Math.round(az) % 360 + "\u00b0, " + PTS[Math.round(az / 45) % 8] + (Math.abs(el) < 0.5 ? ", level" : ", tilted " + Math.abs(Math.round(el)) + "\u00b0 " + (el < 0 ? "down" : "up")));
    if (live()) { add("Compass", (M.bad ? "not sure of north" : M.acc > 0 ? "right to within " + Math.round(M.acc) + "\u00b0" : "working, gives no accuracy") + (S.held ? ", not being used" : "")); add("Moved in 5 seconds", "picture " + (swing("az") || "\u2013") + ", compass " + (swing("raw") || "\u2013")); }
    add("Moved by hand", (S.hand > 0 ? "+" : "") + S.hand.toFixed(1) + "\u00b0" + (S.held && M.gap != null ? ", compass now " + Math.abs(M.gap).toFixed(1) + "\u00b0 away" : ""));
    add("Standing", (HERE.length ? "at " + esc(HERE[0].name) : S.me.lat.toFixed(4) + ", " + S.me.lon.toFixed(4)) + (S.fake ? " (pretend)" : S.acc != null ? ", to within " + Math.round(S.acc / 0.9144) + " yards" : ""));
    if (close) add("Nearest line", esc(close.n) + (close.d < 30 ? ", under your feet" : ", " + say_far(close.d) + " " + PTS[Math.round(close.az / 45) % 8])); $("#nums").innerHTML = row.join("");
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);

  /* ---------- plain messages, one at a time ---------- */
  const TELL = {}; const say = (t) => { const b = $("#say"); b.textContent = t || ""; b.hidden = !t; };
  function tell() {
    if (!S.on) return; const now = performance.now(); let t = "";
    if (live()) delete TELL.motion; if (TELL.motion || TELL.cam || TELL.pos) t = [TELL.pos, TELL.motion, TELL.cam].filter(Boolean).join("\n\n"); else if (!S.me) t = "Finding where you are\u2026";
    else if (!S.fake && M.bad && !S.held) t = "The compass isn't sure of north. Wave the phone in a figure of eight, away from cars and gates."; else if (!S.fake && !live() && now - began > 5000) t = M.q ? "Hold the phone upright, as if you were taking a picture." : "This has no compass, so drag the picture to turn it."; if ($("#say").textContent !== t) say(t);
  }

  /* ---------- starting and stopping ---------- */
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function here(p) { const q = { lat: p.coords.latitude, lon: p.coords.longitude }; S.acc = p.coords.accuracy; delete TELL.pos; const old = S.me; if (old) { S.me = old; const m = lay(q.lon, q.lat).d; if (m < Math.max(8, S.acc / 3)) return; } S.me = q; lay_all(); }
  /* the order matters: an iPhone only answers about motion straight from a tap, so that one is asked first */
  async function begin(fake) {
    const D0 = window.DeviceOrientationEvent, ask = !fake && D0 && D0.requestPermission ? D0.requestPermission().catch(() => "denied") : null;
    began = performance.now(); S.on = true; S.fake = !!fake; S.hand = 0; S.held = false; Object.assign(M, { q: null, last: 0, off: null, raw: null, acc: null, bad: false, abs: false, gap: null }); LOG.length = 0; for (const k in TELL) delete TELL[k];
    $("#start").hidden = true; $("#foot").hidden = false; $("#stop").textContent = fake ? "Go back" : "Turn the camera off"; $("#zero").hidden = true; size();
    if (fake) { S.me = { lat: fake.lat, lon: fake.lon }; S.look = { az: fake.face, el: fake.tilt == null ? -4 : fake.tilt }; lay_all(); requestAnimationFrame(tick); return; }
    S.me = null; S.look = { az: 0, el: -4 }; requestAnimationFrame(tick);
    if (ask && (await ask) !== "granted") TELL.motion = "Motion is switched off, so the picture can't follow the phone. " + (IOS ? "Close Safari completely, open this page again and choose Allow." : "Allow motion sensors for this site in your browser's settings, then open this page again.") + " Until then, drag to turn it.";
    if (!S.on) return; addEventListener("deviceorientationabsolute", absolute); addEventListener("deviceorientation", steady);
    await film(); if (!S.on) return;
    if (!navigator.geolocation) TELL.pos = "This browser can't say where you are."; else watch = navigator.geolocation.watchPosition(here, (e) => { if (!S.me) TELL.pos = e.code === 1 ? (IOS ? "It doesn't know where you are. On your iPhone, open Settings, Privacy & Security, Location Services, Safari Websites and choose While Using the App. Then open this page again." : "It doesn't know where you are. Allow location for this site in your browser's settings, then open this page again.") : "Your phone can't find where you are yet. Stand in the open and wait a minute."; }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
    if (navigator.wakeLock) navigator.wakeLock.request("screen").then((l) => { if (S.on) lock = l; else l.release(); }).catch(() => {});
  }
  async function film() {
    try {
      if (!navigator.mediaDevices) throw Error("none"); const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (!S.on) return s.getTracks().forEach((t) => t.stop()); stream = s; cam.srcObject = s; await cam.play().catch(() => {}); document.body.classList.add("on-cam"); delete TELL.cam;
    } catch (e) { TELL.cam = e.name === "NotAllowedError" ? (IOS ? "The camera is switched off for this site. Tap the button beside the address, open the website settings, and set Camera to Allow. The lines still work without it." : "The camera is switched off for this site. Allow it in your browser's settings. The lines still work without it.") : "No camera could be opened. The lines still work without it."; setTimeout(() => delete TELL.cam, 12000); }
  }
  function end() {
    S.on = false; if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; cam.srcObject = null; document.body.classList.remove("on-cam"); if (watch) navigator.geolocation.clearWatch(watch); watch = 0; if (lock) lock.release().catch(() => {}); lock = null;
    removeEventListener("deviceorientation", steady); removeEventListener("deviceorientationabsolute", absolute); c.clearRect(0, 0, cv.width, cv.height); say(""); $("#start").hidden = false; $("#foot").hidden = true;
  }
  document.addEventListener("visibilitychange", () => { if (!S.on || S.fake || document.hidden) return; M.off = null; if (S.held) { S.held = false; S.hand = 0; $("#zero").hidden = true; } if (stream && stream.getTracks().every((t) => t.readyState === "live")) cam.play().catch(() => {}); else film(); });
  function tick(now) { if (!S.on) return; const V = draw(); if (S.me) figures(V, now); tell(); requestAnimationFrame(tick); }

  /* ---------- the controls ---------- */
  { let a = null; const per = () => 1 / lens() / RAD;
    cv.addEventListener("pointerdown", (e) => { if (!S.on || a) return; a = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", (e) => { if (!a || e.pointerId !== a.id) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; a.x = e.clientX; a.y = e.clientY; a.moved += Math.abs(dx);
      if (live()) { if (a.moved < 6) return; S.hand = wrap(S.hand - dx * per()); S.held = true; $("#zero").hidden = false; } else { S.look.az = turn(S.look.az - dx * per()); S.look.el = Math.max(-80, Math.min(80, S.look.el + dy * per())); } });
    const up = (e) => { if (a && e.pointerId === a.id) a = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); }
  $("#zero").onclick = () => { S.hand = 0; S.held = false; M.off = null; $("#zero").hidden = true; };
  $("#fold").onclick = (e) => { const l = $("#foot").classList.toggle("less"); e.target.textContent = l ? "Show the figures" : "Hide the figures"; };
  $("#stop").onclick = end;
  const far = () => { S.far = Math.pow(150, $("#far").value / 100); S.far = S.far < 10 ? Math.round(S.far * 2) / 2 : Math.round(S.far); $("#farn").textContent = S.far + (S.far === 1 ? " mile" : " miles") + " away"; lay_all(); };
  $("#far").oninput = far;
  const UPS = [2, 10, 30, 60, 100, 200, 400]; const set = () => { $("#fovn").textContent = S.fov + "\u00b0"; $("#upn").textContent = S.up + " m"; };
  document.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { const d = +b.dataset.d; if (b.dataset.k === "fov") S.fov = Math.max(40, Math.min(90, S.fov + d)); else S.up = UPS[Math.max(0, Math.min(UPS.length - 1, UPS.indexOf(S.up) + d))]; set(); }));
  addEventListener("resize", () => S.on && size()); set(); far(); size();
  function ready() {
    const go = $("#go"); go.disabled = false; go.textContent = "Start"; go.onclick = () => begin();
    [["Coldrum", "coldrum", 91], ["Blue Bell Hill", "bluebell", 260], ["Dover, Western Heights", "templarchurch", 54]].forEach(([n, id, face]) => { const p = DATA.g.places.find((x) => x.id === id); if (!p) return; const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.onclick = () => begin({ lat: p.lat, lon: p.lon, face }); $("#from").append(b); });
    if (Q.get("at")) { const [lat, lon] = Q.get("at").split(",").map(Number); if (isFinite(lat) && isFinite(lon)) begin({ lat, lon, face: +Q.get("face") || 0, tilt: Q.get("tilt") == null ? null : +Q.get("tilt") }); }
  }
  /* for checking the sums without a phone: tools/test/veil.py */
  window.Veil = { S, M, view, axes, qe, facing, decl, lay, steady, absolute, lights: () => LIGHTS, lines: () => LINES };
})();
