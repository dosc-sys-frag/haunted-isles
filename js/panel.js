/* The Haunted Isles: the trip that somebody is putting together, kept in sight while they choose. On a phone it is a bar at the bottom that opens into a sheet; on a computer it is a column beside the list. The Trips page and every theme use it.
   Panel({ side, by, changed, map }) : side is the column, by finds a place from its id, changed() is told whenever the trip is different, and map() says if the little map should be there. Gives back { has, add, label, last, again, fresh }.
   On a theme (o.theme = { id, n, P, near, order }) the bar is about the theme, because that's what is on the screen, until somebody adds a place from it. Then it's about their trip (James, 27 December).
   ONE RULE FOR ADDING, everywhere (James, 27 December, 15:19): if they have trips kept, the first Add on a page asks which one, with a new trip first. After that the bar says where things are going. Which trip it is belongs to that page alone (Panel.NOW), so nothing ever lands on a trip that isn't named on the screen. Coming back to the page finds it as it was.
   o.go is what the button that leaves is called: "Done" where a trip is being built, and then the trip's own page says that it's saved. */
window.Panel = function (o) {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), by = o.by, MAX = 24, wide = matchMedia("(min-width:900px)");
  const blank = () => ({ k: "", n: "", d: "", w: "", s: [] }), copy = (t) => ({ k: t.k, n: t.n || "", d: t.d || "", w: t.w || "", s: t.s.slice() });   /* every stop, known here or not: Trips.knit */
  const read = () => { try { return JSON.parse(sessionStorage.getItem(Panel.NOW)) || {}; } catch (e) { return {}; } }, keep = () => { try { sessionStorage.setItem(Panel.NOW, JSON.stringify({ k: D.k, f: afresh ? 1 : 0, m: made ? 1 : 0 })); } catch (e) {} };
  /* afresh: they have said that they want a new one. made: it was started on this visit, so it can be called "your new trip" until it has a name */
  let D = blank(), afresh = false, made = false, map = null, making = null, sheet = null;
  { const n = read(), t = n.k && Trips.get(n.k); afresh = !!n.f; made = !!n.m; if (t && t.s.length) D = copy(t); }
  const stops = () => D.s.map((x) => by(x)).filter(Boolean), n = () => D.s.length, mi = () => (stops().length > 1 ? "about " + Trips.route_(stops()) : ""), count = () => n() + (n() === 1 ? " stop" : " stops");
  /* only the trips in the country that this page is choosing from can be added to (o.isle) */
  const here_ = () => (o.isle ? o.isle() : "isles"), ours = () => Trips.same(here_(), by);
  const called = () => D.n || (made || !D.k ? "Your new trip" : Trips.title(D, stops()));
  const thumb = (p) => (p.im || p.et ? '<img loading="lazy" src="img/' + (p.im ? p.im.f + "_t" : p.et.f) + '.jpg"' + Trips.at(p.im) + ' alt="">' : '<i class="glyph ' + p.k + '"></i>');

  const GO = o.go || "See the trip", pn = document.createElement("section"); pn.className = "pn"; pn.setAttribute("aria-label", "Your trip");
  pn.innerHTML = '<div class="pn-h"><h2 id="yname"></h2><button type="button" id="swap">Switch trip</button></div><p class="count" id="pcount" aria-live="polite"></p><div class="pn-map"><div class="tp-map" id="pmap" role="img" aria-label="The trip on a map"></div><p class="tp-quiet tp-near" id="pnear"></p></div><ol class="pl-stops" id="stops" aria-label="The stops, in order"></ol><p class="pl-quiet"><button type="button" id="sort">Put them in the shortest order</button></p><details class="pl-det"><summary>Name, date and who\'s going</summary><div class="pl-form"><label for="pn">Name</label><input id="pn" type="text" maxlength="60" autocomplete="off"><label for="pd">Date</label><input id="pd" type="date" aria-describedby="pdh"><p class="pl-hint" id="pdh">For sunset, the moon, and any ghost due back that night.</p><label for="pw">Who\'s going</label><input id="pw" type="text" maxlength="60" autocomplete="off"></div></details><button type="button" class="pn-go" data-see>' + GO + "</button>";
  const $ = (s) => pn.querySelector(s); o.side.appendChild(pn);
  const bar = document.createElement("div"); bar.className = "pl-bar th-bar"; bar.hidden = true; bar.innerHTML = '<button type="button" id="barsum" aria-haspopup="dialog"></button><button type="button" class="btn go" data-see>' + GO + "</button>"; document.body.appendChild(bar);

  /* the theme on the screen, and whether they've begun to build with it. That's remembered, so that Back finds it the same */
  const TH = o.theme; let begun = false; if (TH) { try { begun = sessionStorage.getItem("hi-begun") === TH.id + "/" + D.k && !!D.k; } catch (e) {} if (D.k && TH.P.every((p) => D.s.includes(p.id))) begun = true; }
  const begin = () => { if (!TH) return; begun = n() > 0; try { sessionStorage.setItem("hi-begun", TH.id + "/" + D.k); } catch (e) {} }, about = () => !!TH && !begun;
  const store = () => { D = Trips.setDraft(D); keep(); };
  const list = Order($("#stops"), { stops, thumb, esc, move: (s) => { D.s = Trips.knit(D.s, s, by); store(); if (!D.s.length) { const f = sheet; D = blank(); made = begun = false; keep(); if (f) f.close(); } draw(); }, open: (p) => Entry.open(p) });
  const fill = () => [["#pn", D.n], ["#pd", D.d], ["#pw", D.w]].forEach(([s, v]) => { if (document.activeElement !== $(s)) $(s).value = v; });
  function draw() {
    const S = stops(), c = n(), lost = c - S.length; $("#yname").textContent = called(); $("#pcount").textContent = c ? count() + (mi() ? ", " + mi() + "." : ".") + (lost ? " " + Trips.strange(lost) : "") : "The places that you add will be listed here.";
    $("#swap").hidden = !Trips.list().length; $("#sort").hidden = S.length < 3; $("#stops").hidden = !S.length; $(".pl-det").hidden = $(".pn-go").hidden = !c; $("#pn").placeholder = c ? Trips.title({ n: "" }, S) : ""; list();
    pn.classList.toggle("none", !c); const th = about(), up = th ? !!TH.near : !!c; bar.hidden = !up; document.body.classList.toggle("has-bar", up); document.body.classList.toggle("on-theme", th);
    const go = bar.querySelector(".btn"), sum = bar.querySelector("#barsum"); go.textContent = th ? "Make this a trip" : GO; sum.disabled = th;
    if (th) sum.innerHTML = '<span class="bn">' + esc(TH.n) + '</span><span class="bc">' + TH.P.length + " places" + (TH.order ? " \u00b7 about " + Trips.say(Trips.total(TH.P) * Trips.ROAD) : "") + "</span>"; else sum.innerHTML = '<span class="bn">' + esc(called()) + '</span><span class="bc">' + count() + (mi() ? " \u00b7 " + mi() : "") + "</span>"; plot(); if (o.changed) o.changed();
  }
  /* the same map as on the trip's own page, made the first time that it can be seen */
  function plot() {
    const on = stops().length > 0 && (sheet || (wide.matches && (!o.map || o.map()))); $(".pn-map").hidden = !on; if (!on) return;
    if (map) return map.fit(); if (making) return; making = TripMap({ box: $("#pmap"), near: $("#pnear"), stops, go: (i) => { const p = stops()[i]; if (p) Entry.open(p); } }).then((m) => { map = m; making = null; if (!m) $(".pn-map").hidden = true; if (m && !$(".pn-map").hidden) m.fit(); });
  }
  function open(name) {
    if (wide.matches || sheet) { if (name) { $(".pl-det").open = true; $("#pn").focus(); } return; }
    sheet = Layer(pn, { cls: "sheet up", label: called(), closed: () => { sheet = null; o.side.appendChild(pn); draw(); } }); draw();
    if (name) { $(".pl-det").open = true; $("#pn").focus(); }
  }
  /* which trip the places are going on, changed without leaving the list */
  function swap() {
    const l = Layer('<h3>Switch trip</h3><ul class="ly-trips"><li><button type="button" data-t=""><b>Start a new road trip</b></button></li>' + (TH ? ours() : Trips.list()).map((t) => { const S = t.s.map(by).filter(Boolean), me = t.k === D.k; return '<li><button type="button" data-t="' + t.k + '"' + (me ? " disabled" : "") + "><b>" + esc(me ? called() : Trips.title(t, S)) + "</b><small>" + (me ? "You're adding to this one now" : t.s.length + (t.s.length === 1 ? " stop" : " stops") + (t.d ? ", " + esc(Trips.longDate(t.d)) : "")) + (S[0] && S[0].isle ? ", Japan" : "") + "</small></button></li>"; }).join("") + "</ul>", { cls: "sheet", label: "Switch trip" });
    l.body.addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (!b) return; const t = b.dataset.t && Trips.get(b.dataset.t); if (t) use(t); else fresh(); l.close(); if (!t && sheet) setTimeout(() => sheet && sheet.close(), 60); });
  }
  function use(t) { D = copy(t); afresh = made = false; store(); begin(); fill(); draw(); }
  /* nothing in hand, and nothing said about a new one: the next Add asks which */
  function clear() { D = blank(); afresh = made = begun = false; keep(); fill(); draw(); }
  function fresh() { D = blank(); afresh = true; made = begun = false; keep(); fill(); draw(); }
  let said = 0; function tell(m) { document.querySelectorAll(".toast").forEach((t) => t.remove()); const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = m; document.body.appendChild(t); clearTimeout(said); said = setTimeout(() => t.remove(), 3500); }
  /* with a trip in hand a place goes straight on it. With none, and trips already kept, it asks which one, unless they've just said that they want a new one */
  /* the whole of a suggested trip. If they have any trips kept it asks where these should go, a new trip first. If they have none, it's a new trip with its name, and it opens */
  function take() {
    const ids = TH.P.map((p) => p.id), was = Trips.list(); if (was.length) { const had = new Set(was.map((t) => t.k)), old = D.k; Trips.choose({ ids, n: TH.n, by, added: (t) => { D = copy(t); made = false; afresh = false; begin(); keep(); fill(); draw(); }, undone: () => { const t = Trips.get(old); D = t && had.has(old) ? copy(t) : blank(); begun = false; keep(); fill(); draw(); } }); return; }
    D = { k: "", n: TH.n, d: "", w: "", s: ids.slice(0, MAX) }; made = afresh = false; store(); begin(); saved(); location.href = Trips.link(D);
  }
  /* the rest of a theme, once they've begun: straight on to the trip that they're looking at */
  function rest() { const L = TH.P.map((p) => p.id).filter((x) => !D.s.includes(x)), room = L.slice(0, MAX - n()); if (!room.length) return; D.s.push(...room); store(); draw(); tell(room.length < L.length ? "A trip holds " + MAX + " stops, so " + (L.length - room.length) + " had to be left out." : room.length + (room.length === 1 ? " stop" : " stops") + " added."); }
  function add(id, then) {
    if (D.s.includes(id)) return; if (n() && Trips.isle(D.s, by) !== Trips.isle([id], by)) { D = blank(); made = afresh = begun = false; }   /* the one in hand is in another country */
    const done = () => { if (then) then(); };
    if (!n() && !afresh && ours().length) { const was = new Set(Trips.list().map((t) => t.k)); Trips.choose({ ids: [id], by, added: (t) => { D = copy(t); made = !was.has(t.k); afresh = false; begin(); keep(); fill(); draw(); done(); }, undone: () => { D = blank(); made = false; keep(); fill(); draw(); } }); return; }
    if (n() >= MAX) return tell("A trip holds " + MAX + " stops at most."); if (!D.k) made = true; D.s.push(id); afresh = false; store(); begin(); draw(); bar.classList.remove("beat"); void bar.offsetWidth; bar.classList.add("beat"); done();
  }
  const again = () => { if (pn.querySelector(".dragging")) return; const t = D.k && Trips.get(D.k); if (D.k) { D = t && t.s.length ? copy(t) : blank(); if (!D.k) { made = false; keep(); } } fill(); draw(); };
  const saved = () => { try { sessionStorage.setItem("hi-done", D.k); } catch (e) {} }, see = () => { if (n()) { store(); if (o.go) saved(); location.href = Trips.link(D); } };
  pn.addEventListener("click", (e) => { if (e.target.closest("[data-see]")) see(); }); bar.addEventListener("click", (e) => { if (about()) { if (e.target.closest("[data-see]")) take(); return; } if (e.target.closest("[data-see]")) see(); else open(); });
  $("#swap").addEventListener("click", swap); $("#sort").addEventListener("click", () => { const was = Trips.total(stops()), S = Trips.shortest(stops()), less = (was - Trips.total(S)) * Trips.ROAD; if (less < 1) return tell("They're in the shortest order already."); D.s = Trips.knit(D.s, S.map((p) => p.id), by); store(); draw(); tell("That's about " + Trips.say(less) + " shorter."); });
  [["#pn", "n"], ["#pd", "d"], ["#pw", "w"]].forEach(([s, k]) => $(s).addEventListener("input", (e) => { D[k] = e.target.value.trim(); store(); draw(); }));
  addEventListener("pageshow", (e) => { if (e.persisted) again(); }); addEventListener("hi-synced", again); wide.addEventListener("change", () => { if (sheet) sheet.close(); else plot(); });
  fill(); draw();
  return { swap, key: () => D.k, where: () => (n() ? D.n || (made || !D.k ? "your new trip" : called()) : afresh ? "a new trip" : ""), take, rest, clear, about, has: (id) => D.s.includes(id), add, use, fresh, open, again, plot, stops, last: () => stops().pop() || null, label: () => (n() ? "Add it to " + (D.n || (made ? "your new trip" : called())) : !afresh && ours().length ? "Add it to a road trip" : "Start a road trip here") };
};
window.Panel.NOW = "hi-now:" + location.pathname;
/* A place in a list or on a map: a tap reads about it over the page, with the same Add at the bottom */
window.Panel.read = function (P, p) { Entry.open(p, P.has(p.id) ? {} : { button: P.label(), press: () => P.add(p.id) }); };
/* Where somebody is, asked for only when they press Near me, and remembered for the visit */
window.Panel.me = function () {
  "use strict"; try { const m = JSON.parse(sessionStorage.getItem("hi-me")); if (m) return Promise.resolve(m); } catch (e) {}
  return new Promise((ok, no) => { if (!navigator.geolocation) return no("This browser can't share where you are. Type a town instead."); navigator.geolocation.getCurrentPosition((g) => { const m = { lon: g.coords.longitude, lat: g.coords.latitude, n: "you" }; try { sessionStorage.setItem("hi-me", JSON.stringify(m)); } catch (e) {} ok(m); }, (e) => no(e && e.code === 1 ? "Location is switched off for this site. Turn it on for your browser in your phone's settings, or type a town." : "Couldn't find where you are this time. Try again, or type a town."), { timeout: 12000, maximumAge: 300000 }); });
};
/* a town by its name: "Deal" gives where it is. Given nothing certain, it gives null */
window.Panel.town = async function (q, near, isle) {
  if (isle === "japan") { const P_ = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\s-]/g, "").replace(/(駅|市|町)$/, "").replace(/ケ/g, "ヶ"), k = P_(q), T = k.length < 2 ? [] : await (Panel.jtowns || (Panel.jtowns = Get("data/visit/japan-towns.json"))), t = T.find((x) => P_(x[0]) === k || (x[3] && P_(x[3]) === k)) || (near && T.find((x) => P_(x[0]).startsWith(k) || (x[3] && P_(x[3]).startsWith(k)))); return t ? { n: t[0], lon: t[1], lat: t[2] } : null; }
  const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").trim(), k = plain(q); if (k.length < 3) return null; const T = await (Panel.towns || (Panel.towns = Get("data/towns.json"))), t = T.find((x) => plain(x[0]) === k) || (near && T.find((x) => plain(x[0]).startsWith(k))); return t ? { n: t[0], lon: t[1], lat: t[2] } : null;
};
