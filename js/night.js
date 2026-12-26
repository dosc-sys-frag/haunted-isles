/* The Haunted Isles: small icons on the map for the nights when something comes back. Made like the favicon: one flat pale shape with
   dark holes cut in it, on a dark rounded tile, drawn on a 64 by 64 square.
   A TEST: it does nothing at all unless the address ends in ?night=test (all six) or ?night=ID (one of them). */
window.Night = (function () {
  "use strict";
  const INK = "#0d100f", BONE = "#c9ece7", GLOW = "255,140,46";
  /* each part is [colour, path, and a line width if it's a line]. B is the pale shape, K is cut out of it */
  const ICON = {
    knighton: { at: [50.678, -1.1998], p: [["B", "M9 55V29L20.500 13L32 26L43.500 13L55 29V55Z", 3], ["K", "M15.500 29h10v9h-10ZM38.500 29h10v9h-10ZM15.500 43.500h8v8h-8ZM40.500 43.500h8v8h-8Z"], ["K", "M27 57V46a5 5 0 0 1 10 0V57Z"]] },
    /* a great slab lying across standing stones, a little on the slope */
    arthurstone: { at: [51.5937, -4.1794], p: [["B", "M7 27L12 17L30 11L49 13L58 21L56 29L36 32L14 33Z", 3], ["B", "M13 37L21 36L22 54H11ZM29 36L36 35.500L37 54H28ZM45 34.500L53 33.500L55 54H44Z", 2]] },
    hoofmarks: { at: [50.682, -3.4663], p: [["B", "M16 54C9.500 45 11 33.500 21 33.500S32.500 45 26 54", 6.5], ["B", "M38 31C31.500 22 33 10.500 43 10.500S54.500 22 48 31", 6.5]] },
    /* an old coach from the side: a domed roof, a round-bottomed body slung between two spoked wheels */
    blickling: { at: [52.8117, 1.2317], p: [["B", "M9 15C18 6 46 6 55 15Z", 3], ["B", "M13 19H51L48 33C45 43 39 45 32 45S19 43 16 33Z", 2], ["K", "M18 22.500h7v9h-7ZM28.500 22.500h7v9h-7ZM39 22.500h7v9h-7Z"], ["K", "M14 32a13 13 0 1 0 .01 0ZM50 32a13 13 0 1 0 .01 0Z"], ["B", "M14 36.500a9 9 0 1 0 .01 0ZM50 36.500a9 9 0 1 0 .01 0Z", 3.6], ["B", "M14 37V54M5.500 45.500H22.500M50 37V54M41.500 45.500H58.500", 3.2]] },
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
    const draw = (n) => { const z = map.getZoom(), s = 20 + Math.max(0, Math.min(1, (z - 4.6) / 4)) * 18; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      ids.forEach((id, i) => { const o = ICON[id], p = map.project([o.at[1], o.at[0]]); p.y -= (s - 20) * 0.45; if (p.x < -60 || p.x > innerWidth + 60 || p.y < -60 || p.y > innerHeight + 60) return;
        /* the orange: a steady glow that swells, and a ring that goes out from it and fades, one every three seconds */
        const w = calm ? 0.3 : (n / 3000 + i * 0.17) % 1, b = 0.5 + 0.5 * Math.cos(w * Math.PI * 2), r = s * (1 + 0.2 * b), q = g.createRadialGradient(p.x, p.y, s * 0.35, p.x, p.y, r); q.addColorStop(0, "rgba(" + GLOW + "," + (0.6 + 0.35 * b) + ")"); q.addColorStop(0.45, "rgba(" + GLOW + "," + (0.2 + 0.16 * b) + ")"); q.addColorStop(1, "rgba(" + GLOW + ",0)"); g.fillStyle = q; g.fillRect(p.x - r, p.y - r, r * 2, r * 2);
        g.strokeStyle = "rgba(" + GLOW + "," + 0.75 * Math.pow(1 - w, 1.6) + ")"; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, s * (0.62 + 0.85 * w), 0, Math.PI * 2); g.stroke(); one(g, id, p.x, p.y, s); }); };
    map.on("render", () => { if (map.isMoving() || calm) draw(performance.now()); }); if (calm) { draw(0); return; } const f = (n) => { requestAnimationFrame(f); if (document.hidden || n - last < 40) return; last = n; draw(n); }; requestAnimationFrame(f);
  }
  const want = new URLSearchParams(location.search).get("night"), ids = want === "test" ? Object.keys(ICON) : ICON[want] ? [want] : [];
  if (ids.length) { const wait = () => (window.__map && window.__map.loaded() ? start(window.__map, ids) : setTimeout(wait, 200)); wait(); }
  return { ICON, one };
})();
