/* The Haunted Isles: the ferryman's five fares. A coin lies on the page of each of five places. Each one gives away the next, and when all five are found the coin turns over and its star comes up on the map (js/shapes.js).
   Nothing on the site says that they're there: keep them out of the lists, the counts, the search and the sitemap. ADDING.md, "The ferryman's star".
   They're kept beside the favourites, as "coinknucker" and so on, so that they follow a person's account without the database knowing about them. */
window.Coins = (function () {
  "use strict";
  /* in the order that one unbroken line draws the star. The clues go round the same way, so any of the five can be the first */
  const RING = ["knucker", "brigidwell", "scarborough", "shovell", "carabrownie"];
  const AT = { knucker: [-0.5478, 50.834], brigidwell: [-9.4224, 52.9521], scarborough: [-0.388, 54.2869], shovell: [-6.28425, 49.91756], carabrownie: [-5.75, 55.633] }, MID = [-4.48, 52.78];
  const CLUE = {
    knucker: "There's one beside a pool in Sussex. They tied six bell ropes end to end and let them down into it, and never found the bottom.",
    brigidwell: "There's one in the west of Ireland, at the end of a passage hung with rosaries and wedding photographs, where the water comes out of the rock.",
    scarborough: "There's one on a headland in the north-east, where a pair of legs goes by in the fog with nobody above them.",
    shovell: "There's one far out in the south-west, on the beach where an admiral was washed up. He'd hanged a sailor for telling him that they were lost.",
    carabrownie: "There's one on a Scottish island with a single house on it. Take off your hat when you land, and don't say that you're a Campbell."
  };
  const NO = ["no", "one", "two", "three", "four", "five"], calm = matchMedia("(prefers-reduced-motion: reduce)").matches, body = document.body, onMap = body.dataset.page === "map";
  const el = (c, h) => { const e = document.createElement("div"); e.className = c; e.innerHTML = h || ""; return e; }, wait = (ms) => new Promise((ok) => setTimeout(ok, calm ? Math.min(ms, 60) : ms));

  /* ---------- what's been found ---------- */
  const all = () => { try { return JSON.parse(localStorage.getItem("hi-favs")) || {}; } catch (e) { return {}; } };
  const has = (id) => { const f = all()["coin" + id]; return !!(f && f[1]); };
  const put = (id) => { const f = all(); f["coin" + id] = [Date.now(), 1]; try { localStorage.setItem("hi-favs", JSON.stringify(f)); } catch (e) {} if (window.Account && Account.nudge) Account.nudge(); else carry(); };
  /* A place's own page doesn't have js/account.js. For somebody who is signed in it is fetched where a coin lies, so that the coin goes to their account at once, and one that they found on another device isn't still lying there. It sends and fetches as soon as it loads */
  let going = false; const carry = () => { try { if (going || window.Account || !localStorage.getItem("hi-auth")) return; } catch (e) { return; } going = true; const s = document.createElement("script"); s.src = "js/account.js"; s.onerror = () => { going = false; s.remove(); }; document.head.appendChild(s); };
  const found = () => { const f = all(); return RING.filter(has).sort((a, b) => f["coin" + a][0] - f["coin" + b][0]); };
  const clue = () => { const F = found(); if (!F.length || F.length > 4) return ""; const i = RING.indexOf(F[F.length - 1]); for (let k = 1; k < 5; k++) { const n = RING[(i + k) % 5]; if (!F.includes(n)) return CLUE[n]; } return ""; };

  /* ---------- lying on a page ---------- in the empty space after the last word of a paragraph, whichever has the most room, so that it covers nothing and is never in the same spot twice */
  function lay(box, id) {
    if (!box || !AT[id] || has(id)) return; let w = 0; carry();
    const set = () => {
      if (!box.isConnected || has(id)) return; const old = box.querySelector(".coin-lie"); if (old) old.remove(); let best = null;
      const P = [...box.querySelectorAll("p")].filter((p) => !p.className && !p.closest("figure,aside,.ask") && p.textContent.length > 90 && !/^Visiting$/.test((p.previousElementSibling || {}).textContent || ""));
      P.forEach((p, i) => { if (!i || (i === P.length - 1 && P.length > 3)) return; const r = document.createRange(); r.selectNodeContents(p); const q = [...r.getClientRects()].pop(), b = p.getBoundingClientRect(); if (!q || !b.width) return; const room = Math.min(b.width, 560) - (q.right - b.left); if (!best || room > best.room) best = { p, room, x: q.right - b.left, y: q.top - b.top + q.height / 2, w: b.width }; });
      if (!best) return; const s = 29, tight = best.room < 44, c = document.createElement("button"); c.type = "button"; c.className = "coin-lie"; c.dataset.coin = id; c.setAttribute("aria-label", "A coin");
      c.style.cssText = "left:" + (tight ? best.w - s / 2 : best.x + best.room * 0.6) + "px;top:" + (best.y + (tight ? 24 : 5)) + "px;--r:" + [-24, 31, -61, 14, 72][RING.indexOf(id)] + "deg"; c.innerHTML = '<span><img src="img/coin-front.webp" alt=""><i></i></span>';
      c.addEventListener("click", () => take(id, c)); best.p.style.position = "relative"; best.p.appendChild(c);
    };
    const again = () => { const n = Math.round(box.getBoundingClientRect().width); if (n && n !== w) { w = n; set(); } }; again();
    if (document.fonts) document.fonts.ready.then(() => { w = 0; again(); }); if (window.ResizeObserver) new ResizeObserver(again).observe(box);
  }

  /* ---------- picking it up ---------- */
  let D = null;
  const FRONT = '<img src="img/coin-front.webp" alt="A brass coin with a five-pointed star on it">', BACK = '<img class="bk" src="img/coin-back.webp" alt="The back of the coin, with the star drawn across Britain and Ireland">';
  function lift(from, words, go) {
    D = el("coin-up", '<div class="cu-night"></div><div class="cu-warm"></div><div class="cu-c"><div class="cu-t">' + FRONT + BACK + "</div></div>" + '<div class="cu-w">' + words + "</div>"); D.setAttribute("role", "dialog"); D.setAttribute("aria-modal", "true"); D.setAttribute("aria-label", "The coin"); body.appendChild(D);
    const c = D.querySelector(".cu-c"), t = c.getBoundingClientRect(), was = document.activeElement; body.classList.add("coin-open");
    if (from && !calm) { const x = from.left + from.width / 2 - t.left - t.width / 2, y = from.top + from.height / 2 - t.top - t.height / 2; c.animate([{ transform: "translate(-50%,-50%) translate(" + x + "px," + y + "px) scale(.17) rotate(28deg)", filter: "brightness(.62) saturate(.8)" }, { transform: "translate(-50%,-50%) translate(" + x * 0.82 + "px," + (y * 0.8 - 14) + "px) scale(.26) rotate(22deg)", filter: "brightness(.66) saturate(.85)", offset: 0.24 }, { transform: "translate(-50%,-50%)", filter: "none" }], { duration: 2100, easing: "cubic-bezier(.45,.05,.25,1)" }); }
    requestAnimationFrame(() => requestAnimationFrame(() => D && D.classList.add("on"))); const b = D.querySelector("button"); if (b) { b.focus({ preventScroll: true }); b.addEventListener("click", go, { once: true }); }
    const key = (e) => { if (!D) return removeEventListener("keydown", key, true); if (e.key === "Tab") { e.preventDefault(); if (b) b.focus(); } else if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); if (b && !D.classList.contains("turning")) b.click(); } }; addEventListener("keydown", key, true); lift.was = was;
  }
  async function put_down() { const d = D; if (!d) return; D = null; d.classList.add("off"); body.classList.remove("coin-open"); if (lift.was && lift.was.isConnected) lift.was.focus({ preventScroll: true }); await wait(1000); d.remove(); }
  const say = (m) => { const t = el("coin-say", m); t.setAttribute("role", "status"); body.appendChild(t); setTimeout(() => t.remove(), 4500); };
  function take(id, c) {
    if (D || has(id)) return; const from = c.getBoundingClientRect(); put(id); c.remove(); const n = found().length, left = 5 - n; new Image().src = "img/coin-back.webp";
    if (n < 5) lift(from, "<h2>" + (n === 1 ? "Somebody's fare" : "Another fare") + "</h2><p>" + (n === 1 ? "It was meant for the ferryman, and it was never handed over. There are four more." : left === 1 ? "There's only one more." : "There are " + NO[left] + " more.") + '</p><p class="cu-l">' + clue() + '</p><button type="button" class="btn">Keep the coin</button>', () => { put_down(); say('Kept in <a href="account.html#coins">Your Haunted Isles</a>'); });
    else lift(from, "<h2>The last of them</h2><p>That's all five.</p><button type=\"button\" class=\"btn\">Turn it over</button>", over);
  }

  /* ---------- turning it over ---------- The night comes down slowly round the coin, and it turns while the map is getting ready behind it. From a place's own page it carries on over the map, with the coin in the same spot */
  let ready, map = null, shapes = null; const there = new Promise((ok) => { ready = ok; });
  async function over() {
    D.classList.add("turning"); await wait(1900); if (onMap) return turn();
    try { sessionStorage.setItem("hi-turn", "1"); sessionStorage.setItem("hi-cover", "1"); } catch (e) {} location.href = "index.html#g-ferryman";
  }
  async function turn() {
    const t = D.querySelector(".cu-t"); const back = D.querySelector(".bk"); if (back.decode) await Promise.race([back.decode().catch(() => {}), wait(3000)]);
    if (!calm) await t.animate([{ transform: "rotateY(0) rotateX(0)" }, { transform: "rotateY(12deg) rotateX(-5deg)", offset: 0.14 }, { transform: "rotateY(100deg) rotateX(7deg) scale(1.1)", offset: 0.55 }, { transform: "rotateY(186deg) rotateX(2deg) scale(1.3)", offset: 0.86 }, { transform: "rotateY(180deg) scale(1.3)" }], { duration: 4200, easing: "cubic-bezier(.4,.05,.3,1)", fill: "forwards" }).finished.catch(() => {}); else t.style.transform = "rotateY(180deg) scale(1.3)";
    await wait(900); const ok = await Promise.race([there.then(() => 1), wait(15000).then(() => new Promise((r) => setTimeout(() => r(0), calm ? 15000 : 0)))]); put("star"); if (!ok) return put_down(); rise();
  }
  /* The coin and the map are the same drawing. So the coin grows until its isles lie exactly over the real ones, and it opens from the middle, like something burning through, with the land already underneath */
  async function rise() {
    body.classList.add("star-rising"); shapes.star(true); await new Promise((ok) => { let done = false; const go = () => { if (!done) { done = true; ok(); } }; map.once("idle", go); setTimeout(go, 2600); });
    const a = map.project(AT.brigidwell), b = map.project(AT.scarborough), k = (b.x - a.x) / (AT.scarborough[0] - AT.brigidwell[0]), m = map.project([-4.7, 53.55]), box = map.getContainer().getBoundingClientRect(), size = (120 / 4.15) * k, X1 = box.left + m.x, Y1 = box.top + m.y - (0.5 / 120) * size;   /* the back of the coin is drawn 4.15 to a degree, round 4.7 west and 53.55 north */
    const old = D.querySelector(".cu-t").getBoundingClientRect(), S0 = old.width, X0 = old.left + S0 / 2, Y0 = old.top + old.height / 2, d = D, night = d.querySelector(".cu-night"), warm = d.querySelector(".cu-warm");
    const c = document.createElement("img"); c.src = "img/coin-back.webp"; c.alt = ""; c.className = "cu-big"; c.style.width = c.style.height = size + "px"; const cv = document.createElement("canvas"); cv.className = "cu-sp"; const W = innerWidth, H = innerHeight, r = Math.min(2, devicePixelRatio || 1); cv.width = W * r; cv.height = H * r; const g = cv.getContext("2d"); g.scale(r, r); d.append(c, cv);
    const dot = document.createElement("canvas"); dot.width = dot.height = 32; { const x = dot.getContext("2d"), f = x.createRadialGradient(16, 16, 0, 16, 16, 16); f.addColorStop(0, "rgba(255,232,184,1)"); f.addColorStop(0.18, "rgba(255,206,130,.6)"); f.addColorStop(0.5, "rgba(236,160,70,.14)"); f.addColorStop(1, "rgba(220,140,50,0)"); x.fillStyle = f; x.fillRect(0, 0, 32, 32); }
    const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10)), T = calm ? 1 : 6200, t0 = performance.now(), M = []; let begun = false, last = t0; if (c.decode) await c.decode().catch(() => {}); d.querySelector(".cu-c").style.opacity = 0;
    const mask = (e, v) => { e.style.webkitMaskImage = v; e.style.maskImage = v; };
    await new Promise((ok) => { (function step(now) {
      const u = Math.min(1, (now - t0) / T), z = ease(u / 0.86), s = Math.exp(Math.log(S0) + (Math.log(size) - Math.log(S0)) * z), x = X0 + (X1 - X0) * z, y = Y0 + (Y1 - Y0) * z, h = ease((u - 0.3) / 0.7), R = h * 0.62 * s, soft = 0.1 * s + h * 0.2 * s;
      c.style.transform = "translate(" + (x - size / 2) + "px," + (y - size / 2) + "px) scale(" + s / size + ")"; c.style.opacity = 1 - ease((u - 0.72) / 0.28); c.style.filter = "brightness(" + (1 - 0.35 * z) + ")";
      const q = size / s; mask(c, h ? "radial-gradient(circle at 50% 50%,transparent " + Math.max(0, R - soft) * q + "px,rgba(0,0,0,.35) " + R * q + "px,#000 " + (R + soft) * q + "px)" : "none"); mask(night, h ? "radial-gradient(circle at " + x + "px " + y + "px,transparent " + Math.max(0, R - soft * 1.4) + "px,rgba(0,0,0,.5) " + (R + soft * 0.4) + "px,#000 " + (R + soft * 2.2) + "px)" : "none"); night.style.opacity = 1 - ease((u - 0.55) / 0.45); warm.style.opacity = 1 - ease(u / 0.7);
      /* what the edge gives off as it goes */
      const dt = Math.min(0.05, (now - last) / 1000); last = now; g.clearRect(0, 0, W, H); if (h > 0.02 && h < 0.9 && M.length < 70) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.283, e = R + (Math.random() - 0.3) * soft; M.push({ x: x + Math.cos(a) * e, y: y + Math.sin(a) * e, p: Math.random() * 9, a: 0, l: 1.2 + Math.random() * 2, z: 0.6 + Math.random() * 1.3 }); }
      g.globalCompositeOperation = "lighter"; for (let i = M.length - 1; i >= 0; i--) { const o = M[i]; o.a += dt; if (o.a > o.l) { M.splice(i, 1); continue; } o.y -= 16 * dt; o.x += Math.sin(now / 700 + o.p) * 9 * dt; const al = Math.sin(Math.PI * o.a / o.l); g.globalAlpha = al * 0.9; g.drawImage(dot, o.x - o.z * 4, o.y - o.z * 4, o.z * 8, o.z * 8); } g.globalAlpha = 1;
      if (!begun && u > 0.62) { begun = true; shapes.begin(); }
      if (u < 1 || (M.length && now - t0 < T + 2500)) requestAnimationFrame(step); else ok(); if (u >= 1) d.style.pointerEvents = "none";
    })(performance.now()); });
    d.remove(); D = null; body.classList.remove("coin-open");
  }

  /* ---------- the star, for the layer ---------- only for somebody who has turned the coin over */
  const N = { knucker: "The Knucker Hole", brigidwell: "St Brigid's Well", scarborough: "Scarborough Castle", shovell: "The Admiral's grave", carabrownie: "The Brownie of Cara" }, K = { scarborough: "haunt", shovell: "haunt" };
  function star() {
    const F = found(), i = F.length ? RING.indexOf(F[0]) : 0, O = RING.slice(i).concat(RING.slice(0, i));
    return { id: "ferryman", star: 1, n: "The ferryman's star", who: "you", when: "", tag: "Five places where the ferryman puts in, and a country that the sea took in the middle of them", mid: MID, lines: O.map((a, j) => [AT[a], AT[O[(j + 1) % 5]]]), pts: O.map((a) => ({ n: N[a], lon: AT[a][0], lat: AT[a][1], big: 1 })), on: O.map((a) => ["p", a, N[a], AT[a][0], AT[a][1], K[a] || "folk", 0]), src: [],
      story: ["These are the five places where he puts in, and every one of them is beside water. The middle of the star is out in Cardigan Bay, over a country that the sea took in one night."], to: ["u", "story-aberdyfi.html"], go: "Hear about the drowned country" };
  }

  /* ---------- Your Haunted Isles ---------- */
  function mine() {
    const F = found(), n = F.length; if (!n) return ""; const O = ["carabrownie", "scarborough", "knucker", "shovell", "brigidwell"], xy = [[50, 15], [85, 41], [71, 84], [29, 84], [15, 41]], last = F[n - 1];
    return '<div class="coins5" id="coins" role="img" aria-label="' + NO[n] + ' of five coins">' + O.map((a, i) => { const at = "left:" + xy[i][0] + "%;top:" + xy[i][1] + "%"; return F.includes(a) ? '<img src="img/coin-front.webp" alt="" style="' + at + ";rotate:" + [4, -30, 18, 55, -12][i] + 'deg"' + (a === last && Date.now() - all()["coin" + a][0] < 120000 ? ' class="new"' : "") + ">" : '<i style="' + at + '"></i>'; }).join("") + "</div>" +
      (n < 5 ? "<p>You have " + NO[n] + " of the five fares that were never handed over.</p><p class=\"cu-l\">" + clue() + '</p><p class="golink"><a href="places.html">Look through the places</a></p>' : "<p>You have all five of the fares that were never handed over.</p><p>" + (has("star") ? '<a class="btn" href="index.html#g-ferryman">See his star</a>' : '<button type="button" class="btn" data-coin-turn>Turn the coin over</button>') + "</p>");
  }
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-coin-turn]"); if (b && !D) lift(null, "<h2>All five</h2><p>They were meant for the ferryman.</p><button type=\"button\" class=\"btn\">Turn it over</button>", over); });

  /* the clue, at the top of the Places page while there are coins still to find */
  if (body.dataset.page === "places" && document.getElementById("cohit") && clue()) { const h = el("coin-hint", '<img src="img/coin-front.webp" alt=""><p>' + clue() + "</p>"); document.getElementById("cohit").before(h); }
  /* a place's own page */
  { const p = document.querySelector(".pp-main"), a = p && p.querySelector('a[href^="index.html#p-"]'); if (a) lay(p, a.getAttribute("href").slice(13)); }
  /* the coin was picked up on another page, and turns over here */
  let turning = false; if (onMap) { try { turning = sessionStorage.getItem("hi-turn") === "1"; sessionStorage.removeItem("hi-turn"); } catch (e) {} if (turning && found().length === 5) { lift(null, "", () => {}); D.classList.add("on", "turning", "at-once"); turn(); } }
  /* js/shapes.js says when the map is there */
  const join = (m, s) => { map = m; shapes = s; if (has("star") && !D) s.star(false); ready(); };
  /* something came in from another device */
  addEventListener("hi-synced", () => { document.querySelectorAll(".coin-lie").forEach((c) => { if (has(c.dataset.coin)) c.remove(); }); if (has("star") && !D && shapes) { shapes.star(false); if (location.hash === "#g-ferryman" && !turning) dispatchEvent(new HashChangeEvent("hashchange")); } });
  return { lay, found, clue, mine, star, join, turning: () => turning, has };
})();
