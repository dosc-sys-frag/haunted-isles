/* The tray that says what somebody has tapped or scanned (James, 31 December 2026, 08:04: it should work like the spirit guide's and the ones on the map). So it has the map's three heights (js/app.js, "The card has three heights" in ADDING.md, and stand() in js/veil-pet.js): low is its name just above whatever's at the foot, up is the tray, and full is the whole of it.
   A flick moves it one step wherever the finger starts, it goes away only from low or with its cross, and touching the view only lowers it. In full, the words move it only from their very top, and downwards. most(): how much of the screen it may cover when it's up. out(): put it away. set(h): told each time it moves */
window.Tray = function (box, most, out, set) {
  "use strict";
  let tall = "", head = null, inner = null, end = null, hush = 0, a = null;
  const foot = document.querySelector("#foot"), under = () => (foot.hidden ? 0 : Math.max(0, foot.offsetHeight - 14)), all = () => head.offsetHeight + inner.firstElementChild.offsetHeight + (end ? end.offsetHeight : 0);
  const seen = (h) => (h === "low" ? head.offsetHeight + under() : Math.min(all(), h === "full" ? box.offsetHeight : innerHeight * most()));
  function stand(h) {
    if (box.hidden) return; tall = box.dataset.h = h; set(h); if (h !== "full") inner.scrollTop = 0; const s = seen(h), H = box.offsetHeight;
    if (h !== "low") inner.style.maxHeight = Math.max(0, s - head.offsetHeight - (end ? end.offsetHeight : 0)) + "px"; box.style.transform = "translateY(" + (H - s) + "px)"; box.style.clipPath = "inset(-40px 0 " + (h === "low" ? H - head.offsetHeight : 0) + "px 0)"; inner.inert = h === "low"; if (end) end.inert = h === "low"; document.body.style.setProperty("--vl", head.offsetHeight + "px");
  }
  const more = () => (tall === "low" ? stand("up") : stand("full")), less = () => (tall === "full" ? stand("up") : tall === "up" ? stand("low") : out());
  /* what's in it has changed. One that's down stays down while they go from one thing to the next */
  function open() {
    const fresh = box.hidden || !tall; box.hidden = false; [head, inner] = box.children; end = box.children[2] || null; a = null; box.classList.remove("drag");
    if (fresh) { box.style.transition = "none"; box.style.transform = "translateY(100%)"; box.offsetHeight; box.style.transition = ""; } stand(fresh ? (innerHeight < 500 ? "full" : "up") : tall);
  }
  function shut() { if (box.hidden) return; tall = ""; set(""); box.style.transform = "translateY(100%)"; box.hidden = true; }
  box.addEventListener("click", (e) => { if (e.detail && performance.now() - hush < 350) { e.preventDefault(); e.stopPropagation(); return; } if (head && head.contains(e.target) && !e.target.closest(".v-x")) tall === "full" ? stand("up") : more(); }, true);
  box.addEventListener("touchstart", (e) => { const q = e.touches[0]; a = tall && e.touches.length === 1 ? { x: q.clientX, y: q.clientY, top: inner.scrollTop <= 0, in: inner.contains(e.target), on: false, from: box.offsetHeight - seen(tall), way: [] } : null; }, { passive: true });
  box.addEventListener("touchmove", (e) => {
    if (!a) return; const q = e.touches[0], dx = q.clientX - a.x, dy = q.clientY - a.y;
    if (!a.on) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; if (Math.abs(dx) > Math.abs(dy) || !e.cancelable || (a.in && tall === "full" && !(a.top && dy > 0))) { a = null; return; } a.on = true; a.y = q.clientY; box.classList.add("drag"); box.style.clipPath = "none"; }
    e.preventDefault(); a.way.push([q.clientY, e.timeStamp]); box.style.transform = "translateY(" + Math.max(0, a.from + q.clientY - a.y) + "px)";
  }, { passive: false });
  /* which way: how it was going in the last tenth of a second, or if it had all but stopped, how far it has come */
  const drop = (lost, t) => { const g = a; a = null; if (!g || !g.on) return; hush = performance.now(); box.classList.remove("drag"); const w = g.way, z = w[w.length - 1], f = w.find((q) => z[1] - q[1] <= 100) || z, v = t - z[1] < 90 && z[1] > f[1] ? (z[0] - f[0]) / (z[1] - f[1]) : 0, dy = z[0] - g.y, dir = Math.abs(v) > 0.25 ? Math.sign(v) : Math.abs(dy) > 24 ? Math.sign(dy) : 0; if (lost || !dir || dir * dy <= 0) return stand(tall); dir > 0 ? less() : more(); };
  box.addEventListener("touchend", (e) => drop(false, e.timeStamp), { passive: true }); box.addEventListener("touchcancel", () => drop(true), { passive: true }); addEventListener("resize", () => tall && stand(tall));
  return { open, shut, stand, tall: () => tall, lower: () => { if (tall && tall !== "low") stand("low"); } };
};
