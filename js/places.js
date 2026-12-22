/* The Haunted Isles: Places page. Top lists and the full, filterable list. Every card opens the place on the map. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pips = (sc) => '<span class="pips" aria-hidden="true">' + sc.map((v) => '<i class="' + (v == 2 ? "f" : v == 1 ? "h" : "") + '"></i>').join("") + "</span>";
  const flames = (n) => '<span class="flames" aria-hidden="true">' + [1, 2, 3, 4, 5].map((i) => '<i class="' + (i <= n ? "on" : "") + '"></i>').join("") + "</span>";
  const G = await (await fetch("data/guide.json")).json(), P = G.places;
  const byRec = (a, b) => b.tot - a.tot || b.eer - a.eer || a.n.localeCompare(b.n);

  function reel(id, list) {
    $(id).innerHTML = list.map((p, i) => '<li><a href="index.html#p-' + p.id + '">' + (p.im ? '<img loading="lazy" src="img/' + p.im.f + '.jpg" alt="">' : '<span class="none">Not pictured</span>') + '<span class="sh"></span><span class="tx"><span class="no">' + (i + 1) + "</span><b>" + esc(p.n) + "</b><small>" + esc(p.pl) + "</small><small>" + p.tot + "/12 " + p.tier + " &middot; atmosphere " + p.eer + "/5</small></span></a></li>").join("");
  }
  reel("#r-strong", P.filter((p) => p.tot >= 10).sort(byRec));
  reel("#r-both", P.filter((p) => p.tot >= 7 && p.eer >= 4).sort(byRec));
  reel("#r-eerie", P.filter((p) => p.eer === 5).sort(byRec).slice(0, 10));

  const st = { k: "all", q: "", nat: "", sort: "rec" };
  [...new Set(P.map((p) => p.nat))].sort().forEach((n) => { const o = document.createElement("option"); o.value = n; o.textContent = n; $("#pn").appendChild(o); });
  const sorters = { rec: byRec, eer: (a, b) => b.eer - a.eer || b.tot - a.tot, az: (a, b) => a.n.localeCompare(b.n), north: (a, b) => b.lat - a.lat };
  function draw() {
    const words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = P.filter((p) => (st.k === "all" || (st.k === "haunt" ? p.k === "haunt" || p.k === "road" : p.k === st.k)) && (!st.nat || p.nat === st.nat) && words.every((w) => (p.n + " " + p.pl + " " + p.nat + " " + p.tag + " " + p.story).toLowerCase().includes(w))).sort(sorters[st.sort]);
    $("#pcount").textContent = list.length ? list.length + (list.length === 1 ? " place" : " places") : "Nothing matches. Clear the search or choose All.";
    $("#cards").innerHTML = list.map((p) => '<li><a href="index.html#p-' + p.id + '"><span class="ph">' + (p.im ? '<img loading="lazy" src="img/' + p.im.f + '_t.jpg" alt="">' : "Not pictured") + '</span><span><b>' + esc(p.n) + '</b><span class="pl">' + esc(p.pl) + '</span><span class="tg">' + esc(p.tag) + '</span><span class="meta"><span>' + pips(p.sc) + " " + p.tot + "/12 " + p.tier + "</span>" + flames(p.eer) + '<span class="vh">atmosphere ' + p.eer + " of 5</span></span></span></a></li>").join("");
  }
  $("#pq").addEventListener("input", (e) => { st.q = e.target.value.trim(); draw(); });
  $("#pn").addEventListener("change", (e) => { st.nat = e.target.value; draw(); });
  $("#ps").addEventListener("change", (e) => { st.sort = e.target.value; draw(); });
  document.querySelectorAll("#pk button").forEach((b) => b.addEventListener("click", () => { st.k = b.dataset.k; document.querySelectorAll("#pk button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); }));
  draw();
})();
