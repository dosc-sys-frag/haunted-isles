/* The Haunted Isles: Places page. Themed rows, the full list and the shorter hauntings. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const went = window.WENT && WENT[location.hash.slice(1)]; if (went) { location.replace(went); return; }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* The page works before the list of places has come: the county map, Filter and the search box all wake first, and anything asked for early is answered when the list lands (James, 29 December 2026). G is null until then */
  let G = null, P = [], by = {}, H = [], ANC = [], OLD = [], world = Promise.resolve();
  /* one picture to a card, the same as pic() in tools/places.py: the 640 copy on a phone, and the full one on a sharp screen on a computer */
  const pic = (f, at) => '<img loading="lazy" src="img/' + f + '_m.webp" srcset="img/' + f + '_m.webp 640w, img/' + f + '.webp 1000w" sizes="(min-width:900px) 480px, 200px" style="background:#0f1614' + (at ? ";object-position:" + at : "") + '" alt="">';
  if (window.Reels) Reels();
  /* the map of the isles: a tap picks the county nearest to it, and a second tap on the same one goes to its page. With a mouse, going over it is enough to pick */
  const isl = $("#isl"), CO = [...document.querySelectorAll(".isl-card")];
  if (isl) {
    /* the shape on each card comes after the page (data/isles.json, from tools/isles.py). Until it does, the card has its name, how many places there are and the way in */
    let O = null; const fill = (c) => { const o = O && O[c.id.slice(4)], v = c.querySelector("svg"); if (!o || v.firstChild) return; const d = 'd="' + o.s + '"/>'; v.innerHTML = '<path class="g1" ' + d + '<path class="g2" ' + d + '<path class="sh" ' + d + o.p.map((x) => '<circle cx="' + x[0] + '" cy="' + x[1] + '" r="7" fill="url(#i-' + x[2] + ')"/>').join("") + '<path class="pt" d="' + o.p.map((x) => "M" + x[0] + " " + x[1] + "h0").join("") + '"/>'; };
    const shapes = () => { shapes.on = shapes.on || Get($("#islfile").href).then((o) => { O = o; CO.forEach((c) => { if (!c.hidden) fill(c); }); }).catch(() => { shapes.on = null; }); };
    if (document.readyState === "complete") shapes(); else addEventListener("load", shapes);
    const svg = isl.querySelector("svg"), S = [...isl.querySelectorAll(".co")], ring = isl.querySelector(".ring"); let now = "";
    const pick = (id) => { if (id === now) return; now = id; S.forEach((s) => s.classList.toggle("on", s.dataset.c === id)); CO.forEach((c) => { c.hidden = c.id !== "isl-" + id; if (!c.hidden) fill(c); }); const s = S.find((x) => x.dataset.c === id), b = s.getBBox(); ring.style.transform = "translate(" + s.dataset.x + "px," + s.dataset.y + "px) scale(" + Math.max(0.6, Math.hypot(b.width, b.height) / 15).toFixed(2) + ")"; };
    const near = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return S.map((s) => [s.isPointInFill && s.isPointInFill(p) ? 0 : Math.hypot(p.x - s.dataset.x, p.y - s.dataset.y), s.dataset.c]).sort((a, b) => a[0] - b[0])[0]; };
    pick(isl.dataset.first); isl.addEventListener("pointerdown", shapes); let kind = "", was = "";
    svg.addEventListener("pointerdown", (e) => { kind = e.pointerType; was = now; });
    svg.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { const n = near(e); if (n[0] < 14) pick(n[1]); } });
    svg.addEventListener("click", (e) => { const n = near(e); if (n[0] > 40) return; if (n[1] === was && n[0] < 14) location.href = $("#isl-" + n[1]).getAttribute("href"); else pick(n[1]); });
  }
  /* a row that is on the screen keeps four pictures ahead of the thumb, instead of starting each one when it is already in view */
  const io = window.IntersectionObserver && new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const r = e.target, im = [...r.querySelectorAll("img")]; io.unobserve(r); const go = () => { const n = Math.ceil((r.scrollLeft + r.clientWidth) / ((r.firstElementChild || r).offsetWidth + 12)) + 3; im.slice(0, n).forEach((i) => { i.loading = "eager"; }); }; go(); r.addEventListener("scroll", go, { passive: true }); }), { rootMargin: "250px 0px" });
  if (io) document.querySelectorAll("#themes .reel").forEach((r) => io.observe(r));
  /* every card here opens on the map, so the map is fetched while the page is being looked at */
  { const go = () => { Later(); setTimeout(() => Ahead(MAPPARTS), 1200); }; if (document.readyState === "complete") go(); else addEventListener("load", go); }   /* the stories first */
  const st = { k: "all", q: "", nat: "", sort: "az" };
  const sorters = { az: (a, b) => a.n.replace(/^The /, "").localeCompare(b.n.replace(/^The /, "")), north: (a, b) => b.lat - a.lat };
  /* the old stones and mounds with only a few lines each: found by a search, and under Stones */
  /* a star on each card, so a place can be kept without leaving the list (James, 25 December) */
  const star = (p) => (window.Trips && p.id ? '<button type="button" class="pc-star fav" data-fav="' + esc(p.id) + '" aria-pressed="' + Trips.isFav(p.id) + '" aria-label="' + (Trips.isFav(p.id) ? "Take " + esc(p.n) + " out of your favourites" : "Keep " + esc(p.n) + " in your favourites") + '">' + Trips.MARK + "</button>" : "");
  const line = (p) => '<li><a href="' + (p.u ? "places/" + p.u + '/" data-p="' + p.id : p.href || Trips.onMap(p)) + '"><span class="ph">' + (p.im || p.et || p.pic ? '<img loading="lazy" src="img/' + (p.im ? p.im.f + "_t" : p.et ? p.et.f : p.pic) + '.jpg"' + Trips.at(p.im) + ' alt="">' : '<i class="glyph ' + p.k + '"></i>') + '</span><span><b>' + esc(p.n) + '</b><span class="pl">' + esc(p.pl) + '</span><span class="tg">' + esc(p.tag) + "</span></span></a></li>";
  /* The page has two faces: the front of it, and the list, which is there for #every, for a search and for a filter. Each has an address, so Back works. */
  const H1 = $(".view h1"); H1.before($("#pback")); let homeY = 0, inside = false, drawn = "";
  const finding = () => !!(st.q || st.nat || st.k !== "all");
  function face() {
    const h = location.hash.slice(1), list = finding() || h === "every" || h === "fav";
    $("#themes").hidden = list; $("#plist").hidden = !list; $("#pf").classList.toggle("stuck", list); $("#pback").hidden = !(list && !finding());
    H1.textContent = list && !finding() ? "Every place" : "Places"; 
    const n = (st.k !== "all") + !!st.nat; $("#pfb span").textContent = n ? "Filter (" + n + ")" : "Filter"; $("#pfb").classList.toggle("on", !!n);
    if (list) draw(); else $("#cohit").hidden = true; return list;
  }
  /* the stories, to look inside them. What matches by name is there straight away, and the rest when they've come */
  let told = 0; const searching = () => { if (told || !G) return; told = 1; Words(G).then(() => { told = 2; if (st.q) draw(); }, () => { told = 0; }); }; $("#pq").addEventListener("focus", searching);
  let rest = 0;
  function draw() {
    if (!G) { $("#pcount").textContent = finding() ? "Looking\u2026" : $("#pcount").dataset.all; $("#hwrap").hidden = true; return; }
    if (st.q) searching(); const now = JSON.stringify([st, ANC.length, told === 2, st.k === "fav" && window.Trips ? Trips.favIds() : 0]); if (now === drawn) return; drawn = now;
    const words = st.q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => new RegExp("(^|[^a-z0-9])" + w.replace(/[^a-z0-9]/g, ".?"))), hit = (t) => words.every((w) => w.test(t.toLowerCase()));
    const fav = st.k === "fav" && window.Trips ? new Set(Trips.favIds()) : null;
    const list = (fav ? P.concat(ANC) : P).filter((p) => (fav ? fav.has(p.id) : st.k === "all" || p.k === st.k) && (!st.nat || p.nat === st.nat) && hit([p.n, p.pl, p.nat, p.tag, p.story || ""].join(" "))).sort(sorters[st.sort]);
    if (words.length) { const near = (p) => (hit(p.n) ? 0 : hit(p.n + " " + p.pl) ? 1 : 2); list.sort((a, b) => near(a) - near(b)); }   /* what it is called, then where it is, then what is said about it */
    const hs = st.k !== "all" && st.k !== "haunt" ? [] : H.filter((h) => (!st.nat || h[10] === st.nat) && hit([h[2], h[3], h[5], h[7], h[10]].join(" ")));
    const old = st.k === "stones" || (st.k === "all" && words.length) ? OLD.filter((p) => (!st.nat || p.nat === st.nat) && hit([p.n, p.pl, p.nat, p.story].join(" "))).sort(sorters[st.sort]) : [], all = list.length + (words.length || st.k === "stones" ? old.length + hs.length : 0);
    $("#pcount").textContent = all ? all + (fav ? (all === 1 ? " favourite" : " favourites") : all === 1 ? " place" : " places") : hs.length ? "" : fav && !fav.size ? "No favourites yet. Open anything on the map and tap the star at the top to keep it." : "We couldn't find that. Try a town, a county or a ghost.";
    const co = words.length ? CO.filter((c) => words.every((w) => w.test(c.dataset.n.toLowerCase()))) : []; $("#cohit").hidden = !co.length; $("#cohit").innerHTML = co.map((c) => '<a href="' + c.getAttribute("href") + '"><b>' + esc(c.dataset.n) + "</b><small>" + c.querySelector("small").textContent + " on one page, with a map</small></a>").join("");
    $("#favin").hidden = !(fav && fav.size && window.Account && !Account.has()); show(list);
    $("#owrap").hidden = !old.length; $("#ocards").innerHTML = old.map(line).join(""); $("#hwrap").hidden = !hs.length; 
    $("#hlist").innerHTML = hs.map((h) => '<li><b><a href="index.html#s-' + esc(h[6]) + '">' + esc(h[2]) + "</a></b>" + (h[5] ? '<span class="pl2">' + esc(h[5].charAt(0).toUpperCase() + h[5].slice(1)) + "</span> " : "") + esc(h[3]) + "</li>").join("");
  }
  /* the first forty are drawn at once, and the rest a few at a time behind them, so that a long list opens straight away and the browser's own search still finds everything. whole: all of it now, for somebody coming back to a spot far down */
  let whole = false;
  function show(list) {
    const card = (p) => line(p).replace("<li>", "<li>" + star(p)), box = $("#cards"), me = ++rest; let at = whole ? list.length : 40; box.innerHTML = list.slice(0, at).map(card).join("");
    const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 40);
    const more = () => { if (me !== rest || at >= list.length) return; box.insertAdjacentHTML("beforeend", list.slice(at, at + 60).map(card).join("")); at += 60; idle(more); }; idle(more);
  }
  $("#pq").addEventListener("input", (e) => { st.q = e.target.value.trim(); face(); });
  $("#pn").addEventListener("change", (e) => { st.nat = e.target.value; face(); });
  $("#ps").addEventListener("change", (e) => { st.sort = e.target.value; if (!$("#themes").hidden) location.hash = "every"; else face(); });
  document.querySelectorAll("#pk button").forEach((b) => b.addEventListener("click", () => { st.k = b.dataset.k; document.querySelectorAll("#pk button").forEach((x) => x.setAttribute("aria-pressed", x === b)); if (st.k === "all" && location.hash === "#fav") history.replaceState(null, "", location.pathname); face(); }));
  $("#pfb").addEventListener("click", () => { const p = $("#pfp"); p.hidden = !p.hidden; $("#pfb").setAttribute("aria-expanded", !p.hidden); });
  addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[href^="places.html#"],a[data-every]'); if (a && !$("#themes").hidden && !e.metaKey && !e.ctrlKey && !e.shiftKey) { homeY = scrollY; inside = true; e.preventDefault(); location.hash = a.dataset.every ? "every" : a.hash; } });
  $("#pback a").addEventListener("click", (e) => { e.preventDefault(); if (inside) history.back(); else { history.pushState(null, "", location.pathname); turned(); } });
  function turned() { if (location.hash === "#fav" && st.k !== "fav") document.querySelector('#pk [data-k="fav"]').click(); const deep = face(); if (!deep) inside = false; scrollTo({ top: deep ? 0 : homeY, behavior: "instant" }); if (deep) { H1.tabIndex = -1; H1.focus({ preventScroll: true }); } }
  addEventListener("hashchange", turned);
  $("#all").addEventListener("click", (e) => { const b = e.target.closest(".pc-star"); if (!b) return; e.preventDefault(); const id = b.dataset.fav, on = Trips.setFav(id, !Trips.isFav(id)), n = (b.getAttribute("aria-label") || "").replace(/^(Take|Keep) | (out of|in) your favourites$/g, ""); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? "Take " + n + " out of" : "Keep " + n + " in") + " your favourites"); said(on); });
  /* the same message as on the map, saying where it went */
  let note = null; const said = (on) => { if (note) note.remove(); note = document.createElement("div"); note.className = "toast"; note.setAttribute("role", "status"); const k = on ? Trips.kept() : null; note.innerHTML = on ? k[0] + k[1] : "Taken out of your favourites"; document.body.appendChild(note); const mine = note; setTimeout(() => mine.remove(), on ? k[2] : 1800); };
  $("#favin a").addEventListener("click", () => { try { sessionStorage.setItem("hi-back", location.href.replace(/#.*/, "") + "#fav"); } catch (e) {} });
  addEventListener("hi-synced", () => { drawn = ""; face(); });
  /* coming back from a place: the same search, the same buttons and the same spot */
  const K = "hi-places", nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0]; let was = null; try { was = JSON.parse(sessionStorage.getItem(K)); sessionStorage.removeItem(K); } catch (e) {}
  addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("main a[href]"); if (a) try { sessionStorage.setItem(K, JSON.stringify({ st, y: scrollY, homeY, inside })); } catch (x) {} });
  const arrive = async () => {
    G = await Guide(); P = G.places; by = Object.fromEntries(P.map((p) => [p.id, p]));
    H = G.haunts.filter((h) => h[3]).sort((a, b) => a[2].replace(/^The /, "").localeCompare(b[2].replace(/^The /, "")));
    /* the old stones and mounds with only a few lines each: found by a search, and under Stones */
    world = Trips.world(G).then((w) => { ANC = w.slice(P.length).concat(Trips.extras(G)); OLD = w.filter((x) => x.anc); }).catch(() => {});
    /* the row for the time of year, at the top, while there is a featured ghost (js/featured.js) */
    const X = window.HI_FEATURED && window.HI_FEATURED.row;
    const made = $("#themes .seasonal"); if (made && !X) made.remove(); else if (made) made.hidden = false;   /* it is in the page already (tools/places.py), and this only puts it right for ?on= */
    if (X && !made) $("#themes").insertAdjacentHTML("afterbegin", '<div class="sect listhead seasonal"><h3>' + esc(X.title) + '</h3><ol class="reel">' + X.list.filter((x) => by[x[0]]).map(([id, when, line, own]) => { const p = by[id]; return '<li><a href="places/' + p.u + '/" data-p="' + id + '">' + (p.im ? pic(own || p.im.f, own ? "" : p.im.p) : '<i class="glyph ' + p.k + '"></i>') + '<span class="sh"></span><span class="tx"><i class="when">' + esc(when) + "</i><b>" + esc(p.n) + "</b><small>" + esc(p.pl) + "</small><small>" + esc(line) + "</small></span></a></li>"; }).join("") + "</ol></div>");
    if (X && !made && window.Reels) Reels();
  };
  const back = was && nav && nav.type === "back_forward";
  if (back) {
    Object.assign(st, was.st); $("#pq").value = st.q; $("#pn").value = st.nat; $("#ps").value = st.sort; document.querySelectorAll("#pk button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.k === st.k)); homeY = was.homeY || 0; inside = !!was.inside;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual"; face(); await arrive(); await world; whole = true; face(); whole = false; scrollTo({ top: was.y, behavior: "instant" });
    if (document.fonts) document.fonts.ready.then(() => { if (Math.abs(scrollY - was.y) > 4) scrollTo({ top: was.y, behavior: "instant" }); });
  } else {
    st.q = $("#pq").value.trim();   /* typed before this file had come */
    if (location.hash === "#fav") document.querySelector('#pk [data-k="fav"]').click(); else face();
    await arrive(); face(); if (document.activeElement === $("#pq")) searching(); world.then(() => { if (finding()) face(); });
  }
})();
