/* The Haunted Isles: the night sky and the fire behind the list of stories. Stops when it is out of sight. */
(function () {
  "use strict";
  const cv = document.getElementById("scene"), sc = Scenes.fire(cv), calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let W = 0, H = 0, last = 0, on = true;
  const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); if (innerWidth === W && Math.abs(innerHeight - H) < 120) return; W = innerWidth; H = Math.max(innerHeight, cv.clientHeight); cv.width = W * d; cv.height = H * d; sc.size(cv.width, cv.height); };
  const f = (n) => { const see = !document.hidden && scrollY < innerHeight * 0.9; if (see && n - last > 31) { last = n; sc.draw({ fire: 0.75, eyes: 0.5 }, n / 1000); } if (!calm && !document.hidden) requestAnimationFrame(f); };
  size(); addEventListener("resize", size); requestAnimationFrame(f); document.addEventListener("visibilitychange", () => { if (!document.hidden && !calm) requestAnimationFrame(f); });
})();
