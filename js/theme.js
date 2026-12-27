/* The Haunted Isles: one theme. Its places are written into the page (tools/themes.py). This puts them on a pink map, with the numbers that they have in the list, and on whichever trip is in hand. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), list = $("#add"), ids = [...list.querySelectorAll("[data-add]")].map((b) => b.dataset.add), box = $("#thmap"), wide = matchMedia("(min-width:900px)");
  /* on a computer the map goes above the trip, beside the list */
  const lay = () => { if (wide.matches) $("#side").before(box); else $(".th-l").after(box); }; const r = document.createElement("div"); r.className = "th-r"; $("#side").before(r); r.appendChild($("#side")); lay();
  const G = await Get("data/guide.json"), P = await Trips.world(G), M = Object.fromEntries(P.map((p) => [p.id, p])), by = (x) => M[x], S = ids.map(by).filter(Boolean), theme = document.body.dataset.theme;
  let card = null; const panel = Panel({ side: $("#side"), by, map: () => false, changed: () => { ids.forEach((id) => { const b = list.querySelector('[data-add="' + id + '"]'), on = panelHas(id); b.disabled = on; b.textContent = on ? "Added" : "Add"; }); if (card) card.draw(); } });
  function panelHas(id) { try { return panel.has(id); } catch (e) { return false; } }
  const D = (await Get("data/themes.json")).find((t) => t.id === theme) || {};
  card = PickCard($("#pkcard"), { panel }); ids.forEach((id) => { const b = list.querySelector('[data-add="' + id + '"]'); b.disabled = panel.has(id); b.textContent = b.disabled ? "Added" : "Add"; });
  list.addEventListener("click", (e) => {
    const a = e.target.closest("[data-open]"); if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); Panel.read(panel, by(a.dataset.open)); return; }
    const b = e.target.closest("[data-add]"); if (b) panel.add(b.dataset.add);
  });
  let big = false; const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, m = await TripMap({ box: $("#tmap"), stops: () => S, pink: true, plain: !D.order, many: "places", open: () => big, pad: () => (big ? { top: 70, left: 44, right: 44, bottom: wide.matches ? 60 : 190 } : 40), miss: () => card.hide(),
    go: (i, ms) => { if (big) { card.show(S[i]); return; } const li = $("#s-" + S[i].id); li.scrollIntoView({ block: "center", behavior: ms ? "smooth" : "auto" }); li.classList.remove("lit"); void li.offsetWidth; li.classList.add("lit"); li.querySelector("a").focus({ preventScroll: true }); } });
  if (!m) { $("#thfs").hidden = true; box.classList.add("lost"); return; }
  /* filling the screen, where it can be moved about, and a number opens its card. The phone's own Back closes it */
  const b = $("#thfs"); function fill(v) { big = v; box.classList.toggle("full", v); document.documentElement.classList.toggle("mapfull", v); b.textContent = v ? "Close the map" : "Open the map"; card.hide(); m.hands(v); m.map.resize(); requestAnimationFrame(() => { m.fit(); }); }
  b.addEventListener("click", () => { if (big) history.back(); else { history.pushState({ big: 1 }, ""); fill(true); } });
  addEventListener("popstate", (e) => { if (big && !(e.state && e.state.big)) fill(false); }); addEventListener("keydown", (e) => { if (e.key === "Escape" && big && !document.querySelector(".ly")) history.back(); }); new ResizeObserver(() => { if (!big) m.view(); else m.map.resize(); }).observe(box); wide.addEventListener("change", lay);
})();
