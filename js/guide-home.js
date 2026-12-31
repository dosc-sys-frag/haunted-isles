/* The Haunted Isles: the spirit guide on his card in Your Haunted Isles. James, 31 December 2026, 21:41.
   It's really him. js/veil-guide.js draws him and js/veil-pet.js is what he's like, the same two files as in Second sight, so there's only ever one drawing of him to change. This stands in for the land round him: a small flat floor, looking north, and nothing on it. Those two find it as window.GuideHome and take Veil, VeilSound and Later from here.
   js/ferry.js fetches this once the page is up and puts him in (mount). He's still a picture till then, and stays one for anybody who's asked for less movement or whose phone is saving data.
   Here he can be stroked, fed from the jar, sent out and called back, and what he's brought can be looked at. No games, no sound, and he takes nothing. He isn't drawn while he's off the screen. */
window.GuideHome = (function () {
  "use strict";
  const $ = (s) => document.querySelector(s), none = () => null, no = () => {}, list = window.Guide;   /* window.Guide is the list of places on this page (js/pics.js) */
  let el = null, cv = null, c = null, W = 0, H = 0, D = 1, on = false, seen = true, was = 0, tall = 0, ghosts = null, line = null, lineT = 0, mode = "", a = null;
  const runs = {}, get = (id) => runs[id] || (runs[id] = new Promise((ok, bad) => { const f = document.getElementById(id); if (!f) return bad(Error(id)); const s = document.createElement("script"); s.src = f.getAttribute("href"); s.onload = ok; s.onerror = () => { delete runs[id]; s.remove(); bad(Error(id)); }; document.head.append(s); }));
  const grave = (id) => !!(ghosts && ghosts[id] && ghosts[id][3]);
  let places = []; const world = async () => { if (!ghosts) { const [G, g] = await Promise.all([list(), Get("data/ghosts.json")]); places = G.places; ghosts = g; } return GuideOut.world(places, grave); };
  const hidden = (tag, id) => { const x = document.createElement(tag); x.id = id; x.hidden = true; document.body.append(x); return x; };
  const HOME = {
    off: false, guide: null, world, reread: no, saved: no,
    Later: { get, weak: () => true, first: none, ahead: () => Promise.resolve(), has: () => false },
    VeilSound: { ac: none, out: none, loud: () => false, tap: no },
    Veil: { trial: !/(^|\.)thehauntedisles\.co\.uk$/.test(location.hostname), test: false, S: { me: null }, hush: (s) => say(s), knob: () => { const b = $("#gd-call") || hidden("button", "gd-call"); if (!b.lastElementChild) b.innerHTML = "<span></span>"; return b; }, aim: none, shown: none, told: () => false, grave: () => false, ghost: (id) => (ghosts && ghosts[id] ? { k: ghosts[id][0], how: ghosts[id][2], grave: grave(id), bad: 0 } : null), places: () => places, place: (id) => places.find((p) => p.id === id) || null, lights: () => [], hit: () => [], steps: () => 0, lines: () => [], LAY: {}, land_: none, named: () => "", view: () => ({ f: [0, 1, 0] }), fit: no, lower: no, leave: no, nearest: no, back: no, card: no, shut: no, lend: no, point: none },
    found, mount, stop, empty, say, send, serve: () => { const P = pet(), j = P && P.best(); return j ? P.serve(j) : false; }, live: () => mode === "live"
  };
  const pet = () => HOME.guide && HOME.guide.pet();
  /* ---------- drawing ---------- soft lights, as in js/veil.js */
  const HAZE = {}; function haze(x, y, w, h, rgb, al) { if (al <= 0.004) return; let g = HAZE[rgb]; if (!g) { g = HAZE[rgb] = document.createElement("canvas"); g.width = g.height = 128; const k = g.getContext("2d"), q = k.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, "rgba(" + rgb + "," + Math.pow(1 - i / 8, 2.2).toFixed(3) + ")"); k.fillStyle = q; k.fillRect(0, 0, 128, 128); } c.globalAlpha = Math.min(1, al); c.drawImage(g, x - w, y - h, w * 2, h * 2); c.globalAlpha = 1; }
  function size() { if (!cv) return; W = cv.clientWidth; H = cv.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  function sheet(box) {
    el = box; if (cv && cv.parentNode === box) return; if (cv) cv.remove(); cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); c = cv.getContext("2d"); box.append(cv); size(); hear(); new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; }).observe(cv);
  }
  const FAR = 4.6, V = { f: [0, 1, 0], r: [1, 0, 0], u: [0, 0, 1] };
  function draw(now, dt) {
    const G = HOME.guide, t_ = G.tall(); tall += (t_ - tall) * (tall ? Math.min(1, dt * 2) : 1); const F = 0.68 * H * FAR / Math.max(1.6, tall), y0 = 0.84 * H;
    G.draw({ c, to: (e, n, z) => [e, z, n], px: (p) => [W / 2 + F * p[0] / p[2], y0 - F * (p[1] / p[2] + 1.6 / FAR)], V, V0: V, F, W, H, t: now / 1000, dt, calm: false, haze, soil: () => 0, eye: 1.6, still: [0, 0], aim: null, ghost: false, near: null, nearD: null, fast: false, tie: no, words: no, untie: no });
  }
  /* nobody in: a wet trail that goes off the side of the card */
  function trail(t) {
    c.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const u = i / 25, x = W * (0.42 + 0.62 * u) + 7 * Math.sin(i * 2.3), y = H * (0.84 - 0.15 * u + 0.012 * Math.sin(i * 1.7)), z = (1 - 0.45 * u) * (0.75 + 0.25 * Math.sin(i * 3.1)), k = 0.72 + 0.28 * Math.sin(t * 0.8 - i * 0.55); haze(x, y, 30 * z, 9 * z, "112,196,146", 0.3 * k); haze(x + 5 * Math.sin(i), y - 1, 13 * z, 3.6 * z, "206,244,222", 0.4 * k); }
    for (let r = 0; r < 2; r++) { const u = (t * 0.22 + r / 2) % 1; for (let i = 0; i < 40; i++) { const g = i / 40 * 6.283; haze(W * 0.42 + Math.cos(g) * (10 + 58 * u), H * 0.84 + Math.sin(g) * (3 + 15 * u), 8, 2.6, "140,214,164", 0.2 * Math.sin(u * 3.1416)); } } c.globalCompositeOperation = "source-over";
  }
  let went = 0; function tick(now) {
    if (!on) return; requestAnimationFrame(tick); if (now - was < 30 || !seen || !cv || !cv.isConnected) return; const dt = Math.min(0.06, (now - was) / 1000); was = now; if (cv.clientWidth !== W || cv.clientHeight !== H) size(); c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
    if (mode === "live") { draw(now, dt); const G = HOME.guide; if (!el.classList.contains("on") && G.G.want && G.G.up > 0.97 && G.G.box) el.classList.add("on"); if (went && now > went) { went = 0; mode = "out"; el.classList.add("out"); G.G.want = 0; G.G.up = 0; if (HOME.gone) HOME.gone(); } } else if (mode === "out") trail(now / 1000);
    if (line && lineT && now > lineT) { lineT = 0; line.classList.remove("on"); }
  }
  const start = () => { if (!on) { on = true; was = 0; requestAnimationFrame(tick); } };
  /* ---------- putting him in ---------- */
  async function mount(box, out) {
    line = out; sheet(box); for (const id of ["card", "foot"]) if (!$("#" + id)) hidden("div", id); if (mode === "live") return; await Promise.all([get("wightlib"), world().catch(no)]); for (let i = 0; i < 200 && !pet(); i++) await new Promise((k) => setTimeout(k, 50)); if (!pet() || HOME.off) return; box.classList.remove("out", "on"); mode = "live"; went = 0; start(); requestAnimationFrame(() => requestAnimationFrame(() => HOME.guide.come()));
  }
  function empty(box, out) { line = out; sheet(box); box.classList.add("out"); mode = "out"; start(); }
  function stop() { on = false; HOME.off = true; mode = ""; }
  function send() { const P = pet(); if (mode !== "live" || !P || went) return false; say(""); P.off(); went = performance.now() + 3600; return true; }
  /* ---------- what's said ---------- one line under him. s is plain words; more is a link that goes after it */
  function say(s, more) { if (!line) return; const x = document.createElement("span"); x.textContent = s || ""; if (more) x.append(" ", more); line.replaceChildren(x); line.classList.toggle("on", !!s); lineT = s ? performance.now() + (more ? 20000 : 6500) : 0; }
  function found(f) { const x = document.createElement("a"); x.href = "index.html#p-" + f.i; x.textContent = "Read about it"; say(GuideOut.tells(f), x); }
  /* ---------- a finger ---------- across him strokes him, and up or down still moves the page. On a light it carries the light */
  function hear() {
    const at = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, live = () => mode === "live" && pet() && !went;
    cv.addEventListener("touchstart", (e) => { if (!live() || e.touches.length > 1) return; const [x, y] = at(e.touches[0]); if (pet().grabbed(x, y)) e.preventDefault(); }, { passive: false });
    cv.addEventListener("pointerdown", (e) => { if (!live() || a) return; const [x, y] = at(e); a = { id: e.pointerId, x, y, x0: x, y0: y, far: 0, k: HOME.guide.finger.down(x, y), pet: null }; try { cv.setPointerCapture(e.pointerId); } catch (x_) { /* gone */ } });
    cv.addEventListener("pointermove", (e) => { if (!a || e.pointerId !== a.id || !live()) return; const [x, y] = at(e), d = Math.hypot(x - a.x, y - a.y); a.x = x; a.y = y; a.far = Math.max(a.far, Math.hypot(x - a.x0, y - a.y0)); if (a.k !== "food") { if (a.far < 10) return; if (a.pet == null) a.pet = HOME.guide.petting(a.x0, a.y0); if (!a.pet) return; } HOME.guide.stroke(x, y, d); });
    const up = (e) => { if (!a || e.pointerId !== a.id) return; const q = a; a = null; if (!live()) return; HOME.guide.finger.up(); if (e.type === "pointerup" && q.far < 10 && q.k !== "food") HOME.guide.touch(q.x, q.y); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  }
  return HOME;
})();
