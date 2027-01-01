/* The Haunted Isles: three ways of moving about a place from a chair, for James to choose from (visit-chigasaki.html?move=1 and visit-dover.html?move=1). Test site only, fetched by js/veil-visit.js, and never linked to.
   James, 1 January 2027, 15:33: "the standard thing you've got about trying to move forward is not working. We need some other views on this. Maybe it's using the mini map, or maybe it's using forward and back arrows, something else."
   1 Hold to go: one button. Held, they go the way they're looking, and turning the view steers. They stop when they let go (Visit.drive in js/veil-visit.js).
   2 Steps: forward and back a hundred yards at a touch, and a quarter turn to either side.
   3 Radar: what's round them, with the way they're looking at the top. A touch anywhere on it pings and takes them there, or to the light that was touched, and the arrows round it go forward, back and to either side for as long as they're held (James, 1 January 2027, 19:50: "do a version of the radar that has arrows... pressing on either anywhere within the radar pings and it will move to that, but if you press the arrows top or bottom, it'll also move you in that direction... It needs to be quite responsive though").
   The strip at the top changes between them. Touching a light and "Take me there" work the same in all three. When he's chosen, the one he wants goes into js/veil-visit.js and this file goes. */
(function () {
  "use strict";
  const V = window.Visit, K = V.K(), RAD = Math.PI / 180, el = (t, css, html) => { const e = document.createElement(t); e.style.cssText = css; if (html) e.innerHTML = html; return e; };
  const BTN = "width:58px;height:58px;border-radius:50%;border:1px solid rgba(160,220,205,.55);background:rgba(6,14,20,.72);color:#dff3ec;font:600 22px/1 system-ui,sans-serif;display:grid;place-items:center;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none";
  const ARROW = (r) => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(' + r + 'deg)" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  const box = el("div", "position:fixed;z-index:40;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 236px);display:grid;gap:8px;justify-items:center"); document.body.append(box);
  const D = 138, rad = el("div", "position:fixed;z-index:40;right:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 164px);width:" + (D + 88) + "px;height:" + (D + 88) + "px;pointer-events:none"); rad.id = "radar"; document.body.append(rad);
  const map = el("canvas", "position:absolute;left:44px;top:44px;width:" + D + "px;height:" + D + "px;border-radius:50%;border:1px solid rgba(160,220,205,.45);background:rgba(4,9,14,.62);touch-action:none;pointer-events:auto;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none"); map.width = map.height = D * 2; map.setAttribute("role", "img"); rad.append(map);
  const ahead = (m, cap, same) => { const a = K.S.look.az * RAD; V.to(Math.sin(a) * m, Math.cos(a) * m, cap, same); };
  const press = (b, down, up) => { b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture && b.setPointerCapture(e.pointerId); b.style.background = "rgba(40,110,92,.8)"; down(); }); for (const k of ["pointerup", "pointercancel"]) b.addEventListener(k, () => { b.style.background = "rgba(6,14,20,.72)"; if (up) up(); }); b.addEventListener("contextmenu", (e) => e.preventDefault()); };
  const button = (label, html) => { const b = el("button", BTN, html); b.type = "button"; b.setAttribute("aria-label", label); return b; };
  const held = new Set(); let dest = null;   /* the radar's arrows that are down, and the spot it's taking them to */
  function controls(m) {
    box.innerHTML = ""; rad.style.display = m === 3 ? "block" : "none"; held.clear(); V.halt();
    if (m === 1) { const b = button("Hold to go forward", ARROW(0)); b.style.width = b.style.height = "72px"; press(b, () => V.drive(true), () => V.drive(false)); b.addEventListener("lostpointercapture", () => V.drive(false));
      /* and from a keyboard, or a switch: held down with the space bar or Enter */
      b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) V.drive(true); } }); addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") V.drive(false); }); box.append(b, el("small", "font:12px/1.2 Spectral,Georgia,serif;color:#c4cdd0;text-shadow:0 1px 3px #000", "Hold to go")); }
    if (m === 2) { const f = button("Forward a hundred yards", ARROW(0)), bk = button("Back a hundred yards", ARROW(180)), l = button("Turn left", ARROW(-90)), r = button("Turn right", ARROW(90)), row = el("div", "display:flex;gap:8px");
      press(f, () => ahead(92)); press(bk, () => ahead(-92, 0, true)); press(l, () => V.face((K.S.look.az + 315) % 360)); press(r, () => V.face((K.S.look.az + 45) % 360)); row.append(l, r); box.append(f, row, bk); }
  }
  /* the arrows. Two held together go between them */
  function go() { let x = 0, y = 0; for (const w of held) { x += Math.sin(w * RAD); y += Math.cos(w * RAD); } if (Math.hypot(x, y) < 0.1) V.drive(false); else { dest = null; V.drive(true, Math.atan2(x, y) / RAD); } }
  for (const [w, label, x, y] of [[0, "Go forward", 50, 0], [90, "Go right", 100, 50], [180, "Go back", 50, 100], [270, "Go left", 0, 50]]) {
    const b = button(label + ". Hold to keep going", ARROW(w)), off = () => { if (held.delete(w)) go(); }; b.style.cssText += ";position:absolute;width:44px;height:44px;pointer-events:auto;left:calc(" + x + "% - " + x * 0.44 + "px);top:calc(" + y + "% - " + y * 0.44 + "px)";
    press(b, () => { held.add(w); go(); }, off); b.addEventListener("lostpointercapture", off); b.addEventListener("blur", off); b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); held.add(w); go(); } }); b.addEventListener("keyup", off); rad.append(b);
  }
  /* the radar: they're in the middle, the way they're looking is at the top, and its edge is as far as the scan distance, up to two miles */
  const MI = 1609.34, H = D / 2, c = map.getContext("2d"), COL = { haunt: "150,226,214", folk: "104,158,235", strange: "255,142,82", stones: "236,200,104", door: "150,246,196" }; let pings = [], last = 0;
  const reach = () => Math.min(2, Math.max(0.5, K.S.far)) * MI;
  /* metres east and north to a spot on the radar, and back */
  const spot = (e, n) => { const a = K.S.look.az * RAD, s = (H - 5) / reach(); return [(e * Math.cos(a) - n * Math.sin(a)) * s, -(e * Math.sin(a) + n * Math.cos(a)) * s]; }, ground = (x, y) => { const a = K.S.look.az * RAD, s = reach() / (H - 5); return [(x * Math.cos(a) - y * Math.sin(a)) * s, (-x * Math.sin(a) - y * Math.cos(a)) * s]; };
  const dot = (x, y, r, rgb, k) => { c.fillStyle = "rgba(" + rgb + "," + 0.28 * k + ")"; c.beginPath(); c.arc(x, y, r * 2.5, 0, 7); c.fill(); c.fillStyle = "rgba(" + rgb + "," + k + ")"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  function draw(now) {
    requestAnimationFrame(draw); if (document.hidden || rad.style.display === "none" || !K.S.me || now - last < (V.G.on || pings.length ? 30 : 60)) return; last = now; const t = now / 1000;
    c.setTransform(2, 0, 0, 2, D, D); c.clearRect(-H, -H, D, D); c.lineWidth = 1; c.strokeStyle = "rgba(160,220,205,.16)"; for (const r of [(H - 5) / 2, H - 5]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
    c.fillStyle = "rgba(255,255,255,.08)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, H - 5, -Math.PI / 2 - 0.3, -Math.PI / 2 + 0.3); c.fill();
    const beam = (t * 1.5) % (Math.PI * 2); if (!K.calm) for (let i = 0; i < 12; i++) { c.fillStyle = "rgba(120,230,200," + 0.11 * (1 - i / 12) + ")"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, H - 5, beam - (i + 1) * 0.06, beam - i * 0.06); c.fill(); }
    for (const p of K.lights()) { const [x, y] = spot(p.e, p.n), d = Math.hypot(x, y); if (d > H - 5 && p.k !== "door") continue; const k = d > H - 6 ? (H - 6) / d : 1, back = ((beam - Math.atan2(y, x)) % 6.2832 + 6.2832) % 6.2832; dot(x * k, y * k, p.k === "door" ? 3 : 2.2, COL[p.k] || COL.haunt, K.calm ? 0.9 : 0.6 + 0.4 * Math.exp(-back * 1.3)); }
    if (dest && !V.G.on) dest = null; if (dest) { const l = K.lay(dest.lon, dest.lat), [x, y] = spot(l.e - K.C_[0], l.n - K.C_[1]), d = Math.hypot(x, y), k = d > H - 6 ? (H - 6) / d : 1; c.strokeStyle = "rgba(255,255,255,.35)"; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(0, 0); c.lineTo(x * k, y * k); c.stroke(); c.setLineDash([]); c.strokeStyle = "#fff"; c.beginPath(); c.arc(x * k, y * k, 5, 0, 7); c.stroke(); }
    pings = pings.filter((p) => now - p.t < 700); for (const p of pings) for (const o of [0, 0.25]) { const u = (now - p.t) / 700 - o; if (u < 0) continue; c.strokeStyle = "rgba(190,255,230," + (1 - u) * 0.9 + ")"; c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, 3 + 26 * u, 0, 7); c.stroke(); }
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0, -7); c.lineTo(4.5, 5); c.lineTo(0, 2.5); c.lineTo(-4.5, 5); c.closePath(); c.fill();
  }
  map.setAttribute("aria-label", "Radar. Touch it to go to that spot"); requestAnimationFrame(draw);
  /* a touch: the nearest light if there's one under the finger, and otherwise that bit of ground. In the very middle it stops them */
  map.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!K.S.me) return; const b = map.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2, r = Math.hypot(x, y); if (r > H + 2) return; if (r < 9) { dest = null; return V.halt(); }
    let best = null, near = 13; for (const p of K.lights()) { const q = spot(p.e, p.n), d = Math.hypot(q[0] - x, q[1] - y); if (d < near && Math.hypot(...q) < H) { near = d; best = p; } }
    const [E, N] = best ? [best.e, best.n] : ground(x, y), at = best ? spot(E, N) : [x, y], S = K.S; pings.push({ x: at[0], y: at[1], t: performance.now() }); V.quick(E, N, best); dest = V.G.on ? { lat: S.me.lat + (N + K.C_[1]) / 111195, lon: S.me.lon + (E + K.C_[0]) / (111195 * Math.cos(S.me.lat * RAD)) } : null; });
  /* it never carries on by itself: not when the phone takes the finger away for a call or a swipe home, nor when the page is put away */
  for (const k of ["blur", "pagehide"]) addEventListener(k, () => { held.clear(); V.drive(false); }); document.addEventListener("visibilitychange", () => { if (document.hidden) { held.clear(); V.drive(false); } });
  /* they're put away while a card is open, so that nothing lies over what it says */
  const card = document.querySelector("#card"), clear_ = () => { const v = card.hidden ? "" : "hidden"; if (v && box.style.visibility !== v) { held.clear(); V.drive(false); } box.style.visibility = rad.style.visibility = v; }; new MutationObserver(clear_).observe(card, { attributes: true, attributeFilter: ["hidden"] }); clear_();
  /* the strip that changes between them */
  const bar = el("div", "position:fixed;z-index:99;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 132px);display:flex;gap:6px;font:600 13px/1 system-ui,sans-serif"), NAMES = ["Hold to go", "Steps", "Radar"]; let mode = Math.max(1, Math.min(3, +new URLSearchParams(location.search).get("move") || 1));
  NAMES.forEach((n, i) => { const b = el("button", "flex:1;padding:9px 4px;border-radius:8px;border:1px solid rgba(160,220,205,.5);font:inherit;color:#dfeee9"); b.type = "button"; b.textContent = (i + 1) + ". " + n; b.onclick = () => { mode = i + 1; show(); }; bar.append(b); }); document.body.append(bar);
  function show() { [...bar.children].forEach((b, i) => { const on = i + 1 === mode; b.style.background = on ? "rgba(20,70,58,.92)" : "rgba(6,14,20,.82)"; b.setAttribute("aria-pressed", on); }); controls(mode); }
  show();
})();
