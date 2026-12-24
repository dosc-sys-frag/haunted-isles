/* The Haunted Isles: the road trip planner. Favourites and trips are kept on this phone or computer (js/trips.js). */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const [G, TR] = await Promise.all([Get("data/guide.json"), Get("data/trails.json").catch(() => [])]);
  const P = await Trips.world(G), by = Object.fromEntries(P.map((p) => [p.id, p]));
  const known = (d) => { d.s = d.s.filter((x) => by[x]); return d; };   /* a place that has come off the map */
  const blank = () => ({ k: "", n: "", d: "", w: "", s: [] }), copy = (t) => known({ k: t.k, n: t.n || "", d: t.d || "", w: t.w || "", s: t.s.slice() });
  /* the page is either about one trip, whose name is at the top of it, or about all of them. Which one is in the address, so that coming back to it finds the same thing. */
  let D = blank();
  /* interests, in the order somebody planning a day out is likely to want them */
  const THEMES = [["r-road", "Haunted roads"], ["r-stay", "Stay the night"], ["r-dusk", "Good at dusk"], ["r-seen", "The famous ones"], ["r-beasts", "Big cats, dragons and black dogs"], ["r-sky", "Lights in the sky"], ["r-witch", "Witches"], ["r-little", "Fairies"], ["r-heard", "Heard, not seen"], ["r-devil", "The Devil"], ["r-water", "Lakes, rivers and coast"], ["r-sea", "Mermaids and seal people"], ["r-wells", "Holy wells"], ["r-sleep", "Sleeping kings and knights"]]
    .map(([id, n]) => ({ id, n, p: (window.Rows["#" + id] || []).map((x) => by[x]).filter(Boolean) })).concat([["Stone circles and standing stones", (p) => (p.anc && p.g6 < 2) || ["avebury", "stonehenge", "rollright", "castlerigg", "longmeg", "stanton", "brodgar", "callanish", "nineladies", "menantol"].includes(p.id)], ["Tombs, forts and mounds", (p) => (p.anc && p.g6 > 1) || ["newgrange", "loughcrew", "kitscoty", "coldrum", "pentreifan", "bryncelli", "wayland", "arthurstone"].includes(p.id)]].map(([n, f], i) => ({ id: "anc" + i, n, p: P.filter(f).sort((a, b) => !!a.anc - !!b.anc || a.n.localeCompare(b.n)) }))).filter((t) => t.p.length);
  let src = "themes", q = "", theme = null, from = null, near = null, asked = null, landed = false, adding = false, afresh = false, naming = false, all = false, towns = null;

  function at() { history.replaceState(history.state, "", location.pathname + (D.k && D.s.length ? "#k=" + D.k : "")); }
  /* arriving with something to open: a kept trip, a ready-made trail, or a trip from a link */
  (function arrive() {
    const h = location.hash.slice(1); if (!h) return; if (h === "new") { afresh = true; at(); return; }
    if (h.startsWith("k=")) { const t = Trips.get(h.slice(2).split("&")[0]); if (t) D = copy(t); adding = /&add$/.test(h); naming = /&name$/.test(h); }
    else if (h.startsWith("from=")) { const t = TR.find((x) => x.id === h.slice(5)); if (t) D = Trips.startFrom(t.n, t.stops.filter((x) => by[x])); }
    landed = D.s.length > 0; if (landed) D = Trips.setDraft(D); at();
  })();

  const stops = () => D.s.map((x) => by[x]);
  const store = () => { D = Trips.setDraft(D); at(); };
  const thumb = (p) => (p.im || p.et ? '<img loading="lazy" src="img/' + (p.im ? p.im.f + "_t" : p.et.f) + '.jpg"' + Trips.at(p.im) + ' alt="">' : '<i class="glyph ' + p.k + '"></i>');

  function drawMine() {
    const on = D.s.length > 0, L = Trips.list().filter((t) => !on || t.k !== D.k), few = !all && L.length > (on ? 2 : 4); $("#mineh").textContent = on ? "Your other trips" : "Your trips";
    $("#mine").hidden = !L.length; $("#allmine").hidden = !few; $("#allmine").textContent = "All your trips (" + L.length + ")";
    $("#minelist").innerHTML = (few ? L.slice(0, on ? 2 : 4) : L).map((t) => "<li>" + Trips.card(t, (x) => by[x]) + '<span class="ch"><button type="button" data-ch="' + t.k + '">Change it</button><button type="button" data-rm="' + t.k + '">Delete it</button></span></li>').join("");
  }
  function drawStops() {
    const S = stops(), n = S.length;
    $("#pcount").textContent = n + (n === 1 ? " stop" : " stops") + (n > 1 ? ", about " + Trips.say(Trips.total(S) * Trips.ROAD) + "." : "");
    list(); $("#yname").textContent = n ? Trips.title(D, S) : "";
    $("#picktitle").textContent = n ? "Add more places" : !Trips.list().length ? "" : afresh ? "Your new road trip" : "Choose places for a road trip"; $("#swap").hidden = !n; $("#onto").textContent = n ? "They'll go on your trip " + Trips.title(D, S) + "." : ""; $("#picktitle").hidden = !$("#picktitle").textContent;
    $("#yours").hidden = $("#bar").hidden = !n; $("#pn").placeholder = n ? Trips.title({ n: "" }, S) : ""; $("#barsum").innerHTML = '<span class="bn"><i>Your trip: </i>' + esc(Trips.title(D, S)) + '</span><span class="bc">' + n + (n === 1 ? " stop" : " stops") + (n > 1 ? " \u00b7 about " + Trips.say(Trips.total(S) * Trips.ROAD) : "") + "</span>"; $("#sort").hidden = n < 4;
  }
  /* about one trip: its stops, then more places, then the others. About all of them: the trips, then the places. */
  /* on a phone the bar stays at the bottom, by the thumb. Where the menu is at the top, so is the bar: it sits under the trip's own stops and stays under the menu from there on */
  const wide = matchMedia("(min-width:900px)");
  function arrange() { const bar = $("#bar"), want = D.s.length ? ["#yours", "#pick", "#mine"] : ["#mine", "#pick", "#yours"]; if (D.s.length) want.splice(wide.matches ? 1 : 3, 0, "#bar"); else want.push("#bar"); const box = bar.parentNode, now = [...box.children].filter((x) => want.includes("#" + x.id)), end = now[now.length - 1].nextSibling; if (now.map((x) => "#" + x.id).join() !== want.join()) want.forEach((x) => box.insertBefore($(x), end)); }
  wide.addEventListener("change", arrange);
  function card(p, far) {
    const inn = D.s.includes(p.id);
    return '<li><a class="op" href="' + Trips.onMap(p) + '" data-open="' + p.id + '"><span class="ph">' + thumb(p) + '</span><span class="tx"><b>' + esc(p.n) + '</b><span class="pl">' + esc(p.pl) + (far != null ? " &middot; " + Trips.say(far) + " away" : "") + '</span><span class="tg">' + esc(p.tag) + "</span>" + (p.g && p.g[3] === 0 ? '<span class="priv">Private. Leave it be</span>' : "") + '<span class="rd">Read about it</span></span></a><button type="button" class="add" data-add="' + p.id + '"' + (inn ? " disabled" : "") + ">" + (inn ? "Added" : "Add") + "</button>" + (inn && asked === p.id ? '<button type="button" class="more" data-near="' + p.id + '">See what else is near here</button>' : "") + "</li>";
  }
  function drawAdd() {
    document.querySelectorAll("#src button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.s === src));
    $("#pq").hidden = src !== "find"; $("#inside").hidden = !(src === "themes" && theme); document.querySelector('#src [data-s="near"]').hidden = !D.s.length;
    const last = by[D.s[D.s.length - 1]]; let h = "", note = "", tiles = "";
    const byMiles = (a, list) => list.map((p) => [p, Trips.miles(a, p)]).sort((x, y) => x[1] - y[1]);
    if (src === "themes" && !theme) tiles = THEMES.map((t) => '<li><button type="button" data-th="' + t.id + '"><img loading="lazy" src="img/' + t.p.find((p) => p.im).im.f + '_t.jpg" alt=""><b>' + esc(t.n) + "</b><small>" + t.p.length + " places</small></button></li>").join("");
    else if (src === "themes") { $("#inname").textContent = theme.n; h = from ? byMiles(from, theme.p).map((x) => card(x[0], x[0] === from ? null : x[1])).join("") : theme.p.map((p) => card(p)).join(""); if (from) note = "Nearest to " + from.n + " first."; }
    else if (src === "fav") { const F = Trips.favIds().map((x) => by[x]).filter(Boolean); h = F.map((p) => card(p)).join(""); if (!F.length) note = "No favourites yet. Open anything on the map and tap the heart at the top to keep it."; }
    else if (src === "near") { const a = near || last; if (a) { note = "Nearest to " + a.n + "."; h = byMiles(a, P.filter((p) => p !== a)).slice(0, 14).map((x) => card(x[0], x[1])).join(""); } }
    else if (src === "find") {
      const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => new RegExp("(^|[^a-z0-9])" + w.replace(/[^a-z0-9]/g, ".?")));
      const L = words.length ? P.filter((p) => words.every((w) => w.test([p.n, p.pl, p.nat, p.tag, p.story].join(" ").toLowerCase()))) : [];
      const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, ""), k = plain(q).trim(), t = towns && k.length > 2 && (towns.find((x) => plain(x[0]) === k) || (!L.length && towns.find((x) => plain(x[0]).startsWith(k))));
      const round = t ? byMiles({ lon: t[1], lat: t[2] }, P).slice(0, 14) : [];
      if (t) { h = round.map((x) => card(x[0], x[1])).join(""); note = "Nearest to " + t[0] + "."; } else h = L.slice(0, 30).map((p) => card(p)).join("");
      if (!t) note = !words.length ? "Type a name, a town or a county." : !L.length ? "Nothing matches. Try another word." : L.length > 30 ? "The first 30 of " + L.length + ". Add a word to narrow it." : "";
    } else if (src === "trail") h = TR.map((t) => { const lead = by[t.lead] || by[t.stops[0]]; return '<li><span class="ph">' + (lead ? thumb(lead) : "") + '</span><span class="tx"><b>' + esc(t.n) + '</b><span class="pl">' + esc(t.how) + " &middot; " + t.stops.length + ' stops</span><span class="tg">' + esc(t.intro) + '</span></span><button type="button" class="add" data-trail="' + t.id + '">Add</button></li>'; }).join("");
    $("#themes").innerHTML = tiles; $("#add").innerHTML = h; $("#addnote").textContent = note; $("#addnote").hidden = !note;
  }
  const draw = () => { arrange(); drawMine(); drawStops(); drawAdd(); };
  const list = Order($("#stops"), { stops, thumb, esc, move: (s) => { D.s = s; store(); draw(); if (!s.length) at(); }, open: (p) => Entry.open(p) });
  /* the button somebody pressed stays under their finger when the page above it changes */
  const top = (id) => { const b = $('#add [data-add="' + id + '"]'); return b ? b.getBoundingClientRect().top : null; }, back = (id, y) => { const z = top(id); if (y !== null && z !== null) scrollBy({ top: z - y, behavior: "instant" }); }, steady = (id, f) => { const y = top(id); f(); back(id, y); };
  /* with a trip on the page, a place goes straight on it. With none, and trips already kept, ask which one, unless they have just said that they want a new one */
  const add = (id) => { if (D.s.includes(id)) return; if (!D.s.length && !afresh && Trips.list().length) { const y = top(id); Trips.choose({ ids: [id], by: (x) => by[x], added: (t) => { D = copy(t); asked = id; at(); fill(); draw(); }, undone: () => { D = blank(); asked = null; at(); fill(); draw(); }, closed: () => requestAnimationFrame(() => back(id, y)) }); return; } if (D.s.length >= 24) { $("#addnote").hidden = false; $("#addnote").textContent = "A trip holds 24 stops at most."; return; } steady(id, () => { D.s.push(id); asked = id; afresh = false; store(); draw(); }); };
  /* which trip the places are going on, changed without leaving the list */
  function swap() {
    const l = Layer("<h3>Which trip are you adding to?</h3>" + '<ul class="ly-trips"><li><button type="button" data-t=""><b>Start a new road trip</b></button></li>' + Trips.list().map((t) => { const S = t.s.map((x) => by[x]).filter(Boolean), me = t.k === D.k; return '<li><button type="button" data-t="' + t.k + '"' + (me ? " disabled" : "") + "><b>" + esc(Trips.title(t, S)) + "</b><small>" + (me ? "You're adding to this one now" : S.length + (S.length === 1 ? " stop" : " stops") + (t.d ? ", " + esc(Trips.longDate(t.d)) : "")) + "</small></button></li>"; }).join("") + "</ul>", { cls: "sheet", label: "Which trip are you adding to?" });
    l.body.addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (!b) return; const t = b.dataset.t && Trips.get(b.dataset.t); afresh = !t; D = t ? copy(t) : blank(); if (t) store(); else at(); asked = null; fill(); l.close(); draw(); go("#pick"); });
  }

  const fill = () => [["#pn", D.n], ["#pd", D.d], ["#pw", D.w]].forEach(([s, v]) => { if (document.activeElement !== $(s)) $(s).value = v; });
  /* something changed on another device, or on another page: take the newest */
  const again = () => { if (document.querySelector(".pl-stops.dragging")) return; const t = D.k && Trips.get(D.k); if (D.k) D = t ? copy(t) : blank(); fill(); draw(); };
  fill();
  [["#pn", "n"], ["#pd", "d"], ["#pw", "w"]].forEach(([s, k]) => $(s).addEventListener("input", (e) => { D[k] = e.target.value.trim(); store(); drawMine(); drawStops(); }));
  $("#pq").addEventListener("input", (e) => { q = e.target.value.trim(); drawAdd(); });
  const go = (sel) => $(sel).scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  const lastStop = () => by[D.s[D.s.length - 1]] || null;
  const needTowns = () => { if (!towns) { towns = []; Get("data/towns.json").then((d) => { towns = d; drawAdd(); }).catch(() => { towns = null; }); } };
  $("#src").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; src = b.dataset.s; theme = near = null; if (src === "find") needTowns(); drawAdd(); if (src === "find") $("#pq").focus(); });
  $("#themes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; theme = THEMES.find((t) => t.id === b.dataset.th); from = lastStop(); drawAdd(); go("#pick"); });
  $("#back").addEventListener("click", () => { theme = null; drawAdd(); go("#pick"); });
  $("#barsum").addEventListener("click", () => go("#yours"));
  $("#another").addEventListener("click", () => go("#pick"));
  $("#allmine").addEventListener("click", () => { all = true; drawMine(); });
  $("#signup a").addEventListener("click", () => { try { sessionStorage.setItem("hi-back", location.href.replace(/#.*/, "")); } catch (e) {} });
  $("#add").addEventListener("click", (e) => {
    const a = e.target.closest("[data-open]"); if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); const id = a.dataset.open, inn = D.s.includes(id); Entry.open(by[id], inn ? {} : { button: D.s.length ? "Add it to " + Trips.title(D, stops()) : !afresh && Trips.list().length ? "Add it to a road trip" : "Start a road trip here", press: () => add(id) }); return; }
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.near) { near = by[b.dataset.near]; src = "near"; drawAdd(); go("#pick"); }
    else if (b.dataset.add) add(b.dataset.add);
    else if (b.dataset.trail) { const t = TR.find((x) => x.id === b.dataset.trail); Trips.choose({ ids: t.stops.filter((x) => by[x]), n: t.n, by: (x) => by[x], added: (x) => { D = copy(x); afresh = false; at(); fill(); draw(); }, undone: again }); }
  });
  $("#sort").addEventListener("click", () => { D.s = Trips.shortest(stops()).map((p) => p.id); store(); draw(); });
  $("#see").addEventListener("click", () => { if (!D.s.length) return; store(); location.href = Trips.link(D); });
  $("#swap").addEventListener("click", swap);
  $("#clear").addEventListener("click", () => { D = blank(); afresh = true; at(); fill(); src = "themes"; theme = near = null; draw(); go("#pick"); });
  $("#minelist").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.ch) { const t = Trips.get(b.dataset.ch); if (!t) return; D = copy(t); store(); fill(); src = "themes"; theme = near = null; draw(); go("#yours"); }
    else if (b.dataset.rm && confirm("Delete this trip, with any notes and pictures you added to it?")) { Trips.remove(b.dataset.rm); if (window.Diary) Diary.forget(b.dataset.rm); if (D.k === b.dataset.rm) { D = blank(); at(); fill(); } draw(); }
  });
  addEventListener("pageshow", (e) => { if (e.persisted) again(); });
  addEventListener("hi-synced", again);
  if (window.Account && Account.has()) $("#signup").hidden = true;
  draw(); if (landed) $(adding ? "#pick" : "#yours").scrollIntoView();
  if (landed && naming) { const d = $(".pl-det"); d.open = true; d.scrollIntoView({ block: "center" }); $("#pn").focus({ preventScroll: true }); }
})();
