/* The Haunted Isles: Trails page. Each trail lists its stops and links to the map and to directions. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const km = (a, b) => Math.hypot((a.lat - b.lat) * 111.2, (a.lon - b.lon) * 111.2 * Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180));
  const [G, T] = await Promise.all([fetch("data/guide.json").then((r) => r.json()), fetch("data/trails.json").then((r) => r.json())]);
  const by = Object.fromEntries(G.places.map((p) => [p.id, p]));
  $("#tjump").innerHTML = '<button type="button" data-t="">All</button>' + T.map((t) => '<button type="button" data-t="' + t.id + '">' + esc(/^Kent/.test(t.n) ? t.n.replace(/^Kent: the haunted /, "Kent ") : t.n.split(":")[0]) + "</button>").join("");
  $("#trails").innerHTML = T.map((t) => {
    const stops = t.stops.map((x) => by[x]), lead = by[t.lead]; let d = 0;
    for (let i = 1; i < stops.length; i++) d += km(stops[i - 1], stops[i]);
    const pts = stops.map((p) => p.lat + "," + p.lon);
    const dir = "https://www.google.com/maps/dir/?api=1&origin=" + pts[0] + "&destination=" + pts[pts.length - 1] + (pts.length > 2 ? "&waypoints=" + pts.slice(1, -1).join("%7C") : "");
    const c = lead.im && lead.im.c;
    return '<article class="trail" id="' + t.id + '"><div class="top">' + (lead.im ? '<img loading="lazy" src="img/' + lead.im.f + '.jpg" alt="' + esc(lead.n) + '">' : "") + '<div><h3>' + esc(t.n) + '</h3></div></div><div class="in">' +
      '<ul class="facts"><li>' + esc(t.how) + "</li><li>" + stops.length + " stops</li><li>About " + Math.max(1, Math.round(d < 20 ? d : d / 5) * (d < 20 ? 1 : 5)) + " km between stops</li><li>Best time: " + esc(t.when) + "</li></ul>" +
      "<p>" + esc(t.intro) + '</p><ol class="tstops">' + stops.map((p) => '<li><a href="index.html#p-' + p.id + '">' + (p.im ? '<img loading="lazy" src="img/' + p.im.f + '_t.jpg" alt="">' : '<span class="ph"><i class="glyph ' + p.k + '"></i></span>') + "<span><b>" + esc(p.n) + "</b><small>" + esc(p.tag) + "</small><small>" + esc(p.visit) + "</small></span></a></li>").join("") + "</ol>" +
      '<p class="tip">' + esc(t.tip) + '</p><div class="acts"><a class="btn go" href="index.html#t-' + t.id + '">See it on the map</a><a class="btn" href="' + dir + '" rel="noopener">Directions</a></div>' +
      (c ? '<p class="cred" style="margin:12px 0 0">Top photo: <a href="' + esc(c.u) + '" rel="noopener">' + esc(c.a === "Unknown" ? "Unknown author" : c.a) + "</a>, " + esc(c.l) + "</p>" : "") + "</div></article>";
  }).join("");
  /* choosing a trail shows that one, where the list already is */
  function show(id, move) {
    document.querySelectorAll("#trails .trail").forEach((a) => { a.hidden = !!id && a.id !== id; });
    document.querySelectorAll("#tjump button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === id)); history.replaceState(null, "", location.pathname + (id ? "#" + id : ""));
    const b = $("#tjump [aria-pressed=true]"), r = $("#tjump"); r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2;
    if (move) { const top = $("#ttop").getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle($("#tbar")).top) || 0); if (scrollY > top) scrollTo(0, top); }
  }
  $("#tjump").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) show(b.dataset.t, true); });
  show(T.some((t) => "#" + t.id === location.hash) ? location.hash.slice(1) : "", false);
})();
