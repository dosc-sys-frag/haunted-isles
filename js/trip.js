/* The Haunted Isles: one road trip, read from its own link. Nothing is fetched about the person: the stops, the name and the date are all in the address. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#trip");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const T = Trips.parse(location.hash), toDiary = /(^|[#&])at=diary/.test(location.hash);
  if (!T.s.length) { box.innerHTML = '<div class="wrap"><h2>Haunted road trips</h2><p class="lede">There is no trip at this address.</p><p><a class="btn" href="plan.html">Plan one</a></p></div>'; return; }
  let G, N = {};
  try { G = await Get("data/guide.json"); } catch (e) { return; }
  try { N = await Get("data/nights.json"); } catch (e) { /* the calendar notes are extra */ }
  const by = Object.fromEntries(G.places.map((p) => [p.id, p])), S = T.s.map((x) => by[x]).filter(Boolean), gone = T.s.length - S.length;
  if (!S.length) { box.innerHTML = '<div class="wrap"><h2>Haunted road trips</h2><p class="lede">None of the places on this trip are on the map any more.</p><p><a class="btn" href="plan.html">Plan another</a></p></div>'; return; }

  const name = Trips.title(T, S), lead = S.find((p) => p.et && p.et.w >= p.et.h) || S.find((p) => p.im), etched = !!(lead && lead.et && lead.et.w >= lead.et.h), mi = Trips.total(S), last = S[S.length - 1];
  document.title = name + " | The Haunted Isles";
  const find = () => Trips.list().find((t) => Trips.link(t) === Trips.link(T)); let mine = find();
  const when = T.d ? new Date(T.d + "T12:00:00Z") : null;

  /* the whole trip, read from its grades */
  const graded = S.filter((p) => p.g && p.g[0]);
  const worst = graded.filter((p) => p.g[2]).sort((a, b) => b.g[2] - a.g[2])[0], nerve = graded.slice().sort((a, b) => b.g[3] - a.g[3])[0];
  const sun = T.d ? Trips.sunset(T.d, last.lat, last.lon) : null, moon = T.d ? Trips.moon(T.d) : null;

  let h = '<header class="tp-cover' + (etched ? " et" : "") + '"' + (lead ? ' style="background-image:url(img/' + (etched ? lead.et.f + ".jpg" : lead.im.f + ".webp") + ')"' : "") + '><div class="tp-in"><div class="eyebrow tr">a haunted road trip</div><h1>' + esc(name) + "</h1>" +
    (T.w || T.d ? '<p class="tp-who">' + [T.w ? esc(T.w) : "", T.d ? esc(Trips.longDate(T.d)) : ""].filter(Boolean).join("<br>") + "</p>" : "") +
    '<ul class="facts"><li>' + S.length + (S.length === 1 ? " stop" : " stops") + "</li>" + (S.length > 1 ? "<li>" + Trips.say(mi) + " in a straight line</li>" : "") + '</ul><p class="tp-jump"><button type="button" class="dbtn sm" id="todiary">' + Diary.ICON + 'Your diary</button></p></div></header>';
  h += '<div class="wrap tp-body">';
  if (gone) h += '<p class="tp-note">' + (gone === 1 ? "One of the stops is no longer on the map." : gone + " of the stops are no longer on the map.") + "</p>";
  h += '<div class="tp-map" id="tmap" role="img" aria-label="The route on a map"></div><p class="cred tp-mapcred">Map: <a href="https://openfreemap.org" rel="noopener">OpenFreeMap</a>, <a href="https://www.openmaptiles.org/" rel="noopener">OpenMapTiles</a>, <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a></p>';

  if (worst || nerve || sun) {
    h += '<section class="tp-night"><h2>The night ahead</h2><div class="tp-tiles">';
    if (worst) h += '<div class="gr-tile gr-h' + worst.g[2] + '">' + Grades.face(worst.g[2]) + "<b>" + Grades.TEMPER[worst.g[2]] + "</b><small>The worst-tempered on the way, at " + esc(worst.n) + "</small></div>";
    if (nerve && nerve.g[3]) h += '<div class="gr-tile gr-n' + nerve.g[3] + '">' + Grades.candles(nerve.g[3]) + "<b>" + esc(Grades.NERVE[nerve.g[3]]) + "</b><small>The most nerve is needed at " + esc(nerve.n) + "</small></div>";
    h += "</div>";
    if (sun || moon) h += '<dl class="gr-dl">' + (sun ? "<div><dt>Sunset</dt><dd>" + Trips.clock(sun) + " at " + esc(last.n) + "</dd></div>" : "") + (moon ? '<div><dt>Moon</dt><dd class="tp-moon">' + Trips.moonSvg(moon.p) + moon.name + "</dd></div>" : "") + "</dl>";
    h += "</section>";
  }

  h += '<h2 class="tp-h">The stops</h2><ol class="tp-stops">';
  S.forEach((p, i) => {
    const nights = when ? (N[p.id] || []).filter((n) => n[0] === when.getUTCMonth() + 1 && (n[1] === when.getUTCDate() || n[2] === "All month")) : [];
    h += '<li class="tp-stop"><div class="tp-no">' + (i + 1) + "</div>" + (p.im ? '<a class="tp-pic" style="background-image:url(img/' + p.im.f + '_t.jpg)" href="index.html#p-' + p.id + '"><img decoding="async" src="img/' + p.im.f + '.webp" width="' + p.im.w + '" height="' + p.im.h + '" alt="' + esc(p.n) + '"></a>' : "") +
      '<div class="tp-text"><h3>' + esc(p.n) + '</h3><p class="pl">' + esc(p.pl) + '</p><p class="tag">' + esc(p.tag) + "</p>" +
      (p.g && p.g[0] ? Grades.strip(p.g, esc) + Grades.facts(p.g, esc) : "") +
      (p.g && p.g[3] === 0 ? '<p class="tp-private">Private. Leave it be.</p>' : "") +
      nights.map((n) => '<p class="tp-cal"><b>' + esc(n[2]) + ".</b> " + esc(n[3]) + "</p>").join("") +
      (p.et ? '<figure class="tp-et"><img loading="lazy" src="img/' + p.et.f + '.jpg" width="' + p.et.w + '" height="' + p.et.h + '" alt="' + esc(p.et.cap) + '"><figcaption>' + esc(p.et.cap) + ". " + esc(p.et.by.charAt(0).toUpperCase() + p.et.by.slice(1)) + (p.et.when ? ", " + esc(p.et.when) : "") + "</figcaption></figure>" : "") +
      '<p class="tp-visit"><b>Visiting.</b> ' + esc(p.visit) + '</p><p class="tp-more"><a href="index.html#p-' + p.id + '">Read the story</a></p></div></li>';
    if (S[i + 1]) h += '<li class="tp-gap" aria-hidden="true">' + Trips.say(Trips.miles(p, S[i + 1])) + "</li>";
  });
  h += "</ol>";

  const legs = Trips.legs(S);
  h += '<div class="tp-acts">' + legs.map((l) => '<a class="btn go" href="' + esc(l.url) + '" target="_blank" rel="noopener">Directions' + (legs.length > 1 ? ", stops " + l.from + " to " + l.to : "") + "</a>").join("") +
    '<span class="tp-quiet"><button type="button" id="tshare">Send it to a friend</button><button type="button" id="tprint">Print</button></span></div><div class="tp-send" id="tsend" hidden></div><p class="count" id="tmsg" role="status"></p>';

  h += '<section class="tp-diary"><h2>Your diary</h2><ol id="diary"></ol><p class="tp-quiet" id="dsign" hidden><a href="account.html">Sign in to keep your diary</a></p></section>';
  const creds = S.filter((p) => p.im && p.im.c).map((p) => esc(p.n) + ": " + (p.im.c.u ? '<a href="' + esc(p.im.c.u) + '" rel="noopener">' + esc(!p.im.c.a || p.im.c.a === "Unknown" ? "maker not known" : p.im.c.a) + "</a>" : esc(p.im.c.a || "maker not known")) + (p.im.c.l ? ", " + esc(p.im.c.l) : ""));
  const olds = S.filter((p) => p.et).map((p) => esc(p.et.cap) + ', from <a href="' + esc(p.et.u) + '" rel="noopener">' + esc(p.et.book) + "</a>");
  if (olds.length) h += '<p class="cred tp-cred">Old pictures. ' + olds.join(". ") + ".</p>";
  if (creds.length) h += '<p class="cred tp-cred">Photos. ' + creds.join(". ") + ".</p>";
  h += '<div class="tp-end" id="tend"></div></div>';
  box.innerHTML = h;
  /* the ending: somebody's own trip can be added to, and one that was sent to them can be kept */
  const ending = () => { $("#tend").innerHTML = mine ? '<a class="btn go" href="plan.html#k=' + mine.k + '">Add another stop</a><span class="tp-quiet"><a href="plan.html#mine">Your trips</a><a href="sightings.html#diary">Your diary</a></span>' : '<button type="button" class="btn go" id="tkeep">Keep this trip</button><span class="tp-quiet"><a href="plan.html#new">Plan one of your own</a></span>'; };
  const keepIt = () => { if (!mine) mine = find(); if (!mine) { mine = Trips.save({ n: T.n, d: T.d, w: T.w, s: S.map((p) => p.id) }); ending(); } return mine.k; };
  ending();

  const say = (m) => { $("#tmsg").textContent = m; };
  const url = location.href.replace(/#.*/, "").replace(/[^/]*$/, "") + Trips.link(T);
  const sendLink = async () => {
    try { if (navigator.share) { await navigator.share({ title: name + " | The Haunted Isles", text: name + (T.d ? ", " + Trips.longDate(T.d) : ""), url }); return; } await navigator.clipboard.writeText(url); say("Link copied. Paste it into a message."); } catch (e) { /* cancelled */ }
  };
  /* the ferryman takes an invitation to a friend */
  const mem = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (e) {} return ""; };
  $("#tshare").addEventListener("click", () => {
    const f = $("#tsend"); if (!f.hidden) { f.hidden = true; return; } f.hidden = false;
    f.innerHTML = Account.has() ? '<h3>Send an invitation</h3><form id="tform"><label for="si">Your friend\'s email</label><input id="si" type="email" autocomplete="off" required><label for="sf">Your name</label><input id="sf" type="text" maxlength="40" autocomplete="given-name" required><label for="sn">A note, if you like</label><textarea id="sn" rows="2" maxlength="240"></textarea><div class="tp-acts"><button type="submit" class="btn go">Send it</button><span class="tp-quiet" style="flex-basis:auto"><button type="button" id="slink">Copy a link instead</button></span></div><p class="count" id="smsg" role="status"></p></form>'
      : '<h3>Send an invitation</h3><p>Sign in and the ferryman will take it to them.</p><div class="tp-acts"><button type="button" class="btn go" id="sgo">Sign in</button><span class="tp-quiet" style="flex-basis:auto"><button type="button" id="slink">Send a link instead</button></span></div>';
    $("#slink").addEventListener("click", sendLink);
    if ($("#sgo")) $("#sgo").addEventListener("click", () => { keepIt(); try { sessionStorage.setItem("hi-back", location.href); } catch (e) {} location.href = "account.html"; });
    if ($("#tform")) { $("#sf").value = mem("hi-name"); $("#tform").addEventListener("submit", async (e) => {
      e.preventDefault(); const m = $("#smsg"), b = $("#tform .btn"), to = $("#si").value.trim(); b.disabled = true; m.textContent = "Sending"; mem("hi-name", $("#sf").value.trim());
      const r = await Account.invite({ to, from: $("#sf").value.trim(), note: $("#sn").value.trim(), name: T.n, date: T.d, who: T.w, stops: S.map((p) => p.id) }); b.disabled = false;
      m.textContent = r.ok ? "It's on its way to " + to + "." : { email: "That email address doesn't look right.", wait: "That's enough for today. Try again tomorrow, or send a link.", link: "Take the web address out of the name or the note, and try again.", "sign-in": "Sign in again, then send it.", offline: "There's no signal. Try again in a minute." }[r.error] || "That didn't go. Try again in a minute, or send a link.";
      if (r.ok) { $("#si").value = ""; $("#sn").value = ""; }
    }); }
  });
  $("#tprint").addEventListener("click", () => print());
  $("#tend").addEventListener("click", (e) => { if (e.target.id !== "tkeep") return; keepIt(); say(""); const m = document.createElement("p"); m.className = "count"; m.setAttribute("role", "status"); m.textContent = "You'll find it in Your trips."; $("#tend").appendChild(m); });

  Diary.name = (id) => (by[id] ? by[id].n : "Another stop");
  const openDiary = () => Diary.open($("#diary"), S, mine && mine.k, keepIt, esc);
  const jump = (smooth) => $(".tp-diary").scrollIntoView({ block: "start", behavior: smooth && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "auto" });
  $("#todiary").addEventListener("click", () => jump(true));
  const ready = openDiary(); if (toDiary) ready.then(() => jump(false)); $("#dsign").hidden = Account.has();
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
  const fit = () => { if (S.length === 1) { map.jumpTo({ center: [S[0].lon, S[0].lat], zoom: 10 }); return; } const b = new maplibregl.LngLatBounds(); S.forEach((p) => b.extend([p.lon, p.lat])); map.fitBounds(b, { padding: 44, maxZoom: 12, duration: 0 }); };
  fit(); addEventListener("resize", () => { map.resize(); fit(); });
  map.on("load", () => {
    map.addSource("trip", { type: "geojson", data: { type: "FeatureCollection", features: [{ type: "Feature", geometry: { type: "LineString", coordinates: S.map((p) => [p.lon, p.lat]) }, properties: {} }].concat(S.map((p, i) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lon, p.lat] }, properties: { i: String(i + 1) } }))) } });
    map.addLayer({ id: "trip-glow", type: "line", source: "trip", filter: ["==", ["geometry-type"], "LineString"], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#e9a24a", "line-width": 12, "line-opacity": 0.22, "line-blur": 8 } });
    map.addLayer({ id: "trip-line", type: "line", source: "trip", filter: ["==", ["geometry-type"], "LineString"], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#f0b565", "line-width": 2.5 } });
    map.addLayer({ id: "trip-dot", type: "circle", source: "trip", filter: ["==", ["geometry-type"], "Point"], paint: { "circle-radius": 11, "circle-color": "#3a2812", "circle-stroke-color": "#e9a24a", "circle-stroke-width": 1.2 } });
    map.addLayer({ id: "trip-no", type: "symbol", source: "trip", filter: ["==", ["geometry-type"], "Point"], layout: { "text-field": ["get", "i"], "text-font": ["Noto Sans Regular"], "text-size": 12, "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": "#ffe9c4" } });
  });
})();
