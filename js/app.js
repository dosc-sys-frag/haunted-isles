/* The Haunted Isles: Explore. Map (MapLibre + OpenFreeMap tiles) with one bottom sheet. No build step. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const KIND = { haunt: ["Haunting", "#a9d8d2"], stones: ["Stones", "#cfba5c"], strange: ["Strange place", "#d48f66"], folk: ["Folklore", "#7fa9ee"] };
  const ANC = ["Stone circle or henge", "Standing stone", "Tomb or barrow", "Holy well", "Fort, broch or settlement", "Mound or hill figure"];
  const LEYKIND = { ley: "Ley", long: "Long line", built: "Built alignment", sky: "Sun line", path: "Corpse road", road: "Old road" };
  const ASK = { ley: "What is a ley line?", sky: "What is a sun line?", built: "What kind of line is this?", long: "What kind of line is this?" };
  const WHAT = {
    ley: "In the 1920s Alfred Watkins noticed that old places, such as mounds, stones, churches and castles, often seemed to stand in straight lines. He called the lines leys and thought they were the tracks of prehistoric travellers. Others have since said that they carry some kind of energy. Archaeologists don't accept either idea.",
    sky: "Some tombs and stone circles face the place where the sun rises or sets on a particular day, usually midsummer or midwinter. The line shows which way this one faces.",
    built: "People laid this one out on purpose, in earth or stone, and archaeologists agree about that.",
    long: "A ley that runs a very long way, sometimes for hundreds of miles. Most were drawn from the 1960s onwards by people looking for a pattern across the whole country." };



  const credit = (c) => { if (!c) return "Wikimedia Commons"; const w = esc(!c.a || c.a === "Unknown" || c.a === "See file page" ? "maker not known" : c.a); return (c.u ? '<a href="' + esc(c.u) + '" rel="noopener">' + w + "</a>" : w) + (c.l ? ", " + esc(c.l) : ""); };
  const kmBetween = (a, b) => Math.hypot((a[1] - b[1]) * 111.2, (a[0] - b[0]) * 111.2 * Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180));
  const wide = () => matchMedia("(min-width:900px)").matches;

  /* everything at once, not one after another. The words and the pictures wait only for the guide; the map, which comes from other people's servers, is put in behind them when it lands. */
  const J = (u) => Get(u);
  /* the map of another island: the same page, with that island's places (tools/visit.py). Nothing on every other page */
  const ISLE = window.ISLE || null;
  /* the way to the other island, on the card of the place where the door is and no other, so that it stays something to find. Test site only, until James says */
  const DOOR = !window.HI_OPEN && /(^|\.)thehauntedisles\.co\.uk$/.test(location.hostname) ? null : ISLE ? ISLE.door : ["bredenstone", "crossing.html", "Cross to Chigasaki, Japan"];
  /* the portal goes from the end that this is the map of, to the other. So the map of Chigasaki never says "Portal to Chigasaki" (James, 1 January 2027, 22:31), whoever is looking at it and wherever they last were */
  const OVER = ISLE ? ["crossing.html?from=chigasaki", "Dover, England"] : ["crossing.html?from=dover", "Chigasaki, Japan"];
  const styleOn = J("https://tiles.openfreemap.org/styles/dark"); styleOn.catch(() => {});
  const libOn = new Promise((ok) => { const wait = (s, n) => { if (window.maplibregl) return ok(); s.addEventListener("load", ok); s.addEventListener("error", () => setTimeout(() => { const t = document.createElement("script"); t.src = s.src; wait(t, n + 1); document.head.appendChild(t); }, Math.min(8000, 700 * 2 ** n))); }; wait(document.getElementById("maplib"), 0); });
  { const m = /(?:^#|\/)p-([a-z0-9]+)$/.exec(location.hash); if (m) More.early(m[1]).catch(() => {}); }   /* a link to one place: the rest of it is asked for at once */
  /* the picture of the isles is there from the start, so without this the map looks ready when there's nothing to tap or to search. It goes as soon as they've come */
  const lost = () => { if (document.getElementById("nolist")) return; const t = el("div", "toast", 'The places haven\'t come through yet. Your signal may be weak. <button type="button">Try again</button>'); t.id = "nolist"; t.setAttribute("role", "status"); t.querySelector("button").onclick = () => location.reload(); document.body.appendChild(t); };
  const late = setTimeout(lost, 12000), G = await Guide().catch((e) => { lost(); throw e; }); clearTimeout(late); { const t = document.getElementById("nolist"); if (t) t.remove(); }
  const P = G.places, L = G.leys;
  const byId = Object.fromEntries(P.map((p) => [p.id, p])), H = G.haunts.map((h, i) => ({ i, lon: h[0], lat: h[1], n: h[2], t: h[3], u: h[4], d: h[5], id: h[6], pl: h[7], et: h[8], im: h[9], ask: h[11] })), leyById = Object.fromEntries(L.map((l) => [l.id, l]));
  let A = [];
  const st = { on: new Set(), look: { towns: true, mist: true }, q: "", where: "map", view: "list", cur: null, me: null, order: [] };

  /* ---------- basemap: OpenFreeMap "dark", recoloured to the guide's palette ---------- */
  const FONT = ["Noto Sans Regular"];
  /* the ghosts of a big place that each have a spot of their own: content/walls/, the same ones that the veil uses. #k-dover-drummer opens on one of them */
  const GHOSTS = P.flatMap((p) => (p.sp || []).map((s) => Object.assign({ p, home: p, key: p.id + "-" + s.id, pl: p.n + ", " + p.pl }, s))), ghostAt = (k) => GHOSTS.find((g) => g.key === k) || null;
  /* A link to one place opens on that place. It doesn't start with the whole country and travel. */
  const first = (() => { const h = location.hash.slice(1), way = /^t-([a-z0-9]+)\/p-([a-z0-9]+)$/.exec(h), p = way ? byId[way[2]] : h.startsWith("p-") ? byId[h.slice(2)] : h.startsWith("k-") ? ghostAt(h.slice(2)) : h.startsWith("s-") ? H.find((x) => x.id === h.slice(2)) : h.startsWith("h-") ? H.find((x) => slug(x.n) === h.slice(2)) : null; return p || null; })();
  /* until the map is here, this stands in for it: it remembers what is to be listened for, and lets the rest go by */
  const later = [], C0 = first ? { lng: first.lon, lat: first.lat } : { lng: -3.6, lat: 54.6 }, FAKE = { on: (...a) => { later.push(["on", a]); }, once: (...a) => { later.push(["once", a]); }, getZoom: () => (first ? 9 : 4.6), getCenter: () => C0, unproject: () => C0, project: () => ({ x: innerWidth / 2, y: innerHeight / 3 }), getCanvas: () => document.createElement("canvas"), querySourceFeatures: () => [], queryRenderedFeatures: () => [] };
  let map = new Proxy({}, { get: (o, k) => FAKE[k] || (() => undefined) });
  const makeMap = (style) => new maplibregl.Map({ container: "map", style, center: first ? [first.lon, first.lat] : ISLE ? [(ISLE.open[0][0] + ISLE.open[1][0]) / 2, (ISLE.open[0][1] + ISLE.open[1][1]) / 2] : [-3.6, 54.6], zoom: first ? 9 : ISLE ? 10.5 : 4.6, fadeDuration: 150, minZoom: 4, maxZoom: 17, maxBounds: ISLE ? ISLE.max : [[-40, 30], [30, 68]], attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, touchPitch: false });
  Object.defineProperty(window, "__light", { get: () => lights });

  /* ---------- sheet ---------- */
  const sheet = $("#sheet"), head = $("#shhead"), body = $("#shbody");
  let snap = "peek";
  const visible = { peek: () => 0, slim: () => Math.round(head.getBoundingClientRect().height + 26 + (chosen() ? room() : 0)), half: () => Math.round(innerHeight * 0.52), full: () => sheet.offsetHeight,
    /* card: only as tall as the card that comes up when a light is touched */ card: () => (st.view === "shape" ? 26 + head.offsetHeight + (/g-ft/.test(head.innerHTML) ? 26 : 4) : Math.min(Math.round(innerHeight * 0.52), 26 + head.offsetHeight + (body.firstElementChild ? body.firstElementChild.offsetHeight + 16 : 0))) };
  /* something on the map has been chosen: a place, a stone, a crop circle, a ley. Its name stays on the map until it's put away or another is touched (James, 30 December 2026). A shape of Secret geometry is the same (21:26), and js/shapes.js writes its card */
  const chosen = () => st.view !== "list", isLow = () => !wide() && snap === "slim" && chosen();
  /* the space under the name when the card is low. The raised button in the bar only gets in the way of a last line that runs as far as the middle, so only that one is lifted clear of it */
  function room() { const t = head.querySelector("small") || head.querySelector("b"); if (!t) return 2; const r = document.createRange(); r.selectNodeContents(t); const q = [...r.getClientRects()], foot = Math.max(...q.map((x) => x.bottom)); return q.some((x) => foot - x.bottom < 4 && x.right > innerWidth / 2 - 40) ? 24 : 2; }
  const sheetPx = () => (wide() ? 0 : visible[snap]());
  function setSnap(s) { snap = s; sheet.dataset.snap = s; sheet.classList.toggle("low", isLow()); sheet.classList.toggle("shut", s === "peek" && !wide()); if (!wide()) sheet.style.transform = "translateY(" + (sheet.offsetHeight - visible[s]()) + "px)"; body.style.overflowY = s === "peek" ? "hidden" : "auto"; body.style.setProperty("--under", (wide() ? 0 : sheet.offsetHeight - visible[s]()) + "px"); const shut = s === "peek" && !wide(); sheet.inert = shut; body.inert = isLow(); $("#b-list").hidden = !shut; $("#b-locate").hidden = !shut; if (shut) try { nameButton(); } catch (e) {} }
  /* Put the tray away and let go of whatever was selected. */
  function closeSheet() { history.replaceState(null, "", location.pathname + location.search); renderList(); setSnap(wide() ? snap : "peek"); }
  const padding = () => (wide() ? { left: 440, top: 170, right: 70, bottom: 60 } : { top: 130, bottom: Math.min(sheetPx(), innerHeight * 0.52) + (snap === "peek" ? 90 : 80), left: 30, right: snap === "slim" || st.view === "shape" ? 64 : 30 });
  const offs = () => { const p = padding(); return [(p.left - p.right) / 2, (p.top - p.bottom) / 2]; };
  /* THREE HEIGHTS ON A PHONE, and any flick moves one step, whatever has been touched and wherever the finger started (James, 30 December 2026, 19:33: "flicking up and flicking down produced different results for different ones"):
       low: its name, just above the bar.   up: the card.   full: the whole entry.
     A place, a short haunting and an old stone all go low, card, full and back the same way. A shape of Secret geometry, and a light on one, do as well. What has no card (a ley, a crop circle, a hollow way) has half of its entry in the middle instead. It only goes away from low, or with its cross. */
  const up_ = () => (st.view === "card" || st.view === "shape" ? "card" : "half");
  /* a whole entry becomes its card again on the way down. Where they'd read to is kept, for when they go back up */
  let readTo = null;
  function toCard(s) { if (st.view === "shape") return setSnap(s); const o = curThing(); if (!o) return setSnap(s === "card" ? "half" : s); readTo = { x: o.x, y: body.scrollTop }; openCard(o, { snap: s, via: cameFrom }); }
  const down_ = () => (snap === "full" ? toCard("card") : snap === "slim" ? closeSheet() : snap === "half" ? toCard("slim") : setSnap("slim"));
  const rise_ = () => (snap === "slim" ? raise() : snap === "card" && st.view === "card" ? readCard() : setSnap("full"));
  /* they're looking round the map: the card gets out of the way and waits */
  function lower() { if (!wide() && chosen() && snap !== "peek" && snap !== "slim") toCard("slim"); }
  /* is it on the bit of the map that can be seen? */
  const inView = (at) => { const q = map.project(at), foot = innerHeight - (parseFloat(getComputedStyle(sheet).bottom) || 58) - sheetPx(); return q.x > 24 && q.x < innerWidth - 24 && q.y > 190 && q.y < foot - 14; };
  /* and up again, with the map brought back to it if they've wandered off */
  function raise() {
    setSnap(up_()); if (!map || !chosen()) return;
    if (pinned) { const at = pinned.getLngLat(); if (!inView(at)) map.easeTo({ center: at, offset: offs(), duration: 600 }); }
    else if (st.view === "shape") shapes.back();
    else if (st.view === "ley") { const v = map.getBounds(), l = leyById[st.cur]; if (l && !l.ll.some((q) => v.contains(q))) fitLey(l); }
  }
  (function drag() {
    let y0 = 0, t0 = 0, start = 0, moved = false, on = false, way = [], hush = 0;
    const cur = () => new DOMMatrixReadOnly(getComputedStyle(sheet).transform).m42;
    const begin = (y, t) => { on = true; moved = false; y0 = y; way = [[y, t]]; start = t0 = cur(); };
    const pull = (y, t) => { const dy = y - y0; if (!moved) { if (Math.abs(dy) < 6) return; moved = true; sheet.classList.add("drag"); } way.push([y, t]); t0 = Math.max(0, Math.min(sheet.offsetHeight, start + dy)); sheet.style.transform = "translateY(" + t0 + "px)"; };
    const drop = (lost, t) => { if (!on) return; on = false; sheet.classList.remove("drag"); if (!moved) return; hush = performance.now(); if (lost) return setSnap(snap);
      /* which way: how it was going in the last tenth of a second, or if it had all but stopped, how far it has come */
      const last = way[way.length - 1], from = way.find((w) => last[1] - w[1] <= 100) || last, v = t - last[1] < 90 && last[1] > from[1] ? (last[0] - from[0]) / (last[1] - from[1]) : 0, dy = last[0] - y0;
      const dir = Math.abs(v) > 0.25 ? Math.sign(v) : Math.abs(dy) > 24 ? Math.sign(dy) : 0;
      if (!dir || dir * dy <= 0) return setSnap(snap);
      if (st.view === "list") { if (dir < 0) setSnap("full"); else if (snap === "full") setSnap("half"); else closeSheet(); return; }
      if (dir > 0) down_(); else rise_(); };
    /* a tap on the top of it */
    const tap = () => { hush = performance.now(); if (snap === "full") { if (st.view === "list") setSnap("half"); else down_(); } else if (st.view === "list") setSnap("full"); else rise_(); };
    /* anywhere on it but the words: the handle, the name, the arrows, the cross, and the space under the name. A pull that starts on a button moves the card, and doesn't press it */
    sheet.addEventListener("pointerdown", (e) => { if (wide() || !e.isPrimary || body.contains(e.target)) return; begin(e.clientY, e.timeStamp); });
    sheet.addEventListener("pointermove", (e) => { if (!on || mine) return; const was = moved; pull(e.clientY, e.timeStamp); if (moved && !was) try { sheet.setPointerCapture(e.pointerId); } catch (x) {} });
    sheet.addEventListener("pointerup", (e) => { if (!on || mine) return; const still = !moved, b = e.target.closest("button:not(#grab),a"); drop(false, e.timeStamp); if (still && !b) tap(); }); sheet.addEventListener("pointercancel", () => { if (!mine) drop(true); });
    $("#grab").addEventListener("click", (e) => { if (!e.detail && !wide()) tap(); });   /* from a keyboard */
    /* the end of a pull, or the tap that brought it up, mustn't press what has come up under the finger */
    sheet.addEventListener("click", (e) => { if (e.detail && performance.now() - hush < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
    /* The words and the picture move it as well. In full, only from the very top of the words and downwards: anywhere else that scrolls them, so that nobody loses their place */
    let a = null, mine = false;
    body.addEventListener("touchstart", (e) => { if (mine) { mine = false; drop(true); } a = !wide() && chosen() && e.touches.length === 1 && !e.target.closest("audio,video,input,textarea") ? { x: e.touches[0].clientX, y: e.touches[0].clientY, top: body.scrollTop <= 0, t: e.timeStamp } : null; }, { passive: true });
    body.addEventListener("touchmove", (e) => {
      if (!a) return; const q = e.touches[0], dx = q.clientX - a.x, dy = q.clientY - a.y;
      if (!mine) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; if (Math.abs(dx) > Math.abs(dy) || !e.cancelable || !(snap === "card" || (a.top && (dy > 0 || snap === "half")))) { a = null; return; } mine = true; begin(a.y, a.t); }
      e.preventDefault(); pull(q.clientY, e.timeStamp);
    }, { passive: false });
    body.addEventListener("touchend", (e) => { a = null; if (mine) { mine = false; drop(false, e.timeStamp); } }); body.addEventListener("touchcancel", () => { a = null; if (mine) { mine = false; drop(true); } });
    addEventListener("resize", () => setSnap(snap));
    new ResizeObserver(() => { if (isLow() && !on) setSnap("slim"); }).observe(head);   /* a longer name, or a shorter one */
  })();

  /* WHAT'S IN THE TRAY CHANGES GENTLY (James, 31 December 2026, 23:14: "when you flick them up, they kind of snap and instantly display the new information"). It watches the tray, so nothing that fills it has to know about this. What was there is laid over the new for a moment and fades. The name stays, the picture goes from its old place and size to its new one, and the new words come up. To something else, by an arrow, it's only a crossfade. The new entry can be touched from the first moment */
  (function ease() {
    if (!window.MutationObserver || !sheet.animate || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    let last = null, old = null, run = [], top = 0, cls = head.className;
    body.addEventListener("scroll", () => { top = body.scrollTop; }, { passive: true });
    const play = (e, f, ms, wait) => { if (!e || !e.animate) return; const a = e.animate(f, { duration: ms, delay: wait || 0, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }); run.push(a); return a; };
    const pic = (r) => r.querySelector(".cd-row .ph,.pics-f,.d-img.small>img") || r.querySelector(".d-img"), shot = (e) => (e.matches("img") ? e : e.querySelector("img"));
    const spot1 = (i) => { const q = /([\d.]+)% ([\d.]+)%/.exec(i.style.objectPosition); return q ? [q[1] / 100, q[2] / 100] : [0.5, 0.5]; };
    /* everything but the picture and what it's in, and only as much of it as fits on a screen */
    const words = (r, p, out) => { for (const e of r.children) { if (out.length > 11) break; if (p && e === p) continue; if (p && e.contains(p)) words(e, p, out); else out.push(e); } return out; };
    const shown = (r, b) => r.width && r.height && r.bottom > b.top + 20 && r.top < Math.min(b.bottom, innerHeight);
    const seen = new MutationObserver((recs) => {
      const b = head.querySelector("b"), now = { v: st.view, c: st.cur, n: b ? b.textContent : "" }, was = last, wasTop = top, wasCls = cls; last = now; top = body.scrollTop; cls = head.className;
      if (!was || (was.v === now.v && was.c === now.c && was.n === now.n) || (was.v === "list" && now.v === "list")) return;
      run.forEach((a) => a.cancel()); run = []; if (old) { old.remove(); old = null; }
      const at = new DOMMatrixReadOnly(getComputedStyle(sheet).transform).m42; if (!wide() && at > sheet.offsetHeight - 4) return;   /* it was shut: it only has to come up */
      const same = was.v !== now.v && was.n === now.n, away = !wide() && snap === "peek", geo = /geo/.test(head.className + wasCls);
      /* what was there. Not a whole list, which is long, and is going behind something else anyway */
      const mine = new Set(); recs.forEach((r) => r.addedNodes.forEach((n) => mine.add(n)));
      const gone = (t) => { const out = []; recs.forEach((r) => { if (r.target === t) r.removedNodes.forEach((n) => { if (!mine.has(n)) out.push(n); }); }); return out; };
      let op = null, ob = null;
      if (was.v !== "list") {
        old = el("div", "sh-was"); old.setAttribute("aria-hidden", "true"); old.inert = true; old.style.top = head.offsetTop + "px";
        const oh = el("div", wasCls); ob = el("div", "sh-body"); oh.append(...gone(head)); ob.append(...gone(body)); old.append(oh, ob); sheet.appendChild(old); ob.scrollTop = wasTop;
        const mineOld = old, bye = play(old, away ? [{ opacity: 1 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], away ? 360 : 130); if (!away) old.style.opacity = 0; bye.onfinish = () => { mineOld.remove(); if (old === mineOld) old = null; };
        if (away) { play(head, [{ opacity: 0 }, { opacity: 0 }], 360); play(body, [{ opacity: 0 }, { opacity: 0 }], 360); return; }
        const t = oh.querySelector("b"); if (same && t && !geo) t.style.visibility = "hidden";
        const steps = oh.querySelector(".cd-step"); if (steps && head.querySelector(".cd-step")) steps.style.visibility = "hidden"; op = pic(ob);
      } else if (away) return;
      if (!geo) { const t = head.querySelector("b"); if (!same) play(t && t.parentNode, [{ opacity: 0 }, { opacity: 1 }], 200, 40); else play(head.querySelector("small"), [{ opacity: 0 }, { opacity: 1 }], 200, 40); }
      if (isLow()) return;   /* only its name shows */
      const np = pic(body), box = body.getBoundingClientRect(); let glide = false;
      /* which of several pictures they'd got to. Only the first is on the card */
      const on1 = ob && [...ob.querySelectorAll(".pics-d button")].findIndex((q) => q.classList.contains("on")); if (on1 > 0) { const q = ob.querySelector(".pics-t"); q.scrollLeft = on1 * q.clientWidth; }
      if (same && op && np && !(on1 > 0) && !body.querySelector(".pics-s.whole:first-child") && !ob.querySelector(".pics-s.whole:first-child")) {
        /* it's the same picture all the way. The new frame takes the one that's already there, and changes it for its own once that has come and it has stopped moving. They're cut alike, so nothing in it shifts */
        const oi = shot(op), ni = shot(np), own = ni.getAttribute("src"), had = oi.complete && oi.naturalWidth && (oi.currentSrc || oi.src), at_ = spot1(oi.style.objectPosition ? oi : ni);
        if (had) { ni.decoding = "sync"; ni.src = had; ni.style.transition = "none"; ni.classList.remove("in"); if (/^img\/.*(?<!_m)\.webp$/.test(own)) { const big = new Image(); big.onload = () => setTimeout(() => { if (ni.isConnected) ni.src = own; }, Math.max(0, 420 - (performance.now() - t0))); const t0 = performance.now(); big.src = own; } }
        const f = op.getBoundingClientRect(), t = np.getBoundingClientRect();
        if (had && shown(f, ob.getBoundingClientRect()) && shown(t, box)) {
          /* the same shape all the way: it's made big enough to cover the old frame, and trimmed to it, round the same point as the small one is */
          const k = Math.max(f.width / t.width, f.height / t.height), ex = Math.max(0, t.width - f.width / k), ey = Math.max(0, t.height - f.height / k), l = ex * at_[0], u = ey * at_[1], x = f.left - t.left - l * k, y = f.top - t.top - u * k;
          glide = true; op.style.visibility = "hidden"; const a = [{ transformOrigin: "0 0", transform: "translate(" + x + "px," + y + "px) scale(" + k + ")", clipPath: "inset(" + u + "px " + (ex - l) + "px " + (ey - u) + "px " + l + "px round " + 8 / k + "px)" }, { transformOrigin: "0 0", transform: "none", clipPath: "inset(0px 0px 0px 0px round " + (np === ni ? 0 : 12) + "px)" }]; play(np, a, 350);
          if (np === ni) try { run.push(np.parentNode.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, pseudoElement: "::before" })); } catch (e) {}
        }
      }
      const up = same ? [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }] : [{ opacity: 0 }, { opacity: 1 }];
      words(body, glide ? np : null, []).forEach((e) => play(e, up, same ? 260 : 200, same ? 80 : 40));
    }); [head, body].forEach((t) => seen.observe(t, { childList: true }));
  })();

  /* ---------- filters ---------- */
  /* A search word has to begin a word: "Dover" finds Dover and not Windover or Andover. Accents and apostrophes don't matter. */
  const plainText = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f'\u2019]/g, "").toLowerCase();
  let qFor = null, qRe = [], qWhole = []; const qWords = () => { if (qFor !== st.q) { qFor = st.q; const w = plainText(st.q).split(/[^a-z0-9]+/).filter(Boolean); qRe = w.map((x) => new RegExp("(^|[^a-z0-9])" + x)); qWhole = w.map((x) => new RegExp("(^|[^a-z0-9])" + x + "($|[^a-z0-9])")); } };
  const matchQ = (text) => { if (!st.q) return true; qWords(); const t = plainText(text); return qRe.every((r) => r.test(t)); };
  const matchWhole = (text) => { qWords(); const t = plainText(text); return qWhole.every((r) => r.test(t)); };
  /* towns and villages, so that a search for one can say what is near it. Fetched the first time somebody goes to search. */
  let GAZ = null; const getTowns = () => { if (GAZ || ISLE) return; GAZ = []; Get("data/towns.json").then((d) => { GAZ = d.map((t) => [plainText(t[0]), t[0], t[1], t[2]]); if (st.q) { renderList(); goTown(); } }).catch(() => { GAZ = null; }); };
  const townQ = () => { const q = plainText(st.q).replace(/\s+/g, " ").trim(); return (q.length > 2 && GAZ && GAZ.find((t) => t[0] === q)) || null; };
  let townT = 0; const goTown = () => { clearTimeout(townT); townT = setTimeout(() => { const t = st.q && townQ(); if (t && st.view === "list") map.easeTo({ center: [t[2], t[3]], zoom: 9.6, offset: offs(), duration: 900 }); else if (!t && st.view === "list" && st.q.length > 2 && st.hits && st.hits.length) goHits(st.hits); }, 700); };
  /* a search that isn't for a town goes to what it found: straight there for one, and out far enough to see them all for more */
  function goHits(l) { if (l.length === 1) return map.easeTo({ center: [l[0].lon, l[0].lat], zoom: 9.6, offset: offs(), duration: 900 }); const b = new maplibregl.LngLatBounds(); l.forEach((o) => b.extend([o.lon, o.lat])); map.fitBounds(b, { padding: padding(), maxZoom: 9.6, duration: 900 }); }
  const sorters = { az: (a, b) => a.n.localeCompare(b.n) };
  /* The row at the top decides WHAT is on the map and in the list: everything, or any mix of kinds. The panel only decides how the map looks. */
  const want = (k) => !st.on.size || st.on.has(k), only = (k) => st.on.size === 1 && st.on.has(k);
  function setKinds(list) { st.on = new Set(list.length >= 9 ? [] : list); document.querySelectorAll("#kinds .chip").forEach((x) => x.setAttribute("aria-pressed", x.dataset.k === "all" ? !st.on.size : st.on.has(x.dataset.k))); placeFilter(); }
  function setHeat(v) { st.heat = v; document.body.classList.toggle("heat-on", v); document.querySelector('[name="look"][value="' + (v ? "heat" : "lights") + '"]').checked = true; placeFilter(); }
  const miles = (km) => { const m = km * 0.6214; return m < 0.95 ? "under a mile" : Math.round(m) === 1 ? "1 mile" : Math.round(m) + " miles"; };
  /* nothing chosen but lines, roads and shapes */
  const lined = () => st.on.size > 0 && [...st.on].every((k) => k === "ley" || k === "road" || k === "geo");
  const isRoad = (l) => l.k === "road" || l.k === "path";
  const currentLeys = () => (st.on.has("ley") || st.on.has("road") || (!st.on.size && st.q) ? L.filter((l) => (!st.on.size || st.on.has(isRoad(l) ? "road" : "ley")) && matchQ(l.n + " " + l.who + " " + l.note + " " + l.m.join(" "))) : []);

  /* ---------- where the list is about ----------
     "map": whatever the map is showing, measured from the nearest town to the middle of it. "me": wherever the person is.
     The part of the map behind the tray doesn't count, because nobody can see it. */
  function clearView() {
    const top = wide() ? 60 : 116, left = wide() ? 420 : 0, bottom = innerHeight - (wide() ? 0 : (parseFloat(getComputedStyle(sheet).bottom) || 60) + sheetPx());
    const a = map.unproject([left, top]), b = map.unproject([innerWidth, Math.max(top + 60, bottom)]);
    return { mid: map.unproject([(left + innerWidth) / 2, (top + Math.max(top + 60, bottom)) / 2]), has: (x) => x.lon >= a.lng && x.lon <= b.lng && x.lat <= a.lat && x.lat >= b.lat };
  }
  const far = () => map.getZoom() < 6.5;
  function town(q) {
    let best = null, bd = 1e9; const z = map.getZoom(), rank = z > 11 ? ["city", "town", "village", "suburb"] : z > 9 ? ["city", "town", "village"] : ["city", "town"];
    try { for (const f of map.querySourceFeatures("openmaptiles", { sourceLayer: "place", filter: ["in", ["get", "class"], ["literal", rank]] })) { const c = f.geometry.coordinates, d = kmBetween([q.lng, q.lat], c) * (f.properties.class === "village" || f.properties.class === "suburb" ? 1.7 : 1); if (d < bd) { bd = d; best = { n: (document.documentElement.lang === "ja" && f.properties["name:ja"]) || f.properties["name:en"] || f.properties.name, at: c }; } } } catch (e) {}
    return best && bd < (z > 9 ? 26 : 45) ? best : null;
  }
  /* Near me holds while they look round it: zooming in, or moving about among what's near them, is still near them (James, 28 December 2026). It gives way to "This area" only when the middle of the map is further off than the furthest of their thirty, or they've gone right out to the whole country */
  function gone() {
    if (!st.me || far()) return true; const m = clearView().mid, l = things().map((o) => kmBetween(st.me, [o.lon, o.lat])).sort((a, b) => a - b);
    return kmBetween(st.me, [m.lng, m.lat]) > Math.max(15, l[Math.min(29, l.length - 1)] || 0);
  }
  /* everything with something to read, in one list, whatever kind it is */
  const things = () => [].concat(P.filter((p) => want(p.k)).map((p) => ({ t: "p", x: p, lon: p.lon, lat: p.lat })), want("haunt") ? H.map((h) => ({ t: "h", x: h, lon: h.lon, lat: h.lat })) : [], want("stones") ? A.map((a) => ({ t: "a", x: a, lon: a.lon, lat: a.lat })) : [], want("crop") ? CF.map((c) => ({ t: "f", x: c, lon: c.lon, lat: c.lat })) : [], want("hollow") ? HW.filter((c) => !c.s || st.q || only("hollow")).map((c) => ({ t: "w", x: c, lon: c.lon, lat: c.lat })) : []);
  function around() {
    const v = clearView(), me = st.where === "me" && st.me, tw = me ? null : town(v.mid), from = me ? st.me : tw ? tw.at : [v.mid.lng, v.mid.lat];
    const by = (l) => l.map((o) => Object.assign(o, { km: kmBetween(from, [o.lon, o.lat]) })).sort((a, b) => a.km - b.km), all = by(things());
    const here = me ? all.slice(0, 30) : all.filter(v.has), more = me ? [] : all.filter((o) => !v.has(o)).slice(0, Math.max(0, 8 - here.length));
    const cc = want("crop") && (st.on.has("crop") || map.getZoom() > 8) ? by(CC.map((c) => ({ t: "c", x: c, lon: c.lon, lat: c.lat }))) : [];
    return { me, name: tw && tw.n, here, more, cc: me ? cc.filter((o) => o.km < 40) : cc.filter(v.has) };
  }
  /* the button on the map says what it will open */
  function nameButton() {
    const t = $("#b-list").lastElementChild; if (st.q) { t.textContent = "Search results"; return; }
    if (st.on.size === 2 && st.on.has("ley") && st.on.has("road")) { t.textContent = "Lines and roads"; return; } if (only("geo")) { t.textContent = "The shapes"; return; } if (st.on.has("geo") && lined()) { t.textContent = "Lines and shapes"; return; } if (only("ley")) { t.textContent = "The ley lines"; return; } if (only("road")) { t.textContent = "The old roads"; return; } if (only("hollow")) { t.textContent = "The hollow ways"; return; } if (only("witch")) { t.textContent = "The accused"; return; } if (far()) { t.textContent = "All " + things().length + " places"; return; }
    const a = around(), n = a.here.length + a.cc.length; t.textContent = (n ? n + (n === 1 ? " place" : " places") + (a.name ? " around " : " ") : "Nearest to ") + (a.name || "here");
  }

  /* ---------- list view ---------- */
  function renderList() {
    /* hollow ways, old stones, crop circles and shapes come a moment after the map, and until then the list stands in for the one they've come to read. So where they came from isn't forgotten yet (James, 1 January 2027, 14:36: Old Charlton Road, opened from Second sight, had "List" at the top) */
    if (st.cur || !location.hash || location.hash !== LANDED) sentBy = null; cardBack = false; stay = null; if (snap === "card" || isLow()) setSnap("half");
    spot(null); st.view = "list"; st.cur = null; nameButton();
    let leys = currentLeys(), near = [], said = [], nearName = ""; const sch = !!st.q, plain = !sch && !lined() && !only("witch") && !only("hollow");
    const geo = shapes && ((sch && shapes.rows(townQ() ? matchWhole : matchQ)) || (!sch && st.on.has("geo") && lined() && shapes.rows()));
    /* the header: two ways to look, and a line that says what this is a list of */
    let title, sub, items = [], more = [], cc = [];
    if (sch) {
      const ok = { p: (x) => x.n + " " + x.pl + " " + x.nat + " " + x.tag + " " + (x.story || ""), h: (x) => x.n + " " + x.t + " " + x.d, a: (x) => x.n + " " + x.s, f: (x) => x.n + " " + x.cty + " crop circle", w: (x) => x.n + " " + x.pl + " hollow way holloway sunken lane" };
      const tw = townQ(), good = tw ? matchWhole : matchQ, where = (o) => o.x.n + " " + (o.x.pl || o.x.cty || "");
      const all = things(), hit = all.filter((o) => good(ok[o.t](o.x))); hit.forEach((o) => { o.r = matchWhole(o.x.n) ? 0 : matchQ(o.x.n) ? 1 : matchWhole(where(o)) ? 2 : matchQ(where(o)) ? 3 : 4; }); hit.sort((a, b) => a.r - b.r);
      items = st.hits = hit.filter((o) => o.r < 4); said = hit.filter((o) => o.r === 4); { const ws = plainText(st.q).split(/[^a-z0-9]+/).filter(Boolean); if (ws.length > 1) { const ph = new RegExp("(^|[^a-z0-9])" + ws.join("[^a-z0-9]+")), as = said.filter((o) => ph.test(plainText(ok[o.t](o.x)))); if (as.length || items.length) said = as; } } cc = CC.filter((c) => good(c.n + " " + c.cty + " crop circle")).map((x) => ({ t: "c", x }));
      if (tw) { const at = [tw[2], tw[3]], seen = new Set(items.map((o) => o.x)); near = all.filter((o) => !seen.has(o.x)).map((o) => Object.assign(o, { km: kmBetween(at, [o.lon, o.lat]) })).filter((o) => o.km < 25).sort((a, b) => a.km - b.km).slice(0, 25); const nx = new Set(near.map((o) => o.x)); said = said.filter((o) => !nx.has(o.x)); nearName = tw[1]; leys = leys.filter((l) => matchWhole(l.n + " " + l.note + " " + l.m.join(" "))); }
      const n = items.length + near.length + said.length + leys.length + cc.length + (geo ? geo.childElementCount : 0); title = tw ? tw[1] : n + (n === 1 ? " match" : " matches"); sub = tw ? n + (n === 1 ? " place or line" : " places and lines") + " here, nearby or that mention it" : "for \u201c" + esc(st.q) + "\u201d";
    } else if (only("geo")) { title = "Secret geometry"; sub = "the shapes that people have seen in the land"; }
    else if (st.on.has("geo") && lined()) { title = "Lines and shapes"; sub = "leys and old roads, and the shapes that people have seen in the land"; }
    else if (only("hollow")) { items = things(); title = "Hollow ways"; sub = "old lanes that have worn down into the ground"; }
    else if (only("ley")) { title = leys.length + " lines"; sub = "leys, sun lines and built lines"; }
    else if (st.on.size === 2 && st.on.has("ley") && st.on.has("road")) { title = leys.length + " lines and roads"; sub = "leys, sun lines, Roman roads, trackways and corpse roads"; }
    else if (only("road")) { title = leys.length + " old roads"; sub = "Roman roads, ancient trackways and corpse roads"; }
    else if (only("witch")) { title = G.witches.reduce((a, w) => a + w[2], 0).toLocaleString("en-GB") + " people"; sub = "accused of witchcraft in Scotland, 1563 to 1736"; }
    else if (st.where !== "me" && far()) { items = things().sort((a, b) => a.x.n.localeCompare(b.x.n)); title = ISLE ? "All of " + ISLE.town : "All of the isles"; sub = items.length + " places, A to Z. Zoom in to see what\u2019s in one area."; }
    else { const a = around(); items = a.here; more = a.more; cc = a.cc; const n = items.length; title = a.me ? "Near you" : "Around " + (a.name || "here"); sub = a.me ? "The " + n + " closest, nearest first." : (n ? n + (n === 1 ? " place" : " places") + " on this bit of the map." : "Nothing on this bit of the map.") + " Move it to look somewhere else."; }
    st.order = items.concat(more).filter((o) => o.t === "p").map((o) => o.x.id);
    head.innerHTML = "<span><b>" + esc(title) + "</b><small>" + sub + "</small></span>";
    body.textContent = "";
    if (plain) { const tabs = el("div", "where", '<button type="button" data-w="me" aria-pressed="' + (st.where === "me") + '">Near me</button><button type="button" data-w="map" aria-pressed="' + (st.where !== "me") + '">This area</button>'); tabs.addEventListener("click", (e) => { const w = e.target.dataset.w; if (w === "me") locate(); else if (w) { st.where = "map"; renderList(); } }); body.appendChild(tabs); if (st.where === "me") body.appendChild(el("div", "nearveil", veilLink())); }
    const OPEN = { p: (x) => openPlace(x.id), h: (x) => openHaunt(x.i), a: (x) => openAncient(x.i), f: (x) => openCropStory(x.i), c: (x) => openCrop(x.i), w: (x) => openHollow(x.i) };
    const row = (o) => {
      const x = o.x, li = el("li"), b = el("button", "row"); b.type = "button"; const k = o.t === "p" ? x.k : o.t === "h" ? "haunt" : o.t === "a" ? "stones" : o.t === "w" ? "hollow" : "crop";
      const pl = o.t === "p" || o.t === "w" ? x.pl : o.t === "a" ? ANC[x.g] : o.t === "h" ? "Haunting" : o.t === "f" ? x.cty + ", " + x.when : x.cty, tg = o.t === "p" || o.t === "w" ? x.tag : o.t === "a" ? x.s : o.t === "c" ? cropLine(x) : x.t;
      b.innerHTML = '<span class="ph">' + (x.im ? '<img loading="lazy" src="img/' + x.im.f + '_t.jpg"' + (window.Trips ? Trips.at(x.im) : "") + ' alt="">' : '<i class="lt big ' + (k === "crop" ? "crop" : "") + '" style="--c:' + { haunt: "#a9d8d2", stones: "#e8c868", strange: "#ff9a62", folk: "#7fa9ee", crop: "#f0d27a", hollow: "#b2e8ce" }[k] + '"></i>') + "</span><span><b>" + esc(x.n) + '</b><span class="pl">' + (o.km != null ? "<em>" + miles(o.km) + "</em> &middot; " : "") + esc(pl) + '</span><span class="tg">' + esc(tg || "") + "</span></span>";
      b.addEventListener("click", () => OPEN[o.t](x)); li.appendChild(b); return li;
    };
    const brief = (o) => { const x = o.x, li = el("li"), b = el("button", "row brief"); b.type = "button"; const pc = x.im ? x.im.f + "_t" : x.et ? x.et.f : ""; b.innerHTML = (pc ? '<span class="ph"><img loading="lazy" src="img/' + pc + '.jpg"' + (window.Trips ? Trips.at(x.im) : "") + ' alt=""></span>' : "") + "<span><b>" + esc(x.n) + "</b>" + (o.km != null ? ' <span class="pl"><em>' + miles(o.km) + "</em></span>" : "") + '<span class="tg">' + esc(o.t === "a" ? x.s : x.t) + "</span></span>"; b.addEventListener("click", () => OPEN[o.t](x)); li.appendChild(b); return li; };
    const isBrief = (o) => o.t === "h" || o.t === "a";
    const putBrief = (h, list, cap) => { if (!list.length) return; body.appendChild(el("h3", "more", h)); const ul = el("ul", "rows briefs"); list.slice(0, cap).forEach((o) => ul.appendChild(brief(o))); body.appendChild(ul); };
    const put = (h, list, cap) => { if (!list.length) return; if (h) body.appendChild(el("h3", "more", h)); const ul = el("ul", "rows"); list.slice(0, cap).forEach((o) => ul.appendChild(row(o))); body.appendChild(ul); if (list.length > cap) body.appendChild(el("p", "empty", (list.length - cap) + " more. Zoom in to see them.")); };
    if (only("hollow")) body.appendChild(el("p", "whatis", HOLLOW));
    if (only("witch")) body.appendChild(el("p", "empty", "Each violet light is a place where people were accused, and the brighter ones had more. Tap one to see how many."));
    if (only("hollow") && !sch) { const by = (a, b) => a.x.n.localeCompare(b.x.n) || a.x.pl.localeCompare(b.x.pl); put("With a story", items.filter((o) => !o.x.s).sort(by), 400); put("More hollow ways", items.filter((o) => o.x.s).sort(by), 400); } else put("", items.filter((o) => !isBrief(o)), 400); put("Near " + esc(nearName), near.filter((o) => !isBrief(o)), 25);
    const low = items.concat(near).filter(isBrief); putBrief("Also said to be haunted", low.filter((o) => o.t === "h"), 200); putBrief("Other old stones and places", low.filter((o) => o.t === "a"), 200);
    if (geo) { if (sch) body.appendChild(el("h3", "more", "Secret geometry")); body.appendChild(geo); }
    if (leys.length) { if (sch || geo) body.appendChild(el("h3", "more", "Lines and old roads")); const ul = el("ul", "rows"); leys.forEach((l) => { const li = el("li"), b = el("button", "row"); b.type = "button"; b.innerHTML = '<span class="ph ley' + (isRoad(l) ? " road" : "") + '">' + LEYKIND[l.k] + "</span><span><b>" + esc(l.n) + '</b><span class="pl">' + esc(l.who) + (l.y > 0 ? ", " + l.y : "") + " &middot; " + miles(l.km) + ' long</span><span class="tg">' + esc(l.note) + "</span></span>"; b.addEventListener("click", () => openLey(l.id)); li.appendChild(b); ul.appendChild(li); }); body.appendChild(ul); }
    put(items.length ? "A bit further away" : "The nearest", more, 8); put("Crop circles", cc, st.on.has("crop") ? 60 : 8); put("Also mentioned in", said, 40);
    if (sch && !items.length && !near.length && !said.length && !leys.length && !cc.length && !geo) body.appendChild(el("p", "empty", "We couldn't find that. Try a town, a county or a ghost."));
    body.scrollTop = 0; highlight(null, null);
  }

  /* ---------- detail views ---------- */
  const ICON = { share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.500l4-4 4 4M6 11H5v9h14v-9h-1"/></svg>', go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4L4 11l7 2 2 7z"/></svg>', veil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c5.200 5.400 5.200 13.600 0 19-5.200-5.400-5.200-13.600 0-19z"/><circle cx="12" cy="12" r="1.500"/></svg>', trip: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/></svg>' };
  /* the camera page, Beyond the veil. Only on something that can be held up (.byv in css/base.css), and only under Near me. No place, ley or road has a link of its own (James, 28 December, 22:36: "you may be miles from the location") */
  const veilLink = () => '<p class="golink byv"><a href="' + (ISLE ? ISLE.veil : "veil.html") + '">' + ICON.veil + "Use your second sight</a></p>";
  /* what can be done with a place, side by side (James, 28 December) */
  const gos = (h) => '<div class="gos">' + h + "</div>";
  /* going to look at a place in Second sight without being there. Only words, in the amber, with the eye (James, 2 January 2027, 08:54: "where it's just really the orange rather than the capsule around it"). It was wrong to send anybody to Second sight from a place while it only showed what was round them (28 December). Test site only, until he says so. ADDING.md, "Wander" */
  const wander_ = (p, quiet) => (DOOR && (ISLE ? (window.Island || {}).at === ISLE.isle : !(window.Island || {}).far) ? '<a class="wander' + (quiet ? " quiet" : "") + '" href="' + (ISLE ? ISLE.veil + "?go=" : "veil.html?wander=") + p.id + '">' + ICON.veil + "<span>Fly here in spirit</span></a>" : "");
  const goLink = (url) => '<p class="golink"><a href="' + url + '" target="_blank" rel="noopener">' + ICON.go + "Directions</a></p>", goTo = (x) => goLink("https://www.google.com/maps/dir/?api=1&amp;travelmode=walking&amp;destination=" + x.lat + "," + x.lon);
  /* a place opened from a ley or an old road goes back to it; set just before the place is opened, and used once */
  /* the page that sent them here, if one did just now: its name, and its address with everything that was chosen on it. Forgotten as soon as the map's own list is opened */
  const LANDED = location.hash; let sentBy = null; try { const b = JSON.parse(sessionStorage.getItem("hi-back")); sessionStorage.removeItem("hi-back"); if (b && Date.now() - b[2] < 60000 && location.hash.length > 3) sentBy = b; } catch (e) { /* no storage */ }
  /* opened from the camera page, on top of it: the way back shuts this, and the camera is still going underneath */
  if (!sentBy && window.opener && /\/(veil|visit-\w+)(\.html)?$/.test((document.referrer || "").split(/[?#]/)[0]) && location.hash.length > 3) sentBy = ["Second sight", ISLE ? ISLE.veil : "veil.html", 0];
  const goBack = () => { if (window.opener && sentBy[0] === "Second sight") { window.close(); setTimeout(() => (location.href = sentBy[1]), 400); return; } const from = document.referrer && new URL(document.referrer).pathname === new URL(sentBy[1], location.href).pathname; if (from && history.length > 1) history.back(); else location.href = sentBy[1]; };
  let viaLine = null; const BACKTO = { road: "The road", path: "The path" };
  /* or it was opened from a shape of Secret geometry, and "from" is that shape's address. The phone's own Back goes to the same place */
  const fromName = (f) => (f[0] === "#" ? shapes.name(f) : BACKTO[leyById[f].k] || "The line"), fromGo = (f) => (f[0] === "#" ? history.back() : openLey(f));
  /* the way back, with the name of where it goes. A long name gets smaller, then takes two lines, and on the narrowest phones just says Back, so that it never pushes the arrows off the edge */
  const backTo = (n) => '<button type="button" class="to" data-a="back" aria-label="Back to ' + n + '"><i aria-hidden="true">&larr;</i><b data-n="' + n + '">' + n + "</b></button>";
  function fitBack(d) {
    const b = d.querySelector(".to b"); if (!b) return;
    const fit = () => { if (!d.clientWidth) return; const over = () => b.scrollWidth > b.clientWidth + 1 || b.offsetHeight > 36; b.textContent = b.dataset.n; b.style.fontSize = ""; for (let s = 16; s > 12 && over(); ) b.style.fontSize = --s + "px"; if (over()) { b.style.fontSize = ""; b.textContent = "Back"; } };
    let w = 0; new ResizeObserver(() => { if (d.clientWidth !== w) { w = d.clientWidth; fit(); } }).observe(d); if (document.fonts) document.fonts.ready.then(fit);
  }
  function detailTop(prev, next, onShare, fav, from) {
    const d = el("div", "d-top");
    d.innerHTML = backTo(from ? fromName(from) : sentBy ? sentBy[0] : cardBack ? "Map" : "List") + '<span>' + (fav && window.Trips ? '<button type="button" class="ic fav" data-a="fav" aria-pressed="' + Trips.isFav(fav) + '" aria-label="Favourite">' + Trips.MARK + "</button> " : "") + '<button type="button" class="ic" data-a="share" aria-label="Share">' + ICON.share + '</button> <button type="button" class="ic step" data-a="prev" aria-label="Previous"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5 7.5 12l7.5 7.5"/></svg></button> <button type="button" class="ic step" data-a="next" aria-label="Next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4.5l7.5 7.5L9 19.5"/></svg></button></span>';
    d.querySelector('[data-a="back"]').addEventListener("click", () => { if (from) { spot(null); fromGo(from); return; } if (sentBy) { goBack(); return; } if (cardBack && curThing()) { openCard(curThing()); return; } history.replaceState(null, "", location.pathname + location.search); renderList(); setSnap(wide() ? snap : "half"); });
    d.querySelector('[data-a="prev"]').addEventListener("click", prev); d.querySelector('[data-a="next"]').addEventListener("click", next); d.querySelector('[data-a="share"]').addEventListener("click", onShare);
    favButton(d, fav); fitBack(d);
    return d;
  }
  /* the leys and old roads a place stands on, each one opening. LINESOF is made from what tools/lines.py worked out */
  const LINESOF = {}; L.forEach((l) => (l.on || []).forEach((o) => (LINESOF[o[1]] = LINESOF[o[1]] || []).push(l)));
  /* the heading says what is really there: one old road, two ley lines, or some of each (tools/places.py says the same) */
  const lineHead = (a) => { const s = a.length > 1 ? "s" : "", every = (r) => a.every((l) => r.test(l.k)); return every(/^(road|path)$/) ? "The old road" + s + " through here" : every(/^(ley|long)$/) ? "The ley line" + s + " through here" : every(/^(ley|long|built|sky)$/) ? "The line" + s + " through here" : (a.some((l) => /^(built|sky)$/.test(l.k)) ? "Lines" : "Ley lines") + " and old roads through here"; };
  const onLines = (id) => LINESOF[id] ? '<h3>' + lineHead(LINESOF[id]) + '</h3><div class="near">' + LINESOF[id].map((l) => '<button type="button" data-ley="' + l.id + '"><span>' + esc(l.n) + "</span><small>" + (/^(ley|long)$/.test(l.k) ? "Ley line" : LEYKIND[l.k]) + "</small></button>").join("") + "</div>" : "";
  const wireLines = (c) => c.querySelectorAll("[data-ley]").forEach((b) => b.addEventListener("click", () => openLey(b.dataset.ley)));
  /* ---------- a light touched on a phone: a card first, and the whole entry only if they ask for it (James, 28 December 2026, after mock-ups).
     The arrows go to the next nearest place and the one after, never by where the visitor is, because most people have their location switched off. A link to a place, and a place picked from a list, still open in full ---------- */
  let cardBack = false, cardList = [], cardAt = 0;
  const curThing = () => (st.view === "place" && byId[st.cur] ? { t: "p", x: byId[st.cur] } : st.view === "haunt1" && H[st.cur] ? { t: "h", x: H[st.cur] } : st.view === "anc1" && A[st.cur] ? { t: "a", x: A[st.cur] } : null);
  const ARROW = ['<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.500 7.500 12l7.500 7.500"/></svg>', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4.500l7.500 7.500L9 19.500"/></svg>'];
  /* go: { snap, via } when a whole entry is becoming its card again. via is the ley, road or shape that it was opened from, so that the way back to it isn't lost */
  let cameFrom = null, cardVia = null, stay = null;
  function openCard(o, go) {
    const keep = go ? go.snap === "slim" : isLow();   /* somebody going from light to light with the card down isn't interrupted: it stays down, and the map stays as far out as they have it */
    const x = o.x, at = [x.lon, x.lat], same = (q) => q.t === o.t && q.x === x; let i = cardList.findIndex(same);
    if (i < 0) { cardList = things().filter((q) => q.t !== "f").map((q) => Object.assign(q, { km: kmBetween(at, [q.lon, q.lat]) })).sort((a, b) => a.km - b.km).slice(0, 40); i = cardList.findIndex(same); if (i < 0) { cardList.unshift(o); i = 0; } }
    cardAt = i; cardBack = false; viaLine = stay = null; cardVia = go ? go.via : null; onShape = !!cardVia && cardVia[0] === "#"; if (!go) readTo = null; st.view = "card"; st.cur = o.t === "p" ? x.id : x.i;
    history.replaceState(null, "", "#" + (o.t === "p" ? "p-" : o.t === "h" ? "s-" : "a-") + x.id);
    if (o.t === "p") More(x).catch(() => {});   /* the rest of it, ready for "Read about it" */
    const kind = o.t === "p" ? KIND[x.k][0] : o.t === "h" ? "Haunting" : ANC[x.g], pc = x.im ? x.im.f + "_t" : x.et ? x.et.f : "", tag = o.t === "p" ? x.tag : o.t === "h" ? x.t : x.s;
    head.innerHTML = "<span><b>" + esc(x.n) + "</b><small>" + esc(x.pl || "") + '</small></span><span class="cd-step"><button type="button" data-by="-1" aria-label="The place before"' + (i ? "" : " disabled") + ">" + ARROW[0] + '</button><button type="button" data-by="1" aria-label="The next nearest place"' + (i < cardList.length - 1 ? "" : " disabled") + ">" + ARROW[1] + "</button></span>";
    head.querySelectorAll("[data-by]").forEach((b) => b.addEventListener("click", () => { const q = cardList[cardAt + +b.dataset.by]; if (q) openCard(q); }));
    /* the middle size and not the small one (_t), which is cut to another shape: the big picture carries on from this one when the card's pulled up, and the two have to be the same picture (James, 1 January 2027: it "moves the image slightly") */
    const c = el("div", "card", '<button type="button" class="cd-row" data-a="read">' + (pc ? '<span class="ph"><img src="img/' + (x.im ? x.im.f + "_m.webp" : pc + ".jpg") + '"' + (window.Trips && x.im ? Trips.at(x.im) : "") + ' alt=""></span>' : "") + '<span><span class="eyebrow">' + kind + '</span><span class="cd-tag">' + esc(tag || "") + '</span></span></button><div class="cd-go">' + (o.t === "p" && wander_(x) ? wander_(x) + '<button type="button" class="cd-link" data-a="read">Read about it</button>' : '<button type="button" class="cd-read" data-a="read">Read about it</button>') + "</div>");
    c.querySelectorAll('[data-a="read"]').forEach((b) => b.addEventListener("click", readCard));
    body.textContent = ""; body.appendChild(c); body.scrollTop = 0; setSnap(keep ? "slim" : "card");
    if (o.t === "p") { spot(null); highlight(x.id, null); } else { highlight(null, null); spot(x); }
    if (go) { if (!keep && !inView(at)) map.easeTo({ center: at, offset: offs(), duration: 600 }); }
    else if (!keep) map.easeTo({ center: at, zoom: Math.max(map.getZoom(), clear_(x, 34, 9)), offset: offs(), duration: 600 }); else if (!inView(at)) map.easeTo({ center: at, offset: offs(), duration: 600 });
  }
  /* one ghost of several at the same place. Its own few words, on a phone and a computer alike, and the way on is to the whole story */
  function openGhost(g) {
    cardList = GHOSTS.filter((x) => x.p === g.p).map((x) => ({ t: "k", x })); cardAt = cardList.findIndex((q) => q.x === g); cardBack = false; viaLine = null; onShape = false; st.view = "card"; st.cur = g.key; history.replaceState(null, "", "#k-" + g.key);
    head.innerHTML = "<span><b>" + esc(g.n) + "</b><small>" + esc(g.pl) + '</small></span><span class="cd-step"><button type="button" data-by="-1" aria-label="The ghost before"' + (cardAt ? "" : " disabled") + ">" + ARROW[0] + '</button><button type="button" data-by="1" aria-label="The next ghost here"' + (cardAt < cardList.length - 1 ? "" : " disabled") + ">" + ARROW[1] + "</button></span>";
    head.querySelectorAll("[data-by]").forEach((b) => b.addEventListener("click", () => { const q = cardList[cardAt + +b.dataset.by]; if (q) openGhost(q.x); }));
    const c = el("div", "card", (sentBy ? '<div class="d-top">' + backTo(sentBy[0]) + "</div>" : "") + '<p class="cd-tag" style="margin-top:0">' + esc(g.tag) + "</p><p>" + esc(g.t) + "</p>" + (g.a ? "<p>" + esc(g.a) + "</p>" : "") + '<div class="cd-go"><button type="button" class="cd-read" data-a="whole">Read about ' + esc(g.p.n) + "</button>" + "</div>");
    if (sentBy) { c.querySelector('[data-a="back"]').addEventListener("click", goBack); fitBack(c.querySelector(".d-top")); }
    c.querySelector('[data-a="whole"]').addEventListener("click", () => { spot(null); if (wide()) openPlace(g.p.id); else { openPlace(g.p.id); setSnap("full"); } });
    body.textContent = ""; body.appendChild(c); body.scrollTop = 0; setSnap(wide() ? "half" : "card"); highlight(null, null); spot(g); map.easeTo({ center: [g.lon, g.lat], zoom: Math.max(map.getZoom(), 15), offset: offs(), duration: 600 });
  }
  function readCard() {
    const o = cardList[cardAt]; if (!o || st.view !== "card") return; const tall = wide() ? "half" : "full";
    if (o.t === "k") { spot(null); cardBack = false; openPlace(o.x.p.id); setSnap(tall); return; }   /* one ghost of several: its place */
    cardBack = !wide() && !cardVia; viaLine = cardVia; stay = o.x; st.order = cardList.filter((q) => q.t === "p").map((q) => q.x.id); const back = readTo && readTo.x === o.x ? readTo.y : 0;
    if (o.t === "p") openPlace(o.x.id); else if (o.t === "h") openHaunt(o.x.i); else openAncient(o.x.i); setSnap(tall); if (back) body.scrollTop = back;
  }
  /* the rest of a place is fetched when it's opened. It's nearly always there within a blink, and if it isn't, its name, picture and top line are */
  let tried = null; function bring(p, fromHash) {
    if (window.Fed) Fed(p.id); st.view = "place"; st.cur = p.id; const slow = setTimeout(() => { if (st.view !== "place" || st.cur !== p.id) return; head.innerHTML = "<span><b>" + esc(p.n) + "</b><small>" + esc(p.pl) + "</small></span>"; body.innerHTML = '<div class="detail">' + (p.im ? '<div class="d-img"><img src="img/' + p.im.f + '_t.jpg" alt="" style="aspect-ratio:4/3;width:100%"></div>' : "") + '<p class="tag">' + esc(p.tag) + "</p></div>"; body.scrollTop = 0; if (snap === "peek") setSnap("half"); }, 220);
    More(p).catch(() => { p.story = p.story || ""; p.rec = p.rec || "The rest of the story hasn't loaded. Open it again when you've got a signal."; p.visit = p.visit || ""; p.near = p.near || []; p.src = p.src || []; }).then(() => { clearTimeout(slow); if (st.view !== "place" || st.cur !== p.id) return; tried = p; openPlace(p.id, fromHash); });
  }
  function openPlace(id, fromHash) {
    spot(null);
    const p = byId[id]; if (!p) return; if (p.lite && !(tried === p) && !Whole(p)) return bring(p, fromHash); tried = null; st.view = "place"; st.cur = id; const from = cameFrom = viaLine; viaLine = null; onShape = !!from && from[0] === "#";
    if (!fromHash) history.replaceState(null, "", "#p-" + id);
    const order = st.order.includes(id) ? st.order : P.slice().sort(sorters.az).map((x) => x.id), i = order.indexOf(id);
    head.innerHTML = '<span><b>' + esc(p.n) + '</b><small>' + esc(p.pl) + "</small></span>";
    const w = el("div", "detail");
    const step = (d) => { if (from && from[0] === "#") viaLine = from; openPlace(order[(i + d + order.length) % order.length]); };
    w.appendChild(detailTop(() => step(-1), () => step(1), () => share(p.n, p.tag), p.id, from));
    let h = "";
    if (DOOR && DOOR[0] === p.id) h += '<p class="portal"><a href="' + OVER[0] + '"><i aria-hidden="true"></i><span>Go to the portal</span></a></p>';   /* the door's own card has its light on it, alive, and a touch starts the crossing (James, 1 January 2027, 14:59). It's above the picture, because after the story nobody came to it (22:40: "I thought that the bredenstone info card and an info card in chigasaki would also have a portal CTA?") */
    h += Entry.photo(p);
    h += '<div class="eyebrow">' + KIND[p.k][0] + (p.era ? " &middot; " + esc(p.era) : "") + '</div><p class="tag">' + esc(p.tag) + "</p>";

    if (window.Grades) h += Grades.strip(p.g, esc);
    h += Entry.story(p);
    if (window.Grades) h += Grades.facts(p.g, esc);
    h += Entry.visit(p) + gos((wander_(p) ? '<p class="golink">' + wander_(p, true) + "</p>" : "") + (window.Trips ? '<p class="golink"><button type="button" data-a="trip"' + (p.tale ? "" : ' class="warm"') + ">" + ICON.trip + "Add to a road trip</button></p>" : "") + ((window.Island || {}).far || p.noway ? "" : goTo(p)));
    h += onLines(p.id);
    h += '<h3>Nearby</h3><div class="near">' + p.near.map((n) => { const o = byId[n[0]]; return '<button type="button" data-go="' + o.id + '"><span>' + esc(o.n) + "</span><small>" + miles(n[1]) + "</small></button>"; }).join("") + "</div>" + Entry.src(p);
    const c = el("div", null, h); w.appendChild(c);
    /* the map goes quiet while a recording plays */
    c.querySelectorAll("audio").forEach((a) => { let was = false; a.addEventListener("play", () => { was = !!(window.MapSound && MapSound.on()); if (was) MapSound.stop(); }); ["pause", "ended"].forEach((n) => a.addEventListener(n, () => { if (was) { was = false; MapSound.start(); } })); });
    c.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => openPlace(b.dataset.go))); wireLines(c); if (window.Tales) Tales(c);
    tripButton(c, id);
    body.textContent = ""; body.appendChild(w); body.scrollTop = 0; if (window.Night) Night.page(c, id); if (window.Coins) Coins.lay(c, id);
    if (snap === "peek" || isLow()) setSnap("half");
    highlight(id, null);
    const pic = c.querySelector(".d-img img"); if (pic) { const ok = () => pic.classList.remove("in"); if (pic.complete && pic.naturalWidth) ok(); else pic.addEventListener("load", ok); }
    /* the next one along, ready for the arrow */
    setTimeout(() => { if (st.cur !== id) return; const q = byId[order[(i + 1) % order.length]]; if (q && q.im) new Image().src = "img/" + q.im.f + ".webp"; if (q) More(q).catch(() => {}); }, 1200);
    if (stay !== p) map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), clear_(p, 64, 9)), offset: offs(), duration: 700 });
  }
  function favButton(d, fav) {
    const fb = d.querySelector('[data-a="fav"]'); if (fb) fb.addEventListener("click", () => { const on = Trips.setFav(fav, !Trips.isFav(fav)); fb.setAttribute("aria-pressed", on); const k = on ? Trips.kept() : null; toast(on ? k[0] : "Taken out of your favourites", on ? k[2] : 1800, on ? k[1] : ""); });
  }
  /* a place or an ancient site, by its id */
  const anyPlace = (x) => byId[x] || A.find((a) => a.id === x) || H.find((h) => h.id === x);
  const TRIPLINK = '<p class="golink"><button type="button" class="warm" data-a="trip">';
  function tripButton(c, id) {
    const tb = c.querySelector('[data-a="trip"]'); if (tb) tb.addEventListener("click", () => Trips.choose({ ids: [id], by: anyPlace }));
    try { if (tb && sessionStorage.getItem("hi-add") === id) { sessionStorage.removeItem("hi-add"); setTimeout(() => tb.isConnected && tb.click(), 600); } } catch (e) { /* private window */ }   /* sent here from Second sight to put it on a trip (js/veil.js) */
  }
  /* arrows for the lowered card of what has no card of its own (James, 30 December 2026: "there should be arrows, even on the collapse state"). A ley has its own beside the way back, so these show only while it's low. Everything else has them at every height ("hollow ways don't seem to have arrows on, and they should do") */
  function lowArrows(prev, next, always) {
    const d = el("span", "cd-step" + (always ? "" : " lo"), '<button type="button" aria-label="The one before"' + (prev ? "" : " disabled") + ">" + ARROW[0] + '</button><button type="button" aria-label="The next one"' + (next ? "" : " disabled") + ">" + ARROW[1] + "</button>");
    [prev, next].forEach((f, i) => f && d.children[i].addEventListener("click", f)); head.appendChild(d);
  }
  /* hollow ways, crop circles, short hauntings and old stones: the nearest to the first one touched, then the next nearest */
  let walk = [];
  function walkArrows(x, list, open) {
    let i = walk.indexOf(x); if (i < 0) { walk = list.slice().sort((a, b) => kmBetween([x.lon, x.lat], [a.lon, a.lat]) - kmBetween([x.lon, x.lat], [b.lon, b.lat])).filter((y) => y !== x).slice(0, 40); walk.unshift(x); i = 0; }
    const go = (y) => () => { if (cameFrom && cameFrom[0] === "#") viaLine = cameFrom; open(y.i); }; lowArrows(i ? go(walk[i - 1]) : null, i < walk.length - 1 ? go(walk[i + 1]) : null, true);
  }
  function openSimple(kind, x, eyebrow, text, link, keep) {
    const down = isLow() && !/^(haunt1|anc1)$/.test(kind);
    st.view = kind; st.cur = x.i; history.replaceState(null, "", location.pathname + location.search); const from = cameFrom = viaLine; viaLine = null; onShape = !!from && from[0] === "#";
    head.innerHTML = "<span><b>" + esc(x.n) + "</b><small>" + eyebrow + "</small></span>";
    const w = el("div", "detail"), top = el("div", "d-top", backTo(from ? fromName(from) : sentBy ? sentBy[0] : cardBack ? "Map" : "List") + (keep && window.Trips ? '<span><button type="button" class="ic fav" data-a="fav" aria-pressed="' + Trips.isFav(keep) + '" aria-label="Favourite">' + Trips.MARK + "</button></span>" : ""));
    top.firstChild.addEventListener("click", () => { spot(null); if (from) fromGo(from); else if (sentBy) goBack(); else if (cardBack && curThing()) openCard(curThing()); else renderList(); }); w.appendChild(top); fitBack(top);
    const near = P.map((p) => [kmBetween([x.lon, x.lat], [p.lon, p.lat]), p]).sort((a, b) => a[0] - b[0]).slice(0, 3);
    const c = el("div", null, text + onLines(x.id) + '<h3>Nearby</h3><div class="near">' + near.map((n) => '<button type="button" data-go="' + n[1].id + '"><span>' + esc(n[1].n) + "</span><small>" + miles(n[0]) + "</small></button>").join("") + "</div>" + (link ? '<p class="golink"><a class="out" href="' + esc(link) + '" target="_blank" rel="noopener">Read more about it</a></p>' : "") + gos((keep && window.Trips ? TRIPLINK + ICON.trip + "Add to a road trip</button></p>" : "") + goTo(x)) + Entry.ask(x));
    const pi = c.querySelector(".d-img img"); if (pi) { const ok = () => pi.classList.remove("in"); if (pi.complete && pi.naturalWidth) ok(); else pi.addEventListener("load", ok); }
    c.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => { spot(null); openPlace(b.dataset.go); })); c.querySelectorAll("[data-ley]").forEach((b) => b.addEventListener("click", () => { spot(null); openLey(b.dataset.ley); })); w.appendChild(c);
    if (keep && window.Trips) { tripButton(c, keep); favButton(top, keep); }
    body.textContent = ""; body.appendChild(w); body.scrollTop = 0; if (snap === "peek" || (isLow() && !down)) setSnap("half"); highlight(null, null); spot(x);
    if (down) { if (!inView([x.lon, x.lat])) map.easeTo({ center: [x.lon, x.lat], offset: offs(), duration: 600 }); }
    else if (stay !== x) map.easeTo({ center: [x.lon, x.lat], zoom: Math.max(map.getZoom(), clear_(x, 64, kind === "hollow1" ? 14 : 10)), offset: offs(), duration: 600 });
  }
  /* the one that's open has its name over it, and a ring where it is. James, 29 December 2026, with the Theatre lost in the middle of London: "I have no way of telling where this location is at this level of zoom". Its own small label often had no room, and at one zoom for everywhere the lights of a city run into each other */
  let pinned = null; function pin_(x) { if (pinned) { pinned.remove(); pinned = null; } if (window.__map) { hot_(null); if (window.__map.getLayer("room")) window.__map.setLayoutProperty("room", "visibility", "none"); } if (window.__map) for (const l of ["pins-l", "ghosts-l", "anc-l", "hollow-l"]) if (window.__map.getLayer(l)) window.__map.setFilter(l, x ? ["!=", ["get", "n"], x.n] : null); if (!x || !window.maplibregl || !window.__map) return; const e = el("div", "herepin", "<b>" + esc(x.n) + "</b><i></i><u></u>"); e.setAttribute("aria-hidden", "true"); pinned = new maplibregl.Marker({ element: e, anchor: "bottom" }).setLngLat([x.lon, x.lat]).addTo(window.__map); const b = e.firstChild, r = document.createRange(); r.selectNodeContents(b); const w = r.getBoundingClientRect().width; if (w) b.style.width = Math.ceil(w) + 24 + "px"; /* no wider than its words when they take two lines */ room_(x, b); }
  /* the map's own names keep out from under it and its ring: an empty picture of the same size, which the map finds room for before anything else */
  let roomN = 0; function room_(x, b) {
    const m = window.__map; if (!m.getLayer("places-l")) return; const w = Math.ceil(b.offsetWidth) + 8, h = Math.ceil(b.offsetHeight) + 52, id = "room" + ++roomN;
    m.addImage(id, { width: w, height: h, data: new Uint8Array(w * h * 4) }); const d = fc([{ type: "Feature", geometry: { type: "Point", coordinates: [x.lon, x.lat] }, properties: {} }]);
    if (m.getSource("room")) { m.getSource("room").setData(d); m.setLayoutProperty("room", "icon-image", id); m.setLayoutProperty("room", "visibility", "visible"); if (m.hasImage("room" + (roomN - 1))) m.removeImage("room" + (roomN - 1)); }
    else { m.addSource("room", { type: "geojson", data: d }); m.addLayer({ id: "room", type: "symbol", source: "room", layout: { "icon-image": id, "icon-anchor": "bottom", "icon-offset": [0, 15], "icon-allow-overlap": true } }); }
    m.moveLayer("room");
  }
  /* how far to go in so that the nearest other light stands clear of it by that many dots. In the country that's no closer than it was */
  function clear_(x, dots, least) { let m = 1e9; for (const L of [P, H, A || []]) for (const q of L) { if (q === x) continue; const d = kmBetween([x.lon, x.lat], [q.lon, q.lat]); if (d > 0.04 && d < m) m = d; } return Math.max(least, Math.min(15, Math.log2(dots * 40075 * Math.cos(x.lat * Math.PI / 180) / (512 * m)))); }
  const spot = (x) => { pin_(x); if (lights) lights.spot(x); const src = map.getSource("spot"); if (src) src.setData(fc(x ? [{ type: "Feature", geometry: { type: "Point", coordinates: [x.lon, x.lat] }, properties: {} }] : [])); };
  function slug(n) { return n.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  /* an old engraving or photograph of it, where there is one */
  const newPic = (a) => a.im ? Entry.photo(a) : "", oldPic = (a) => a.et ? '<figure class="ex"><img loading="lazy" src="img/' + a.et.f + '.jpg" width="' + a.et.w + '" height="' + a.et.h + '" style="height:auto" alt=""><figcaption>' + esc(a.et.cap) + ". " + esc(a.et.by.charAt(0).toUpperCase() + a.et.by.slice(1)) + (a.et.when ? ", " + esc(a.et.when) : "") + '. From <a href="' + esc(a.et.u) + '" rel="noopener">' + esc(a.et.book) + "</a></figcaption></figure>" : "";
  function openHaunt(i) { const h = H[i]; openSimple("haunt1", h, "Haunting", newPic(h) + (h.d ? '<p class="pl">' + esc(h.d.charAt(0).toUpperCase() + h.d.slice(1)) + "</p>" : "") + (h.t ? "<p>" + esc(h.t) + "</p>" : "") + Entry.rest(h) + oldPic(h), h.u, h.id); history.replaceState(null, "", "#s-" + h.id); walkArrows(h, H, openHaunt); }
  let CF = [], CC = [];
  /* the hollow ways that have a name: content/holloways.json. James, 29 December 2026: "Also could we have a hollow ways layer on the map? It could explain what they are first" */
  let HW = []; const HOLLOW = "A hollow way is a lane that has sunk. Feet, hooves and cartwheels went along it for so many hundreds of years that they wore it down into the ground, and in some of them the fields are higher than your head. The name comes from the Old English for a sunken road.";
  function openHollow(i) { const x = HW[i]; openSimple("hollow1", x, esc(x.pl), (x.im ? Entry.photo({ n: x.n, story: 1, im: Object.assign({}, x.im, { a: x.im.alt }) }) : "") + '<p class="tag">' + esc(x.tag) + "</p>" + x.text.map((t) => "<p>" + esc(t) + "</p>").join("") + '<details class="whatis"><summary>What a hollow way is</summary><p>' + HOLLOW + "</p></details>" + (x.visit ? "<h3>Visiting</h3><p>" + esc(x.visit) + "</p>" : "") + '<p class="srcs">Sources: ' + x.src.map((s) => '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + "</a>").join(", ") + "</p>", null); history.replaceState(null, "", "#w-" + x.id); hot_(x.id); walkArrows(x, HW, openHollow); }
  const hot_ = (id) => { if (map.getLayer("hollow-hot")) map.setFilter("hollow-hot", ["==", ["get", "id"], id || ""]); };
  function openCropStory(i) { const c = CF[i]; openSimple("crop1", c, "Crop circle &middot; " + esc(c.when), '<p class="pl">' + esc(c.cty) + "</p><p>" + esc(c.t) + "</p>", c.u); walkArrows(c, CF, openCropStory); }
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], num = (n) => NUM[n] || String(n), Cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const SITE = { "www.cropcircleconnector.com": "Crop Circle Connector", "www.cropcirclearchives.co.uk": "The Crop Circle Archives", "temporarytemples.co.uk": "Temporary Temples" };
  const years = (c) => { const y = c.d.map((x) => +x[0].slice(-4)); return [Math.min(...y), Math.max(...y)]; };
  const cropLine = (c) => { const [a, b] = years(c); return c.d.length === 1 ? c.d[0][0] : c.d.length + " between " + a + " and " + b; };
  /* The archives' own pages are the thing worth seeing: each one is a card, with what is on it. */
  function openCrop(i) {
    const c = CC[i], n = c.d.length, [a, b] = years(c);
    const say = n === 1 ? "" : "<p>" + Cap(num(n)) + " crop circles have been reported here" + (a === b ? ", all in " + a : ", between " + a + " and " + b) + ".</p>";
    openSimple("crop2", c, esc(c.cty) + " &middot; " + (n === 1 ? "crop circle" : n + " crop circles"), say + '<ul class="cards">' + c.d.map((x) => { let h = ""; try { h = SITE[new URL(x[1]).hostname] || ""; } catch (e) {} const t = "<b>" + esc(x[0]) + "</b><small>" + (h ? (x[2] ? "Photographs" : "Page") + " at " + h : "No page for this one") + "</small>"; return "<li>" + (h ? '<a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + t + '<i aria-hidden="true">&rarr;</i></a>' : "<span>" + t + "</span>") + "</li>"; }).join("") + "</ul>" + (c.field ? "" : '<p class="pl">The light is on the village. The field was close by.</p>'));
    history.replaceState(null, "", "#c-" + c.lon + "," + c.lat); walkArrows(c, CC, openCrop);
  }

  function openAncient(i) {
    const a = A[i], old = oldPic(a);
    openSimple("anc1", a, ANC[a.g] + ", " + esc(a.pl), newPic(a) + "<p>" + esc(a.s) + "</p>" + Entry.rest(a) + old, a.w, a.id); history.replaceState(null, "", "#a-" + a.id); walkArrows(a, A, openAncient);
  }
  function openLey(id, fromHash) {
    const l = leyById[id]; if (!l) return; const down = isLow(); st.view = "ley"; st.cur = id; viaLine = null;
    if (!fromHash) history.replaceState(null, "", "#l-" + id);
    const i = L.indexOf(l);
    head.innerHTML = '<span><b>' + esc(l.n) + '</b><small>' + LEYKIND[l.k] + " &middot; " + miles(l.km) + "</small></span>"; lowArrows(() => openLey(L[(i - 1 + L.length) % L.length].id), () => openLey(L[(i + 1) % L.length].id));
    const w = el("div", "detail");
    w.appendChild(detailTop(() => openLey(L[(i - 1 + L.length) % L.length].id), () => openLey(L[(i + 1) % L.length].id), () => share(l.n, l.note), window.Trips && Trips.lineId(id)));
    /* a place on the line that is also on the map can be opened: it has to be close by and share its name */
    const spotOf = (n, q) => { if (!q || /^West /.test(n)) return null; const w = plainText(n).split(/[^a-z0-9]+/).filter((x) => x.length > 3 && !/^(church|castle|hill|stone|stones|standing|circle|camp|barrow|with|near|abbey|priory|village|down|north|south|east|west|long|london|bridge|york|leicester|gloucester|cathedral)$/.test(x)); let best = null, bd = 1.2; const see = (x, go) => { const d = kmBetween(q, [x.lon, x.lat]); if (d < bd && w.some((k) => plainText(x.n).split(/[^a-z0-9]+/).includes(k))) { bd = d; best = go; best.id = x.id; } }; P.forEach((x) => see(x, () => openPlace(x.id))); A.forEach((x) => see(x, () => openAncient(x.i))); H.forEach((x) => see(x, () => openHaunt(x.i))); return best; };
    const stops = l.m.map((n, i) => (l.m.length === l.ll.length ? spotOf(n, l.ll[i]) : null));
    /* what stands on it that is not already named as one of its places: worked out by tools/lines.py every time the site is built */
    const named = new Set(stops.filter(Boolean).map((f) => f.id)), also = (l.on || []).filter((o) => !named.has(o[1])), goOn = (o) => o[0] === "p" ? openPlace(o[1]) : o[0] === "a" ? (A.find((x) => x.id === o[1]) || {}).i != null && openAncient(A.find((x) => x.id === o[1]).i) : openHaunt(H.find((x) => x.id === o[1]).i);
    let h = (l.im ? Entry.photo({ im: l.im, n: l.n }) : "") + '<div class="eyebrow">' + LEYKIND[l.k] + '</div><h2>' + esc(l.n) + '</h2><p class="pl">' + esc(l.who) + (l.y > 0 ? ", " + l.y : "") + '</p><p class="tag">' + esc(l.note) + "</p>" + (l.story || []).map((t) => "<p>" + esc(t) + "</p>").join("");
    h += '<div class="acts"><button type="button" class="warm" data-a="zoom">Show the whole line</button><button type="button" data-a="share">Share</button></div>';
    h += "<h3>" + (l.k === "road" ? "Where the road goes" : l.k === "path" ? "Where the path goes" : l.k === "sky" ? "Where the line goes" : "Places on the line") + "</h3><ol>" + l.m.map((m, i) => "<li>" + (stops[i] ? '<button type="button" class="lk" data-stop="' + i + '">' + esc(m) + "</button>" : esc(m)) + "</li>").join("") + "</ol>";
    /* each with its picture and its line, as in the list, so that a road or a ley can be followed from one thing to the next */
    const thing = (o) => o[0] === "p" ? byId[o[1]] : o[0] === "a" ? A.find((x) => x.id === o[1]) : H.find((x) => x.id === o[1]);
    const onRow = (o, i) => { const x = thing(o); if (!x) return ""; const pc = x.im ? x.im.f + "_t" : x.et ? x.et.f : "", sub = o[0] === "p" ? x.tag : o[0] === "h" ? x.t : (x.s || "").split(". ")[0] + "."; return '<li><button type="button" class="row" data-on="' + i + '">' + (pc ? '<span class="ph"><img loading="lazy" src="img/' + pc + '.jpg"' + (window.Trips ? Trips.at(x.im) : "") + ' alt=""></span>' : "") + "<span><b>" + esc(x.n) + '</b><span class="pl">' + esc(x.pl || "") + '</span><span class="tg">' + esc(sub) + "</span></span></button></li>"; };
    const rows = also.map(onRow).join("");   /* the old stones arrive a moment after the rest; the panel is drawn again when they do */
    if (rows) h += "<h3>" + (l.k === "road" ? "On or beside this road" : l.k === "path" ? "On this path" : named.size ? "Also on this line" : "On this line") + '</h3><ul class="rows onl">' + rows + "</ul>";
    if (WHAT[l.k]) h += '<details class="what"><summary>' + ASK[l.k] + "</summary><div><p>" + WHAT[l.k] + '</p><p><a href="patterns.html#leys">More about ley lines</a></p></div></details>';
    h += "<h3>" + (l.more ? "Read more" : "Source") + '</h3><ul class="links">' + [l.src].concat(l.more || []).map((x) => "<li>" + (x[1] ? '<a href="' + esc(x[1]) + '" rel="noopener">' + esc(x[0]) + "</a>" : esc(x[0])) + "</li>").join("") + "</ul>";
    const c = el("div", null, h); w.appendChild(c);
    c.querySelectorAll("[data-stop]").forEach((b) => b.addEventListener("click", () => { viaLine = id; stops[+b.dataset.stop](); viaLine = null; }));
    c.querySelectorAll("[data-on]").forEach((b) => b.addEventListener("click", () => { viaLine = id; goOn(also[+b.dataset.on]); viaLine = null; }));
    { const pic = c.querySelector(".d-img img"); if (pic) { const ok = () => pic.classList.remove("in"); if (pic.complete && pic.naturalWidth) ok(); else pic.addEventListener("load", ok); } }
    c.querySelector('[data-a="zoom"]').addEventListener("click", () => { if (!wide()) setSnap("slim"); fitLey(l); }); c.querySelector('[data-a="share"]').addEventListener("click", () => share(l.n, l.note));
    body.textContent = ""; body.appendChild(w); body.scrollTop = 0;
    if (snap !== "half") setSnap(down ? "slim" : "half");
    { const kk = isRoad(l) ? "road" : "ley"; if (!want(kk)) setKinds([...st.on, kk]); } if (st.heat) setHeat(false);
    highlight(null, id); fitLey(l);
  }
  function fitLey(l) { const b = new maplibregl.LngLatBounds(); l.ll.forEach((q) => b.extend(q)); map.fitBounds(b, { padding: padding(), maxZoom: 14, duration: 800 }); }
  async function share(title, text) {
    const url = location.href;
    try { if (navigator.share) { await navigator.share({ title: title + " | The Haunted Isles", text, url }); return; } await navigator.clipboard.writeText(url); toast("Link copied"); } catch (e) { /* cancelled */ }
  }
  function toast(msg, ms, more) { const t = el("div", "toast", esc(msg) + (more || "")); t.setAttribute("role", "status"); document.body.appendChild(t); setTimeout(() => t.remove(), ms || 3600); }

  /* ---------- map layers ---------- */
  const fc = (features) => ({ type: "FeatureCollection", features });
  const circlePoly = (c, km, n = 72) => { const pts = []; for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * Math.PI; pts.push([c[0] + (km / (111.2 * Math.cos(c[1] * Math.PI / 180))) * Math.cos(a), c[1] + (km / 111.2) * Math.sin(a)]); } return pts; };
  let lights = null, early = false, shapes = null, onShape = false; /* onShape: what is being opened came from a shape, which stays faintly on the map behind it */
  let named = ""; /* the one whose name is over it already */
  function highlight(pid, lid) {
    if (shapes && lid !== "-") { shapes.off(onShape); onShape = false; if (document.body.classList.contains("geo-on")) { document.body.classList.remove("geo-on"); layerVis(); } }
    if (lights) lights.select(pid, lid); pin_(pid ? byId[pid] : null); named = pid || ""; if (map.getLayer("places-l")) placeFilter();
    if (!map.getLayer("places-sel")) return;
    map.setFilter("places-sel", ["==", ["get", "id"], pid || ""]); map.setFilter("ley-hot", ["==", ["get", "id"], lid || ""]); map.setFilter("ley-pts", ["==", ["get", "ley"], lid || ""]); map.setFilter("ley-pts-l", ["==", ["get", "ley"], lid || ""]);
  }
  function placeFilter() {
    const on = ["haunt", "folk", "stones", "strange"].filter(want), f = ["in", ["get", "k"], ["literal", on]];
    map.setFilter("places", f); map.setFilter("places-l", named ? ["all", f, ["!=", ["get", "id"], named]] : f);
    /* Heat map view: the markers step aside until you are close enough to want them. */
    for (const id of ["places", "pins"]) map.setLayerZoomRange(id, st.heat ? 8.4 : 0, 24);
    for (const id of ["places-l", "pins-l"]) map.setLayerZoomRange(id, st.heat ? 9.4 : id === "pins-l" ? 9.6 : 6.2, 24);
    /* the icons for tonight are drawn by js/night.js, over the map. Each one shows only while its own kind of place does */
    window.HI_SHOWN = (id) => !byId[id] || want(byId[id].k);
    layerVis();
  }
  function layerVis() {
    const v = (on) => (on ? "visible" : "none");
    map.setLayoutProperty("haunts", "visibility", v(false)); map.setLayoutProperty("heatview", "visibility", v(st.heat));
    for (const id of ["pins", "pins-l", "ghosts", "ghosts-l"]) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", v(want("haunt")));
    for (const id of ["anc", "anc-l"]) map.setLayoutProperty(id, "visibility", v(!st.heat && want("stones")));
    for (const id of ["leys", "leys-built", "leys-hit", "ley-hot", "ley-pts", "ley-pts-l"]) map.setLayoutProperty(id, "visibility", v(!st.heat && (want("ley") || want("road"))));
    if (map.getLayer("leys-hit")) map.setFilter("leys-hit", want("ley") && want("road") ? null : want("road") ? ["in", ["get", "k"], ["literal", ["road", "path"]]] : ["!", ["in", ["get", "k"], ["literal", ["road", "path"]]]]);
    map.setLayoutProperty("witches", "visibility", v(!st.heat && want("witch")));
    /* with a shape open, only the names that belong to it are written on the map */
    const geo = st.view === "shape"; map.setLayoutProperty("places-l", "visibility", v(!geo)); if (geo) for (const id of ["pins-l", "anc-l"]) map.setLayoutProperty(id, "visibility", "none");
    for (const id of ["crop", "crop-l", "crops", "crops-l", "cropf", "cropf-l"]) map.setLayoutProperty(id, "visibility", v(!st.heat && want("crop") && !geo));
    for (const id of ["hollow-glow", "hollow-line", "hollow-hot", "hollow", "hollow-l"]) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", v(!st.heat && want("hollow") && !geo));
  }
  /* as soon as the map can take markers, not when the last tile has landed */
  map.once("style.load", () => {
    /* Hide everything beyond Britain and Ireland: a sea-coloured mask with a hole around the islands. */
    const HOLE = [[-11.8, 49.2], [-6, 49.45], [-3.2, 49.85], [-1, 50.15], [0.4, 50.4], [1.3, 50.8], [1.58, 51.03], [2.0, 51.4], [2.7, 52.6], [2.2, 55], [0.5, 58.5], [0.5, 61.4], [-9.5, 61.4], [-14.5, 58], [-12.5, 52], [-11.8, 49.2]];
    map.addSource("mask", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]], ISLE ? ISLE.hole : HOLE] } } });
    map.addLayer({ id: "mask", type: "fill", source: "mask", paint: { "fill-color": "#04080b", "fill-antialias": false } });
    map.addSource("haunts", { type: "geojson", data: fc(G.glow.map((h) => ({ type: "Feature", geometry: { type: "Point", coordinates: h }, properties: {} }))) });
    map.addSource("witches", { type: "geojson", data: fc(G.witches.map((w) => ({ type: "Feature", geometry: { type: "Point", coordinates: [w[0], w[1]] }, properties: { n: w[2], pl: w[3] } }))) });
    map.addSource("leys", { type: "geojson", data: fc(L.map((l) => ({ type: "Feature", geometry: { type: "LineString", coordinates: l.ll }, properties: { id: l.id, k: l.k, n: l.n } }))) });
    map.addSource("leypts", { type: "geojson", data: fc(L.flatMap((l) => l.ll.map((q, i) => ({ type: "Feature", geometry: { type: "Point", coordinates: q }, properties: { ley: l.id, n: l.m[i] } })))) });
    map.addSource("crop", { type: "geojson", data: fc([{ type: "Feature", geometry: { type: "LineString", coordinates: circlePoly(G.crop, 22) }, properties: { n: "crop circle country" } }]) });
    map.addSource("places", { type: "geojson", data: fc(P.map((p) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lon, p.lat] }, properties: { id: p.id, k: p.k, n: p.n } }))) });

    map.addLayer({ id: "haunts", type: "heatmap", source: "haunts", maxzoom: 12, paint: {
      "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 4, 16, 8, 38, 11, 60], "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 4, 0.55, 9, 1],
      "heatmap-color": ["interpolate", ["linear"], ["heatmap-density"], 0, "rgba(169,216,210,0)", 0.25, "rgba(169,216,210,0.16)", 0.6, "rgba(169,216,210,0.34)", 1, "rgba(233,226,208,0.5)"],
      "heatmap-opacity": ["interpolate", ["linear"], ["zoom"], 4, 0.95, 9, 0.6, 12, 0] } });
    map.addLayer({ id: "heatview", type: "heatmap", source: "haunts", maxzoom: 13, layout: { visibility: "none" }, paint: {
      "heatmap-radius": ["interpolate", ["exponential", 1.6], ["zoom"], 4, 17, 6, 34, 8, 62, 11, 120], "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 4, 0.5, 6, 0.6, 9, 0.9],
      "heatmap-color": ["interpolate", ["linear"], ["heatmap-density"], 0, "rgba(20,60,64,0)", 0.08, "rgba(28,82,86,0.55)", 0.25, "rgba(70,140,138,0.72)", 0.45, "rgba(169,216,210,0.82)", 0.68, "rgba(226,178,92,0.9)", 0.88, "rgba(222,120,72,0.94)", 1, "rgba(255,238,206,0.98)"],
      "heatmap-opacity": ["interpolate", ["linear"], ["zoom"], 8, 0.95, 11, 0.45, 13, 0] } });
    map.addLayer({ id: "crop", type: "line", source: "crop", maxzoom: 8, paint: { "line-color": "#cfba5c", "line-width": 1.2, "line-dasharray": [1, 2], "line-opacity": 0.8 } });
    map.addLayer({ id: "crop-l", type: "symbol", source: "crop", minzoom: 6, maxzoom: 8, layout: { "symbol-placement": "line", "text-field": ["get", "n"], "text-font": FONT, "text-size": 11, "text-letter-spacing": 0.1 }, paint: { "text-color": "#cfba5c", "text-halo-color": "#0d100f", "text-halo-width": 1.2 } });
    map.addLayer({ id: "witches", type: "circle", source: "witches", layout: { visibility: "none" }, paint: { "circle-color": "#b99bd8", "circle-opacity": 0.6, "circle-stroke-color": "#0d100f", "circle-stroke-width": 0.5, "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, ["+", 1.2, ["*", 0.6, ["sqrt", ["get", "n"]]]], 10, ["+", 3, ["*", 1.6, ["sqrt", ["get", "n"]]]]] } });
    map.addLayer({ id: "leys", type: "line", source: "leys", filter: ["!=", ["get", "k"], "built"], paint: { "line-color": "#cfba5c", "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1.2, 10, 2.2], "line-dasharray": [3, 2.5], "line-opacity": 0.85 } });
    map.addLayer({ id: "leys-built", type: "line", source: "leys", filter: ["==", ["get", "k"], "built"], paint: { "line-color": "#e9e2d0", "line-width": 2.4 } });
    map.addLayer({ id: "ley-hot", type: "line", source: "leys", filter: ["==", ["get", "id"], ""], paint: { "line-color": "#a9d8d2", "line-width": 4 } });
    map.addLayer({ id: "leys-hit", type: "line", source: "leys", paint: { "line-color": "#000", "line-opacity": 0, "line-width": 26 } });
    map.addLayer({ id: "ley-pts", type: "circle", source: "leypts", filter: ["==", ["get", "ley"], ""], paint: { "circle-radius": 5, "circle-color": "#a9d8d2", "circle-stroke-color": "#0d100f", "circle-stroke-width": 1.5 } });
    map.addLayer({ id: "ley-pts-l", type: "symbol", source: "leypts", filter: ["==", ["get", "ley"], ""], layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 12, "text-offset": [0, -1.1], "text-anchor": "bottom" }, paint: { "text-color": "#e9e2d0", "text-halo-color": "#0d100f", "text-halo-width": 1.6 } });
    const col = ["match", ["get", "k"], "stones", "#cfba5c", "strange", "#d48f66", "folk", "#7fa9ee", "#a9d8d2"];
    const rad = ["interpolate", ["linear"], ["zoom"], 4, 4.5, 10, 10];
    map.addSource("pins", { type: "geojson", data: fc(H.map((h) => ({ type: "Feature", geometry: { type: "Point", coordinates: [h.lon, h.lat] }, properties: { i: h.i, n: h.n } }))) });
    map.addSource("anc", { type: "geojson", data: fc([]) });
    map.addSource("spot", { type: "geojson", data: fc([]) });
    map.addLayer({ id: "anc", type: "circle", source: "anc", paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 2.1, 7, 3.2, 10, 5.5, 13, 7], "circle-color": "#a3954f", "circle-opacity": 0.95, "circle-stroke-color": "#0d100f", "circle-stroke-width": 0.8 } });
    map.addLayer({ id: "anc-l", type: "symbol", source: "anc", minzoom: 9.6, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 10.5, "text-offset": [0, 0.8], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#a89c62", "text-halo-color": "#0d100f", "text-halo-width": 1.3 } });
    map.addLayer({ id: "pins", type: "circle", source: "pins", paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 2.1, 5.2, 2.6, 10, 6], "circle-color": "#14201e", "circle-stroke-color": "#a9d8d2", "circle-stroke-width": 1.6 } });
    map.addLayer({ id: "pins-l", type: "symbol", source: "pins", minzoom: 9.6, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 11, "text-offset": [0, 0.9], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#b9d3cf", "text-halo-color": "#0d100f", "text-halo-width": 1.4 } });
    map.addSource("crops", { type: "geojson", data: fc([]) }); map.addSource("cropf", { type: "geojson", data: fc([]) });
    map.addLayer({ id: "crops", type: "circle", source: "crops", paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 1.4, 7, ["+", 1.5, ["*", 0.5, ["sqrt", ["get", "c"]]]], 11, ["+", 4, ["*", 1.4, ["sqrt", ["get", "c"]]]]], "circle-color": "rgba(224,190,84,.12)", "circle-stroke-color": "#e0be54", "circle-stroke-width": 1.3, "circle-stroke-opacity": ["interpolate", ["linear"], ["zoom"], 4, 0.5, 9, 0.95] } });
    map.addLayer({ id: "crops-l", type: "symbol", source: "crops", minzoom: 11, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 10.5, "text-offset": [0, 0.9], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#d3b862", "text-halo-color": "#0d100f", "text-halo-width": 1.3 } });
    map.addLayer({ id: "cropf", type: "circle", source: "cropf", paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 2.6, 6.2, 3.5, 11, 9], "circle-color": "rgba(224,190,84,.35)", "circle-stroke-color": "#f0d27a", "circle-stroke-width": 2 } });
    map.addLayer({ id: "cropf-l", type: "symbol", source: "cropf", minzoom: 8.6, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 11.5, "text-offset": [0, 1], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#f0d27a", "text-halo-color": "#0d100f", "text-halo-width": 1.5 } });
    (ISLE ? Promise.reject() : Get("data/crops.json")).then((d) => {
      CF = d.f.map((x, i) => ({ i, lon: x[0], lat: x[1], n: x[2], cty: x[3], when: x[4], t: x[5], u: x[6] })); CC = d.c.map((x, i) => ({ i, lon: x[0], lat: x[1], n: x[2], cty: x[3], field: x[4], d: x[5] }));
      const pts = (a) => fc(a.map((x) => ({ type: "Feature", geometry: { type: "Point", coordinates: [x.lon, x.lat] }, properties: { i: x.i, n: x.n, c: x.d ? x.d.length : 1 } })));
      map.getSource("crops").setData(pts(CC)); map.getSource("cropf").setData(pts(CF)); if (lights) { lights.add("crop", "crop", CC.map((x) => ({ lon: x.lon, lat: x.lat, w: x.d.length }))); lights.add("cropf", "crop", CF); } if (location.hash.startsWith("#c-")) route();
    }).catch(() => {});
    (ISLE ? Promise.reject() : Promise.all([Get("data/holloways.json"), Get("data/hollow-lanes.json").catch(() => [])])).then(([a, b]) => a.concat(b)).then((d) => {   /* the second file is the lanes that were only measured: s, and no story yet */
      HW = d.map((x, i) => Object.assign(x, { i, lon: x.ll[x.ll.length >> 1][0], lat: x.ll[x.ll.length >> 1][1] })); const line = (x) => ({ type: "Feature", geometry: { type: "LineString", coordinates: x.ll }, properties: { id: x.id } }), under = map.getLayer("places") ? "places" : undefined;
      map.addSource("hollow-lines", { type: "geojson", data: fc(HW.map(line)) }); map.addSource("hollow", { type: "geojson", data: fc(HW.map((x) => ({ type: "Feature", geometry: { type: "Point", coordinates: [x.lon, x.lat] }, properties: { i: x.i, n: x.n } }))) });
      const L = { "line-cap": "round", "line-join": "round" }; map.addLayer({ id: "hollow-glow", type: "line", source: "hollow-lines", minzoom: 10, layout: L, paint: { "line-color": "#b2e8ce", "line-width": ["interpolate", ["linear"], ["zoom"], 11, 8, 16, 26], "line-blur": ["interpolate", ["linear"], ["zoom"], 11, 8, 16, 24], "line-opacity": 0.5 } }, under); map.addLayer({ id: "hollow-line", type: "line", source: "hollow-lines", minzoom: 10, layout: L, paint: { "line-color": "#dff7ea", "line-width": ["interpolate", ["linear"], ["zoom"], 11, 1.6, 16, 4], "line-blur": 1.6, "line-opacity": 0.85 } }, under); map.addLayer({ id: "hollow-hot", type: "line", source: "hollow-lines", layout: L, filter: ["==", ["get", "id"], ""], paint: { "line-color": "#fff6e2", "line-width": 4, "line-blur": 2 } }, under);
      map.addLayer({ id: "hollow", type: "circle", source: "hollow", paint: { "circle-radius": 9, "circle-opacity": 0 } }); map.addLayer({ id: "hollow-l", type: "symbol", source: "hollow", minzoom: 8.6, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 11.5, "text-offset": [0, 1], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#c9ecdb", "text-halo-color": "#0d100f", "text-halo-width": 1.5 } });
      map.on("mouseenter", "hollow", () => (map.getCanvas().style.cursor = "pointer")); map.on("mouseleave", "hollow", () => (map.getCanvas().style.cursor = "")); if (lights) lights.add("hollow", "hollow", HW); layerVis(); if (location.hash.startsWith("#w-")) route(); else if (st.view === "list" && only("hollow")) renderList();
    }).catch(() => {});
    map.addLayer({ id: "spot", type: "circle", source: "spot", paint: { "circle-radius": 14, "circle-color": "rgba(233,226,208,.15)", "circle-stroke-color": "#e9e2d0", "circle-stroke-width": 2 } });
    if (!ISLE) Get("data/ancient.json").then((d) => { A = d.map((a, i) => ({ i, lon: a[0], lat: a[1], n: a[2], g: a[3], s: a[4], w: a[5], id: a[6], pl: a[7], et: a[8], im: a[9] })); map.getSource("anc").setData(fc(A.map((a) => ({ type: "Feature", geometry: { type: "Point", coordinates: [a.lon, a.lat] }, properties: { i: a.i, n: a.n } })))); if (lights) lights.add("anc", "stones", A); if (!location.hash.startsWith("#a-") || !route()) { if (st.view === "list") renderList(); else if (st.view === "shape") shapes.again(); else if (st.view === "ley") { const y = body.scrollTop; openLey(st.cur, true); body.scrollTop = y; } } }).catch(() => {});
    map.addLayer({ id: "places-sel", type: "circle", source: "places", filter: ["==", ["get", "id"], ""], paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 11, 10, 17], "circle-color": "rgba(233,226,208,.18)", "circle-stroke-color": "#e9e2d0", "circle-stroke-width": 2 } });
    map.addLayer({ id: "places", type: "circle", source: "places", paint: { "circle-radius": rad, "circle-color": col, "circle-stroke-color": "#0d100f", "circle-stroke-width": 1.5 } });
    map.addLayer({ id: "places-l", type: "symbol", source: "places", minzoom: 6.2, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 12, "text-offset": [0, 1.2], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#e9e2d0", "text-halo-color": "#0d100f", "text-halo-width": 1.6 } });
    if (GHOSTS.length) { map.addSource("ghosts", { type: "geojson", data: fc(GHOSTS.map((g) => ({ type: "Feature", geometry: { type: "Point", coordinates: [g.lon, g.lat] }, properties: { key: g.key, n: g.n, k: "haunt" } }))) }); map.addLayer({ id: "ghosts", type: "circle", source: "ghosts", minzoom: 13, paint: { "circle-radius": 14, "circle-opacity": 0 } });
      map.addLayer({ id: "ghosts-l", type: "symbol", source: "ghosts", minzoom: 13, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 12, "text-offset": [0, 1.2], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#cfe6e1", "text-halo-color": "#0d100f", "text-halo-width": 1.6 } }); }

    /* The markers people see are drawn by js/light.js. These stay so that they can be tapped. */
    for (const id of ["witches", "anc", "pins", "crops", "cropf", "spot", "places-sel", "places"]) { map.setPaintProperty(id, "circle-opacity", 0); map.setPaintProperty(id, "circle-stroke-opacity", 0); }
    for (const id of ["leys", "leys-built", "ley-hot"]) map.setPaintProperty(id, "line-opacity", 0);
    map.setPaintProperty("crop", "line-opacity", 0.25); map.setPaintProperty("crop", "line-blur", 1.5);
    const up = () => !st.heat || map.getZoom() > 8.4;
    lights = Light(map, { covered: () => !wide() && snap === "full", shapes: (c, P, v) => shapes && shapes.draw(c, P, Object.assign(v, { view: st.view, on: !st.heat && want("geo"), picked: st.on.has("geo"), only: only("geo") || (st.on.has("geo") && lined()), ley: want("ley") })), see: () => st.view === "shape" ? { place: true, haunt: true, folk: true, stones: true, strange: true, quiet: 0.3, ley: want("ley"), road: want("road"), tint: false, glow: st.look.mist } : ({ place: up(), haunt: want("haunt"), stones: want("stones"), strange: want("strange"), folk: want("folk"), pin: up() && want("haunt"), anc: !st.heat && want("stones"), crop: !st.heat && want("crop"), cropf: !st.heat && want("crop"), hollow: !st.heat && want("hollow"), witch: !st.heat && want("witch"), ley: !st.heat && want("ley"), road: !st.heat && want("road"), tint: st.on.size > 0, leyOnly: st.on.size > 0 && lined(), glow: !st.heat && st.look.mist, cropOnly: st.on.has("crop"), witchOnly: st.on.has("witch") }) });
    if (location.hash.length > 3 || $("#still")) lights.ready();
    /* the picture of the isles goes when the map is all there, or as soon as somebody does anything with it */
    { const s = $("#still"); if (s) { let gone = false; const off = () => { if (gone) return; gone = true; clearTimeout(cap); s.classList.add("off"); document.documentElement.classList.remove("still"); setTimeout(() => s.remove(), 1000); }, cap = setTimeout(off, 12000); map.once("idle", off); map.on("movestart", (e) => { if (e.originalEvent) off(); }); for (const e of ["wheel", "click", "input", "hashchange"]) addEventListener(e, off, { capture: true, passive: true, once: true }); } }
    lights.add("place", null, P); lights.add("pin", "haunt", H); if (GHOSTS.length) lights.add("ghost", "haunt", GHOSTS); lights.add("witch", "witch", G.witches.map((w) => ({ lon: w[0], lat: w[1], w: w[2] }))); lights.lines(L);
    if (HW.length) lights.add("hollow", "hollow", HW); if (A.length) lights.add("anc", "stones", A); if (CC.length) { lights.add("crop", "crop", CC.map((x) => ({ lon: x.lon, lat: x.lat, w: x.d.length }))); lights.add("cropf", "crop", CF); }
    map.on("click", (e) => {
      const pad = 14, box = [[e.point.x - pad, e.point.y - pad], [e.point.x + pad, e.point.y + pad]];
      if (st.view === "shape") { shapes.tap(e.point); return; }
      const gf = map.getLayer("ghosts") ? map.queryRenderedFeatures(box, { layers: ["ghosts"] }) : []; if (gf.length) { openGhost(ghostAt(gf[0].properties.key)); return; }
      const pf = map.queryRenderedFeatures(box, { layers: ["places"] });
      if (pf.length) { let best = pf[0], bd = 1e9; for (const f of pf) { const q = map.project(f.geometry.coordinates), d = Math.hypot(q.x - e.point.x, q.y - e.point.y); if (d < bd) { bd = d; best = f; } } if (wide()) openPlace(best.properties.id); else openCard({ t: "p", x: byId[best.properties.id] }); return; }
      const near = (layer) => { const f = map.queryRenderedFeatures(box, { layers: [layer] }); let best = null, bd = 1e9; for (const x of f) { const q = map.project(x.geometry.coordinates), d = Math.hypot(q.x - e.point.x, q.y - e.point.y); if (d < bd) { bd = d; best = x; } } return best; };
      const hf = near("pins"); if (hf) { if (wide()) openHaunt(hf.properties.i); else openCard({ t: "h", x: H[hf.properties.i] }); return; }
      const near2 = (l) => (map.getLayer(l) ? near(l) : null);
      const hw_ = near2("hollow"); if (hw_) { openHollow(hw_.properties.i); return; }
      const ff = near2("cropf"); if (ff) { openCropStory(ff.properties.i); return; }
      const af0 = near("anc"), cf = near2("crops");
      if (cf) { const dist = (f) => { const q = map.project(f.geometry.coordinates); return Math.hypot(q.x - e.point.x, q.y - e.point.y); }; if (!af0 || dist(cf) <= dist(af0)) { openCrop(cf.properties.i); return; } }
      const af = near("anc"); if (af) { if (wide()) openAncient(af.properties.i); else openCard({ t: "a", x: A[af.properties.i] }); return; }
      const lf = map.queryRenderedFeatures(e.point, { layers: ["leys-hit"] });
      if (lf.length) { openLey(lf[0].properties.id); return; }
      if (shapes && !st.heat && want("geo") && shapes.tap(e.point)) return;
      const wf = map.getLayoutProperty("witches", "visibility") === "visible" ? map.queryRenderedFeatures(box, { layers: ["witches"] }) : [];
      if (wf.length) toast(wf[0].properties.n + " accused of witchcraft, " + (wf[0].properties.pl || "this place"));
      else if (!wide() && chosen()) lower();   /* an empty bit of the map: easily done by accident, so nothing is let go of */
      else if (wide() ? st.view !== "list" : snap !== "peek") closeSheet();
    });
    for (const w of ["dragstart", "zoomstart"]) map.on(w, (e) => { if (e.originalEvent) lower(); });
    { let on = ""; map.on("mousemove", "places", (e) => { const i = e.features[0].properties.id; if (i !== on && byId[on = i]) More(byId[i]).catch(() => {}); }); }   /* a mouse over a light fetches what it says, ready for the click */
    for (const id of ["places", "ghosts", "pins", "anc", "crops", "cropf", "leys-hit"]) { map.on("mouseenter", id, () => (map.getCanvas().style.cursor = "pointer")); map.on("mouseleave", id, () => (map.getCanvas().style.cursor = "")); }
    map.on("moveend", (e) => { if (e.originalEvent && st.where === "me" && gone()) st.where = "map"; if (st.view === "list" && !(st.where === "me")) { if (snap === "peek" && !wide()) nameButton(); else renderList(); } });
    /* town names arrive with the map's own pieces, sometimes just after it has stopped */
    map.on("idle", () => { if (snap === "peek" && !wide()) nameButton(); else if (st.view === "list" && /Around here/.test(head.textContent) && town(clearView().mid)) renderList(); });
    /* Secret geometry: js/shapes.js, with what it needs from here */
    shapes = Shapes({ el, esc, map, head, body, light: () => lights.refresh(), padding, snap: setSnap, snapped: () => snap, low: isLow, lower, inView, close: closeSheet, crop: (im) => (window.Trips ? Trips.at(im) : ""), ley: (id) => leyById[id], place: (id) => byId[id], find: (t, id) => (t === "p" ? byId[id] : t === "a" ? A.find((x) => x.id === id) : H.find((x) => x.id === id)),
      sent: () => sentBy && { n: sentBy[0], go: goBack },   /* opened from Second sight, and not from the list of shapes */
      view: (id) => { if (st.heat) setHeat(false); if (!want("geo")) setKinds([...st.on, "geo"]); spot(null); if (st.cur || location.hash !== LANDED) sentBy = null; st.view = "shape"; st.cur = id; viaLine = null; highlight(null, "-"); document.body.classList.add("geo-on"); layerVis(); },
      read: (to, at, order) => { const x = to[0] === "p" ? null : (to[0] === "a" ? A : H).find((y) => y.id === to[1]); if (to[0] !== "p" && !x) return; history.pushState(null, "", "#" + (to[0] === "p" ? "p-" : to[0] === "a" ? "a-" : "s-") + to[1]); viaLine = at; st.order = order; if (to[0] === "p") openPlace(to[1], true); else if (to[0] === "a") openAncient(x.i); else openHaunt(x.i); setSnap(wide() ? "half" : "full"); } });
    if (!ISLE) Get("data/shapes.json").then((d) => { shapes.load(d); if (location.hash.startsWith("#g-")) route(); else if (st.view === "list" && (snap !== "peek" || wide())) renderList(); }).catch(() => {});
    layerVis(); placeFilter();
    /* a place opened before the map was here is left as it is being read; the map only goes to it */
    if (early) { const k = st.view === "card" ? ghostAt(st.cur) : null, x = k || (st.view === "place" ? byId[st.cur] : st.view === "haunt1" ? H[st.cur] : null); if (!x) { renderList(); return; } highlight(st.view === "place" ? st.cur : null, null); if (st.view !== "place") spot(x); map.easeTo({ center: [x.lon, x.lat], zoom: k ? 15 : clear_(x, 64, st.view === "place" ? 9 : 10), offset: offs(), duration: 0 }); return; }
    setSnap(wide() ? "half" : "peek");
    if (!first) map.fitBounds(ISLE ? ISLE.open : [[-10.6, 49.9], [1.9, 59.2]], { padding: wide() ? padding() : { top: 120, bottom: 76, left: 10, right: 10 }, duration: 0 });
    route() || renderList();
  });

  /* ---------- controls ---------- */
  /* the row of kinds fades at the side that has more to come, and not at an end (css/app.css) */
  { const row = $("#kinds"), fade = () => { const left = row.scrollLeft, more = row.scrollWidth - row.clientWidth - left; row.style.setProperty("--fl", Math.max(0, Math.min(30, left)) + "px"); row.style.setProperty("--fr", Math.max(0, Math.min(30, more)) + "px"); }; if (row) { row.addEventListener("scroll", fade, { passive: true }); addEventListener("resize", fade); fade(); } }
  document.querySelectorAll("#kinds .chip").forEach((c) => c.addEventListener("click", () => {
    /* One tap shows just that kind. Another kind can be added to it, and tapping a lit one takes it off again. */
    const k = c.dataset.k; if (st.heat) setHeat(false); c.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); setKinds(k === "all" ? [] : st.on.has(k) ? [...st.on].filter((x) => x !== k) : [...st.on, k]); if (st.view !== "list") closeSheet(); renderList(); if (k === "hollow" && only("hollow")) setSnap("half");   /* it opens on what one is */
  }));
  $("#q").addEventListener("input", (e) => { st.q = e.target.value.trim(); if (st.q && (st.on.size || st.heat)) { setHeat(false); setKinds([]); } renderList(); getTowns(); goTown(); if (st.q && (snap === "peek" || snap === "slim")) setSnap("half"); });
  $("#q").addEventListener("focus", getTowns);
  /* the stories, to look inside them. What matches by name is there straight away, and the rest when they've come */
  let told = 0; const searching = () => { if (told) return; told = 1; Words(G).then(() => { if (st.q && st.view === "list") renderList(); }, () => { told = 0; }); }; $("#q").addEventListener("focus", searching); $("#q").addEventListener("input", searching);
  /* ---------- the search box, opened (James, 28 December 2026: "search and near me, they're similar actions"). On a phone, finding a place is one thing: touch the box, and the list of everything, Near me and the counties are under it. Nothing lies over the map for them ---------- */
  const fd = $("#finder"), qx = $("#q-x");
  function finder(open) {
    open = !!open && !wide(); if (open === !fd.hidden) return;
    if (open) { nameButton(); const t = $("#b-list").lastElementChild.textContent; $("#fd-all b").textContent = t; $("#fd-all small").textContent = /^All /.test(t) ? "A to Z" : / place|Nearest to/.test(t) ? "On this bit of the map" : "";
      const ul = $("#fd-cty"); if (!ul.childElementCount && G.cty && G.cty.length) { ul.innerHTML = G.cty.map((c) => '<li><a href="counties/' + c[0] + '/">' + esc(c[1]) + "</a></li>").join(""); $("#fd-h").hidden = false; } fd.scrollTop = 0; }
    fd.hidden = qx.hidden = !open; document.body.classList.toggle("finding", open);
  }
  $("#q").addEventListener("focus", () => { if (!$("#q").value) finder(true); });
  $("#q").addEventListener("input", () => finder(!$("#q").value && document.activeElement === $("#q")));
  const found = (go) => () => { finder(false); $("#q").blur(); go(); };
  qx.addEventListener("click", found(() => {})); $("#fd-all").addEventListener("click", found(() => $("#b-list").click())); $("#fd-near").addEventListener("click", found(() => locate()));
  addEventListener("pageshow", (e) => { if (e.persisted) finder(false); });
  const lp = $("#layers"), lb = $("#b-layers");
  const toggleLayers = (open) => { lp.hidden = !open; lb.setAttribute("aria-expanded", open); };
  lb.addEventListener("click", () => toggleLayers(lp.hidden)); $("#layers-x").addEventListener("click", () => toggleLayers(false));
  let TOWNS = [];
  lp.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "look") { setHeat(t.value === "heat"); if (st.heat) { if (st.view !== "list" || snap !== "peek") closeSheet(); if (map.getZoom() > 7.5) map.easeTo({ zoom: 6, duration: 700 }); toggleLayers(false); } }
    else if (t.id === "v-towns") { for (const id of TOWNS) if (map.getLayer(id) && !/country|state|continent/.test(id)) map.setLayoutProperty(id, "visibility", t.checked ? "visible" : "none"); }
    else if (t.id === "v-mist") { st.look.mist = t.checked; if (lights) lights.refresh(); }
    if (st.view === "list") renderList();
  });
  $("#b-list").addEventListener("click", () => {
    /* keep what was in the middle of the map in the middle of what is left when the tray comes up */
    const mid = clearView().mid; st.where = "map"; setSnap("half"); renderList(); if (!far() && !st.q) map.easeTo({ center: mid, offset: offs(), duration: 450 });
  });
  $("#sh-x").addEventListener("click", closeSheet);
  /* Where somebody is. Near me and the third button in .fabs ("Where am I") both use it, and it's asked for only when one of them is pressed (James, 1 January 2027: "ask you at point of need, not before that").
     The lantern is drawn by lantern(). Near me looks once. The button goes on looking while the map is open, so the lantern moves with them, and stops while the phone is put away. */
  const noFix = (err) => { const no = err && err.code === 1; toast(no ? "Location is switched off for this site. Turn it on for your browser in your phone's settings, then press this again. Or search for a town." : "Couldn't find where you are this time. Try again, or search for a town.", no ? 9000 : 5000); };
  const onMap = (p) => p[0] > -12 && p[0] < 3 && p[1] > 48.8 && p[1] < 61.5;
  let lamp = null, meAt = 0, meAcc = 0, looking = 0, wants = false, going = 0;
  function lantern(pos) {
    const to = [pos.coords.longitude, pos.coords.latitude]; if (!onMap(to)) { toast("You\u2019re too far away to show on this map. It only covers Britain and Ireland.", 6000); return false; }
    const was = st.me && lamp ? lamp.at : null; st.me = to; meAt = Date.now(); meAcc = pos.coords.accuracy || 0;
    if (!lamp) {
      const e = el("div", "melamp", '<u></u><b><i></i><svg viewBox="0 0 34 46" aria-hidden="true"><path d="M11 9a6 6 0 0 1 12 0"/><path class="d" d="M10 10h14l2 5H8z"/><path class="g" d="M9 15h16l2 22H7z"/><path class="d" d="M5 37h24v4H5z"/><path class="f" d="M17 20c4 4.500 5 7.500 5 10a5 5 0 0 1-10 0c0-2.500 1-5.500 5-10z"/></svg></b>');
      /* it's in a layer of its own above the lights, and not a marker in the map: everything in the map is under the lights, which washed its colour out from far off (James, 1 January 2027, 14:00) */
      const box = el("div", "melayer"); box.appendChild(e); $("#light").after(box); lamp = { e, box, at: to }; e.setAttribute("aria-label", "You are here"); e.setAttribute("role", "img"); map.on("move", stand); map.on("resize", stand); stand();
    } else {
      /* it walks from the last place to this one, and doesn't jump */
      cancelAnimationFrame(going); const t0 = performance.now(), calm = matchMedia("(prefers-reduced-motion:reduce)").matches, a = was, step = (n) => { const k = calm ? 1 : Math.min(1, (n - t0) / 1100), q = k * k * (3 - 2 * k); if (!lamp) return; lamp.at = [a[0] + (to[0] - a[0]) * q, a[1] + (to[1] - a[1]) * q]; stand(); if (k < 1) going = requestAnimationFrame(step); }; step(t0); going = requestAnimationFrame(step);
    }
    unsure(); $("#b-here").classList.add("on"); $("#b-here").setAttribute("aria-label", "Take the lantern away"); return true;
  }
  function stand() { const q = map.project(lamp.at); lamp.e.style.transform = "translate(" + q.x + "px," + q.y + "px)"; /* 30% smaller with the whole of the isles on the screen, and full size from about a county in (James, 1 January 2027, 14:24) */ lamp.e.lastChild.style.transform = "scale(" + (0.7 + 0.3 * Math.max(0, Math.min(1, (map.getZoom() - 5.4) / 3.6))).toFixed(3) + ")"; unsure(); }
  /* pressed again, it goes, and the phone stops looking (James, 1 January 2027, 14:00) */
  function dark() { wants = false; unwatch(); cancelAnimationFrame(going); if (lamp) { map.off("move", stand); map.off("resize", stand); lamp.box.remove(); } lamp = st.me = null; const b = $("#b-here"); b.classList.remove("on"); b.setAttribute("aria-label", "Where am I"); if (st.where === "me") { st.where = "map"; if (st.view === "list") renderList(); } }
  /* a faint ring for how far out the phone may be, when that's big enough to see: somebody who only shares a rough position can be miles off */
  function unsure() { const r = meAcc / (78271.5 * Math.cos(st.me[1] * Math.PI / 180) / Math.pow(2, map.getZoom())), u = lamp.e.firstChild; u.style.width = u.style.height = 2 * r + "px"; u.style.opacity = r > 46 ? 1 : 0; }
  const unwatch = () => { if (looking) navigator.geolocation.clearWatch(looking); looking = 0; };
  function watch(first) {
    unwatch(); let done = false;
    looking = navigator.geolocation.watchPosition((pos) => { if (!wants) return; if (!lantern(pos)) return dark(); if (!done) { done = true; if (first) first(); } },
      (err) => { if (err.code !== 1 && (done || st.me)) return; dark(); noFix(err); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 15000 });
  }
  $("#b-here").addEventListener("click", () => {
    const show = () => { st.where = "map"; if (!wide() && snap !== "peek" && snap !== "slim") { if (chosen()) setSnap("slim"); else closeSheet(); } const z = map.getZoom(); map.easeTo({ center: st.me, zoom: Math.max(z, 11), offset: offs(), duration: z < 8 ? 2400 : 900 }); };
    if (!navigator.geolocation) return toast("This browser can't share where you are");
    if (!map) return toast("The map is still loading. Try again in a moment");
    if (lamp) return dark(); toast("Finding you", 2500); wants = true; watch(show);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) unwatch(); else if (wants && !looking) watch(null); });
  /* going on to Second sight, it's told where they are, so the land can begin to draw while the phone is still asking (js/veil.js reads it once and throws it away). Nothing is kept at any other time */
  try { sessionStorage.removeItem("hi-here"); } catch (e) { /* no storage */ }
  document.addEventListener("click", (e) => { const a = st.me && e.target.closest && e.target.closest('a[href*="veil.html"]'); if (a) try { sessionStorage.setItem("hi-here", JSON.stringify({ la: st.me[1], lo: st.me[0], acc: meAcc, t: looking ? Date.now() : meAt })); } catch (x) { /* no storage */ } }, true);
  function locate() {
    const show = () => { st.where = "me"; const c = { center: st.me, zoom: Math.max(map.getZoom(), 9.2) }; if (snap === "peek") setSnap("half"); renderList(); map.easeTo(Object.assign(c, { offset: offs(), duration: 900 })); };
    if (st.me) return show(); if (!navigator.geolocation) return toast("This browser can't share where you are");
    toast("Finding you", 2500);
    navigator.geolocation.getCurrentPosition((pos) => { if (lantern(pos)) show(); }, noFix, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  }
  $("#b-locate").addEventListener("click", locate);
  /* a tablet turned round, or a window pulled wider: the card and the opened search box are only for a phone's width */
  matchMedia("(min-width:900px)").addEventListener("change", () => { if (!wide()) return; finder(false); if (st.view === "card") readCard(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!fd.hidden) { finder(false); $("#q").blur(); } else if (!lp.hidden) toggleLayers(false); else closeSheet(); } });

  /* ---------- deep links ---------- */
  function route() { const h = location.hash.slice(1), way = /^t-([a-z0-9]+)\/p-([a-z0-9]+)$/.exec(h);
    /* a trail from before there were themes: one of its stops opens by itself, and the trail goes to the theme that took its place */
    if (way && byId[way[2]]) { openPlace(way[2], true); return true; } if (window.WENT && WENT[h]) { location.replace(WENT[h]); return true; }
    if (h.startsWith("g-") && shapes && shapes.has()) { const g = h.slice(2).split("/"); if (shapes.open(g[0], g[1])) return true; }
    if (h.startsWith("w-")) { const x = HW.find((y) => y.id === h.slice(2)); if (x) { openHollow(x.i); return true; } }
    if (h.startsWith("k-")) { const g = ghostAt(h.slice(2)); if (g) { openGhost(g); return true; } }
    if (h.startsWith("c-")) { const x = CC.find((y) => y.lon + "," + y.lat === h.slice(2)); if (x) { openCrop(x.i); map.easeTo({ center: [x.lon, x.lat], zoom: Math.max(map.getZoom(), 10), offset: offs(), duration: 0 }); return true; } } if (h.startsWith("a-")) { const x = A.find((y) => y.id === h.slice(2)); if (x) { openAncient(x.i); return true; } } if (h.startsWith("s-")) { const x = H.find((y) => y.id === h.slice(2)); if (x) { openHaunt(x.i); return true; } } if (h.startsWith("h-")) { const x = H.find((y) => slug(y.n) === h.slice(2)); if (x) { openHaunt(x.i); return true; } } if (/^[pas]-/.test(h) && byId[h.slice(2)]) { openPlace(h.slice(2), true); return true; } if (h.startsWith("l-") && leyById[h.slice(2)]) { openLey(h.slice(2), true); return true; } return false; }
  addEventListener("hashchange", () => { if (isLow()) setSnap("half"); route() || renderList(); });
  if (first) { early = true; if (wide()) setSnap("half"); route(); }

  /* ---------- the map itself ---------- */
  const [style] = await Promise.all([styleOn, libOn]);
  if (early) await new Promise((ok) => { requestAnimationFrame(() => setTimeout(ok, 30)); setTimeout(ok, 200); });   /* the place is on the screen before the phone is given the map to draw */
  Ground(style); if (ISLE) for (const l of style.layers) if (l.id === ISLE.parts) { l.layout.visibility = "visible"; l.paint = { "line-color": "#6f9ea4", "line-opacity": 0.32, "line-width": 0.8, "line-dasharray": [3, 2] }; }   /* its prefectures, faintly, as the counties are the parts of the map here */
  TOWNS = style.layers.filter((l) => l.type === "symbol" || (l.type === "line" && !/waterway|boundary|coast/.test(l.id))).map((l) => l.id);
  map = makeMap(style); Arrow(map); map.touchZoomRotate.disableRotation(); /* and the same for an iPhone that doesn't go by touch-action */ document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false }); window.__map = map;
  /* the map's credit starts folded into its "i", so that it doesn't lie across the south coast (James's screen, 28 December) */
  { const cr = document.querySelector("#map .maplibregl-ctrl-attrib"); if (cr) { cr.classList.add("maplibregl-compact"); /* it only opens itself if it isn't marked as folded already */ cr.classList.remove("maplibregl-compact-show"); cr.removeAttribute("open"); } } later.forEach(([k, a]) => map[k](...a));

  /* once the map has settled: their favourites, and then what people open next from here, which is the Almanac (the first button on the title screen) and Places */
  /* the portal, turning on both maps */
  if (DOOR && window.Island) map.once("idle", () => { const l = document.getElementById("portallib"), p = byId[DOOR[0]]; if (!l || !p) return; const x = document.createElement("script"); x.src = l.href; x.onload = () => Portal(map, [p.lon, p.lat], OVER[0], "Portal to " + OVER[1].split(",")[0]); document.head.append(x); });
  /* the stories of where they're looking, once the map has been still for a moment: Around() in js/pics.js. Half a screen more on every side, so that a small move finds them there */
  { let wait = 0; const look = () => { clearTimeout(wait); wait = setTimeout(() => { if (map.isMoving() || map.getZoom() < 6.5) return; const b = map.getBounds(), c = map.getCenter(), w = (b.getEast() - b.getWest()) / 2, h = (b.getNorth() - b.getSouth()) / 2, L = P.filter((p) => Math.abs(p.lon - c.lng) < w * 2 && Math.abs(p.lat - c.lat) < h * 2); L.sort((a, q) => Math.hypot((a.lon - c.lng) * 0.6, a.lat - c.lat) - Math.hypot((q.lon - c.lng) * 0.6, q.lat - c.lat)); Around(L); }, 700); }; map.on("moveend", look); map.once("idle", look); }
  map.once("idle", () => { Later().then(() => { const F = window.HI_FEATURED, row = F && F.row ? F.row.list.slice(0, 2).map((x) => x[3] || (byId[x[0]] && byId[x[0]].im && byId[x[0]].im.f)).filter(Boolean) : []; Ahead((ISLE ? [] : ["almanac.html", "places.html"]).concat(row.map((f) => "img/" + f + "_m.webp"))); }); });
})();
