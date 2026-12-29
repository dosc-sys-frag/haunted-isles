/* The Haunted Isles: the year as a wheel, at the top of the calendar. Every night that has something is a light on the ring. Turn it, and the
   night at the top comes up in the middle: its moon, as it will really be, and what comes back rising beside it.
   It is made from the list already on the page. Without this file the list is all there is, and it still works. */
(function () {
  "use strict";
  const pid = (a) => a.dataset.p || (a.getAttribute("href").match(/#p-([\w-]+)/) || [])[1];
  /* an old day with nothing else on it has its scratched mark in the middle (tools/almanac.py) */
  const SEAL = {}, seal = (s) => { if (!SEAL[s]) { const i = new Image(); i.onload = () => dirty(); i.src = "data:image/svg+xml," + encodeURIComponent(s.replace(/>/, '><filter id="e" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1" xChannelSelector="R" yChannelSelector="G" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".16 .24" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.4 0 0 0 -.8" result="w"/><feComposite in="a" in2="w" operator="in" result="d"/><feComponentTransfer in="a" result="f"><feFuncA type="linear" slope=".35"/></feComponentTransfer><feMerge><feMergeNode in="f"/><feMergeNode in="d"/></feMerge></filter><g filter="url(#e)">').replace("</svg>", "</g></svg>").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" fill="none" stroke="#dcc48f" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" ')); SEAL[s] = i; } return SEAL[s]; };
  const box = document.getElementById("year"); if (!box || !window.Night) return;
  const TAU = Math.PI * 2, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (x) => { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); };
  const LEN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MON = "January February March April May June July August September October November December".split(" "), START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
  const at = (m, d) => (START[m - 1] + d - 0.5) / 366 * TAU, COL = { back: "255,150,60", sun: "226,200,96", was: "150,220,210", old: "214,196,255" };
  /* the nights, from the list below */
  const by = {}; document.querySelectorAll("#months .month").forEach((s) => s.querySelectorAll("li").forEach((li) => { const d = +li.dataset.d, m = +s.dataset.m; if (!d) return; const k = m + "-" + d; (by[k] = by[k] || { m, d, a: at(m, d), li: [] }).li.push(li); }));
  const L = Object.values(by).sort((a, b) => a.a - b.a); if (!L.length) return;
  L.forEach((x) => { x.kind = ["back", "sun", "was", "old"].find((k) => x.li.some((l) => l.dataset.k === k)); x.mark = (x.li.find((l) => l.dataset.mark) || { dataset: {} }).dataset.mark; x.icons = []; });
  /* the drawings are a big file, so they come once the top of the page is up, or as soon as the wheel is nearly on the screen, and rise into it. Its lights, its moon and its words don't wait for them */
  const drawn = () => { L.forEach((x) => { x.icons = [...new Set(x.li.map((l) => pid(l.querySelector("a"))).filter((p) => Drawn.D[p]))]; }); came = performance.now(); dirty(); if (cur) ul.querySelectorAll("li:not(.yat)").forEach((c) => { const p = !c.querySelector("canvas") && Night.tile(pid(c.querySelector("a")), 40); if (p) { c.classList.add("has"); c.querySelector("a").append(p); } }); };
  box.innerHTML = '<div class="yw" aria-hidden="true"><canvas class="yc"></canvas><div class="yr"></div><div class="yz"></div><div class="yt"><b></b><span></span></div></div><div class="yb"><button type="button" data-g="-1">&larr; Earlier</button><button type="button" data-g="1">Later &rarr;</button></div><ul class="cal" aria-live="polite"></ul>'; box.hidden = false;
  const w = box.querySelector(".yw"), ring = w.querySelector(".yr"), cv = w.querySelector("canvas"), g = cv.getContext("2d"), yt = w.querySelector(".yt"), ul = box.querySelector("ul");
  /* the picture is a little bigger than the wheel all round, so that the tallest spike has room */
  const PAD = 8; let S = 0, D = 1; const size = () => { D = Math.min(3, devicePixelRatio || 1); S = w.clientWidth; cv.width = cv.height = (S + PAD * 2) * D; dirty(); };

  /* the real moon: how far through its month it is at ten that night. 0 new, 0.5 full */
  const phase = (t) => { const x = ((t.getTime() + 22 * 36e5 - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1; return x < 0 ? x + 1 : x; };
  const moonName = (p) => p < 0.03 || p > 0.97 ? "Dark of the moon" : p < 0.22 ? "Waxing crescent" : p < 0.28 ? "First quarter" : p < 0.47 ? "Waxing gibbous" : p < 0.53 ? "Full moon" : p < 0.72 ? "Waning gibbous" : p < 0.78 ? "Last quarter" : "Waning crescent";
  const MOON = new Image(); MOON.onload = () => dirty(); MOON.src = "img/moon.webp";
  function moon(x, y, r, p) {
    const lit = (1 - Math.cos(p * TAU)) / 2, q = g.createRadialGradient(x, y, r * 0.8, x, y, r * 2.1); q.addColorStop(0, "rgba(214,232,226," + 0.34 * lit + ")"); q.addColorStop(1, "rgba(214,232,226,0)"); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 2.1, 0, TAU); g.fill();
    g.fillStyle = "#10191a"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (!MOON.complete || !MOON.naturalWidth) return;
    const pic = (al) => { const a = g.globalAlpha; g.globalAlpha = a * al; g.drawImage(MOON, x - r, y - r, r * 2, r * 2); g.globalAlpha = a; }; pic(0.07);
    /* the lit part, laid down a little at a time so that the edge of the dark is soft */
    if (lit > 0.004) { const right = p < 0.5, c = Math.cos(p * TAU), n = 9; for (let i = 0; i < n; i++) { const k = clamp(c + (i / (n - 1) - 0.5) * 0.2 * (1 - Math.abs(c)) + (i / (n - 1) - 0.5) * 0.04, -1, 1); g.save(); g.beginPath(); g.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !right); g.ellipse(x, y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, right ? k > 0 : k < 0); g.closePath(); g.clip(); pic(i === n - 1 ? 0.5 : 0.3); g.restore(); } }
    g.strokeStyle = "rgba(201,236,231,.12)"; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  }
  let rot = 0, cur = null, came = 0, need = true, to = null, vel = 0, seen = true;
  const dirty = () => { need = true; }, wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
  const nearest = (a) => L.reduce((b, x) => (Math.abs(wrap(x.a - a)) < Math.abs(wrap(b.a - a)) ? x : b));
  function show(x) {
    if (x === cur) return; cur = x; came = performance.now(); const aw = Night.away(x.m, x.d); x.p = phase(aw.t);
    const f = x.li[0].dataset.f, day = x.d + " " + MON[x.m - 1]; yt.querySelector("b").textContent = f || day; yt.classList.toggle("long", (f || "").length > 17); /* the name of the night: tools/feasts.py */
    yt.querySelector("span").innerHTML = aw.say + "<br>" + moonName(x.p); yt.classList.toggle("hot", aw.n === 0);
    if (navigator.vibrate && drag) try { navigator.vibrate(6); } catch (e) { /* not on this phone */ }
  }
  function cards() { ul.textContent = ""; cur.li.forEach((li) => { const c = li.cloneNode(true), a = c.querySelector("a"), pic = Night.tile(pid(a), 40); c.hidden = false; c.classList.remove("today"); if (pic) { c.classList.add("has"); a.append(pic); } ul.append(c); }); box.dispatchEvent(new CustomEvent("night", { detail: { m: cur.m, at: cur.m + "-" + cur.d, start: !turned } })); }
  let turned = false, shown = null; const settle = () => { if (shown !== cur) { shown = cur; cards(); turned = true; } };

  /* three or more on one night go slowly past, two at a time, and fade out before they reach the ring (James chose it, 27 December 2026). They rise first and stand for a moment. With movement switched off on the phone, the first two stay where they are */
  const strip = document.createElement("canvas"), sg = strip.getContext("2d");
  function parade(I, n, c, y) {
    const sw = Math.round(S * D); if (strip.width !== sw) strip.width = strip.height = sw; const m = I.length, off = calm ? 0 : Math.max(0, n - came - 3200) / 3600;
    sg.setTransform(D, 0, 0, D, 0, 0); sg.globalCompositeOperation = "source-over"; sg.clearRect(0, 0, S, S);
    I.forEach((id, i) => { let u = (((i - off) % m) + m) % m; if (u > m - 1) u -= m; const x = (u - 0.5) * S * 0.335; if (Math.abs(x) < S * 0.51) Drawn.draw(sg, id, c + x, y, S * 0.32, calm ? 9 : n / 1000 + i * 3); });
    const f = sg.createLinearGradient(c - S * 0.35, 0, c + S * 0.35, 0); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(0.16, "#000"); f.addColorStop(0.84, "#000"); f.addColorStop(1, "rgba(0,0,0,0)");
    sg.globalCompositeOperation = "destination-in"; sg.fillStyle = f; sg.fillRect(0, 0, S, S); g.drawImage(strip, 0, 0, S, S);
  }

  /* One moon, which stays where it is, always the same size. As the wheel turns it goes through its phases, as fast or as slowly as the wheel goes, and it stops on the real one for the night (James, 27 December 2026: "you should watch it wax and wane in front of you") */
  const LUNE = 366 / 29.530588853, near = (a) => a - Math.round(a); let lune = null, was = 0, then = 0;
  const under = () => { let k = ((rot / TAU * 366 + 0.5) % 366 + 366) % 366; if (k < 1 - 1e-6) k += 366; const d = Math.floor(k + 1e-6); let m = 11; while (START[m] >= d) m--; return phase(new Date(Night.away(m + 1, d - START[m]).t.getTime() + Math.max(0, k - d) * 864e5)); };
  function wane(n) {
    const dt = Math.min(60, Math.max(0, n - then)), real = under(), go = wrap(rot - was) / TAU * LUNE, top = 0.0026 * dt; was = rot; then = n;
    if (lune === null || calm) lune = real;
    else { lune += clamp(go, -top, top); /* the slower it turns, the closer it keeps to the real one */ const fast = top ? Math.min(1, Math.abs(go) / top) : 0; lune += near(real - lune) * (1 - Math.exp(-dt / 110)) * (1 - fast); if (Math.abs(near(real - lune)) < 0.0004) lune = real; }
    lune = ((lune % 1) + 1) % 1;
  }
  const MX = 0.621, MY = 0.293, MR = 0.085, hang = () => moon(S * MX, S * MY, S * MR, lune);
  /* The moon is always behind, up to the right, and the picture makes room for it (James, 27 December 2026: "the moon works smaller and to the right... we have to adjust the pictures to allow for it to be there"). Each drawing on its own is made as big as it can be with the moon left almost clear, and moved a little to the left if that helps. Branches may cross it: those are in Drawn.OPEN */
  const FIT = {}; function fit(id) {
    if (id === "ghost") return [0.2, 0]; if (FIT[id]) return FIT[id]; const big = id === "blickling" ? 0.6 : 0.52; if (Drawn.OPEN.has(id)) return (FIT[id] = [Math.min(big, 0.5), 0]);
    const N = 240, U = 0.5, o = document.createElement("canvas"); o.width = o.height = N; const h = o.getContext("2d", { willReadFrequently: true }); Drawn.draw(h, id, N / 2, N * 0.8, N * U, 9); const px = h.getImageData(0, 0, N, N).data;
    /* how much of the moon would be covered at this size, this far to the left */
    const hides = (w, dx) => { let n = 0, on = 0; for (let y = -1; y <= 1; y += 0.125) for (let x = -1; x <= 1; x += 0.125) { if (x * x + y * y > 1) continue; n++; const X = Math.round(((MX + x * MR - 0.5 - dx) * U / w + 0.5) * N), Y = Math.round(((MY + y * MR - 0.565) * U / w + 0.8) * N); if (X >= 0 && Y >= 0 && X < N && Y < N && px[(Y * N + X) * 4 + 3] > 150) on++; } return on / n; };
    for (let w = big; w > 0.375; w -= 0.01) for (let dx = 0; dx >= -0.0401; dx -= 0.01) if (hides(w, dx) <= 0.2) return (FIT[id] = [w, dx]);
    return (FIT[id] = [0.38, -0.04]);
  }

  function draw(n) {
    const c = S / 2, R = S * 0.395; g.setTransform(D, 0, 0, D, PAD * D, PAD * D); g.clearRect(-PAD, -PAD, S + PAD * 2, S + PAD * 2);
    /* the ring: a tick for every night of the year, and the months */
    for (let i = 0; i < 366; i++) { const a = (i + 0.5) / 366 * TAU - rot - Math.PI / 2, near = Math.max(0, 1 - Math.abs(wrap(a + Math.PI / 2)) * 2.2), q = START.includes(i); g.strokeStyle = q ? "rgba(233,226,208,.55)" : "rgba(169,216,210," + (0.13 + 0.3 * near) + ")"; g.lineWidth = 1; g.beginPath(); g.moveTo(c + Math.cos(a) * (R - (q ? 9 : 3)), c + Math.sin(a) * (R - (q ? 9 : 3))); g.lineTo(c + Math.cos(a) * (R + 3), c + Math.sin(a) * (R + 3)); g.stroke(); }
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "400 " + Math.round(S * 0.037) + 'px "IM Fell English SC",Georgia,serif';
    MON.forEach((m, i) => { const a = (START[i] + LEN[i] / 2) / 366 * TAU - rot, near = Math.max(0, 1 - Math.abs(wrap(a)) * 1.6); g.save(); g.translate(c, c); g.rotate(a); g.translate(0, -(R - S * 0.05)); if (Math.cos(a) < 0) g.rotate(Math.PI); g.fillStyle = "rgba(233,226,208," + (0.42 + 0.58 * near) + ")"; g.fillText(m.slice(0, 3), 0, 0); g.restore(); });
    /* the nights: one light for each place, standing further out the more there are, so that the height of the spike says how much is on that night. James, 27 December 2026: "I really liked them as a visual indicator". The tallest close up a little, so that none runs off the edge */
    g.save(); g.globalCompositeOperation = "lighter";
    L.forEach((x, j) => { const a = x.a - rot - Math.PI / 2, is = x === cur, tw = calm ? 0.8 : 0.72 + 0.28 * Math.sin(n / 700 + j * 2.4); const m = x.li.length, step = m > 1 ? S * 0.118 * (1 - Math.exp(-(m - 1) * 0.095)) / (m - 1) : 0;
      x.li.forEach((l, i) => { const r = R + 9 + i * step, px = c + Math.cos(a) * r, py = c + Math.sin(a) * r, k = COL[l.dataset.k], z = (is ? 11 : 7.5) * (0.85 + 0.15 * tw) * (1 - 0.3 * i / Math.max(4, m)), q = g.createRadialGradient(px, py, 0, px, py, z), b = (is ? 1 : 0.95 * tw) * (m > 3 ? 0.72 : 1); q.addColorStop(0, "rgba(255,252,240," + b + ")"); q.addColorStop(0.2, "rgba(" + k + "," + b + ")"); q.addColorStop(1, "rgba(" + k + ",0)"); g.fillStyle = q; g.fillRect(px - z, py - z, z * 2, z * 2); }); });
    g.restore();
    /* tonight, wherever it has got to */
    { const a = at(Night.today.m, Night.today.d) - rot - Math.PI / 2, r = R - S * 0.012; g.fillStyle = "#ffc27a"; g.beginPath(); g.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 2.6, 0, TAU); g.fill(); }
    /* the mark at the top */
    g.fillStyle = "#ffb060"; g.beginPath(); g.moveTo(c - 6, c - R + S * 0.095); g.lineTo(c + 6, c - R + S * 0.095); g.lineTo(c, c - R + S * 0.074); g.fill();
    if (!cur) return;
    /* the middle: the moon, the ground, and whatever comes up out of it */
    const I = !window.Drawn ? [] : cur.icons.length ? cur.icons.map((id) => (Drawn.D[id] ? id : "ghost")) : cur.kind === "back" ? ["ghost"] : [], e = calm ? 1 : ease((n - came - 120) / 1700), gy = S * 0.565; wane(n); hang();
    /* the bigger drawings, coming up out of the ground */
    if (I.length) { const [wide, left] = I.length > 1 ? [0.31, 0] : fit(I[0]), tall = S * 0.27, q = g.createRadialGradient(c, gy, 0, c, gy, S * 0.27); q.addColorStop(0, "rgba(255,140,46," + 0.36 * e + ")"); q.addColorStop(1, "rgba(255,140,46,0)"); g.save(); g.beginPath(); g.rect(0, 0, S, gy); g.clip(); g.fillStyle = q; g.fillRect(c - S * 0.27, gy - S * 0.27, S * 0.54, S * 0.27); g.restore();
      g.save(); g.beginPath(); g.rect(0, 0, S, gy + S * 0.022 * e); g.clip(); g.globalAlpha = Math.min(1, 0.2 + e); I.length > 2 ? parade(I, n, c, gy + (1 - e) * tall) : I.forEach((id, i) => Drawn.draw(g, id, c + left * S + (i - (I.length - 1) / 2) * S * 0.315, gy + (1 - e) * tall, S * wide, calm ? 9 : n / 1000 + i * 3)); g.restore(); }
    if (!I.length && cur.mark && window.Drawn) { const im = seal(cur.mark), w2 = S * 0.2; if (im.complete && im.naturalWidth) { const h = g.createRadialGradient(c - S * 0.04, gy - S * 0.1, 0, c - S * 0.04, gy - S * 0.1, S * 0.17); h.addColorStop(0, "rgba(214,176,110," + 0.2 * e + ")"); h.addColorStop(1, "rgba(214,176,110,0)"); g.fillStyle = h; g.fillRect(c - S * 0.25, gy - S * 0.28, S * 0.42, S * 0.28); g.globalAlpha = e; g.drawImage(im, c - S * 0.04 - w2 / 2, gy - w2 - S * 0.012 + (1 - e) * S * 0.05, w2, w2); g.globalAlpha = 1; } }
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
  /* Only the ring turns the wheel, from just inside the months to just outside the line of nights: there the page can't move or zoom under a finger. Everything outside it, the corners too, belongs to the page (James, 26 December: "instead of being able to scroll down the page, you're turning the wheel and then losing where you are on it").
     In the middle, sideways turns the wheel. Up and down scrolls the page, and leaves the wheel on the night it was on. A tap on a light works wherever the light is. */
  const mid = w.querySelector(".yz"); let tap = null;
  const pick = (e) => { const r = w.getBoundingClientRect(), x = e.clientX - r.left - S / 2, y = e.clientY - r.top - S / 2, h = Math.hypot(x, y); if (h > S * 0.5) return; vel = 0; to = h > S * 0.3 ? nearest(Math.atan2(y, x) + Math.PI / 2 + rot) : cur; need = true; };
  w.addEventListener("pointerdown", (e) => {
    if (e.button || !e.isPrimary) return; if (e.target !== ring && e.target !== mid) { tap = { x: e.clientX, y: e.clientY }; return; }
    drag = { a: ang(e), t: e.timeStamp, x: e.clientX, y: e.clientY, lx: e.clientX, mid: e.target === mid, on: false, far: 0, was: to || cur }; vel = 0; to = null; try { w.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ }
  });
  const still = (e) => { if (e.cancelable && (e.touches.length > 1 || (drag && !drag.mid) || !drag)) e.preventDefault(); }; ring.addEventListener("touchstart", still, { passive: false }); ring.addEventListener("touchmove", still, { passive: false }); w.addEventListener("touchmove", (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false }); for (const k of ["gesturestart", "gesturechange"]) box.addEventListener(k, (e) => e.preventDefault());
  w.addEventListener("pointermove", (e) => {
    if (!drag || !e.isPrimary) return; const a = ang(e), X = e.clientX - drag.x, Y = e.clientY - drag.y, d = drag.mid ? (e.clientX - drag.lx) / (S * 0.42) : wrap(a - drag.a), dt = Math.max(1, e.timeStamp - drag.t); drag.a = a; drag.lx = e.clientX; drag.t = e.timeStamp; drag.far = Math.max(drag.far, Math.hypot(X, Y));
    if (!drag.on) { if (drag.far < (drag.mid ? 8 : 5) || (drag.mid && Math.abs(X) < Math.abs(Y) * 1.3)) return; drag.on = true; }
    rot -= d; vel = vel * 0.6 - clamp(d / dt, -0.006, 0.006) * 0.4; need = true;
  });
  w.addEventListener("pointerup", (e) => {
    if (tap) { const t = tap; tap = null; if (Math.hypot(e.clientX - t.x, e.clientY - t.y) < 7) pick(e); return; }
    if (!drag || !e.isPrimary) return; const d = drag; drag = null; need = true; if (d.far < 7) return pick(e); if (!d.on) { vel = 0; to = d.was; return; }
    if (e.timeStamp - d.t > 80 || calm) vel = 0; if (Math.abs(vel) <= 0.00022) { vel = 0; to = nearest(rot); }
  });
  /* the page has taken the finger over to scroll: put the wheel back where it was */
  w.addEventListener("pointercancel", () => { tap = null; if (!drag) return; const d = drag; drag = null; need = true; vel = 0; to = d.was; });
  box.querySelector(".yb").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; vel = 0; const from = to || cur; to = L[(L.indexOf(from) + +b.dataset.g + L.length) % L.length]; need = true; });
  new IntersectionObserver((E) => { seen = E[0].isIntersecting; need = true; }).observe(w); addEventListener("resize", size); if (document.fonts) document.fonts.ready.then(dirty);
  /* it starts on tonight, or the next night that has something, and turns to it from a few weeks before */
  const kept = by[new URLSearchParams(location.search).get("at")], first = kept || L.slice().sort((a, b) => Night.away(a.m, a.d).n - Night.away(b.m, b.d).n)[0]; size(); rot = first.a - (calm || kept ? 0 : 0.7); to = first; show(nearest(rot)); requestAnimationFrame(frame);
  { let asked = false; const get = () => { if (asked) return; asked = true; Night.drawings().then(drawn).catch(() => { asked = false; setTimeout(get, 8000); }); }, near = new IntersectionObserver((E) => { if (E[0].isIntersecting) { near.disconnect(); get(); } }, { rootMargin: "0px" }); if (window.Drawn) drawn(); else { near.observe(w); addEventListener("sky-whole", () => setTimeout(get, 300), { once: true }); setTimeout(get, 9000); } }
})();
