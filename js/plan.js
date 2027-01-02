/* The Haunted Isles: the Trips page. It has two faces: the front of it, with their own trips and a few themes, and #choose, where places are found and put on a trip. Favourites and trips are kept on this phone or computer (js/trips.js), and the trip in hand is js/panel.js. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* a trail from before there were themes */
  { const h = location.hash; if (h.startsWith("#from=")) { location.replace((window.WENT && WENT["t-" + h.slice(6)]) || "themes.html"); return; } }
  const PG = Guide(), P = await Trips.world(await PG), M = Object.fromEntries(P.map((p) => [p.id, p])), by = (x) => M[x];
  /* Which country they're choosing in: the one they're at, until they touch the other (James, 1 January 2027, 22:47: "We should be able to plan them from our normal uk account and also from the Japanese side"). It doesn't move them through the portal. Japan's places are fetched when they're wanted, and never for a visitor who has nothing to do with them */
  const AT = (window.Island || {}).at || "isles", LAND = "hi-land:" + AT, held = {}; let J = null, land = "isles"; const maps = {}, making = {}, ISLES_ = P;
  const japan = async () => { if (!J) { J = await Trips.abroad("japan"); J.forEach((p) => { M[p.id] = p; }); } return J; }, here_ = () => (land === "japan" ? J : P), missing = () => Trips.ABROAD && !J && Trips.list().some((t) => t.s.some((x) => !M[x]));
  if (Trips.ABROAD) { let w = AT; try { w = sessionStorage.getItem(LAND) || AT; } catch (e) {} try { if (w === "japan" || missing()) await japan(); if (w === "japan") land = "japan"; } catch (e) { /* the ones here are still there */ } }
  const thumb = (p) => (p.im || p.et ? '<img loading="lazy" src="img/' + (p.im ? p.im.f + "_t" : p.et.f) + '.jpg"' + Trips.at(p.im) + ' alt="">' : '<i class="glyph ' + p.k + '"></i>');
  if (document.readyState === "complete") Later(); else addEventListener("load", Later);   /* their favourites, once the page is up */
  let src = "find", q = "", at = null, asked = null, most = 14, note = "", towns = 0, choosing = false, all = false, homeY = 0;
  /* the stories, to look inside them. What matches by name is there straight away, and the rest when they've come */
  let told = null; const searching = () => told || (told = PG.then(Words).then(() => { if (q) drawAdd(); }).catch(() => { told = null; }));
  const T = {}; let pick = null, mini = null;

  /* ---------- arriving. A link can bring a trip with it (#k=), ask for a new one (#new) or for the ones already kept (#mine) */
  let name = false; { const h = location.hash.slice(1);
    if (h.startsWith("k=")) { const k = h.slice(2).split("&")[0], t = Trips.get(k); try { if (t) sessionStorage.setItem(Panel.NOW, JSON.stringify({ k })); } catch (e) {} name = !!t && /&name$/.test(h); history.replaceState(history.state, "", location.pathname + (t ? "#choose" : "")); }
    else if (h === "new") { try { sessionStorage.setItem(Panel.NOW, JSON.stringify({ k: "", f: 1 })); } catch (e) {} history.replaceState(history.state, "", location.pathname + "#choose"); } }
  var panel; panel = Panel({ side: $("#side"), by, go: "Done", isle: () => land, map: () => src !== "map", changed: () => { follow(); onto(); if (choosing) { drawAdd(); if (pick) pick.draw(); } } });
  /* a trip in the other country has been chosen, so this goes there with it */
  function follow() { const S = panel && panel.stops(), k = S && S.length ? S[0].isle || "isles" : ""; if (k && k !== land) { land = k; landed(); } }
  let moved = 0;   /* choosing a trip shuts a sheet, and that goes back to an address with the last search in it */
  function landed() { moved = Date.now(); try { sessionStorage.setItem(LAND, land); } catch (e) {} q = ""; at = null; asked = null; most = 14; if (src === "near") src = "find"; if (pick) pick.hide(); if (choosing) { here(); face(); } }
  async function goLand(k) { if (k === land) return; if (k === "japan") { try { await japan(); } catch (e) { return; } } held[land] = panel.key(); land = k; landed(); const t = held[k] && Trips.get(held[k]); if (t && t.s.length) panel.use(t); else panel.clear(); }
  $("#land").addEventListener("click", (e) => { const b = e.target.closest("[data-land]"); if (b) goLand(b.dataset.land); });
  /* under the heading, which trip these are going on. It's there the whole time */
  function onto() { if (!panel) return; const w = panel.where(), o = $("#onto"); o.hidden = !w; o.innerHTML = w ? "They'll go on <b>" + esc(w) + "</b>." + (Trips.list().length ? ' <button type="button" id="onswap">Switch trip</button>' : "") : ""; }
  $("#onto").addEventListener("click", (e) => { if (e.target.id === "onswap") panel.swap(); });
  addEventListener("hi-synced", async () => { if (missing()) await japan().catch(() => {}); drawMine(); }); addEventListener("pageshow", (e) => { if (e.persisted) drawMine(); });

  /* ---------- the front ---------- */
  /* their trips, each of them once: the last one large, the rest as lines. Deleting one is done on the trip's own page */
  function drawMine() {
    const L = Trips.list(), t = L[0], st = (x) => x.s.map(by).filter(Boolean), line = (x) => { const S = st(x); return [x.d ? esc(Trips.longDate(x.d)) : "", x.s.length + (x.s.length === 1 ? " stop" : " stops"), S.length > 1 ? "about " + Trips.route_(S) : "", S[0] && S[0].isle ? "Japan" : ""].filter(Boolean).join(" &middot; "); };
    $("#mine").hidden = !L.length; $("#own").classList.toggle("q", !!L.length); $("#ownh").textContent = L.length ? "Start another trip" : "Start your own trip"; if (!L.length) return;
    const last = $("#last"), S = st(t); if (last.dataset.k !== Trips.link(t)) { last.dataset.k = Trips.link(t); last.innerHTML = '<a class="mm"' + (S.length ? "" : " hidden") + ' href="' + esc(Trips.link(t)) + '" tabindex="-1" aria-hidden="true"><span class="tp-map" id="mmap"></span></a><div class="x"><b>' + esc(Trips.title(t, S)) + "</b><small>" + line(t) + '</small><a class="pn-go" href="' + esc(Trips.link(t)) + '">Open this trip</a></div>'; mini = null; if (S.length) TripMap({ box: $("#mmap"), stops: () => S }).then((m) => { mini = m; }); }
    $("#oth").innerHTML = L.slice(1, all ? L.length : 3).map((x) => { const a = st(x), p = a.find((y) => y.im) || a[0]; return '<li><a href="' + esc(Trips.link(x)) + '"><span class="ph">' + (p ? thumb(p) : "") + "</span><span><b>" + esc(Trips.title(x, a)) + "</b><small>" + line(x) + '</small></span><span class="o">Open</span></a></li>'; }).join("");
    $("#allmine").hidden = L.length <= 3; $("#allmine").textContent = all ? "Show fewer" : "All " + L.length + " trips"; $("#signup").hidden = !!(window.Account && Account.has());
  }
  /* at the Japan end the trips there come first, and Dover before the rest of the ones here */
  if (AT === "japan" && Trips.ABROAD) try { await japan(); const t = (T.japan = await Themes(M, "data/visit/japan-themes.json")), u = $("#home .th-tiles"), d = u.querySelector('a[href="themes/dover/"]'), far = document.createElement("div"); far.innerHTML = '<h3 class="gh">In Japan</h3><ul class="th-rows">' + t.T.map((x) => t.row(x)).join("") + '</ul><h3 class="gh">In Britain and Ireland</h3>'; u.before(far); if (d) { const w = u.querySelector("li.w"), l = d.closest("li"); (w || u.firstElementChild).after(l); } } catch (e) { /* the ones here are still there */ }
  $("#allmine").addEventListener("click", () => { all = !all; drawMine(); });
  $("#signup a").addEventListener("click", () => { try { sessionStorage.setItem("hi-back", location.href.replace(/#.*/, "")); } catch (e) {} });
  /* starting: always a new trip. The ones already kept are above it */
  const start = (s, w) => { panel.fresh(); src = s; q = w || ""; at = null; asked = null; go(); if (s === "near") me(); };
  $("#ownf").addEventListener("submit", (e) => { e.preventDefault(); start("find", $("#oq").value.trim()); });
  $("#own").addEventListener("click", (e) => { const b = e.target.closest("[data-s]"); if (b) start(b.dataset.s); });
  $("#thnear").addEventListener("click", async () => { try { await Panel.me(); location.href = "themes.html#near"; } catch (m) { $("#thnote").textContent = m; $("#thnote").hidden = false; } });

  /* ---------- the address. Back goes from choosing to the front, and coming back from a theme or a trip finds the same list */
  const address = () => location.pathname + (choosing ? "#choose" + (src === "find" ? (q ? "=find:" + encodeURIComponent(q) : "") : "=" + src) : "");
  const here = () => history.replaceState(history.state, "", address());
  function go() { if (!choosing) { homeY = scrollY; choosing = true; history.pushState({ in: 1 }, "", address()); } else here(); face(); scrollTo({ top: 0, behavior: "instant" }); const f = $("#pq"); if (src === "find" && !q) f.focus({ preventScroll: true }); }
  function face() {
    $("#home").hidden = choosing; $("#choose").hidden = !choosing; document.body.classList.toggle("at-home", !choosing); onto(); document.body.classList.toggle("choosing", choosing); document.body.classList.toggle("mapping", choosing && src === "map"); $("#pmapbox").hidden = !(choosing && src === "map");
    { const abroad = land !== "isles"; $("#land").hidden = !Trips.ABROAD; $("#land").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.land === land)); $("#pq").placeholder = abroad ? "A town or a ghost" : "A town, a county or a ghost"; $('#src [data-s="near"]').hidden = !(land === AT && Trips.mine(land)); }   /* what goes by where the phone is only works in their own country */
    if (choosing) { $("#pq").value = q; drawAdd(); panel.plot(); if (src === "map") { scrollTo({ top: 0, behavior: "instant" }); theMap(); } } else { drawMine(); if (mini) mini.fit(); }
  }
  function turned() { const h = location.hash; const was = choosing, s = src; choosing = /^#choose/.test(h); if (choosing) { const v = decodeURIComponent((h.match(/^#choose=(.*)$/) || [])[1] || ""); src = v.startsWith("find:") || !v ? "find" : /^(near|map|themes|fav)$/.test(v) ? v : "find"; q = v.startsWith("find:") ? v.slice(5) : ""; if (src === "near" && !at) me(); } if (was === choosing && s === src && was) return; face(); if (was && !choosing) scrollTo({ top: homeY, behavior: "instant" }); }
  addEventListener("popstate", () => { if (document.querySelector(".ly")) return; if (choosing && Date.now() - moved < 700 && /^#choose/.test(location.hash)) return here(); turned(); });
  $("#chback").addEventListener("click", (e) => { e.preventDefault(); if (history.state && history.state.in) history.back(); else { choosing = false; history.replaceState(null, "", location.pathname); face(); scrollTo({ top: 0, behavior: "instant" }); } });

  /* ---------- choosing ---------- */
  function card(p, far) {
    const inn = panel.has(p.id);
    return '<li><a class="op" href="' + Trips.onMap(p) + '" data-open="' + p.id + '"><span class="ph">' + thumb(p) + '</span><span class="tx"><b>' + esc(p.n) + '</b><span class="pl">' + esc(p.pl) + (far != null ? " &middot; " + Trips.way(far * Trips.ROAD, p) + " away" : "") + '</span><span class="tg">' + esc(p.tag) + "</span>" + (Trips.shut(p) ? '<span class="priv">Private. Leave it be</span>' : "") + '<span class="rd">Read about it</span></span></a><button type="button" class="add" data-add="' + p.id + '"' + (inn ? " disabled" : "") + ">" + (inn ? "Added" : "Add") + "</button>" + (inn && asked === p.id ? '<button type="button" class="more" data-near="' + p.id + '">See what else is near here</button>' : "") + "</li>";
  }
  const byMiles = (a, L) => L.map((p) => [p, Trips.miles(a, p)]).sort((x, y) => x[1] - y[1]), words = (s) => s.toLowerCase().split(/\s+/).filter(Boolean).map((w) => new RegExp("(^|[^a-z0-9])" + w.replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]/g, ".?")));
  /* what a search looks through. In Japan, a place's own name as well */
  const hay = (p) => [p.n, p.jp || "", p.pl, p.nat, p.tag, p.story || ""].join(" ").toLowerCase(), hits = (L, W) => (W.length ? L.filter((p) => W.every((w) => w.test(hay(p)))) : []);
  async function drawAdd() {
    const no = ++towns; document.querySelectorAll("#src button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.s === src && !(src === "near" && at && at.id))); if (src === "map") { $("#add").innerHTML = $("#thlist").innerHTML = ""; $("#addnote").hidden = $("#moreb").hidden = true; return; }
    let h = "", t = "", say = "", more = false; const P = here_(), P_ = ISLES_; const round = (a, L) => { const N = byMiles(a, L.filter((p) => p !== a)); more = N.length > most; return N.slice(0, most).map((x) => card(x[0], x[1])).join(""); };
    if (src === "find") {
      if (q && land === "isles") searching();
      const W = words(q), L = hits(P, W), a = q ? await Panel.town(q, !L.length, land) : null; if (no !== towns) return;
      if (a) { h = round(a, P); say = "Nearest to " + a.n + "."; } else if (!W.length) { const l = panel.last(); if (l) { h = round(l, P); say = "Nearest to " + l.n + "."; } else if (land === "isles") say = "Type a town, a county or the name of a ghost."; else { h = P.slice().sort((x, y) => (y.k === "haunt") - (x.k === "haunt")).map((p) => card(p)).join(""); say = P.length + " places, in and around Chigasaki."; } }
      else { L.sort((x, y) => W.filter((w) => w.test(y.n.toLowerCase())).length - W.filter((w) => w.test(x.n.toLowerCase())).length); h = L.slice(0, most + 16).map((p) => card(p)).join(""); more = L.length > most + 16; say = L.length ? L.length + (L.length === 1 ? " place." : " places.") : land === "isles" ? "We couldn't find that. Try a town, a county or a ghost." : "We couldn't find that. Try a town or a ghost.";
        /* somebody may be looking in the wrong country */
        if (!L.length && Trips.ABROAD && q.length > 2) { const k = land === "isles" ? "japan" : "isles"; try { if (k === "japan") await japan(); } catch (e) {} const O = k === "japan" ? J || [] : P_, n = hits(O, W).length, b = n ? null : await Panel.town(q, false, k).catch(() => null); if (no !== towns) return; if (n || b) h = '<li class="over"><button type="button" class="btn" data-over="' + k + '">Look for it in ' + (k === "japan" ? "Japan" : "Britain and Ireland") + "</button></li>"; } }
    } else if (src === "near") { if (at) { h = round(at, P); say = "Nearest to " + at.n + "."; } else say = note || "Looking for where you are."; }
    else if (src === "fav") { const F = Trips.favIds().map(by).filter((p) => p && (p.isle || "isles") === land); h = F.map((p) => card(p)).join(""); if (!F.length) say = (Trips.favIds().some(by) ? "No favourites in " + (land === "japan" ? "Japan" : "Britain or Ireland") + " yet." : "No favourites yet.") + " Open anything on the map and tap the star at the top to keep it."; }
    else if (src === "themes") { if (!T[land]) { T[land] = land === "japan" ? await Themes(M, "data/visit/japan-themes.json") : await Themes(M); if (AT === "japan") T[land].T.sort((x, y) => (y.id === "dover") - (x.id === "dover")); } if (no !== towns) return; const T_ = T[land];   /* Dover is the other end of the portal, so it is first for anybody in Japan */ const a = panel.last() || at, s = T_.sort(T_.T, a); t = s.near.concat(s.wide, s.far).map((x) => T_.row(x, a && s.D.get(x), a)).join(""); if (a) say = "Nearest to " + a.n + " first."; }
    $("#add").innerHTML = h; $("#thlist").innerHTML = t; $("#addnote").textContent = say; $("#addnote").hidden = !say; $("#moreb").hidden = !more; $("#thmore").hidden = src !== "themes" || land !== "isles";
  }
  async function me() { note = ""; at = null; try { at = await Panel.me(); } catch (m) { note = m; } if (choosing && src === "near") drawAdd(); if (choosing && src === "map" && at && pick) pick.to(at); }
  async function theMap() {
    /* a map for each country, made the first time it's asked for */
    const k = land, box = $('#pmapbox [data-land="' + k + '"]') || (() => { const d = document.createElement("div"); d.className = "pm"; d.dataset.land = k; d.innerHTML = '<div class="pm-map" role="region" aria-label="A map of haunted places in Japan"></div>'; $("#pmapbox").prepend(d); return d; })();
    document.querySelectorAll("#pmapbox .pm").forEach((x) => { x.hidden = x !== box; }); pick = maps[k] || null; const first = !pick;
    if (!making[k]) making[k] = PickMap(Object.assign({ box, el: box.firstElementChild, card: $("#pkcard"), P: here_(), panel, shown: () => choosing && src === "map" && land === k }, J && k === "japan" ? { open: J.isle.open, crowd: J.isle.crowd } : {})).then((m) => { maps[k] = m; }, () => { making[k] = null; $("#pmapbox").classList.add("lost"); });
    await making[k]; if (land !== k) return; pick = maps[k]; if (!pick) return; pick.size(); if (first) { const a = panel.last() || at; if (a) pick.map.jumpTo({ center: [a.lon, a.lat], zoom: k === "isles" ? 9 : 13 }); if (q) find(); }
  }
  /* a search while the map is up goes there */
  async function find() { const a = await Panel.town(q, false, land), z = land === "isles" ? 0 : 13.5; if (a) return pick.to(a, z); const P = here_(), W = words(q), L = W.length ? P.filter((p) => W.every((w) => w.test((p.n + " " + (p.jp || "") + " " + p.pl).toLowerCase()))) : []; if (L.length) { L.sort((x, y) => !!x.anc - !!y.anc || !!x.short - !!y.short); pick.pick(L[0], z || 10); } else { const b = q && (await Panel.town(q, true, land)); if (b) pick.to(b, z); } }
  let wait = 0; $("#pq").addEventListener("input", (e) => { q = e.target.value.trim(); most = 14; if (src === "map") return; src = "find"; here(); clearTimeout(wait); wait = setTimeout(drawAdd, 120); });
  $("#pf").addEventListener("submit", (e) => { e.preventDefault(); $("#pq").blur(); if (src === "map") { if (pick) find(); } else drawAdd(); });
  $("#src").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; src = b.dataset.s; most = 14; at = src === "near" ? null : at; here(); face(); if (src === "near") me(); if (src === "find" && !q) $("#pq").focus(); });
  $("#moreb").addEventListener("click", () => { most += 20; drawAdd(); });
  $("#add").addEventListener("click", (e) => {
    const a = e.target.closest("[data-open]"); if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); Panel.read(panel, by(a.dataset.open)); return; }
    const b = e.target.closest("button"); if (!b) return; if (b.dataset.over) { const w = q; goLand(b.dataset.over).then(() => { q = w; src = "find"; here(); face(); }); return; } if (b.dataset.near) { at = by(b.dataset.near); src = "near"; most = 14; drawAdd(); $("#pf").scrollIntoView({ block: "start" }); return; }
    /* the button they pressed stays under their finger */
    const id = b.dataset.add, y = b.getBoundingClientRect().top; asked = id; panel.add(id, () => requestAnimationFrame(() => { const z = $('#add [data-add="' + id + '"]'); if (z) scrollBy({ top: z.getBoundingClientRect().top - y, behavior: "instant" }); }));
  });
  if (/^#choose/.test(location.hash)) turned(); else { face(); if (location.hash === "#mine" && !$("#mine").hidden) $("#mine").scrollIntoView(); }
  if (name) panel.open(true);
  { const a = window.HI_THERE && HI_THERE(); if (a && !choosing) start(a[0], a[1]); }   /* what somebody quick pressed before this was here (tools/pages.py) */
})();
