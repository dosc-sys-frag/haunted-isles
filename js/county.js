/* The Haunted Isles: a county's page. The map can be looked at a part at a time, and a light on it shows its place underneath. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#comap"), svg = box.querySelector("svg"), D = JSON.parse($("#codata").textContent), B = JSON.parse(box.dataset.box), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dots = [...svg.querySelectorAll(".dt")], keep = [...svg.querySelectorAll(".dt,.tw")], esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let V = null, run = 0, part = -1; const HINT = $("#cocard").innerHTML;
  /* the part of the map to show, made the same shape as the space for it, so that nothing is cut off */
  function fit(b) { const w = b[2] - b[0], h = b[3] - b[1], a = box.clientWidth / box.clientHeight, W = Math.max(w, h * a), H = W / a; return [(b[0] + b[2] - W) / 2, (b[1] + b[3] - H) / 2, W, H]; }
  /* the lights and the names stay the same size however close the map is */
  function show(v) { V = v; svg.setAttribute("viewBox", v.map((x) => x.toFixed(3)).join(" ")); const k = v[2] / box.clientWidth * 3.5; keep.forEach((g) => g.setAttribute("transform", "translate(" + g.dataset.x + " " + g.dataset.y + ") scale(" + k.toFixed(4) + ")")); }
  function names() {
    const px = V[2] / box.clientWidth * 3.5, taken = dots.map((d) => [+d.dataset.x - 1.6 * px, +d.dataset.y - 1.6 * px, +d.dataset.x + 1.6 * px, +d.dataset.y + 1.6 * px]);
    svg.querySelectorAll(".dt.here").forEach((d) => {
      const t = d.querySelector("text"), w = t.getComputedTextLength(), x = +d.dataset.x, y = +d.dataset.y; let best = null;
      for (const [ax, ay, an] of [[2.3, 1.1, "start"], [-2.3, 1.1, "end"], [0, -2.6, "middle"], [0, 4.9, "middle"], [2, -2.2, "start"], [-2, -2.2, "end"], [2, 4.6, "start"], [-2, 4.6, "end"], [0, 8.2, "middle"], [0, -6, "middle"]]) {
        const l = x + (ax - (an === "end" ? w : an === "middle" ? w / 2 : 0)) * px, b = [l, y + (ay - 3) * px, l + w * px, y + (ay + 0.9) * px], hit = taken.reduce((n, o) => n + (b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1] ? 1 : 0), 0) + (b[0] < V[0] || b[2] > V[0] + V[2] || b[1] < V[1] || b[3] > V[1] + V[3] ? 3 : 0);
        if (!best || hit < best[0]) best = [hit, ax, ay, an, b]; if (!hit) break;
      }
      t.setAttribute("x", best[1]); t.setAttribute("y", best[2]); t.setAttribute("text-anchor", best[3]); taken.push(best[4]);
    });
    /* a town's name gives way to a place's */
    svg.querySelectorAll(".tw").forEach((g) => { const t = g.querySelector("text"), w = t.getComputedTextLength() * px, x = +g.dataset.x, y = +g.dataset.y, l = t.getAttribute("text-anchor") === "end" ? x - 1.3 * px - w : x + 1.3 * px; g.classList.toggle("off", taken.slice(dots.length).some((o) => l < o[2] && l + w > o[0] && y - 2 * px < o[3] && y + 1.6 * px > o[1])); });
  }
  function look(n) {
    part = n; const to = fit(B[n + 1]), from = V, t0 = performance.now(), me = ++run; box.classList.toggle("in", n >= 0); dots.forEach((d) => d.classList.toggle("here", +d.dataset.g === n)); const on = svg.querySelector(".dt.on"); if (on && n >= 0 && +on.dataset.g !== n) { on.classList.remove("on"); $("#cocard").innerHTML = HINT; }
    document.querySelectorAll("#cochips button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.g === n));
    if (!from || calm) { show(to); names(); return; }
    (function go(t) { if (me !== run) return; const k = Math.min(1, Math.max(0, (t - t0) / 900)), q = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; show(from.map((x, i) => x + (to[i] - x) * q)); if (k < 1) requestAnimationFrame(go); else names(); })(t0);
  }
  function pick(id) { const p = D[id]; dots.forEach((d) => d.classList.toggle("on", d.dataset.id === id)); $("#cocard").innerHTML = '<a href="places/' + p[5] + '/" data-p="' + id + '"><img src="img/' + p[3] + '_t.jpg" alt=""' + (p[4] ? ' style="object-position:' + p[4] + '"' : "") + "><span><b>" + esc(p[0]) + "</b><small>" + esc(p[1]) + "</small><span>" + esc(p[2]) + "</span></span></a>"; }
  $("#cochips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; look(+b.dataset.g); const r = $("#cochips"); r.scrollTo({ left: b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" }); });
  /* lights can be very close together, so a tap takes the nearest one to it. From the whole county, a crowded part comes nearer first */
  svg.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
    if (!e.detail) { const d = e.target.closest(".dt"); if (d) pick(d.dataset.id); return; }
    const r = svg.getBoundingClientRect(), x = V[0] + (e.clientX - r.left) / r.width * V[2], y = V[1] + (e.clientY - r.top) / r.height * V[3], u = V[2] / r.width, N = dots.map((d) => [Math.hypot(d.dataset.x - x, d.dataset.y - y) / u, d]).sort((a, b) => a[0] - b[0]);
    if (N[0][0] > 34) return; if (part < 0 && N[2] && N[2][0] < 26) { look(+N[0][1].dataset.g); return; } pick(N[0][1].dataset.id);
  });
  /* the day out, put on a road trip */
  document.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-from]"); if (!a) return; e.preventDefault(); if (a.busy) return; a.busy = true;
    try { const [G, TR] = await Promise.all([Get("data/guide.json"), Get("data/trails.json")]), by = Object.fromEntries((await Trips.world(G)).map((p) => [p.id, p])), t = TR.find((x) => x.id === a.dataset.from); Trips.choose({ ids: t.stops.filter((x) => by[x]), n: t.n, by: (x) => by[x] }); } catch (x) { location.href = a.href; } a.busy = false;
  });
  let w = 0; addEventListener("resize", () => { if (box.clientWidth === w) return; w = box.clientWidth; V = null; look(part); }); w = box.clientWidth; show(fit(B[0])); if (document.fonts) document.fonts.ready.then(() => { if (part >= 0) names(); });
  if (window.Reels) Reels();
})();
