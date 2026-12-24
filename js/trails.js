/* The Haunted Isles: Trails page. The trails themselves are written into the page by tools/pages.py; this only makes the buttons choose between them. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  /* choosing a trail shows that one, where the list already is */
  function show(id, move) {
    document.querySelectorAll("#trails .trail").forEach((a) => { a.hidden = !!id && a.id !== id; });
    document.querySelectorAll("#tjump button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === id)); history.replaceState(null, "", location.pathname + (id ? "#" + id : ""));
    const b = $("#tjump [aria-pressed=true]"), r = $("#tjump"); r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2;
    if (move) { const top = $("#ttop").getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle($("#tbar")).top) || 0); if (scrollY > top) scrollTo(0, top); }
  }
  /* the stops of a trail, put on a road trip */
  $("#trails").addEventListener("click", async (e) => {
    const a = e.target.closest("[data-from]"); if (!a) return; e.preventDefault(); if (a.busy) return; a.busy = true;
    try { const [G, TR] = await Promise.all([Get("data/guide.json"), Get("data/trails.json")]), by = Object.fromEntries((await Trips.world(G)).map((p) => [p.id, p])), t = TR.find((x) => x.id === a.dataset.from); Trips.choose({ ids: t.stops.filter((x) => by[x]), n: t.n, by: (x) => by[x] }); } catch (x) { location.href = a.href; } a.busy = false;
  });
  $("#tjump").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) show(b.dataset.t, true); });
  show([...document.querySelectorAll("#trails .trail")].some((a) => "#" + a.id === location.hash) ? location.hash.slice(1) : "", false);
})();
