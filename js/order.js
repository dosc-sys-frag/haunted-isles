/* The Haunted Isles: a trip's stops as a list that can be put in another order. Drag a stop by its dots, or use the arrows. On the planner and on the trip itself.
   Order(list, { stops: () => places, move: (ids) => {}, open: (place) => {}, thumb, esc }) gives back draw(). Two more, for the trip itself: fixed() is true while nobody may change it, and most() is how many to show. */
window.Order = function (list, o) {
  "use strict";
  const esc = o.esc, I = { up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>', down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>', out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', grip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg>' };
  const ids = () => o.stops().map((p) => p.id);
  function draw() {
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
  let g = null; const inn = () => list.closest(".ly-in,.th-r"), sat = () => { const b = inn(); return scrollY + (b ? b.scrollTop : 0); };   /* the list can be in a box that scrolls by itself, on the way to the bottom of a long trip */
  list.addEventListener("pointerdown", (e) => {
    const grip = e.target.closest(".grip"); if (!grip || g) return; const li = grip.closest("li"), items = [...list.children], i = items.indexOf(li), rects = items.map((x) => x.getBoundingClientRect());
    g = { id: e.pointerId, li, i, to: i, y: e.clientY, s: sat(), items, rects, step: rects[i].height + 8 };
    try { grip.setPointerCapture(e.pointerId); } catch (x) {} li.classList.add("drag"); list.classList.add("dragging"); e.preventDefault();
  });
  list.addEventListener("pointermove", (e) => {
    if (!g || e.pointerId !== g.id) return;
    const bx = inn(), r0 = bx && bx.getBoundingClientRect(); if (e.clientY < (bx ? r0.top + 60 : 90)) (bx || window).scrollBy(0, -10); else if (e.clientY > (bx ? r0.bottom - 60 : innerHeight - 150)) (bx || window).scrollBy(0, 10);
    const dy = e.clientY - g.y + sat() - g.s, r = g.rects[g.i], c = r.top + r.height / 2 + dy; let to = g.i;
    g.rects.forEach((q, j) => { const m = q.top + q.height / 2; if (j < g.i && c < m) to = Math.min(to, j); if (j > g.i && c > m) to = Math.max(to, j); });
    g.to = to; g.li.style.transform = "translateY(" + dy + "px)";
    g.items.forEach((x, j) => { if (j !== g.i) x.style.transform = j >= to && j < g.i ? "translateY(" + g.step + "px)" : j <= to && j > g.i ? "translateY(-" + g.step + "px)" : ""; });
  });
  const end = (e) => { if (!g || e.pointerId !== g.id) return; const a = g.i, b = g.to; g = null; list.classList.remove("dragging"); if (a !== b) { const s = ids(); s.splice(b, 0, s.splice(a, 1)[0]); o.move(s); } else draw(); };
  list.addEventListener("pointerup", end); list.addEventListener("pointercancel", end);
  return draw;
};
