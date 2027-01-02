/* The Haunted Isles: the map of a trip, wherever one is shown: on the trip's own page, beside the list while places are being chosen, and, in pink, on a theme.
   TripMap({ box, stops: () => places, go: (i, ms) => {}, near }) gives back { map, fit, view, all }. The whole of it is in view to begin with. Stops whose numbers would cover each other share a marker, and a tap on that goes closer. "near" is where its buttons go, "Zoom in on stops 1 to 5" and "See the whole trip".
   A theme adds { pink, plain, many, open }: open() is true while the map fills the screen and can be moved about. */
(function () {
  "use strict";
  const LIB = "maplibre-4.7.1"; let lib = null, sty = null;
  /* the map's own code, asked for the first time that a map is wanted */
  const load = () => (window.maplibregl ? Promise.resolve() : lib || (lib = new Promise((ok, no) => {
    if (!document.querySelector('link[href*="' + LIB + '"]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "css/" + LIB + ".css"; document.head.appendChild(l); }
    const go = (n) => { const s = document.createElement("script"); s.src = "js/" + LIB + ".js"; s.onload = ok; s.onerror = () => (n < 4 ? setTimeout(() => go(n + 1), 800 * 2 ** n) : no()); document.head.appendChild(s); }; go(0);
  })));
  function ground(style) {
    /* names in our own letters only: the rest came with nine more files of lettering, for countries that nobody goes to on these maps. And no sheet of icons (116 KB) for the one arrow that was used from it, which comes by itself when somebody is close enough to a one-way street (James, 29 December 2026: "make everything load faster") */
    delete style.sprite; for (const l of style.layers) { if (l.layout && Array.isArray(l.layout["text-field"]) && l.layout["text-field"][0] === "case") l.layout["text-field"][2] = ["get", "name:latin"]; if (l.layout && /circle-11/.test(JSON.stringify(l.layout["icon-image"] || ""))) delete l.layout["icon-image"]; }
    for (const l of style.layers) {
      const p = (l.paint = l.paint || {}), id = l.id;
      if (l.type === "background") p["background-color"] = "#101917";
      else if (l.type === "fill") { if (/water/.test(id)) p["fill-color"] = "#04080b"; else if (/wood|park|landcover/.test(id)) { p["fill-color"] = "#141c18"; p["fill-opacity"] = 0.7; } else if (/building/.test(id)) p["fill-color"] = "#1a201d"; else if (/residential/.test(id)) p["fill-color"] = "#151b18"; }
      else if (l.type === "line") { if (/waterway/.test(id)) p["line-color"] = "#04080b"; else if (/motorway/.test(id)) p["line-color"] = /casing/.test(id) ? "#0d100f" : "#3b4741"; else if (/highway|road/.test(id)) p["line-color"] = /casing/.test(id) ? "#0d100f" : "#28312d"; else if (/railway/.test(id)) p["line-color"] = "#1d2421"; else if (/boundary/.test(id)) (l.layout = l.layout || {}).visibility = "none"; }
      else if (l.type === "symbol") { p["text-color"] = /city|country|state/.test(id) ? "#b8b3a2" : "#7f7c70"; p["text-halo-color"] = "#0d100f"; p["text-halo-width"] = 1.2; if (/country|state|continent/.test(id)) (l.layout = l.layout || {}).visibility = "none"; }
    }
    return style;
  }
  /* with no signal there's no land to draw, but the way round is still worth seeing */
  const BARE = { version: 8, sources: {}, layers: [{ id: "background", type: "background", paint: { "background-color": "#101917" } }] };
  const style = async () => ground(JSON.parse(JSON.stringify(await (sty || (sty = navigator.onLine === false ? Promise.resolve(BARE) : Get("https://tiles.openfreemap.org/styles/dark").catch(() => BARE))))));
  const HANDS = ["scrollZoom", "boxZoom", "dragPan", "keyboard", "doubleClickZoom", "touchZoomRotate"];

  window.TripMap = async function (o) {
    const box = o.box, near = o.near; let S = o.stops(), st; try { [st] = await Promise.all([style(), load()]); } catch (e) { return null; }
    S = o.stops(); if (!S.length) return null;
    /* some browsers can't draw a map at all. The page gets null, and carries on without one */
    let map; try { map = new maplibregl.Map({ container: box, style: st, center: [S[0].lon, S[0].lat], zoom: 8, interactive: !!o.open, attributionControl: false, preserveDrawingBuffer: true, fadeDuration: 0, dragRotate: false, pitchWithRotate: false, touchPitch: false }); } catch (e) { return null; }
    { let asked = false; map.on("styleimagemissing", (e) => { if (e.id !== "oneway" || asked) return; asked = true; map.loadImage("img/map-oneway.png").then((r) => { if (!map.hasImage("oneway")) map.addImage("oneway", r.data, { pixelRatio: 2 }); }).catch(() => { asked = false; }); }); }
    if (o.open) { map.touchZoomRotate.disableRotation(); hands(false); }
    function hands(on) { HANDS.forEach((h) => map[h][on ? "enable" : "disable"]()); if (on) map.touchZoomRotate.disableRotation(); }
    /* the whole trip, or only the stops that are close together when somebody asks for them */
    let only = null; const view = (ms) => { S = o.stops(); if (!S.length) return; const L = (only || S).filter((p) => S.includes(p)); map.resize(); if (S.length === 1) { map.jumpTo({ center: [S[0].lon, S[0].lat], zoom: S[0].isle ? 13 : 10 }); return; } const b = new maplibregl.LngLatBounds(); L.forEach((p) => b.extend([p.lon, p.lat])); map.fitBounds(b, { padding: o.pad ? o.pad() : 44, maxZoom: 16 /* as close as it takes to tell them apart. It stopped at 12, so three stops in one town were one marker in the middle of an empty map (James, 2 January 2027, 06:33) */, duration: ms || 0 }); };
    const fit = () => { only = null; view(); };
    fit(); addEventListener("resize", () => { if (!o.open || !o.open()) view(); });
    let marks = []; const ms = matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 900;
    const close = (g) => { S = o.stops(); only = g.i.map((i) => S[i]); buttons(); view(ms); };
    const buttons = () => { if (!near) return; const say = (a) => (a.length > 2 && a[a.length - 1] - a[0] === a.length - 1 ? a[0] + 1 + " to " + (a[a.length - 1] + 1) : a.slice(0, -1).map((i) => i + 1).join(", ") + " and " + (a[a.length - 1] + 1)); near.innerHTML = (only ? '<button type="button" data-all>See the whole trip</button>' : "") + marks.map((g, n) => (g.i.length > 1 && !(only && g.i.length === only.length) ? '<button type="button" data-g="' + n + '">Zoom in on stops ' + say(g.i) + "</button>" : "")).join(""); };
    if (near) near.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.g) return close(marks[b.dataset.g]); only = null; buttons(); view(ms); });
    /* a number on the map goes to that stop. One that several stops share zooms in on them first, unless it is already as close as it goes */
    const hit = (e) => { const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, off = (q) => Math.hypot(Math.max(0, Math.abs(q.x - x) - (q.w || 0)), q.y - y); return marks.filter((q) => off(q) < 24).sort((a, b) => off(a) - off(b))[0]; };
    const press = (e) => { const g = hit(e); if (!g) { if (o.miss) o.miss(); return; } if (g.i.length > 1 && !(only && g.i.length === only.length)) return close(g); o.go(g.i[0], ms); };
    if (o.open) map.on("click", (e) => press(e.originalEvent)); else if (o.go) box.addEventListener("click", press);   /* a map that can be dragged knows a drag from a tap */
    if (o.go) box.addEventListener("mousemove", (e) => { const c = hit(e) ? "pointer" : ""; box.style.cursor = c; if (o.open) map.getCanvas().style.cursor = c; });
    let again = null; map.once("style.load", () => {   /* the route is drawn at once, and the land comes in under it */ again = window.Threads(box, () => o.stops().map((p) => map.project([p.lon, p.lat])), map, (g, fresh) => { marks = g; if (fresh && !map.isMoving()) buttons(); }, o); }); map.on("moveend", () => setTimeout(buttons, 60));
    return { map, fit: () => { fit(); if (again) again(); }, view, hands, all: () => { only = null; buttons(); view(ms); }, close: () => !!only };
  };
  Object.assign(window.TripMap, { load, style, HANDS });
})();
