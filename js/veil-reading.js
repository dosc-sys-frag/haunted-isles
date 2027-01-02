/* The Haunted Isles: what a scan says about a ghost (veil.html), and the ghosts somebody has scanned (account.html).
   James, 29 December 2026: "scan ghost... attaches an identifying tag to the ghost", "a cheeky nod to ghostbusters, it classifies the type of ghost as well", and then "they use like a type 2 or an ecto kind of terminology... I want the same thing for this as well", with our own names beside it. The numbers and what they mean are ours.
   The number is what there is to see of it, and comes from how it's drawn. What kind it is (a walker, a seeker) is what it does, and comes from its own story: the third word in content/ghosts.json. */
window.Reading = (function () {
  "use strict";
  const TYPE = { unseen: 1, light: 2, half: 3, legs: 3, headless: 3, drummer: 3, rider: 5, coach: 5, army: 5, hound: 6, hare: 6, thing: 7, devil: 7, /* Japan's */ fox: 6, whitefox: 6, serpent: 6, kappa: 7, fiveheads: 7, lanterns: 5, warriors: 5, guards: 5, wheels: 1 };
  const FORM = [, "Formless", "Vapour", "Partial form", "Full form", "Mass form", "Beast", "Elemental"];
  /* what it's like, by its temper. How dried out it was went as well for a quarter of an hour, and James said "I don't like aged ecto suggestions. They sound odd" (29 December, 11:04). And at 11:05: "I like the ghostbusters mythology of classes and modifiers", so the number is its class, and how it moves and how it behaves are the modifiers */
  const AS = [, "formless", "vaporous", "partial-form", "full-form", "mass-form", "bestial", "elemental"], MOOD = ["", "solitary", "sociable", "disruptive", "pursuing", "hostile"], ECTO = ["faint", "cold", "clinging", "spitting", "creeping", "boiling"];
  /* name, how it moves, what the scan says about it, and the same said plainly, for where real people were killed. "What the scan says is a bit crap" was James on the plain ones (29 December, 10:58) */
  const CLASS = {
    walker: ["Walker", "free-roaming", "It still goes where it always went, and a locked door won\u2019t stop it.", "It goes about the place."],
    watcher: ["Watcher", "anchored", "It was looking at you before you looked at it.", "It stands and looks."],
    worker: ["Worker", "anchored", "Nobody has told it that it can stop.", "It\u2019s still doing its job."],
    lingerer: ["Lingerer", "anchored", "It\u2019s had plenty of time to leave, and it\u2019s still here.", "It stays where it is."],
    seeker: ["Seeker", "free-roaming", "It\u2019s lost somebody, or something, and it hasn\u2019t given up.", "It\u2019s looking for somebody, or for something."],
    herald: ["Herald", "comes and goes", "Nobody sees it unless something is about to happen.", "It comes when something is going to happen."],
    repeater: ["Echo", "repeating", "It doesn\u2019t know you\u2019re there. It\u2019s doing what it did last time.", "It does the same thing over and over again."],
    caller: ["Caller", "free-roaming", "It wants something from somebody, and you\u2019re the one who came.", "It wants something from somebody."],
    hunter: ["Hunter", "free-roaming", "It goes for people, and now it knows where you are.", "It goes for people."],
    knocker: ["Knocker", "anchored", "You won\u2019t see it. You\u2019ll hear it, or something will move.", "There\u2019s nobody to see, but you hear it, or things move."]
  };
  const GUESS = { unseen: "knocker", light: "lingerer", hound: "hunter", thing: "hunter", operator: "worker", coach: "repeater", army: "repeater", hare: "watcher", child: "lingerer" };   /* for the ones to try out, which have no story */
  /* w: [how it's drawn, its colour, its kind, 1 if real people were killed there by other people and it's not to be made light of, its name or nothing if nobody knows it]. g: its gradings (its temper is the third), if it has any */
  function of(w, g) {
    if (!w) return null; const m = (g && g[2]) || 0, t = TYPE[w[0]] || 4, c = CLASS[w[2]] || CLASS[GUESS[w[0]] || "walker"], grave = !!w[3], mods = [c[1], grave ? "" : MOOD[m]].filter(Boolean).join(", ");
    return { type: grave ? 0 : t, form: FORM[t], ecto: grave ? "" : ECTO[m], name: w[4] || (w.length > 4 && !grave ? "Nobody knows" : ""), cls: c[0], means: grave ? c[3] : c[2], top: grave ? FORM[t] : "Class " + t + " " + AS[t] + " " + c[0].toLowerCase(), low: mods[0].toUpperCase() + mods.slice(1) };
  }
  /* the ones that have been scanned. Kept beside the favourites, as the coins are (js/coins.js), so that they follow somebody's account. The database only takes small letters and numbers there, and no more than 24 of them, and one that it won't take stops all the others: so "scan" and the id, and nothing between */
  const read = () => { try { return JSON.parse(localStorage.getItem("hi-favs")) || {}; } catch (e) { return {}; } }, has = (id) => { const f = read()["scan" + id]; return !!(f && f[1]); };
  function keep(id) { if (has(id)) return false; const f = read(); f["scan" + id] = [Date.now(), 1]; try { localStorage.setItem("hi-favs", JSON.stringify(f)); } catch (e) { return false; } if (window.Account && Account.nudge) Account.nudge(); return true; }
  /* seen from a chair, in their own country. It's kept as glimpsed, and goes for good once they've been there and caught it (James, 2 January 2027). Its name beside the favourites is "glimpse" and the ghost's own, and js/trips.js and js/nav.js leave those out of theirs */
  const saw = (id) => { const f = read()["glimpse" + id]; return !!(f && f[1]) && !has(id); };
  function glimpse(id) { if (has(id) || saw(id)) return false; const f = read(); f["glimpse" + id] = [Date.now(), 1]; try { localStorage.setItem("hi-favs", JSON.stringify(f)); } catch (e) { return false; } if (window.Account && Account.nudge) Account.nudge(); return true; }
  const far_off = () => { const f = read(); return Object.keys(f).filter((k) => /^glimpse/.test(k) && f[k][1] && !has(k.slice(7))).sort((a, b) => f[b][0] - f[a][0]).map((k) => ({ id: k.slice(7), at: f[k][0] })); };
  /* take one off both lists, or put it back (James, 2 January 2027, 13:24) */
  function off(id) { const f = read(), was = ["scan", "glimpse"].filter((k) => f[k + id] && f[k + id][1]); return put_(id, was, 0), was; }
  function put_(id, L, v) { const f = read(); for (const k of L) f[k + id] = [Date.now(), v]; try { localStorage.setItem("hi-favs", JSON.stringify(f)); } catch (e) { return; } if (window.Account && Account.nudge) Account.nudge(); try { dispatchEvent(new Event("hi-kept")); } catch (e) {} }
  const all = () => { const f = read(); return Object.keys(f).filter((k) => /^scan/.test(k) && f[k][1]).sort((a, b) => f[b][0] - f[a][0]).map((k) => ({ id: k.slice(4), at: f[k][0] })); };
  /* every ghost by what it's kept as: its name, where it is, what a scan says and its page. For Your Haunted Isles and the diary. G: data/guide.json. w: data/ghosts.json */
  function book(G, w) {
    const by = {}; G.places.forEach((p) => { if (!w[p.id]) return; (p.sp || []).forEach((s) => { by[p.id + s.id] = { n: s.n, pl: p.n, r: of([s.gk, "", s.cl, 0, ""]), w: [s.gk, ""], u: "index.html#k-" + p.id + "-" + s.id, co: p.pl }; }); by[p.id] = by[p.id] || { n: p.n, pl: p.pl, r: of(w[p.id], p.g), w: w[p.id], u: "places/" + p.u + "/" }; });
    G.haunts.forEach((h) => { if (w[h[6]]) by[h[6]] = { n: h[2], pl: h[7], r: of(w[h[6]]), w: w[h[6]], u: "index.html#s-" + h[6] }; }); return by;
  }
  /* what the scan said, a line to each, for a page of the diary */
  const lines = (r) => [r.name && "Name: " + (r.name === "Nobody knows" ? "nobody knows" : r.name), r.top, r.low, r.ecto && "Ecto: " + r.ecto, r.means].filter(Boolean);
  /* Somebody may scan hundreds (James, 1 January 2027, 22:56: "some things could get out of hand at scale (like ghosts scanned)"). So the newest few show, and all of them are in folds under those, by county. What's in a fold stays in its template until it's opened, and goes again when it's shut, because every ghost is a moving drawing. ADDING.md, "Lists that grow" */
  const FEW = 6, safe = (t) => String(t).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
  const x_ = (id, n) => '<button type="button" class="fh-x" data-unscan="' + safe(id) + '" data-n="' + safe(n) + '" aria-label="Take ' + safe(n) + ' off your list">&times;</button>';
  const list = (R, one) => '<ul class="fh-ghosts">' + R.map(one).join("") + "</ul>";
  const picture = (w, id) => '<canvas width="208" height="248" aria-hidden="true" data-gk="' + safe(w[0]) + '" data-tint="' + safe(w[1] || "") + '" data-id="' + safe(id) + '"></canvas>';
  const fold = (id, n, k, inside) => '<details class="fh-fold" data-fold="' + safe(id) + '"><summary><b>' + safe(n) + "</b>" + (k ? "<span>" + k + "</span>" : "") + "</summary><template>" + inside + "</template><div></div></details>";
  /* the ones from the other end, under the town's name. J: its places. v: who's at each */
  function away(J, v) {
    const L = all().map((x) => [J.places.find((p) => p.id === x.id), v[x.id]]).filter((x) => x[0] && x[1]); if (!L.length) return "";
    const one = ([p, w]) => { const r = of(w, p.g); return '<li>' + x_(p.id, p.n) + '<a href="map-japan.html#p-' + safe(p.id) + '">' + picture(w, p.id) + "<span><b>" + safe(p.n) + "</b><small>" + safe(p.pl) + "</small><i>" + safe(r.top) + "</i><i>" + safe(r.low) + "</i></span></a></li>"; };
    return '<h3 class="fh-town">Chigasaki</h3><p>' + L.length + " of " + Object.keys(v).length + ".</p>" + list(L.slice(0, FEW), one) + (L.length > FEW ? fold("g-chigasaki", "Show the other " + (L.length - FEW), "", list(L.slice(FEW), one)) : "");
  }
  /* the ones they've only glimpsed, as faint as they were, and where to go to catch them */
  function dim_(G, w) {
    const by = book(G, w), R = far_off().map((x) => by[x.id] && Object.assign({ id: x.id }, by[x.id])).filter(Boolean); if (!R.length) return ""; const led = new Set(G.places.filter((p) => p.led).map((p) => p.id)), to = (x) => { const p = G.places.find((q) => x.id === q.id || (x.id.startsWith(q.id) && (q.sp || []).some((s) => q.id + s.id === x.id))); return p && led.has(p.id) ? "Go to " + safe(p.n) + " to catch it" : ""; };
    const one = (x) => '<li>' + x_(x.id, x.n) + '<a href="' + safe(x.u) + '"><canvas width="208" height="248" aria-hidden="true" data-gk="' + safe(x.w[0]) + '" data-tint="' + safe(x.w[1] || "") + '" data-over></canvas><span><b>' + safe(x.n) + "</b><small>" + safe(x.pl) + "</small>" + (to(x) ? "<em>" + to(x) + "</em>" : "") + "</span></a></li>";
    return '<h3 class="fh-town">Glimpsed</h3><p>You\u2019ve seen ' + (R.length === 1 ? "this one" : "these") + " from afar. To catch " + (R.length === 1 ? "it" : "them") + ", you\u2019ll have to go there yourself.</p>" + list(R.slice(0, FEW), one) + (R.length > FEW ? fold("g-far", "Show the other " + (R.length - FEW), "", list(R.slice(FEW), one)) : "");
  }
  function mine(G, w, over) {
    const D_ = dim_(G, w), L = all(); if (!L.length) return D_ && '<section id="fhg"><div class="fh-h"><h2>Ghosts you\u2019ve found</h2><a class="byv" href="veil.html">Find another</a></div>' + D_ + "</section>"; const by = book(G, w), gone = (x) => (over || []).includes(x.id); let n = 0;
    G.places.forEach((p) => { if (!w[p.id]) return; if (p.led) n += (p.sp && p.sp.length) || 1; });
    const R = L.map((x) => by[x.id] && Object.assign({ at: x.at, id: x.id }, by[x.id])).filter(Boolean); if (!R.length) return "";
    const one = (x) => '<li>' + x_(x.id, x.n) + '<a href="' + safe(x.u) + '"' + (/^places/.test(x.u) ? ' data-p="' + safe(x.id) + '"' : "") + '><canvas width="208" height="248" aria-hidden="true" data-gk="' + safe(x.w[0]) + '" data-tint="' + safe(x.w[1] || "") + '"' + (gone(x) ? " data-over" : "") + "></canvas><span><b>" + safe(x.n) + "</b><small>" + safe(x.pl) + "</small><i>" + safe(x.r.top) + "</i><i>" + safe(x.r.low) + "</i>" + (gone(x) ? "<em>You gave it a coin, and it crossed over</em>" : "") + "</span></a></li>";
    let more = ""; if (R.length > FEW) {
      const C = {}; R.forEach((x) => { const t = (x.co || x.pl || "").split(",").pop().trim(), c = ((G.co || {})[t] || [t.charAt(0).toUpperCase() + t.slice(1)])[0] || "Elsewhere"; (C[c] = C[c] || []).push(x); }); const K = Object.keys(C).sort((a, b) => a.replace(/^County /, "").localeCompare(b.replace(/^County /, "")));
      more = fold("g-all", "Show all " + R.length, "", K.length > 1 ? K.map((c) => fold("g-" + c, c, C[c].length, list(C[c], one))).join("") : list(R, one));
    }
    return '<section id="fhg"><div class="fh-h"><h2>Ghosts you\u2019ve scanned</h2><a class="byv" href="veil.html">Find another</a></div><p>' + R.length + " of " + n + ". The ferryman is coming back for " + (R.some(gone) ? "the rest" : "all of them") + ".</p>" + list(R.slice(0, FEW), one) + more + D_ + "</section>";
  }
  /* opening and shutting them. Which are open is remembered, because the page is drawn again whenever something is synced */
  const OPEN = new Set();
  function folds(root) {
    root.querySelectorAll("details[data-fold]").forEach((d) => {
      if (d.fold_) return; d.fold_ = 1; const id = d.dataset.fold, t = d.querySelector(":scope > template"), box = d.querySelector(":scope > div"), fill = () => { if (!t || box.firstChild) return; box.append(t.content.cloneNode(true)); folds(box); draw_(box); };
      d.addEventListener("toggle", () => { if (!d.isConnected) return; if (d.open) { OPEN.add(id); fill(); } else { OPEN.delete(id); if (t) box.textContent = ""; } });
      if (OPEN.has(id)) { d.open = true; fill(); }
    });
  }
  /* box: the page it's on, and again draws that afresh. The ghosts in a fold aren't there until it's opened, so the cross is listened for on the whole page. The way back is under the heading until something else is taken off */
  let took = null, heard = null;
  function show(root, box, again) {
    folds(root); draw_(root); if (!box) return;
    if (heard !== box) { heard = box; box.addEventListener("click", (e) => { const b = e.target.closest("[data-unscan]"); if (!b) return; took = { id: b.dataset.unscan, n: b.dataset.n, was: off(b.dataset.unscan) }; again(); }); }
    if (!took) return; const m = took, p = document.createElement("p"), h = root.querySelector(".fh-h"); p.className = "fh-undo"; p.setAttribute("role", "status"); p.innerHTML = safe(m.n) + ' has been taken off your list. <button type="button">Put it back</button>'; h.after(p); p.querySelector("button").addEventListener("click", () => { took = null; put_(m.id, m.was, 1); again(); });
  }
  /* what each of them looks like. James, 31 December, 15:38: "Ghosts we've scanned in the account haunted isle page should really have an image of them". It's the same drawing as in Second sight (js/veil-ghosts.js), fetched only if there's a ghost to show, and only the ones on the screen are moving. One that's crossed over is hardly there */
  /* The ones that are only in Japan are drawn by files of their own, which are fetched when one of them is in the list (James, 2 January 2027, 06:32: "The scanned Japanese ghosts weren't showing properly in account"). How tall each is against the picture, where its feet are, and how far to the left. A file that's late or lost only leaves that picture empty */
  const FAR = { hand: ["japan", 0.86, 0.95, 0], print: ["japan", 0.84, 0.97, 0.04], bride: ["japan", 0.84, 0.97, 0], nobride: ["japan", 0.84, 0.97, 0], fox: ["folk", 0.72, 0.8, 0], whitefox: ["folk", 0.72, 0.8, 0], lanterns: ["folk", 0.72, 0.9, 0], kappa: ["folk", 1.5, 0.9, 0], warriors: ["folk", 0.52, 0.82, 0], guards: ["folk", 0.56, 0.86, 0], fiveheads: ["folk", 0.56, 0.84, 0], giant: ["folk", 0.84, 0.95, 0], serpent: ["serpent", 1, 0.76, 0] }, ENGINE = { japan: "GhostsJapan", folk: "GhostsFolk", serpent: "GhostSerpent" }, had = {};
  const fetch_ = (id) => had[id] || (had[id] = new Promise((ok) => { const l = document.getElementById(id + "lib"); if (!l) return; const s = document.createElement("script"); s.src = l.href; s.onload = ok; s.onerror = () => { delete had[id]; }; document.head.append(s); }));
  function far(v, c, k, W, H, t, calm) {
    if (k === "wheels") { /* only ever heard, so it's the two ruts that it leaves, coming nearer */ const T = calm ? 7 : (t * 0.5) % 15, on = Math.min(1, T / 2, (15 - T) / 3); for (const side of [-1, 1]) for (let i = 0; i < 60; i++) { const u = i / 60; if (u > T / 6) break; const z = Math.pow(u, 1.7), x = W * (0.5 + side * (0.035 + 0.27 * z)) + 2 * Math.sin(u * 19 + side), y = H * (0.3 + 0.64 * z), r = 1.4 + 6.5 * z; c.globalAlpha = on * (0.18 + 0.4 * u); c.fillStyle = "rgb(196,224,226)"; c.beginPath(); c.ellipse(x, y, r * 1.1, r * 0.7, 0, 0, 7); c.fill(); } return true; }
    const f = FAR[k]; if (!f) return false; const E = window[ENGINE[f[0]]]; if (!E) { fetch_("kit").then(() => fetch_(f[0])); return true; }
    const o = { most: 1, fixed: calm, key: v.dataset.id, ground: v.dataset.tint || "rice" }, x = W * (0.5 - f[3]), y = H * f[2], h = H * f[1]; if (k === "serpent") for (let i = 0; i < 3; i++) E.draw(c, x, y, h, t, 1, o); /* it only shows parts of itself, and faintly, which is lost at this size */ else E.draw(c, k, x, y, h, t, 1, o); v.drawn_ = 1; return true;
  }
  function draw_(root) {
    const L = [...root.querySelectorAll("canvas[data-gk]")].filter((v) => !v.on_ && (v.on_ = 1)), lib = document.getElementById("ghostlib"); if (!L.length || !lib) return; const seen = new Set(), calm = matchMedia("(prefers-reduced-motion:reduce)").matches; let last = 0;
    /* how tall it's drawn, against the picture, where its feet are, and how far to the left. The ones that rush past in Second sight stay in the middle here */
    const FIT = { rider: [0.42, 0.8, 0], coach: [0.21, 0.66, 0.1], hound: [0.55, 0.8, 0], hare: [1.35, 0.76, 0], army: [0.62, 0.86, 0], child: [1, 0.94, 0], light: [0.46, 0.8, 0], unseen: [1.5, 0.98, 0], thing: [0.7, 0.96, 0], clown: [0.66, 0.96, 0], devil: [0.66, 0.96, 0], half: [0.92, 1, 0] }, STILL = /^(rider|coach|hound|clown|devil|greylady)$/, DARK = /^(hound|thing)$/;
    const paint = (v, t) => { const k = v.dataset.gk, c = v.getContext("2d"), W = v.width, H = v.height, [z, foot, left] = FIT[k] || [0.84, 0.94, 0], n = L.indexOf(v), s = n * 1.7 + 0.4; c.clearRect(0, 0, W, H); if (k === "wheels" || FAR[k]) { c.save(); far(v, c, k, W, H, t, calm); c.restore(); c.globalAlpha = 1; return; }
      if (DARK.test(k)) { const g = c.createRadialGradient(W / 2, H * 0.56, 8, W / 2, H * 0.56, H * 0.52); g.addColorStop(0, "rgba(140,176,180,.8)"); g.addColorStop(0.55, "rgba(84,116,122,.3)"); g.addColorStop(1, "rgba(60,90,96,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      if (k === "unseen") t = 9 - s * 3; for (let i = /^(light|clown|devil|hound|thing|greylady|coach)$/.test(k) ? 1 : 0; i < 2; i++) { c.save(); c.globalCompositeOperation = "lighter"; Ghosts.draw(c, k, W * (0.5 - left), H * foot, H * z, t, "over" in v.dataset ? 0.28 : i || k === "light" ? 1 : 0.8, { most: 1, base: 1, deaf: true, tint: v.dataset.tint, seed: s, calm: calm || STILL.test(k) }); c.restore(); c.globalAlpha = 1; } };
    const step = (now) => { if (!L[0].isConnected) return w.disconnect(); if (seen.size && now - last > 48 && Ghosts.ready()) { last = now; for (const v of seen) { if (calm && v.done) continue; paint(v, now / 1000 + 9); v.done = !FAR[v.dataset.gk] || v.drawn_; } } requestAnimationFrame(step); };
    let w; const go = () => { w = new IntersectionObserver((E) => E.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))), { rootMargin: "80px" }); L.forEach((v) => w.observe(v)); requestAnimationFrame(step); };
    if (window.Ghosts) return go(); const s = document.createElement("script"); s.src = lib.href; s.onload = go; document.head.append(s);
  }
  return { show, folds, of, book, lines, has, keep, saw, glimpse, glimpsed: far_off, none: () => (took ? '<section><div class="fh-h"><h2>Ghosts you\u2019ve scanned</h2></div></section>' : ""), all, mine, away, CLASS };
})();
