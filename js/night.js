/* The Haunted Isles: small icons on the map for the nights when something comes back. Made like the favicon: one flat pale shape with
   dark holes cut in it, on a dark rounded tile, drawn on a 64 by 64 square.
   A TEST: it does nothing at all unless the address ends in ?night=test (all six) or ?night=ID (one of them). */
window.Night = (function () {
  "use strict";
  const INK = "#0d100f", BONE = "#c9ece7";
  /* each part is [colour, path, and a line width if it's a line]. B is the pale shape, K is cut out of it */
  const ICON = {
    knighton: { at: [50.678, -1.1998], p: [["B", "M10 55V29L21 14L32 26L43 14L54 29V55Z", 3], ["K", "M17 30h8v8h-8ZM28 30h8v8h-8ZM39 30h8v8h-8ZM17 43h8v8h-8ZM39 43h8v8h-8Z"], ["K", "M28 57V46a4 4 0 0 1 8 0V57Z"]] },
    arthurstone: { at: [51.5937, -4.1794], p: [["B", "M9 32C9 20 19 11 33 11C47 11 56 19 56 29C56 36 50 38 43 38L18 39C12 39 9 37 9 32Z"], ["B", "M17 38L14 53M32 38L32 53M48 36L51 53", 7], ["K", "M27 12L23 22L29 29", 2.6]] },
    hoofmarks: { at: [50.682, -3.4663], p: [["B", "M16 54C9.500 45 11 33.500 21 33.500S32.500 45 26 54", 6.5], ["B", "M38 31C31.500 22 33 10.500 43 10.500S54.500 22 48 31", 6.5]] },
    blickling: { at: [52.8117, 1.2317], p: [["B", "M9 17C20 10 44 10 55 17L52 35C49 44 42 46 32 46S15 44 12 35Z", 3], ["K", "M21 21h22v13h-22Z"], ["B", "M25 35c0-7 3-9 7-9s7 2 7 9Z"], ["K", "M17 37.500a10.500 10.500 0 1 0 .01 0ZM47 37.500a10.500 10.500 0 1 0 .01 0Z"], ["B", "M17 40.500a7.500 7.500 0 1 0 .01 0ZM47 40.500a7.500 7.500 0 1 0 .01 0Z"], ["K", "M17 45a3 3 0 1 0 .01 0ZM47 45a3 3 0 1 0 .01 0Z"]] },
    odonoghue: { at: [52.0411, -9.5314], p: [["B", "M14 46C14 30 18 18 31 13L32 6L38 12C46 16 51 23 54 30C56 35 50 39 46 35C43 32 40 32 37 32C38 37 41 40 42 46Z", 1.5], ["K", "M38 20a2.700 3.200 0 1 0 .01 0Z"], ["K", "M25 21C20 27 19 34 20 42", 2.6], ["B", "M7 53q6-7 12.500 0t12.500 0t12.500 0t12.500 0", 5.5]] },
    montrose: { at: [56.726, -2.462], p: [["B", "M7 18H57M11 38H53", 6.5], ["B", "M18 18V38M46 18V38", 3], ["B", "M32 17a12 12 0 1 0 .01 0Z"], ["K", "M32 23a6 6 0 1 0 .01 0Z"], ["B", "M32 26a3 3 0 1 0 .01 0Z"], ["B", "M27 41L22 50M37 41L42 50", 3.4], ["B", "M21 46a4.500 4.500 0 1 0 .01 0ZM43 46a4.500 4.500 0 1 0 .01 0Z"]] },
  };
  for (const id in ICON) ICON[id].p.forEach((q) => { q[1] = new Path2D(q[1]); });
  const tile = new Path2D("M14 0H50A14 14 0 0 1 64 14V50A14 14 0 0 1 50 64H14A14 14 0 0 1 0 50V14A14 14 0 0 1 14 0Z");
  /* one icon, its middle at x, y and s across */
  function one(g, id, x, y, s) {
    g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 64, s / 64); g.fillStyle = INK; g.fill(tile); g.lineCap = g.lineJoin = "round";
    for (const [c, path, w] of ICON[id].p) { g.fillStyle = g.strokeStyle = c === "B" ? BONE : INK; if (w && w > 3.1 || w === 2.6 || (w === 3 && id === "montrose")) { g.lineWidth = w; g.stroke(path); } else { g.fill(path); if (w) { g.lineWidth = w; g.stroke(path); } } } g.restore();
  }
  function start(map, ids) {
    const cv = document.createElement("canvas"), g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, D = Math.min(3, devicePixelRatio || 1); cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:fixed;inset:0;z-index:1;pointer-events:none;width:100%;height:100%"; (document.getElementById("light") || document.getElementById("map")).after(cv);
    const size = () => { cv.width = innerWidth * D; cv.height = innerHeight * D; }; size(); addEventListener("resize", size); let last = 0;
    const draw = (n) => { const z = map.getZoom(), s = 26 + Math.max(0, Math.min(1, (z - 4.6) / 4)) * 14; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      ids.forEach((id, i) => { const o = ICON[id], p = map.project([o.at[1], o.at[0]]); p.y -= (s - 26) * 0.55; if (p.x < -40 || p.x > innerWidth + 40 || p.y < -40 || p.y > innerHeight + 40) return; const b = 0.5 + 0.5 * Math.sin(calm ? 1 : n / 1500 + i), r = s * (0.95 + 0.12 * b), q = g.createRadialGradient(p.x, p.y, s * 0.4, p.x, p.y, r); q.addColorStop(0, "rgba(201,236,231," + (0.24 + 0.3 * b) + ")"); q.addColorStop(1, "rgba(201,236,231,0)"); g.fillStyle = q; g.fillRect(p.x - r, p.y - r, r * 2, r * 2); one(g, id, p.x, p.y, s); }); };
    map.on("render", () => { if (map.isMoving() || calm) draw(performance.now()); }); if (calm) { draw(0); return; } const f = (n) => { requestAnimationFrame(f); if (document.hidden || n - last < 60) return; last = n; draw(n); }; requestAnimationFrame(f);
  }
  const want = new URLSearchParams(location.search).get("night"), ids = want === "test" ? Object.keys(ICON) : ICON[want] ? [want] : [];
  if (ids.length) { const wait = () => (window.__map && window.__map.loaded() ? start(window.__map, ids) : setTimeout(wait, 200)); wait(); }
  return { ICON, one };
})();
