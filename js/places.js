/* The Haunted Isles: Places page. Themed rows, the full list and the shorter hauntings. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const G = await Get("data/guide.json"), P = G.places, by = Object.fromEntries(P.map((p) => [p.id, p]));
  const ROWS = {
    "#r-seen": ["epworth", "stocksbridge", "edgehill", "rendlesham", "borley", "enfield", "hinton", "woolpit"],
    "#r-dusk": ["castlerigg", "coldrum", "westkennet", "wayland", "chanctonbury", "reculver", "callanish", "maggiewall", "avebury"],
    "#r-road": ["bluebell", "oxney", "a75", "stocksbridge", "littleport", "wistman", "plasteg", "prestbury", "bonnybridge", "overtoun"],
    "#r-stay": ["mermaidinn", "goldenfleece", "skirrid", "lumley", "ballygally", "ferryboat", "shelbourne", "royalcastle", "talbot", "tulloch", "bearhotel", "schooner", "brocketarms", "ram"],
    "#r-heard": ["ethie", "culzean", "cortachy", "edinburghcastle", "inveraray", "epworth", "prestbury", "duntrune", "dunstaffnage", "beaulieu", "cocklane"],
    "#r-water": ["shipwrights", "ferryboat", "pointofayr", "goodrich", "goodwin", "llynfan", "borth", "lir", "dunwich", "semerwater", "corryvreckan", "flannan", "northberwick", "whitby", "stmichael"],
    "#r-sea": ["slyne", "suleskerry", "reay", "eynhallow", "zennor", "sandwood"],
    "#r-wells": ["winefride", "doonwell", "brigidwell", "munlochy", "menantol", "biddy"],
    "#r-little": ["knockma", "latoon", "doonhill", "eildon", "dunvegan", "simonside", "schiehallion", "cottingley", "woolpit", "pentreifan", "haltadans", "blaskets"],
    "#r-beasts": ["exmoorbeast", "bodminbeast", "formby", "lochness", "morar", "lambton", "mordiford", "mawnan", "annis", "littleport", "barnbougle", "dinasemrys", "blythburgh"],
    "#r-sky": ["broadhaven", "dechmont", "soutra", "rendlesham", "berwyn", "todmorden", "warminster", "edgehill"],
    "#r-sleep": ["alderley", "loughgur", "odonoghue", "richmond", "stiperstones", "knocknarea"],
    "#r-devil": ["loftus", "hellfire", "glamis", "chanctonbury", "brentor", "hoofmarks", "dyke", "devilsbridge", "tarr", "stanton", "blythburgh", "northberwick"],
    "#r-witch": ["warboys", "kyteler", "canewdon", "alloway", "pendle", "northberwick", "maggiewall", "byards"],
  };
  for (const id in ROWS) $(id).innerHTML = ROWS[id].map((x) => by[x]).filter(Boolean).map((p) => '<li><a href="places/' + p.u + '/" data-p="' + p.id + '">' + (p.im ? '<img loading="lazy" src="img/' + p.im.f + '.jpg" alt="">' : '<i class="glyph ' + p.k + '"></i>') + '<span class="sh"></span><span class="tx"><b>' + esc(p.n) + "</b><small>" + esc(p.pl) + "</small><small>" + esc(p.tag) + "</small></span></a></li>").join("");
  const st = { k: "all", q: "", nat: "", sort: "az" };
  [...new Set(P.map((p) => p.nat))].sort().forEach((n) => { const o = document.createElement("option"); o.value = n; o.textContent = n; $("#pn").appendChild(o); });
  const sorters = { az: (a, b) => a.n.replace(/^The /, "").localeCompare(b.n.replace(/^The /, "")), north: (a, b) => b.lat - a.lat };
  const H = G.haunts.filter((h) => h[3]).sort((a, b) => a[2].replace(/^The /, "").localeCompare(b[2].replace(/^The /, "")));
  function draw() {
    const words = st.q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => new RegExp("(^|[^a-z0-9])" + w.replace(/[^a-z0-9]/g, ".?"))), hit = (t) => words.every((w) => w.test(t.toLowerCase()));
    const fav = st.k === "fav" && window.Trips ? new Set(Trips.favIds()) : null;
    const list = P.filter((p) => (fav ? fav.has(p.id) : st.k === "all" || p.k === st.k) && (!st.nat || p.nat === st.nat) && hit([p.n, p.pl, p.nat, p.tag, p.story].join(" "))).sort(sorters[st.sort]);
    const hs = st.nat || (st.k !== "all" && st.k !== "haunt") ? [] : H.filter((h) => hit([h[2], h[3], h[5]].join(" ")));
    $("#pcount").textContent = list.length ? list.length + (list.length === 1 ? " place" : " places") : hs.length ? "" : fav && !fav.size ? "No favourites yet. Open any place on the map and tap the heart at the top to keep it." : "Nothing matches. Try another word.";
    $("#cards").innerHTML = list.map((p) => '<li><a href="places/' + p.u + '/" data-p="' + p.id + '"><span class="ph">' + (p.im ? '<img loading="lazy" src="img/' + p.im.f + '_t.jpg" alt="">' : '<i class="glyph ' + p.k + '"></i>') + '</span><span><b>' + esc(p.n) + '</b><span class="pl">' + esc(p.pl) + '</span><span class="tg">' + esc(p.tag) + "</span></span></a></li>").join("");
    $("#hwrap").hidden = !hs.length; $("#themes").hidden = !!(words.length || st.nat || st.k !== "all"); $("#allh").textContent = $("#themes").hidden ? "" : "Every place";
    $("#hlist").innerHTML = hs.map((h) => '<li><b><a href="' + esc(h[4]) + '" rel="noopener">' + esc(h[2]) + "</a></b>" + (h[5] ? '<span class="pl2">' + esc(h[5].charAt(0).toUpperCase() + h[5].slice(1)) + "</span> " : "") + esc(h[3]) + "</li>").join("");
  }
  $("#pq").addEventListener("input", (e) => { st.q = e.target.value.trim(); draw(); });
  $("#pn").addEventListener("change", (e) => { st.nat = e.target.value; draw(); });
  $("#ps").addEventListener("change", (e) => { st.sort = e.target.value; draw(); });
  document.querySelectorAll("#pk button").forEach((b) => b.addEventListener("click", () => { st.k = b.dataset.k; document.querySelectorAll("#pk button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); }));
  draw();
})();
