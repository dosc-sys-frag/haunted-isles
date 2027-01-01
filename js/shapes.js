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
  const BRASS = "246,196,104";
  const ready = (s) => {
      s.strokes = (s.lines || []).concat(s.path ? [s.path] : []); if (s.ring) { s.strokes.push(loop(s.ring.o, s.ring.mi)); if (s.ring.signs) s.inner = loop(s.ring.o, s.ring.mi * 0.78); } if (s.poly) s.strokes.push(s.poly.concat([s.poly[0]]));
      const all = s.strokes.flat(); s.box = s.view || [[Math.min(...all.map((q) => q[0])), Math.min(...all.map((q) => q[1]))], [Math.max(...all.map((q) => q[0])), Math.max(...all.map((q) => q[1]))]];
      return s;
  };
  function load(D) { S = D.map(ready); t0 = performance.now(); light(); if (window.Coins) Coins.join(map, { star, begin }); }
  /* The ferryman's star (js/coins.js). It isn't here at all until somebody has found the five coins. first: the coin is turning over now, so the map goes to it and waits */
  let slow = false;
  function star(first) { if (!by("ferryman")) S.push(ready(Coins.star())); if (!first) return; slow = true; open("ferryman", -1, true); from = performance.now() + 1e9; }
  function begin() { from = performance.now(); const shown = () => { if (!document.body.classList.contains("star-rising")) return; removeEventListener("pointerdown", skip, true); document.body.classList.remove("star-rising"); document.body.classList.add("star-up"); setTimeout(() => document.body.classList.remove("star-up"), 1900); slow = false; }, skip = () => { from = performance.now() - 60000; setTimeout(shown, 500); }; setTimeout(() => addEventListener("pointerdown", skip, true), 2400); setTimeout(shown, calm ? 0 : 12400); }
  const by = (id) => S.find((s) => s.id === id);
  /* one light on a shape, as something that can be read */
  function thing(s, i) {
    const [t, id, n, lon, lat, k, close] = s.on[i], r = { t, id, n, lon, lat, k, close };
    if (t === "x") { const p = s.pts.find((q) => q.id === id), q = o.place(p.near); return Object.assign(r, { pl: p.pl, short: p.x, go: "The nearest story: " + q.n, to: ["p", q.id] }); }
    const x = o.find(t, id); if (!x) return Object.assign(r, { pl: "", short: "" });
    const words = t === "p" ? x.say || (x.story || x.tag).split("\n\n")[0] : t === "h" ? x.t : x.s; let short = "";
    for (const z of words.match(/[^.!?]+[.!?]+["”’']?\s*/g) || [words]) { if (short && (short + z).length > 230) break; short += z; }
    return Object.assign(r, { pl: x.pl || "", tag: t === "p" ? x.tag : "", pic: x.im ? x.im.f + "_t.jpg" : x.et ? x.et.f + ".jpg" : "", im: x.im, short: short.trim(), go: "Read about it", to: [t, id] });
  }

  /* ---------- the card ---------- */
  const AR = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? "M15 4.5 7.5 12l7.5 7.5" : "M9 4.5l7.5 7.5L9 19.5") + '"/></svg>';
  const bar = (to, name, n, a, b) => '<div class="g-bar"><button type="button" class="g-to" data-g="' + to + '" aria-label="Back to ' + esc(name) + '"><i aria-hidden="true">&larr;</i><span>' + esc(name) + '</span></button><span class="g-ar"><button type="button" data-g="prev" aria-label="' + a + '">' + AR(-1) + "</button><small>" + n + '</small><button type="button" data-g="next" aria-label="' + b + '">' + AR(1) + "</button></span></div>";
  function onIt(s) {
    const row = (x, i) => { const y = thing(s, i); return '<li><button type="button" class="row" data-s="' + i + '">' + (y.pic ? '<span class="ph"><img loading="lazy" src="img/' + y.pic + '"' + (y.im ? o.crop(y.im) : "") + ' alt=""></span>' : "") + "<span><b>" + esc(y.n) + '</b><span class="pl">' + esc(y.pl) + '</span><span class="tg">' + esc(y.tag || y.short) + "</span></span></button></li>"; };
    const list = (c) => s.on.map((x, i) => (x[6] === c ? row(x, i) : "")).join(""), on = list(0), near = list(1);
    return (on ? "<h3>" + (/church/i.test(s.n) ? "The churches" : "Places on the " + ((/triangle|zodiac|circle|serpent|arc\b/i.exec(s.n) || ["map"])[0].toLowerCase())) + "</h3><ul class=\"rows onl\">" + on + "</ul>" : "") + (near ? "<h3>Places nearby</h3><ul class=\"rows onl\">" + near + "</ul>" : "");
  }
  /* the card when it's low, just above the bar: its name, who saw it or where it is, and the arrows. css/shapes.css shows this or the rest of the heading, never both */
  const lowly = (n, sub, a, b) => '<div class="g-low"><span><b>' + esc(n) + "</b><small>" + esc(sub) + '</small></span><span class="cd-step"><button type="button" data-g="prev" aria-label="' + a + '">' + AR(-1) + '</button><button type="button" data-g="next" aria-label="' + b + '">' + AR(1) + "</button></span></div>";
  /* i: which light on it, or -1 for the shape itself. It says what is open in the address, so that it can be sent to somebody or come back to */
  function open(id, i, quick) {
    const s = by(id); if (!s) return false; const keep = o.low(), fresh = !cur || cur.id !== id || back; if (typeof i === "string") i = s.on.findIndex((x) => x[1] === i); if (!(i >= 0)) i = -1;
    o.view(s.id); cur = s; spot = i; back = false; if (fresh) { from = performance.now(); if (i >= 0 || quick) from -= 9000; }
    history.replaceState(null, "", "#g-" + s.id + (i >= 0 ? "/" + s.on[i][1] : "")); head.className = "sh-head geo";
    if (i >= 0) {
      const x = thing(s, i), n = s.on.length;
      head.innerHTML = lowly(x.n, x.pl || s.n, "The place before", "The next place") + bar("shape", s.n, i + 1 + " of " + n, "The place before", "The next place") + '<div class="g-sp' + (x.pic ? "" : " no") + '">' + (x.pic ? '<img src="img/' + x.pic + '"' + (x.im ? o.crop(x.im) : "") + ' alt="">' : "") + "<div><b>" + esc(x.n) + "</b><small>" + esc(x.pl) + "</small>" + (x.tag ? '<p class="g-tag">' + esc(x.tag) + "</p>" : "") + '</div></div><p class="g-sh">' + esc(x.short) + "</p>" + (x.to ? '<div class="g-ft"><button type="button" class="g-go' + (x.t === "x" ? " far" : "") + '" data-g="read">' + esc(x.go) + "</button></div>" : "");
      body.innerHTML = '<div class="detail">' + onIt(s) + "</div>";
    } else {
      const L = lowly(s.n, s.star ? "Found by you" : "Seen by " + s.who + " " + s.when, "The shape before", "The next shape"); if (s.star) head.innerHTML = L + bar(...(o.sent && o.sent() ? ["sent", o.sent().n] : ["all", "All the shapes"]), S.indexOf(s) + 1 + " of " + S.length, "The shape before", "The next shape") + '<b class="g-n">' + esc(s.n) + '</b><p class="g-st">' + esc(s.story[0]) + '</p><div class="g-ft"><button type="button" class="g-go" data-g="tale">' + esc(s.go) + "</button></div>";
      else head.innerHTML = L + bar(...(o.sent && o.sent() ? ["sent", o.sent().n] : ["all", "All the shapes"]), S.indexOf(s) + 1 + " of " + S.length, "The shape before", "The next shape") + '<b class="g-n">' + esc(s.n) + "</b><small>Seen by " + esc(s.who) + " " + esc(s.when) + '</small><p class="g-tag">' + esc(s.tag) + '</p><div class="g-ft"><button type="button" class="g-lk" data-g="more"><span class="g-op">Read about it</span><span class="g-cl">Close</span></button></div>';
      body.innerHTML = s.star ? '<div class="detail">' + onIt(s) + "</div>" : '<div class="detail">' + s.story.map((t) => "<p>" + esc(t) + "</p>").join("") + onIt(s) + "<h3>Read more</h3><ul class=\"links\">" + s.src.map((x) => "<li>" + (x[1] ? '<a href="' + esc(x[1]) + '" rel="noopener">' + esc(x[0]) + "</a>" : esc(x[0])) + "</li>").join("") + "</ul></div>";
    }
    body.scrollTop = 0; o.snap(wide() ? "half" : keep ? "slim" : "card"); if (!keep || spot < 0) fly(quick ? 0 : 1100); else if (!o.inView([s.on[spot][3], s.on[spot][4]])) map.easeTo({ center: [s.on[spot][3], s.on[spot][4]], duration: 600 }); light(); return true;
  }
  function press(e) {
    const g = e.target.closest("[data-g]"), r = e.target.closest("[data-s]"); if (!cur) return;
    if (r) return void open(cur.id, +r.dataset.s); if (!g) return; const n = cur.on.length, k = g.dataset.g, d = k === "prev" ? -1 : 1;
    if (k === "sent") { const q = o.sent(); if (q) q.go(); else all(); } else if (k === "all") all(); else if (k === "shape") open(cur.id); else if (k === "more") o.snap(o.snapped() === "full" ? "card" : "full");
    else if (k === "tale" && cur.to[0] === "u") location.href = cur.to[1];
    else if (k === "tale") { back = true; o.read(cur.to, "#g-" + cur.id, []); }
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
  /* the card has been brought up again: go back to it if it's out of sight */
  function backTo() { if (!cur) return; if (spot >= 0) { if (!o.inView([cur.on[spot][3], cur.on[spot][4]])) fly(600); return; } const v = map.getBounds(), b = cur.box; if (b[1][0] < v.getWest() || b[0][0] > v.getEast() || b[1][1] < v.getSouth() || b[0][1] > v.getNorth()) fly(600); }
  /* anything else has been opened */
  function off(keep) { head.className = "sh-head"; if (!keep) { cur = null; spot = -1; back = false; } }

  /* ---------- drawing, in the same frame as the lights ---------- */
  /* one soft dab of light, made once for each colour */
  const DAB = {}, dab = (rgb) => { if (DAB[rgb]) return DAB[rgb]; const e = DAB[rgb] = document.createElement("canvas"); e.width = e.height = 48; const x = e.getContext("2d"), g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, "rgba(" + rgb + ",.9)"); g.addColorStop(0.22, "rgba(" + rgb + ",.42)"); g.addColorStop(0.55, "rgba(" + rgb + ",.12)"); g.addColorStop(1, "rgba(" + rgb + ",0)"); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return e; };
  function draw(c, P, v) {
    const now = performance.now(), one = cur && (back || v.view === "shape") ? cur : null; HIT = []; if (!S.length || !(v.on || one)) return;
    c.save(); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.lineCap = c.lineJoin = "round";
    /* A line is a thread of light like a ley's, and not a drawn one (James, 28 December 2026: "a bit too vector"). There's mist along it, laid on in soft dabs, and a fine thread inside that comes and goes. The bright places move slowly, and a spark goes along it now and then.
       u: how much of it has come up yet. how: [strength of the mist, how wide, strength of the thread, how wide]. h: a number of its own, so that no two are bright in the same place */
    const sec = calm ? 0 : now / 1000, TAU = Math.PI * 2;
    const lit = (d, h) => { const a = 0.5 + 0.5 * Math.sin(TAU * d * 3 - sec * 0.42 + h * 5) * Math.sin(TAU * d * 2 + sec * 0.19 + h * 9), b = 0.5 + 0.5 * Math.sin(TAU * d * 11 + sec * 0.31 + h * 3); return 0.07 + 0.93 * a * a * (0.6 + 0.4 * b) * 1.25; };
    const line = (Q, u, [fog, wide, thread, w], h, rgb) => {
      if (u <= 0) return; const D = [0]; for (let i = 1; i < Q.length; i++) D.push(D[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const L = D[D.length - 1]; if (!L) return;
      const shut = Math.hypot(Q[0][0] - Q[Q.length - 1][0], Q[0][1] - Q[Q.length - 1][1]) < 1, puff = dab(rgb || WHITE), M = 34, ends = (d) => (shut ? 1 : Math.min(1, 0.25 + Math.min(d, 1 - d) * 9)); c.globalCompositeOperation = "lighter"; c.lineCap = "butt";
      for (let i = 1; i < Q.length; i++) {
        const a = Q[i - 1], b = Q[i], n = D[i] - D[i - 1]; if (!n || D[i - 1] >= L * u) continue; let p = 0, q = Math.min(1, (L * u - D[i - 1]) / n), out = false; const dx = b[0] - a[0], dy = b[1] - a[1];
        /* only what's on the screen: from close to, a side of the big triangle is thousands of screens long */
        for (const [k, m] of [[-dx, a[0] + M], [dx, v.W + M - a[0]], [-dy, a[1] + M], [dy, v.H + M - a[1]]]) { if (!k) { if (m < 0) out = true; } else if (k < 0) p = Math.max(p, m / k); else q = Math.min(q, m / k); } if (out || p >= q) continue;
        const at = (z) => (D[i - 1] + n * z) / L, X = (z) => a[0] + dx * z, Y = (z) => a[1] + dy * z, seen = n * (q - p), soft = (z) => lit(at(z), h) * ends(at(z));
        const step = wide * 0.55; for (let o = (Math.ceil((D[i - 1] + n * p) / step) * step - D[i - 1]) / n; o < q; o += step / n) { const g = soft(o), r = wide * (0.7 + 1.1 * g); c.globalAlpha = Math.min(1, fog * g); c.drawImage(puff, X(o) - r, Y(o) - r, r * 2, r * 2); }
        c.globalAlpha = 1; let ink; if (seen < 26) ink = "rgba(" + (rgb || WHITE) + "," + thread * soft((p + q) / 2) + ")"; else { ink = c.createLinearGradient(X(p), Y(p), X(q), Y(q)); const N = Math.min(28, Math.ceil(seen / 22)); for (let j = 0; j <= N; j++) ink.addColorStop(j / N, "rgba(" + (rgb || WHITE) + "," + thread * soft(p + (q - p) * j / N) + ")"); }
        c.strokeStyle = ink; c.beginPath(); c.moveTo(X(p), Y(p)); c.lineTo(X(q), Y(q)); for (const [m, a] of [[5, 0.12], [2.6, 0.24], [0.9, 0.62]]) { c.globalAlpha = a; c.lineWidth = w * m; c.stroke(); } c.globalAlpha = 1;
      }
      /* the spark: at the front while the line is coming up, and then one that goes round every so often */
      const z = u < 1 ? u : calm || fog < 0.2 ? -1 : ((sec / 19 + h * 0.37) % 1) * 1.7; if (z >= 0 && z <= 1) for (let k = 0; k < 9; k++) { const d = (z - k * 0.006) * L; if (d < 0) break; let i = 1; while (i < D.length - 1 && D[i] < d) i++; const e = (d - D[i - 1]) / (D[i] - D[i - 1] || 1), x = Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * e, y = Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * e, r = (k ? 6 : 10) - k * 0.4; if (x < -20 || y < -20 || x > v.W + 20 || y > v.H + 20) continue; c.globalAlpha = (1 - k / 9) * 0.75 * (u < 1 ? 1 : Math.sin(Math.PI * z)); c.drawImage(puff, x - r, y - r, r * 2, r * 2); }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    };
    /* a ring with no edge to it */
    const halo = (q, r, rgb, a, w) => { const g = c.createRadialGradient(q[0], q[1], Math.max(0, r - w), q[0], q[1], r + w); g.addColorStop(0, "rgba(" + rgb + ",0)"); g.addColorStop(0.5, "rgba(" + rgb + "," + a + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)"); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], r + w, 0, 7); c.fill(); };
    const glow = (q, r, rgb, a) => { const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, "rgba(" + rgb + "," + a + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)"); c.fillStyle = g; c.fillRect(q[0] - r, q[1] - r, r * 2, r * 2); };
    const signs = (s, u, a) => { const R = s.ring; line(s.inner.map(P1), u, [a * 0.12, 5, a, 1], 4.1); for (let i = 0; i < 12; i++) { const g = (i / 12) * Math.PI * 2 + 0.26; line([P1(at(R.o, R.mi * 0.78, g)), P1(at(R.o, R.mi, g))], u >= 1 ? 1 : 0, [a * 0.1, 4, a * 0.8, 1], i * 0.7); } }, P1 = (q) => P(q[0], q[1]);
    /* the ferryman's star: a line at a time, from the first place that was found, and never lifted. Then a light leaves each of the five for the middle, and the sea lights up */
    const five = (s, k) => {
      const e = calm ? 99 : ((now - from) / 1000) * (slow ? 1 : 2.2), Q = s.pts.map((p) => P(p.lon, p.lat)), m = P(s.mid[0], s.mid[1]), go = ez((e - 8) / 2.8), lit = ez((e - 10.3) / 1.6), puff = dab(BRASS), blob = (q, r, img, a) => { if (a <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(img, q[0] - r, q[1] - r, r * 2, r * 2); c.globalAlpha = 1; };
      s.strokes.forEach((l, i) => line(l.map(P1), ez((e - 1 - i * 1.32) / 1.3), [0.44 * k, 12, k, 1.3], i * 1.3 + 0.4, BRASS)); c.globalCompositeOperation = "lighter";
      Q.forEach((q, i) => { const u = ez((e - 0.2 - i * 0.14) / 0.9); blob(q, 26 + (calm ? 0 : 2 * Math.sin(sec * 1.6 + i)), puff, 0.8 * u * k * (1 - 0.4 * go)); blob(q, 7, dab("255,246,220"), u * k); if (spot === i) halo(q, 15, "255,207,135", 0.95, 3); });
      if (go > 0 && go < 1) Q.forEach((q) => { for (let j = 0; j < 9; j++) { const z = ez(Math.max(0, (e - 8) / 2.8 - j * 0.024)); blob([q[0] + (m[0] - q[0]) * z, q[1] + (m[1] - q[1]) * z], 14 - j, dab("255,236,196"), (1 - j / 9) * 0.95 * Math.min(1, (1 - go) * 6)); } });
      if (lit > 0) { const sea = dab("110,214,226"); blob(m, 58 + (calm ? 0 : 5 * Math.sin(sec * 0.9)), sea, 0.75 * lit * k); blob(m, 10, dab("226,255,252"), 0.85 * lit * k); if (!calm) for (let j = 0; j < 3; j++) { const z = (sec / 5 + j / 3) % 1; halo(m, 8 + z * 46, "140,222,230", (1 - z) * 0.3 * Math.min(1, z * 5) * lit * k, 3.5); } }
      c.globalCompositeOperation = "source-over";
    };
    if (!one) {
      /* all of them at once. With everything else on the map they're faint from far out and come up as you go closer, and tapping the button brings them straight up (James, 28 December 2026), as the coloured lights do */
      const up = v.only || v.picked ? 1 : 0.2 + 0.8 * Math.max(0, Math.min(1, (map.getZoom() - 5.9) / 1.5));
      S.forEach((s, i) => { const u = calm ? 1 : ez((now - t0 - 300 - i * 260) / 1900), k = up, Q = s.strokes.map((l) => l.map(P1)); Q.forEach((l) => line(l, u, [0.36 * k, 9, k, 1.1], i * 1.3 + 0.4, s.star && BRASS)); if (s.inner) signs(s, u, 0.35 * k); const X = Q.flat(), x = X.map((q) => q[0]), y = X.map((q) => q[1]), b = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)], m = Math.max(b[2] - b[0], b[3] - b[1]) < 34 ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : null; if (m) { glow(m, 17, WHITE, 0.5 * u * k); halo(m, 8.5 + (calm ? 0 : 0.7 * Math.sin(now / 900 + i * 2)), WHITE, 0.62 * u * k, 3.2); } HIT.push([s, Q, m]); });
    } else {
      const s = one, u = calm ? 1 : ez((now - from - 700) / 2400), w = calm ? 1 : ez((now - from - 2300) / 1000), k = back && v.view !== "shape" ? 0.45 : 1; c.globalAlpha = 1;
      const full = [0.42 * k, 13, k, 1.5], thin = [0.28 * k, 9, 0.8 * k, 1.1], n = S.indexOf(s) * 1.3 + 0.4;
      if (s.star) { five(s, k); c.restore(); return; }
      if (s.poly) { const T = s.poly.concat([s.poly[0]]).map(P1); (s.lines || []).forEach((l, i) => line(l.map(P1), u, thin, n + i)); const X = T.slice(1).map((q) => q[0]), Y = T.slice(1).map((q) => q[1]), mid = [X.reduce((a, b) => a + b) / X.length, Y.reduce((a, b) => a + b) / Y.length], R = Math.max(...T.map((q) => Math.hypot(q[0] - mid[0], q[1] - mid[1]))) || 1, air = c.createRadialGradient(mid[0], mid[1], 0, mid[0], mid[1], R), b = (0.17 + 0.03 * Math.sin(sec * 0.7)) * w * k; air.addColorStop(0, "rgba(" + WHITE + "," + b + ")"); air.addColorStop(0.5, "rgba(" + WHITE + "," + b * 0.4 + ")"); air.addColorStop(1, "rgba(" + WHITE + ",0)"); c.fillStyle = air; c.beginPath(); T.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.fill(); line(T, w, full, n); } else s.strokes.forEach((l) => line(l.map(P1), u, full, n));
      if (s.inner) signs(s, u, 0.6 * k);
      if (s.ring && s.ring.spokes) { const m = P1(s.ring.o); s.pts.forEach((p) => line([m, P(p.lon, p.lat)], u >= 1 ? 1 : 0, [0.05 * k, 5, 0.34 * k, 1], p.lat)); }
      if (k < 1) { c.restore(); return; }
      s.pts.forEach((p) => { const q = P(p.lon, p.lat); glow(q, 13, WHITE, 0.6 * u); c.fillStyle = "rgba(255,255,255," + u + ")"; c.beginPath(); c.arc(q[0], q[1], 2.3, 0, 7); c.fill(); });
      s.on.forEach((x, i) => { if (i === spot) return; const q = P(x[3], x[4]), rgb = COL[x[5]] || COL.x, a = w * (x[6] ? 0.75 : 1); glow(q, 15 + (calm ? 0 : 2 * Math.sin(now / 600 + i)), rgb, 0.75 * a); c.fillStyle = "rgba(" + rgb + "," + a + ")"; c.beginPath(); c.arc(q[0], q[1], 3.3, 0, 7); c.fill(); if (!x[6]) { halo(q, 6.5, WHITE, 0.55 * a, 2.4); } });
      if (spot >= 0) { const x = s.on[spot], q = P(x[3], x[4]), rgb = COL[x[5]] || COL.x, b = calm ? 1 : 1 + 0.12 * Math.sin(now / 420); glow(q, 40 * b, rgb, 0.85); c.fillStyle = "#fff"; c.beginPath(); c.arc(q[0], q[1], 5, 0, 7); c.fill(); halo(q, 14 * b, "255,207,135", 0.95, 3); }
    }
    c.restore();
  }
  /* ---------- a tap ---------- true if it was for a shape */
  const near = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
  function tap(pt) {
    const p = [pt.x, pt.y];
    if (cur && !back) { let b = -1, m = 28; cur.on.forEach((x, i) => { const q = map.project([x[3], x[4]]), d = Math.hypot(q.x - p[0], q.y - p[1]); if (d < m) { m = d; b = i; } }); if (b >= 0) open(cur.id, b); else if (!wide()) o.lower(); else if (spot >= 0) open(cur.id); else all(); return true; }
    /* the shape whose line is nearest. One that's too small to see from this high up is a ring of light, and that has the first say */
    let best = null, m = 22; for (const [s, , c] of HIT) { const d = c ? Math.hypot(p[0] - c[0], p[1] - c[1]) : 99; if (d < m) { m = d; best = s; } }
    if (!best) { m = 20; for (const [s, Q] of HIT) for (const l of Q) for (let i = 1; i < l.length; i++) { const d = near(p, l[i - 1], l[i]); if (d < m) { m = d; best = s; } } }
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
    const ul = el("ul", "rows"); L.forEach((s) => { const li = el("li"), b = el("button", "row"); b.type = "button"; b.innerHTML = '<span class="ph geo' + (s.star ? " brass" : "") + '">' + small(s) + '</span><span><b>' + esc(s.n) + '</b><span class="pl">' + (s.star ? "Found by you" : "Seen by " + esc(s.who) + " " + esc(s.when)) + '</span><span class="tg">' + esc(s.tag) + "</span></span>"; b.addEventListener("click", () => open(s.id)); li.appendChild(b); ul.appendChild(li); }); return ul;
  }
  return { load, open, back: backTo, off, draw, tap, rows, has: () => S.length, name: (h) => (by(h.slice(3).split("/")[0]) || { n: "The shape" }).n, again: () => { if (!cur || back) return; const h = o.snapped(); open(cur.id, spot, true); o.snap(h); }, stats: () => ({ cur: cur && cur.id, spot, back }) };
};
