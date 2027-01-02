/* The Haunted Isles: choosing the places for a trip on the map. The same lights as the front page. A tap makes the light grow, puts a ring round it, brings it clear of the card and opens the card, with Add on it. The trip so far is drawn over the lights in amber.
   PickCard(el, { panel, closed }) is the card by itself, which a theme's map uses too. */
window.PickCard = function (el, o) {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); let now = null;
  const draw = () => { if (!now) return; const p = now, inn = o.panel.has(p.id), b = el.querySelector(".add"); b.disabled = inn; b.textContent = inn ? "Added" : "Add"; };
  function show(p) {
    now = p; el.hidden = false; el.innerHTML = (p.im || p.et ? '<img src="img/' + (p.im ? p.im.f + "_t" : p.et.f) + '.jpg"' + Trips.at(p.im) + ' alt="">' : '<span class="ph"><i class="glyph ' + p.k + '"></i></span>') + "<div><b>" + esc(p.n) + "</b><small>" + esc(p.pl) + "</small><span>" + esc(p.tag || p.story || "") + '</span><p class="bt"><button type="button" class="add"></button><button type="button" class="rd">Read about it</button></p></div><button type="button" class="x" aria-label="Close">&times;</button>';
    el.classList.remove("up"); void el.offsetWidth; el.classList.add("up"); draw();
  }
  const hide = () => { if (!now) return; now = null; el.hidden = true; if (o.closed) o.closed(); };
  el.addEventListener("click", (e) => { if (!now) return; if (e.target.closest(".x")) return hide(); if (e.target.closest(".add")) o.panel.add(now.id, draw); else if (e.target.closest(".rd") || e.target.closest("img")) Panel.read(o.panel, now); });
  return { show, hide, draw, now: () => now };
};
window.PickMap = async function (o) {
  "use strict";
  const box = o.box, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, wide = matchMedia("(min-width:900px)"), FONT = ["Noto Sans Regular"], fc = (f) => ({ type: "FeatureCollection", features: f });
  const [style] = await Promise.all([TripMap.style(), TripMap.load()]);
  const map = new maplibregl.Map({ container: o.el || "map", style, bounds: o.open || [[-10.6, 49.9], [1.9, 59.2]], fitBoundsOptions: { padding: 20 }, minZoom: 4, maxZoom: 16, fadeDuration: 150, dragRotate: false, pitchWithRotate: false, touchPitch: false, attributionControl: { compact: true } }); map.touchZoomRotate.disableRotation();
  await new Promise((ok) => map.once("style.load", ok));
  const S = (f) => o.P.filter(f), place = S((p) => !p.anc && !p.short), anc = S((p) => p.anc), pin = S((p) => p.short), kind = (p) => (p.anc ? 6 : p.short ? 3 : 0);
  const names = (id, L, min, col) => { map.addSource(id, { type: "geojson", data: fc(L.map((p) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lon, p.lat] }, properties: { n: p.n } }))) }); map.addLayer({ id, type: "symbol", source: id, minzoom: min, layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": min > 8 ? 11 : 12, "text-offset": [0, 1.1], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": col, "text-halo-color": "#0d100f", "text-halo-width": 1.6 } }); };
  names("anc-n", anc, 10, "#a89c62"); names("pin-n", pin, 9.4, "#b9d3cf"); names("place-n", place, 7.4, "#e9e2d0");
  const lights = Light(map, { box, crowd: o.crowd, covered: () => !o.shown(), see: () => ({ place: true, haunt: true, stones: true, strange: true, folk: true, pin: true, anc: map.getZoom() > 7, crop: false, cropf: false, witch: false, ley: false, road: false, leyOnly: false, glow: true, cropOnly: false, witchOnly: false }) });
  lights.add("place", null, place); lights.add("anc", "stones", anc); lights.add("pin", "haunt", pin); lights.ready();
  const thread = Threads(box, () => o.panel.stops().map((p) => map.project([p.lon, p.lat])), map);
  const card = PickCard(o.card, { panel: o.panel, closed: () => { lights.select(null); lights.spot(null); } });
  function pick(p, z) {
    if (kind(p)) { lights.select(null); lights.spot(p); } else { lights.select(p.id); lights.spot(p); } card.show(p);
    map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), z || 0), offset: wide.matches ? [0, 0] : [0, -70], duration: calm ? 0 : 650 });
  }
  map.on("click", (e) => {
    const { x, y } = e.point, far = (q) => { const p = map.project([q.lon, q.lat]); return Math.hypot(p.x - x, p.y - y); }, N = o.P.filter((p) => !p.anc || map.getZoom() > 7).map((p) => [far(p) + kind(p), p]).filter((q) => q[0] < 30).sort((a, b) => a[0] - b[0]);
    /* where lights are on top of each other it goes closer, so that the one that opens is the one that was meant */
    if (N[1] && N[1][0] < 17 && map.getZoom() < 11.5) { card.hide(); map.easeTo({ center: [(N[0][1].lon + N[1][1].lon) / 2, (N[0][1].lat + N[1][1].lat) / 2], zoom: map.getZoom() + 2, duration: calm ? 0 : 700 }); return; }
    if (N[0]) pick(N[0][1]); else card.hide();
  });
  map.on("mousemove", (e) => { map.getCanvas().style.cursor = place.concat(pin).some((q) => { const p = map.project([q.lon, q.lat]); return Math.hypot(p.x - e.point.x, p.y - e.point.y) < 18; }) ? "pointer" : ""; });
  const size = () => { map.resize(); lights.size(); thread(); }; new ResizeObserver(size).observe(box);
  return { map, pick, to: (a, z) => { card.hide(); map.easeTo({ center: [a.lon, a.lat], zoom: z || 9.6, duration: calm ? 0 : 900 }); }, draw: () => { thread(); card.draw(); }, size, hide: card.hide };
};
