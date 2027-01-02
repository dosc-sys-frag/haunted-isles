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
  /* the countries that were open stay open when they come back from a county (James, 1 January 2027, 18:04) */
  { const K = "hi-lands", D = [...document.querySelectorAll(".isl-acc details")]; let on = []; try { on = JSON.parse(sessionStorage.getItem(K)) || []; } catch (e) { /* no storage */ } D.forEach((d) => { if (on.includes(d.dataset.t)) d.open = true; d.addEventListener("toggle", () => { try { sessionStorage.setItem(K, JSON.stringify(D.filter((x) => x.open).map((x) => x.dataset.t))); } catch (e) { /* no storage */ } }); }); }
  const isl = $("#isl"), CO = [...document.querySelectorAll(".isl-card")];
  if (isl) {
    /* the shape on each card comes after the page (data/isles.json, from tools/isles.py). Until it does, the card has its name, how many places there are and the way in */
    let O = null; const fill = (c) => { const o = O && O[c.id.slice(4)], v = c.querySelector("svg"); if (!o || v.firstChild) return; const d = 'd="' + o.s + '"/>'; v.innerHTML = '<path class="g1" ' + d + '<path class="g2" ' + d + '<path class="sh" ' + d + o.p.map((x) => '<circle cx="' + x[0] + '" cy="' + x[1] + '" r="7" fill="url(#i-' + x[2] + ')"/>').join("") + '<path class="pt" d="' + o.p.map((x) => "M" + x[0] + " " + x[1] + "h0").join("") + '"/>'; };
    const shapes = () => { shapes.on = shapes.on || Get($("#islfile").href).then((o) => { O = o; CO.forEach((c) => { if (!c.hidden) fill(c); }); }).catch(() => { shapes.on = null; }); };
    if (document.readyState === "complete") shapes(); else addEventListener("load", shapes);
    const svg = isl.querySelector("svg"), S = [...isl.querySelectorAll(".co")], ring = isl.querySelector(".ring"); let now = "";
    /* the county that's picked is fetched at once, with the picture of its map, so that it's there when they go to it (James, 1 January 2027, 17:33: "Counties take too long to load") */
    const ahead = (id) => { const go = () => id === now && Ahead([$("#isl-" + id).getAttribute("href"), "img/map_" + id + ".webp"], 1); if (document.readyState === "complete") setTimeout(go, 250); else addEventListener("load", go, { once: true }); };
    const pick = (id) => { if (id === now) return; now = id; S.forEach((s) => s.classList.toggle("on", s.dataset.c === id)); CO.forEach((c) => { c.hidden = c.id !== "isl-" + id; if (!c.hidden) fill(c); }); ahead(id); const s = S.find((x) => x.dataset.c === id), b = s.getBBox(); ring.style.transform = "translate(" + s.dataset.x + "px," + s.dataset.y + "px) scale(" + Math.max(0.6, Math.hypot(b.width, b.height) / 15).toFixed(2) + ")"; };
    const near = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return S.map((s) => [s.isPointInFill && s.isPointInFill(p) ? 0 : Math.hypot(p.x - s.dataset.x, p.y - s.dataset.y), s.dataset.c]).sort((a, b) => a[0] - b[0])[0]; };
    pick(isl.dataset.first); isl.addEventListener("pointerdown", shapes); let kind = "", was = "";
    svg.addEventListener("pointerdown", (e) => { kind = e.pointerType; was = now; });
    svg.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { const n = near(e); if (n[0] < 14) pick(n[1]); } });
    svg.addEventListener("click", (e) => { const n = near(e); if (n[0] > 40) return; if (n[1] === was && n[0] < 14) location.href = $("#isl-" + n[1]).getAttribute("href"); else pick(n[1]); });
  }
  /* every card here opens on the map, so the map is fetched while the page is being looked at */
  { const go = () => { Later(); setTimeout(() => Ahead(MAPPARTS), 1200); }; if (document.readyState === "complete") go(); else addEventListener("load", go); }   /* their favourites first */
  const st = { k: "all", q: "", nat: "", sort: "co" };
  const sorters = { co: (a, b) => sorters.az(a, b), az: (a, b) => a.n.replace(/^The /, "").localeCompare(b.n.replace(/^The /, "")), north: (a, b) => b.lat - a.lat };
  /* the old stones and mounds with only a few lines each: found by a search, and under Stones */
  /* a star on each card, so a place can be kept without leaving the list (James, 25 December) */
  const star = (p) => (window.Trips && p.id ? '<button type="button" class="pc-star fav" data-fav="' + esc(p.id) + '" aria-pressed="' + Trips.isFav(p.id) + '" aria-label="' + (Trips.isFav(p.id) ? "Take " + esc(p.n) + " out of your favourites" : "Keep " + esc(p.n) + " in your favourites") + '">' + Trips.MARK + "</button>" : "");
  const line = (p) => '<li><a href="' + (p.u ? "places/" + p.u + '/" data-p="' + p.id : p.href || Trips.onMap(p)) + '"><span class="ph">' + (p.im || p.et || p.pic ? '<img loading="lazy" src="img/' + (p.im ? p.im.f + "_t" : p.et ? p.et.f : p.pic) + '.jpg"' + Trips.at(p.im) + ' alt="">' : '<i class="glyph ' + p.k + '"></i>') + '</span><span><b>' + esc(p.n) + '</b><span class="pl">' + esc(p.pl) + '</span><span class="tg">' + esc(p.tag) + "</span></span></a></li>";
  /* The page has two faces: the front of it, and the list, which is there for #every, for a search and for a filter. Each has an address, so Back works. */
  const H1 = $(".view h1"), NAME = H1.textContent; H1.before($("#pback")); let homeY = 0, inside = false, drawn = "";
  const finding = () => !!(st.q || st.nat || st.k !== "all");
  function face() {
    const h = location.hash.slice(1), list = finding() || h === "every" || h === "fav";
    $("#themes").hidden = list; $("#plist").hidden = !list; $("#pf").classList.toggle("stuck", list); { const c = !inside && window.Came && Came(), a = $("#pback a"); $("#pback").hidden = !(list && (!finding() || (c && h === "fav")));   /* favourites count as a filter, and somebody sent here from their own page still needs the way back */ a.textContent = "\u2190 " + (c ? c[0] : "Places"); a.href = c ? c[1] : "places.html"; if (c) a.dataset.came = "1"; else delete a.dataset.came; }
    H1.textContent = list && !finding() ? "Every place" : NAME;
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
    $("#favin").hidden = !(fav && fav.size && window.Account && !Account.has()); if (st.sort === "co" && !words.length && !fav) byCounty(list); else { $("#cocards").hidden = true; $("#cocards").innerHTML = ""; SEC = []; show(list); }
    $("#owrap").hidden = !old.length; $("#ocards").innerHTML = old.map(line).join(""); $("#hwrap").hidden = !hs.length; 
    $("#hlist").innerHTML = hs.map((h) => '<li><b><a href="index.html#s-' + esc(h[6]) + '">' + esc(h[2]) + "</a></b>" + (h[5] ? '<span class="pl2">' + esc(h[5].charAt(0).toUpperCase() + h[5].slice(1)) + "</span> " : "") + esc(h[3]) + "</li>").join("");
  }
  /* a long list opens straight away: what fills the first screen or two is drawn at once and the rest a few at a time behind it, so the browser's own search still finds everything. flush(): all of it now, for a jump to a county or somebody coming back to a spot far down */
  let whole = false, flush = () => {}; const card = (p) => line(p).replace("<li>", "<li>" + star(p));
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 40);
  function pour(bits, first, put) {
    const me = ++rest; let at = 0; const step = (n) => { const b = bits.slice(at, at + n); at += b.length; if (b.length) put(b); }; flush = () => { if (me === rest) step(bits.length); };
    step(whole ? bits.length : first); const more = () => { if (me !== rest || at >= bits.length) return; step(Math.ceil(first * 1.5)); idle(more); }; idle(more);
  }
  function show(list) { const box = $("#cards"); box.innerHTML = ""; pour(list, 40, (b) => box.insertAdjacentHTML("beforeend", b.map(card).join(""))); }
  /* under its county (James, 29 December 2026, 22:57: "The mockup looks good to me, build it"). G.co has the county for the last words of where a place is, with the page it has if there is one; the rest are the county as it's written */
  let SEC = [], now_ = null; const box_ = $("#cocards"), bare = (n) => n.replace(/^(County|The) /, "");
  const countyOf = (p) => { const t = p.pl.split(",").pop().trim(); return G.co[t] || [t.charAt(0).toUpperCase() + t.slice(1), ""]; };
  const DOWN = '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1l5 5 5-5"/></svg>';
  function byCounty(list) {
    const T = new Map(); list.forEach((p) => { const [n, id] = countyOf(p); if (!T.has(n)) T.set(n, { n, id, L: [] }); T.get(n).L.push(p); });
    SEC = [...T.values()].sort((a, b) => bare(a.n).localeCompare(bare(b.n))).map((c, i) => Object.assign(c, { i })); now_ = null; eye.disconnect(); $("#cards").innerHTML = ""; box_.hidden = !SEC.length;
    box_.innerHTML = '<nav class="co-side" aria-label="Counties">' + SEC.map((c) => '<button type="button" data-co="' + c.i + '"><span>' + esc(c.n) + "</span><small>" + c.L.length + "</small></button>").join("") + '</nav><div class="co-all"></div>'; const all = box_.lastChild;
    pour(SEC, 7, (b) => { all.insertAdjacentHTML("beforeend", b.map((c) => '<section class="co-s" id="co-' + c.i + '"><div class="co-h"><h2>' + esc(c.n) + "\u00a0<small>" + c.L.length + "</small></h2>" + (c.id ? '<a href="counties/' + c.id + '/">See the county</a>' : "") + '<button type="button" class="co-go">Counties ' + DOWN + '</button></div><ul class="cards" style="--n:' + c.L.length + '">' + c.L.map(card).join("") + "</ul></section>").join("")); b.forEach((c) => eye.observe(document.getElementById("co-" + c.i))); if (now_ === null) here(0); });
  }
  /* which county they're in: the one that crosses a line just under the search box. On a phone its heading stays at the top with the way to the others in it, and on a computer it's lit in the list at the side */
  const here = (i) => { if (i === now_) return; now_ = i; box_.querySelectorAll(".now").forEach((x) => x.classList.remove("now")); const s = document.getElementById("co-" + i), b = box_.querySelector('.co-side [data-co="' + i + '"]'); if (s) s.classList.add("now"); if (b) { b.classList.add("now"); const n = b.parentNode; if (n.offsetParent && (b.offsetTop < n.scrollTop + 40 || b.offsetTop + b.offsetHeight > n.scrollTop + n.clientHeight - 40)) n.scrollTop = b.offsetTop - n.clientHeight / 2; } };
  const eye = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) here(+e.target.id.slice(3)); }); if (SEC.length && box_.getBoundingClientRect().top > 150) here(0); }, { rootMargin: "-150px 0px -" + Math.max(0, innerHeight - 156) + "px 0px" });
  /* holds something at a height while what's above it finds its real size, for a second at most, and lets go the moment they scroll */
  let held = 0; const hold = (off) => { const me = ++held, t = performance.now(), stop = () => { if (me === held) held++; }; ["wheel", "touchstart", "keydown", "pointerdown"].forEach((k) => addEventListener(k, stop, { once: true, passive: true })); let still = 0; const go = () => { if (me !== held) return; const d = off(); if (Math.abs(d) > 1) { scrollBy({ top: d, behavior: "instant" }); still = 0; } else still++; if (still < 12 && performance.now() - t < 1200) setTimeout(go, 40); }; go(); };
  const goTo = (i) => { flush(); const s = document.getElementById("co-" + i); if (!s) return; const m = parseFloat(getComputedStyle(s).scrollMarginTop) || 0; hold(() => s.getBoundingClientRect().top - m); here(i); const h = s.querySelector("h2"); h.tabIndex = -1; h.focus({ preventScroll: true }); };
  box_.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-co]"); if (b) { goTo(+b.dataset.co); return; } if (!e.target.closest(".co-go")) return;
    const l = Layer('<h3>Go to a county</h3><label class="vh" for="co-q">Type a county</label><input id="co-q" type="search" placeholder="Type a county" autocomplete="off"><div class="co-l"></div>', { cls: "sheet cos", label: "Go to a county" }), L = l.body.querySelector(".co-l"), f = l.body.querySelector("input");
    const list = () => { const w = f.value.trim().toLowerCase(), S = SEC.filter((c) => c.n.toLowerCase().includes(w)); L.innerHTML = S.map((c) => '<button type="button" data-to="' + c.i + '"' + (c.i === now_ ? ' class="now" aria-current="true"' : "") + "><span>" + esc(c.n) + "</span><small>" + c.L.length + "</small></button>").join("") || "<p>We couldn't find that county.</p>"; };
    list(); f.addEventListener("input", list); const n = L.querySelector(".now"); if (n) L.scrollTop = n.offsetTop - L.offsetTop - 90;
    const pick = (i) => { addEventListener("popstate", () => setTimeout(() => goTo(i), 30), { once: true }); l.close(); };
    L.addEventListener("click", (x) => { const b = x.target.closest("[data-to]"); if (b) pick(+b.dataset.to); }); f.addEventListener("keydown", (x) => { const b = L.querySelector("[data-to]"); if (x.key === "Enter" && f.value.trim() && b) { x.preventDefault(); pick(+b.dataset.to); } });
  });
  $("#pq").addEventListener("input", (e) => { st.q = e.target.value.trim(); face(); });
  $("#pn").addEventListener("change", (e) => { st.nat = e.target.value; face(); });
  $("#ps").addEventListener("change", (e) => { st.sort = e.target.value; if (!$("#themes").hidden) location.hash = "every"; else face(); });
  document.querySelectorAll("#pk button").forEach((b) => b.addEventListener("click", () => { st.k = b.dataset.k; document.querySelectorAll("#pk button").forEach((x) => x.setAttribute("aria-pressed", x === b)); if (st.k === "all" && location.hash === "#fav") history.replaceState(null, "", location.pathname); face(); }));
  $("#pfb").addEventListener("click", () => { const p = $("#pfp"); p.hidden = !p.hidden; $("#pfb").setAttribute("aria-expanded", !p.hidden); });
  addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[href^="places.html#"],a[data-every]'); if (a && !e.defaultPrevented && !$("#themes").hidden && !e.metaKey && !e.ctrlKey && !e.shiftKey) { homeY = scrollY; inside = true; e.preventDefault(); location.hash = a.dataset.every ? "every" : a.hash; } }, true);   /* before js/pics.js hears of it, which would take it for a link to another page and stop the drawing */
  $("#pback a").addEventListener("click", (e) => { if (e.target.dataset.came) return; e.preventDefault(); if (inside) history.back(); else { history.pushState(null, "", location.pathname); turned(); } });
  function turned() { if (location.hash === "#fav" && st.k !== "fav") document.querySelector('#pk [data-k="fav"]').click(); const deep = face(); if (!deep) inside = false; scrollTo({ top: deep ? 0 : homeY, behavior: "instant" }); if (deep) { H1.tabIndex = -1; H1.focus({ preventScroll: true }); } }
  addEventListener("hashchange", turned);
  $("#all").addEventListener("click", (e) => { const b = e.target.closest(".pc-star"); if (!b) return; e.preventDefault(); const id = b.dataset.fav, on = Trips.setFav(id, !Trips.isFav(id)), n = (b.getAttribute("aria-label") || "").replace(/^(Take|Keep) | (out of|in) your favourites$/g, ""); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? "Take " + n + " out of" : "Keep " + n + " in") + " your favourites"); said(on); });
  /* the same message as on the map, saying where it went */
  let note = null; const said = (on) => { if (note) note.remove(); note = document.createElement("div"); note.className = "toast"; note.setAttribute("role", "status"); const k = on ? Trips.kept() : null; note.innerHTML = on ? k[0] + k[1] : "Taken out of your favourites"; document.body.appendChild(note); const mine = note; setTimeout(() => mine.remove(), on ? k[2] : 1800); };
  $("#favin a").addEventListener("click", () => { try { sessionStorage.setItem("hi-back", location.href.replace(/#.*/, "") + "#fav"); } catch (e) {} });
  addEventListener("hi-synced", () => { drawn = ""; face(); });
  /* coming back from a place: the same search, the same buttons and the same spot */
  const K = "hi-places", nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0]; let was = null; try { was = JSON.parse(sessionStorage.getItem(K)); sessionStorage.removeItem(K); } catch (e) {}
  addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("main a[href]"); if (a) try { sessionStorage.setItem(K, JSON.stringify({ st, y: scrollY, homeY, inside, a: a.closest("#plist") ? [a.getAttribute("href"), Math.round(a.getBoundingClientRect().top)] : null })); } catch (x) {} });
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
    if ("scrollRestoration" in history) history.scrollRestoration = "manual"; face(); await arrive(); await world; whole = true; face(); whole = false; const spot = () => { const a = was.a && [...document.querySelectorAll("#plist a[href]")].find((x) => x.getAttribute("href") === was.a[0]); if (!a) { if (Math.abs(scrollY - was.y) > 4) scrollTo({ top: was.y, behavior: "instant" }); return; } hold(() => a.getBoundingClientRect().top - was.a[1]); };
    spot(); if (document.fonts) document.fonts.ready.then(spot);
  } else {
    st.q = $("#pq").value.trim();   /* typed before this file had come */
    if (location.hash === "#fav") document.querySelector('#pk [data-k="fav"]').click(); else face();
    await arrive(); face(); if (document.activeElement === $("#pq")) searching(); world.then(() => { if (finding()) face(); });
  }
})();
