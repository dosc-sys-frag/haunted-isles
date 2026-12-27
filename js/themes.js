/* The Haunted Isles: finding a theme, from a list or on a map. The list is written into the page (tools/themes.py) and drawn again here once somebody has said where they are or what they're after. On a phone it's one or the other. On a computer both are there, and the list does the naming. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), wide = matchMedia("(min-width:900px)"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const G = await Get("data/guide.json"), by = Object.fromEntries(G.places.map((p) => [p.id, p])), TH = await Themes(by), { T, esc } = TH;
  const st = { q: "", at: null, on: new Set(), v: "list" }; let shown = [], word = false, note = "", no = 0, sel = null, map = null, making = null, thread = null, cv = null;
  /* what was chosen is remembered for the visit, so that coming back from a theme finds the same list */
  const K = "hi-themes", keep = () => { try { sessionStorage.setItem(K, JSON.stringify({ q: st.q, at: st.at, on: [...st.on], v: st.v })); } catch (e) {} };
  { const nav = (performance.getEntriesByType("navigation")[0] || {}).type; if (nav === "back_forward" || nav === "reload") try { const w = JSON.parse(sessionStorage.getItem(K)); if (w) { st.q = w.q; st.at = w.at; st.on = new Set(w.on); st.v = w.v; $("#fq").value = st.q; } } catch (e) {} }
  const mapOn = () => wide.matches || st.v === "map";

  async function draw() {
    const mine = ++no; let L = T.filter((t) => [...st.on].every((f) => (f === "bed" ? t.bed : (t.tags || []).includes(f)))), at = st.at; word = false; note = note && !at ? note : "";
    if (st.q) {
      const W = st.q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => new RegExp("(^|[^a-z0-9])" + w.replace(/[^a-z0-9]/g, ".?"))), all = (s) => W.every((w) => w.test(s.toLowerCase())), town = await Panel.town(st.q, false); if (mine !== no) return;
      const N = L.filter((t) => all(t.n)), M = L.filter((t) => !N.includes(t) && (all(t.line) || t.P.some((p) => all(p.n + " " + p.pl))));
      if (town) at = town; else if (N.length || M.length) { L = N.concat(M); word = true; } else { const t2 = await Panel.town(st.q, true); if (mine !== no) return; if (t2) at = t2; else { L = []; note = "Nothing matches. Try a town, or another word."; } }
    }
    const s = TH.sort(L, at), rows = (A) => (A.length ? '<ul class="th-rows">' + A.map((t) => TH.row(t, at && s.D.get(t), at)).join("") + "</ul>" : ""), head = (h, A) => (A.length ? '<h2 class="gh">' + h + "</h2>" + rows(A) : "");
    const you = at && (at.n === "you" ? "you" : at.n); shown = word ? L : s.near.concat(s.wide, s.far);
    $("#fnote").textContent = note || (word ? L.length + (L.length === 1 ? " theme" : " themes") : at ? (s.near.length ? s.near.length + " near " + you : "None close to " + (you === "you" ? "you" : you) + " yet") : L.length + (L.length === 1 ? " theme" : " themes"));
    $("#flist").innerHTML = word ? rows(L) : at ? rows(s.near) + head("All over the country", s.wide) + head("Further away", s.far) : head("Close together", s.near) + head("All over the country", s.wide);
    document.querySelectorAll("#fch button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === "near" ? !!st.at && !st.q : st.on.has(b.dataset.f)));
    document.querySelectorAll("#seg button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === st.v)); document.body.classList.toggle("fmapping", st.v === "map" && !wide.matches); keep(); if (mapOn()) plot();
  }

  /* ---------- the map. Every theme that can be done together is a faint pink line. The one that's chosen is bright, and a theme that's all over the country shows its places when it's chosen */
  async function plot() {
    if (!making) making = (async () => {
      const [style] = await Promise.all([TripMap.style(), TripMap.load()]); const m = new maplibregl.Map({ container: "fm", style, bounds: [[-10.6, 49.9], [1.9, 59.2]], fitBoundsOptions: { padding: 20 }, minZoom: 3.6, maxZoom: 13, fadeDuration: 0, dragRotate: false, pitchWithRotate: false, touchPitch: false, attributionControl: { compact: true } }); m.touchZoomRotate.disableRotation();
      await new Promise((ok) => m.once("load", ok)); map = m; cv = document.createElement("canvas"); cv.className = "tp-thread"; $("#fm").appendChild(cv); m.on("move", faint); m.on("resize", faint);
      thread = Threads($("#fm"), () => (sel ? sel.P.map((p) => map.project([p.lon, p.lat])) : []), m, null, { pink: true, dots: true, get plain() { return !(sel && sel.order); } });
      m.on("click", (e) => { const t = under(e.point); if (t) choose(t, true); }); m.on("mousemove", (e) => { m.getCanvas().style.cursor = under(e.point) ? "pointer" : ""; }); new ResizeObserver(() => { m.resize(); faint(); thread(); }).observe($("#fm"));
    })().catch(() => { making = null; $("#fmap").classList.add("lost"); });
    await making; if (!map || !mapOn()) return; map.resize(); if (!shown.includes(sel)) sel = null; if (!sel && shown[0]) choose(shown[0], true); else { mark(); fit(); faint(); }
  }
  const lines = () => shown.filter((t) => t.near), at = (t) => t.P.map((p) => map.project([p.lon, p.lat]));
  function faint() {
    if (!map) return; const W = cv.parentNode.clientWidth, H = cv.parentNode.clientHeight, D = Math.min(2, devicePixelRatio || 1), c = cv.getContext("2d"); if (cv.width !== W * D || cv.height !== H * D) { cv.width = W * D; cv.height = H * D; } c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = "round";
    for (const t of lines()) { if (t === sel) continue; const Q = at(t); if (t.order) for (const [w, a] of [[9, 0.07], [4, 0.12], [1.3, 0.5]]) { c.strokeStyle = "rgba(255,110,150," + a + ")"; c.lineWidth = w; c.beginPath(); Q.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); } for (const q of Q) { c.fillStyle = "rgba(255,150,180,.18)"; c.beginPath(); c.arc(q.x, q.y, 7, 0, 7); c.fill(); c.fillStyle = "rgba(255,170,195,.62)"; c.beginPath(); c.arc(q.x, q.y, 2.6, 0, 7); c.fill(); } }
  }
  /* what's under a finger. Where two cross, the shorter one, because the longer one can be tapped somewhere else */
  function under(p) {
    const seg = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a.x + dx * u - p.x, a.y + dy * u - p.y); };
    return lines().map((t) => { const Q = at(t); let d = Math.min(...Q.map((q) => Math.hypot(q.x - p.x, q.y - p.y))); if (t.order) for (let i = 1; i < Q.length; i++) d = Math.min(d, seg(Q[i - 1], Q[i])); return [t, d, Trips.total(t.P)]; }).filter((x) => x[1] < 22).sort((a, b) => (Math.abs(a[1] - b[1]) < 14 ? a[2] - b[2] : a[1] - b[1])).map((x) => x[0])[0];
  }
  const cards = () => [...document.querySelectorAll("#flist li[data-th]")], li = (t) => cards().find((x) => x.dataset.th === t.id);
  const mark = () => cards().forEach((x) => x.classList.toggle("sel", !!sel && x.dataset.th === sel.id));
  function fit() { if (!sel || !map) return; const b = new maplibregl.LngLatBounds(); sel.P.forEach((p) => b.extend([p.lon, p.lat])); map.fitBounds(b, { padding: wide.matches ? 70 : { top: 40, left: 44, right: 44, bottom: 190 }, maxZoom: 11, duration: calm ? 0 : 800 }); }
  let ours = 0;
  function choose(t, bring) { if (t === sel) { if (bring) show(t); return; } sel = t; mark(); faint(); if (thread) thread(); fit(); if (bring) show(t); }
  function show(t) { const x = li(t); if (!x) return; if (wide.matches) { const r = x.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) x.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); } else { ours = Date.now() + 700; const box = $("#flist"); box.scrollTo({ left: x.offsetLeft - (box.clientWidth - x.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" }); } }
  /* a phone's cards are swiped, and the one in the middle is the one on the map */
  let t0 = 0; $("#flist").addEventListener("scroll", () => { if (wide.matches || st.v !== "map" || Date.now() < ours) return; clearTimeout(t0); t0 = setTimeout(() => { const m = $("#flist").getBoundingClientRect(), mid = m.left + m.width / 2, x = cards().sort((a, b) => { const f = (y) => { const r = y.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - mid); }; return f(a) - f(b); })[0]; const t = x && T.find((y) => y.id === x.dataset.th); if (t) choose(t); }, 110); }, { passive: true });
  let hov = 0; $("#flist").addEventListener("mouseover", (e) => { if (!wide.matches) return; const x = e.target.closest("li[data-th]"); clearTimeout(hov); if (x) hov = setTimeout(() => { const t = T.find((y) => y.id === x.dataset.th); if (t) choose(t); }, 180); }); $("#flist").addEventListener("mouseout", () => clearTimeout(hov));
  $("#flist").addEventListener("focusin", (e) => { const x = wide.matches && e.target.closest("li[data-th]"), t = x && T.find((y) => y.id === x.dataset.th); if (t) choose(t); });

  /* ---------- choosing ---------- */
  let wait = 0; $("#fq").addEventListener("input", (e) => { st.q = e.target.value.trim(); note = ""; clearTimeout(wait); wait = setTimeout(draw, 160); }); $("#ff").addEventListener("submit", (e) => { e.preventDefault(); $("#fq").blur(); draw(); });
  async function me() { note = ""; $("#fnote").textContent = "Looking for where you are."; try { st.at = await Panel.me(); st.q = $("#fq").value = ""; } catch (m) { note = m; } draw(); }
  $("#fch").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const f = b.dataset.f; if (f === "near") { if (st.at && !st.q) { st.at = null; draw(); } else me(); return; } if (st.on.has(f)) st.on.delete(f); else st.on.add(f); draw(); });
  $("#seg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; st.v = b.dataset.v; scrollTo({ top: 0, behavior: "instant" }); draw(); }); wide.addEventListener("change", draw);
  if (location.hash === "#near") { history.replaceState(null, "", location.pathname); me(); } else draw();
})();
