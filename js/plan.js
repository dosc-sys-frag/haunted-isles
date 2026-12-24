/* The Haunted Isles: the road trip planner. Favourites and trips are kept on this phone or computer (js/trips.js). */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const [G, TR] = await Promise.all([Get("data/guide.json"), Get("data/trails.json").catch(() => [])]);
  const P = G.places, by = Object.fromEntries(P.map((p) => [p.id, p]));
  const I = { up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>', down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>', out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', grip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg>' };
  let D = Trips.draft(); D.s = D.s.filter((x) => by[x]);
  /* interests, in the order somebody planning a day out is likely to want them */
  const THEMES = [["r-road", "Haunted roads"], ["r-stay", "Stay the night"], ["r-dusk", "Good at dusk"], ["r-seen", "The famous ones"], ["r-beasts", "Big cats, dragons and black dogs"], ["r-sky", "Lights in the sky"], ["r-witch", "Witches"], ["r-little", "Fairies"], ["r-heard", "Heard, not seen"], ["r-devil", "The Devil"], ["r-water", "Lakes, rivers and coast"], ["r-sea", "Mermaids and seal people"], ["r-wells", "Holy wells"], ["r-sleep", "Sleeping kings and knights"]]
    .map(([id, n]) => ({ id, n, p: (window.Rows["#" + id] || []).map((x) => by[x]).filter(Boolean) })).filter((t) => t.p.length);
  let src = "themes", q = "", theme = null, from = null, near = null, asked = null, landed = false, toMine = false, towns = null;

  /* arriving with something to open: a kept trip, a ready-made trail, or a trip from a link */
  const keepLoose = () => { if (!D.k && D.s.length > 1) Trips.save(D); };
  (function arrive() {
    const h = location.hash.slice(1); if (!h) return;
    if (h.startsWith("k=")) { const t = Trips.get(h.slice(2)); if (t && t.k !== D.k) { keepLoose(); D = { k: t.k, n: t.n, d: t.d, w: t.w, s: t.s.filter((x) => by[x]) }; } }
    else if (h.startsWith("from=")) { const t = TR.find((x) => x.id === h.slice(5)); if (t) { keepLoose(); D = { k: "", n: t.n, d: "", w: "", s: t.stops.filter((x) => by[x]) }; } }
    else if (h === "mine") toMine = true;
    else if (h === "new") { keepLoose(); D = { k: "", n: "", d: "", w: "", s: [] }; }
    landed = D.s.length > 0 && !toMine; Trips.setDraft(D); history.replaceState(null, "", location.pathname);
  })();

  const stops = () => D.s.map((x) => by[x]);
  const store = () => { Trips.setDraft(D); if (D.k) Trips.save(D); };
  const thumb = (p) => (p.im ? '<img loading="lazy" src="img/' + p.im.f + '_t.jpg" alt="">' : '<i class="glyph ' + p.k + '"></i>');
  const dateText = (d) => (d ? Trips.longDate(d) : "No date yet");

  function drawMine() {
    const L = Trips.list(); $("#mine").hidden = $("#tomine").hidden = !L.length;
    $("#minelist").innerHTML = L.map((t) => { const n = t.s.filter((x) => by[x]).length; return '<li><a href="' + esc(Trips.link(t)) + '"><b>' + esc(Trips.title(t, t.s.map((x) => by[x]).filter(Boolean))) + "</b><small>" + esc(dateText(t.d)) + " &middot; " + n + (n === 1 ? " stop" : " stops") + '</small></a><span><button type="button" data-ch="' + t.k + '">Change</button><button type="button" data-rm="' + t.k + '">Delete</button></span></li>'; }).join("");
  }
  function drawStops() {
    const S = stops(), n = S.length;
    $("#pcount").textContent = n + (n === 1 ? " stop" : " stops") + (n > 1 ? ", " + Trips.say(Trips.total(S)) + " in a straight line. Allow more by road." : "");
    $("#stops").innerHTML = S.map((p, i) => '<li>' + (n > 1 ? '<span class="grip" title="Drag to move">' + I.grip + "</span>" : "<span></span>") + '<span class="no">' + (i + 1) + '</span><span class="ph">' + thumb(p) + "</span><span class=\"tx\"><b>" + esc(p.n) + "</b><small>" + esc(p.pl) + "</small>" + (p.g && p.g[3] === 0 ? '<small class="priv">Private. Leave it be</small>' : "") + '</span><span class="mv"><button type="button" data-up="' + i + '" aria-label="Move ' + esc(p.n) + ' earlier"' + (i ? "" : " disabled") + ">" + I.up + '</button><button type="button" data-dn="' + i + '" aria-label="Move ' + esc(p.n) + ' later"' + (i < n - 1 ? "" : " disabled") + ">" + I.down + '</button><button type="button" data-out="' + i + '" aria-label="Take out ' + esc(p.n) + '">' + I.out + "</button></span></li>").join("");
    $("#yours").hidden = $("#bar").hidden = !n; $("#pn").placeholder = n ? Trips.title({ n: "" }, S) : ""; $("#barsum").textContent = n + (n === 1 ? " stop" : " stops") + (n > 1 ? " \u00b7 " + Trips.say(Trips.total(S)) + "" : ""); $("#sort").hidden = n < 4;
  }
  function card(p, far) {
    const inn = D.s.includes(p.id);
    return '<li><span class="ph">' + thumb(p) + '</span><span class="tx"><b>' + esc(p.n) + '</b><span class="pl">' + esc(p.pl) + (far != null ? " &middot; " + Trips.say(far) + " away" : "") + '</span><span class="tg">' + esc(p.tag) + "</span>" + (p.g && p.g[3] === 0 ? '<span class="priv">Private. Leave it be</span>' : "") + '</span><button type="button" class="add" data-add="' + p.id + '"' + (inn ? " disabled" : "") + ">" + (inn ? "Added" : "Add") + "</button>" + (inn && asked === p.id ? '<button type="button" class="more" data-near="' + p.id + '">See what else is near here</button>' : "") + "</li>";
  }
  function drawAdd() {
    document.querySelectorAll("#src button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.s === src));
    $("#pq").hidden = src !== "find"; $("#inside").hidden = !(src === "themes" && theme); document.querySelector('#src [data-s="near"]').hidden = !D.s.length;
    const last = by[D.s[D.s.length - 1]]; let h = "", note = "", tiles = "";
    const byMiles = (a, list) => list.map((p) => [p, Trips.miles(a, p)]).sort((x, y) => x[1] - y[1]);
    if (src === "themes" && !theme) tiles = THEMES.map((t) => '<li><button type="button" data-th="' + t.id + '"><img loading="lazy" src="img/' + t.p.find((p) => p.im).im.f + '_t.jpg" alt=""><b>' + esc(t.n) + "</b><small>" + t.p.length + " places</small></button></li>").join("");
    else if (src === "themes") { $("#inname").textContent = theme.n; h = from ? byMiles(from, theme.p).map((x) => card(x[0], x[0] === from ? null : x[1])).join("") : theme.p.map((p) => card(p)).join(""); if (from) note = "Nearest to " + from.n + " first."; }
    else if (src === "fav") { const F = Trips.favIds().map((x) => by[x]).filter(Boolean); h = F.map((p) => card(p)).join(""); if (!F.length) note = "No favourites yet. Open any place on the map and tap the heart at the top to keep it."; }
    else if (src === "near") { const a = near || last; if (a) { note = "Nearest to " + a.n + "."; h = byMiles(a, P.filter((p) => p !== a)).slice(0, 14).map((x) => card(x[0], x[1])).join(""); } }
    else if (src === "find") {
      const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => new RegExp("(^|[^a-z0-9])" + w.replace(/[^a-z0-9]/g, ".?")));
      const L = words.length ? P.filter((p) => words.every((w) => w.test([p.n, p.pl, p.nat, p.tag, p.story].join(" ").toLowerCase()))) : [];
      const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, ""), k = plain(q).trim(), t = towns && k.length > 2 && (towns.find((x) => plain(x[0]) === k) || (!L.length && towns.find((x) => plain(x[0]).startsWith(k))));
      const round = t ? byMiles({ lon: t[1], lat: t[2] }, P).slice(0, 14) : [];
      if (t) { h = round.map((x) => card(x[0], x[1])).join(""); note = "Nearest to " + t[0] + "."; } else h = L.slice(0, 30).map((p) => card(p)).join("");
      if (!t) note = !words.length ? "Type a name, a town or a county." : !L.length ? "Nothing matches. Try another word." : L.length > 30 ? "The first 30 of " + L.length + ". Add a word to narrow it." : "";
    } else if (src === "trail") h = TR.map((t) => { const lead = by[t.lead] || by[t.stops[0]]; return '<li><span class="ph">' + (lead ? thumb(lead) : "") + '</span><span class="tx"><b>' + esc(t.n) + '</b><span class="pl">' + esc(t.how) + " &middot; " + t.stops.length + ' stops</span><span class="tg">' + esc(t.intro) + '</span></span><button type="button" class="add" data-trail="' + t.id + '">Use</button></li>'; }).join("");
    $("#themes").innerHTML = tiles; $("#add").innerHTML = h; $("#addnote").textContent = note; $("#addnote").hidden = !note;
  }
  const draw = () => { drawMine(); drawStops(); drawAdd(); };

  $("#pn").value = D.n; $("#pd").value = D.d; $("#pw").value = D.w;
  [["#pn", "n"], ["#pd", "d"], ["#pw", "w"]].forEach(([s, k]) => $(s).addEventListener("input", (e) => { D[k] = e.target.value.trim(); store(); drawMine(); }));
  $("#pq").addEventListener("input", (e) => { q = e.target.value.trim(); drawAdd(); });
  const go = (sel) => $(sel).scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  const lastStop = () => by[D.s[D.s.length - 1]] || null;
  const needTowns = () => { if (!towns) { towns = []; Get("data/towns.json").then((d) => { towns = d; drawAdd(); }).catch(() => { towns = null; }); } };
  $("#src").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; src = b.dataset.s; theme = near = null; if (src === "find") needTowns(); drawAdd(); if (src === "find") $("#pq").focus(); });
  $("#themes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; theme = THEMES.find((t) => t.id === b.dataset.th); from = lastStop(); drawAdd(); go("#pick"); });
  $("#back").addEventListener("click", () => { theme = null; drawAdd(); go("#pick"); });
  $("#barsum").addEventListener("click", () => go("#yours"));
  $("#another").addEventListener("click", () => go("#pick"));
  $("#tomine").addEventListener("click", () => go("#mine"));
  $("#add").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.near) { near = by[b.dataset.near]; src = "near"; drawAdd(); go("#pick"); }
    else if (b.dataset.add) { if (D.s.length >= 24) { $("#addnote").hidden = false; $("#addnote").textContent = "A trip holds 24 stops at most."; return; } D.s.push(b.dataset.add); asked = b.dataset.add; store(); draw(); }
    else if (b.dataset.trail) { const t = TR.find((x) => x.id === b.dataset.trail); if (D.s.length && !confirm("Swap the stops you have for this trail?")) return; keepLoose(); D = { k: "", n: D.n || t.n, d: D.d, w: D.w, s: t.stops.filter((x) => by[x]) }; $("#pn").value = D.n; store(); draw(); go("#yours"); }
  });
  $("#stops").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = D.s;
    if (b.dataset.up) { const i = +b.dataset.up; s.splice(i - 1, 0, s.splice(i, 1)[0]); } else if (b.dataset.dn) { const i = +b.dataset.dn; s.splice(i + 1, 0, s.splice(i, 1)[0]); } else if (b.dataset.out) s.splice(+b.dataset.out, 1); else return;
    store(); draw();
  });
  /* dragging a stop by its grip. The arrows do the same job for anybody who would sooner tap. */
  (function dragging() {
    const list = $("#stops"); let g = null;
    list.addEventListener("pointerdown", (e) => {
      const grip = e.target.closest(".grip"); if (!grip || g) return; const li = grip.closest("li"), items = [...list.children], i = items.indexOf(li), rects = items.map((x) => x.getBoundingClientRect());
      g = { id: e.pointerId, li, i, to: i, y: e.clientY, s: scrollY, items, rects, step: rects[i].height + 8 };
      try { grip.setPointerCapture(e.pointerId); } catch (x) {} li.classList.add("drag"); list.classList.add("dragging"); e.preventDefault();
    });
    list.addEventListener("pointermove", (e) => {
      if (!g || e.pointerId !== g.id) return;
      if (e.clientY < 90) scrollBy(0, -10); else if (e.clientY > innerHeight - 150) scrollBy(0, 10);
      const dy = e.clientY - g.y + scrollY - g.s, r = g.rects[g.i], c = r.top + r.height / 2 + dy; let to = g.i;
      g.rects.forEach((q, j) => { const m = q.top + q.height / 2; if (j < g.i && c < m) to = Math.min(to, j); if (j > g.i && c > m) to = Math.max(to, j); });
      g.to = to; g.li.style.transform = "translateY(" + dy + "px)";
      g.items.forEach((x, j) => { if (j !== g.i) x.style.transform = j >= to && j < g.i ? "translateY(" + g.step + "px)" : j <= to && j > g.i ? "translateY(-" + g.step + "px)" : ""; });
    });
    const end = (e) => { if (!g || e.pointerId !== g.id) return; const a = g.i, b = g.to; g = null; list.classList.remove("dragging"); if (a !== b) { D.s.splice(b, 0, D.s.splice(a, 1)[0]); store(); } draw(); };
    list.addEventListener("pointerup", end); list.addEventListener("pointercancel", end);
  })();
  $("#sort").addEventListener("click", () => { D.s = Trips.shortest(stops()).map((p) => p.id); store(); draw(); });
  $("#see").addEventListener("click", () => { if (!D.s.length) return; const t = Trips.save(D); D.k = t.k; Trips.setDraft(D); location.href = Trips.link(t); });
  $("#clear").addEventListener("click", () => { keepLoose(); D = { k: "", n: "", d: "", w: "", s: [] }; Trips.setDraft(D); $("#pn").value = $("#pd").value = $("#pw").value = ""; draw(); });
  $("#minelist").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.ch) { const t = Trips.get(b.dataset.ch); if (!t) return; keepLoose(); D = { k: t.k, n: t.n, d: t.d, w: t.w, s: t.s.filter((x) => by[x]) }; Trips.setDraft(D); $("#pn").value = D.n; $("#pd").value = D.d; $("#pw").value = D.w; draw(); go("#yours"); }
    else if (b.dataset.rm && confirm("Delete this trip, and anything in its diary?")) { Trips.remove(b.dataset.rm); if (window.Diary) Diary.forget(b.dataset.rm); if (D.k === b.dataset.rm) { D.k = ""; Trips.setDraft(D); } draw(); }
  });
  addEventListener("pageshow", (e) => { if (e.persisted) { D = Trips.draft(); D.s = D.s.filter((x) => by[x]); draw(); } });
  addEventListener("hi-synced", () => { drawMine(); drawAdd(); });
  if (window.Account && Account.has()) $("#signup").hidden = true;
  draw(); if (toMine && !$("#mine").hidden) $("#mine").scrollIntoView(); if (landed) $("#yours").scrollIntoView();
})();
