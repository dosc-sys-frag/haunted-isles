/* The Haunted Isles: small icons on the map for the nights when something comes back. A place gets one by itself when it has a drawing in js/drawn.js
   and a day in content/calendar.json. Nothing is listed here.
   An icon shows on the map on its own night. The date in a place's story is lit on that night too, and on no other.
   To try another night, end the address in ?on=12-31 (it lasts until the tab is closed, or ?on=off). ?night=test shows every icon at once. */
window.Night = (function () {
  "use strict";
  const GLOW = "255,140,46";
  /* the drawings are a big file. On the map they're only fetched once it's up, and only on a night that has one (index.html names the file in #drawnlib) */
  let lib = null; const drawings = () => window.Drawn ? Promise.resolve() : lib || (lib = new Promise((ok, no) => { const f = document.getElementById("drawnlib"), s = document.createElement("script"); if (!f) return no(); s.src = f.href; s.onload = ok; s.onerror = () => { lib = null; s.remove(); no(); }; document.head.appendChild(s); }));
  const one = (g, id, x, y, s, px) => Drawn.icon(g, id, x, y, s, px || 1);
  /* the same icon as a picture for a page */
  function picture(id, s) { if (!window.Drawn || !Drawn.D[id]) return null; const c = document.createElement("canvas"), D = Math.min(3, devicePixelRatio || 1); c.width = c.height = s * D; c.style.width = c.style.height = s + "px"; c.setAttribute("aria-hidden", "true"); one(c.getContext("2d"), id, s * D / 2, s * D / 2, s * D); return c; }

  /* ---------- what night it is ---------- */
  let on = new URLSearchParams(location.search).get("on"); try { if (on === "off") { sessionStorage.removeItem("hi-on"); on = null; } else if (/^\d+-\d+$/.test(on || "")) sessionStorage.setItem("hi-on", on); else on = sessionStorage.getItem("hi-on"); } catch (e) { /* no storage */ }
  const now = new Date(), today = { y: now.getFullYear(), m: on ? +on.split("-")[0] : now.getMonth() + 1, d: on ? +on.split("-")[1] : now.getDate() };
  const N = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
  /* how many nights until the next one, and how to say it */
  function away(m, d) { const a = Date.UTC(today.y, today.m - 1, today.d); let b = Date.UTC(today.y, m - 1, d); if (b < a) b = Date.UTC(today.y + 1, m - 1, d); const n = Math.round((b - a) / 864e5); return { n, t: new Date(b), say: n === 0 ? "Tonight" : n === 1 ? "Tomorrow night" : (N[n] || n) + " nights from now" }; }

  /* ---------- the date in a story ---------- */
  const MON = "January February March April May June July August September October November December".split(" "), ORD = { 1: "first", 2: "second", 4: "fourth", 5: "fifth", 24: "twenty-fourth", 31: "thirty-first" };
  const ALSO = { "12-31": "New Year['’]s Eve", "12-24": "Christmas Eve", "12-25": "Christmas (?:Day|night|morning|afternoon)", "12-26": "Boxing Day", "10-31": "Hallowe['’]?en|Samhain", "11-2": "All Souls['’](?: Day| Night)?", "6-21": "midsummer|the longest day|the solstice", "12-21": "midwinter|the shortest day|the winter solstice", "6-23": "Midsummer(?:['’]s)? (?:Eve|evening)|St John['’]s Eve", "3-20": "the equinox", "9-22": "the equinox", "2-1": "St Brigid['’]s Day|Imbolc", "4-24": "St Mark['’]s Eve", "5-1": "May Day|May morning|Beltane", "7-24": "St Declan['’]s Day", "7-31": "Lughnasa", "1-17": "(?:the eve of )?(?:old )?Twelfth Night" };
  let DAYS = null; const days = () => DAYS || (DAYS = fetch("data/nights.json").then((r) => r.json()).catch(() => ({})));
  function sparks(el) { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; for (let i = 0; i < 16; i++) { const s = document.createElement("i"); s.className = "nt-spark"; s.style.cssText = "left:" + (4 + Math.random() * 92) + "%;--x:" + ((Math.random() - 0.5) * 46).toFixed(0) + "px;--y:" + (-34 - Math.random() * 62).toFixed(0) + "px;--s:" + (1.5 + Math.random() * 2.5).toFixed(1) + "px;animation-delay:" + (Math.random() * 1.5).toFixed(2) + "s;animation-duration:" + (1.5 + Math.random() * 1.6).toFixed(2) + "s"; s.addEventListener("animationend", () => s.remove()); el.appendChild(s); } }
  /* root: the words of one place, just put on the screen */
  async function page(root, id) {
    const L = ((await days())[id] || []).filter((x) => x[1] && x[0] === today.m && x[1] === today.d); if (!L.length || !root.isConnected) return; await drawings().catch(() => {}); if (!root.isConnected) return; const lit = L[0];
    for (const x of L) {
      const key = x[0] + "-" + x[1], re = new RegExp("\\b" + x[1] + "(?:st|nd|rd|th)?(?: of)? " + MON[x[0] - 1] + "|\\b" + (ORD[x[1]] || "#") + " of " + MON[x[0] - 1] + (ALSO[key] ? "|" + ALSO[key] : ""), "gi"), back = x[4] === "back";
      const P = [...root.querySelectorAll("p")].filter((p) => !p.className && !p.closest("figure,.near,.gr-facts,.ask,.links"));
      for (const p of P) { const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), T = []; while (w.nextNode()) if (!w.currentNode.parentElement.closest("a,button")) T.push(w.currentNode);
        for (const t of T) { const s = t.nodeValue; let k = 0, f = null, q; re.lastIndex = 0; while ((q = re.exec(s))) { f = f || document.createDocumentFragment(); f.append(s.slice(k, q.index)); const b = document.createElement("span"); b.className = "nt-date"; b.textContent = q[0]; if (back) b.dataset.back = "1"; f.append(b); k = q.index + q[0].length; } if (f) { f.append(s.slice(k)); t.replaceWith(f); } } }
    }
    const eye = root.querySelector(".eyebrow"), y = (lit[2].match(/\b1\d{3}\b|\b20\d\d\b/) || [])[0]; if (eye) { const h = document.createElement("div"); h.className = "nt-now"; const pic = picture(id, 40); if (pic) h.append(pic); const s = document.createElement("span"); s.textContent = lit[4] === "was" ? (y ? "On this day in " + y : "On this day") : lit[4] === "sun" ? "Today" : "Tonight"; h.append(s); eye.before(h); }
    const io = new IntersectionObserver((E) => E.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add("flare"); if (e.target.dataset.back) sparks(e.target); }), { threshold: 1, rootMargin: "0px 0px -12% 0px" }); root.querySelectorAll(".nt-date").forEach((b) => io.observe(b));
  }

  function start(map, ids) {
    const cv = document.createElement("canvas"), g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, D = Math.min(3, devicePixelRatio || 1); cv.id = "nights"; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:fixed;inset:0;z-index:1;pointer-events:none;width:100%;height:100%"; (document.getElementById("light") || document.getElementById("map")).after(cv);
    const size = () => { cv.width = innerWidth * D; cv.height = innerHeight * D; }; size(); addEventListener("resize", size); let last = 0;
    const draw = (n) => { const z = map.getZoom(), s = 20 + Math.max(0, Math.min(1, (z - 4.6) / 4)) * 18; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      ids.forEach((id, i) => { if (window.HI_SHOWN && !HI_SHOWN(id)) return; const p = map.project(AT[id]); p.y -= (s - 20) * 0.45; if (p.x < -60 || p.x > innerWidth + 60 || p.y < -60 || p.y > innerHeight + 60) return;
        /* the orange: a steady glow that swells, and a ring that goes out from it and fades, one every three seconds */
        const w = calm ? 0.3 : (n / 3000 + i * 0.17) % 1, b = 0.5 + 0.5 * Math.cos(w * Math.PI * 2), r = s * (1.2 + 0.2 * b), q = g.createRadialGradient(p.x, p.y, s * 0.35, p.x, p.y, r); q.addColorStop(0, "rgba(" + GLOW + "," + (0.8 + 0.2 * b) + ")"); q.addColorStop(0.45, "rgba(" + GLOW + "," + (0.36 + 0.18 * b) + ")"); q.addColorStop(1, "rgba(" + GLOW + ",0)"); g.fillStyle = q; g.fillRect(p.x - r, p.y - r, r * 2, r * 2);
        g.strokeStyle = "rgba(" + GLOW + "," + 0.75 * Math.pow(1 - w, 1.6) + ")"; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, s * (0.62 + 0.85 * w), 0, Math.PI * 2); g.stroke(); one(g, id, p.x, p.y, s, D); }); };
    map.on("render", () => { if (map.isMoving() || calm) draw(performance.now()); }); if (calm) { draw(0); return; } const f = (n) => { requestAnimationFrame(f); if (document.hidden || n - last < 40) return; last = n; draw(n); }; requestAnimationFrame(f);
  }
  const want = new URLSearchParams(location.search).get("night"), AT = {};
  if (document.getElementById("map")) days().then((all) => { const ids = Object.keys(all).filter((k) => (want === "test" ? all[k].some((x) => x[1]) : want ? k === want : all[k].some((x) => x[0] === today.m && x[1] === today.d))); ids.forEach((k) => { AT[k] = [all[k][0][6], all[k][0][5]]; }); if (!ids.length) return;
    const wait = () => (window.__map && window.__map.loaded() ? drawings().then(() => { const I = ids.filter((k) => Drawn.D[k]); if (I.length) start(window.__map, I); }).catch(() => setTimeout(wait, 8000)) : setTimeout(wait, 200)); wait(); });
  return { one, drawings, tile: picture, today, page, away };
})();
