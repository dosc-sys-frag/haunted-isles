/* The Haunted Isles: the year as a wheel, at the top of the calendar. Every night that has something is a light on the ring. Turn it, and the
   night at the top comes up in the middle: its moon, as it will really be, and what comes back rising in front of it.
   It is made from the list already on the page. Without this file the list is all there is, and it still works. */
(function () {
  "use strict";
  const box = document.getElementById("year"); if (!box || !window.Night) return;
  const TAU = Math.PI * 2, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (x) => { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); };
  const LEN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MON = "January February March April May June July August September October November December".split(" "), START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
  const at = (m, d) => (START[m - 1] + d - 0.5) / 366 * TAU, COL = { back: "255,150,60", sun: "226,200,96", was: "150,220,210" };
  /* the nights, from the list below */
  const by = {}; document.querySelectorAll("#months .month").forEach((s) => s.querySelectorAll("li").forEach((li) => { const d = +li.dataset.d, m = +s.dataset.m; if (!d) return; const k = m + "-" + d; (by[k] = by[k] || { m, d, a: at(m, d), li: [] }).li.push(li); }));
  const L = Object.values(by).sort((a, b) => a.a - b.a); if (!L.length) return;
  L.forEach((x) => { x.kind = ["back", "sun", "was"].find((k) => x.li.some((l) => l.dataset.k === k)); x.icons = [...new Set(x.li.map((l) => l.querySelector("a").dataset.p).filter((p) => Night.ICON[p]))]; });
  box.innerHTML = '<div class="yw" aria-hidden="true"><canvas class="yc"></canvas><div class="yt"><b></b><span></span></div></div><div class="yb"><button type="button" data-g="-1">&larr; Earlier</button><button type="button" data-g="1">Later &rarr;</button></div><ul class="cal" aria-live="polite"></ul>'; box.hidden = false;
  const w = box.querySelector(".yw"), cv = w.querySelector("canvas"), g = cv.getContext("2d"), yt = w.querySelector(".yt"), ul = box.querySelector("ul");
  let S = 0, D = 1; const size = () => { D = Math.min(3, devicePixelRatio || 1); S = w.clientWidth; cv.width = cv.height = S * D; dirty(); };

  /* the real moon: how far through its month it is at ten that night. 0 new, 0.5 full */
  const phase = (t) => { const x = ((t.getTime() + 22 * 36e5 - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1; return x < 0 ? x + 1 : x; };
  const moonName = (p) => p < 0.03 || p > 0.97 ? "No moon" : p < 0.22 ? "A thin new moon" : p < 0.28 ? "Half a moon" : p < 0.47 ? "Nearly a full moon" : p < 0.53 ? "A full moon" : p < 0.72 ? "Just past full" : p < 0.78 ? "Half a moon" : "The last of the moon";
  const SEAS = [[-0.34, -0.38, 0.3, 0.24, 0.3], [-0.58, 0.02, 0.2, 0.36, 0.1], [-0.42, 0.34, 0.2, 0.17, 0.4], [-0.12, 0.42, 0.17, 0.12, 0], [0.12, -0.36, 0.21, 0.18, 0.5], [0.34, -0.16, 0.24, 0.19, 0.6], [0.56, 0.1, 0.15, 0.2, -0.4], [0.42, 0.22, 0.12, 0.13, 0], [0.7, -0.3, 0.12, 0.1, 0.3], [-0.1, -0.12, 0.16, 0.1, 0.6]];
  function moon(x, y, r, p) {
    const lit = (1 - Math.cos(p * TAU)) / 2, q = g.createRadialGradient(x, y, r * 0.8, x, y, r * 2.1); q.addColorStop(0, "rgba(214,232,226," + 0.34 * lit + ")"); q.addColorStop(1, "rgba(214,232,226,0)"); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 2.1, 0, TAU); g.fill();
    g.fillStyle = "#141d1c"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    if (lit > 0.004) { g.save(); g.beginPath(); const right = p < 0.5, c = Math.cos(p * TAU); g.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !right); g.ellipse(x, y, Math.abs(c) * r, r, 0, Math.PI / 2, -Math.PI / 2, right ? c > 0 : c < 0); g.closePath(); g.clip();
      g.fillStyle = "#d3ddd4"; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = "rgba(120,142,138,.4)"; g.beginPath(); for (const [a, b, u, v, t] of SEAS) { g.moveTo(x + a * r + u * r * Math.cos(t), y + b * r + u * r * Math.sin(t)); g.ellipse(x + a * r, y + b * r, u * r, v * r, t, 0, TAU); } g.fill(); g.fillStyle = "rgba(255,255,250,.5)"; g.beginPath(); g.arc(x + 0.12 * r, y + 0.68 * r, r * 0.07, 0, TAU); g.arc(x - 0.36 * r, y + 0.06 * r, r * 0.045, 0, TAU); g.fill(); g.restore(); }
    g.strokeStyle = "rgba(201,236,231,.2)"; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  }
  /* the ghost from the favicon, for a return that has no icon of its own */
  const GHOST = [new Path2D("M12 53C13 45 13 38 13 28C13 15 21 7 32 7S51 15 51 28C51 38 51 45 54 55C49 57 46 52 43 51C40 50 39 57 34.500 57S30 51 26.500 51S22 57 18 56S14 54 12 53Z"), new Path2D("M20.700 27a4.300 6 0 1 0 8.600 0a4.300 6 0 1 0-8.600 0ZM35.200 27a4.300 6 0 1 0 8.600 0a4.300 6 0 1 0-8.600 0ZM29 39.500a3.200 4.300 0 1 0 6.400 0a3.200 4.300 0 1 0-6.400 0Z")];
  function ghost(x, y, s) { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 64, s / 64); g.fillStyle = "#c9ece7"; g.fill(GHOST[0]); g.fillStyle = "#0d100f"; g.fill(GHOST[1]); g.restore(); }

  let rot = 0, cur = null, came = 0, need = true, to = null, vel = 0, seen = true;
  const dirty = () => { need = true; }, wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
  const nearest = (a) => L.reduce((b, x) => (Math.abs(wrap(x.a - a)) < Math.abs(wrap(b.a - a)) ? x : b));
  function show(x) {
    if (x === cur) return; cur = x; came = performance.now(); const aw = Night.away(x.m, x.d); x.p = phase(aw.t);
    yt.querySelector("b").textContent = (x.m === 12 && x.d === 24 && "Christmas Eve") || (x.m === 12 && x.d === 31 && "New Year’s Eve") || (x.m === 12 && x.d === 25 && "Christmas") || (x.m === 10 && x.d === 31 && "Halloween") || x.d + " " + MON[x.m - 1];
    yt.querySelector("span").innerHTML = aw.say + "<br>" + moonName(x.p); yt.classList.toggle("hot", aw.n === 0);
    if (navigator.vibrate && drag) try { navigator.vibrate(6); } catch (e) { /* not on this phone */ }
  }
  function cards() { ul.textContent = ""; cur.li.forEach((li) => { const c = li.cloneNode(true), a = c.querySelector("a"), pic = Night.tile(a.dataset.p, 40); c.hidden = false; c.classList.remove("today"); if (pic) { c.classList.add("has"); a.append(pic); } ul.append(c); }); box.dispatchEvent(new CustomEvent("night", { detail: cur.m })); }
  let shown = null; const settle = () => { if (shown !== cur) { shown = cur; cards(); } };

  function draw(n) {
    const c = S / 2, R = S * 0.395; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, S, S);
    /* the ring: a tick for every night of the year, and the months */
    for (let i = 0; i < 366; i++) { const a = (i + 0.5) / 366 * TAU - rot - Math.PI / 2, near = Math.max(0, 1 - Math.abs(wrap(a + Math.PI / 2)) * 2.2), q = START.includes(i); g.strokeStyle = q ? "rgba(233,226,208,.55)" : "rgba(169,216,210," + (0.13 + 0.3 * near) + ")"; g.lineWidth = 1; g.beginPath(); g.moveTo(c + Math.cos(a) * (R - (q ? 9 : 3)), c + Math.sin(a) * (R - (q ? 9 : 3))); g.lineTo(c + Math.cos(a) * (R + 3), c + Math.sin(a) * (R + 3)); g.stroke(); }
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "400 " + Math.round(S * 0.037) + 'px "IM Fell English SC",Georgia,serif';
    MON.forEach((m, i) => { const a = (START[i] + LEN[i] / 2) / 366 * TAU - rot, near = Math.max(0, 1 - Math.abs(wrap(a)) * 1.6); g.save(); g.translate(c, c); g.rotate(a); g.translate(0, -(R - S * 0.05)); if (Math.cos(a) < 0) g.rotate(Math.PI); g.fillStyle = "rgba(233,226,208," + (0.42 + 0.58 * near) + ")"; g.fillText(m.slice(0, 3), 0, 0); g.restore(); });
    /* the nights: more than one light on a night stands further out */
    g.save(); g.globalCompositeOperation = "lighter";
    L.forEach((x, j) => { const a = x.a - rot - Math.PI / 2, is = x === cur, tw = calm ? 0.8 : 0.72 + 0.28 * Math.sin(n / 700 + j * 2.4); x.li.forEach((l, i) => { const r = R + 9 + i * S * 0.0112, px = c + Math.cos(a) * r, py = c + Math.sin(a) * r, k = COL[l.dataset.k], z = (is ? 13 : 7.5) * (0.85 + 0.15 * tw), q = g.createRadialGradient(px, py, 0, px, py, z); q.addColorStop(0, "rgba(255,252,240," + (is ? 1 : 0.95 * tw) + ")"); q.addColorStop(0.2, "rgba(" + k + "," + 0.95 * tw + ")"); q.addColorStop(1, "rgba(" + k + ",0)"); g.fillStyle = q; g.fillRect(px - z, py - z, z * 2, z * 2); }); });
    g.restore();
    /* tonight, wherever it has got to */
    { const a = at(Night.today.m, Night.today.d) - rot - Math.PI / 2, r = R - S * 0.012; g.fillStyle = "#ffc27a"; g.beginPath(); g.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 2.6, 0, TAU); g.fill(); }
    /* the mark at the top */
    g.fillStyle = "#ffb060"; g.beginPath(); g.moveTo(c - 6, c - R + S * 0.095); g.lineTo(c + 6, c - R + S * 0.095); g.lineTo(c, c - R + S * 0.074); g.fill();
    if (!cur) return;
    /* the middle: the moon, the ground, and whatever comes up out of it */
    const mx = c, my = S * 0.375, mr = S * 0.105, e = calm ? 1 : ease((n - came - 120) / 1500), gy = S * 0.56; g.save(); g.globalAlpha = calm ? 1 : ease((n - came) / 700); moon(mx, my, mr, cur.p); g.restore();
    const I = cur.icons.length ? cur.icons : cur.kind === "back" ? ["*"] : []; if (I.length) { const s = S * (I.length > 1 ? 0.15 : 0.175), y = gy - s * 0.42 + (1 - e) * s * 1.1; g.save(); g.beginPath(); g.rect(0, 0, S, gy); g.clip(); const q = g.createRadialGradient(c, gy, 0, c, gy, S * 0.2); q.addColorStop(0, "rgba(255,140,46," + 0.5 * e + ")"); q.addColorStop(1, "rgba(255,140,46,0)"); g.fillStyle = q; g.fillRect(c - S * 0.2, gy - S * 0.2, S * 0.4, S * 0.2);
      I.forEach((id, i) => { const x = c + (i - (I.length - 1) / 2) * s * 1.12, sway = calm ? 0 : Math.sin(n / 900 + i * 2) * 1.6 * e; id === "*" ? ghost(x + sway, y + (calm ? 0 : Math.sin(n / 700) * 1.5), s) : Night.one(g, id, x, y, s, true); }); g.restore(); }
    const q = g.createLinearGradient(c - S * 0.22, 0, c + S * 0.22, 0); q.addColorStop(0, "rgba(169,216,210,0)"); q.addColorStop(0.5, "rgba(169,216,210,.75)"); q.addColorStop(1, "rgba(169,216,210,0)"); g.fillStyle = q; g.fillRect(c - S * 0.22, gy, S * 0.44, 1.2);
  }
  let last = 0; function frame(n) {
    requestAnimationFrame(frame); if (!seen || document.hidden) return; const dt = Math.min(50, n - last);
    if (!drag) { if (Math.abs(vel) > 0.00022) { rot += vel * dt; vel *= Math.pow(0.9965, dt); need = true; if (Math.abs(vel) <= 0.00022) { vel = 0; to = nearest(rot); } }
      else if (to) { const d = wrap(to.a - rot); if (Math.abs(d) < 0.0008 || calm) { rot = to.a; to = null; show(nearest(rot)); settle(); } else rot += d * (1 - Math.pow(0.992, dt)); need = true; } }
    if (need && (drag || vel || to)) show(nearest(rot)); if (!need && (calm || n - last < 34)) return; need = false; last = n; draw(n);
  }
  /* turning it by hand */
  let drag = null; const ang = (e) => { const r = w.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  w.addEventListener("pointerdown", (e) => { if (e.button) return; drag = { a: ang(e), t: e.timeStamp, x: e.clientX, y: e.clientY, far: 0 }; vel = 0; to = null; try { w.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ } });
  w.addEventListener("pointermove", (e) => { if (!drag) return; const a = ang(e), d = wrap(a - drag.a), dt = Math.max(1, e.timeStamp - drag.t); drag.a = a; drag.t = e.timeStamp; drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); if (drag.far < 5) return; rot -= d; vel = vel * 0.6 - clamp(d / dt, -0.006, 0.006) * 0.4; need = true; });
  const up = (e) => { if (!drag) return; const d = drag; drag = null; need = true; if (e.type === "pointerup" && d.far < 7) { const r = w.getBoundingClientRect(), x = e.clientX - r.left - S / 2, y = e.clientY - r.top - S / 2; vel = 0; to = Math.hypot(x, y) > S * 0.3 ? nearest(Math.atan2(y, x) + Math.PI / 2 + rot) : cur; return; } if (e.timeStamp - d.t > 80 || calm) vel = 0; if (Math.abs(vel) <= 0.00022) { vel = 0; to = nearest(rot); } };
  w.addEventListener("pointerup", up); w.addEventListener("pointercancel", up);
  box.querySelector(".yb").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; vel = 0; const from = to || cur; to = L[(L.indexOf(from) + +b.dataset.g + L.length) % L.length]; need = true; });
  new IntersectionObserver((E) => { seen = E[0].isIntersecting; need = true; }).observe(w); addEventListener("resize", size); if (document.fonts) document.fonts.ready.then(dirty);
  /* it starts on tonight, or the next night that has something, and turns to it from a few weeks before */
  const first = L.slice().sort((a, b) => Night.away(a.m, a.d).n - Night.away(b.m, b.d).n)[0]; size(); rot = first.a - (calm ? 0 : 0.7); to = first; show(nearest(rot)); requestAnimationFrame(frame);
})();
