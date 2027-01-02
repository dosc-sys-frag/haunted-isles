/* The Haunted Isles: pictures. One that fails is tried again, first as it was and then as the older kind of file, and never shows a broken box.
   Every picture that has been seen is kept on the phone, so it is there at once the next time and a new version of the site doesn't fetch it again. */
(function () {
  "use strict";
  /* Get("data/x.json"): asks again if the answer is lost, slow or broken, instead of leaving the page empty. */
  window.Get = async function (u) {
    for (let n = 0; ; n++) {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 12000 + n * 8000);
      try { const r = await fetch(u, { signal: c.signal, cache: n ? "reload" : "default" }); if (!r.ok) throw 0; const j = await r.json(); clearTimeout(t); return j; }
      catch (e) { clearTimeout(t); if (n > 4) { fail(); throw e; } await new Promise((k) => setTimeout(k, [400, 1000, 2500, 5000, 8000][n])); }
    }
  };
  /* the places. data/guide.json, with every story in it, was over 400 KB before anything could be drawn, and grew with every county. Now there's a light list, and the rest of a place comes when it's opened (tools/build.py, split()).
     Guide(): the list, once for each page. More(p): the rest of one place, put on to p itself. Words(G): every story and visiting note, for a search. A page that asks for the list with a mark on it (tools/stamp.py) uses the copy on the phone at once */
  let list = null, words = null, W = null, R = null, wave = null; const coming = {}, quick = async (u, ms, now) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, now ? { signal: c.signal, priority: "high" } : { signal: c.signal }); if (!r.ok) throw Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
  window.Guide = () => list || (list = Get((window.ISLE || {}).list || (document.querySelector('link[href*="data/list.json"]') || {}).href || "data/list.json").then((G) => { G.places.forEach((p) => { p.lite = 1; }); G.witches = []; return G; }, (e) => { list = null; throw e; }));
  const some = () => words || (words = quick("data/words.json", 60000).then((w) => (W = w)).catch((e) => { words = null; throw e; }));
  const MORE = (window.ISLE || {}).more || "data/more/";
  /* from: where the rest of it is, for a place in another country (ABROAD in js/trips.js) */
  More.early = (id, from) => { const u = (from || MORE) + id + ".json"; return coming[u] || (coming[u] = quick(u, 9000, 1).catch(() => quick(u, 20000)).catch((e) => { delete coming[u]; throw e; })); };
  /* the spirit guide in Second sight eats what's been read: each place opened leaves him one light of its own kind (James, 30 December 2026). Kept on this phone, the last dozen, and js/veil-pet.js takes them from there */
  window.Fed = (id) => { try { const L = JSON.parse(localStorage.getItem("hi-larder")) || []; if (id) localStorage.setItem("hi-larder", JSON.stringify([id, ...L.filter((x) => x !== id)].slice(0, 12))); } catch (e) { /* private window */ } };
  async function More(p) {
    if (!p || !p.lite || Whole(p)) return p;
    try { const m = await More.early(p.id, p.from); if (p.lite) { Object.assign(p, m); p.near = p.near || []; p.src = p.src || []; delete p.lite; } }
    catch (e) { if (p.from) throw e; const w = (await some())[p.id]; if (!w) throw e; [p.story, p.rec, p.visit] = w; p.near = p.near || []; p.src = p.src || []; }   /* no signal: its story and its visiting note are there if they were fetched before. It's asked for again the next time it's opened */
    return p;
  }
  /* Later(): the second wave. Every story, then everything else about every place, behind whatever the page is still doing. Not when the phone is saving data, or on a very slow line: there each one comes as it's opened. Whole(p): true if the rest of p is here, and puts it on */
  window.Later = () => wave || (wave = (async () => { const n = navigator.connection || {}; if (n.saveData || /2g/.test(n.effectiveType || "") || (window.ISLE || {}).list) return; /* an island abroad has its own few places, each fetched as it's opened */ await some(); R = await quick("data/rest.json", 60000); })().catch(() => { wave = null; }));
  function Whole(p) { if (!p.lite) return true; if (!W || !R || !W[p.id] || !R[p.id]) return false; [p.story, p.rec, p.visit] = W[p.id]; Object.assign(p, R[p.id]); p.near = p.near || []; p.src = p.src || []; delete p.lite; return true; }
  window.Wave = () => wave; window.Whole = Whole; window.More = More;
  window.Words = (G) => some().then((w) => { G.places.forEach((p) => { if (p.lite && w[p.id] && p.story == null) [p.story, p.rec, p.visit] = w[p.id]; }); });
  function fail() { const m = document.querySelector("main"); if (!m || document.querySelector(".lost")) return; const p = document.createElement("p"); p.className = "lost"; p.innerHTML = 'The connection dropped. <button type="button" class="btn">Try again</button>'; p.style.cssText = "position:relative;z-index:9;padding:16px;margin:0"; p.querySelector("button").onclick = () => location.reload(); m.prepend(p); }
  addEventListener("error", (e) => {
    const i = e.target; if (!i || i.tagName !== "IMG" || !/\bimg\//.test(i.getAttribute("src") || "")) return;
    const n = +(i.dataset.n || 0); i.classList.add("bad"); if (n > 4) return; i.dataset.n = n + 1; const u = i.getAttribute("src").split("?")[0];
    setTimeout(() => { i.src = (n === 1 ? u.replace(/(_m)?\.webp$/, ".jpg") : u) + "?again=" + (n + 1); }, [500, 900, 2000, 5000, 10000][n]);
  }, true);
  document.addEventListener("load", (e) => { if (e.target && e.target.tagName === "IMG") e.target.classList.remove("bad"); }, true);
  if ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "localhost") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
/* Ahead([...]): the next pages, fetched in the background. One at a time, behind everything else, dropped as soon as somebody goes somewhere, and not at all on a very slow line or when the phone is saving data.
   A page brings its own scripts and style sheets with it, under the marks it asks for them by, so only pages, pictures and data are named. */
(function () {
  "use strict";
  const off = new AbortController(), had = new Set(), net = navigator.connection || {}; const line = []; let busy = 0;
  addEventListener("hi-leaving", () => off.abort());
  /* where the old trails and the old rows on Places went, when they became themes (27 December 2026) */
  const W = { kent: "medway", kentcoast: "kent-coast", wiltshire: "avebury", edinburgh: "edinburgh", london: "london", west: "dartmoor", boyne: "boyne", antrim: "antrim", road: "haunted-roads", stay: "stay-the-night", dusk: "good-at-dusk", seen: "famous", beasts: "beasts", sky: "lights-in-the-sky", witch: "witches", little: "fairies", heard: "heard-not-seen", devil: "the-devil", water: "water", sea: "sea-people", wells: "holy-wells", sleep: "sleeping-kings" };
  window.WENT = Object.fromEntries(Object.keys(W).map((k) => ["t-" + k, "themes/" + W[k] + "/"]));
  window.MAPPARTS = ["index.html", "js/maplibre-4.7.1.js", "css/maplibre-4.7.1.css", "https://tiles.openfreemap.org/styles/dark", "data/ancient.json"];
  const thrift = () => net.saveData || /2g/.test(net.effectiveType || ""), loud = () => { try { return localStorage.getItem("hi-sound") !== "off"; } catch (e) { return false; } };
  /* what a page brings with it: its scripts, styles and list of places. whole: its first picture as well, and its sound, if theirs is on. A tale has both named in the page (tools/stories.py, tools/customs.py) */
  const with_ = (t, whole) => { /* not what the page itself leaves until later, or a finger on Second sight brought the spirit guide and the minecart too. Its words are the one thing it wants straight away */ t = t.replace(/<link rel="later"(?! id="wordsfile")[^>]*>/g, ""); const L = t.match(/(?:js|css|data)\/[\w.-]+\?v=\w+/g) || []; if (whole) { const i = /fetchpriority="low"[^>]*? src="(img\/[^"]+)"/.exec(t), s = loud() && /audio\/bed_\w+\.mp3/.exec(t); if (i) L.push(i[1]); if (s) L.push(s[0]); } return L; }, page = (u) => /(\.html|\/)$/.test(u);
  /* one at a time, and a card that's on the screen (whole) goes in front of the rest, with everything it brings */
  const step = () => { if (busy || off.signal.aborted || !line.length) return; const [u, whole] = line.shift(); busy = 1; fetch(u, { priority: "low", signal: off.signal }).then((r) => (page(u) ? r.text().then((t) => add(with_(t, whole), 0, 1)) : r.arrayBuffer())).catch(() => {}).then(() => { busy = 0; step(); }); };
  const add = (list, whole, front) => { const L = []; for (const u of list) { const k = u + (whole ? "+" : ""); if (u && !had.has(k)) { had.add(k); L.push([u, whole]); } } line[front ? "unshift" : "push"](...L); step(); };
  window.Ahead = (list, whole) => { if (!thrift()) add(list, whole, whole); };
  /* whatever a finger or a mouse is on goes ahead of everything, so that it's on its way before the tap is over (James, 29 December 2026: "could that section start loading in the background?"). A card that opens on the map gets the map's page and its own story */
  const now = new Set(), first = (u, whole) => { if (now.has(u)) return; now.add(u); fetch(u, { priority: "high" }).then((r) => (page(u) ? r.text().then((t) => with_(t, whole).forEach((x) => first(x))) : r.arrayBuffer())).catch(() => now.delete(u)); };
  const near = (a) => { if (thrift() || a.target || a.hasAttribute("download")) return; const u = new URL(a.href, location.href); if (u.origin !== location.origin || u.pathname + u.search === location.pathname + location.search) return; if (a.dataset.p) { More.early(a.dataset.p).catch(() => {}); return first("index.html"); } first(u.pathname.slice(1) || "index.html", 1); };
  const on = (e) => e.target.closest && e.target.closest("a[href]"); let dwell = 0;
  addEventListener("touchstart", (e) => { clearTimeout(dwell); const a = on(e); if (a) dwell = setTimeout(() => near(a), 40); }, { passive: true }); addEventListener("touchmove", () => clearTimeout(dwell), { passive: true });   /* not for a finger that's only scrolling past */
  addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse") return; clearTimeout(dwell); const a = on(e); if (a) dwell = setTimeout(() => near(a), 70); }, { passive: true });
})();
/* The moment somebody taps a link to another page, everything that is being drawn here stops, so that the phone has nothing else to do but open it. */
(function () {
  "use strict";
  const raf = window.requestAnimationFrame.bind(window); let held = null, back = 0, sure = false;
  window.requestAnimationFrame = (f) => (held ? (held.push(f), 0) : raf(f));
  const free = () => { clearTimeout(back); sure = false; if (!held) return; const h = held; held = null; h.forEach(raf); document.querySelectorAll(".going,.touched").forEach((a) => a.classList.remove("going", "touched")); };
  /* a finger on a link is enough to stop the drawing. If it turns out to be a scroll, it starts again. */
  const touch = (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (a) a.classList.add("touched"); if (a && !held) { held = []; sure = false; clearTimeout(back); back = setTimeout(free, 1500); } }, not = () => { if (sure) return; document.querySelectorAll(".touched").forEach((a) => a.classList.remove("touched")); if (held) free(); };
  addEventListener("touchstart", touch, { passive: true }); addEventListener("touchmove", not, { passive: true }); addEventListener("touchcancel", not); addEventListener("touchend", () => setTimeout(not, 350));
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a || sure || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || u.pathname + u.search === location.pathname + location.search) return;
    if (e.defaultPrevented && !a.closest(".sn-menu") && !a.dataset.p) return;
    a.classList.add("going"); sure = true; held = held || []; clearTimeout(back); dispatchEvent(new Event("hi-leaving")); back = setTimeout(free, 6000);
  });
  addEventListener("pageshow", free);
})();
/* A big card for a Fireside tale or an old custom: its page is fetched as the card comes near the screen, so that a tap opens it at once (James, 27 December 2026: "really unresponsive").
   Tales(root) does the same for cards that have just been written in, such as the ones in a place's panel. */
(function () {
  "use strict";
  const eye = "IntersectionObserver" in window ? new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { eye.unobserve(x.target); Ahead([x.target.getAttribute("href")], 1); } }), { rootMargin: "300px 0px" }) : null;
  window.Tales = (root) => { if (eye) root.querySelectorAll("a.tale").forEach((a) => eye.observe(a)); };
  /* this page first, with its stories if they're on their way. But a card that's on the screen doesn't wait more than a couple of seconds for them */
  const go = () => setTimeout(() => Promise.race([Promise.resolve(window.Wave && Wave()), new Promise((ok) => setTimeout(ok, 2500))]).then(() => Tales(document)), 500);
  if (document.readyState === "complete") go(); else addEventListener("load", go);
})();
