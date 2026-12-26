/* The Haunted Isles: one road trip, read from its own link. Nothing is fetched about the person: the stops, the name and the date are all in the address. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#trip");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const T = Trips.parse(location.hash), kept = history.state && history.state.trip && Trips.get(history.state.trip), toDiary = /(^|[#&])at=diary/.test(location.hash), toStop = (location.hash.match(/[#&]at=diary\.([\w-]+)/) || [])[1];
  /* coming back to a trip that has been changed since: show it as it is now, not as the address remembers it */
  if (kept && kept.s.length && Trips.link(kept) !== Trips.link(T)) { Object.assign(T, { n: kept.n || "", d: kept.d || "", w: kept.w || "", s: kept.s.slice() }); history.replaceState(history.state, "", Trips.link(T)); }
  addEventListener("pageshow", (e) => { const t = e.persisted && mine && Trips.get(mine.k); if (t && Trips.link(t) !== Trips.link(T)) location.reload(); });
  if (!T.s.length) { box.innerHTML = '<div class="wrap"><h2>Haunted road trips</h2><p class="lede">There is no trip at this address.</p><p><a class="btn" href="plan.html">Plan one</a></p></div>'; return; }
  let G, N = {};
  try { G = await Get("data/guide.json"); } catch (e) { return; }
  try { N = await Get("data/nights.json"); } catch (e) { /* the calendar notes are extra */ }
  const by = Object.fromEntries((await Trips.world(G)).map((p) => [p.id, p])), gone = T.s.filter((x) => !by[x]).length; let S = T.s.map((x) => by[x]).filter(Boolean);
  if (!S.length) { box.innerHTML = '<div class="wrap"><h2>Haunted road trips</h2><p class="lede">None of the places on this trip are on the map any more.</p><p><a class="btn" href="plan.html#new">Plan another</a></p></div>'; return; }

  /* the picture at the top is square, like the ones at the stops: an old print if one is near enough to square, or else a photograph from further along the way, so that it isn't the first stop's twice over */
  let name = Trips.title(T, S); const nearly = (p) => p.et && p.et.w / p.et.h > 0.72 && p.et.w / p.et.h < 1.4, lead = S.find(nearly) || S.slice(1).find((p) => p.im) || S.find((p) => p.im || p.et), etched = !!lead && (nearly(lead) || !lead.im);
  document.title = name + " | The Haunted Isles";
  const find = () => Trips.list().find((t) => Trips.link(t) === Trips.link(T)); let mine = find();
  const when = T.d ? new Date(T.d + "T12:00:00Z") : null;

  let h = '<header class="tp-cover">' + (lead ? '<span class="tp-cpic"><img src="img/' + (etched ? lead.et.f + ".jpg" : lead.im.f + ".webp") + '"' + (etched ? "" : Trips.at(lead.im)) + ' alt=""></span>' : "") + '<div class="tp-in"><div class="eyebrow tr">a haunted road trip</div><h1>' + esc(name) + "</h1>" +
    (T.w || T.d ? '<p class="tp-who">' + [T.w ? esc(T.w) : "", T.d ? esc(Trips.longDate(T.d)) : ""].filter(Boolean).join("<br>") + "</p>" : "") +
    '<ul class="facts" id="tfacts"></ul></div></header>';
  h += '<div class="wrap tp-body">';
  if (gone) h += '<p class="tp-note">' + (gone === 1 ? "One of the stops is no longer on the map." : gone + " of the stops are no longer on the map.") + "</p>";
  h += '<div class="tp-map" id="tmap" role="img" aria-label="The route on a map"></div><p class="tp-quiet tp-near" id="tnear"></p><p class="cred tp-mapcred">Map: <a href="https://openfreemap.org" rel="noopener">OpenFreeMap</a>, <a href="https://www.openmaptiles.org/" rel="noopener">OpenMapTiles</a>, <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a></p>';

  h += '<div class="tp-ord"><div id="torder"><p class="tp-quiet" id="tools"><button type="button" id="tshort">Put them in the shortest order</button><button type="button" id="tedits" aria-pressed="false">Edit</button></p><ol class="pl-stops calm" id="tstops" aria-label="The stops, in order"></ol><p class="tp-quiet"><button type="button" id="tall" hidden></button></p></div><p class="tp-quiet" id="tedit"></p></div><div class="tp-undo" id="tundo" role="status"></div>';
  h += '<div id="tnight"></div><div class="tp-hh"><h2 class="tp-h">The stops</h2></div><ol class="tp-stops" id="tlist"></ol>';
  h += '<div class="tp-acts"><span class="tp-legs" id="tlegs"></span><span class="tp-quiet"><button type="button" id="tshare">Send it to a friend</button><button type="button" id="tprint">Print</button></span></div><div class="tp-send" id="tsend" hidden></div><p class="count" id="tmsg" role="status"></p>';

  /* the parts that depend on the stops and their order, written again whenever that changes */
  function night() {
    const one = S.length < 2;   /* with a single stop there is nothing to compare, and its own card says the rest */
    /* the whole trip, read from its grades */
    const last = S[S.length - 1], graded = S.filter((p) => p.g && p.g[0]), worst = graded.filter((p) => p.g[2]).sort((a, b) => b.g[2] - a.g[2])[0], hard = graded.filter((p) => p.g[3] === 5)[0] || graded.filter((p) => p.g[3] === 4)[0] || graded.filter((p) => p.g[3] === 0)[0], tick = graded.filter((p) => p.g[3] === 2), bed = graded.filter((p) => p.g[3] === 3)[0], two = hard || tick[0] || bed;
    const sun = T.d ? Trips.sunset(T.d, last.lat, last.lon) : null, moon = T.d ? Trips.moon(T.d) : null; if (one ? !sun && !moon : !worst && !two && !sun) return "";
    let h = '<section class="tp-night"><h2>The night ahead</h2>' + (one || !(worst || two) ? "" : '<div class="tp-tiles' + (worst && two ? "" : " one") + '">');
    if (worst && !one) h += '<div class="gr-tile gr-h' + worst.g[2] + '">' + Grades.face(worst.g[2]) + "<div><b>" + Grades.TEMPER[worst.g[2]] + "</b><small>" + esc(worst.n) + (worst.g[2] > 2 ? " is where you're most likely to run into trouble on this trip." : " is the nearest you'll come to trouble on this trip.") + "</small></div></div>";
    /* beside it, the most useful thing to know about getting in: dangerous ground, a long walk or a private place, and if there is none of those, tickets, or a room for the night. With nothing to say, the one box goes right across (James, 26 December: "Shouldn't there be something to the right of the ghost?") */
    if (two && !one) h += '<div class="gr-tile">' + Grades.pic(two.g[3]) + "<div><b>" + esc(Grades.PLACE[two.g[3]]) + "</b><small>" + (two.g[3] === 2 ? "Check the opening times for " + esc(two.n) + (tick.length === 1 ? "" : tick.length === 2 ? " and " + esc(tick[1].n) : " and " + (tick.length - 1) + " other stops") + " before you go." : two.g[3] === 3 ? "You may be able to get a room at " + esc(two.n) + ". Check before you travel." : esc(two.n) + (two.g[3] === 5 ? ". Read what it says about visiting before you go." : two.g[3] === 4 ? ". Leave enough time to get there and back." : ". You can see it, but you can't go in.")) + "</small></div></div>";
    if (!one && (worst || two)) h += "</div>";
    if (sun || moon) h += '<dl class="gr-dl">' + (sun ? "<div><dt>Sunset</dt><dd>" + Trips.clock(sun) + " at " + esc(last.n) + "</dd></div>" : "") + (moon ? '<div><dt>Moon</dt><dd class="tp-moon">' + Trips.moonSvg(moon.p) + moon.name + "</dd></div>" : "") + "</dl>";
    return h + "</section>";
  }
  function stop(p, i) {
    const brief = p.anc || p.short, no = '<div class="tp-no">' + (i + 1) + "</div>", nights = when ? (N[p.id] || []).filter((n) => n[0] === when.getUTCMonth() + 1 && (n[1] === when.getUTCDate() || n[2] === "All month")) : [];
    /* an old picture stands in the photograph's place when there is no photograph */
    const pic = p.im ? '<a class="tp-pic" style="background-image:url(img/' + p.im.f + '_t.jpg)" href="' + Trips.onMap(p) + '" data-open="' + p.id + '"><img decoding="async" loading="lazy" src="img/' + p.im.f + '.webp" width="' + p.im.w + '" height="' + p.im.h + '"' + Trips.at(p.im) + ' alt="' + esc(p.im.a || p.n) + '"></a>' : "";
    return '<li data-stop="' + p.id + '" class="tp-stop' + (pic ? "" : " bare") + '">' + (pic ? no + pic : "") + '<div class="tp-text">' + (pic ? "" : no) + "<h3>" + esc(p.n) + '</h3><p class="pl">' + esc(p.pl) + "</p>" +
      (brief ? '<p class="tp-say">' + esc(p.story) + "</p>" : '<p class="tag">' + esc(p.tag) + "</p>") +
      (p.g && p.g[0] ? Grades.strip(p.g, esc) + Grades.facts(p.g, esc) : "") +
      (p.g && p.g[3] === 0 ? '<p class="tp-private">Private. Leave it be.</p>' : "") +
      nights.map((n) => '<p class="tp-cal"><b>' + esc(n[2]) + ".</b> " + esc(n[3]) + "</p>").join("") +
      '<p class="tp-visit"><b>Visiting.</b> ' + esc(p.visit) + '</p><p class="tp-more"><a href="' + Trips.onMap(p) + '"' + (brief ? ">See it on the map" : ' data-open="' + p.id + '">Read about it') + "</a></p></div>" + (p.et ? '<figure class="tp-et"><img loading="lazy" src="img/' + p.et.f + '.jpg" width="' + p.et.w + '" height="' + p.et.h + '" alt="' + esc(p.et.cap) + '"><figcaption>' + esc(p.et.cap) + ". " + esc(p.et.by.charAt(0).toUpperCase() + p.et.by.slice(1)) + (p.et.when ? ", " + esc(p.et.when) : "") + "</figcaption></figure>" : "") + "</li>" + (S[i + 1] ? '<li class="tp-gap" aria-hidden="true">' + Trips.say(Trips.miles(p, S[i + 1]) * Trips.ROAD) + "</li>" : "");
  }
  function paint() {
    name = Trips.title(T, S); document.title = name + " | The Haunted Isles"; box.querySelector("h1").textContent = name;
    $("#tfacts").innerHTML = "<li>" + S.length + (S.length === 1 ? " stop" : " stops") + "</li>" + (S.length > 1 ? "<li>About " + Trips.say(Trips.total(S) * Trips.ROAD) + "</li>" : "");
    $("#tnight").innerHTML = night(); $("#tlist").innerHTML = S.map(stop).join("");
    const legs = Trips.legs(S); $("#tlegs").innerHTML = legs.map((l) => '<a class="btn' + (mine ? " go" : "") + '" href="' + esc(l.url) + '" target="_blank" rel="noopener">Directions' + (legs.length > 1 ? ", stops " + l.from + " to " + l.to : "") + "</a>").join("");
    $("#tshort").hidden = S.length < 3;
  }

  h += '<section class="tp-diary"><h2>Notes for this trip</h2><div class="tp-book"><a href="diary.html" id="tbook" aria-label="Open your ghost diary"></a><p>Your notes and pictures are saved in your ghost diary.<br><a href="diary.html">Open your ghost diary</a></p></div><ol id="diary"></ol><p class="tp-quiet" id="dsign" hidden><a href="account.html">Sign in to see your ghost diary on your other devices</a></p></section>';
  const creds = S.filter((p) => p.im && p.im.c).map((p) => esc(p.n) + ": " + (p.im.c.u ? '<a href="' + esc(p.im.c.u) + '" rel="noopener">' + esc(!p.im.c.a || p.im.c.a === "Unknown" ? "maker not known" : p.im.c.a) + "</a>" : esc(p.im.c.a || "maker not known")) + (p.im.c.l ? ", " + esc(p.im.c.l) : ""));
  const olds = S.filter((p) => p.et).map((p) => esc(p.et.cap) + ', from <a href="' + esc(p.et.u) + '" rel="noopener">' + esc(p.et.book) + "</a>");
  if (olds.length) h += '<p class="cred tp-cred">Old pictures. ' + olds.join(". ") + ".</p>";
  if (creds.length) h += '<p class="cred tp-cred">Photos. ' + creds.join(". ") + ".</p>";
  h += '<div class="tp-end" id="tend"></div></div>';
  box.innerHTML = h; paint();
  /* the stops under the map, always there: the map has only numbers on it, and this says what they are (James, 26 December). A tap goes down to what is written about that stop. They are dragged by their dots. The arrows and the crosses wait behind Edit, so that nobody takes a stop out by accident while scrolling, and anything done can be undone. A trip that was sent to somebody has no handles until they keep it. */
  let fit = () => {}, editing = false, whole = false; const FEW = 6;
  const thumb = (p) => (p.im || p.et ? '<img loading="lazy" src="img/' + (p.im ? p.im.f + "_t" : p.et.f) + '.jpg"' + Trips.at(p.im) + ' alt="">' : '<i class="glyph ' + p.k + '"></i>');
  const smooth = () => (matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"), long = () => S.length > FEW + 1;
  const put = (ids) => { const k = keepIt(); S = ids.map((x) => by[x]); T.s = ids; const t = Trips.get(k); Trips.save({ k, n: t.n, d: t.d, w: t.w, s: ids }); history.replaceState(history.state, "", Trips.link(T)); mine = Trips.get(k); list(); paint(); fit(); openDiary(); };
  let undo = 0; const told = (say, was) => { const u = $("#tundo"); clearTimeout(undo); u.innerHTML = "<span>" + say + "</span>" + (was ? '<button type="button">Undo</button>' : ""); u.classList.add("on"); if (was) u.querySelector("button").onclick = () => { u.classList.remove("on"); put(was); }; undo = setTimeout(() => u.classList.remove("on"), 8000); };
  const rows = Order($("#tstops"), { last: true, stops: () => S, thumb, esc, fixed: () => !mine, most: () => (whole || editing || !long() ? S.length : FEW), open: (p) => $('#tlist [data-stop="' + p.id + '"]').scrollIntoView({ block: "start", behavior: smooth() }), move: (ids) => {
    const was = S.map((p) => p.id), out = was.find((x) => !ids.includes(x)); put(ids); if (out) return told(esc(by[out].n) + " taken out.", was);
    /* the one that moved is the one that, lifted out, leaves both orders the same. When two change places either will do, so it's whichever went furthest */
    const x = was.filter((y) => was.filter((z) => z !== y).join() === ids.filter((z) => z !== y).join()).sort((a, b) => Math.abs(ids.indexOf(b) - was.indexOf(b)) - Math.abs(ids.indexOf(a) - was.indexOf(a)))[0]; told(x ? esc(by[x].n) + " is now stop " + (ids.indexOf(x) + 1) + "." : "Order changed.", was);
  } });
  function list() {
    rows(); $("#torder").hidden = S.length < 2; $("#tools").hidden = !mine; $("#tstops").classList.toggle("calm", !editing || !mine); $("#tedits").textContent = editing ? "Done" : "Edit"; $("#tedits").setAttribute("aria-pressed", editing);
    const b = $("#tall"); b.hidden = !long() || editing; b.textContent = whole ? "Show fewer" : "Show all " + S.length + " stops";
  }
  box.addEventListener("click", (e) => {
    if (e.target.closest("[data-keep]")) { keepIt(); return told("Kept. You'll find it in Your trips."); }
    const a = e.target.closest("#tlist [data-open]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); Entry.open(by[a.dataset.open]);
  });
  $("#tedits").addEventListener("click", () => { editing = !editing; list(); }); $("#tall").addEventListener("click", () => { whole = !whole; list(); if (!whole) $("#torder").scrollIntoView({ block: "nearest" }); });
  $("#tshort").addEventListener("click", () => { const was = S.map((p) => p.id), before = Trips.total(S), s = Trips.shortest(S), saved = (before - Trips.total(s)) * Trips.ROAD; if (saved < 1) return told("They're in the shortest order already."); put(s.map((p) => p.id)); told("That's about " + Trips.say(saved) + " shorter.", was); });
  /* the ending: somebody's own trip can be added to, and one that was sent to them can be kept */
  const ending = () => { if (mine) history.replaceState(Object.assign({}, history.state, { trip: mine.k }), ""); $("#tedit").innerHTML = mine ? '<a href="plan.html#k=' + mine.k + '&amp;add" class="btn go">Add a stop</a><a href="plan.html#k=' + mine.k + '&amp;name">Change the name or date</a>' : '<button type="button" data-keep>Keep this trip to change it</button>'; list(); $("#tend").innerHTML = mine ? '<a class="btn" href="plan.html#k=' + mine.k + '&amp;add">Add another stop</a><span class="tp-quiet"><a href="plan.html#mine">Your trips</a><a href="diary.html">Your ghost diary</a></span>' : '<button type="button" class="btn go" id="tkeep">Keep this trip</button><span class="tp-quiet"><a href="plan.html#new">Plan one of your own</a></span>'; };
  const keepIt = () => { if (!mine) mine = find(); if (!mine) { mine = Trips.save({ n: T.n, d: T.d, w: T.w, s: S.map((p) => p.id) }); ending(); } return mine.k; };
  ending();

  const say = (m) => { $("#tmsg").textContent = m; };
  const url = () => location.href.replace(/#.*/, "").replace(/[^/]*$/, "") + Trips.link(T);
  const sendLink = async () => {
    try { if (navigator.share) { await navigator.share({ title: name + " | The Haunted Isles", text: name + (T.d ? ", " + Trips.longDate(T.d) : ""), url: url() }); return; } await navigator.clipboard.writeText(url()); say("Link copied. Paste it into a message."); } catch (e) { /* cancelled */ }
  };
  /* the ferryman takes an invitation to a friend */
  const mem = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (e) {} return ""; };
  $("#tshare").addEventListener("click", () => {
    const f = $("#tsend"); if (!f.hidden) { f.hidden = true; return; } f.hidden = false;
    f.innerHTML = Account.has() ? '<h3>Send an invitation</h3><form id="tform"><label for="si">Your friend\'s email</label><input id="si" type="email" autocomplete="off" required><label for="sf">Your name</label><input id="sf" type="text" maxlength="40" autocomplete="given-name" required><label for="sn">A note, if you like</label><textarea id="sn" rows="2" maxlength="240"></textarea><div class="tp-acts"><button type="submit" class="btn">Send it</button><span class="tp-quiet" style="flex-basis:auto"><button type="button" id="slink">Copy a link instead</button></span></div><p class="count" id="smsg" role="status"></p></form>'
      : '<h3>Send an invitation</h3><p>Sign in and the ferryman will take it to them.</p><div class="tp-acts"><button type="button" class="btn" id="sgo">Sign in</button><span class="tp-quiet" style="flex-basis:auto"><button type="button" id="slink">Send a link instead</button></span></div>';
    $("#slink").addEventListener("click", sendLink);
    if ($("#sgo")) $("#sgo").addEventListener("click", () => { keepIt(); try { sessionStorage.setItem("hi-back", location.href); } catch (e) {} location.href = "account.html#in"; });
    if ($("#tform")) { $("#sf").value = mem("hi-name"); $("#tform").addEventListener("submit", async (e) => {
      e.preventDefault(); const m = $("#smsg"), b = $("#tform .btn"), to = $("#si").value.trim(); b.disabled = true; m.textContent = "Sending"; mem("hi-name", $("#sf").value.trim());
      const r = await Account.invite({ to, from: $("#sf").value.trim(), note: $("#sn").value.trim(), name: T.n, date: T.d, who: T.w, stops: S.map((p) => p.id) }); b.disabled = false;
      m.textContent = r.ok ? "It's on its way to " + to + "." : { email: "That email address doesn't look right.", wait: "That's enough for today. Try again tomorrow, or send a link.", link: "Take the web address out of the name or the note, and try again.", "sign-in": "Sign in again, then send it.", offline: "There's no signal. Try again in a minute." }[r.error] || "That didn't go. Try again in a minute, or send a link.";
      if (r.ok) { $("#si").value = ""; $("#sn").value = ""; }
    }); }
  });
  $("#tprint").addEventListener("click", () => print());
  $("#tend").addEventListener("click", (e) => { if (e.target.id !== "tkeep") return; keepIt();  say(""); const m = document.createElement("p"); m.className = "count"; m.setAttribute("role", "status"); m.textContent = "You'll find it in Your trips."; $("#tend").appendChild(m); });

  $("#tbook").innerHTML = Diary.book();
  Diary.name = (id) => (by[id] ? by[id].n : "Another stop");
  const openDiary = () => Diary.open($("#diary"), S, mine && mine.k, keepIt, esc);
  const jump = () => $(".tp-diary").scrollIntoView({ block: "start" });
  const ready = openDiary(); if (toDiary) ready.then(() => { const li = toStop && $('#diary .di[data-id="' + toStop + '"]'); if (li || S.length === 1) (li || $("#diary")).querySelector("details").open = true; if (li) li.scrollIntoView({ block: "center" }); else jump(); }); $("#dsign").hidden = Account.has();
  $("#dsign").addEventListener("click", () => { try { sessionStorage.setItem("hi-back", location.href); } catch (e) {} });
  addEventListener("hi-synced", () => { if (!mine && (mine = find())) ending(); if (!$("#diary").contains(document.activeElement)) openDiary(); });

  /* the route, on the same dark map as the rest of the site */
  if (!window.maplibregl) return;
  let style; try { style = await Get("https://tiles.openfreemap.org/styles/dark"); } catch (e) { return; }
  for (const l of style.layers) {
    const p = (l.paint = l.paint || {}), id = l.id;
    if (l.type === "background") p["background-color"] = "#101917";
    else if (l.type === "fill") { if (/water/.test(id)) p["fill-color"] = "#04080b"; else if (/wood|park|landcover/.test(id)) { p["fill-color"] = "#141c18"; p["fill-opacity"] = 0.7; } else if (/building/.test(id)) p["fill-color"] = "#1a201d"; else if (/residential/.test(id)) p["fill-color"] = "#151b18"; }
    else if (l.type === "line") { if (/waterway/.test(id)) p["line-color"] = "#04080b"; else if (/motorway/.test(id)) p["line-color"] = /casing/.test(id) ? "#0d100f" : "#3b4741"; else if (/highway|road/.test(id)) p["line-color"] = /casing/.test(id) ? "#0d100f" : "#28312d"; else if (/railway/.test(id)) p["line-color"] = "#1d2421"; else if (/boundary/.test(id)) (l.layout = l.layout || {}).visibility = "none"; }
    else if (l.type === "symbol") { p["text-color"] = /city|country|state/.test(id) ? "#b8b3a2" : "#7f7c70"; p["text-halo-color"] = "#0d100f"; p["text-halo-width"] = 1.2; if (/country|state|continent/.test(id)) (l.layout = l.layout || {}).visibility = "none"; }
  }
  const map = new maplibregl.Map({ container: "tmap", style, center: [S[0].lon, S[0].lat], zoom: 8, interactive: false, attributionControl: false, preserveDrawingBuffer: true, fadeDuration: 0 });
  /* the whole trip, or only the stops that are close together when somebody asks for them */
  let only = null; const view = (ms) => { const L = (only || S).filter((p) => S.includes(p)); map.resize(); if (S.length === 1) { map.jumpTo({ center: [S[0].lon, S[0].lat], zoom: 10 }); return; } const b = new maplibregl.LngLatBounds(); L.forEach((p) => b.extend([p.lon, p.lat])); map.fitBounds(b, { padding: 44, maxZoom: only ? 16 : 12, duration: ms || 0 }); };
  fit = () => { only = null; view(); };
  fit(); addEventListener("resize", () => view());
  let marks = []; const ms = matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 900;
  const near = (g) => { only = g.i.map((i) => S[i]); buttons(); view(ms); };
  const buttons = () => { const say = (a) => (a.length > 2 && a[a.length - 1] - a[0] === a.length - 1 ? a[0] + 1 + " to " + (a[a.length - 1] + 1) : a.slice(0, -1).map((i) => i + 1).join(", ") + " and " + (a[a.length - 1] + 1)); $("#tnear").innerHTML = (only ? '<button type="button" data-all>See the whole trip</button>' : "") + marks.map((g, n) => (g.i.length > 1 && !(only && g.i.length === only.length) ? '<button type="button" data-g="' + n + '">Zoom in on stops ' + say(g.i) + "</button>" : "")).join(""); };
  $("#tnear").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.g) return near(marks[b.dataset.g]); only = null; buttons(); view(ms); });
  /* a number on the map goes down the page to that stop. One that several stops share zooms in on them first, unless it is already as close as it goes */
  const hit = (e) => { const r = $("#tmap").getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, off = (q) => Math.hypot(Math.max(0, Math.abs(q.x - x) - (q.w || 0)), q.y - y); return marks.filter((q) => off(q) < 24).sort((a, b) => off(a) - off(b))[0]; };
  $("#tmap").addEventListener("click", (e) => { const g = hit(e); if (!g) return; if (g.i.length > 1 && !(only && g.i.length === only.length)) return near(g); const li = $("#tlist").querySelectorAll(".tp-stop")[g.i[0]], h = li.querySelector("h3"); li.scrollIntoView({ block: "start", behavior: ms ? "smooth" : "auto" }); h.tabIndex = -1; h.focus({ preventScroll: true }); });
  $("#tmap").addEventListener("mousemove", (e) => { $("#tmap").style.cursor = hit(e) ? "pointer" : ""; });
  map.on("load", () => window.Threads($("#tmap"), () => S.map((p) => map.project([p.lon, p.lat])), map, (g, fresh) => { marks = g; if (fresh && !map.isMoving()) buttons(); })); map.on("moveend", () => setTimeout(buttons, 60));
})();
