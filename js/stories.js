/* The Haunted Isles: the night sky and the fire behind the list of stories. Stops when it is out of sight. */
(function () {
  "use strict";
  /* Fetch every story as soon as the list is on the screen, so that opening one doesn't wait for anything. */
  const get = (u) => fetch(u, { priority: "low" }).catch(() => {});
  setTimeout(() => { ["js/sounds.js", "js/story.js", "css/story.css"].concat([...document.querySelectorAll(".door")].map((a) => a.getAttribute("href"))).forEach(get); setTimeout(() => get("audio/humpback.mp3"), 600); }, 300);
  const cv = document.getElementById("scene"), sc = Scenes.fire(cv, { src: "img/hub_moor.jpg", x: 0.491, y: 0.852, u: 0.088 }), calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let W = 0, H = 0, last = 0, on = true;
  const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); if (innerWidth === W && Math.abs(innerHeight - H) < 120) return; W = innerWidth; H = Math.max(innerHeight, cv.clientHeight); cv.width = W * d; cv.height = H * d; sc.size(cv.width, cv.height); };
  const f = (n) => { const see = !document.hidden && scrollY < innerHeight * 0.9; if (see && n - last > 31) { last = n; sc.draw({ fire: 0.75, eyes: 0.5 }, n / 1000); } if (!calm && !document.hidden) requestAnimationFrame(f); };
  size(); addEventListener("resize", size); requestAnimationFrame(f); document.addEventListener("visibilitychange", () => { if (!document.hidden && !calm) requestAnimationFrame(f); });
})();
