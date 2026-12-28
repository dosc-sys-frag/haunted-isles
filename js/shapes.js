/* The Haunted Isles: Secret geometry. The shapes that people have seen in the land, drawn over the map in pale silver, and the card that says who saw each one and what's on it.
   content/shapes.json holds them; tools/shapes.py works out what stands on each. js/app.js gives this file the map and the tray, and js/light.js asks it to draw.
   Every shape has an address, index.html#g-choirs, and so has every light on it, index.html#g-choirs/stonehenge. */
window.Shapes = function (o) {
  "use strict";
  const { el, esc, map, head, body, light } = o, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = (s, r) => (r || document).querySelector(s);
  let S = [], cur = null, spot = -1, back = false, t0 = 0, from = 0, HIT = [];
  const COL = { haunt: "169,216,210", folk: "127,169,238", strange: "255,154,98", stones: "240,200,110", x: "240,200,120" }, WHITE = "214,228,248";
  const ez = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x)), wide = () => matchMedia("(min-width:900px)").matches;
  const RAD = Math.PI / 180, at = (c, mi, a) => [c[0] + (mi * Math.sin(a)) / (69.17 * Math.cos((c[1] + (mi * Math.cos(a)) / 138.1) * RAD)), c[1] + (mi * Math.cos(a)) / 69.05];
  const loop = (c, mi) => Array.from({ length: 121 }, (_, i) => at(c, mi, (i / 120) * Math.PI * 2));

  /* ---------- the shapes ---------- */
  function load(D) {
    S = D.map((s) => {
      const l = s.ley && o.ley(s.ley); if (l) Object.assign(s, { n: l.n, who: l.who, tag: l.note, story: l.story || [], src: [l.src].concat(l.more || []), pts: l.ll.map((q, i) => ({ n: l.m[i], lon: q[0], lat: q[1], big: s.big.includes(l.m[i]) })), lines: [l.ll] });
      s.strokes = (s.lines || []).slice(); if (s.ring) { s.strokes.push(loop(s.ring.o, s.ring.mi)); if (s.ring.signs) s.inner = loop(s.ring.o, s.ring.mi * 0.78); } if (s.poly) s.strokes.push(s.poly.concat([s.poly[0]]));
      const all = s.strokes.flat(); s.box = s.view || [[Math.min(...all.map((q) => q[0])), Math.min(...all.map((q) => q[1]))], [Math.max(...all.map((q) => q[0])), Math.max(...all.map((q) => q[1]))]];
      return s;
    });
    t0 = performance.now(); light();
  }
  const by = (id) => S.find((s) => s.id === id);
  /* one light on a shape, as something that can be read */
  function thing(s, i) {
    const [t, id, n, lon, lat, k, close] = s.on[i], r = { t, id, n, lon, lat, k, close };
    if (t === "x") { const p = s.pts.find((q) => q.id === id), q = o.place(p.near); return Object.assign(r, { pl: p.pl, short: p.x, go: "The nearest story: " + q.n, to: ["p", q.id] }); }
    const x = o.find(t, id); if (!x) return Object.assign(r, { pl: "", short: "" });
    const words = t === "p" ? x.story.split("\n\n")[0] : t === "h" ? x.t : x.s; let short = "";
    for (const z of words.match(/[^.!?]+[.!?]+["”’']?\s*/g) || [words]) { if (short && (short + z).length > 230) break; short += z; }
    return Object.assign(r, { pl: x.pl || "", tag: t === "p" ? x.tag : "", pic: x.im ? x.im.f + "_t.jpg" : x.et ? x.et.f + ".jpg" : "", im: x.im, short: short.trim(), go: "Read about it", to: [t, id] });
  }

  /* ---------- the card ---------- */
  const AR = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? "M15 4.5 7.5 12l7.5 7.5" : "M9 4.5l7.5 7.5L9 19.5") + '"/></svg>';
  const bar = (to, name, n, a, b) => '<div class="g-bar"><button type="button" class="g-to" data-g="' + to + '" aria-label="Back to ' + esc(name) + '"><i aria-hidden="true">&larr;</i><span>' + esc(name) + '</span></button><span class="g-ar"><button type="button" data-g="prev" aria-label="' + a + '">' + AR(-1) + "</button><small>" + n + '</small><button type="button" data-g="next" aria-label="' + b + '">' + AR(1) + "</button></span></div>";
  function onIt(s) {
    const row = (x, i) => { const y = thing(s, i); return '<li><button type="button" class="row" data-s="' + i + '">' + (y.pic ? '<span class="ph"><img loading="lazy" src="img/' + y.pic + '"' + (y.im ? o.crop(y.im) : "") + ' alt=""></span>' : "") + "<span><b>" + esc(y.n) + '</b><span class="pl">' + esc(y.pl) + '</span><span class="tg">' + esc(y.tag || y.short) + "</span></span></button></li>"; };
    const list = (c) => s.on.map((x, i) => (x[6] === c ? row(x, i) : "")).join(""), on = list(0), near = list(1);
    return (on ? "<h3>What's on it</h3><ul class=\"rows onl\">" + on + "</ul>" : "") + (near ? "<h3>Close to it</h3><ul class=\"rows onl\">" + near + "</ul>" : "");
  }
  /* i: which light on it, or -1 for the shape itself. It says what is open in the address, so that it can be sent to somebody or come back to */
  function open(id, i, quick) {
    const s = by(id); if (!s) return false; const fresh = !cur || cur.id !== id || back; if (typeof i === "string") i = s.on.findIndex((x) => x[1] === i); if (!(i >= 0)) i = -1;
    o.view(s.id); cur = s; spot = i; back = false; if (fresh) { from = performance.now(); if (i >= 0 || quick) from -= 9000; }
    history.replaceState(null, "", "#g-" + s.id + (i >= 0 ? "/" + s.on[i][1] : "")); head.className = "sh-head geo";
    if (i >= 0) {
      const x = thing(s, i), n = s.on.length;
      head.innerHTML = bar("shape", s.n, i + 1 + " of " + n, "The place before", "The next place") + '<div class="g-sp' + (x.pic ? "" : " no") + '">' + (x.pic ? '<img src="img/' + x.pic + '"' + (x.im ? o.crop(x.im) : "") + ' alt="">' : "") + "<div><b>" + esc(x.n) + "</b><small>" + esc(x.pl) + "</small>" + (x.tag ? '<p class="g-tag">' + esc(x.tag) + "</p>" : "") + '</div></div><p class="g-sh">' + esc(x.short) + "</p>" + (x.to ? '<div class="g-ft"><button type="button" class="g-go' + (x.t === "x" ? " far" : "") + '" data-g="read">' + esc(x.go) + "</button></div>" : "");
      body.innerHTML = '<div class="detail">' + onIt(s) + "</div>";
    } else {
      head.innerHTML = bar("all", "All the shapes", S.indexOf(s) + 1 + " of " + S.length, "The shape before", "The next shape") + '<b class="g-n">' + esc(s.n) + "</b><small>Seen by " + esc(s.who) + " " + esc(s.when) + '</small><p class="g-tag">' + esc(s.tag) + '</p><div class="g-ft"><button type="button" class="g-lk" data-g="more"><span class="g-op">Read about it</span><span class="g-cl">Close</span></button></div>';
      body.innerHTML = '<div class="detail">' + s.story.map((t) => "<p>" + esc(t) + "</p>").join("") + onIt(s) + "<h3>Read more</h3><ul class=\"links\">" + s.src.map((x) => "<li>" + (x[1] ? '<a href="' + esc(x[1]) + '" rel="noopener">' + esc(x[0]) + "</a>" : esc(x[0])) + "</li>").join("") + "</ul></div>";
    }
    body.scrollTop = 0; o.snap(wide() ? "half" : "slim"); fly(quick ? 0 : 1100); light(); return true;
  }
  function press(e) {
    const g = e.target.closest("[data-g]"), r = e.target.closest("[data-s]"); if (!cur) return;
    if (r) return void open(cur.id, +r.dataset.s); if (!g) return; const n = cur.on.length, k = g.dataset.g, d = k === "prev" ? -1 : 1;
    if (k === "all") all(); else if (k === "shape") open(cur.id); else if (k === "more") o.snap(o.snapped() === "slim" ? "half" : "slim");
    else if (k === "read") { const x = thing(cur, spot), at = "#g-" + cur.id + "/" + x.id; back = true; o.read(x.to, at, cur.on.filter((q) => q[0] === "p").map((q) => q[1])); }
    else if (spot >= 0) open(cur.id, (spot + d + n) % n); else open(S[(S.indexOf(cur) + d + S.length) % S.length].id);
  }
  head.addEventListener("click", press); body.addEventListener("click", press);
  /* a sideways swipe over the card goes to the next one */
  { let a = null; head.addEventListener("touchstart", (e) => { a = cur && !back && e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true }); head.addEventListener("touchend", (e) => { if (!a) return; const t = e.changedTouches[0], x = t.clientX - a[0], y = t.clientY - a[1]; a = null; if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.8) { const b = $(x < 0 ? '[data-g="next"]' : '[data-g="prev"]', head); if (b) b.click(); } }, { passive: true }); }
  function fly(ms) {
    if (!cur) return; const pad = o.padding(), cam = map.cameraForBounds(cur.box, { padding: pad, maxZoom: 14 }); if (!cam) return;
    if (spot < 0) map.fitBounds(cur.box, { padding: pad, maxZoom: 14, duration: ms }); else { const x = cur.on[spot]; map.easeTo({ center: [x[3], x[4]], zoom: cam.zoom + 1.25, offset: [(pad.left - pad.right) / 2, (pad.top - pad.bottom) / 2], duration: ms }); }
  }
  function all() { o.close(); t0 = performance.now() - 9000; map.fitBounds([[-10.6, 49.9], [1.9, 59.2]], { padding: wide() ? o.padding() : { top: 120, bottom: 100, left: 10, right: 10 }, duration: 900 }); }
  /* anything else has been opened */
  function off(keep) { head.className = "sh-head"; if (!keep) { cur = null; spot = -1; back = false; } }

  /* ---------- drawing, in the same frame as the lights ---------- */
  function draw(c, P, v) {
    const now = performance.now(), one = cur && (back || v.view === "shape") ? cur : null; HIT = []; if (!S.length || !(v.on || one)) return;
    c.save(); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.lineCap = c.lineJoin = "round"; const taken = [], left = wide() ? 424 : 0;
    const line = (Q, u, how, rgb) => { if (u <= 0) return; let L = 0; if (u < 1) for (let i = 1; i < Q.length; i++) L += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); if (u < 1) c.setLineDash([L * u, L + 9]); c.beginPath(); Q.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); for (const [w, a] of how) { c.strokeStyle = "rgba(" + (rgb || WHITE) + "," + a + ")"; c.lineWidth = w; c.stroke(); } c.setLineDash([]); };
    const glow = (q, r, rgb, a) => { const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, "rgba(" + rgb + "," + a + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)"); c.fillStyle = g; c.fillRect(q[0] - r, q[1] - r, r * 2, r * 2); };
    /* a name goes on whichever side of its light has room, and isn't written at all if none has */
    const name = (t, q, a, big, must) => {
      c.font = (big ? 16 : 14) + 'px "IM Fell English",Georgia,serif'; const m = c.measureText(t).width, h = big ? 16 : 14; if (q[0] < left || q[0] > v.W || q[1] < 60 || q[1] > v.H) return null;
      for (const [x, y] of [[q[0] + 11, q[1] - h / 2], [q[0] - 11 - m, q[1] - h / 2], [q[0] - m / 2, q[1] + 10], [q[0] - m / 2, q[1] - 12 - h], ...(must ? [[Math.max(left + 8, Math.min(v.W - m - 8, q[0] - m / 2)), q[1] + 12]] : [])]) {
        if (x < left + 6 || x + m > v.W - 6 || taken.some((b) => x < b[2] + 4 && x + m > b[0] - 4 && y < b[3] && y + h > b[1])) continue;
        taken.push([x, y, x + m, y + h]); c.globalAlpha = a; c.textBaseline = "middle"; c.lineWidth = 4; c.strokeStyle = "#0a0f10"; c.strokeText(t, x, y + h / 2); c.fillStyle = big ? "#fff" : "#c4cdd0"; c.fillText(t, x, y + h / 2); c.globalAlpha = 1; return [x, y, x + m, y + h];
      } return null;
    };
    const signs = (s, u, a) => { const R = s.ring; line(s.inner.map(P1), u, [[1, a]]); for (let i = 0; i < 12; i++) { const g = (i / 12) * Math.PI * 2 + 0.26; line([P1(at(R.o, R.mi * 0.78, g)), P1(at(R.o, R.mi, g))], u >= 1 ? 1 : 0, [[1, a * 0.7]]); } }, P1 = (q) => P(q[0], q[1]);
    if (!one) {
      /* all of them at once, thin and quiet. A line that is showing as a ley already isn't drawn over in silver */
      S.forEach((s, i) => { const u = calm ? 1 : ez((now - t0 - 300 - i * 260) / 1900), skip = s.ley && v.ley, k = v.only ? 1 : 0.6, Q = s.strokes.map((l) => l.map(P1)); if (!skip) { Q.forEach((l) => line(l, u, [[5, 0.1 * k], [1.3, 0.75 * k]])); if (s.inner) signs(s, u, 0.35 * k); } HIT.push([s, Q, null]); });
      if (v.only) S.forEach((s, i) => { const a = calm ? 1 : ez((now - t0 - 2000) / 900); HIT[i][2] = name(s.c, P1(s.at), a, true, true); });
    } else {
      const s = one, u = calm ? 1 : ez((now - from - 700) / 2400), w = calm ? 1 : ez((now - from - 2300) / 1000), k = back && v.view !== "shape" ? 0.45 : 1; c.globalAlpha = 1;
      const full = [[9, 0.09 * k], [4, 0.18 * k], [1.6, 0.95 * k]], thin = [[4, 0.12 * k], [1, 0.6 * k]];
      if (s.poly) { const T = s.poly.concat([s.poly[0]]).map(P1); s.lines.forEach((l) => line(l.map(P1), u, thin)); c.fillStyle = "rgba(" + WHITE + "," + 0.12 * w * k + ")"; c.beginPath(); T.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.fill(); line(T, w, full, "255,255,255"); } else s.strokes.forEach((l) => line(l.map(P1), u, full));
      if (s.inner) signs(s, u, 0.6 * k);
      if (s.ring && s.ring.spokes) { const m = P1(s.ring.o); s.pts.forEach((p) => line([m, P(p.lon, p.lat)], u >= 1 ? 1 : 0, [[1, 0.24 * k]])); }
      if (k < 1) { c.restore(); return; }
      s.pts.forEach((p) => { const q = P(p.lon, p.lat); glow(q, 13, WHITE, 0.6 * u); c.fillStyle = "rgba(255,255,255," + u + ")"; c.beginPath(); c.arc(q[0], q[1], 2.3, 0, 7); c.fill(); });
      s.on.forEach((x, i) => { if (i === spot) return; const q = P(x[3], x[4]), rgb = COL[x[5]] || COL.x, a = w * (x[6] ? 0.75 : 1); glow(q, 15 + (calm ? 0 : 2 * Math.sin(now / 600 + i)), rgb, 0.75 * a); c.fillStyle = "rgba(" + rgb + "," + a + ")"; c.beginPath(); c.arc(q[0], q[1], 3.3, 0, 7); c.fill(); if (!x[6]) { c.strokeStyle = "rgba(255,255,255," + 0.7 * a + ")"; c.lineWidth = 1; c.beginPath(); c.arc(q[0], q[1], 5.6, 0, 7); c.stroke(); } });
      if (spot >= 0) { const x = s.on[spot], q = P(x[3], x[4]), rgb = COL[x[5]] || COL.x, b = calm ? 1 : 1 + 0.12 * Math.sin(now / 420); glow(q, 40 * b, rgb, 0.85); c.fillStyle = "#fff"; c.beginPath(); c.arc(q[0], q[1], 5, 0, 7); c.fill(); c.strokeStyle = "#ffcf87"; c.lineWidth = 2; c.beginPath(); c.arc(q[0], q[1], 14 * b, 0, 7); c.stroke(); name(x[2], [q[0], q[1] + 8], 1, true, true); }
      else { const L = s.pts.slice().sort((a, b) => !!b.big - !!a.big); L.forEach((p) => (p.big || v.W > 600) && name(p.n, P(p.lon, p.lat), u, p.big)); }
    }
    c.restore();
  }
  /* ---------- a tap ---------- true if it was for a shape */
  const near = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
  function tap(pt) {
    const p = [pt.x, pt.y];
    if (cur && !back) { let b = -1, m = 28; cur.on.forEach((x, i) => { const q = map.project([x[3], x[4]]), d = Math.hypot(q.x - p[0], q.y - p[1]); if (d < m) { m = d; b = i; } }); if (b >= 0) open(cur.id, b); else if (spot >= 0) open(cur.id); else all(); return true; }
    let best = null, m = 18; for (const [s, Q, box] of HIT) { if (box && p[0] > box[0] - 8 && p[0] < box[2] + 8 && p[1] > box[1] - 10 && p[1] < box[3] + 10) { best = s; break; } if (s.ley && Q.hidden) continue; for (const l of Q) for (let i = 1; i < l.length; i++) { const d = near(p, l[i - 1], l[i]) - (s.inner || s.poly ? 6 : 0); if (d < m) { m = d; best = s; } } }
    return best ? open(best.id) : false;
  }
  /* a little drawing of one, for the list */
  function small(s) {
    const L = (s.poly ? [s.poly.concat([s.poly[0]])] : s.strokes).concat(s.inner ? [s.inner] : []), my = (q) => -Math.log(Math.tan(Math.PI / 4 + (q[1] * RAD) / 2)) / RAD, A = L.flat().map((q) => [q[0], my(q)]), x0 = Math.min(...A.map((q) => q[0])), x1 = Math.max(...A.map((q) => q[0])), y0 = Math.min(...A.map((q) => q[1])), y1 = Math.max(...A.map((q) => q[1])), k = 52 / Math.max(x1 - x0, y1 - y0), P2 = (q) => (38 + (q[0] - (x0 + x1) / 2) * k).toFixed(1) + " " + (38 + (my(q) - (y0 + y1) / 2) * k).toFixed(1);
    return '<svg viewBox="0 0 76 76" aria-hidden="true"><path d="' + L.map((l) => "M" + l.map(P2).join("L")).join("") + '"/>' + s.pts.filter((p) => p.big).map((p) => { const [x, y] = P2([p.lon, p.lat]).split(" "); return '<circle cx="' + x + '" cy="' + y + '" r="2.2"/>'; }).join("") + "</svg>";
  }
  /* the list of them, for the tray and for a search */
  function rows(ok) {
    const L = S.filter((s) => !ok || ok(s.n + " " + s.who + " " + s.tag + " " + s.pts.map((p) => p.n).join(" "))); if (!L.length) return null;
    const ul = el("ul", "rows"); L.forEach((s) => { const li = el("li"), b = el("button", "row"); b.type = "button"; b.innerHTML = '<span class="ph geo">' + small(s) + '</span><span><b>' + esc(s.n) + '</b><span class="pl">Seen by ' + esc(s.who) + " " + esc(s.when) + '</span><span class="tg">' + esc(s.tag) + "</span></span>"; b.addEventListener("click", () => open(s.id)); li.appendChild(b); ul.appendChild(li); }); return ul;
  }
  return { load, open, off, draw, tap, rows, has: () => S.length, name: (h) => (by(h.slice(3).split("/")[0]) || { n: "The shape" }).n, again: () => cur && !back && open(cur.id, spot, true), stats: () => ({ cur: cur && cur.id, spot, back }) };
};
