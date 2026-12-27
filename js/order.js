/* The Haunted Isles: a trip's stops as a list that can be put in another order. Drag a stop by its dots, or use the arrows. On the planner and on the trip itself.
   Order(list, { stops: () => places, move: (ids) => {}, open: (place) => {}, thumb, esc }) gives back draw(). Two more, for the trip itself: fixed() is true while nobody may change it, and most() is how many to show. */
window.Order = function (list, o) {
  "use strict";
  const esc = o.esc, I = { up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>', down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>', out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', grip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg>' };
  const ids = () => o.stops().map((p) => p.id);
  function draw() {
    if (g) return;
    const S = o.stops(), n = S.length;
    const fixed = o.fixed && o.fixed(), few = o.most ? S.slice(0, o.most()) : S;
    list.innerHTML = few.map((p, i) => "<li>" + (n > 1 && !fixed ? '<span class="grip" title="Drag to move">' + I.grip + "</span>" : "<span></span>") + '<span class="no">' + (i + 1) + '</span><a class="op" href="' + Trips.onMap(p) + '" data-open="' + p.id + '"><span class="ph">' + o.thumb(p) + '</span><span class="tx"><b>' + esc(p.n) + "</b><small>" + esc(p.pl) + "</small>" + (p.g && p.g[3] === 0 ? '<small class="priv">Private. Leave it be</small>' : "") + '</span></a><span class="mv"><button type="button" data-up="' + i + '" aria-label="Move ' + esc(p.n) + ' earlier"' + (i ? "" : " disabled") + ">" + I.up + '</button><button type="button" data-dn="' + i + '" aria-label="Move ' + esc(p.n) + ' later"' + (i < n - 1 ? "" : " disabled") + ">" + I.down + '</button><button type="button" data-out="' + i + '" aria-label="Take out ' + esc(p.n) + '"' + (o.last && n < 2 ? " disabled" : "") + ">" + I.out + "</button></span></li>").join("");
  }
  list.addEventListener("click", (e) => {
    const a = e.target.closest("[data-open]"); if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); o.open(o.stops().find((p) => p.id === a.dataset.open)); return; }
    const b = e.target.closest("button"); if (!b) return; const s = ids(); let to = -1, what = "";
    if (b.dataset.up) { const i = +b.dataset.up; s.splice(i - 1, 0, s.splice(i, 1)[0]); to = i - 1; what = "up"; } else if (b.dataset.dn) { const i = +b.dataset.dn; s.splice(i + 1, 0, s.splice(i, 1)[0]); to = i + 1; what = "dn"; } else if (b.dataset.out) s.splice(+b.dataset.out, 1); else return;
    o.move(s); if (to >= 0) { const f = list.querySelector("[data-" + what + '="' + to + '"]'); if (f && !f.disabled) f.focus({ preventScroll: true }); }
  });
  list.addEventListener("order", (e) => o.move(e.detail));
  /* ---- dragging. The list is never written again while a stop is in somebody's hand (draw waits), because a phone sends the rest of a touch to the very thing that was touched, and if that has gone the drag never ends (James, 27 December: "janky in selection and doesn't always work").
     The dots and the number are the handle. Everything after the first touch is listened for on the window. */
  let g = null; const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, inn = () => list.closest(".ly-in,.th-r");
  const box = () => { const b = inn(); return b && b.scrollHeight > b.clientHeight + 1 ? b : null; }, sat = () => { const b = inn(); return scrollY + (b ? b.scrollTop : 0); };
  function put() {
    if (!g || g.over) return; const dy = g.now - g.y + sat() - g.s, r = g.rects[g.i], top = r.top + dy, end = r.bottom + dy; let to = g.i;
    /* a neighbour gives way as soon as the edge of this one is past the middle of it */
    g.rects.forEach((q, k) => { const m = q.top + q.height / 2; if (k < g.i && top < m) to = Math.min(to, k); if (k > g.i && end > m) to = Math.max(to, k); });
    g.li.style.transform = "translateY(" + dy + "px)"; if (to === g.to) return; g.to = to;
    g.items.forEach((x, k) => { if (k !== g.i) x.style.transform = k >= to && k < g.i ? "translateY(" + g.step + "px)" : k <= to && k > g.i ? "translateY(-" + g.step + "px)" : ""; });
  }
  /* near the top or the bottom it scrolls by itself for as long as it's held there, faster the nearer the edge. Not until it has been moved that way, or picking up the last one on the screen would set it off */
  function tick() {
    if (!g || g.over) return; const b = box(), r = b ? b.getBoundingClientRect() : { top: 0, bottom: innerHeight - (innerWidth < 900 ? 70 : 0) }, a = r.top + 80 - g.now, z = g.now - (r.bottom - 80), L = list.getBoundingClientRect(), v = a > 0 && g.now < g.y - 6 && L.top < r.top + 70 ? -a : z > 0 && g.now > g.y + 6 && L.bottom > r.bottom - 20 ? z : 0;
    if (v) { (b || window).scrollBy({ top: Math.max(-14, Math.min(14, v / 5)), behavior: "instant" }); } put(); requestAnimationFrame(tick);
  }
  list.addEventListener("touchstart", (e) => { if (e.target.closest(".grip,.no") && e.target.closest("li").querySelector(".grip")) e.preventDefault(); }, { passive: false });
  list.addEventListener("pointerdown", (e) => {
    const li = e.target.closest(".grip,.no") && e.target.closest("li"); if (!li || !li.querySelector(".grip") || e.button || !e.isPrimary) return;
    if (g) { if (g.over) return; drop(true); return; }
    const items = [...list.children], i = items.indexOf(li), rects = items.map((x) => x.getBoundingClientRect()), gap = rects[1] ? Math.max(0, rects[1].top - rects[0].bottom) : 8;
    g = { id: e.pointerId, li, i, to: i, y: e.clientY, now: e.clientY, s: sat(), items, rects, step: rects[i].height + gap, over: false };
    li.classList.add("drag"); list.classList.add("dragging"); e.preventDefault(); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", lost); addEventListener("blur", lost); requestAnimationFrame(tick);
  });
  const move = (e) => { if (g && e.pointerId === g.id) { g.now = e.clientY; e.preventDefault(); } }, up = (e) => { if (g && e.pointerId === g.id) { g.now = e.clientY; put(); drop(); } }, lost = (e) => { if (g && (e.type === "blur" || e.pointerId === g.id)) drop(true); };
  /* it slides into its place, and then the list is written again. Taken away part way through, it goes back to where it was */
  function drop(back) {
    if (!g || g.over) return; g.over = true; const h = g, to = back ? h.i : h.to, r = h.rects; removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", lost); removeEventListener("blur", lost);
    if (back) h.items.forEach((x) => { if (x !== h.li) x.style.transform = ""; }); h.li.style.transition = calm ? "none" : "transform .14s ease-out"; h.li.style.transform = "translateY(" + (to > h.i ? r[to].bottom - r[h.i].bottom : r[to].top - r[h.i].top) + "px)";
    setTimeout(() => { g = null; list.classList.remove("dragging"); if (to !== h.i) { const s = ids(), x = h.li.querySelector("[data-open]").dataset.open, from = s.indexOf(x); if (from >= 0) { s.splice(to, 0, s.splice(from, 1)[0]); o.move(s); return; } } draw(); }, calm ? 0 : 150);
  }
  return draw;
};
