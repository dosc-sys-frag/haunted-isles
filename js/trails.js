/* The Haunted Isles: Trails page. Each trail lists its stops and links to the map and to directions. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const km = (a, b) => Math.hypot((a.lat - b.lat) * 111.2, (a.lon - b.lon) * 111.2 * Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180));
  const [G, T] = await Promise.all([fetch("data/guide.json").then((r) => r.json()), fetch("data/trails.json").then((r) => r.json())]);
  const by = Object.fromEntries(G.places.map((p) => [p.id, p]));
  $("#tjump").innerHTML = T.map((t) => '<a href="#' + t.id + '">' + esc(t.n.split(":")[0]) + "</a>").join("");
  $("#trails").innerHTML = T.map((t) => {
    const stops = t.stops.map((x) => by[x]), lead = by[t.lead]; let d = 0;
    for (let i = 1; i < stops.length; i++) d += km(stops[i - 1], stops[i]);
    const pts = stops.map((p) => p.lat + "," + p.lon);
    const dir = "https://www.google.com/maps/dir/?api=1&origin=" + pts[0] + "&destination=" + pts[pts.length - 1] + (pts.length > 2 ? "&waypoints=" + pts.slice(1, -1).join("%7C") : "");
    const c = lead.im && lead.im.c;
    return '<article class="trail" id="' + t.id + '"><div class="top">' + (lead.im ? '<img loading="lazy" src="img/' + lead.im.f + '.jpg" alt="' + esc(lead.n) + '">' : "") + '<div><h3>' + esc(t.n) + '</h3></div></div><div class="in">' +
      '<ul class="facts"><li>' + esc(t.how) + "</li><li>" + stops.length + " stops</li><li>About " + Math.max(1, Math.round(d < 20 ? d : d / 5) * (d < 20 ? 1 : 5)) + " km between stops</li><li>Best: " + esc(t.when.charAt(0).toLowerCase() + t.when.slice(1)) + "</li></ul>" +
      "<p>" + esc(t.intro) + '</p><ol class="tstops">' + stops.map((p) => '<li><a href="index.html#p-' + p.id + '">' + (p.im ? '<img loading="lazy" src="img/' + p.im.f + '_t.jpg" alt="">' : '<span class="ph"></span>') + "<span><b>" + esc(p.n) + "</b><small>" + p.tot + "/12 " + p.tier + " &middot; atmosphere " + p.eer + "/5</small><small>" + esc(p.visit) + "</small></span></a></li>").join("") + "</ol>" +
      '<p class="tip">' + esc(t.tip) + '</p><div class="acts"><a class="btn go" href="index.html#t-' + t.id + '">See it on the map</a><a class="btn" href="' + dir + '" rel="noopener">Directions</a></div>' +
      (c ? '<p class="cred" style="margin:12px 0 0">Top photo: <a href="' + esc(c.u) + '" rel="noopener">' + esc(c.a === "Unknown" ? "Unknown author" : c.a) + "</a>, " + esc(c.l) + "</p>" : "") + "</div></article>";
  }).join("");
  if (location.hash && $(location.hash)) $(location.hash).scrollIntoView();
})();
