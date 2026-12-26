/* The Haunted Isles: Explore. Map (MapLibre + OpenFreeMap tiles) with one bottom sheet. No build step. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const KIND = { haunt: ["Haunting", "#a9d8d2"], stones: ["Stones", "#cfba5c"], strange: ["Strange place", "#d48f66"] };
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
  const styleOn = J("https://tiles.openfreemap.org/styles/dark"); styleOn.catch(() => {});
  const libOn = new Promise((ok) => { const wait = (s, n) => { if (window.maplibregl) return ok(); s.addEventListener("load", ok); s.addEventListener("error", () => setTimeout(() => { const t = document.createElement("script"); t.src = s.src; wait(t, n + 1); document.head.appendChild(t); }, Math.min(8000, 700 * 2 ** n))); }; wait(document.getElementById("maplib"), 0); });
  const [G, T] = await Promise.all([J("data/guide.json"), J("data/trails.json").catch(() => [])]);
  G.witches = []; /* the accused witches are off the map: James, 23 December 2026 */ const P = G.places, L = G.leys;
  const byId = Object.fromEntries(P.map((p) => [p.id, p])), H = G.haunts.map((h, i) => ({ i, lon: h[0], lat: h[1], n: h[2], t: h[3], u: h[4], d: h[5], id: h[6], pl: h[7], et: h[8], im: h[9], ask: h[11] })), leyById = Object.fromEntries(L.map((l) => [l.id, l])), trailById = Object.fromEntries(T.map((t) => [t.id, t]));
  let A = [];
  const st = { on: new Set(), look: { towns: true, mist: true }, q: "", where: "map", view: "list", cur: null, me: null, order: [] };

  /* ---------- basemap: OpenFreeMap "dark", recoloured to the guide's palette ---------- */
  const FONT = ["Noto Sans Regular"];
  function dress(style) {
  for (const l of style.layers) {
    const p = (l.paint = l.paint || {}), id = l.id;
    if (l.type === "background") p["background-color"] = "#101917";
    else if (l.type === "fill") {
      if (/water/.test(id)) p["fill-color"] = "#04080b";
      else if (/wood|park|landcover/.test(id)) { p["fill-color"] = "#141c18"; p["fill-opacity"] = 0.7; }
      else if (/building/.test(id)) p["fill-color"] = "#1a201d";
      else if (/residential/.test(id)) p["fill-color"] = "#151b18";
    } else if (l.type === "line") {
      if (/waterway/.test(id)) p["line-color"] = "#04080b";
      else if (/motorway/.test(id)) p["line-color"] = /casing/.test(id) ? "#0d100f" : "#3b4741";
      else if (/highway|road/.test(id)) p["line-color"] = /casing/.test(id) ? "#0d100f" : "#28312d";
      else if (/railway/.test(id)) p["line-color"] = "#1d2421";
      else if (/boundary/.test(id)) (l.layout = l.layout || {}).visibility = "none";
    } else if (l.type === "symbol") {
      p["text-color"] = /city|country|state/.test(id) ? "#b8b3a2" : "#7f7c70";
      p["text-halo-color"] = "#0d100f"; p["text-halo-width"] = 1.2;
    }
  }
  for (const l of style.layers) {
    const p = l.paint, id = l.id;
    if (l.type === "line" && !/waterway|boundary/.test(id)) p["line-opacity"] = ["interpolate", ["linear"], ["zoom"], 6.2, 0, 8, 1];
    if (l.type === "symbol") { if (/country|state|continent/.test(id)) (l.layout = l.layout || {}).visibility = "none"; else p["text-opacity"] = ["interpolate", ["linear"], ["zoom"], 5.4, 0, 6.4, 0.85]; }
  }
  /* moonlight on the coast */
  { const wi = style.layers.findIndex((l) => l.type === "fill" && l["source-layer"] === "water"); if (wi >= 0) { const w = style.layers[wi], base = { type: "line", source: w.source, "source-layer": "water", filter: ["match", ["get", "class"], ["ocean", "sea"], true, false] };
    style.layers.splice(wi + 1, 0, Object.assign({}, base, { id: "coast-glow", paint: { "line-color": "#3f7f80", "line-width": ["interpolate", ["linear"], ["zoom"], 4, 5, 10, 16], "line-blur": ["interpolate", ["linear"], ["zoom"], 4, 5, 10, 14], "line-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0.5, 8, 0.2, 11, 0.1] } }), Object.assign({}, base, { id: "coast", paint: { "line-color": "#7fb3ae", "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.6, 10, 1.2], "line-blur": 0.8, "line-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0.4, 9, 0.25] } })); } }
  }
  /* A link to one place opens on that place. It doesn't start with the whole country and travel. */
  const first = (() => { const h = location.hash.slice(1), way = /^t-([a-z0-9]+)\/p-([a-z0-9]+)$/.exec(h), p = way ? byId[way[2]] : h.startsWith("p-") ? byId[h.slice(2)] : h.startsWith("s-") ? H.find((x) => x.id === h.slice(2)) : h.startsWith("h-") ? H.find((x) => slug(x.n) === h.slice(2)) : null; return p || null; })();
  /* until the map is here, this stands in for it: it remembers what is to be listened for, and lets the rest go by */
  const later = [], C0 = first ? { lng: first.lon, lat: first.lat } : { lng: -3.6, lat: 54.6 }, FAKE = { on: (...a) => { later.push(["on", a]); }, once: (...a) => { later.push(["once", a]); }, getZoom: () => (first ? 9 : 4.6), getCenter: () => C0, unproject: () => C0, project: () => ({ x: innerWidth / 2, y: innerHeight / 3 }), getCanvas: () => document.createElement("canvas"), querySourceFeatures: () => [], queryRenderedFeatures: () => [] };
  let map = new Proxy({}, { get: (o, k) => FAKE[k] || (() => undefined) });
  const makeMap = (style) => new maplibregl.Map({ container: "map", style, center: first ? [first.lon, first.lat] : [-3.6, 54.6], zoom: first ? 9 : 4.6, fadeDuration: 150, minZoom: 4, maxZoom: 17, maxBounds: [[-40, 30], [30, 68]], attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, touchPitch: false });
  Object.defineProperty(window, "__light", { get: () => lights });

  /* ---------- sheet ---------- */
  const sheet = $("#sheet"), head = $("#shhead"), body = $("#shbody");
  let snap = "peek";
  const visible = { peek: () => 0, slim: () => Math.round(head.getBoundingClientRect().height + 26), half: () => Math.round(innerHeight * 0.52), full: () => sheet.offsetHeight };
  const sheetPx = () => (wide() ? 0 : visible[snap]());
  function setSnap(s) { snap = s; if (!wide()) sheet.style.transform = "translateY(" + (sheet.offsetHeight - visible[s]()) + "px)"; body.style.overflowY = s === "peek" ? "hidden" : "auto"; body.style.setProperty("--under", (wide() ? 0 : sheet.offsetHeight - visible[s]()) + "px"); const shut = s === "peek" && !wide(); sheet.classList.toggle("shut", shut); sheet.inert = shut; $("#b-list").hidden = !shut; $("#b-locate").hidden = !shut; if (shut) try { nameButton(); } catch (e) {} }
  /* Put the tray away and let go of whatever was selected. A trail stays drawn, so its stops can be walked on the map. */
  function closeSheet() { if (st.trail) { st.view = "trail"; highlight(null, null); spot(null); history.replaceState(null, "", "#t-" + st.trail); } else { history.replaceState(null, "", location.pathname + location.search); renderList(); } setSnap(wide() ? snap : "peek"); }
  const padding = () => (wide() ? { left: 440, top: 170, right: 70, bottom: 60 } : { top: 130, bottom: Math.min(sheetPx(), innerHeight * 0.52) + (snap === "peek" ? 90 : 80), left: 30, right: snap === "slim" ? 64 : 30 });
  const offs = () => { const p = padding(); return [(p.left - p.right) / 2, (p.top - p.bottom) / 2]; };
  (function drag() {
    let y0 = 0, t0 = 0, start = 0, moved = false, on = false;
    const cur = () => new DOMMatrixReadOnly(getComputedStyle(sheet).transform).m42;
    const down = (e) => { if (wide()) return; on = true; moved = false; y0 = e.clientY; start = cur(); sheet.classList.add("drag"); e.currentTarget.setPointerCapture(e.pointerId); };
    const move = (e) => { if (!on) return; const dy = e.clientY - y0; if (Math.abs(dy) > 4) moved = true; const max = sheet.offsetHeight; t0 = Math.max(0, Math.min(max, start + dy)); sheet.style.transform = "translateY(" + t0 + "px)"; };
    const up = (e) => { if (!on) return; on = false; sheet.classList.remove("drag");
      if (!moved) { setSnap(snap === "peek" ? "half" : snap === "half" ? "full" : "half"); return; }
      const dy = t0 - start, vis = sheet.offsetHeight - t0;
      if (dy > 50) { if (snap === "half" || vis < visible.half() * 0.75) closeSheet(); else setSnap("half"); }
      else setSnap(dy < -50 ? "full" : snap); };
    for (const h of [$("#grab"), head]) { h.addEventListener("pointerdown", down); h.addEventListener("pointermove", move); h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up); }
    head.addEventListener("pointerdown", (e) => { if (e.target.closest("select,button,a")) { on = false; sheet.classList.remove("drag"); } }, true);
    addEventListener("resize", () => setSnap(snap));
  })();

  /* ---------- filters ---------- */
  /* A search word has to begin a word: "Dover" finds Dover and not Windover or Andover. Accents and apostrophes don't matter. */
  const plainText = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f'\u2019]/g, "").toLowerCase();
  let qFor = null, qRe = [], qWhole = []; const qWords = () => { if (qFor !== st.q) { qFor = st.q; const w = plainText(st.q).split(/[^a-z0-9]+/).filter(Boolean); qRe = w.map((x) => new RegExp("(^|[^a-z0-9])" + x)); qWhole = w.map((x) => new RegExp("(^|[^a-z0-9])" + x + "($|[^a-z0-9])")); } };
  const matchQ = (text) => { if (!st.q) return true; qWords(); const t = plainText(text); return qRe.every((r) => r.test(t)); };
  const matchWhole = (text) => { qWords(); const t = plainText(text); return qWhole.every((r) => r.test(t)); };
  /* towns and villages, so that a search for one can say what is near it. Fetched the first time somebody goes to search. */
  let GAZ = null; const getTowns = () => { if (GAZ) return; GAZ = []; Get("data/towns.json").then((d) => { GAZ = d.map((t) => [plainText(t[0]), t[0], t[1], t[2]]); if (st.q) { renderList(); goTown(); } }).catch(() => { GAZ = null; }); };
  const townQ = () => { const q = plainText(st.q).replace(/\s+/g, " ").trim(); return (q.length > 2 && GAZ && GAZ.find((t) => t[0] === q)) || null; };
  let townT = 0; const goTown = () => { clearTimeout(townT); townT = setTimeout(() => { const t = st.q && townQ(); if (t && st.view === "list") map.easeTo({ center: [t[2], t[3]], zoom: 9.6, offset: offs(), duration: 900 }); else if (!t && st.view === "list" && st.q.length > 2 && st.hits && st.hits.length) goHits(st.hits); }, 700); };
  /* a search that isn't for a town goes to what it found: straight there for one, and out far enough to see them all for more */
  function goHits(l) { if (l.length === 1) return map.easeTo({ center: [l[0].lon, l[0].lat], zoom: 9.6, offset: offs(), duration: 900 }); const b = new maplibregl.LngLatBounds(); l.forEach((o) => b.extend([o.lon, o.lat])); map.fitBounds(b, { padding: padding(), maxZoom: 9.6, duration: 900 }); }
  const sorters = { az: (a, b) => a.n.localeCompare(b.n) };
  /* The row at the top decides WHAT is on the map and in the list: everything, or any mix of kinds. The panel only decides how the map looks. */
  const want = (k) => !st.on.size || st.on.has(k), only = (k) => st.on.size === 1 && st.on.has(k);
  function setKinds(list) { st.on = new Set(list.length >= 6 ? [] : list); document.querySelectorAll("#kinds .chip").forEach((x) => x.setAttribute("aria-pressed", x.dataset.k === "all" ? !st.on.size : st.on.has(x.dataset.k))); placeFilter(); }
  function setHeat(v) { st.heat = v; document.body.classList.toggle("heat-on", v); document.querySelector('[name="look"][value="' + (v ? "heat" : "lights") + '"]').checked = true; placeFilter(); }
  const miles = (km) => { const m = km * 0.6214; return m < 0.95 ? "under a mile" : Math.round(m) === 1 ? "1 mile" : Math.round(m) + " miles"; };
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
    try { for (const f of map.querySourceFeatures("openmaptiles", { sourceLayer: "place", filter: ["in", ["get", "class"], ["literal", rank]] })) { const c = f.geometry.coordinates, d = kmBetween([q.lng, q.lat], c) * (f.properties.class === "village" || f.properties.class === "suburb" ? 1.7 : 1); if (d < bd) { bd = d; best = { n: f.properties["name:en"] || f.properties.name, at: c }; } } } catch (e) {}
    return best && bd < (z > 9 ? 26 : 45) ? best : null;
  }
  /* everything with something to read, in one list, whatever kind it is */
  const things = () => [].concat(P.filter((p) => want(p.k)).map((p) => ({ t: "p", x: p, lon: p.lon, lat: p.lat })), want("haunt") ? H.map((h) => ({ t: "h", x: h, lon: h.lon, lat: h.lat })) : [], want("stones") ? A.map((a) => ({ t: "a", x: a, lon: a.lon, lat: a.lat })) : [], want("crop") ? CF.map((c) => ({ t: "f", x: c, lon: c.lon, lat: c.lat })) : []);
  function around() {
    const v = clearView(), me = st.where === "me" && st.me, tw = me ? null : town(v.mid), from = me ? st.me : tw ? tw.at : [v.mid.lng, v.mid.lat];
    const by = (l) => l.map((o) => Object.assign(o, { km: kmBetween(from, [o.lon, o.lat]) })).sort((a, b) => a.km - b.km), all = by(things());
    const here = me ? all.slice(0, 30) : all.filter(v.has), more = me ? [] : all.filter((o) => !v.has(o)).slice(0, Math.max(0, 8 - here.length));
    const cc = want("crop") && (st.on.has("crop") || map.getZoom() > 8) ? by(CC.map((c) => ({ t: "c", x: c, lon: c.lon, lat: c.lat }))) : [];
    return { me, name: tw && tw.n, here, more, cc: me ? cc.filter((o) => o.km < 40) : cc.filter(v.has) };
  }
  /* the button on the map says what it will open */
  function nameButton() {
    const t = $("#b-list").lastElementChild; if (st.trail) { t.textContent = "Trail"; return; } if (st.q) { t.textContent = "Search results"; return; }
    if (st.on.size === 2 && st.on.has("ley") && st.on.has("road")) { t.textContent = "Lines and roads"; return; } if (only("ley")) { t.textContent = "The ley lines"; return; } if (only("road")) { t.textContent = "The old roads"; return; } if (only("witch")) { t.textContent = "The accused"; return; } if (far()) { t.textContent = "All " + things().length + " places"; return; }
    const a = around(), n = a.here.length + a.cc.length; t.textContent = (n ? n + (n === 1 ? " place" : " places") + (a.name ? " around " : " ") : "Nearest to ") + (a.name || "here");
  }

  /* ---------- list view ---------- */
  function renderList() {
    sentBy = null;
    spot(null); st.view = "list"; st.cur = null; nameButton();
    let leys = currentLeys(), near = [], said = [], nearName = ""; const sch = !!st.q, plain = !sch && !(st.on.size && [...st.on].every((k) => k === "ley" || k === "road")) && !only("witch");
    /* the header: two ways to look, and a line that says what this is a list of */
    let title, sub, items = [], more = [], cc = [];
    if (sch) {
      const ok = { p: (x) => x.n + " " + x.pl + " " + x.nat + " " + x.tag + " " + x.story, h: (x) => x.n + " " + x.t + " " + x.d, a: (x) => x.n + " " + x.s, f: (x) => x.n + " " + x.cty + " crop circle" };
      const tw = townQ(), good = tw ? matchWhole : matchQ, where = (o) => o.x.n + " " + (o.x.pl || o.x.cty || "");
      const all = things(), hit = all.filter((o) => good(ok[o.t](o.x))); hit.forEach((o) => { o.r = matchWhole(o.x.n) ? 0 : matchQ(o.x.n) ? 1 : matchWhole(where(o)) ? 2 : matchQ(where(o)) ? 3 : 4; }); hit.sort((a, b) => a.r - b.r);
      items = st.hits = hit.filter((o) => o.r < 4); said = hit.filter((o) => o.r === 4); { const ws = plainText(st.q).split(/[^a-z0-9]+/).filter(Boolean); if (ws.length > 1) { const ph = new RegExp("(^|[^a-z0-9])" + ws.join("[^a-z0-9]+")), as = said.filter((o) => ph.test(plainText(ok[o.t](o.x)))); if (as.length || items.length) said = as; } } cc = CC.filter((c) => good(c.n + " " + c.cty + " crop circle")).map((x) => ({ t: "c", x }));
      if (tw) { const at = [tw[2], tw[3]], seen = new Set(items.map((o) => o.x)); near = all.filter((o) => !seen.has(o.x)).map((o) => Object.assign(o, { km: kmBetween(at, [o.lon, o.lat]) })).filter((o) => o.km < 25).sort((a, b) => a.km - b.km).slice(0, 25); const nx = new Set(near.map((o) => o.x)); said = said.filter((o) => !nx.has(o.x)); nearName = tw[1]; leys = leys.filter((l) => matchWhole(l.n + " " + l.note + " " + l.m.join(" "))); }
      const n = items.length + near.length + said.length + leys.length + cc.length; title = tw ? tw[1] : n + (n === 1 ? " match" : " matches"); sub = tw ? n + (n === 1 ? " place or line" : " places and lines") + " here, nearby or that mention it" : "for \u201c" + esc(st.q) + "\u201d";
    } else if (only("ley")) { title = leys.length + " lines"; sub = "leys, sun lines and built lines"; }
    else if (st.on.size === 2 && st.on.has("ley") && st.on.has("road")) { title = leys.length + " lines and roads"; sub = "leys, sun lines, Roman roads, trackways and corpse roads"; }
    else if (only("road")) { title = leys.length + " old roads"; sub = "Roman roads, ancient trackways and corpse roads"; }
    else if (only("witch")) { title = G.witches.reduce((a, w) => a + w[2], 0).toLocaleString("en-GB") + " people"; sub = "accused of witchcraft in Scotland, 1563 to 1736"; }
    else if (st.where !== "me" && far()) { items = things().sort((a, b) => a.x.n.localeCompare(b.x.n)); title = "Britain and Ireland"; sub = items.length + " places, A to Z. Zoom in to see what\u2019s in one area."; }
    else { const a = around(); items = a.here; more = a.more; cc = a.cc; const n = items.length; title = a.me ? "Near you" : "Around " + (a.name || "here"); sub = a.me ? "The " + n + " closest, nearest first." : (n ? n + (n === 1 ? " place" : " places") + " on this bit of the map." : "Nothing on this bit of the map.") + " Move it to look somewhere else."; }
    st.order = items.concat(more).filter((o) => o.t === "p").map((o) => o.x.id);
    head.innerHTML = "<span><b>" + esc(title) + "</b><small>" + sub + "</small></span>";
    body.textContent = "";
    if (plain) { const tabs = el("div", "where", '<button type="button" data-w="me" aria-pressed="' + (st.where === "me") + '">Near me</button><button type="button" data-w="map" aria-pressed="' + (st.where !== "me") + '">This area</button>'); tabs.addEventListener("click", (e) => { const w = e.target.dataset.w; if (w === "me") locate(); else if (w) { st.where = "map"; renderList(); } }); body.appendChild(tabs); }
    const OPEN = { p: (x) => openPlace(x.id), h: (x) => openHaunt(x.i), a: (x) => openAncient(x.i), f: (x) => openCropStory(x.i), c: (x) => openCrop(x.i) };
    const row = (o) => {
      const x = o.x, li = el("li"), b = el("button", "row"); b.type = "button"; const k = o.t === "p" ? x.k : o.t === "h" ? "haunt" : o.t === "a" ? "stones" : "crop";
      const pl = o.t === "p" ? x.pl : o.t === "a" ? ANC[x.g] : o.t === "h" ? "Haunting" : o.t === "f" ? x.cty + ", " + x.when : x.cty, tg = o.t === "p" ? x.tag : o.t === "a" ? x.s : o.t === "c" ? cropLine(x) : x.t;
      b.innerHTML = '<span class="ph">' + (x.im ? '<img loading="lazy" src="img/' + x.im.f + '_t.jpg"' + (window.Trips ? Trips.at(x.im) : "") + ' alt="">' : '<i class="lt big ' + (k === "crop" ? "crop" : "") + '" style="--c:' + { haunt: "#a9d8d2", stones: "#e8c868", strange: "#ff9a62", crop: "#f0d27a" }[k] + '"></i>') + "</span><span><b>" + esc(x.n) + '</b><span class="pl">' + (o.km != null ? "<em>" + miles(o.km) + "</em> &middot; " : "") + esc(pl) + '</span><span class="tg">' + esc(tg || "") + "</span></span>";
      b.addEventListener("click", () => OPEN[o.t](x)); li.appendChild(b); return li;
    };
    const brief = (o) => { const x = o.x, li = el("li"), b = el("button", "row brief"); b.type = "button"; const pc = x.im ? x.im.f + "_t" : x.et ? x.et.f : ""; b.innerHTML = (pc ? '<span class="ph"><img loading="lazy" src="img/' + pc + '.jpg"' + (window.Trips ? Trips.at(x.im) : "") + ' alt=""></span>' : "") + "<span><b>" + esc(x.n) + "</b>" + (o.km != null ? ' <span class="pl"><em>' + miles(o.km) + "</em></span>" : "") + '<span class="tg">' + esc(o.t === "a" ? x.s : x.t) + "</span></span>"; b.addEventListener("click", () => OPEN[o.t](x)); li.appendChild(b); return li; };
    const isBrief = (o) => o.t === "h" || o.t === "a";
    const putBrief = (h, list, cap) => { if (!list.length) return; body.appendChild(el("h3", "more", h)); const ul = el("ul", "rows briefs"); list.slice(0, cap).forEach((o) => ul.appendChild(brief(o))); body.appendChild(ul); };
    const put = (h, list, cap) => { if (!list.length) return; if (h) body.appendChild(el("h3", "more", h)); const ul = el("ul", "rows"); list.slice(0, cap).forEach((o) => ul.appendChild(row(o))); body.appendChild(ul); if (list.length > cap) body.appendChild(el("p", "empty", (list.length - cap) + " more. Zoom in to see them.")); };
    if (only("witch")) body.appendChild(el("p", "empty", "Each violet light is a place where people were accused, and the brighter ones had more. Tap one to see how many."));
    put("", items.filter((o) => !isBrief(o)), 400); put("Near " + esc(nearName), near.filter((o) => !isBrief(o)), 25);
    const low = items.concat(near).filter(isBrief); putBrief("Also said to be haunted", low.filter((o) => o.t === "h"), 200); putBrief("Other old stones and places", low.filter((o) => o.t === "a"), 200);
    if (leys.length) { if (sch) body.appendChild(el("h3", "more", "Lines and old roads")); const ul = el("ul", "rows"); leys.forEach((l) => { const li = el("li"), b = el("button", "row"); b.type = "button"; b.innerHTML = '<span class="ph ley' + (isRoad(l) ? " road" : "") + '">' + LEYKIND[l.k] + "</span><span><b>" + esc(l.n) + '</b><span class="pl">' + esc(l.who) + (l.y > 0 ? ", " + l.y : "") + " &middot; " + miles(l.km) + ' long</span><span class="tg">' + esc(l.note) + "</span></span>"; b.addEventListener("click", () => openLey(l.id)); li.appendChild(b); ul.appendChild(li); }); body.appendChild(ul); }
    put(items.length ? "A bit further away" : "The nearest", more, 8); put("Crop circles", cc, st.on.has("crop") ? 60 : 8); put("Also mentioned in", said, 40);
    if (sch && !items.length && !near.length && !said.length && !leys.length && !cc.length) body.appendChild(el("p", "empty", "Nothing matches. Try another word."));
    body.scrollTop = 0; highlight(null, null);
  }

  /* ---------- detail views ---------- */
  const ICON = { share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.500l4-4 4 4M6 11H5v9h14v-9h-1"/></svg>', go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4L4 11l7 2 2 7z"/></svg>', trip: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/></svg>' };
  const goLink = (url) => '<p class="golink"><a href="' + url + '" target="_blank" rel="noopener">' + ICON.go + "Directions</a></p>", goTo = (x) => goLink("https://www.google.com/maps/dir/?api=1&amp;destination=" + x.lat + "," + x.lon);
  /* a place opened from a ley or an old road goes back to it; set just before the place is opened, and used once */
  /* the page that sent them here, if one did just now: its name, and its address with everything that was chosen on it. Forgotten as soon as the map's own list is opened */
  let sentBy = null; try { const b = JSON.parse(sessionStorage.getItem("hi-back")); sessionStorage.removeItem("hi-back"); if (b && Date.now() - b[2] < 60000 && location.hash.length > 3) sentBy = b; } catch (e) { /* no storage */ }
  const goBack = () => { const from = document.referrer && new URL(document.referrer).pathname === new URL(sentBy[1], location.href).pathname; if (from && history.length > 1) history.back(); else location.href = sentBy[1]; };
  let viaLine = null; const BACKTO = { road: "The road", path: "The path" };
  function detailTop(prev, next, onShare, fav, from) {
    const d = el("div", "d-top");
    d.innerHTML = '<button type="button" data-a="back">&larr; ' + (from ? BACKTO[leyById[from].k] || "The line" : sentBy ? sentBy[0] : st.trail ? "Trail" : "List") + '</button><span>' + (fav && window.Trips ? '<button type="button" class="ic fav" data-a="fav" aria-pressed="' + Trips.isFav(fav) + '" aria-label="Favourite">' + Trips.MARK + "</button> " : "") + '<button type="button" class="ic" data-a="share" aria-label="Share">' + ICON.share + '</button> <button type="button" data-a="prev" aria-label="Previous">&lsaquo;</button> <button type="button" data-a="next" aria-label="Next">&rsaquo;</button></span>';
    d.querySelector('[data-a="back"]').addEventListener("click", () => { if (from) { spot(null); openLey(from); return; } if (sentBy) { goBack(); return; } if (st.trail) { history.replaceState(null, "", "#t-" + st.trail); openTrail(st.trail); return; } history.replaceState(null, "", location.pathname + location.search); renderList(); setSnap(wide() ? snap : "half"); });
    d.querySelector('[data-a="prev"]').addEventListener("click", prev); d.querySelector('[data-a="next"]').addEventListener("click", next); d.querySelector('[data-a="share"]').addEventListener("click", onShare);
    favButton(d, fav);
    return d;
  }
  /* the leys and old roads a place stands on, each one opening. LINESOF is made from what tools/lines.py worked out */
  const LINESOF = {}; L.forEach((l) => (l.on || []).forEach((o) => (LINESOF[o[1]] = LINESOF[o[1]] || []).push(l)));
  const onLines = (id) => LINESOF[id] ? '<h3>This place is on</h3><div class="near">' + LINESOF[id].map((l) => '<button type="button" data-ley="' + l.id + '"><span>' + esc(l.n) + "</span><small>" + LEYKIND[l.k] + "</small></button>").join("") + "</div>" : "";
  const wireLines = (c) => c.querySelectorAll("[data-ley]").forEach((b) => b.addEventListener("click", () => openLey(b.dataset.ley)));
  function openPlace(id, fromHash) {
    spot(null);
    const p = byId[id]; if (!p) return; st.view = "place"; st.cur = id; const from = viaLine; viaLine = null;
    if (!fromHash) history.replaceState(null, "", "#p-" + id);
    const order = st.order.includes(id) ? st.order : P.slice().sort(sorters.az).map((x) => x.id), i = order.indexOf(id);
    head.innerHTML = '<span><b>' + esc(p.n) + '</b><small>' + esc(p.pl) + "</small></span>";
    const w = el("div", "detail");
    w.appendChild(detailTop(() => openPlace(order[(i - 1 + order.length) % order.length]), () => openPlace(order[(i + 1) % order.length]), () => share(p.n, p.tag), p.id, from));
    let h = Entry.photo(p);
    h += '<div class="eyebrow">' + KIND[p.k][0] + (p.era ? " &middot; " + esc(p.era) : "") + '</div><p class="tag">' + esc(p.tag) + "</p>";

    if (window.Grades) h += Grades.strip(p.g, esc);
    h += Entry.story(p);
    if (window.Grades) h += Grades.facts(p.g, esc);
    h += Entry.visit(p) + goTo(p) + (window.Trips ? '<p class="golink"><button type="button" data-a="trip"' + (p.tale ? "" : ' class="warm"') + ">" + ICON.trip + "Add to a road trip</button></p>" : "");
    h += onLines(p.id);
    h += '<h3>Nearby</h3><div class="near">' + p.near.map((n) => { const o = byId[n[0]]; return '<button type="button" data-go="' + o.id + '"><span>' + esc(o.n) + "</span><small>" + miles(n[1]) + "</small></button>"; }).join("") + "</div>" + Entry.src(p);
    const c = el("div", null, h); w.appendChild(c);
    /* the map goes quiet while a recording plays */
    c.querySelectorAll("audio").forEach((a) => { let was = false; a.addEventListener("play", () => { was = !!(window.MapSound && MapSound.on()); if (was) MapSound.stop(); }); ["pause", "ended"].forEach((n) => a.addEventListener(n, () => { if (was) { was = false; MapSound.start(); } })); });
    c.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => openPlace(b.dataset.go))); wireLines(c);
    tripButton(c, id);
    body.textContent = ""; body.appendChild(w); body.scrollTop = 0; if (window.Night) Night.page(c, id);
    if (snap === "peek") setSnap("half");
    highlight(id, null);
    const pic = c.querySelector(".d-img img"); if (pic) { const ok = () => pic.classList.remove("in"); if (pic.complete && pic.naturalWidth) ok(); else pic.addEventListener("load", ok); }
    /* the next one along, ready for the arrow */
    setTimeout(() => { if (st.cur !== id) return; const q = byId[order[(i + 1) % order.length]]; if (q && q.im) new Image().src = "img/" + q.im.f + ".webp"; }, 1200);
    map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 9), offset: offs(), duration: 700 });
  }
  function favButton(d, fav) {
    const fb = d.querySelector('[data-a="fav"]'); if (fb) fb.addEventListener("click", () => { const on = Trips.setFav(fav, !Trips.isFav(fav)); fb.setAttribute("aria-pressed", on); toast(on ? "Kept in" : "Taken out of your favourites", on ? 5000 : 1800, on ? ' <a href="account.html">Your Haunted Isles</a>' : ""); });
  }
  /* a place or an ancient site, by its id */
  const anyPlace = (x) => byId[x] || A.find((a) => a.id === x) || H.find((h) => h.id === x);
  const TRIPLINK = '<p class="golink"><button type="button" class="warm" data-a="trip">';
  function tripButton(c, id) {
    const tb = c.querySelector('[data-a="trip"]'); if (tb) tb.addEventListener("click", () => Trips.choose({ ids: [id], by: anyPlace }));
  }
  function openSimple(kind, x, eyebrow, text, link, keep) {
    st.view = kind; st.cur = x.i; history.replaceState(null, "", location.pathname + location.search); const from = viaLine; viaLine = null;
    head.innerHTML = "<span><b>" + esc(x.n) + "</b><small>" + eyebrow + "</small></span>";
    const w = el("div", "detail"), top = el("div", "d-top", '<button type="button">&larr; ' + (from ? BACKTO[leyById[from].k] || "The line" : sentBy ? sentBy[0] : "List") + "</button>" + (keep && window.Trips ? '<span><button type="button" class="ic fav" data-a="fav" aria-pressed="' + Trips.isFav(keep) + '" aria-label="Favourite">' + Trips.MARK + "</button></span>" : ""));
    top.firstChild.addEventListener("click", () => { spot(null); if (from) openLey(from); else if (sentBy) goBack(); else renderList(); }); w.appendChild(top);
    const near = P.map((p) => [kmBetween([x.lon, x.lat], [p.lon, p.lat]), p]).sort((a, b) => a[0] - b[0]).slice(0, 3);
    const c = el("div", null, text + onLines(x.id) + '<h3>Nearby</h3><div class="near">' + near.map((n) => '<button type="button" data-go="' + n[1].id + '"><span>' + esc(n[1].n) + "</span><small>" + miles(n[0]) + "</small></button>").join("") + "</div>" + (link ? '<p class="golink"><a class="out" href="' + esc(link) + '" target="_blank" rel="noopener">Read more about it</a></p>' : "") + goTo(x) + (keep && window.Trips ? TRIPLINK + ICON.trip + "Add to a road trip</button></p>" : "") + Entry.ask(x));
    const pi = c.querySelector(".d-img img"); if (pi) { const ok = () => pi.classList.remove("in"); if (pi.complete && pi.naturalWidth) ok(); else pi.addEventListener("load", ok); }
    c.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => { spot(null); openPlace(b.dataset.go); })); c.querySelectorAll("[data-ley]").forEach((b) => b.addEventListener("click", () => { spot(null); openLey(b.dataset.ley); })); w.appendChild(c);
    if (keep && window.Trips) { tripButton(c, keep); favButton(top, keep); }
    body.textContent = ""; body.appendChild(w); body.scrollTop = 0; if (snap === "peek") setSnap("half"); highlight(null, null); spot(x);
    map.easeTo({ center: [x.lon, x.lat], zoom: Math.max(map.getZoom(), 10), offset: offs(), duration: 600 });
  }
  const spot = (x) => { if (lights) lights.spot(x); const src = map.getSource("spot"); if (src) src.setData(fc(x ? [{ type: "Feature", geometry: { type: "Point", coordinates: [x.lon, x.lat] }, properties: {} }] : [])); };
  function slug(n) { return n.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  /* an old engraving or photograph of it, where there is one */
  const newPic = (a) => a.im ? Entry.photo(a) : "", oldPic = (a) => a.et ? '<figure class="ex"><img loading="lazy" src="img/' + a.et.f + '.jpg" width="' + a.et.w + '" height="' + a.et.h + '" style="height:auto" alt=""><figcaption>' + esc(a.et.cap) + ". " + esc(a.et.by.charAt(0).toUpperCase() + a.et.by.slice(1)) + (a.et.when ? ", " + esc(a.et.when) : "") + '. From <a href="' + esc(a.et.u) + '" rel="noopener">' + esc(a.et.book) + "</a></figcaption></figure>" : "";
  function openHaunt(i) { const h = H[i]; openSimple("haunt1", h, "Haunting", newPic(h) + (h.d ? '<p class="pl">' + esc(h.d.charAt(0).toUpperCase() + h.d.slice(1)) + "</p>" : "") + (h.t ? "<p>" + esc(h.t) + "</p>" : "") + Entry.rest(h) + oldPic(h), h.u, h.id); history.replaceState(null, "", "#s-" + h.id); }
  let CF = [], CC = [];
  function openCropStory(i) { const c = CF[i]; openSimple("crop1", c, "Crop circle &middot; " + esc(c.when), '<p class="pl">' + esc(c.cty) + "</p><p>" + esc(c.t) + "</p>", c.u); }
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], num = (n) => NUM[n] || String(n), Cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const SITE = { "www.cropcircleconnector.com": "Crop Circle Connector", "www.cropcirclearchives.co.uk": "The Crop Circle Archives", "temporarytemples.co.uk": "Temporary Temples" };
  const years = (c) => { const y = c.d.map((x) => +x[0].slice(-4)); return [Math.min(...y), Math.max(...y)]; };
  const cropLine = (c) => { const [a, b] = years(c); return c.d.length === 1 ? c.d[0][0] : c.d.length + " between " + a + " and " + b; };
  /* The archives' own pages are the thing worth seeing: each one is a card, with what is on it. */
  function openCrop(i) {
    const c = CC[i], n = c.d.length, [a, b] = years(c);
    const say = n === 1 ? "" : "<p>" + Cap(num(n)) + " crop circles have been reported here" + (a === b ? ", all in " + a : ", between " + a + " and " + b) + ".</p>";
    openSimple("crop2", c, esc(c.cty) + " &middot; " + (n === 1 ? "crop circle" : n + " crop circles"), say + '<ul class="cards">' + c.d.map((x) => { let h = ""; try { h = SITE[new URL(x[1]).hostname] || ""; } catch (e) {} const t = "<b>" + esc(x[0]) + "</b><small>" + (h ? (x[2] ? "Photographs" : "Page") + " at " + h : "No page for this one") + "</small>"; return "<li>" + (h ? '<a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + t + '<i aria-hidden="true">&rarr;</i></a>' : "<span>" + t + "</span>") + "</li>"; }).join("") + "</ul>" + (c.field ? "" : '<p class="pl">The light is on the village. The field was close by.</p>'));
  }

  function openAncient(i) {
    const a = A[i], old = oldPic(a);
    openSimple("anc1", a, ANC[a.g] + ", " + esc(a.pl), newPic(a) + "<p>" + esc(a.s) + "</p>" + Entry.rest(a) + old, a.w, a.id); history.replaceState(null, "", "#a-" + a.id);
  }
  function openLey(id, fromHash) {
    const l = leyById[id]; if (!l) return; st.view = "ley"; st.cur = id; viaLine = null;
    if (!fromHash) history.replaceState(null, "", "#l-" + id);
    const i = L.indexOf(l);
    head.innerHTML = '<span><b>' + esc(l.n) + '</b><small>' + LEYKIND[l.k] + " &middot; " + miles(l.km) + "</small></span>";
    const w = el("div", "detail");
    w.appendChild(detailTop(() => openLey(L[(i - 1 + L.length) % L.length].id), () => openLey(L[(i + 1) % L.length].id), () => share(l.n, l.note), window.Trips && Trips.lineId(id)));
    /* a place on the line that is also on the map can be opened: it has to be close by and share its name */
    const spotOf = (n, q) => { if (!q || /^West /.test(n)) return null; const w = plainText(n).split(/[^a-z0-9]+/).filter((x) => x.length > 3 && !/^(church|castle|hill|stone|stones|standing|circle|camp|barrow|with|near|abbey|priory|village|down|north|south|east|west|long|london|bridge|york|leicester|gloucester|cathedral)$/.test(x)); let best = null, bd = 1.2; const see = (x, go) => { const d = kmBetween(q, [x.lon, x.lat]); if (d < bd && w.some((k) => plainText(x.n).split(/[^a-z0-9]+/).includes(k))) { bd = d; best = go; best.id = x.id; } }; P.forEach((x) => see(x, () => openPlace(x.id))); A.forEach((x) => see(x, () => openAncient(x.i))); H.forEach((x) => see(x, () => openHaunt(x.i))); return best; };
    const stops = l.m.map((n, i) => (l.m.length === l.ll.length ? spotOf(n, l.ll[i]) : null));
    /* what stands on it that is not already named as one of its places: worked out by tools/lines.py every time the site is built */
    const named = new Set(stops.filter(Boolean).map((f) => f.id)), also = (l.on || []).filter((o) => !named.has(o[1])), goOn = (o) => o[0] === "p" ? openPlace(o[1]) : o[0] === "a" ? (A.find((x) => x.id === o[1]) || {}).i != null && openAncient(A.find((x) => x.id === o[1]).i) : openHaunt(H.find((x) => x.id === o[1]).i);
    let h = (l.im ? Entry.photo({ im: l.im, n: l.n }) : "") + '<div class="eyebrow">' + LEYKIND[l.k] + '</div><h2>' + esc(l.n) + '</h2><p class="pl">' + esc(l.who) + (l.y > 0 ? ", " + l.y : "") + '</p><p class="tag">' + esc(l.note) + "</p>" + (l.story || []).map((t) => "<p>" + esc(t) + "</p>").join("");
    h += '<div class="acts"><button type="button" class="warm" data-a="zoom">Show the whole line</button><button type="button" data-a="share">Share</button></div>';
    h += "<h3>" + (l.k === "sky" || l.k === "path" || l.k === "road" ? "Where it runs" : "Places on the line") + "</h3><ol>" + l.m.map((m, i) => "<li>" + (stops[i] ? '<button type="button" class="lk" data-stop="' + i + '">' + esc(m) + "</button>" : esc(m)) + "</li>").join("") + "</ol>";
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
    if (snap !== "half") setSnap("half");
    { const kk = isRoad(l) ? "road" : "ley"; if (!want(kk)) setKinds([...st.on, kk]); } if (st.heat) setHeat(false);
    highlight(null, id); fitLey(l);
  }
  function openTrail(id) {
    const t = trailById[id]; if (!t) return; st.view = "trail"; st.cur = id;
    const stops = t.stops.map((x) => byId[x]); st.order = t.stops.slice();
    let km = 0; for (let i = 1; i < stops.length; i++) km += kmBetween([stops[i - 1].lon, stops[i - 1].lat], [stops[i].lon, stops[i].lat]);
    head.innerHTML = '<span><b>' + esc(t.n) + '</b><small>' + esc(t.how) + " &middot; " + stops.length + " stops</small></span>";
    const w = el("div", "detail"), top = el("div", "d-top", '<button type="button" data-a="back">&larr; All places</button><a href="trails.html">All trails</a>');
    top.querySelector("button").addEventListener("click", () => { history.replaceState(null, "", location.pathname + location.search); st.trail = null; setTrail(null); renderList(); });
    w.appendChild(top);
    const pts = stops.map((p) => p.lat + "," + p.lon);
    const dir = "https://www.google.com/maps/dir/?api=1&origin=" + pts[0] + "&destination=" + pts[pts.length - 1] + (pts.length > 2 ? "&waypoints=" + pts.slice(1, -1).join("%7C") : "");
    const c = el("div", null, '<div class="eyebrow tr">trail</div><h2>' + esc(t.n) + '</h2><p class="pl">' + esc(t.how) + ". Best time: " + esc(t.when) + '.</p><p>' + esc(t.intro) + '</p><div class="acts"><button type="button" class="warm" data-a="trip">Make this a road trip</button><a href="' + dir + '" rel="noopener">Directions</a><button type="button" data-a="share">Share</button></div><h3>The stops</h3><ol class="stops">' +
      stops.map((p) => '<li><button type="button" data-go="' + p.id + '"><span><b>' + esc(p.n) + "</b><small>" + esc(p.pl) + "</small><small>" + esc(p.visit) + "</small></span></button></li>").join("") + "</ol><p>" + esc(t.tip) + '</p><p class="pl" style="font-size:.9rem">About ' + Trips.say(km * 0.621371 * Trips.ROAD) + " in all.</p>");
    w.appendChild(c);
    c.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => openPlace(b.dataset.go)));
    c.querySelector('[data-a="share"]').addEventListener("click", () => share(t.n, t.intro));
    c.querySelector('[data-a="trip"]').addEventListener("click", () => Trips.choose({ ids: t.stops, n: t.n, by: anyPlace }));
    body.textContent = ""; body.appendChild(w); body.scrollTop = 0; if (snap === "peek") setSnap("half");
    st.trail = t.id; highlight(null, null); setTrail(t);
    const b = new maplibregl.LngLatBounds(); stops.forEach((p) => b.extend([p.lon, p.lat])); map.fitBounds(b, { padding: padding(), maxZoom: 14, duration: 800 });
  }
  function setTrail(t) {
    const src = map.getSource("trail"); if (!src) return;
    if (!t) { src.setData(fc([])); if (lights) lights.trail(null); return; }
    const stops = t.stops.map((x) => byId[x]); if (lights) lights.trail(stops);
    src.setData(fc([{ type: "Feature", geometry: { type: "LineString", coordinates: stops.map((p) => [p.lon, p.lat]) }, properties: {} }].concat(stops.map((p, i) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lon, p.lat] }, properties: { i: String(i + 1) } })))));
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
  let lights = null, early = false;
  function highlight(pid, lid) {
    if (lights) lights.select(pid, lid);
    if (!map.getLayer("places-sel")) return;
    map.setFilter("places-sel", ["==", ["get", "id"], pid || ""]); map.setFilter("ley-hot", ["==", ["get", "id"], lid || ""]); map.setFilter("ley-pts", ["==", ["get", "ley"], lid || ""]); map.setFilter("ley-pts-l", ["==", ["get", "ley"], lid || ""]);
  }
  function placeFilter() {
    const on = ["haunt", "stones", "strange"].filter(want), f = ["in", ["get", "k"], ["literal", on]];
    for (const id of ["places", "places-l"]) map.setFilter(id, f);
    /* Heat map view: the markers step aside until you are close enough to want them. */
    for (const id of ["places", "pins"]) map.setLayerZoomRange(id, st.heat ? 8.4 : 0, 24);
    for (const id of ["places-l", "pins-l"]) map.setLayerZoomRange(id, st.heat ? 9.4 : id === "pins-l" ? 9.6 : 6.2, 24);
    layerVis();
  }
  function layerVis() {
    const v = (on) => (on ? "visible" : "none");
    map.setLayoutProperty("haunts", "visibility", v(false)); map.setLayoutProperty("heatview", "visibility", v(st.heat));
    for (const id of ["pins", "pins-l"]) map.setLayoutProperty(id, "visibility", v(want("haunt")));
    for (const id of ["anc", "anc-l"]) map.setLayoutProperty(id, "visibility", v(!st.heat && want("stones")));
    for (const id of ["leys", "leys-built", "leys-hit", "ley-hot", "ley-pts", "ley-pts-l"]) map.setLayoutProperty(id, "visibility", v(!st.heat && (want("ley") || want("road"))));
    if (map.getLayer("leys-hit")) map.setFilter("leys-hit", want("ley") && want("road") ? null : want("road") ? ["in", ["get", "k"], ["literal", ["road", "path"]]] : ["!", ["in", ["get", "k"], ["literal", ["road", "path"]]]]);
    map.setLayoutProperty("witches", "visibility", v(!st.heat && want("witch")));
    for (const id of ["crop", "crop-l", "crops", "crops-l", "cropf", "cropf-l"]) map.setLayoutProperty(id, "visibility", v(!st.heat && want("crop")));
  }
  /* as soon as the map can take markers, not when the last tile has landed */
  map.once("style.load", () => {
    /* Hide everything beyond Britain and Ireland: a sea-coloured mask with a hole around the islands. */
    const HOLE = [[-11.8, 49.2], [-6, 49.45], [-3.2, 49.85], [-1, 50.15], [0.4, 50.4], [1.3, 50.8], [1.58, 51.03], [2.0, 51.4], [2.7, 52.6], [2.2, 55], [0.5, 58.5], [0.5, 61.4], [-9.5, 61.4], [-14.5, 58], [-12.5, 52], [-11.8, 49.2]];
    map.addSource("mask", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]], HOLE] } } });
    map.addLayer({ id: "mask", type: "fill", source: "mask", paint: { "fill-color": "#04080b", "fill-antialias": false } });
    map.addSource("haunts", { type: "geojson", data: fc(G.glow.map((h) => ({ type: "Feature", geometry: { type: "Point", coordinates: h }, properties: {} }))) });
    map.addSource("witches", { type: "geojson", data: fc(G.witches.map((w) => ({ type: "Feature", geometry: { type: "Point", coordinates: [w[0], w[1]] }, properties: { n: w[2], pl: w[3] } }))) });
    map.addSource("leys", { type: "geojson", data: fc(L.map((l) => ({ type: "Feature", geometry: { type: "LineString", coordinates: l.id === "apollo" || l.bend ? l.ll : [l.ll[0], l.ll[l.ll.length - 1]] }, properties: { id: l.id, k: l.k, n: l.n } }))) });
    map.addSource("leypts", { type: "geojson", data: fc(L.flatMap((l) => l.ll.map((q, i) => ({ type: "Feature", geometry: { type: "Point", coordinates: q }, properties: { ley: l.id, n: l.m[i] } })))) });
    map.addSource("crop", { type: "geojson", data: fc([{ type: "Feature", geometry: { type: "LineString", coordinates: circlePoly(G.crop, 22) }, properties: { n: "crop circle country" } }]) });
    map.addSource("places", { type: "geojson", data: fc(P.map((p) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lon, p.lat] }, properties: { id: p.id, k: p.k, n: p.n } }))) });
    map.addSource("me", { type: "geojson", data: fc([]) });
    map.addSource("trail", { type: "geojson", data: fc([]) });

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
    const col = ["match", ["get", "k"], "stones", "#cfba5c", "strange", "#d48f66", "#a9d8d2"];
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
    Get("data/crops.json").then((d) => {
      CF = d.f.map((x, i) => ({ i, lon: x[0], lat: x[1], n: x[2], cty: x[3], when: x[4], t: x[5], u: x[6] })); CC = d.c.map((x, i) => ({ i, lon: x[0], lat: x[1], n: x[2], cty: x[3], field: x[4], d: x[5] }));
      const pts = (a) => fc(a.map((x) => ({ type: "Feature", geometry: { type: "Point", coordinates: [x.lon, x.lat] }, properties: { i: x.i, n: x.n, c: x.d ? x.d.length : 1 } })));
      map.getSource("crops").setData(pts(CC)); map.getSource("cropf").setData(pts(CF)); if (lights) { lights.add("crop", "crop", CC.map((x) => ({ lon: x.lon, lat: x.lat, w: x.d.length }))); lights.add("cropf", "crop", CF); }
    }).catch(() => {});
    map.addLayer({ id: "spot", type: "circle", source: "spot", paint: { "circle-radius": 14, "circle-color": "rgba(233,226,208,.15)", "circle-stroke-color": "#e9e2d0", "circle-stroke-width": 2 } });
    Get("data/ancient.json").then((d) => { A = d.map((a, i) => ({ i, lon: a[0], lat: a[1], n: a[2], g: a[3], s: a[4], w: a[5], id: a[6], pl: a[7], et: a[8], im: a[9] })); map.getSource("anc").setData(fc(A.map((a) => ({ type: "Feature", geometry: { type: "Point", coordinates: [a.lon, a.lat] }, properties: { i: a.i, n: a.n } })))); if (lights) lights.add("anc", "stones", A); if (!location.hash.startsWith("#a-") || !route()) { if (st.view === "list") renderList(); else if (st.view === "ley") { const y = body.scrollTop; openLey(st.cur, true); body.scrollTop = y; } } }).catch(() => {});
    map.addLayer({ id: "places-sel", type: "circle", source: "places", filter: ["==", ["get", "id"], ""], paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 11, 10, 17], "circle-color": "rgba(233,226,208,.18)", "circle-stroke-color": "#e9e2d0", "circle-stroke-width": 2 } });
    map.addLayer({ id: "places", type: "circle", source: "places", paint: { "circle-radius": rad, "circle-color": col, "circle-stroke-color": "#0d100f", "circle-stroke-width": 1.5 } });
    map.addLayer({ id: "places-l", type: "symbol", source: "places", minzoom: 6.2, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 12, "text-offset": [0, 1.2], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#e9e2d0", "text-halo-color": "#0d100f", "text-halo-width": 1.6 } });
    /* trails are rose: the one colour nothing else on the map has. A dark edge under the line keeps it clear of the lights it runs through */
    map.addLayer({ id: "trail-edge", type: "line", source: "trail", filter: ["==", ["geometry-type"], "LineString"], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#0b0f0e", "line-width": 9, "line-opacity": 0.6, "line-blur": 3 } }, "places-sel");
    map.addLayer({ id: "trail-line", type: "line", source: "trail", filter: ["==", ["geometry-type"], "LineString"], paint: { "line-color": "#ff3f74", "line-width": 2.5, "line-opacity": 1 } }, "places-sel");
    map.addLayer({ id: "trail-no", type: "symbol", source: "trail", filter: ["==", ["geometry-type"], "Point"], layout: { "text-field": ["get", "i"], "text-font": FONT, "text-size": 12, "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": "#0d100f" } });
    map.addLayer({ id: "me", type: "circle", source: "me", paint: { "circle-radius": 7, "circle-color": "#e9e2d0", "circle-stroke-color": "#a9d8d2", "circle-stroke-width": 3 } });

    /* The markers people see are drawn by js/light.js. These stay so that they can be tapped. */
    for (const id of ["witches", "anc", "pins", "crops", "cropf", "spot", "places-sel", "places"]) { map.setPaintProperty(id, "circle-opacity", 0); map.setPaintProperty(id, "circle-stroke-opacity", 0); }
    for (const id of ["leys", "leys-built", "ley-hot"]) map.setPaintProperty(id, "line-opacity", 0);
    map.setPaintProperty("crop", "line-opacity", 0.25); map.setPaintProperty("crop", "line-blur", 1.5);
    map.setPaintProperty("trail-no", "text-color", "#fff6e2"); map.setPaintProperty("trail-no", "text-halo-color", "#a02648"); map.setPaintProperty("trail-no", "text-halo-width", 2);
    map.setPaintProperty("trail-line", "line-opacity", 0); map.setPaintProperty("trail-edge", "line-width", 16); map.setPaintProperty("trail-edge", "line-blur", 9); map.setPaintProperty("trail-edge", "line-opacity", 0.55);
    const up = () => !st.heat || map.getZoom() > 8.4;
    lights = Light(map, { covered: () => !wide() && snap === "full", see: () => ({ place: up(), haunt: want("haunt"), stones: want("stones"), strange: want("strange"), pin: up() && want("haunt"), anc: !st.heat && want("stones"), crop: !st.heat && want("crop"), cropf: !st.heat && want("crop"), witch: !st.heat && want("witch"), ley: !st.heat && want("ley"), road: !st.heat && want("road"), leyOnly: st.on.size > 0 && [...st.on].every((k) => k === "ley" || k === "road"), glow: !st.heat && st.look.mist, cropOnly: st.on.has("crop"), witchOnly: st.on.has("witch") }) });
    if (location.hash.length > 3) lights.ready();
    lights.add("place", null, P); lights.add("pin", "haunt", H); lights.add("witch", "witch", G.witches.map((w) => ({ lon: w[0], lat: w[1], w: w[2] }))); lights.lines(L);
    if (A.length) lights.add("anc", "stones", A); if (CC.length) { lights.add("crop", "crop", CC.map((x) => ({ lon: x.lon, lat: x.lat, w: x.d.length }))); lights.add("cropf", "crop", CF); }
    map.on("click", (e) => {
      const pad = 14, box = [[e.point.x - pad, e.point.y - pad], [e.point.x + pad, e.point.y + pad]];
      const pf = map.queryRenderedFeatures(box, { layers: ["places"] });
      if (pf.length) { let best = pf[0], bd = 1e9; for (const f of pf) { const q = map.project(f.geometry.coordinates), d = Math.hypot(q.x - e.point.x, q.y - e.point.y); if (d < bd) { bd = d; best = f; } } openPlace(best.properties.id); return; }
      const near = (layer) => { const f = map.queryRenderedFeatures(box, { layers: [layer] }); let best = null, bd = 1e9; for (const x of f) { const q = map.project(x.geometry.coordinates), d = Math.hypot(q.x - e.point.x, q.y - e.point.y); if (d < bd) { bd = d; best = x; } } return best; };
      const hf = near("pins"); if (hf) { openHaunt(hf.properties.i); return; }
      const near2 = (l) => (map.getLayer(l) ? near(l) : null);
      const ff = near2("cropf"); if (ff) { openCropStory(ff.properties.i); return; }
      const af0 = near("anc"), cf = near2("crops");
      if (cf) { const dist = (f) => { const q = map.project(f.geometry.coordinates); return Math.hypot(q.x - e.point.x, q.y - e.point.y); }; if (!af0 || dist(cf) <= dist(af0)) { openCrop(cf.properties.i); return; } }
      const af = near("anc"); if (af) { openAncient(af.properties.i); return; }
      const lf = map.queryRenderedFeatures(e.point, { layers: ["leys-hit"] });
      if (lf.length) { openLey(lf[0].properties.id); return; }
      const wf = map.getLayoutProperty("witches", "visibility") === "visible" ? map.queryRenderedFeatures(box, { layers: ["witches"] }) : [];
      if (wf.length) toast(wf[0].properties.n + " accused of witchcraft, " + (wf[0].properties.pl || "this place"));
      else if (wide() ? st.view !== "list" && !st.trail : snap !== "peek") closeSheet();
    });
    for (const id of ["places", "pins", "anc", "crops", "cropf", "leys-hit"]) { map.on("mouseenter", id, () => (map.getCanvas().style.cursor = "pointer")); map.on("mouseleave", id, () => (map.getCanvas().style.cursor = "")); }
    map.on("moveend", (e) => { if (e.originalEvent && st.where === "me") st.where = "map"; if (st.view === "list" && !(st.where === "me")) { if (snap === "peek" && !wide()) nameButton(); else renderList(); } });
    /* town names arrive with the map's own pieces, sometimes just after it has stopped */
    map.on("idle", () => { if (snap === "peek" && !wide()) nameButton(); else if (st.view === "list" && /Around here/.test(head.textContent) && town(clearView().mid)) renderList(); });
    layerVis(); placeFilter();
    /* a place opened before the map was here is left as it is being read; the map only goes to it */
    if (early) { const x = st.view === "place" ? byId[st.cur] : st.view === "haunt1" ? H[st.cur] : null; if (!x) { renderList(); return; } if (st.trail) setTrail(trailById[st.trail]); highlight(st.view === "place" ? st.cur : null, null); if (st.view !== "place") spot(x); map.easeTo({ center: [x.lon, x.lat], zoom: st.view === "place" ? 9 : 10, offset: offs(), duration: 0 }); return; }
    setSnap(wide() ? "half" : "peek");
    if (!first) map.fitBounds([[-10.6, 49.9], [1.9, 59.2]], { padding: wide() ? padding() : { top: 120, bottom: 100, left: 10, right: 10 }, duration: 0 });
    route() || renderList();
  });

  /* ---------- controls ---------- */
  document.querySelectorAll("#kinds .chip").forEach((c) => c.addEventListener("click", () => {
    /* One tap shows just that kind. Another kind can be added to it, and tapping a lit one takes it off again. */
    const k = c.dataset.k; if (st.heat) setHeat(false); c.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); setKinds(k === "all" ? [] : st.on.has(k) ? [...st.on].filter((x) => x !== k) : [...st.on, k]); if (st.view !== "list" && !st.trail) closeSheet(); renderList();
  }));
  $("#q").addEventListener("input", (e) => { st.q = e.target.value.trim(); if (st.q && (st.on.size || st.heat)) { setHeat(false); setKinds([]); } renderList(); getTowns(); goTown(); if (st.q && snap === "peek") setSnap("half"); });
  $("#q").addEventListener("focus", getTowns);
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
    if (st.trail) { openTrail(st.trail); setSnap("half"); return; }
    /* keep what was in the middle of the map in the middle of what is left when the tray comes up */
    const mid = clearView().mid; st.where = "map"; setSnap("half"); renderList(); if (!far() && !st.q) map.easeTo({ center: mid, offset: offs(), duration: 450 });
  });
  $("#sh-x").addEventListener("click", closeSheet);
  function locate() {
    const show = () => { st.where = "me"; const c = { center: st.me, zoom: Math.max(map.getZoom(), 9.2) }; if (snap === "peek") setSnap("half"); renderList(); map.easeTo(Object.assign(c, { offset: offs(), duration: 900 })); };
    if (st.me) return show(); if (!navigator.geolocation) return toast("This browser can't share where you are");
    toast("Finding you", 2500);
    navigator.geolocation.getCurrentPosition((pos) => { st.me = [pos.coords.longitude, pos.coords.latitude]; if (map.getSource("me")) map.getSource("me").setData(fc([{ type: "Feature", geometry: { type: "Point", coordinates: st.me }, properties: {} }])); show(); }, (err) => toast(err && err.code === 1 ? "Location is switched off for this site. Turn it on for your browser in your phone's settings, then press this again. Or search for a town." : "Couldn't find where you are this time. Try again, or search for a town.", err && err.code === 1 ? 9000 : 5000), { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  }
  $("#b-locate").addEventListener("click", locate);
  addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!lp.hidden) toggleLayers(false); else closeSheet(); } });

  /* ---------- deep links ---------- */
  function route() { const h = location.hash.slice(1), way = /^t-([a-z0-9]+)\/p-([a-z0-9]+)$/.exec(h);
    /* a stop opened from the Trails page keeps its trail */
    if (way && trailById[way[1]] && byId[way[2]]) { if (window.maplibregl) openTrail(way[1]); else { st.trail = way[1]; st.order = trailById[way[1]].stops.slice(); } openPlace(way[2], true); return true; }
    if (h.startsWith("a-")) { const x = A.find((y) => y.id === h.slice(2)); if (x) { openAncient(x.i); return true; } } if (h.startsWith("s-")) { const x = H.find((y) => y.id === h.slice(2)); if (x) { openHaunt(x.i); return true; } } if (h.startsWith("h-")) { const x = H.find((y) => slug(y.n) === h.slice(2)); if (x) { openHaunt(x.i); return true; } } if (/^[pas]-/.test(h) && byId[h.slice(2)]) { openPlace(h.slice(2), true); return true; } if (h.startsWith("l-") && leyById[h.slice(2)]) { openLey(h.slice(2), true); return true; } if (h.startsWith("t-") && trailById[h.slice(2)]) { openTrail(h.slice(2)); return true; } return false; }
  addEventListener("hashchange", () => { route() || renderList(); });
  if (first) { early = true; if (wide()) setSnap("half"); route(); }

  /* ---------- the map itself ---------- */
  const [style] = await Promise.all([styleOn, libOn]);
  if (early) await new Promise((ok) => { requestAnimationFrame(() => setTimeout(ok, 30)); setTimeout(ok, 200); });   /* the place is on the screen before the phone is given the map to draw */
  dress(style); TOWNS = style.layers.filter((l) => l.type === "symbol" || (l.type === "line" && !/waterway|boundary|coast/.test(l.id))).map((l) => l.id);
  map = makeMap(style); map.touchZoomRotate.disableRotation(); window.__map = map; later.forEach(([k, a]) => map[k](...a));

  /* what people open next from here, fetched once the map has settled: the featured ghost and Places while the title is up, then the first of its pictures */
  map.once("idle", () => { const F = window.HI_FEATURED, row = F && F.row ? F.row.list.slice(0, 4).map((x) => x[3] || (byId[x[0]] && byId[x[0]].im && byId[x[0]].im.f)).filter(Boolean) : [];
    Ahead((F ? [F.story] : []).concat(["places.html"], row.map((f) => "img/" + f + "_t.jpg"), row.slice(0, 2).map((f) => "img/" + f + ".webp"), ["stories.html", "img/hub_moor.jpg"])); });
})();
