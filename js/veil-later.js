/* The Haunted Isles: what Second sight fetches after the page is up, and when. James, 31 December 2026, 16:12: "load things in an order that helper make things load quicker based on context", and 17:08: "make sure things continue to load in the background so it's contextual and ready when needed".
   Each script that can wait is a <link rel="later" id="..."> in veil.html. There are two ways to have one:
     ahead(id)  brings it to the phone and leaves it there, not run. That's for what's likely to be wanted next.
     get(id)    runs it, and brings it first if it isn't here. That's for what's wanted now. It never waits behind anything in the background, and tries three times.
   tend(next) asks next() what to bring, one thing at a time. What it answers depends on what somebody's doing: coming_() in js/veil.js, and next() in js/veil-pet.js.
   weak() is a slow line, where only what's nearly certain to be wanted comes by itself. mean() is a phone that's saving data, where nothing does. */
window.Later = (function () {
  "use strict";
  const here = {}, runs = {}, $ = (id) => document.getElementById(id), url = (id) => { const f = $(id); return f && f.getAttribute("href"); }, wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), line = navigator.connection || {};
  function ahead(id, now) { if (here[id] || !url(id)) return here[id] ? here[id].p : Promise.reject(Error(id)); const l = document.createElement("link"), h = (here[id] = { ok: false }); l.rel = "preload"; l.as = "script"; l.href = url(id); l.setAttribute("fetchpriority", now ? "high" : "low"); return (h.p = new Promise((ok, no) => { l.onload = () => { h.ok = true; ok(); }; l.onerror = () => { delete here[id]; l.remove(); no(Error(id)); }; document.head.append(l); })); }
  const run = (id) => new Promise((ok, no) => { const u = url(id); if (!u) return no(Error(id)); const x = document.createElement("script"); x.src = u; x.onload = () => { (here[id] = here[id] || { p: Promise.resolve() }).ok = true; ok(); }; x.onerror = () => { x.remove(); no(Error(id)); }; document.head.append(x); });
  function get(id) { if (runs[id]) return runs[id]; const p = (runs[id] = run(id).catch(() => wait(1200).then(() => run(id))).catch(() => wait(3000).then(() => run(id)))); p.catch(() => { delete runs[id]; }); return p; }
  const has = (id) => !!(here[id] && here[id].ok);
  let slow = null; function weak() { if (/2g/.test(line.effectiveType || "")) return true; if (slow == null) { const r = performance.getEntriesByType("resource").filter((x) => x.transferSize > 20000 && x.responseEnd - x.responseStart > 20); if (!r.length) return false; const b = r.reduce((a, x) => a + x.transferSize, 0), t = Math.max(...r.map((x) => x.responseEnd)) - Math.min(...r.map((x) => x.startTime)); slow = b / t < 45; } return slow; }   /* under about 45 KB a second, from what the page itself took */
  const mean = () => !!line.saveData;
  function tend(next) { let busy = false, rest = 0; setInterval(() => { if (busy || document.hidden || mean() || performance.now() < rest) return; const id = next(); if (!id) return; busy = true; if (id === "wightlib") ahead("petlib").catch(() => {});   /* he's no use with only one of them */ ahead(id).then(() => { busy = false; }, () => { busy = false; rest = performance.now() + 8000; }); }, 350); }
  return { ahead, get, has, first: (L) => L.find((id) => id && !here[id] && !runs[id] && url(id)) || null, weak, mean, tend };
})();
