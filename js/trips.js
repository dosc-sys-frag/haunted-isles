/* The Haunted Isles: favourites and road trips. Kept on the phone or computer it was made on, and with the account of anybody signed in. A whole trip travels in its own link. */
window.Trips = (function () {
  "use strict";
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === "object" ? v : d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const now = () => Date.now(), tell = () => { if (window.Account) Account.nudge(); try { dispatchEvent(new Event("hi-kept")); } catch (e) {} }; /* hi-kept: the menu shows that something is being kept */

  /* favourites: { id: [when, 1 or 0] }. One taken off is kept as 0, so that it stays off when devices are joined up later. */
  const favs = () => read("hi-favs", {});
  const isFav = (id) => { const f = favs()[id]; return !!(f && f[1]); };
  const setFav = (id, on) => { const f = favs(); f[id] = [now(), on ? 1 : 0]; write("hi-favs", f); tell(); return on; };
  const favIds = () => { const f = favs(); return Object.keys(f).filter((id) => f[id][1] && !/^(coin(star|knucker|brigidwell|scarborough|shovell|carabrownie)$|scan|glimpse|door)/.test(id))   /* what js/coins.js and js/veil-reading.js keep beside them */.sort((a, b) => f[b][0] - f[a][0]); };

  /* their portal: ADDING.md, "Your portal" */
  const door = () => { const f = favs(), K = Object.keys(f).filter((k) => /^door/.test(k)), on = K.filter((k) => f[k][1]).sort((a, b) => f[b][0] - f[a][0])[0]; if (on) return on.slice(4); if (K.length) return ""; try { if (!localStorage.getItem("hi-crossed")) return ""; return Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Tokyo" ? "dover" : "chigasaki"; } catch (e) { return ""; } };
  const setDoor = (to) => { const f = favs(), t = now(); Object.keys(f).forEach((k) => { if (/^door/.test(k)) f[k] = [t, 0]; }); f["door" + to] = [t, 1]; write("hi-favs", f); tell(); };
  /* places kept at the other end. Their list is only fetched for somebody who has kept something that isn't on the map here */
  const away = async () => { const G = await Get("data/visit/japan-list.json"), m = "map-japan.html#"; return G.places.map((p) => Object.assign(p, { href: m + "p-" + p.id })).concat(G.leys.map((l) => ({ id: lineId(l.id), n: l.n, pl: "Old road or line", k: "line", tag: l.note, href: m + "l-" + l.id }))); };

  /* trips: [{ k, n, d, w, s: [ids], t, gone }] */
  const all = () => { const v = read("hi-trips", []); return Array.isArray(v) ? v : []; };
  /* a trip whose last stop has been taken out is kept, but not listed */
  const list = () => all().filter((t) => !t.gone && t.s.length).sort((a, b) => b.t - a.t);
  const get = (k) => all().find((t) => t.k === k && !t.gone) || null;
  const key = () => now().toString(36) + Math.random().toString(36).slice(2, 7);
  function save(t) {
    const a = all(), x = { k: t.k || key(), n: String(t.n || "").slice(0, 60), d: /^\d{4}-\d\d-\d\d$/.test(t.d || "") ? t.d : "", w: String(t.w || "").slice(0, 60), s: (t.s || []).slice(0, 24), t: now() };
    const i = a.findIndex((y) => y.k === x.k);
    /* nothing changed: leave its time alone, or opening an old copy here would put it over a newer one made somewhere else */
    if (i >= 0 && !a[i].gone && ["n", "d", "w"].every((f) => (a[i][f] || "") === x[f]) && a[i].s.join() === x.s.join()) return a[i];
    if (i < 0) a.push(x); else a[i] = x; write("hi-trips", a); tell(); return x;
  }
  const remove = (k) => { const a = all(), x = a.find((y) => y.k === k); if (x) { x.gone = 1; x.t = now(); x.s = []; write("hi-trips", a); tell(); } };

  /* the trip being put together, so that a place can be added from the map and found again on the planner. It is kept from its first stop, and what is remembered here is only which trip it is. */
  const draft = () => {
    const d = read("hi-draft", null), t = d ? (d.k ? get(d.k) : d) : list()[0]; if (!t) return { k: "", n: "", d: "", w: "", s: [] };
    return { k: t.k || "", n: t.n || "", d: t.d || "", w: t.w || "", s: Array.isArray(t.s) ? t.s.slice() : [] };
  };
  const setDraft = (d) => { if (d.k || d.s.length) { d.k = save(d).k; write("hi-draft", { k: d.k }); } else write("hi-draft", { k: "", n: d.n, d: d.d, w: d.w, s: [] }); return d; };
  /* choose({ ids, n, by }): asks which trip these places are to go on, or a new one, adds them, says what happened, and can take it back. "by" finds a place from its id. */
  const MAX = 24, esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), stops = (n) => n + (n === 1 ? " stop" : " stops");
  function choose(o) {
    const ids = o.ids, by = o.by, L = same(isle(ids, by), by), named = (t) => title(t, t.s.map(by).filter(Boolean)), l = Layer("", { cls: "sheet", label: "Add to a road trip", closed: o.closed });
    const done = (t, add, was) => {
      const left = ids.length - add.length - ids.filter((x) => was && was.includes(x)).length, had = was ? ids.filter((x) => was.includes(x)).length : 0;
      l.body.innerHTML = "<h3>" + (was ? "Added to " + esc(named(t)) : ids.length > 1 ? "Your road trip is ready" : "Your new road trip has started") + "</h3><p>" + (was ? stops(add.length) + " added." + (had ? " " + (had === 1 ? "One was" : had + " were") + " on it already." : "") + (left > 0 ? " There wasn't room for the other " + (left === 1 ? "one" : left) + ": a trip holds " + MAX + " stops." : "") : esc(named(t)) + ", " + stops(t.s.length) + ".") + '</p><div class="ly-acts"><a class="btn go" href="' + esc(link(t)) + '">Open the trip</a><button type="button" class="btn" data-x="close">Carry on looking</button><button type="button" class="quiet" data-x="undo">Undo</button></div>';
      if (o.added) o.added(t);
      l.body.onclick = (e) => { const x = e.target.dataset.x; if (x === "close") l.close(); if (x === "undo") { if (was) { const now = get(t.k); if (now) save({ k: now.k, n: now.n, d: now.d, w: now.w, s: was }); } else remove(t.k); if (o.undone) o.undone(); l.close(); } };
    };
    const fresh = () => { const d = setDraft({ k: "", n: ids.length > 1 ? o.n || "" : "", d: "", w: "", s: ids.slice(0, MAX) }); done(get(d.k), d.s, null); };
    if (!L.length) { fresh(); return; }
    l.body.innerHTML = "<h3>" + (ids.length > 1 ? "Where should these " + ids.length + " stops go?" : "Which road trip?") + '</h3><ul class="ly-trips"><li><button type="button" data-t=""><b>Start a new road trip</b></button></li>' + L.map((t) => { const all = ids.every((x) => t.s.includes(x)), full = !all && t.s.length >= MAX; return '<li><button type="button" data-t="' + t.k + '"' + (all || full ? " disabled" : "") + "><b>" + esc(named(t)) + "</b><small>" + (all ? "Already on this one" : full ? "Full. A trip holds " + MAX + " stops" : stops(t.s.length) + (t.d ? ", " + esc(longDate(t.d)) : "")) + "</small></button></li>"; }).join("") + "</ul>";
    l.body.onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; if (!b.dataset.t) return fresh(); const t = get(b.dataset.t), was = t.s.slice(), add = ids.filter((x) => !was.includes(x)).slice(0, MAX - was.length); const d = setDraft({ k: t.k, n: t.n, d: t.d, w: t.w, s: was.concat(add) }); done(get(d.k), add, was); };
  }

  /* a trip as a card: a picture from it with the way round drawn over it, its name, when it is and how long. The whole of it opens the trip. */
  function route(S) {
    if (S.length < 2) return ""; const k = Math.cos((S[0].lat * Math.PI) / 180), X = S.map((p) => p.lon * k), Y = S.map((p) => -p.lat), x0 = Math.min(...X), y0 = Math.min(...Y), z = Math.max(Math.max(...X) - x0, (Math.max(...Y) - y0) * 1.7) || 1, w = (Math.max(...X) - x0) / z, h = (Math.max(...Y) - y0) / z;
    const pt = S.map((p, i) => [150 + ((X[i] - x0) / z - w / 2) * 230, 70 + ((Y[i] - y0) / z - h / 2) * 170]), d = "M" + pt.map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L");
    return '<svg viewBox="0 0 300 140" aria-hidden="true"><path class="gl" d="' + d + '"/><path d="' + d + '"/>' + pt.map((q) => '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="4.500"/>').join("") + "</svg>";
  }
  /* the part of a picture to keep when it is cropped */
  const at = (im) => (im && im.p ? ' style="object-position:' + im.p + '"' : "");
  function card(t, by) {
    const S = t.s.map(by).filter(Boolean), a = S.find((p) => p.im) || S.find((p) => p.et), n = t.s.length;
    return '<a class="fh-trip" href="' + esc(link(t)) + '"><span class="ph">' + (a ? '<img loading="lazy" src="img/' + (a.im ? a.im.f + ".webp" : a.et.f + ".jpg") + '"' + at(a.im) + ' alt="">' : "") + route(S) + "</span><b>" + esc(title(t, S)) + "</b><small>" + [t.d ? longDate(t.d) : "", stops(n), S.length > 1 ? "about " + route_(S) : "", S[0] && LANDS[S[0].isle] ? LANDS[S[0].isle].n : ""].filter(Boolean).map(esc).join(" &middot; ") + '</small><span class="see">Open the trip</span></a>';
  }

  /* a trip as a link, and back again. Stops that are no longer on the map are left out by whoever opens it. */
  function link(t) {
    const q = ["s=" + (t.s || []).join(".")]; if (t.n) q.push("n=" + encodeURIComponent(t.n)); if (t.d) q.push("d=" + t.d); if (t.w) q.push("w=" + encodeURIComponent(t.w));
    return "trip.html#" + q.join("&");
  }
  function parse(hash) {
    const o = {}; String(hash || "").replace(/^#/, "").split("&").forEach((p) => { const i = p.indexOf("="); if (i > 0) { try { o[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, " ")); } catch (e) { /* a broken part is left out */ } } });
    return { n: (o.n || "").slice(0, 60), d: /^\d{4}-\d\d-\d\d$/.test(o.d || "") ? o.d : "", w: (o.w || "").slice(0, 60), s: (o.s || "").split(".").filter((x) => /^[a-z0-9]{1,24}$/.test(x)).slice(0, 24) };
  }

  /* A trip can have stops that this page doesn't know: places in another country, one that isn't on this copy of the site, or a list that didn't load. They're never thrown away. knit(was, now, by) puts a new order, or a shorter or longer one, back into the whole list with those left where they stood. */
  function knit(was, now, by) {
    const L = now.slice(), out = []; was.forEach((x) => { if (!by(x)) out.push(x); else if (L.length) out.push(L.shift()); }); return out.concat(L);
  }
  const strange = (n) => (n === 1 ? "One of the stops isn't on this map." : n + " of the stops aren't on this map.");
  /* somewhere nobody can go in. A place with no gradings has a 0 there as well, and that says nothing, so those say it for themselves (private in content/places/) */
  const shut = (p) => !!(p.shut || (p.g && p.g[0] && p.g[3] === 0));

  /* what a trip is called when nobody has named it: its first stop to its last */
  const title = (t, st) => t.n || (st.length > 1 ? st[0].n + " to " + st[st.length - 1].n.replace(/^The /, "the ") : st.length ? st[0].n : "A haunted road trip");

  /* distance in miles as the crow flies */
  function miles(a, b) {
    const r = Math.PI / 180, p1 = a.lat * r, p2 = b.lat * r, dl = (b.lon - a.lon) * r, h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
    return 7917.5 * Math.asin(Math.sqrt(h));
  }
  /* roads wind: over a day out in Britain and Ireland they come to about a third more than the straight lines */
  const ROAD = 1.3;
  const total = (st) => st.slice(1).reduce((m, p, i) => m + miles(st[i], p), 0);
  const say = (m) => { const r = round(m); return r + (r === 1 ? " mile" : " miles"); };
  const round = (m) => (m < 20 ? Math.max(1, Math.round(m)) : 5 * Math.round(m / 5));
  /* the shortest order, starting and ending wherever is best. It used to keep the first stop first and not say so, which sent a trip from Kent by way of Scotland to Dartmoor (James, 26 December). Up to twelve stops every order is weighed. Past that, a good one is found from each stop in turn. Of the two ways along it, the one that has the old first stop nearer the start. */
  function shortest(st) {
    const n = st.length; if (n < 3) return st.slice();
    const d = st.map((a) => st.map((b) => miles(a, b))), len = (o) => o.slice(1).reduce((m, x, i) => m + d[o[i]][x], 0); let best = st.map((_, i) => i);
    if (n <= 12) {
      const N = 1 << n, C = new Float64Array(N * n).fill(Infinity), F = new Int8Array(N * n).fill(-1); for (let i = 0; i < n; i++) C[(1 << i) * n + i] = 0;
      for (let m = 1; m < N; m++) for (let i = 0; i < n; i++) { const c = C[m * n + i]; if (c === Infinity) continue; for (let k = 0; k < n; k++) { if (m & (1 << k)) continue; const q = (m | (1 << k)) * n + k, v = c + d[i][k]; if (v < C[q]) { C[q] = v; F[q] = i; } } }
      let m = N - 1, at = 0; for (let i = 1; i < n; i++) if (C[m * n + i] < C[m * n + at]) at = i;
      const o = []; while (at >= 0) { o.push(at); const p = F[m * n + at]; m ^= 1 << at; at = p; } if (len(o) + 0.01 < len(best)) best = o;
    } else for (let s = 0; s < n; s++) {
      const left = best.map((_, i) => i).filter((i) => i !== s), o = [s]; while (left.length) { const a = o[o.length - 1]; let b = 0; left.forEach((x, i) => { if (d[a][x] < d[a][left[b]]) b = i; }); o.push(left.splice(b, 1)[0]); }
      /* turn a stretch round, or move one to another place, for as long as it helps */
      for (let again = true, t = 0; again && t < 60; t++) {
        again = false;
        for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) { const a = o[i - 1], z = o[j + 1], was = (i ? d[a][o[i]] : 0) + (j < n - 1 ? d[o[j]][z] : 0), now = (i ? d[a][o[j]] : 0) + (j < n - 1 ? d[o[i]][z] : 0); if (now + 0.01 < was) { o.splice(i, j - i + 1, ...o.slice(i, j + 1).reverse()); again = true; } }
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = o.slice(), x = p.splice(i, 1)[0]; p.splice(j, 0, x); if (len(p) + 0.01 < len(o)) { o.splice(0, n, ...p); again = true; } }
      }
      if (len(o) + 0.01 < len(best)) best = o;
    }
    if (best.indexOf(0) > (n - 1) / 2) best.reverse(); return best.map((i) => st[i]);
  }
  /* Google's map takes three stops between the start and the end when it is opened on a phone, so a long trip is given in legs of five */
  function legs(all) {
    /* some can't be gone to, such as a stone at somebody's home (noway), so they aren't on the way that Google gives. The rest keep their own numbers */
    const at = all.map((p, i) => i).filter((i) => !all[i].noway), st = at.map((i) => all[i]), out = []; if (!st.length) return out;
    if (st.length === 1) return [{ from: at[0] + 1, to: at[0] + 1, url: "https://www.google.com/maps/dir/?api=1&destination=" + st[0].lat + "," + st[0].lon }];
    for (let i = 0; i < st.length - 1; i += 4) {
      const leg = st.slice(i, i + 5), pt = leg.map((p) => p.lat + "," + p.lon);
      out.push({ from: at[i] + 1, to: at[i + leg.length - 1] + 1, url: "https://www.google.com/maps/dir/?api=1&origin=" + pt[0] + "&destination=" + pt[pt.length - 1] + (pt.length > 2 ? "&waypoints=" + pt.slice(1, -1).join("%7C") : "") });
    }
    return out;
  }

  /* sunset, to the minute, for a date and a place. Null where the sun does not set that day. */
  function sunset(date, lat, lon) {
    const r = Math.PI / 180, d = new Date(date + "T12:00:00Z"), n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5);
    const g = (2 * Math.PI / 365) * (n - 1 + 0.5);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const c = (Math.cos(90.833 * r) - Math.sin(lat * r) * Math.sin(dec)) / (Math.cos(lat * r) * Math.cos(dec)); if (c < -1 || c > 1) return null;
    const mins = 720 - 4 * (lon - Math.acos(c) / r) - eq;
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + Math.round(mins) * 6e4);
  }
  /* the moon that evening: how far through its month it is (0 new, .5 full), and what that is called */
  function moon(date) {
    const days = (new Date(date + "T21:00:00Z") - Date.UTC(2000, 0, 6, 18, 14)) / 864e5, p = ((days / 29.530588853) % 1 + 1) % 1;
    const names = [[0.03, "New moon"], [0.22, "Waxing crescent"], [0.28, "First quarter"], [0.47, "Waxing gibbous"], [0.53, "Full moon"], [0.72, "Waning gibbous"], [0.78, "Last quarter"], [0.97, "Waning crescent"], [1.01, "New moon"]];
    return { p, name: names.find((x) => p < x[0])[1], lit: Math.round((1 - Math.cos(2 * Math.PI * p)) * 50) };
  }
  function moonSvg(p) {
    const k = Math.cos(2 * Math.PI * p), rx = Math.abs(k) * 40, wax = p < 0.5;
    const lit = "M50 10A40 40 0 0 " + (wax ? 1 : 0) + " 50 90A" + rx.toFixed(1) + " 40 0 0 " + ((k > 0) === wax ? 0 : 1) + " 50 10Z";
    return '<svg class="moon" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#161c1a" stroke="#2b3733" stroke-width="1.5"/><path d="' + lit + '" fill="#e9e2d0"/></svg>';
  }
  const longDate = (d) => { try { return new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); } catch (e) { return d; } };
  const clock = (t, p) => { try { return t.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: (p && (LANDS[landOf(p)] || {}).tz) || "Europe/London" }).replace(" ", "").toLowerCase(); } catch (e) { return ""; } };

  /* a star in a circle, as on the ghost diary, that catches fire when a place is kept (James, 26 December, in place of a heart) */
  const MARK = '<svg class="mk" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.200"/><path class="f" d="M12.00 1.80L14.29 8.84L9.71 8.84zM21.70 8.85L15.71 13.21L14.29 8.84zM18.00 20.25L12.00 15.90L15.71 13.21zM6.00 20.25L8.29 13.21L12.00 15.90zM2.30 8.85L9.71 8.84L8.29 13.21z"/><path d="M12.00 1.80L18.00 20.25L2.30 8.85L21.70 8.85L6.00 20.25z"/></svg>';
  /* every place that can be on a trip: the ones with a page of their own, and the ancient sites, made to look like them */
  const KINDS = ["Stone circle or henge", "Standing stone", "Tomb or barrow", "Holy well", "Fort, broch or settlement", "Mound or hill figure"];
  const site = (a) => { const cut = a[4].search(/[.!?] (?=[A-Z])/), tag = cut < 0 ? a[4] : a[4].slice(0, cut + 1); return { id: a[6], n: a[2], pl: a[7], nat: a[10] || "", k: "stones", anc: 1, g6: a[3], kind: KINDS[a[3]], tag: tag.replace(/\.$/, ""), story: a[4], more: a[4].slice(tag.length).trim(), visit: "Check that you can get to it before you set off. It may be on private land.", lon: a[0], lat: a[1], w: a[5], im: a[9] || null, et: a[8] || null, near: [] }; };
  async function world(G) { let A = []; try { A = await Get("data/ancient.json"); } catch (e) { /* the main places are still there */ } return G.places.concat(A.map(site), G.haunts.map(short)); }
  /* ---------- another country. A trip is in one country, and which one is worked out from its stops (James, 1 January 2027, 22:52: "Each trip should only stay in one country"). A new one is a line in LANDS. Its places are only fetched when somebody asks for that country, or has a trip there. Not on the live site until James says so. ADDING.md, "Trips in Japan" */
  const ABROAD = window.HI_OPEN || !/(^|\.)thehauntedisles\.co\.uk$/.test(location.hostname), LANDS = { japan: { n: "Japan", map: "map-japan.html", list: "data/visit/japan-list.json", towns: "data/visit/japan-towns.json", from: "data/visit/more/", tz: "Asia/Tokyo", km: 1 } };
  const got = {}, abroad = (k) => got[k] || (got[k] = Get(LANDS[k].list).then((G) => Object.assign(G.places.map((p) => Object.assign(p, { isle: k, lite: 1, from: LANDS[k].from, near: [], src: [] })), { isle: G.isle })).catch((e) => { delete got[k]; throw e; }));
  const landOf = (p) => p.isle || (window.ISLE || {}).isle || "isles", isle = (ids, by) => { const p = ids.map(by).find(Boolean); return p ? landOf(p) : ""; };
  /* the trips in the same country as this one */
  const same = (k, by) => list().filter((t) => isle(t.s, by) === k);
  /* is this their own country? There they can be given directions */
  const mine = (k) => k === ((window.Island || {}).own || "isles");
  /* every place a trip could have: the ones here, and the ones abroad if any of these ids isn't here */
  async function everywhere(G, ids) { const W = await world(G); if (!ABROAD) return W; const has = new Set(W.map((p) => p.id)); if (ids.every((x) => has.has(x))) return W; let A = []; for (const k in LANDS) { try { A = A.concat(await abroad(k)); } catch (e) { /* the trip says which stops it hasn't got */ } } return W.concat(A); }
  /* how far, as it's said there */
  const fine = (x) => String(x < 9.95 ? Math.round(x * 10) / 10 : Math.round(x)), way = (m, p) => { if (!p || !(LANDS[landOf(p)] || {}).km) return say(m); const q = fine(Math.max(0.1, m)); return q + (q === "1" ? " mile" : " miles") + " (" + fine(Math.max(0.1, m * 1.609)) + " km)"; }, route_ = (S) => way(total(S) * ROAD, S[0]);

  /* the short hauntings: a line each, and the spot on the map */
  const short = (h) => { const cut = h[3].search(/[.!?] (?=[A-Z])/), tag = cut < 0 ? h[3] : h[3].slice(0, cut + 1); return { id: h[6], n: h[2], pl: h[7], nat: h[10] || "", k: "haunt", short: 1, tag: tag.replace(/\.$/, ""), story: h[3], more: h[3].slice(tag.length).trim(), ask: h[11] || "", visit: "Check before you set off. It may be private, or shut.", lon: h[0], lat: h[1], im: h[9] || null, et: h[8] || null, src: h[4] ? [["Read about it", h[4]]] : [], near: [] }; };
  /* things that can be a favourite but not a stop: the old roads and lines, and the told stories */
  const LINE = { road: "Old road", sky: "Sun line", path: "Corpse road", built: "Built line", long: "Long line" };
  const extras = (G) => G.leys.map((l) => ({ id: lineId(l.id), n: l.n, pl: (LINE[l.k] || "Ley line") + ", " + say(l.km * 0.621371), nat: "", k: "line", tag: l.note, story: "", href: "index.html#l-" + l.id })).concat(G.stories.map((s) => ({ id: "story" + s.id, n: s.n, pl: "Fireside tale. " + s.pl, nat: "", k: "told", tag: s.tag, story: "", href: "story-" + s.id + ".html", pic: s.img })));
  const lineId = (id) => "line" + id.replace(/[^a-z0-9]/g, "");
  /* the star in the page itself, on a told story */
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("[data-star]").forEach((b) => { const id = b.dataset.star, show = () => { const on = isFav(id); b.setAttribute("aria-pressed", on); b.querySelector("span").textContent = on ? "In your favourites" : "Add to favourites"; }; b.insertAdjacentHTML("afterbegin", MARK); show(); b.addEventListener("click", () => { setFav(id, !isFav(id)); show(); }); }));
  const onMap = (p) => (p.isle ? LANDS[p.isle].map : "index.html") + "#" + (p.anc ? "a-" : p.short ? "s-" : "p-") + p.id;
  /* Kept in this browser and nowhere else until they have an account. The first thing kept on a visit says so in full, and after that it is left alone (James, 27 December 2026: "we can let them do it, but it needs something there to say to save this properly"). */
  const DEV = matchMedia("(min-width:760px)").matches ? "computer" : "phone", JOIN = '<a href="account.html">Get a free account</a>';
  /* the one way of saying it, everywhere: what could happen, and what to do about it. Never where it is stored (James, 29 December 2026) */
  const lose = (what, it) => "You haven't got an account yet, so " + what + ' could disappear. <a href="account.html">Get a free one</a> to keep ' + (it || "it") + ".";
  const lone = () => { if (window.Account && Account.has()) return false; try { if (sessionStorage.getItem("hi-said")) return false; sessionStorage.setItem("hi-said", "1"); } catch (e) {} return true; };
  const kept = () => (lone() ? ["Saved, but it could disappear.", " " + JOIN + " to keep it", 5000] : ["Saved in", ' <a href="account.html">Your Haunted Isles</a>', 5000]);
  return { world, abroad, everywhere, ABROAD, isle, same, mine, way, route_, extras, DEV, JOIN, lose, kept, lineId, onMap, isFav, setFav, favIds, door, setDoor, away, list, get, save, remove, draft, setDraft, choose, card, at, link, parse, knit, strange, shut, title, miles, total, ROAD, round, say, shortest, legs, sunset, moon, moonSvg, longDate, clock, MARK };
})();
