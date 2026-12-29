/* The Haunted Isles: a trip that still works when there's no signal (James, 29 December 2026, 10:50: "Yes it should"). The places are out of the way, and that's where a phone gives up.
   For each stop it keeps the skyline and the ground at their feet for Second sight, its page, its pictures and its story, and once for all of them, what the trip and Second sight need to open. On wifi it does it by itself, where the phone says it's on wifi. An iPhone doesn't, so there's one line to tap, with how much it'll fetch.
   The ground goes in a store of its own, which js/veil-ground.js looks in. The pages and pictures are only asked for, and the service worker (sw.js) keeps them as it does everything else. What's kept is written down in hi-kept: { trip: { stop: [the pieces of ground] } }. A phone can throw any of it away, so it's looked for each time the trip is opened. When a trip goes, its ground goes too, unless another trip needs it. */
window.Keep = (function () {
  "use strict";
  const SHELF = "hi-trip-1", M = 111195, RAD = Math.PI / 180, SRV = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/", able = "caches" in window && "serviceWorker" in navigator && isSecureContext && matchMedia("(pointer:coarse)").matches;
  const read = () => { try { return JSON.parse(localStorage.getItem("hi-kept")) || {}; } catch (e) { return {}; } }, write = (b) => { try { localStorage.setItem("hi-kept", JSON.stringify(b)); } catch (e) { /* private window */ } };
  const wifi = () => { const c = navigator.connection; return !!c && c.type === "wifi" && !c.saveData; };
  /* the squares of land that js/veil-ground.js will ask for, from wherever somebody stands within about 150 metres of the place. The sum is the same as corner() there */
  function ground(p) {
    const X = (lo, z) => (lo + 180) / 360 * 2 ** z, Y = (la, z) => (1 - Math.asinh(Math.tan(la * RAD)) / Math.PI) / 2 * 2 ** z, out = new Set();
    for (const a of [-150, 0, 150]) for (const b of [-150, 0, 150]) { const la = p.lat + a / M, lo = p.lon + b / (M * Math.cos(p.lat * RAD)); for (const z of [10, 15]) { const x0 = Math.round(X(lo, z) - 1.5), y0 = Math.round(Y(la, z) - 1.5); for (let k = 0; k < 9; k++) { const x = x0 + k % 3, y = y0 + (k / 3 | 0); out.add(z === 10 ? "img/hills/" + x + "_" + y + ".webp" : SRV + z + "/" + x + "/" + y + ".png"); } } }
    return [...out];
  }
  const get = async (u, ms) => { for (let n = 0; ; n++) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 25000); try { const r = await fetch(u, { signal: c.signal }); if (r.status === 404) return null; if (!r.ok) throw Error(r.status); return r; } catch (e) { if (n > 1) throw e; await new Promise((ok) => setTimeout(ok, 900 * (n + 1))); } finally { clearTimeout(t); } } };
  /* four at a time, so that the page they're reading still gets its turn */
  const each = async (L, f) => { let i = 0, bad = null; await Promise.all(Array.from({ length: 4 }, async () => { while (i < L.length && !bad) { try { await f(L[i++]); } catch (e) { bad = e; } } })); if (bad) throw bad; };
  /* a page, with the scripts, styles and lists that it asks for */
  const page = async (u) => { const r = await get(u); if (!r) return []; return (await r.text()).match(/(?:js|css|data)\/[\w.-]+\?v=\w+/g) || []; };
  const pics = (p) => [].concat(p.im ? ["img/" + p.im.f + ".webp", "img/" + p.im.f + "_t.jpg"] : [], p.et ? ["img/" + p.et.f + ".jpg"] : []);
  async function common() {
    const L = new Set(["data/nights.json", "data/ancient.json", "data/holloways.json", "data/ghostshapes.json", "img/moon.webp", "fonts/spectral-400-v15.woff2", "fonts/spectral-400i-v15.woff2", "fonts/spectral-500-v15.woff2", "fonts/spectral-600-v15.woff2", "fonts/fell-v14.woff2", "fonts/felli-v14.woff2", "fonts/fell-sc-v16.woff2", "js/maplibre-4.7.1.js", "css/maplibre-4.7.1.css"]); for (const u of ["trip.html", "plan.html", "veil.html"]) (await page(u)).forEach((x) => L.add(x));
    await each([...L], async (u) => { const r = await get(u); if (r) await r.arrayBuffer(); });
  }
  async function stop(p, c) {
    const kept = []; await each(ground(p), async (u) => { if (await c.match(u)) { kept.push(u); return; } const r = await get(u); if (!r) return; await c.put(u, r); kept.push(u); });
    const L = pics(p).concat("data/more/" + p.id + ".json", p.wl ? "data/walls/" + p.id + ".json" : []); if (p.u) (await page("places/" + p.u + "/")).forEach((x) => L.push(x)); await each(L, async (u) => { const r = await get(u); if (r) await r.arrayBuffer(); }); return kept;
  }
  /* which stops aren't all there any more, or never were */
  async function missing(k, S) { const b = read()[k] || {}, c = await caches.open(SHELF), have = new Set((await c.keys()).map((r) => r.url)), full = (u) => new URL(u, location.href.replace(/[^/]*([?#].*)?$/, "")).href; return S.filter((p) => !b[p.id] || !b[p.id].length || b[p.id].some((u) => !have.has(full(u)))); }
  /* what no trip wants any more */
  async function sweep() {
    if (!("caches" in window)) return; const b = read(); if (!Object.keys(b).length) return; const T = new Map(Trips.list().map((t) => [t.k, t.s])), want = new Set(); let less = false;
    for (const k of Object.keys(b)) { if (!T.has(k)) { delete b[k]; less = true; continue; } for (const id of Object.keys(b[k])) if (!T.get(k).includes(id)) { delete b[k][id]; less = true; } } if (!less) return; write(b);
    for (const k of Object.keys(b)) for (const id of Object.keys(b[k])) b[k][id].forEach((u) => want.add(new URL(u, document.baseURI).href)); const c = await caches.open(SHELF); for (const r of await c.keys()) if (!want.has(r.url)) c.delete(r);
  }
  const MB = (n, first) => { const v = n * 0.7 + (first ? 0.8 : 0); return "about " + (v < 1 ? "1" : Math.round(v)) + "\u00a0MB"; }, some = (n) => (n === 1 ? "One stop isn't" : n + " stops aren't");
  /* the line on a trip. o: { k: the trip, stops } */
  let turn = 0, busy = false, last = null; const DEV = () => Trips.DEV;
  async function line(el, o) {
    if (!able || !el) return; last = o; const id = ++turn; if (!o.k || !o.stops.length) { el.hidden = true; return; } sweep().catch(() => {});
    let L; try { L = await missing(o.k, o.stops); } catch (e) { return; } if (id !== turn || busy) return; const begun = !!read()[o.k], say = (t) => { el.textContent = t; el.hidden = false; }, ask = (t, lead) => { el.innerHTML = ""; if (lead) el.append(lead + " "); const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => go(); el.append(b); el.hidden = false; };
    const DONE = "This trip is kept on your " + DEV() + ", so it works when there's no signal.";
    if (!L.length) return say(DONE); if (navigator.onLine === false) { el.hidden = true; return; }
    async function go() {
      if (busy) return; busy = true; const n = o.stops.length; let at = n - L.length; say("Keeping it: " + at + " of " + n + " stops");
      try {
        /* the service worker has to be there to keep the pages. On somebody's very first visit it isn't yet */
        await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await Promise.race([new Promise((ok) => navigator.serviceWorker.addEventListener("controllerchange", ok, { once: true })), new Promise((ok) => setTimeout(ok, 4000))]);
        /* asking the phone not to throw it away. Firefox would put a question on the screen, so not there */
        if (navigator.storage && navigator.storage.persist && !/firefox/i.test(navigator.userAgent)) navigator.storage.persist().catch(() => {});
        const c = await caches.open(SHELF); if (!begun) await common();
        for (const p of L) { const kept = await stop(p, c), b = read(); (b[o.k] = b[o.k] || {})[p.id] = kept; write(b); at++; say("Keeping it: " + at + " of " + n + " stops"); }
        if (begun) await common(); busy = false; line(el, last);   /* they may have added a stop while it was going */
      } catch (e) { busy = false; if (e && e.name === "QuotaExceededError") return say("There isn't room on your " + DEV() + " to keep it."); L = await missing(o.k, o.stops).catch(() => L); ask("Keep the rest", "The signal dropped before all of it was kept."); }
    }
    if (wifi()) return go(); if (begun) return ask("Keep " + (L.length === 1 ? "it" : "them") + " too (" + MB(L.length) + ")", some(L.length) + " kept for when there's no signal."); ask("Keep this trip for when there's no signal (" + MB(L.length, true) + ")");
  }
  return { line, sweep, ground, missing, able };
})();
