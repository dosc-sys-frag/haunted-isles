/* The Haunted Isles: fills the gallery, charts and credits. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const credit = (c) => { if (!c) return "Wikimedia Commons"; const w = esc(!c.a || c.a === "Unknown" || c.a === "See file page" ? "maker not known" : c.a); return (c.u ? '<a href="' + esc(c.u) + '" rel="noopener">' + w + "</a>" : w) + (c.l ? ", " + esc(c.l) : ""); };

  if (!$("#gal") && !$("#typebars") && !$("#credits")) return;

  /* About: the list of who took the pictures needs all of the map's data, so it waits until somebody opens it (James, 28 December 2026: "loads really slowly when you first go there") */
  const fold = $("#credits") && $("#credits").closest("details");
  if (fold && !fold.open) { await new Promise((ok) => fold.addEventListener("toggle", ok, { once: true })); $("#credits").innerHTML = "<li>Fetching the list</li>"; }

  const G = $("#credits") ? await Get("data/guide.json") : await Guide(), S = G.places;
  if (G.hero && G.hero.c && $("#hero-cred")) $("#hero-cred").innerHTML = "Wistman's Wood. Photo: " + credit(G.hero.c);

  [["#gal", G.gal], ["#gal2", G.prints || []]].forEach(([ul, list]) => { if ($(ul)) list.forEach((g) => { const li = el("li");
    li.innerHTML = '<figure><div class="im"><img loading="lazy" src="img/' + g.f + '.jpg" width="' + g.w + '" height="' + g.h + '" alt="' + esc(g.t) + '"></div><figcaption><b>' + esc(g.t) + '</b><span class="yr">' + esc(g.y) + "</span><p>" + esc(g.cap) + '</p><div class="cred" style="margin-top:8px">' + credit(g.c) + "</div></figcaption></figure>"; $(ul).appendChild(li); }); });

  if ($("#typebars")) (function () { const tot = G.types.reduce((a, t) => a + t[1], 0), mx = G.types[0][1];
    G.types.forEach((t) => $("#typebars").appendChild(el("div", "bar", "<span>" + esc(t[0]) + '</span><span class="tr"><i style="width:' + (100 * t[1] / mx).toFixed(0) + '%"></i></span><span class="v">' + Math.round(100 * t[1] / tot) + "%</span>"))); })();

  if ($("#wdec")) (function () { const mx = Math.max(...G.wdec.map((d) => d[1]));
    G.wdec.forEach((d) => { if (d[0] < 1560 || d[0] > 1720) return; $("#wdec").appendChild(el("div", "bar", "<span>" + d[0] + 's</span><span class="tr"><i style="width:' + (100 * d[1] / mx).toFixed(1) + '%;background:var(--heather)"></i></span><span class="v">' + d[1] + "</span>")); }); })();

  const A = $("#credits") ? await Get("data/ancient.json").catch(() => []) : [];
  if ($("#credits")) (function () { const ul = $("#credits"); ul.textContent = ""; const add = (label, c) => { if (c) ul.appendChild(el("li", null, esc(label) + ": " + credit(c))); };
    add("Wistman's Wood", G.hero && G.hero.c); add("The Trippet Stones", { a: "Sandy Gerrard", l: "CC BY-SA 2.0", u: "https://commons.wikimedia.org/wiki/File:Trippet_Stones_-_geograph.org.uk_-_3273960.jpg" }); add("Sunset over the Wyre at Fleetwood", { a: "Alan Murray-Rust", l: "CC BY-SA 2.0", u: "https://commons.wikimedia.org/wiki/File:Sunset_over_the_Wyre_-_geograph.org.uk_-_1576975.jpg" }); S.forEach((s) => { if (s.im) add(s.n, s.im.c); if (s.ex) add(s.ex.cap, s.ex.c); }); G.gal.concat(G.prints || []).forEach((g) => add(g.t, g.c)); [...G.haunts.map((h) => [h[2], h[9]]), ...A.map((a) => [a[2], a[9]])].forEach(([n, m]) => { if (m) { add(n, m.c); (m.x || []).forEach((x) => add(n + ", " + x.cap.charAt(0).toLowerCase() + x.cap.slice(1), x.c)); } });
    const L = [...ul.children].sort((a, b) => a.textContent.localeCompare(b.textContent)); L.forEach((x) => ul.appendChild(x)); if ($("#crn")) $("#crn").textContent = L.length;
    if ($("#crq")) $("#crq").addEventListener("input", (e) => { const q = e.target.value.trim().toLowerCase(); L.forEach((x) => { x.hidden = !x.textContent.toLowerCase().includes(q); }); }); })();
})();
