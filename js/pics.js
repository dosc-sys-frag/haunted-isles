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
  const off = new AbortController(), had = new Set(), net = navigator.connection || {}; let line = Promise.resolve();
  addEventListener("hi-leaving", () => off.abort());
  /* where the old trails and the old rows on Places went, when they became themes (27 December 2026) */
  const W = { kent: "medway", kentcoast: "kent-coast", wiltshire: "avebury", edinburgh: "edinburgh", london: "london", west: "dartmoor", boyne: "boyne", antrim: "antrim", road: "haunted-roads", stay: "stay-the-night", dusk: "good-at-dusk", seen: "famous", beasts: "beasts", sky: "lights-in-the-sky", witch: "witches", little: "fairies", heard: "heard-not-seen", devil: "the-devil", water: "water", sea: "sea-people", wells: "holy-wells", sleep: "sleeping-kings" };
  window.WENT = Object.fromEntries(Object.keys(W).map((k) => ["t-" + k, "themes/" + W[k] + "/"]));
  window.MAPPARTS = ["data/guide.json", "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js", "index.html", "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css", "https://tiles.openfreemap.org/styles/dark", "data/ancient.json"];
  window.Ahead = (list) => { if (net.saveData || /2g/.test(net.effectiveType || "")) return; for (const u of list) if (u && !had.has(u)) { had.add(u); line = line.then(() => off.signal.aborted ? 0 : fetch(u, { priority: "low", signal: off.signal }).then((r) => (/\.html$/.test(u) ? r.text().then((t) => Ahead(t.match(/(?:js|css)\/[\w.-]+\?v=\w+/g) || [])) : r.arrayBuffer())).catch(() => {})); } };
})();
/* The moment somebody taps a link to another page, everything that is being drawn here stops, so that the phone has nothing else to do but open it. */
(function () {
  "use strict";
  const raf = window.requestAnimationFrame.bind(window); let held = null, back = 0, sure = false;
  window.requestAnimationFrame = (f) => (held ? (held.push(f), 0) : raf(f));
  const free = () => { clearTimeout(back); sure = false; if (!held) return; const h = held; held = null; h.forEach(raf); document.querySelectorAll(".going").forEach((a) => a.classList.remove("going")); };
  /* a finger on a link is enough to stop the drawing. If it turns out to be a scroll, it starts again. */
  const touch = (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (a && !held) { held = []; sure = false; clearTimeout(back); back = setTimeout(free, 1500); } }, not = () => { if (held && !sure) free(); };
  addEventListener("touchstart", touch, { passive: true }); addEventListener("touchmove", not, { passive: true }); addEventListener("touchcancel", not); addEventListener("touchend", () => setTimeout(not, 350));
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a || sure || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || u.pathname + u.search === location.pathname + location.search) return;
    if (e.defaultPrevented && !a.closest(".sn-menu") && !a.dataset.p) return;
    a.classList.add("going"); sure = true; held = held || []; clearTimeout(back); dispatchEvent(new Event("hi-leaving")); back = setTimeout(free, 6000);
  });
  addEventListener("pageshow", free);
})();
