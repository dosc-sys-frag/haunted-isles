/* The Haunted Isles: a county's page. Its map is the one on the front page, with the same ground, lights, mist and lines (js/light.js), opened on the county, and with the names of the roads and the days out on it as well. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#comap"), card = $("#cocard"), D = JSON.parse($("#codata").textContent), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, FONT = ["Noto Sans Regular"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), fc = (f) => ({ type: "FeatureCollection", features: f }), pt = (x, p) => ({ type: "Feature", geometry: { type: "Point", coordinates: [x.lon, x.lat] }, properties: Object.assign({ n: x.n }, p) });
  if (window.Reels) Reels();
  /* the day out, put on a road trip */
  document.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-from]"); if (!a) return; e.preventDefault(); if (a.busy) return; a.busy = true;
    try { const [G, TR] = await Promise.all([Get("data/guide.json"), Get("data/trails.json")]), by = Object.fromEntries((await Trips.world(G)).map((p) => [p.id, p])), t = TR.find((x) => x.id === a.dataset.from); Trips.choose({ ids: t.stops.filter((x) => by[x]), n: t.n, by: (x) => by[x] }); } catch (x) { location.href = a.href; } a.busy = false;
  });

  /* A still of the map is there from the start (img/map_<county>.webp, tools/still.py). The live one is brought in once the page has settled, or as soon as somebody touches it. */
  const still = $("#costill"), rest = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 300 }) : setTimeout(ok, 30)));
  await new Promise((ok) => { const go = () => ok(), ready = () => setTimeout(go, 1800); if (document.readyState === "complete") ready(); else addEventListener("load", ready); ["pointerdown", "scroll", "keydown"].forEach((t) => addEventListener(t, go, { once: true, passive: true })); });
  /* ---------- what is on it ---------- */
  const lib = new Promise((ok, no) => { const go = (n) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js"; s.onload = ok; s.onerror = () => (n < 4 ? setTimeout(() => go(n + 1), 800 * 2 ** n) : no()); document.head.appendChild(s); }; go(0); });
  let G, T, A, C, style;
  try { [G, T, A, C, style] = await Promise.all([Get("data/guide.json"), Get("data/trails.json"), Get("data/ancient.json"), Get("data/crops.json"), fetch("https://tiles.openfreemap.org/styles/dark").then((r) => r.json()), lib]); } catch (e) { box.hidden = true; $("#cokinds").hidden = true; document.querySelectorAll(".co-on").forEach((b) => (b.hidden = true)); return; }
  const mine = (x) => D.ends.includes(String(x).split(",").pop().trim()), P = G.places.filter((p) => D.ids.includes(p.id)), L = G.leys.filter((l) => D.lines.includes(l.id)), by = Object.fromEntries(P.map((p) => [p.id, p])), KIND = { ley: "Ley line", long: "Long line", built: "Built in a line", sky: "Sun line", path: "Corpse road", road: "Old road" };
  const H = G.haunts.filter((h) => mine(h[7])).map((h) => ({ sort: "pin", k: "haunt", lon: h[0], lat: h[1], n: h[2], t: h[3], id: h[6], pl: h[7], im: h[9], u: "s-" + h[6] })), S = A.filter((a) => mine(a[7])).map((a) => ({ sort: "anc", k: "stones", lon: a[0], lat: a[1], n: a[2], t: a[4], id: a[6], pl: a[7], im: a[9], u: "a-" + a[6] }));
  const CC = C.c.filter((x) => mine(x[3])).map((x) => ({ sort: "crop", k: "crop", lon: x[0], lat: x[1], n: x[2], pl: x[3], w: x[5].length, d: x[5] })), CF = C.f.filter((x) => mine(x[3])).map((x) => ({ sort: "cropf", k: "crop", lon: x[0], lat: x[1], n: x[2], pl: x[3] + ", " + x[4], t: x[5] })), ALL = P.map((p) => Object.assign(Object.create(p), { sort: "place" })).concat(H, S, CC, CF);
  const on = new Set(); let SP = [], day = null, part = -1, map, lights, seen = true, big = false;
  const want = (k) => !on.size || on.has(k), shown = (x) => want(x.k), line = (l) => want(l.k === "road" || l.k === "path" ? "road" : "ley"), run = (l) => (l.id === "apollo" || l.bend ? l.ll : [l.ll[0], l.ll[l.ll.length - 1]]);

  await rest(); Ground(style); window.__cmap = map = new maplibregl.Map({ container: "map", style, bounds: [[D.box[0], D.box[1]], [D.box[2], D.box[3]]], fitBoundsOptions: { padding: pad() }, fadeDuration: 150, minZoom: 6, maxZoom: 17, maxBounds: [[D.box[0] - 1.6, D.box[1] - 1.7], [D.box[2] + 1.6, D.box[3] + 1.5]], attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: true, locale: { "CooperativeGesturesHandler.MobileHelpText": "Use two fingers to move the map", "CooperativeGesturesHandler.WindowsHelpText": "Hold Ctrl and scroll to go closer", "CooperativeGesturesHandler.MacHelpText": "Hold \u2318 and scroll to go closer" } });
  map.touchZoomRotate.disableRotation();
  function pad() { const s = innerWidth < 700 && part < 0 && !day ? 22 : 46; return { top: part < 0 && !day ? 26 : 74, bottom: 48, left: s, right: s }; }
  const names = (id, src, min, col, size, off) => map.addLayer({ id, type: "symbol", source: src, minzoom: min, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": size, "text-offset": [0, off], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": col, "text-halo-color": "#0d100f", "text-halo-width": 1.6 } });
  map.once("style.load", async () => {
    const src = (id, f) => map.addSource(id, { type: "geojson", data: fc(f) }), ln = (c, p) => ({ type: "Feature", geometry: { type: "LineString", coordinates: c }, properties: p || {} });
    src("leys", L.map((l) => ln(run(l), { id: l.id, n: l.n, r: l.k === "road" || l.k === "path" ? 1 : 0 })));
    src("trail", []); map.addLayer({ id: "trail-edge", type: "line", source: "trail", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#0b0f0e", "line-width": 16, "line-blur": 9, "line-opacity": 0.55 } });
    src("crops", CC.map((x) => pt(x))); src("anc", S.map((x) => pt(x))); src("pins", H.map((x) => pt(x))); src("places", P.map((x) => pt(x, { k: x.k, id: x.id }))); src("spots", []); src("stops", []);
    map.addLayer({ id: "road-l", type: "symbol", source: "leys", minzoom: 7.4, layout: { "symbol-placement": "line", "symbol-spacing": 420, "text-field": ["get", "n"], "text-font": FONT, "text-size": 11, "text-letter-spacing": 0.06, "text-offset": [0, -0.9], "text-max-angle": 60 }, paint: { "text-color": ["match", ["get", "r"], 1, "#c9aeea", "#d8c678"], "text-halo-color": "#0d100f", "text-halo-width": 1.5 } });
    names("crops-l", "crops", 9, "#d3b862", 10.5, 0.9); names("anc-l", "anc", 8.4, "#a89c62", 10.5, 0.8); names("pins-l", "pins", 8, "#b9d3cf", 11, 0.9); names("spots-l", "spots", 7, "#e6d9f6", 11.5, 0.7); names("places-l", "places", 6.2, "#e9e2d0", innerWidth < 700 ? 11.5 : 12, 1.2);
    map.addLayer({ id: "stops-l", type: "symbol", source: "stops", layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 15, "text-offset": [0, -1.15], "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": "#fff6e2", "text-halo-color": "#a02648", "text-halo-width": 2 } });
    await rest(); cut(); lights = Light(map, { box, clip: () => trace(), covered: () => !seen, see: () => ({ place: true, haunt: want("haunt"), stones: want("stones"), strange: want("strange"), folk: want("folk"), pin: want("haunt"), anc: want("stones"), crop: want("crop"), cropf: want("crop"), witch: false, ley: want("ley"), road: want("road"), leyOnly: on.size > 0 && [...on].every((k) => k === "ley" || k === "road"), glow: true, cropOnly: on.has("crop"), witchOnly: false }) });
    lights.add("place", null, P); lights.add("pin", "haunt", H); lights.add("anc", "stones", S); lights.add("crop", "crop", CC); lights.add("cropf", "crop", CF); lights.lines(L);
    new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) lights.refresh(); }).observe(box);
    new ResizeObserver(() => { map.resize(); lights.size(); }).observe(box); show(); lights.ready();
    if (map.loaded()) still.classList.add("off"); else map.once("idle", () => still.classList.add("off")); setTimeout(() => still.classList.add("off"), 2500);
  });

  /* ---------- the county by itself: everything past its edge is put in the dark, with a pool of light round any place that stands out there, such as the Goodwin Sands ---------- */
  function trace() { return D.area.map((r) => r.map((q) => { const p = map.project(q); return [p.x, p.y]; })); }
  function cut() {
    const cv = document.createElement("canvas"), c = cv.getContext("2d"); cv.id = "cut"; cv.setAttribute("aria-hidden", "true"); $("#map").after(cv);
    const inside = (x) => { let k = false; for (const r of D.area) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > x.lat !== r[j][1] > x.lat && x.lon < (r[j][0] - r[i][0]) * (x.lat - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k; }, OUT = P.concat(H, S, CC).filter((x) => !inside(x));
    const draw = () => {
      const W = box.clientWidth, H2 = box.clientHeight, K = Math.min(1.75, devicePixelRatio || 1); if (cv.width !== Math.round(W * K) || cv.height !== Math.round(H2 * K)) { cv.width = Math.round(W * K); cv.height = Math.round(H2 * K); } c.setTransform(K, 0, 0, K, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, W, H2); c.fillStyle = "rgba(5,9,11,.95)"; c.fillRect(0, 0, W, H2);
      const path = () => { c.beginPath(); for (const r of trace()) { r.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); } }; c.lineJoin = "round"; c.globalCompositeOperation = "destination-out"; path(); c.fillStyle = "#000"; c.fill(); for (const [w, a] of [[34, 0.12], [22, 0.16], [12, 0.2], [5, 0.3]]) { c.strokeStyle = "rgba(0,0,0," + a + ")"; c.lineWidth = w; c.stroke(); }
      for (const x of OUT) { const p = map.project([x.lon, x.lat]), r = 66, g = c.createRadialGradient(p.x, p.y + 8, 6, p.x, p.y + 8, r); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.5, "rgba(0,0,0,.85)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(p.x - r, p.y + 8 - r, r * 2, r * 2); }
      /* and a little round every name, so that the ones on the coast can be read */
      const lift = (o, dy, rx, ry) => { const p = map.project(o); if (p.x < -80 || p.y < -80 || p.x > W + 80 || p.y > H2 + 80) return; c.save(); c.translate(p.x, p.y + dy); c.scale(rx / 50, ry / 50); const g = c.createRadialGradient(0, 0, 0, 0, 0, 50); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.72, "rgba(0,0,0,.92)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(-50, -50, 100, 100); c.restore(); };
      for (const x of P) if (shown(x)) lift([x.lon, x.lat], 21, 68, 24); if (day) for (const i of day.stops) if (by[i]) lift([by[i].lon, by[i].lat], -17, 22, 20); for (const q of SP) lift(q, 14, 58, 18);
      c.globalCompositeOperation = "lighter"; path(); for (const [w, a] of [[9, 0.07], [4.5, 0.12], [1.1, 0.6]]) { c.strokeStyle = "rgba(150,214,206," + a + ")"; c.lineWidth = w; c.stroke(); }
    }; map.on("render", draw); map.on("resize", draw); draw();
  }

  /* ---------- choosing ---------- */
  function show() {
    const v = (id, y) => map.getLayer(id) && map.setLayoutProperty(id, "visibility", y ? "visible" : "none"); v("pins-l", want("haunt")); v("anc-l", want("stones")); v("crops-l", want("crop")); v("road-l", want("ley") || want("road"));
    map.setFilter("road-l", want("ley") && want("road") ? null : ["==", ["get", "r"], want("road") ? 1 : 0]); map.setFilter("places-l", on.size ? ["in", ["get", "k"], ["literal", [...on]]] : null);
    document.querySelectorAll("#cokinds button").forEach((b) => b.setAttribute("aria-pressed", on.has(b.dataset.k))); lights.refresh();
  }
  /* the key under the map. One kind at a time: a tap shows only that, and another tap on it brings everything back */
  $("#cokinds").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || !lights) return; const k = b.dataset.k, only = on.has(k); on.clear(); if (!only) on.add(k); $("#cokinds").classList.toggle("one", !only); shut(); show(); });
  const go = (b, max) => map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: pad(), maxZoom: max || 12, duration: calm ? 0 : 1100 });
  /* a part of the county, or a day out, is asked for from its own place further down the page. The button on the map puts the whole county back */
  function view(g, t) {
    shut(); day = t ? T.find((x) => x.id === t) : null; part = g; $("#coall").hidden = part < 0 && !day; if (on.size) { on.clear(); $("#cokinds").classList.remove("one"); show(); } const Q = day ? day.stops.map((x) => by[x]).filter(Boolean) : [];
    lights.trail(Q.length ? Q : null); map.getSource("trail").setData(fc(Q.length ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: Q.map((p) => [p.lon, p.lat]) } }] : [])); map.getSource("stops").setData(fc(Q.map((p, i) => ({ type: "Feature", properties: { n: String(i + 1) }, geometry: { type: "Point", coordinates: [p.lon, p.lat] } }))));
    if (day) go([Math.min(...Q.map((p) => p.lon)), Math.min(...Q.map((p) => p.lat)), Math.max(...Q.map((p) => p.lon)), Math.max(...Q.map((p) => p.lat))]); else go(part < 0 ? D.box : D.groups[part]);
  }
  $("#coall").addEventListener("click", () => view(-1, null));
  document.addEventListener("click", (e) => { const b = e.target.closest(".co-on"); if (!b || !lights) return; view(b.dataset.g ? +b.dataset.g : -1, b.dataset.t || null); box.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); });

  /* ---------- a light, and what it is ---------- */
  function shut() { if (card.hidden) return; card.hidden = true; lights.select(null, null); lights.spot(null); SP = []; map.getSource("spots").setData(fc([])); }
  function open(h, im) { const p = im && im.f ? '<img src="img/' + im.f + '_t.jpg" alt=""' + (im.p ? ' style="object-position:' + im.p + '"' : "") + ">" : ""; card.innerHTML = h(p, p ? "c" : "c no") + '<button type="button" aria-label="Close">&times;</button>'; card.hidden = false; }
  const link = (href, x, cls) => "<a " + cls + ' href="' + href + '"' + x;
  function pick(x) {
    shut(); const body = (a, b, t, m) => "<span><b>" + esc(a) + "</b><small>" + esc(b) + "</small><span>" + esc(t) + "</span>" + (m ? "<em>" + m + "</em>" : "") + "</span></a>";
    if (x.sort === "place") { lights.select(x.id, null); open((p, c) => link("places/" + x.u + "/", ' data-p="' + x.id + '">', 'class="' + c + '"') + p + body(x.n, x.pl, x.tag), x.im); }
    else if (x.sort === "crop") { lights.spot(x); open((p, c) => link("index.html#c-" + x.lon + "," + x.lat, ">", 'class="' + c + '"') + body(x.n, "Crop circle, " + x.pl, x.d.map((q) => q[0]).join(", "), "See it on the big map")); }
    else if (x.sort === "cropf") { lights.spot(x); open((p, c) => '<div class="' + c + '">' + body(x.n, x.pl, x.t).replace("</a>", "</div>")); }
    else { lights.spot(x); open((p, c) => link("index.html#" + x.u, ">", 'class="' + c + '"') + p + body(x.n, x.pl, x.t), x.im); }
  }
  /* a road or a ley shows the places along it as well */
  function way(l) { shut(); lights.select(null, l.id); SP = l.ll; map.getSource("spots").setData(fc(l.m.map((n, i) => ({ type: "Feature", properties: { n }, geometry: { type: "Point", coordinates: l.ll[i] } })))); open((p, c) => link("index.html#l-" + l.id, ">", 'class="' + c + '"') + "<span><b>" + esc(l.n) + "</b><small>" + KIND[l.k] + "</small><span>" + esc(l.note) + "</span><em>" + (l.story ? "Read the rest" : "See it on the big map") + "</em></span></a>"); }
  card.addEventListener("click", (e) => { if (e.target.closest("button")) shut(); });
  map.on("click", (e) => {
    if (!lights) return; const { x, y } = e.point, far = (q) => Math.hypot(q.x - x, q.y - y), N = ALL.filter(shown).map((o) => [far(map.project([o.lon, o.lat])) + (o.sort === "place" ? 0 : 6), o]).filter((o) => o[0] < 30).sort((a, b) => a[0] - b[0]);
    /* where lights are on top of each other it goes closer, so that the one that opens is the one that was meant */
    if (N[1] && N[1][0] < 17 && map.getZoom() < 11.5) { map.easeTo({ center: [(N[0][1].lon + N[1][1].lon) / 2, (N[0][1].lat + N[1][1].lat) / 2], zoom: map.getZoom() + 2, duration: calm ? 0 : 800 }); shut(); return; }
    if (N[0]) { pick(N[0][1]); return; }
    let best = null, bd = 15; for (const l of L) if (line(l)) { const Q = run(l).map((q) => map.project(q)); for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], dx = b.x - a.x, dy = b.y - a.y, u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a.x + dx * u - x, a.y + dy * u - y); if (d < bd) { bd = d; best = l; } } }
    if (best) way(best); else shut();
  });

  /* ---------- filling the screen ---------- */
  function fill(v) { big = v; box.classList.toggle("full", v); v ? box.appendChild($("#cokinds")) : box.after($("#cokinds")); document.documentElement.classList.toggle("mapfull", v); document.documentElement.style.overflow = v ? "hidden" : ""; $("#cobig").setAttribute("aria-label", v ? "Back to the page" : "Fill the screen with the map"); const g = map.cooperativeGestures; if (g) g[v ? "disable" : "enable"](); map.resize(); if (lights) lights.size(); if (card.hidden && !day) go(part < 0 ? D.box : D.groups[part]); }
  $("#cobig").addEventListener("click", () => fill(!big)); addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!card.hidden) shut(); else if (big) fill(false); } });
})();
