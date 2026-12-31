/* The tray that says what somebody has tapped or scanned (James, 31 December 2026, 08:04: it should work like the spirit guide's and the ones on the map). So it has the map's three heights (js/app.js, "The card has three heights" in ADDING.md, and stand() in js/veil-pet.js): low is its name just above whatever's at the foot, up is the tray, and full is the whole of it.
   A flick moves it one step wherever the finger starts, it goes away only from low or with its cross, and touching the view only lowers it. In full, the words move it only from their very top, and downwards. most(): how much of the screen it may cover when it's up. out(): put it away. set(h): told each time it moves */
window.Tray = function (box, most, out, set) {
  "use strict";
  let tall = "", head = null, inner = null, hush = 0, a = null;
  const foot = document.querySelector("#foot"), under = () => Math.max(0, foot.offsetHeight - 14), all = () => head.offsetHeight + inner.firstElementChild.offsetHeight;
  const seen = (h) => (h === "low" ? head.offsetHeight + under() : Math.min(all(), h === "full" ? box.offsetHeight : innerHeight * most()));
  /* only the tray itself moves. Nothing in it changes its size or its place from one height to the next, and the controls at the foot fade and are never taken away, or it all jumps at once while it's sliding (James, 31 December, 08:41: "all jerks and flicks a bit too much") */
  function stand(h) {
    if (box.hidden) return; tall = box.dataset.h = h; set(h); if (h !== "full") inner.scrollTop = 0; const H = box.offsetHeight;
    inner.style.maxHeight = Math.min(all(), H) - head.offsetHeight + "px"; box.style.transform = "translateY(" + (H - seen(h)) + "px)"; inner.inert = h === "low"; document.body.style.setProperty("--vl", head.offsetHeight + "px");
  }
  const still = (f) => { box.style.transition = "none"; f(); box.offsetHeight; box.style.transition = ""; };
  const more = () => (tall === "low" ? stand("up") : stand("full")), less = () => (tall === "full" ? stand("up") : tall === "up" ? stand("low") : out());
  /* what's in it has changed. One that's down stays down while they go from one thing to the next */
  function open() {
    const fresh = box.hidden || !tall; box.hidden = false; [head, inner] = box.children; a = null; box.classList.remove("drag");
    if (fresh) still(() => { box.style.transform = "translateY(100%)"; }); stand(fresh ? (innerHeight < 500 ? "full" : "up") : tall);
  }
  function shut() { if (box.hidden) return; tall = ""; set(""); box.style.transform = "translateY(100%)"; box.hidden = true; }
  box.addEventListener("click", (e) => { if (e.detail && performance.now() - hush < 350) { e.preventDefault(); e.stopPropagation(); return; } if (head && head.contains(e.target) && !e.target.closest(".v-x")) tall === "full" ? stand("up") : more(); }, true);
  box.addEventListener("touchstart", (e) => { const q = e.touches[0]; a = tall && e.touches.length === 1 ? { x: q.clientX, y: q.clientY, top: inner.scrollTop <= 0, in: inner.contains(e.target), on: false, from: box.offsetHeight - seen(tall), way: [] } : null; }, { passive: true });
  box.addEventListener("touchmove", (e) => {
    if (!a) return; const q = e.touches[0], dx = q.clientX - a.x, dy = q.clientY - a.y;
    if (!a.on) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; if (Math.abs(dx) > Math.abs(dy) || !e.cancelable || (a.in && tall === "full" && !(a.top && dy > 0))) { a = null; return; } a.on = true; a.y = q.clientY; box.classList.add("drag"); }
    e.preventDefault(); a.way.push([q.clientY, e.timeStamp]); box.style.transform = "translateY(" + Math.max(0, a.from + q.clientY - a.y) + "px)";
  }, { passive: false });
  /* which way: how it was going in the last tenth of a second, or if it had all but stopped, how far it has come */
  const drop = (lost, t) => { const g = a; a = null; if (!g || !g.on) return; hush = performance.now(); box.classList.remove("drag"); const w = g.way, z = w[w.length - 1], f = w.find((q) => z[1] - q[1] <= 100) || z, v = t - z[1] < 90 && z[1] > f[1] ? (z[0] - f[0]) / (z[1] - f[1]) : 0, dy = z[0] - g.y, dir = Math.abs(v) > 0.25 ? Math.sign(v) : Math.abs(dy) > 24 ? Math.sign(dy) : 0; if (lost || !dir || dir * dy <= 0) return stand(tall); dir > 0 ? less() : more(); };
  box.addEventListener("touchend", (e) => drop(false, e.timeStamp), { passive: true }); box.addEventListener("touchcancel", () => drop(true), { passive: true }); addEventListener("resize", () => tall && still(() => stand(tall)));   /* coming back from a page, Safari changes the size of the window two or three times */
  box.addEventListener("wheel", (e) => { if (tall === "up" && e.deltaY > 0) stand("full"); }, { passive: true });
  return { open, shut, stand, fit: () => tall && still(() => stand(tall)), tall: () => tall, lower: () => { if (tall && tall !== "low") stand("low"); } };
};
