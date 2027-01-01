/* The Haunted Isles: the radar, for going round a place from a chair (visit-chigasaki.html and visit-dover.html). Fetched by js/veil-visit.js once the land is up. ADDING.md, "The radar".
   They're in the middle, and the way they're looking is at the top. A finger taken round it turns them, and it turns with them when they drag the picture. Only the arrows on its rim move them, for as long as they're held: a touch on the radar goes nowhere (James, 1 January 2027, 21:18). Under the lights is the real ground: the sea and its coast, rivers, railways, main roads and the names of towns (tools/radar.py). */
(function () {
  "use strict";
  const V = window.Visit, K = V.K(), RAD = Math.PI / 180, MI = 1609.34, D = 112, B = D + 54, H = D / 2, E = H - 4, REACH = 1.5 * MI, $ = (s) => document.querySelector(s), COL = { haunt: "150,226,214", folk: "104,158,235", strange: "255,142,82", stones: "236,200,104", door: "174,247,210" };
  const css = document.createElement("style"); css.textContent = `#radar{position:fixed;z-index:6;right:calc(env(safe-area-inset-right,0px) - 8px);bottom:calc(env(safe-area-inset-bottom,0px) + 142px);width:${B}px;height:${B}px;pointer-events:none;opacity:1;transition:opacity .32s ease,transform .32s cubic-bezier(.2,.7,.3,1),visibility 0s;transform-origin:62% 70%}
#radar.away{opacity:0;transform:translateY(14px) scale(.86);visibility:hidden;transition:opacity .2s ease,transform .2s ease,visibility 0s .2s}
#radar canvas{position:absolute;left:27px;top:27px;width:${D}px;height:${D}px;border-radius:50%;box-shadow:0 0 0 1px rgba(160,220,205,.5),0 0 16px rgba(60,160,130,.16);touch-action:none;cursor:grab}
#radar button{position:absolute;width:42px;height:42px;padding:0;border:0;background:none;color:#dff3ec;display:grid;place-items:center;touch-action:none;cursor:pointer}#radar button i{width:26px;height:26px;border-radius:50%;border:1px solid rgba(160,220,205,.55);background:rgba(6,14,20,.86);display:grid;place-items:center}#radar button.on i{background:rgba(40,120,98,.9);border-color:#aef7d2}
#radar:not(.away) :is(canvas,button){pointer-events:auto}#radar,#radar *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
/* a message stands above it, never under it */body.veil.radar-on #say{bottom:calc(env(safe-area-inset-bottom,0px) + ${142 + B}px)}
@media (prefers-reduced-motion:reduce){#radar,#radar.away{transform:none;transition:opacity .2s,visibility 0s}}`; document.head.append(css);
  const box = document.createElement("div"), map = document.createElement("canvas"), c = map.getContext("2d"), DPR = Math.min(2, devicePixelRatio || 1); box.id = "radar"; box.className = "away"; map.width = map.height = D * DPR; map.setAttribute("role", "img"); map.setAttribute("aria-label", "Radar. Take a finger round it to turn"); box.append(map); document.body.append(box);

  /* ---------- the arrows: two held together go between them ---------- */
  const held = new Map();
  function go() { let x = 0, y = 0; for (const w of held.keys()) { x += Math.sin(w * RAD); y += Math.cos(w * RAD); } if (Math.hypot(x, y) < 0.1) V.drive(false); else { V.drive(true, Math.atan2(x, y) / RAD); } }
  const drop = () => { if (!held.size) return; for (const b of held.values()) b.classList.remove("on"); held.clear(); V.drive(false); };
  for (const [w, label, x, y] of [[0, "Go forward", .5, 0], [90, "Go right", 1, .5], [180, "Go back", .5, 1], [270, "Go left", 0, .5]]) {
    const b = document.createElement("button"), off = () => { b.classList.remove("on"); if (held.delete(w)) go(); }, on = () => { b.classList.add("on"); held.set(w, b); go(); }; b.type = "button"; b.setAttribute("aria-label", label + ". Hold to keep going"); b.style.left = (B - 42) * x + "px"; b.style.top = (B - 42) * y + "px";
    b.innerHTML = '<i style="transform:translate(' + -7 * Math.sin(w * RAD) + "px," + 7 * Math.cos(w * RAD) + 'px)"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(' + w + 'deg)" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></i>';
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x_) { /* gone already */ } on(); }); for (const k of ["pointerup", "pointercancel", "lostpointercapture", "blur", "keyup"]) b.addEventListener(k, off); b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) on(); } }); b.addEventListener("contextmenu", (e) => e.preventDefault()); box.append(b);
  }
  for (const k of ["blur", "pagehide"]) addEventListener(k, drop); document.addEventListener("visibilitychange", () => { if (document.hidden) drop(); });

  /* ---------- the ground. Everything is kept in metres from one fixed spot, so nothing on it shifts when the land is laid out again ---------- */
  let G = null, O = null, P = []; const k_ = () => 111195 * Math.cos(O[0] * RAD), xy = (la, lo) => [(lo - O[1]) * k_(), (la - O[0]) * 111195];
  const path = (L, shut) => { const p = new Path2D(); for (const l of L || []) { let x = l[0], y = l[1]; p.moveTo(x, y); for (let i = 2; i < l.length; i += 2) p.lineTo(x += l[i], y += l[i + 1]); if (shut) p.closePath(); } return p; };
  const ground = (d) => { G = { sea: path((d.sea || []).flat(), true), coast: path(d.coast), wide: path(d.wide, true), river: path(d.river), rail: path(d.rail), road: path(d.road), names: d.names || [], any: d }; };
  function places() { O = [...window.VISIT.stand]; P = K.data().g.places.map((p) => { const [x, y] = xy(p.lat, p.lon); return { x, y, k: p.k, gid: p.id }; }); const [x, y] = xy(...window.VISIT.door); P.push({ x, y, k: "door" }); }
  (function get(n) { fetch($("#radarfile").href).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => { O || places(); ground(d); }).catch(() => n && setTimeout(() => get(n - 1), 4000)); })(6);

  /* ---------- drawing ---------- */
  let last = 0, me = [0, 0], az = 0; const s = E / REACH;
  const where = () => { const S = K.S, q = xy(S.me.lat, S.me.lon); return [q[0] + K.C_[0], q[1] + K.C_[1]]; };
  const spot = (x, y) => { const e = x - me[0], n = y - me[1], C = Math.cos(az), Q = Math.sin(az); return [(e * C - n * Q) * s, -(e * Q + n * C) * s]; };
  const disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  function draw(now) {
    requestAnimationFrame(draw); if (shut || document.hidden || !K.S.me || now - last < (V.G.on || hand ? 15 : 45)) return; last = now; if (!O) places(); me = where(); az = K.S.look.az * RAD;
    c.setTransform(DPR, 0, 0, DPR, D * DPR / 2, D * DPR / 2); c.clearRect(-H, -H, D, D); c.save(); c.beginPath(); c.arc(0, 0, H, 0, 7); c.clip(); c.fillStyle = "rgba(9,22,24,.86)"; c.fillRect(-H, -H, D, D);
    if (G) { c.save(); c.rotate(-az); c.scale(s, -s); c.translate(-me[0], -me[1]); const w = (px) => px / s; c.lineJoin = c.lineCap = "round";
      c.fillStyle = "#041a30"; c.fill(G.sea, "evenodd"); c.fillStyle = "rgba(38,92,140,.6)"; c.fill(G.wide); c.strokeStyle = "rgba(58,120,172,.75)"; c.lineWidth = w(1); c.stroke(G.river); c.strokeStyle = "rgba(170,190,180,.2)"; c.lineWidth = w(0.9); c.stroke(G.road); c.strokeStyle = "rgba(190,205,200,.42)"; c.lineWidth = w(1); c.setLineDash([w(3), w(2.4)]); c.stroke(G.rail); c.setLineDash([]);
      c.strokeStyle = "rgba(130,225,235,.2)"; c.lineWidth = w(4.5); c.stroke(G.coast); c.strokeStyle = "rgba(168,238,240,.92)"; c.lineWidth = w(1.3); c.stroke(G.coast); c.restore(); }
    c.strokeStyle = "rgba(160,220,205,.13)"; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, E / 1.5, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, E / 3, 0, 7); c.stroke();
    const beam = (now / 1000 * 1.5) % (Math.PI * 2); c.fillStyle = "rgba(255,255,255,.06)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, H, -Math.PI / 2 - 0.3, -Math.PI / 2 + 0.3); c.fill(); if (!K.calm) for (let i = 0; i < 9; i++) { c.fillStyle = "rgba(120,230,200," + 0.08 * (1 - i / 9) + ")"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, H, beam - (i + 1) * 0.07, beam - i * 0.07 + 0.004); c.fill(); }
    if (G) { c.font = "italic 9.5px Spectral,Georgia,serif"; c.textAlign = "center"; c.lineWidth = 2.5; c.strokeStyle = "rgba(4,12,16,.8)"; const put = []; for (const [n, x, y] of G.names) { const q = spot(x, y), half = c.measureText(n).width / 2; if (Math.hypot(Math.abs(q[0]) + half, q[1]) > E - 3 || Math.hypot(...q) < 15 || put.some((o) => Math.abs(o[0] - q[0]) < o[2] + half && Math.abs(o[1] - q[1]) < 13)) continue; put.push([q[0], q[1], half]); c.strokeText(n, q[0], q[1] + 3); c.fillStyle = "rgba(214,226,222,.72)"; c.fillText(n, q[0], q[1] + 3); if (put.length > 1) break; } }
    for (const p of P) { let [x, y] = spot(p.x, p.y); const d = Math.hypot(x, y), rgb = COL[p.k] || COL.haunt, door = p.k === "door"; if (d > E - 2) { if (!door) continue; x *= (E - 5) / d; y *= (E - 5) / d; } const lit = K.calm ? 0.9 : 0.68 + 0.32 * Math.exp(-(((beam - Math.atan2(y, x)) % 6.2832 + 6.2832) % 6.2832) * 1.3); disc(x, y, door ? 5.5 : 4.2, "rgba(" + rgb + "," + 0.24 * lit + ")"); disc(x, y, door ? 2.6 : 1.9, "rgba(" + rgb + "," + lit + ")"); }
    /* the one they've been sent to, ringed, so that they can see which way it is */ { const a = K.aim(), p = a && P.find((q) => q.gid ? q.gid === a.gid : a.k === "door"); if (p) { let [x, y] = spot(p.x, p.y); const d = Math.hypot(x, y), k = d > E - 5 ? (E - 5) / d : 1; c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.beginPath(); c.arc(x * k, y * k, 5, 0, 7); c.stroke(); } }
    /* north, on the rim */ { const x = -Math.sin(az) * (E - 15), y = -Math.cos(az) * (E - 15); c.font = "600 9px system-ui,sans-serif"; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "rgba(4,12,16,.85)"; c.strokeText("N", x, y + 3.5); c.fillStyle = "#f3c37a"; c.fillText("N", x, y + 3.5); }
    c.shadowColor = "#000"; c.shadowBlur = 3; c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0, -6.5); c.lineTo(4.3, 4.8); c.lineTo(0, 2.4); c.lineTo(-4.3, 4.8); c.closePath(); c.fill(); c.restore();
  }

  /* ---------- a finger taken round it spins it, and them with it. What's under the finger stays under it ---------- */
  let hand = null; const at = (e) => { const b = map.getBoundingClientRect(); return [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2]; }, lift = (e) => { if (hand && e.pointerId === hand.id) hand = null; };
  map.addEventListener("pointerdown", (e) => { e.preventDefault(); if (hand || !K.S.me) return; const [x, y] = at(e); try { map.setPointerCapture(e.pointerId); } catch (x_) { /* gone already */ } hand = { id: e.pointerId, x, y }; });
  map.addEventListener("pointermove", (e) => { if (!hand || e.pointerId !== hand.id) return; const [x, y] = at(e); if (Math.hypot(hand.x, hand.y) > 7 && Math.hypot(x, y) > 7) V.spin(-Math.atan2(hand.x * y - hand.y * x, hand.x * x + hand.y * y) / RAD); hand.x = x; hand.y = y; });
  for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) map.addEventListener(k, lift);

  /* ---------- it goes when anything comes up over it, whatever that is, and comes back after. So it looks at what's really under it on the screen, and nothing has to tell it ---------- */
  let shut = true, free = 0; const SCENE = "#tint,#land,#cam,canvas,html,body,main,#radar,#radar *";
  const over = () => { const L = innerWidth - B / 2 + 8, T = innerHeight - 142 - B / 2; for (const [x, y] of [[0, 0], [0, 60], [0, -60], [-60, 0], [60, 0], [-42, 42], [42, 42]]) for (const e of document.elementsFromPoint(L + x, T + y)) { if (e.matches(SCENE)) continue; const g = getComputedStyle(e); if (g.visibility !== "hidden" && +g.opacity > 0.05) return true; } return false; };
  setInterval(() => { const o = !K.S.on || document.hidden || over(), n = performance.now(); if (o) free = 0; else free = free || n; const hide = o || n - free < 120; if (hide === shut) return; shut = hide; if (hide) drop(); box.classList.toggle("away", hide); document.body.classList.toggle("radar-on", !hide); }, 80);
  requestAnimationFrame(draw); V.radar = { over, spot: (x, y) => spot(x, y), places: () => P, shut: () => shut, reach: REACH };
})();
