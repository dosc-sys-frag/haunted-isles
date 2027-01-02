/* The Haunted Isles: the ferryman's page. The lantern breathes, sparks go up from it, and people join and sign in beside it. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#fyin"), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---- the lantern ---- */
  (function scene() {
    if (still) return; const lit = $(".fy-pic .lit"), cv = $(".fy-pic canvas"), g = cv.getContext("2d"), M = []; let w = 0, h = 0, r = 1, last = 0, on = true;
    /* the picture is square and fills the box from 50% across, 74% down: where its flame falls */
    const at = (x, y) => { const s = Math.max(w, h); return [(w - s) / 2 + x * s, (h - s) * 0.74 + y * s, s]; };
    const size = () => { r = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; };
    size(); addEventListener("resize", size); new IntersectionObserver((e) => { on = e[0].isIntersecting; }).observe(cv);
    requestAnimationFrame(function tick(t) {
      requestAnimationFrame(tick); if (!on || document.hidden || t - last < 32) return; const dt = Math.min(0.1, (t - last) / 1000); last = t; const s = t / 1000;
      const b = 0.9 + 0.05 * Math.sin(s * 1.3) + 0.035 * Math.sin(s * 3.1 + 1) + 0.02 * Math.sin(s * 8.3 + 2); lit.style.opacity = b.toFixed(3);
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = "lighter"; const [fx, fy, S] = at(0.497, 0.632);
      const R = S * 0.2 * (b + 0.1), gl = g.createRadialGradient(fx, fy, 0, fx, fy, R); gl.addColorStop(0, "rgba(255,190,110," + 0.2 * b + ")"); gl.addColorStop(0.35, "rgba(255,150,70," + 0.07 * b + ")"); gl.addColorStop(1, "rgba(200,90,30,0)"); g.fillStyle = gl; g.fillRect(fx - R, fy - R, R * 2, R * 2);
      if (M.length < 26 && Math.random() < dt * 5) M.push({ x: fx + (Math.random() - 0.5) * S * 0.07, y: fy - S * 0.09, v: S * (0.012 + Math.random() * 0.028), p: Math.random() * 9, a: 0, l: 7 + Math.random() * 9, z: 0.6 + Math.random() * 1.1 });
      for (let i = M.length - 1; i >= 0; i--) { const m = M[i]; m.a += dt; if (m.a > m.l) { M.splice(i, 1); continue; } m.y -= m.v * dt; m.x += Math.sin(s * 0.7 + m.p) * S * 0.006 * dt * 3; const q = m.a / m.l, al = Math.min(1, m.a) * (1 - q) * (0.55 + 0.45 * Math.sin(s * 2.4 + m.p)); if (al <= 0) continue; g.fillStyle = "rgba(255,196,120," + al * 0.22 + ")"; g.beginPath(); g.arc(m.x, m.y, m.z * 3, 0, 7); g.fill(); g.fillStyle = "rgba(255,232,196," + al + ")"; g.beginPath(); g.arc(m.x, m.y, m.z * 0.8, 0, 7); g.fill(); }
      /* the light lying on the water */
      for (let i = 0; i < 16; i++) { const y = 0.6 + i * 0.022, [, py] = at(0, y); if (py > h) break; for (const d of [-1, 1]) { const x = 0.5 + d * (0.2 + 0.025 * Math.sin(i * 2.3 + s * 0.6)), [px] = at(x, 0), L = S * (0.012 + 0.012 * Math.sin(i * 1.7 + s * 1.1 + d)), a = 0.16 * b * Math.max(0, Math.sin(i * 1.9 + s * 1.5 + d)); g.fillStyle = "rgba(255,176,96," + a.toFixed(3) + ")"; g.fillRect(px - L, py, L * 2, 1.2); } }
      g.globalCompositeOperation = "source-over";
    });
  })();

  const WHY = { email: "That email address doesn't look right.", wait: "One was just sent. Give it a minute, then try again.", hour: "That's as many codes as we can send for now. Try again in an hour.", day: "We've sent all the emails that we can for today. Try again tomorrow. You don't have to sign in for the stories, the map or the almanac.", off: "The ferryman isn't here yet. Try again later.", offline: "There's no signal. Try again in a minute." }, why = (e) => WHY[e] || "That didn't work. Try again in a minute.";
  /* "gmsil.com": one letter wrong, missing, extra or swapped in an address that a lot of people have. The code would go to nobody, and they'd sit waiting for it. mail.com, email.com and ymail.com are real, so they're left alone */
  const MAILS = ["gmail.com", "googlemail.com", "hotmail.com", "hotmail.co.uk", "outlook.com", "live.co.uk", "yahoo.com", "yahoo.co.uk", "icloud.com", "btinternet.com"], REAL = MAILS.concat("mail.com", "email.com", "ymail.com", "rocketmail.com");
  const oneOff = (a, b) => { let i = 0, j = 0; while (i < a.length && a[i] === b[i]) i++; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j); return (x.length < 2 && y.length < 2) || (x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0]); };
  const meant = (v) => { const n = v.lastIndexOf("@"), d = v.slice(n + 1).toLowerCase(); if (n < 1 || REAL.includes(d)) return ""; const m = MAILS.find((x) => oneOff(d, x)); return m ? v.slice(0, n + 1) + m : ""; };
  /* The spirit guide they look after in Second sight, once they've done something with him (K.at). js/veil-pet.js leaves a line about him in K.card. */
  /* the boards from the games in Second sight (scores in js/veil-pet.js), each with its best on show and the rest under it (James, 31 December, 22:31). One that hasn't been played since there were boards has only what each guide kept */
  /* a list that can grow: the first few, and the rest in a fold under it. A is each of them as html, end and start are what the list is wrapped in. ADDING.md, "Lists that grow" */
  const some_ = (A, few, end, start, id) => A.slice(0, few).join("") + end + (A.length > few ? '<details class="fh-fold" data-keep="' + id + '"><summary><b>Show the other ' + (A.length - few) + "</b></summary>" + start + A.slice(few).join("") + end + "</details>" : "");
  const open_ = new Set(), keepOpen = (root) => root.querySelectorAll("details[data-keep]").forEach((d) => { if (d.kept_) return; d.kept_ = 1; if (open_.has(d.dataset.keep)) d.open = true; d.addEventListener("toggle", () => { if (d.isConnected) open_[d.open ? "add" : "delete"](d.dataset.keep); }); });   /* the page is drawn again whenever something is synced */
  function scores_(k) {
    if (!k) return ""; const R = Object.assign({}, k.runs), up = (x) => /^(jump|splat|targets)$/.test(x), old = {}; for (const g of [k, ...(k.rest || [])]) { const q = g.pet || {}, B = Object.assign({}, q.best, q.hurl ? { splat: q.hurl } : {}, q.range ? { targets: 6 * q.range } : {}); for (const x in B) if (!R[x] && x !== "stunt" && +B[x]) (old[x] = old[x] || []).push([+B[x], -1, 0, String(q.name || "").split(" ")[0]]); }
    for (const x in old) R[x] = { n: { jump: "Stunt ride", splat: "Splat", targets: "Targets" }[x] || x.replace(/, [a-z]+$/, "").replace(/^(The nearest |An? )(.*?)( [A-Z].*)$/, "$1$2 near$3"), t: 0, r: old[x].sort((a, b) => (up(x) ? b[0] - a[0] : a[0] - b[0])).slice(0, 5) };
    const K_ = Object.keys(R).sort((a, b) => up(b) - up(a) || R[b].t - R[a].t); if (!K_.length) return ""; const say = (x, v) => (up(x) ? v + { jump: " yard", splat: " light", targets: " target" }[x] + (v === 1 ? "" : "s") : v.toFixed(1) + " seconds"), lamps = (n) => (n < 0 ? "" : '<i role="img" aria-label="' + n + ' of 3 lanterns">' + [0, 1, 2].map((z) => "<s" + (z < n ? ' class="on"' : "") + "></s>").join("") + "</i>");
    return '<section><div class="fh-h"><h2>Best scores</h2></div><div class="fh-sc">' + some_(K_.map((x) => "<details><summary><b>" + esc(R[x].n) + "</b><span>" + say(x, R[x].r[0][0]) + "</span></summary><ol>" + R[x].r.map((r) => "<li><span>" + esc(r[3] || "Your guide") + (r[2] ? " <small>" + new Date(r[2] * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) + "</small>" : "") + "</span>" + lamps(r[1]) + "<b>" + say(x, r[0]) + "</b></li>").join("") + "</ol></details>"), 5, "</div>", '<div class="fh-sc">', "scores") + "</section>";
  }
  const swim = () => { try { const k = JSON.parse(localStorage.getItem("hi-swimmer")); return k && k.at && k.pet ? k : null; } catch (e) { return null; } };
  const HUE = { river: "120,170,255", wood: "118,214,96", hill: "226,160,214", sea: "92,200,226", stone: "190,204,104", haunt: "214,220,244", road: "236,186,116", sky: "176,160,252", plain: "150,240,186" }, KIN = { river: "River wight", wood: "Wood wight", hill: "Hill wight", plain: "Sunken wight", sea: "Sea wight", stone: "Stone wight", haunt: "Many-faced wight", road: "Road wight", sky: "Sky wight" };
  /* One card: him as he is, his name, how he's doing, and what's been found (James, 31 December, 07:33) */
  /* The pictures are of him, taken in Second sight: each type calm and cross, and a husk when he's starved (img/guide) */
  function likeness(kind, c) {
    const low = c.grow === "withered" || (c.bars && c.bars[0][1] < 0.05);
    return '<div class="fg-a"><img src="img/guide/' + (low ? "husk" : kind + (c.n && c.n < 3 ? c.n : "") + (c.bad ? "_cross" : "_calm")) + '.webp" width="780" height="650" alt="Your spirit guide"></div>';   /* and js/guide-home.js puts the moving one over it */
  }
  /* the ones put away (James, 31 December, 14:49) */
  /* three as well as the one that's out: the database takes 20,000 letters for the lot, and one that's finished everything is nearly 4,000 */
  const MOST = 3, called = (q) => q.name || "The Sunken Wight", forms = (q) => Object.keys(KIN).filter((x) => x !== "plain" && (q.parts ? (q.parts[x] || []).length : (q.own || {})[x] ? 3 : 0) > 2).length;
  function saved(k) {
    const R = (k.rest || []).slice().sort((a, b) => (b.t || 0) - (a.t || 0)); if (!R.length) return "";
    return '<div class="fg-r"><h3>Saved guides</h3><p>They stay just as they are, and don\u2019t get hungry. Only one can be out at a time.</p><ul>' + R.map((g) => { const c = g.card || {}, kind = HUE[c.kind] ? c.kind : "plain", n = forms(g.pet); return '<li style="--g:' + HUE[kind] + '">' + likeness(kind, c) + "<div><b>" + esc(called(g.pet)) + "</b><small>" + esc([c.type || KIN.plain, c.grow].filter(Boolean).join(", ")) + "<br>" + n + " of 8 types finished</small>" + '<span><button type="button" class="btn" data-out="' + esc(g.pet.id) + '">Bring back</button><button type="button" class="fg-no" data-let="' + esc(g.pet.id) + '">Let go</button></span></div></li>'; }).join("") + "</ul></div>";
  }
  /* put the one that's out away. One nobody has fed or named isn't kept, and the coin it swallowed is given up */
  function shelve(n, t) {
    const q = n.pet; if (q.stolen && q.stolen.k === "coin") n.coin = 1; if (q.anew || !(q.meals || q.name)) { n.let = [...(n.let || []), q.id].slice(-40); return; } const c = JSON.parse(JSON.stringify(q)); c.look = null; c.log = []; c.stolen = null; n.rest = [...(n.rest || []).filter((g) => g.pet.id !== q.id), { pet: c, card: n.card, mood: n.mood, felt: n.felt, t }];
  }
  const egg = (n, t) => { for (const x of ["card", "ruled", "mood", "felt", "first"]) delete n[x]; n.pet = { anew: 1, id: Math.random().toString(36).slice(2, 10), born: t, at: t, full: 0.5, meals: 0, name: "", she: 2, parts: {}, own: {}, jar: [] }; };
  const put = (n, t) => { n.at = t; try { localStorage.setItem("hi-swimmer", JSON.stringify(n)); if (window.GuideHome) GuideHome.reread(); return true; } catch (x) { return false; } };
  async function after(words) { if (Account.has()) Account.guide().catch(() => {}); dispatchEvent(new Event("hi-kept")); await done(false); const g = $("#guide"); if (g) { const m = document.createElement("p"); m.className = "fg-new"; m.setAttribute("role", "status"); m.textContent = words; g.querySelector(".fh-h").after(m); g.scrollIntoView(); } }
  function shelf() {
    document.querySelectorAll("[data-out]").forEach((b) => b.addEventListener("click", async () => {
      const n = swim(), g = n && (n.rest || []).find((x) => x.pet.id === b.dataset.out), t = Date.now(); if (!g) return; const was = n.pet, kept = !was.anew && (was.meals || was.name); shelve(n, t); n.rest = n.rest.filter((x) => x.pet.id !== g.pet.id);
      /* no time has gone by for it */
      const q = g.pet, d = Math.max(0, t - (g.t || t)); q.at = t; q.born = (q.born || t) + d; if (q.spell && q.spell.till) q.spell.till += d; n.pet = q; for (const x of ["card", "mood", "felt"]) if (g[x] == null) delete n[x]; else n[x] = g[x]; if (put(n, t)) after(called(q) + " is back, and waiting for you in Second sight." + (kept ? " " + called(was) + " has been saved." : ""));
    }));
    document.querySelectorAll("[data-let]").forEach((b) => b.addEventListener("click", async () => {
      const n = swim(), id = b.dataset.let, g = n && (n.rest || []).find((x) => x.pet.id === id); if (!g || !confirm("Let " + called(g.pet) + " go for good? You can\u2019t get this guide back.")) return; n.rest = n.rest.filter((x) => x.pet.id !== id); n.let = [...(n.let || []), id].slice(-40); if (put(n, Date.now())) after(called(g.pet) + " has gone.");
    }));
  }
  /* the food saved in the jar, and what each light will do. The rules are gain() and same() in js/veil-pet.js. See ADDING.md, "Saved food" */
  const SIGN = (k) => '<svg><use href="img/guide/food.svg#' + k + '"/></svg>', HE = { it: "It", her: "She", him: "He" };
  function larder(q, him) {
    const jar = q.jar || [], He = HE[him], NUM = ["", "One", "Two", "Three", "Four", "Five", "Six"], low = (n) => NUM[n].toLowerCase(), his = him === "it" ? "its" : him === "her" ? "her" : "his", READ = "reading about it"; if (!jar.length) return '<div class="fg-h fg-q"><h3>Saved food <small>0 of 6</small></h3><p>None yet. When you\u2019re feeding ' + him + " in Second sight, you can drag a light into the jar and keep it for later.</p></div>";
    let been = {}; try { been = JSON.parse(localStorage.getItem("hi-been")) || {}; } catch (e) {} const near = (a, b) => a && b && Math.hypot((a[0] - b[0]) * 111195, (a[1] - b[1]) * 111195 * Math.cos(a[0] * Math.PI / 180)) < 3200, NT = (n) => (/full moon/.test(n) ? 1 : /ids$/.test(n) ? 2 : /solstice$|Eve$|^Halloween/.test(n) ? 3 : n);
    const parts = q.parts || {}, owed = q.owed || [], got = (x) => (parts[x] || []).concat(owed.filter((y) => y.k === x)), today = Object.values(parts).some((L) => L.some((x) => x.n !== "a test" && x.t >= new Date().setHours(0, 0, 0, 0))), G = [];
    for (const x of jar) { const [k, f] = String(x).split("|"), g = G.find((y) => y.k === k && y.f === (f || "")); if (g) g.n++; else G.push({ k: HUE[k] ? k : "plain", f: f || "", n: 1 }); }
    const rows = G.map((g) => {
      const T = KIN[g.k].replace(" wight", ""), P = got(g.k), from = g.f === READ ? " from reading" : g.f ? " from " + g.f : "", s = g.n > 1 ? "s" : ""; let say, up = 0;
      if (g.k === "plain" || !g.f) say = (s ? "They" : "This") + (s ? "\u2019ll" : " will") + " fill " + him + " up, but won\u2019t change " + him + ".";
      else if (P.length > 2) say = He + "\u2019s already got all three " + T + " parts, so " + (s ? "these are" : "this is") + " just food now.";
      else if (P.some((x) => x.n === g.f || (g.k === "sky" ? NT(x.n) === NT(g.f) : near(been[x.n], been[g.f])))) say = He + (owed.some((x) => x.k === g.k && x.n === g.f) ? "\u2019s got a new " + T + " part from there coming soon" : "\u2019s already had a " + T + " part from there") + ", so " + (s ? "these are" : "this is") + " just food now.";
      else { up = 1; const need = 3 - Math.min(2, (q.had || {})[g.k + "|" + g.f] || 0), part = (P.length === 2 ? "last " : P.length ? "second " : "first ") + T + " part", when = today ? (owed.length ? " in a day or two" : " tomorrow") : ""; say = g.n >= need ? "Feed " + him + " " + (need === 1 ? (g.n > 1 ? "one of them" : "this one") : g.n === need ? (need === 2 ? "both" : "all three") : low(need) + " of them") + " and " + He.toLowerCase() + "\u2019ll grow " + his + " " + part + when + "." : He + " needs " + low(need - g.n) + " more from " + (g.f === READ ? "reading" : "there") + " to grow " + his + " " + part + "."; }
      return { up, h: '<li style="--c:' + HUE[g.k] + '"><span aria-hidden="true">' + SIGN(g.k).repeat(g.n) + "</span><div><b>" + NUM[g.n] + " " + (g.k === "plain" ? "ordinary" : T.toLowerCase()) + " light" + s + esc(from) + "</b>" + say + "</div></li>" };
    }).sort((a, b) => b.up - a.up);
    return '<div class="fg-h fg-q"><h3>Saved food <small>' + jar.length + ' of 6</small></h3><ul>' + rows.map((x) => x.h).join("") + "</ul></div>";
  }
  /* the coin. It's apart from the ferryman's five coins, which are found on the pages of places */
  function store(k, q, him) {
    const He = HE[him], eaten = !k.coin && q.stolen && q.stolen.k === "coin", over = (k.over || []).filter((x) => x && !/^undefined/.test(x)).length;
    return '<div class="fg-h"><h3>Your coin</h3><p>' + (k.coin ? "You\u2019ve got one. Give it to a ghost that you\u2019ve scanned, and that ghost can cross over." : eaten ? He + " has swallowed your coin. Make a fuss of " + him + " to get it back." : "You haven\u2019t got one. " + He + " can look for one in Second sight, and a ghost needs a coin to cross over.") + "</p>" + (over ? "<p>You\u2019ve helped " + (over === 1 ? "one ghost" : over + " ghosts") + " across so far.</p>" : "") + "</div>";
  }
  /* where the guide's been by itself, and when it'll be back (js/guide-out.js) */
  const more_ = () => !!document.querySelector(".fg-k[open]"), fit_ = (q) => !!window.GuideOut && !q.anew && (q.meals || 0) > 0 && (q.full == null ? 0.5 : q.full) - Math.max(0, Date.now() - (q.at || Date.now())) / 6048e5 > 0.2;
  const back_ = (t) => { const d = new Date(t), h = d.getHours(), n = d.getMinutes() > 30 ? (h + 1) % 24 : h, day = new Date(Date.now() + 864e5).toDateString() === d.toDateString(), w = n === 0 ? "midnight" : n === 12 ? "midday" : ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"][n % 12]; return w + (n > 0 && n < 12 ? (day ? " tomorrow morning" : " in the morning") : n > 12 && n < 18 ? (day ? " tomorrow afternoon" : " this afternoon") : n > 17 ? (day ? " tomorrow night" : " tonight") : ""); };
  function been_(q, him) {
    const L = (q.finds || []).filter((f) => f.w !== 2), He = HE[him]; if (!L.length) return '<div class="fg-h"><h3>Souvenirs</h3><p>None yet. ' + He + " goes exploring while you\u2019re away, and brings you back a souvenir.</p></div>";
    return '<div class="fg-h fg-v"><h3>Souvenirs</h3><ul>' + L.map((f) => { const w = GuideOut.said(f.o); return "<li><b>" + esc(w[0].toUpperCase() + w.slice(1)) + '</b><a href="index.html#p-' + esc(f.i) + '">' + esc(f.n) + "</a><span>" + (f.p ? esc(f.p) + "<br>" : "") + new Date(f.t).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + "</span></li>"; }).join("") + "</ul></div>";
  }
  /* ---- the moving one ---- It's fetched once the top of the page is up, and kept through every redrawing of the page. Not for anybody who's asked for less movement, or whose phone is saving data: for them what it's brought is only said */
  let stage = null, stageOf = "", homeLib = null; const plain_ = () => still || !!(navigator.connection || {}).saveData || !window.GuideOut;
  const lib = (id) => new Promise((ok, no) => { const f = document.getElementById(id); if (!f) return no(Error(id)); const x = document.createElement("script"); x.src = f.getAttribute("href"); x.onload = ok; x.onerror = () => { x.remove(); no(Error(id)); }; document.head.append(x); });
  const home = () => homeLib || (homeLib = lib("homelib").then(() => { GuideHome.saved = () => { clearTimeout(home.t); home.t = setTimeout(freshen, 500); }; GuideHome.gone = () => done(false); return GuideHome; }).catch((e) => { homeLib = null; throw e; }));
  function keepStage() { const g = $("#guide .fg-a"); if (stage && g && swim() && stageOf === swim().pet.id) { const m = $("#guide .fg-m"); g.replaceWith(stage); if (stageM) m.replaceWith(stageM); } else stage = null; } let stageM = null;
  async function live() {
    const k = swim(), g = $("#guide .fg-a"), m = $("#guide .fg-m"); if (!k || !g) return; const q = k.pet, out = !!GuideOut.plan(q).out;
    if (plain_()) { if (out || !window.GuideOut) return; try { const G = await Guide(), gs = await Get("data/ghosts.json"), n = swim(); if (!n) return; const N = GuideOut.settle(n.pet, await GuideOut.world(G.places, (id) => !!(gs[id] && gs[id][3]))); n.pet.seen = Date.now(); n.pet.finds = (n.pet.finds || []).map((f) => Object.assign(f, { w: 0 })); localStorage.setItem("hi-swimmer", JSON.stringify(n)); if (N[0]) { m.textContent = (n.pet.name || "Your guide") + "\u2019s brought you a souvenir. " + GuideOut.tells(N[0]); m.classList.add("on"); } } catch (e) { /* next time */ } return; }
    try { if (Account.has()) await Promise.race([Account.sync().catch(() => {}), new Promise((ok) => setTimeout(ok, 5000))]); const h = await home(); if (!g.isConnected || h.off) return live.again ? null : ((live.again = 1), live()); live.again = 0; stage = g; stageM = m; stageOf = q.id; if (out) h.empty(g, m); else await h.mount(g, m); } catch (e) { /* the picture stays */ }
  }
  /* what's under it, after it's been fed or stroked. The one that's moving isn't touched */
  function freshen() { const g = $("#guide"); if (!g) return; const t = document.createElement("div"); t.innerHTML = guide(Account.has(), false); for (const c of [".fg-t", ".fg-b", ".fg-w", ".fg-o", ".fg-k"]) { const a = g.querySelector(c), b = t.querySelector(c); if (a && b && a.innerHTML !== b.innerHTML) { a.innerHTML = b.innerHTML; if (c === ".fg-o") outing(); } } const f = g.querySelector(".fg"), n = t.querySelector(".fg"); if (f && n) { f.className = n.className; f.style.cssText = n.style.cssText; } }
  function outing() {
    const on = (id, f) => { const b = $(id); if (b) b.addEventListener("click", f); };
    on("#fgfeed", () => { if (!window.GuideHome || !GuideHome.live()) { location.href = "veil.html#feed"; return; } GuideHome.serve(); $("#guide .fg-a").scrollIntoView({ block: "nearest", behavior: "smooth" }); });
    on("#fgsend", () => { if (window.GuideHome && GuideHome.live()) { if (GuideHome.send()) $("#guide .fg-o").inert = true; return; } const n = swim(); if (!n) return; GuideOut.send(n.pet); if (put(n, Date.now())) done(false).then(live); });
    on("#fgcall", async () => { const n = swim(); if (!n) return; GuideOut.call(n.pet); if (!put(n, Date.now())) return; if (window.GuideHome) GuideHome.reread(); if (Account.has()) Account.guide().catch(() => {}); await done(false); await live(); const w = n.pet.name || "Your guide", m = $("#guide .fg-m"); if (m) { if (window.GuideHome && GuideHome.live()) GuideHome.say(w + "\u2019s back. " + (n.pet.name && n.pet.she !== 2 ? (n.pet.she ? "She" : "He") : "It") + " hasn\u2019t found a souvenir yet."); else { m.textContent = w + "\u2019s back. " + (n.pet.name && n.pet.she !== 2 ? (n.pet.she ? "She" : "He") : "It") + " hasn\u2019t found a souvenir yet."; m.classList.add("on"); } } });
  }
  function guide(inn, fresh) {
    const k = swim(); if (!k) return ""; const q = k.pet, c = Object.assign({}, k.card), kind = HUE[c.kind] ? c.kind : "plain", own = q.own || {}, gone = Math.max(0, (Date.now() - (q.at || Date.now())) / 864e5), B = (c.bars || []).map((x) => x.slice()); if (B[0]) { B[0][1] = Math.max(0, (q.full == null ? B[0][1] : q.full) - gone / 7); B[0][2] = ["Starving", "Hungry", "Peckish", "Fed", "Full"][Math.min(4, Math.floor(B[0][1] * 5))]; } c.bars = B.length ? B : null;
    const fed = q.fedAt ? new Date(q.fedAt) : null, day = fed && (fed.toDateString() === new Date().toDateString() ? "today" : fed.toDateString() === new Date(Date.now() - 864e5).toDateString() ? "yesterday" : "on " + fed.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })), him = q.name && q.she !== 2 ? (q.she ? "her" : "him") : "it", HUES = ["255,183,101", "127,232,171", "201,167,255", "127,214,242"], has = (x) => (q.parts ? (q.parts[x] || []).length : own[x] ? 3 : 0), n = Object.keys(KIN).filter((x) => x !== "plain" && has(x) > 2).length, last = [].concat(...Object.values(q.parts || {})).filter((x) => x.n && x.t).sort((a, b) => b.t - a.t)[0];
    const He = HE[him], out = window.GuideOut && GuideOut.plan(q).out, fw = q.name || (He === "It" ? "Your guide" : He), room = more_();
    return '<section id="guide"><div class="fh-h"><h2>Your spirit guide</h2></div><div class="fg' + (c.bad ? " bad" : "") + '" style="--g:' + HUE[kind] + '">' + likeness(kind, c) + '<p class="fg-m" role="status"></p><div class="fg-t"><b>' + esc(q.name || "The Sunken Wight") + "</b><p>" + (q.anew ? "Newly arrived, and not fed yet" : esc([c.type || KIN.plain, c.grow].filter(Boolean).join(", "))) + (c.mood ? "<br><span>" + esc(c.mood) + "</span>" : "") + "</p></div>" +
      (c.bars ? '<ul class="fg-b">' + c.bars.map(([a, v, w], i) => '<li style="--c:' + HUES[i] + ";--v:" + v.toFixed(2) + '"><i></i><b>' + esc(a) + "</b><small>" + esc(w) + "</small></li>").join("") + "</ul>" : "") + (day ? '<p class="fg-w">Last fed ' + day + "</p>" : "") +
      '<div class="fg-o"' + (q.anew ? " hidden" : "") + ">" + (out ? "<p>" + esc(fw) + "\u2019s gone exploring. " + He + "\u2019ll be back at about " + back_(out.b) + " with a souvenir. Call " + him + " back before then and " + He.toLowerCase() + "\u2019ll come home without one.</p>" + '<button type="button" class="btn" id="fgcall">Call ' + him + " back now</button>" : ((q.jar || []).length ? '<button type="button" class="btn" id="fgfeed">Feed ' + him + "</button>" : '<a class="btn" href="veil.html#feed">Find ' + him + " some food</a>") + (fit_(q) ? '<button type="button" class="btn" id="fgsend">Send ' + him + " exploring</button>" : "")) + "</div>" +
      '<details class="fg-e fg-k"' + (room ? " open" : "") + "><summary>Food, souvenirs and collection</summary><div class=\"fg-in\">" + larder(q, him) + been_(q, him) +
      '<div class="fg-c"><h3>Collection <small>' + n + " of 8 types finished" + '</small></h3><ul>' + ["sea", "river", "wood", "hill", "stone", "road", "haunt", "sky"].map((x) => '<li' + (has(x) ? "" : ' class="no"') + ' style="--c:' + HUE[x] + '">' + SIGN(x) + KIN[x].replace(" wight", "") + '<span class="fg-p" aria-hidden="true">' + [0, 1, 2].map((z) => "<s" + (z < has(x) ? ' class="on"' : "") + "></s>").join("") + '</span><small class="sr">, ' + has(x) + " of 3 parts</small></li>").join("") + "</ul>" + (last ? '<p class="fg-l">The last new part came from ' + esc(last.n === "reading about it" ? "reading" : last.n) + ".</p>" : '<p class="fg-l">Each different place that ' + (him === "it" ? "it\u2019s" : him === "her" ? "she\u2019s" : "he\u2019s") + " fed in gives " + him + " something new.</p>") + "</div>" +
      store(k, q, him) + "</div></details>" +
      '<div class="fg-f"><a class="btn" href="veil.html">See ' + him + " in Second sight</a></div>" +
      (inn ? '<details class="fg-e"' + (fresh || !q.name ? " open" : "") + "><summary>" + (q.name && !fresh ? "Change the name" : "Give your spirit guide a name") + '</summary><form class="fg-n" id="fgn"><label class="sr" for="fgi">Name</label><div><input id="fgi" type="text" maxlength="18" autocomplete="off" placeholder="Name" value="' + esc(fresh && !q.named ? "" : q.name || "") + '"><button class="btn" type="submit">Save</button></div><div class="fg-s" role="radiogroup" aria-label="He, she or it">' + [["he", 0], ["she", 1], ["it", 2]].map(([w, v]) => '<label><input type="radio" name="fgs" value="' + v + '"' + ((q.name ? q.she || 0 : 2) === v ? " checked" : "") + "><span>" + w + "</span></label>").join("") + '</div><p class="fy-m" id="fgm" role="status"></p></form></details>' : "") +
      '<details class="fg-e fg-z" id="fgz"><summary>Start a new guide</summary><div class="fg-y"></div></details></div>' + saved(k) + "</section>";
  }
  function christen() {
    const f = $("#fgn"); if (!f) return; f.addEventListener("submit", (e) => { e.preventDefault(); const n = $("#fgi").value.replace(/[^\p{L}' -]/gu, "").replace(/\s+/g, " ").trim(), k = swim(), m = $("#fgm"); if (!k) return; if (!n) { m.textContent = "Type a name first."; return; }
      k.pet.name = n; k.pet.named = 1; k.pet.write = 1; k.pet.she = +(f.querySelector("[name=fgs]:checked") || { value: 2 }).value; put(k, Date.now()); $(".fg-t b").textContent = n; m.textContent = n + " is saved. Look for the name on the glass next time you're in Second sight."; Account.guide().catch(() => {}); dispatchEvent(new Event("hi-kept")); });
  }
  /* Starting again, asked twice (James, 31 December). The button that keeps the guide is first each time, and the other isn't in the same place twice, so two quick presses can't do it */
  function again() {
    const d = $("#fgz"); if (!d) return; const y = d.querySelector(".fg-y"), k = swim(); if (!k) return; const q = k.pet, it = !q.name || q.she === 2, [she, her, his] = it ? ["it", "it", "its"] : q.she ? ["she", "her", "her"] : ["he", "him", "his"], who = q.name || "your spirit guide";
    const ask = (words, L) => { y.innerHTML = "<p>" + words + "</p>"; for (const [t, f, c] of L) { const b = document.createElement("button"); b.type = "button"; b.className = c; b.textContent = t; b.addEventListener("click", f); y.append(b); } }, stay = ["Keep " + her, () => { d.open = false; }, "btn"];
    /* saving it comes first, because that's what most people want and it can be undone. Letting it go is asked twice */
    const full = (k.rest || []).length >= MOST, news = !!q.anew || !(q.meals || q.name);
    const one = () => (news ? ask("You\u2019ve only just got this one. Feed " + her + " in Second sight first.", [stay]) : ask((full ? "You\u2019ve already saved three guides, which is as many as you can have. Let one of them go first, or let " + esc(who) + " go." : "Save " + esc(who) + " here, and start with a new guide. " + (it ? "It" : she === "she" ? "She" : "He") + "\u2019ll stay just as " + she + " is, with " + his + " collection and jar, and you can bring " + her + " back whenever you like."), [...(full ? [] : [["Save " + her + " and start a new one", keep, "btn"]]), full ? stay : ["Cancel", () => { d.open = false; }, "btn"], ["Let " + her + " go instead", let_go, "fg-no"]]));
    const keep = () => { const t = Date.now(), n = swim() || k; shelve(n, t); egg(n, t); if (!put(n, t)) return ask("That didn\u2019t work. Try again in a minute.", [stay]); after((q.name || "Your old guide") + " is saved below. Your new spirit guide is waiting for you in Second sight."); };
    const let_go = () => ask("This lets " + esc(who) + " go for good. Everything " + (it ? "it\u2019s" : she + "\u2019s") + " grown into goes too, with " + his + " collection" + (q.name ? ", " + his + " name" : "") + " and what\u2019s in the jar. Any coin you have, and the ghosts you\u2019ve helped across, stay with you.", [stay, ["Let " + her + " go", two, "fg-no"]]);
    const two = () => { ask("Are you sure? You can\u2019t get " + esc(q.name || her) + " back.", [["Yes, let " + her + " go", gone, "fg-no"], stay]); y.querySelector(".btn").focus({ preventScroll: true }); };
    const gone = () => { const t = Date.now(), n = swim() || k; if (q.stolen && q.stolen.k === "coin") n.coin = 1; n.let = [...(n.let || []), n.pet.id].slice(-40); egg(n, t); if (!put(n, t)) return ask("That didn\u2019t work. Try again in a minute.", [stay]); after((q.name || "Your old guide") + " has gone. Your new spirit guide is waiting for you in Second sight."); };
    d.addEventListener("toggle", () => { if (d.open) one(); }); if (location.hash === "#again") { d.open = true; d.scrollIntoView({ block: "center" }); }
  }
  const say = (m) => { const p = $("#fym"); if (p) p.textContent = m; };

  if (!box) return;   /* the ferryman's own page has his lantern and nothing to sign in to */

  /* ---- no more invitations ---- */
  if (box.dataset.stop) {
    box.innerHTML = '<h1>No more invitations?</h1><p>The ferryman won\'t bring you another one from anybody.</p><form><button class="btn" type="submit">No more, thank you</button></form><p class="fy-m" id="fym" role="status"></p>';
    box.querySelector("form").addEventListener("submit", async (e) => { e.preventDefault(); const b = box.querySelector(".btn"); b.disabled = true; const r = await Account.noMore(location.hash.slice(1)); if (r.ok) box.innerHTML = '<h1>He won\'t be back</h1><p>You won\'t get any more invitations.</p><div class="fy-q"><a href="index.html">The Haunted Isles</a></div>'; else { b.disabled = false; say(r.error === "id" ? "That link is too old to use. The one in the latest email will work." : why(r.error)); } });
    return;
  }

  /* ---- joining and signing in ---- */
  let email = "";
  /* people leave for their email to fetch the code, and a phone may load this page afresh when they come back */
  const sent = (v) => { try { if (v === undefined) { const c = JSON.parse(localStorage.getItem("hi-code")); return c && Date.now() - c.at < 36e5 ? c.email : ""; } if (v) localStorage.setItem("hi-code", JSON.stringify({ email: v, at: Date.now() })); else localStorage.removeItem("hi-code"); } catch (e) {} return ""; };
  const mem = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ""; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return ""; };
  const COIN = '<img class="coin" src="img/coin.svg" width="120" height="120" alt="">', DEV = matchMedia("(min-width:760px)").matches ? "computer" : "phone";
  const NEWS = "Email me every month or so with new ghost stories, events and the odd offer", NEAR = "Your county, if you'd like to hear what's near you";
  /* something to choose a county from: the last part of "near Ashford, Kent" on every place */
  let shires = null; const counties = async () => { if (shires) return shires; try { const G = await Guide(); shires = [...new Set(G.places.map((p) => (p.pl || "").split(", ").pop().trim()).filter((x) => x.length > 2 && x.length < 40 && /^[A-Z]/.test(x) && !/\d/.test(x)))].sort(); } catch (e) { shires = []; } return shires; };
  const fill = (id) => counties().then((c) => { const d = $(id); if (d && !d.firstChild) d.innerHTML = c.map((x) => '<option value="' + esc(x) + '">').join(""); });
  /* The one place where the site asks for an email address (James, 27 December 2026). It leads with what an account gives, and the fare comes last. Somebody who has signed in on this device before is only asked to sign in.
     Anybody else can get to that short form from the line under the heading, or from Sign in in the menu, which comes here with #signin (James, 29 December 2026: "what happens if someone just wants to login?"). Either form works for anybody, because the same email signs them in or starts an account. */
  let short = location.hash === "#signin" ? true : null, told_ = "";   /* null: nobody has chosen, so it goes by whether they've signed in here before */
  const swap = (to) => { short = to; const e = $("#fe"), f = $(".fj"); if (e) email = e.value.trim(); if (!f) return; f.outerHTML = panel(told_); wire(); history.replaceState(null, "", location.pathname + location.search + (to ? "#signin" : "")); $("#fe").focus({ preventScroll: true }); };
  function panel(said) {
    const back = short === null ? !!mem("hi-owner") : short; told_ = said || "";
    return '<div class="fj">' + (said ? '<p class="fj-why" role="status">' + said + "</p>" : "") +
      (back ? "<h2>Sign in</h2>" : '<h2>Save your ghosts, your trips and your diary</h2><p class="fj-in">Already have an account? <button type="button" id="fjx">Sign in</button></p><p class="fj-l">With a free account you can:</p><ul><li>Keep your favourites, road trips and ghost diary safe</li><li>Open them on any phone or computer</li><li>Send a road trip to a friend</li><li>Tell the ferryman what you\'ve seen</li><li>Keep the ghosts you\'ve scanned</li><li>Keep your spirit guides safe, with everything they\'ve collected, and name them yourself</li></ul><div class="fj-fare">' + COIN + "<p>The fare is your email address and a sliver of your soul.</p></div>") +
      '<form id="fjf"><label for="fe">Your email</label><input id="fe" type="email" autocomplete="email" inputmode="email" required value="' + esc(email) + '">' +
      (back ? "" : '<label class="fj-t"><input type="checkbox" id="fjn"><span>' + NEWS + '</span></label><div class="fj-c" id="fjc" hidden><label for="fjs">' + NEAR + '</label><input id="fjs" type="text" list="fjl" maxlength="60" autocomplete="off"><datalist id="fjl"></datalist></div>') +
      '<button class="btn" type="submit">' + (back ? "Send me a code" : "Get a free account") + '</button></form><p class="fy-m" id="fym" role="status"></p><p class="fj-s">The ferryman will email you a code to sign in with. There\'s no password.</p>' +
      (back ? '<p class="fj-in">New here? <button type="button" id="fjx">Get a free account</button></p>' : "") + "</div>";
  }
  function wire() {
    const f = $("#fjf"), n = $("#fjn"); if (!f) return; $("#fjx").addEventListener("click", () => swap(!!n));   /* the news box is only on the long form */
    if (n) n.addEventListener("change", () => { $("#fjc").hidden = !n.checked; if (n.checked) fill("#fjl"); });
    let sure = "";   /* an address that they've said is right */
    const ask = (m) => { const p = $("#fym"), v = email; p.innerHTML = "Did you mean " + esc(m) + '?<span class="fj-did"><button type="button">Yes, use that</button><button type="button">No, mine\'s right</button></span>'; const [y, n] = p.querySelectorAll("button"); y.onclick = () => { $("#fe").value = m; f.requestSubmit(); }; n.onclick = () => { sure = v; f.requestSubmit(); }; };
    $("#fe").addEventListener("input", () => { if ($("#fym .fj-did")) say(""); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); email = $("#fe").value.trim(); const b = f.querySelector(".btn"), m = meant(email);
      if (m && sure !== email) { ask(m); return; }
      b.disabled = true; say("Sending");
      /* only a tick is remembered: an empty box must never turn off the news of somebody who already gets it */
      mem("hi-news", n && n.checked ? JSON.stringify({ county: $("#fjs").value.trim().slice(0, 60), wording: NEWS, at: Date.now() }) : null);
      const r = await Account.ask(email); if (r.ok) return code(); b.disabled = false; say(why(r.error)); if (/^(wait|hour|day)$/.test(r.error)) later();
    });
  }
  function start() {
    $("#ferry").classList.remove("home"); let w = ""; try { w = sessionStorage.getItem("hi-why") || ""; } catch (e) {}
    box.innerHTML = "<h1>Your Haunted Isles</h1>" + panel(esc(w)) + '<div class="fy-q"><button type="button" id="notnow">Not now</button></div>';
    $("#notnow").addEventListener("click", () => { try { sessionStorage.removeItem("hi-back"); sessionStorage.removeItem("hi-why"); } catch (e) {} history.replaceState(null, "", location.pathname); done(false); });
    wire();
  }
  const say2 = (n) => ["", "", "", "", "", "", "", "seven", "eight", "nine", "ten"][n] || n; /* "All seven trips": the link only shows above six */
  const later = () => { if ($("#fhave")) return; const p = document.createElement("div"); p.className = "fy-q"; p.innerHTML = '<button type="button" id="fhave">I have a code</button>'; p.firstChild.addEventListener("click", code); box.appendChild(p); };
  function code() {
    sent(email); $("#ferry").classList.remove("home");
    box.innerHTML = '<h1>Check your email</h1><p>The ferryman has sent you a code. Look in your junk folder if it hasn\'t come.</p><form><label for="fc">Your code</label><input id="fc" class="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required><button class="btn" type="submit">Sign in</button></form><p class="fy-m" id="fym" role="status"></p><div class="fy-q"><button type="button" id="again">Send it again</button><button type="button" id="other">Use another address</button></div>';
    const f = box.querySelector("form"); let going = false; $("#fc").focus();
    const go = async () => { const c = $("#fc").value.replace(/\D/g, ""); if (going || c.length < 6) return; going = true; box.querySelector(".btn").disabled = true; say("One moment"); let ok = false; try { ok = await Account.enter(email, c); } catch (e) { say(WHY.offline); } if (ok) return done(true); going = false; box.querySelector(".btn").disabled = false; if (!/signal/.test($("#fym").textContent)) say("That isn't the code. Check the latest email."); };
    f.addEventListener("submit", (e) => { e.preventDefault(); go(); });
    $("#again").addEventListener("click", async () => { say("Sending"); const r = await Account.ask(email); say(r.ok ? "Sent again." : why(r.error)); }); $("#other").addEventListener("click", () => { sent(""); start(); });
  }
  /* news by email, for somebody who is signed in: one box, which saves as soon as it changes */
  async function news() {
    const s = $("#fhn"); if (!s) return; let v = null; try { v = await Account.news(); } catch (e) { /* no signal: leave it out, not wrong */ } if (!v || !$("#fhn")) return;
    s.innerHTML = '<div class="fh-h"><h2>News by email</h2></div><label class="fj-t"><input type="checkbox" id="fnn"' + (v.wants ? " checked" : "") + "><span>" + NEWS + '</span></label><div class="fj-c" id="fnc"' + (v.wants ? "" : " hidden") + '><label for="fns">' + NEAR + '</label><input id="fns" type="text" list="fnl" maxlength="60" autocomplete="off" value="' + esc(v.county || "") + '"><datalist id="fnl"></datalist></div><p class="fy-m" id="fnm" role="status"></p>';
    const put = async () => { const on = $("#fnn").checked, m = $("#fnm"); $("#fnc").hidden = !on; if (on) fill("#fnl"); m.textContent = "One moment"; let ok = false; try { ok = await Account.setNews(on, $("#fns").value.trim().slice(0, 60), NEWS); } catch (e) {} if (!ok) $("#fnn").checked = !on, $("#fnc").hidden = on; m.textContent = ok ? (on ? "You're on the list." : "The emails are off.") : WHY.offline; };
    $("#fnn").addEventListener("change", put); $("#fns").addEventListener("change", put); if (v.wants) fill("#fnl");
  }
  /* what each part of the page looked like last time, and the pieces that are only wanted further down it */
  const HAD = {}, brought = {}; let turns = 0; const bring = (id, name) => (window[name] ? Promise.resolve() : brought[id] || (brought[id] = lib(id).catch((e) => { delete brought[id]; throw e; })));
  async function done(fresh, said) {
    sent(""); if (fresh || said) { short = null; if (location.hash === "#signin") history.replaceState(null, "", location.pathname + location.search); }
    let back = ""; try { back = sessionStorage.getItem("hi-back") || ""; sessionStorage.removeItem("hi-back"); sessionStorage.removeItem("hi-why"); } catch (e) {}
    if (fresh && back.startsWith(location.origin + "/")) { location.href = back; return; }
    /* James, 31 December, 21:32: "We could always lazy load the page... as it was loading the top ones it would also be loading the next and so on". So the page is laid out at once, in order, with room kept for each part. Then each is filled from the top down, and any that's been scrolled to goes in front (fill_). What the page had last time is shown until there's something newer, so nothing flashes when it's drawn again */
    const inn = Account.has(), turn = ++turns; /* the page is everybody's: what is kept on this phone shows without signing in (James, 25 December) */
    const place = $("#ferry"); place.classList.add("home"); document.title = "Your Haunted Isles | The Haunted Isles";
    const L = Trips.list(), nF = Trips.favIds().length, D_ = Trips.door() && (window.HI_OPEN || !/(^|\.)thehauntedisles\.co\.uk$/.test(location.hostname)) ? Trips.door() : "", HERE_ = window.Island || { at: "isles", own: "isles", map: "index.html" }; /* the portal isn't on the live site until James says so */
    const far = {}; let by = {}; const world = async () => { const G = await Guide(); if (!Object.keys(by).length) (await Trips.world(G)).concat(Trips.extras(G)).forEach((p) => { by[p.id] = p; }); return G; };
    const pic = (p, big) => (p && (p.im || p.et || p.pic) ? "img/" + (p.im ? p.im.f + (big ? ".webp" : "_t.jpg") : (p.et ? p.et.f : p.pic) + ".jpg") : "");
    const secP = guide(inn, fresh), room = (id, h, tall) => HAD[id] || '<section id="' + id + '" class="fh-w"' + (tall ? ' style="min-height:' + tall + 'px"' : "") + ">" + (h ? '<div class="fh-h"><h2>' + h + "</h2></div>" : "") + "</section>";
    const PARTS = [
      /* the portal on their own side, named for where it goes. Nothing hints at it until they've crossed once (James, 1 January 2027, 14:59 and 15:12) */
      ["fhp", async () => { if (!D_) return ""; const own = HERE_.at === HERE_.own, here_ = await Get("data/doors/" + (HERE_.at === "japan" ? "chigasaki" : "dover") + ".json"), to = await Get("data/doors/" + here_.to + ".json");
        return '<section><div class="fh-h"><h2>Your portal</h2></div><p class="portal"><a href="crossing.html?from=' + esc(here_.id) + '"><i aria-hidden="true"></i><span>Portal to ' + esc(to.name.split(",")[0]) + "</span></a></p>" + (own && !HERE_.sure ? '<div class="fy-q"><button type="button" data-door="' + esc(here_.id) + '">Start from ' + esc(to.name.split(",")[0]) + " instead</button></div>" : "") + "</section>"; },
        (x) => { const b = x.querySelector("[data-door]"); if (b) b.addEventListener("click", () => { Trips.setDoor(b.dataset.door); try { localStorage.setItem("hi-at", HERE_.at === "japan" ? "isles" : "japan"); } catch (e) {} location.reload(); }); }],
      ["fht", async () => { const G_ = await world().catch(() => null), T_ = G_ ? Object.fromEntries((await Trips.everywhere(G_, L.flatMap((t) => t.s)).catch(() => [])).map((p) => [p.id, p])) : by;
        const secT = '<section><div class="fh-h"><h2>Road trips</h2>' + (L.length ? '<a href="plan.html#new">Plan another</a>' : "") + "</div>" + (L.length ? '<ul class="fh-trips">' + L.slice(0, 6).map((t) => "<li>" + Trips.card(t, (x) => T_[x]) + "</li>").join("") + "</ul>" + (L.length > 6 ? '<p class="fy-q"><a href="plan.html">All ' + say2(L.length) + " trips</a></p>" : "") : '<p>You haven\'t planned one yet.</p><p><a class="btn" href="plan.html">Plan a road trip</a></p>') + "</section>";
        return inn || L.length ? secT : ""; }],
      ["fhf", async () => { await world().catch(() => {}); const I_ = Trips.favIds(); let O = []; if (I_.some((x) => !by[x])) { const A_ = Object.fromEntries((await Trips.away().catch(() => [])).map((p) => [p.id, p])); O = I_.filter((x) => !by[x] && A_[x]).map((x) => A_[x]); O.forEach((p) => { far[p.id] = p; }); } const F = I_.map((x) => by[x]).filter(Boolean);   /* what they kept at the other end is under its town's name, and the rest of it is in a fold, because Places is only about these islands */
        const one = (p) => '<li><button type="button" class="fh-x" data-off="' + esc(p.id) + '" aria-label="Take ' + esc(p.n) + ' out of your favourites">&times;</button><a href="' + (p.href || Trips.onMap(p)) + '">' + (pic(p) ? '<img loading="lazy" src="' + pic(p, true) + '"' + Trips.at(p.im) + ' alt="">' : '<i class="glyph ' + p.k + '"></i>') + "<span><b>" + esc(p.n) + "</b><small>" + esc(p.pl) + "</small></span></a></li>";
        const secF = '<section id="fhf"><div class="fh-h"><h2>Favourites</h2>' + (F.length > 8 ? '<a href="places.html#fav">All ' + F.length + "</a>" : "") + "</div>" + (F.length || !O.length ? (F.length ? '<ul class="fh-favs">' + F.slice(0, 8).map(one).join("") + "</ul>" : '<p>None yet. Open anything on the map and tap the star at the top to keep it.</p><p><a class="btn" href="' + HERE_.map + '">Open the map</a></p>') : "") + (O.length ? '<h3 class="fh-town">Chigasaki</h3><ul class="fh-favs">' + some_(O.map(one), 8, "</ul>", '<ul class="fh-favs">', "favs") : "") + "</section>";
        return inn || F.length || O.length ? secF : ""; }],
      ["fhg", async () => { await bring("readlib", "Reading"); if (!Reading.all().length && !Reading.glimpsed().length) return Reading.waiting() ? '<section><div class="fh-h"><h2>Ghosts you\u2019ve scanned</h2></div></section>' : ""; const G = await Guide(), W = await Get("data/ghosts.json"), h = Reading.mine(G, W, (swim() || {}).over), B = Reading.book(G, W); if (!Reading.all().some((x) => !B[x.id])) return h; const o = Reading.away(await Get("data/visit/japan-list.json"), (await Get("data/visit/chigasaki.json")).w); return !o ? h : h ? h.replace(/<\/section>$/, o + "</section>") : '<section id="fhg"><div class="fh-h"><h2>Ghosts you\u2019ve scanned</h2></div>' + o + "</section>"; }, (x) => Reading.show(x, box, () => done(false))],
      ["fhb", async () => scores_(swim())],
      ["fhd", async () => { await world().catch(() => {}); const W = (await Diary.every().catch(() => [])).filter((e) => (e.t || "").trim() || (e.p || []).length).sort((a, b) => b.at - a.at);
    const last = W[0], lt = last && L.find((t) => t.k === last.k), where = last && (last.k === "sighting" ? (last.t.match(/^Where:\n([^\n]+)/) || [])[1] || "Something you saw" : by[last.id] ? by[last.id].n : "Your road trip"), said2 = last ? (last.k === "sighting" ? (last.t.match(/What happened:\n([\s\S]*?)(?:\n\n|$)/) || [])[1] || ((last.t.split("The ghost I scanned:\n")[1] || "").split("\n").slice(1, -1).join(". ").replace(/\.$/, "") || last.t) : last.t).trim() : "";
    const secD = '<section><div class="fh-h"><h2>Ghost diary</h2>' + (last ? '<a href="diary.html">Open the diary</a>' : "") + "</div>" + (last ? '<a class="fh-last" href="' + (lt ? esc(Trips.link(lt)) + "&amp;at=diary" : "diary.html") + '">' + ((last.p || [])[0] ? '<img src="' + last.p[0] + '" alt="">' : "") + "<span><small>" + new Date(last.at).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + "</small><b>" + esc(where) + "</b>" + (said2 ? "<q>" + esc(said2.replace(/\s+/g, " ").slice(0, 220)) + (said2.length > 220 ? "..." : "") + "</q>" : "") + "</span></a>" : '<p>You haven\'t written anything yet.</p><p><a class="btn" href="diary.html">Open the diary</a></p>') + "</section>";
        return inn || last ? secD : ""; }],
      ["fhm", async () => { let has = false; try { has = !!localStorage.getItem("hi-born"); } catch (e) {} if (!has) return ""; await bring("skylib", "Heavens"); await bring("marklib", "Mark"); const mk = Mark.kept(); return mk ? '<section><div class="fh-h"><h2>Your mark</h2>' + (HERE_.at === "isles" ? '<a href="almanac.html#born">See it in the almanac</a>' : "") + '</div><div class="fh-mark">' + Mark.draw(mk) + "<p>" + esc(Mark.line(mk)) + "</p></div></section>" : ""; }],
      ["fhc", async () => { if (!/"coin/.test(localStorage.getItem("hi-favs") || "")) return ""; await bring("coinlib", "Coins"); const c = Coins.mine(); return c ? '<section class="fh-coins">' + (inn ? "" : '<div class="fh-h"><h2>The ferryman</h2></div>') + c + "</section>" : ""; }]
    ], some = secP || D_ || L.length || nF || HAD.fhg || HAD.fhd || HAD.fhm || HAD.fhc;
    const parts = secP + room("fhp", D_ ? "Your portal" : "", D_ ? 170 : 0) + room("fht", inn || L.length ? "Road trips" : "", L.length ? 250 : inn ? 130 : 0) + room("fhf", inn || nF ? "Favourites" : "", nF ? 230 : inn ? 150 : 0) + room("fhg", "") + room("fhb", "") + room("fhd", inn ? "Ghost diary" : "", inn ? 120 : 0) + room("fhm", "");
    /* Signed in: their own things, the guide first (James, 31 December, 21:41). Not signed in: what an account gives and the fare, then whatever is on this device already. Somebody with nothing kept sees no empty sections */
    box.innerHTML = "<h1>Your Haunted Isles</h1>" + (inn
      ? parts + '<section><div class="fh-h"><h2>The ferryman</h2></div><p>If you\'ve seen a ghost, he wants to hear where.</p><p><a class="btn" href="sightings.html">Tell the ferryman what you saw</a></p><p class="fj-s" id="fhs"></p></section>' + room("fhc", "") + '<section id="fhn"></section>' +
        '<footer class="fh-end"><p class="fj-paid">' + COIN + 'Your fare is paid.</p><p id="fhu">You\'re signed in.</p><button type="button" id="fo">Sign out</button><button type="button" id="fd">Delete my account</button><p class="fy-m" id="fym" role="status"></p></footer>'
      : panel(said ? esc(said) : "") + '<div class="fj-here" id="fhere"' + (some ? "" : " hidden") + '><h2>What you\'ve saved so far</h2><p>You haven\'t got an account yet, so this could disappear if you don\'t come back for a week or so. A free one keeps it for you.</p></div>' + parts + room("fhc", "") + '<div class="fy-q fj-on" id="fhop"' + (some ? " hidden" : "") + '><a href="' + HERE_.map + '">Open the map</a><a href="plan.html">Plan a road trip</a><a href="sightings.html">Seen a ghost?</a></div>');
    keepStage(); if (inn) Account.who().then((u) => { const p = $("#fhu"); if (p && u) p.textContent = "Signed in as " + u.email + "."; }).catch(() => {});
    christen(); again(); shelf(); outing(); const goto_ = () => { const x = /^#(guide|coins)$/.test(location.hash) && $(location.hash === "#coins" ? "#coins, #fhc" : "#guide"); if (x) x.scrollIntoView(); }; goto_();
    dispatchEvent(new Event("hi-kept"));   /* the menu takes Sign in away, or puts it back */
    if (!inn) wire();
    const drop = () => box.querySelectorAll("[data-off]").forEach((x) => { if (x.dataset.on) return; x.dataset.on = 1; x.addEventListener("click", async () => { const id = x.dataset.off, n = (by[id] || far[id] || { n: "It" }).n; Trips.setFav(id, false); await done(false); const h = $("#fhf .fh-h"); if (!h) return; const p = document.createElement("p"); p.className = "fh-undo"; p.setAttribute("role", "status"); p.innerHTML = esc(n) + ' has been taken out. <button type="button">Put it back</button>'; h.after(p); p.querySelector("button").addEventListener("click", () => { Trips.setFav(id, true); done(false); }); }); });
    const fill_ = async ([id, make, then]) => {
      let h = ""; try { h = await make(); } catch (e) { if (turn === turns) { const x = document.getElementById(id); if (x && !HAD[id]) x.style.minHeight = ""; } return; } if (turn !== turns) return; const x = document.getElementById(id); if (!x) return;
      const t = document.createElement("div"); t.innerHTML = h; const n = t.firstElementChild || Object.assign(document.createElement("section"), { className: "fh-w" }); n.id = id; if (HAD[id] !== n.outerHTML || !h) x.replaceWith(n); if (h) HAD[id] = n.outerHTML; else delete HAD[id]; const y = document.getElementById(id); if (h && then) then(y); if (h) keepOpen(y); drop();
      if (h && $("#fhere")) { $("#fhere").hidden = false; $("#fhop").hidden = true; }
    };
    /* the first two at once, because they're what's on the screen. The moving guide comes straight after, and never holds up what's under it */
    await Promise.all(PARTS.slice(0, 3).map(fill_)); if (turn !== turns) return; if (!live.on) { live.on = 1; live(); }
    const rest = PARTS.slice(3), near = (id) => { const x = document.getElementById(id), r = x && x.getBoundingClientRect(); return r && r.top < innerHeight && r.bottom > 0; }; const all_ = (async () => { while (rest.length && turn === turns) { const i = Math.max(0, rest.findIndex((x) => near(x[0]))); await fill_(rest.splice(i, 1)[0]); await new Promise((ok) => setTimeout(ok, 30)); } if (turn === turns && location.hash === "#coins") goto_(); })();
    if (!inn) return;
    news(); Account.told().then((r) => { const p = $("#fhs"); if (p && r.length) p.textContent = r.length === 1 ? "You've sent him one account." : "You've sent him " + r.length + " accounts."; }).catch(() => {});
    const told = async (m) => { await done(false, m); scrollTo(0, 0); }; /* signing out comes back to the page, and says so */
    $("#fo").addEventListener("click", async () => { say("One moment"); try { await Account.out(); await told("You're signed out. Everything that you've saved is still here."); } catch (e) { say(WHY.offline); } });
    $("#fd").addEventListener("click", async () => { if (!confirm("Delete your account, your favourites, your trips, your ghost diary, the ghosts you've scanned, your spirit guides, your coins, your mark and anything you've sent the ferryman? They can't be brought back.")) return; say("One moment"); let ok = false; if (window.GuideHome) GuideHome.stop(); try { ok = await Account.gone(); } catch (e) {} if (ok) { email = ""; await told("It's all gone."); } else say(why()); });
  }
  let asked = location.hash === "#in"; try { asked = asked || !!sessionStorage.getItem("hi-back"); } catch (e) {}
  if (Account.has()) done(false); else if ((email = sent())) code(); else if (asked) start(); else done(false);
  addEventListener("hashchange", () => { if (location.hash === "#signin" && !Account.has()) { short = true; done(false).then(() => { scrollTo(0, 0); const e = $("#fe"); if (e) e.focus({ preventScroll: true }); }); return; } if (location.hash === "#in" && !Account.has()) { start(); scrollTo(0, 0); } });
  for (const n of ["hi-synced", "hi-mark", "hi-guide"]) addEventListener(n, () => { if ($("#fo")) done(false); });
})();
