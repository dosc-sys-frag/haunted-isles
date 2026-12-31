/* The Haunted Isles: Splat, one of the spirit guide's games. js/veil-pet.js fetches it when he's up and it's quiet, or at once when it's pressed.
   James, 31 December 2026, 19:08: "could we have a game where He has a bunch of lights in his hands and he throws them at you, and you have to tap those lights as they come towards you, and they get faster and more of them." Then 20:10, of three hits and a skull now and then that isn't to be tapped: "Yeah, build the throwing game on the test site".
   Everything's worked out on the glass and not out in the land. A light leaves his hand, wherever that is on the screen, and comes to a place on the glass, growing as something coming at you does. Nothing ever comes from behind them, so nobody has to spin round. How he throws is what he's like (WAY). */
window.GuideHurl = function (X, PET_) {
  "use strict";
  const { G, M, clamp, smooth, TAU, rustle, thump, $, R, p, save, did, slow_, voice, RGB, kin, who, say } = PET_;
  const HOT = "255,164,78", BONE = "214,232,206", LIVES = 3, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* arc: how high he lobs them. fast: how long one takes. gap: how long between them. wind: how long he draws back. fake: how often he only pretends. bend: how far they swing on the way */
  const WAY = {
    bouncy: { arc: 0.17, fast: 1.08, gap: 0.95, wind: 1, fake: 0.05, bend: 0.4 }, friend: { arc: 0.11, fast: 1.08, gap: 1.05, wind: 1.1, fake: 0.03, bend: 0.3 }, mean: { arc: 0.02, fast: 0.88, gap: 0.95, wind: 0.85, fake: 0.05, bend: 0.2 }, brood: { arc: 0.03, fast: 0.95, gap: 1.12, wind: 1.6, fake: 0.08, bend: 0.3 },
    frantic: { arc: 0.08, fast: 1.05, gap: 0.76, wind: 0.6, fake: 0.08, bend: 0.8 }, cling: { arc: 0.13, fast: 1.15, gap: 1.05, wind: 1.2, fake: 0.03, bend: 0.3 }, thief: { arc: 0.05, fast: 0.98, gap: 0.95, wind: 0.75, fake: 0.24, bend: 0.6 }, husk: { arc: 0.06, fast: 1.05, gap: 1, wind: 1.2, fake: 0.08, bend: 1 } };
  let at = "", T = 0, L = [], P = [], B = [], hits = 0, got = 0, made = 0, arm = null, due = 0, over = 0, safe = 0, dark = 0, streak = 0, warned = false, faster = 0, way = WAY.friend, out_ = 0, v_ = 0, laugh = -9, rgb = HOT, ran = null;
  /* how far on it is. It goes up by one for every four he has thrown. It was seven, and James, 31 December, 21:12, once he'd played it: "It's too simple for too long. It needs to get harder faster". At 21:57, of three and a half: "just a little bit easier", and then "Maybe two tenths" */
  const lv = () => made / 4.2, trip = () => Math.max(0.7, 1.86 * Math.exp(-0.07 * lv())) * way.fast, wait = () => Math.max(0.22, 1.03 * Math.exp(-0.1 * lv())) * way.gap;
  const foot = (o) => { const f = $("#foot"), v = f && !f.hidden && f.querySelector(".v-bar"); return v ? Math.min(o.H - 90, v.getBoundingClientRect().top - 24) : o.H - 100; };
  const paused = () => document.body.classList.contains("pt-open") || document.hidden;

  function start(o) {
    at = "play"; T = 0; L = []; P = []; B = []; hits = got = made = streak = faster = 0; arm = null; due = 1.3; over = safe = dark = out_ = v_ = 0; laugh = -9; warned = false; was = ""; way = WAY[PET_.top_()] || WAY.friend; rgb = RGB[kin()] || HOT; ran = null; PET_.NAME = PET_.FOG = null; PET_.endcard(); if (!start.st) { start.st = document.createElement("style"); start.st.textContent = ".pt-hurl #rose em{opacity:0!important;visibility:hidden!important}"; document.head.append(start.st); } document.body.classList.add("pt-kn", "pt-hurl"); say("Tap each light before it hits you. Three hits and it\u2019s over.");
  }
  const again = () => { start(X.last()); rustle(0.5, 300, 700, 0.12); };
  const hand = (s) => { const h = X.hands()[s]; if (!h) return null; const q = X.screen(...h); return isFinite(q[0]) ? q : null; };
  /* where it's going: somewhere a thumb can get to, and away from the others that are on their way */
  function goal(o) { const top = 150, low = foot(o) - 70; let b = null, most = -1; for (let i = 0; i < 9; i++) { const x = o.W * (0.15 + 0.7 * R()), y = top + (low - top) * R(); let g = 999; for (const l of L) if (!l.end) g = Math.min(g, Math.hypot(l.x1 - x, l.y1 - y)); if (g > most) { most = g; b = [x, y]; } } return b; }

  /* one throw: he draws an arm back and lets go of one, or two, or up to four when it's a long way on */
  function wind(o) {
    const n = lv(), k = R(), many = n < 0.5 ? 1 : n < 2.5 ? (k < 0.5 ? 2 : 1) : n < 5 ? (k < 0.25 ? 3 : k < 0.7 ? 2 : 1) : k < 0.15 ? 4 : k < 0.45 ? 3 : k < 0.8 ? 2 : 1, fake = made > 5 && R() < way.fake;
    arm = { t: T, s: R() < 0.5 ? 1 : -1, both: many > 1, n: many, fake, wait: Math.max(0.18, 0.42 * Math.exp(-0.06 * n)) * way.wind, gone: false };
  }
  /* the other things he throws, which aren't to be tapped. A skull comes first, and never the same one twice running. James, 31 December, 21:13: "Can we have a few things other than skulls as well" */
  const ODD = ["skull", "crow", "toad", "spider", "hand"]; let was = ""; const odd = () => (was = was ? ODD.filter((k) => k !== was)[Math.floor(4 * R())] : "skull");
  function loose(o) {
    const a = arm; a.gone = true; if (a.fake) { rustle(0.16, 500, 260, 0.07); due = T + 0.35 + 0.4 * wait(); return; }
    for (let i = 0; i < a.n; i++) {
      const s = a.both ? (i % 2 ? -a.s : a.s) : a.s, h = hand(s) || [o.W / 2 + s * 40, o.H * 0.45], [x1, y1] = goal(o), n = lv(), skull = made > 5 && R() < (n > 5 ? 0.24 : 0.18) && L.filter((l) => l.skull && !l.end).length < (n > 6 ? 2 : 1) ? odd() : "";
      L.push({ s, x0: clamp(h[0], -30, o.W + 30), y0: clamp(h[1], -30, o.H), x1, y1, t: T + i * (n > 5 ? 0.07 : 0.14), d: trip() * (0.92 + 0.16 * R()), arc: way.arc * o.H * (0.6 + 0.8 * R()), bend: skull === "crow" ? (R() < 0.5 ? -1 : 1) * (60 + 40 * R()) : n > 1.4 && R() < 0.2 + 0.05 * n ? (R() < 0.5 ? -1 : 1) * way.bend * (24 + 40 * R()) : 0, skull, c: skull ? BONE : R() < 0.35 ? HOT : rgb, end: 0, sp: R() * TAU, tr: [] }); made++;
      if (skull && !warned) { warned = true; say("Only tap the lights."); }
    }
    const v = voice(); rustle(0.2, 420, 1200, 0.16); thump(150 * v.p, 260 * v.p, 0.16, 0.1); due = T + wait() + (a.n - 1) * 0.16;
    /* a breath, every so often, before it gets worse */
    const g = Math.floor(made / 18); if (g > faster) { faster = g; due += 0.9; if (g < 3) setTimeout(() => X.hurling() && !over && say(g === 1 ? "He\u2019s getting faster." : "He\u2019s only just started."), 500); }
  }
  /* where one is now, and how big. What comes straight at you hardly seems to grow until the end, which is too late to tap it, so some of it is plain and even */
  function where(l) { const u = clamp((T - l.t) / l.d, 0, 1), z = 1 - 0.84 * u, k = 0.42 * u + 0.58 * (1 / z - 1) / (1 / 0.16 - 1); return { u, x: l.x0 + (l.x1 - l.x0) * k + l.bend * Math.sin(u * Math.PI), y: l.y0 + (l.y1 - l.y0) * k - l.arc * 4 * u * (1 - u) * (1 - 0.4 * u), r: 5 + (l.skull ? 44 : 38) * k }; }

  /* a finger, wherever it lands. If there are two under it, it's the one that's nearly there */
  function tap(x, y) {
    if (at !== "play" || over || paused()) return false; let b = null, far = -1; for (const l of L) { if (l.end || T < l.t) continue; const q = where(l); if (q.u < 0.08) continue; if (Math.hypot(q.x - x, q.y - y) < Math.max(l.skull ? 38 : 52, q.r * 1.3) && q.u > far) { far = q.u; b = [l, q]; } }
    if (!b) { P.push({ x, y, t: T, c: "169,216,210", n: 0 }); return true; } const [l, q] = b; l.end = T; if (l.skull) { hit(l, q); return true; }
    got++; streak++; P.push({ x: q.x, y: q.y, r: q.r, t: T, c: l.c, n: 12, s: l.sp }); const N = [294, 349, 392, 440, 523, 587, 698, 784], f = N[Math.min(N.length - 1, Math.floor(streak / 3))]; thump(f, f * 0.995, 0.34, 0.15); thump(f * 2.01, f * 2, 0.16, 0.05); rustle(0.05, 2400, 1300, 0.12); X.buzz(10); if (got % 12 === 0) did("hurl"); return true;
  }
  const CRY = {
    skull: () => { thump(520, 300, 0.09, 0.24); thump(410, 240, 0.12, 0.2, 0.06); rustle(0.05, 1500, 900, 0.14); }, crow: () => { for (let i = 0; i < 3; i++) { rustle(0.17, 1300, 700, 0.17, 0.05 + 0.22 * i); thump(520, 330, 0.16, 0.06, 0.05 + 0.22 * i); } },
    toad: () => { for (let i = 0; i < 2; i++) { thump(150, 92, 0.22, 0.3, 0.05 + 0.28 * i); rustle(0.2, 420, 240, 0.12, 0.05 + 0.28 * i); } }, spider: () => { for (let i = 0; i < 9; i++) rustle(0.022, 2600, 1700, 0.1, 0.05 + 0.055 * i); }, hand: () => { rustle(0.08, 1500, 420, 0.34); thump(180, 84, 0.12, 0.3); } };
  /* it's got them, or they've tapped something that isn't a light */
  function hit(l, q) {
    if (T < safe) { P.push({ x: q.x, y: q.y, r: q.r, t: T, c: l.c, n: 6, s: l.sp }); return; }
    hits++; streak = 0; safe = T + 0.8; dark = T; laugh = T; const n = 7 + Math.floor(3 * R()); B.push({ x: q.x, y: q.y, t: T, c: l.c, skull: l.skull, L: Array.from({ length: n }, (_, i) => { const a = i / n * TAU + 0.5 * R(), d = 26 + 58 * R(); return [Math.cos(a) * d, Math.sin(a) * d, 7 + 15 * R(), 20 + 90 * R()]; }) });
    thump(120, 46, 0.34, 0.5); rustle(0.3, 900, 180, 0.32); if (l.skull) CRY[l.skull](); X.buzz([70, 40, 50]); if (hits < LIVES) setTimeout(() => X.hurling() && PET_.speak(1, "content", true), 260); else end();
  }
  function end() {
    over = T; const q_ = p(); ran = got ? PET_.scores.add("splat", "Splat", got) : null; if (got > (q_.hurl || 0)) q_.hurl = got; if (got) did("hurl"); save(); for (const l of L) if (!l.end) { l.end = T; const q = where(l); P.push({ x: q.x, y: q.y, r: q.r, t: T, c: l.c, n: 5, s: l.sp }); } thump(220, 208, 0.7, 0.14); thump(165, 155, 1, 0.14, 0.24);
    setTimeout(() => X.hurling() && over && PET_.endcard("He got you", "You stopped " + got + (got === 1 ? " light" : " lights"), ran && !ran.first && !ran.at ? "Your best yet" : "", again, ran), 700);
  }

  /* true while it has hold of him */
  function run(o) {
    const dt = paused() ? 0 : Math.min(o.dt, 0.05), { V } = o; T += dt; const a = Math.atan2(V.f[0], V.f[1]), D = 4.7, x = Math.sin(a) * D - G.e, y = Math.cos(a) * D - G.n, d = Math.hypot(x, y) || 0.01; v_ = Math.min(8 * slow_(), v_ + 16 * dt, d * 4.5 + 0.3); G.e += x / d * v_ * dt; G.n += y / d * v_ * dt; const side = (x * V.r[0] + y * V.r[1]) / d * v_ / 6; M.fast = 0.9; M.roll = (q) => side * 0.9 * (1.2 - 0.8 * q);
    if (over) { M.hop = 0.05 * Math.abs(Math.sin(o.t * 6)); M.mouth = 0.5; M.la = M.ra = 0.5; if (T - over > 60) { X.stop(); return true; } return true; }
    if (!arm && T > due && !paused()) wind(o);
    /* he holds them up in front of him. Back it goes, and over */
    let la = 0.42 + 0.05 * Math.sin(o.t * 3.1), ra = 0.42 + 0.05 * Math.sin(o.t * 2.7 + 1); if (arm) {
      const u = T - arm.t, w = arm.wait, back = smooth(u / (w * 0.8)), go = smooth((u - w) / 0.1), home = smooth((u - w - 0.2) / 0.25), up = (0.42 + 0.68 * back) * (1 - go) + go * (0.12 + 0.3 * home); if (u >= w && !arm.gone) loose(o); if (arm.s > 0 || arm.both) ra = up; if (arm.s < 0 || arm.both) la = up;
      M.quick = 1; M.tilt = arm.both ? 0 : arm.s * (0.24 * back * (1 - go) - 0.34 * go * (1 - home)); M.dip = (arm.both ? 0.1 : 0.05) * (go * (1 - home) - 0.5 * back * (1 - go)); M.mouth = 0.7 * go * (1 - home); M.big = 1 + 0.07 * go * (1 - home); if (u > w + 0.48) arm = null; }
    M.la = la; M.ra = ra; const h = T - laugh; if (h < 1.3) { M.hop = 0.07 * Math.abs(Math.sin(h * 11)) * (1 - h / 1.3); M.mouth = Math.max(M.mouth, 0.8 * Math.abs(Math.sin(h * 11))); }
    for (const l of L) if (!l.end && T >= l.t + l.d) { l.end = T; const q = where(l); if (l.skull) { rustle(0.3, 700, 240, 0.1); P.push({ x: q.x, y: q.y, r: q.r, t: T, c: l.c, n: 0 }); } else hit(l, q); if (over) break; }
    L = L.filter((l) => !l.end); P = P.filter((q) => T - q.t < 0.6); B = B.filter((q) => T - q.t < 2.6); return true;
  }

  /* ---- how it looks ---- */
  const SK = ["M0-17c-11 0-17 7-17 16 0 6 2 9 6 11v5c0 2 2 3 4 3h14c2 0 4-1 4-3v-5c4-2 6-5 6-11 0-9-6-16-17-16z", "M-7-4a4.600 5 0 1 0 .1 0zM7-4a4.600 5 0 1 0 .1 0zM0 5l-2.500 5h5z"].map((d) => new Path2D(d));
  const put = (haze, x, y, r, k, c) => { haze(x, y, r * 4.4, r * 4.4, c, 0.2 * k); haze(x, y, r * 2.3, r * 2.3, c, 0.6 * k); haze(x, y, r * 1.3, r * 1.3, "255,248,234", 0.85 * k); haze(x, y, r * 0.75, r * 0.75, "255,255,255", k); };
/* each is drawn with its middle at nothing, 17 across from there to the edge, solid and with a pale edge to it, so that none of them could be taken for a light. t moves it */
  const rim = (c, f, w, a, b) => { c.strokeStyle = a; c.lineWidth = w + 1.5; f(); c.stroke(); c.strokeStyle = b; c.lineWidth = w; f(); c.stroke(); };
  const LOOK = {
    skull(c) { c.fillStyle = "#dfe6d2"; c.fill(SK[0]); c.strokeStyle = "#1c2a22"; c.lineWidth = 1.6; c.stroke(SK[0]); c.fillStyle = "#0c1512"; c.fill(SK[1]); },
    crow(c, t) { const f = Math.sin(t * 15); c.fillStyle = "#12161f"; c.strokeStyle = "#6f8294"; c.lineWidth = 1.3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -4); c.quadraticCurveTo(s * 12, -10 - 8 * f, s * 25, -4 - 13 * f); c.lineTo(s * 22, 1 - 9 * f); c.lineTo(s * 18, 0 - 6 * f); c.lineTo(s * 15, 5 - 5 * f); c.lineTo(s * 10, 3 - 2 * f); c.lineTo(s * 3, 7); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(7, -9, 6, 6, 2, 10); c.lineTo(5, 17); c.lineTo(-5, 17); c.lineTo(-2, 10); c.bezierCurveTo(-6, 6, -7, -9, 0, -10); c.fill(); c.stroke(); c.fillStyle = "#c9b48e"; c.beginPath(); c.moveTo(-2.4, -7); c.lineTo(0, 1.500); c.lineTo(2.4, -7); c.closePath(); c.fill(); c.fillStyle = "#ff9a4a"; for (const s of [-3.200, 3.200]) { c.beginPath(); c.arc(s, -7.500, 1.2, 0, TAU); c.fill(); } },
    toad(c, t) { const k = 1 + 0.06 * Math.sin(t * 7); for (const s of [-1, 1]) { rim(c, () => { c.beginPath(); c.moveTo(s * 9, 6); c.lineTo(s * 17, 1); c.lineTo(s * 14, 13); c.moveTo(s * 14, 13); c.lineTo(s * 19, 15); c.moveTo(s * 14, 13); c.lineTo(s * 14, 18); c.moveTo(s * 9, -4); c.lineTo(s * 15, -10); c.lineTo(s * 18, -8); c.moveTo(s * 15, -10); c.lineTo(s * 14, -14); }, 3.4, "#8d9a63", "#56612f"); } c.fillStyle = "#66713a"; c.strokeStyle = "#8d9a63"; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 2, 11 * k, 13, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -9, 9, 6.500, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "#3f4822"; for (const [x, y, z] of [[-4, 0, 1.9], [4, 2, 2.1], [-2, 7, 1.6], [5, 8, 1.4], [0, -2, 1.3], [-6, 5, 1.3]]) { c.beginPath(); c.arc(x, y, z, 0, TAU); c.fill(); } for (const s of [-1, 1]) { c.fillStyle = "#e8b84a"; c.beginPath(); c.arc(s * 5.500, -13, 3.200, 0, TAU); c.fill(); c.fillStyle = "#10130a"; c.beginPath(); c.ellipse(s * 5.500, -13, 2.200, 0.9, 0, 0, TAU); c.fill(); } },
    spider(c, t) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = 1.8 * Math.sin(t * 17 + i * 1.7 + s), a = [-0.95, -0.35, 0.3, 0.95][i], X1 = s * 11, Y1 = a * 12 - 5 + w, X2 = s * (17 + (i % 3 ? 2 : 0)), Y2 = a * 19 + (i < 2 ? -1 : 4) + w; rim(c, () => { c.beginPath(); c.moveTo(s * 3, a * 3 - 2); c.lineTo(X1, Y1); c.lineTo(X2, Y2); }, 1.5, "#7d8b88", "#20262b"); } c.fillStyle = "#20262b"; c.strokeStyle = "#7d8b88"; c.lineWidth = 1.3; c.beginPath(); c.ellipse(0, 7, 6.500, 8, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -4, 4.4, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "#e9efe6"; for (const [x, y] of [[-1.700, -6], [1.700, -6], [-0.700, -4.300], [0.700, -4.300]]) { c.beginPath(); c.arc(x, y, 0.75, 0, TAU); c.fill(); } },
    /* cut off at the wrist, with the fingers working */
    hand(c, t) { const g = (i) => 1.6 * Math.sin(t * 9 + i), F_ = () => { c.beginPath(); for (const [i, x, y, X_, Y_] of [[0, -6, -2, -10, -13], [1, -2, -4, -3.500, -17], [2, 2.500, -4, 3.500, -16.500], [3, 6.500, -2, 9, -12.500]]) { c.moveTo(x, y); c.lineTo((x + X_) / 2 + 0.4 * g(i), (y + Y_) / 2); c.lineTo(X_ + g(i), Y_); } c.moveTo(-6, 6); c.lineTo(-13, 2); c.lineTo(-15 + g(4), -4); }; rim(c, F_, 4.2, "#a9b8a2", "#7f9482"); c.fillStyle = "#7f9482"; c.strokeStyle = "#a9b8a2"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -3); c.lineTo(8.500, -3); c.lineTo(7, 8); c.lineTo(5.500, 16); c.lineTo(2, 14.500); c.lineTo(-1, 17); c.lineTo(-5.500, 15); c.lineTo(-7, 7); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "#7f9482"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-6, -3.500); c.lineTo(6.500, -3.500); c.stroke(); c.fillStyle = "#5c1f1c"; c.beginPath(); c.ellipse(0, 15, 4, 1.500, 0, 0, TAU); c.fill(); c.strokeStyle = "#4d5f52"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-4, 1); c.quadraticCurveTo(1, 3, 6, 0); c.moveTo(-5, 4); c.quadraticCurveTo(0, 7, 2, 11); c.stroke(); } };
  const SPINS = { skull: 0.5, crow: 0.16, toad: 0.5, spider: 0.35, hand: 0.7 };
  function thing(o, n, x, y, r, k, a) { const { c } = o; o.haze(x, y, r * 2.1, r * 2.1, "120,210,150", 0.32 * k); c.save(); c.globalCompositeOperation = "source-over"; c.globalAlpha = k; c.lineCap = c.lineJoin = "round"; c.translate(x, y); c.rotate(a); c.scale(r / 17, r / 17); LOOK[n](c, calm ? 0 : T); c.restore(); c.globalCompositeOperation = "lighter"; }
  let font = "";
  function draw(o, a = 1) {
    if (!at) return; const { c, haze, t } = o;
    /* the ones in his hands. There are always more */
    if (at === "play" && !over) for (const s of [1, -1]) { const h = hand(s), used = arm && arm.gone && !arm.fake && (arm.both || arm.s === s) ? smooth((T - arm.t - arm.wait - 0.15) / 0.3) : 1; if (!h) continue; const z = clamp((G.fh || 300) / 60, 3, 9); for (let i = 0; i < 3; i++) { const g = t * 1.6 * s + i * TAU / 3; put(haze, h[0] + Math.cos(g) * z * 1.7, h[1] - z + Math.sin(g) * z * 1.1, z * (i ? 0.8 : 1), 0.8 * used * a, i === 1 ? HOT : rgb); } }
    for (const l of [...L].sort((x, y) => y.t + y.d - x.t - x.d)) { if (T < l.t) continue; const q = where(l), k = a * smooth((T - l.t) / 0.08); l.tr = [[q.x, q.y, q.r], ...l.tr].slice(0, 7); if (l.skull) { thing(o, l.skull, q.x, q.y, q.r, k, SPINS[l.skull] * Math.sin(T * 5 + l.sp)); continue; } for (let i = 1; i < l.tr.length; i++) haze(l.tr[i][0], l.tr[i][1], l.tr[i][2] * 1.9, l.tr[i][2] * 1.9, l.c, 0.26 * k * (1 - i / 7)); put(haze, q.x, q.y, q.r, k, l.c); /* a ring closes on it, so they can see how long they've got */ const g = smooth((q.u - 0.45) / 0.3); if (g > 0) { c.strokeStyle = "rgba(255,246,228," + 0.7 * g * k + ")"; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, q.r * (1.2 + 1.9 * (1 - q.u)), 0, TAU); c.stroke(); } }
    for (const q of P) { const u = (T - q.t) / (q.n ? 0.55 : 0.3), f = a * (1 - u); if (u >= 1) continue; if (!q.n) { c.strokeStyle = "rgba(" + q.c + "," + 0.5 * f + ")"; c.lineWidth = 1.6; c.beginPath(); c.arc(q.x, q.y, 10 + 24 * u + (q.r || 0), 0, TAU); c.stroke(); continue; } if (u < 0.3) haze(q.x, q.y, q.r * 2.4, q.r * 2.4, "255,250,236", 0.7 * (1 - u / 0.3) * a); for (let i = 0; i < q.n; i++) { const g = i / q.n * TAU + q.s, d = q.r * 0.5 + (60 + 50 * (i % 3)) * (1 - (1 - u) * (1 - u)); haze(q.x + Math.cos(g) * d, q.y + Math.sin(g) * d + 40 * u * u, 7 - 4 * u, 7 - 4 * u, q.c, 0.95 * f); } }
    /* one that's got through: it goes dark for a moment, and what's on the glass runs down it */
    const w = T - dark; if (dark && w < 1.4) { c.save(); c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(3,6,9," + 0.6 * a * smooth(w / 0.09) * (1 - smooth((w - 0.35) / 1)) + ")"; c.fillRect(0, 0, o.W, o.H); c.restore(); c.globalCompositeOperation = "lighter"; }
    for (const b of B) { const u = T - b.t, on = smooth(u / 0.07), f = a * (1 - smooth((u - 1.1) / 1.4)), run_ = calm ? 0.25 : 1 - Math.exp(-u * 1.1); if (b.skull) { /* what each does on the glass: the crow's away, the toad slides, the spider runs, and the hand holds on and then drags down */ const m = calm ? 0 : Math.max(0, u - 0.3), [x, y, a_] = { skull: [0, 0, 0.1], crow: [m * 90, -m * 330, 0.25], toad: [0, 46 * m * m, 0], spider: [70 * Math.sin(m * 3), 250 * m, Math.PI], hand: [4 * Math.sin(m * 9), 60 * m, 0.06] }[b.skull]; thing(o, b.skull, b.x + x, b.y + y, 62 * on, 0.95 * f, a_); } else { haze(b.x, b.y, 78 * on, 78 * on, b.c, 0.75 * f); haze(b.x, b.y, 40 * on, 40 * on, "255,246,226", 0.7 * f); } if (!b.skull || b.skull === "toad") for (const [x, y, r, d] of b.L) { const X_ = b.x + x * on, Y_ = b.y + y * on; haze(X_, Y_, r * 1.5, r * 1.5, b.c, 0.85 * f); for (let i = 1; i < 6; i++) haze(X_, Y_ + d * run_ * i / 5, r * (0.85 - 0.1 * i), r * (1 - 0.1 * i), b.c, 0.5 * f); } }
    /* how many they've stopped, and how many more hits they can take. A hit that's gone is only a ring, so it isn't said with colour alone */
    if (!over && at) { const y = foot(o) - 6; if (!font) font = "400 34px " + (getComputedStyle(document.documentElement).getPropertyValue("--display") || "Georgia,serif"); c.save(); c.globalCompositeOperation = "source-over"; c.globalAlpha = a; c.font = font; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#04070a"; c.shadowBlur = 8; c.fillStyle = "#fffaf0"; if (got) c.fillText(got, o.W / 2, y - 34); for (let i = 0; i < LIVES; i++) { const x = o.W / 2 + (i - 1) * 24, on = i < LIVES - hits; c.beginPath(); c.arc(x, y, on ? 6.5 : 5, 0, TAU); if (on) { c.fillStyle = "#ffe9bd"; c.fill(); } else { c.strokeStyle = "rgba(255,233,189,.6)"; c.lineWidth = 1.6; c.stroke(); } } c.restore(); c.globalCompositeOperation = "lighter"; }
  }
  /* it's been stopped: what's left fades, and doesn't click off */
  function fade(o) { if (!at || X.hurling()) return; if (!out_) { out_ = o.t; PET_.endcard(); document.body.classList.remove("pt-kn", "pt-hurl"); } T += o.dt; const k = 1 - (o.t - out_) / 0.5; if (k <= 0) { at = ""; L = []; P = []; B = []; out_ = 0; return; } draw(o, k); }
  /* the moment a finger touches, and as many fingers as they like. Nothing else on the picture hears about it */
  addEventListener("pointerdown", (e) => { if (!X.hurling() || (e.target.closest && e.target.closest("button,a,input,#pt-end,#pt-sheet,#card"))) return; e.stopImmediatePropagation(); tap(e.clientX, e.clientY); }, true);
  return { start, again, run, draw, fade, tap, over: () => !!over, state: () => ({ at, got, hits, made, over: !!over, way: PET_.top_(), T, L: L.filter((l) => !l.end && T >= l.t).map((l) => { const q = where(l); return [q.x, q.y, q.r, q.u, l.skull, l.d]; }), odd: (k) => { was = k; } }) };
};
