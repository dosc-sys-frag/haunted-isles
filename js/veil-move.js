/* The Haunted Isles: three ways of moving about a place from a chair, for James to choose from (visit-chigasaki.html?move=1 and visit-dover.html?move=1). Test site only, fetched by js/veil-visit.js, and never linked to.
   James, 1 January 2027, 15:33: "the standard thing you've got about trying to move forward is not working. We need some other views on this. Maybe it's using the mini map, or maybe it's using forward and back arrows, something else."
   1 Hold to go: one button. Held, they go the way they're looking, and turning the view steers. They stop when they let go (Visit.drive in js/veil-visit.js).
   2 Steps: forward and back a hundred yards at a touch, and a quarter turn to either side.
   3 Small map: where they are, with the lights round them. A touch on it takes them to that spot.
   The strip at the top changes between them. Touching a light and "Take me there" work the same in all three. When he's chosen, the one he wants goes into js/veil-visit.js and this file goes. */
(function () {
  "use strict";
  const V = window.Visit, K = V.K(), RAD = Math.PI / 180, el = (t, css, html) => { const e = document.createElement(t); e.style.cssText = css; if (html) e.innerHTML = html; return e; };
  const BTN = "width:58px;height:58px;border-radius:50%;border:1px solid rgba(160,220,205,.55);background:rgba(6,14,20,.72);color:#dff3ec;font:600 22px/1 system-ui,sans-serif;display:grid;place-items:center;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none";
  const ARROW = (r) => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(' + r + 'deg)" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  const box = el("div", "position:fixed;z-index:40;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 236px);display:grid;gap:8px;justify-items:center"); document.body.append(box);
  const map = el("canvas", "position:fixed;z-index:40;left:12px;top:calc(env(safe-area-inset-top,0px) + 176px);width:132px;height:132px;border-radius:50%;border:1px solid rgba(160,220,205,.45);background:rgba(4,9,14,.78);touch-action:none"); map.width = map.height = 264; map.setAttribute("role", "img"); map.setAttribute("aria-label", "A small map of what's round you. Touch it to go to that spot"); document.body.append(map);
  const ahead = (m, cap, same) => { const a = K.S.look.az * RAD; V.to(Math.sin(a) * m, Math.cos(a) * m, cap, same); };
  const press = (b, down, up) => { b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture && b.setPointerCapture(e.pointerId); b.style.background = "rgba(40,110,92,.8)"; down(); }); for (const k of ["pointerup", "pointercancel"]) b.addEventListener(k, () => { b.style.background = "rgba(6,14,20,.72)"; if (up) up(); }); b.addEventListener("contextmenu", (e) => e.preventDefault()); };
  const button = (label, html) => { const b = el("button", BTN, html); b.type = "button"; b.setAttribute("aria-label", label); return b; };
  function controls(m) {
    box.innerHTML = ""; map.style.display = m === 3 ? "block" : "none"; V.halt();
    if (m === 1) { const b = button("Hold to go forward", ARROW(0)); b.style.width = b.style.height = "72px"; press(b, () => V.drive(true), () => V.drive(false)); b.addEventListener("lostpointercapture", () => V.drive(false));
      /* and from a keyboard, or a switch: held down with the space bar or Enter */
      b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) V.drive(true); } }); addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") V.drive(false); }); box.append(b, el("small", "font:12px/1.2 Spectral,Georgia,serif;color:#c4cdd0;text-shadow:0 1px 3px #000", "Hold to go")); }
    if (m === 2) { const f = button("Forward a hundred yards", ARROW(0)), bk = button("Back a hundred yards", ARROW(180)), l = button("Turn left", ARROW(-90)), r = button("Turn right", ARROW(90)), row = el("div", "display:flex;gap:8px");
      press(f, () => ahead(92)); press(bk, () => ahead(-92, 0, true)); press(l, () => V.face((K.S.look.az + 315) % 360)); press(r, () => V.face((K.S.look.az + 45) % 360)); row.append(l, r); box.append(f, row, bk); }
  }
  /* the small map: north at the top, them in the middle, half a mile to its edge */
  const R = 800, c = map.getContext("2d"), COL = { haunt: "150,226,214", folk: "104,158,235", strange: "255,142,82", stones: "236,200,104", door: "150,246,196" };
  function draw() {
    if (map.style.display === "none" || !K.S.me) return; const s = 132 / R, C = K.C_; c.setTransform(2, 0, 0, 2, 264 / 2, 264 / 2); c.clearRect(-66, -66, 132, 132);
    c.strokeStyle = "rgba(160,220,205,.16)"; c.lineWidth = 1; for (const r of [R / 2]) { c.beginPath(); c.arc(0, 0, r * s / 2, 0, 7); c.stroke(); }
    for (const p of K.lights()) { const e = (p.e - C[0]) * s / 2, n = (p.n - C[1]) * s / 2, d = Math.hypot(e, n); if (d > 62) { if (p.k !== "door") continue; } const k = d > 62 ? 62 / d : 1, rgb = COL[p.k] || COL.haunt; c.fillStyle = "rgba(" + rgb + ",.28)"; c.beginPath(); c.arc(e * k, -n * k, p.k === "door" ? 7 : 5, 0, 7); c.fill(); c.fillStyle = "rgb(" + rgb + ")"; c.beginPath(); c.arc(e * k, -n * k, p.k === "door" ? 3 : 2, 0, 7); c.fill(); }
    /* which way they're looking */
    c.save(); c.rotate(K.S.look.az * RAD); c.fillStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 60, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0, -7); c.lineTo(4.5, 5); c.lineTo(0, 2.5); c.lineTo(-4.5, 5); c.closePath(); c.fill(); c.restore();
  }
  map.addEventListener("pointerdown", (e) => { e.preventDefault(); const b = map.getBoundingClientRect(), x = (e.clientX - b.left - 66) / 66, y = (e.clientY - b.top - 66) / 66; if (Math.hypot(x, y) > 1.02) return; V.to(x * R, -y * R); });
  setInterval(draw, 200);
  /* it never carries on by itself: not when the phone takes the finger away for a call or a swipe home, nor when the page is put away */
  for (const k of ["blur", "pagehide"]) addEventListener(k, () => V.drive(false)); document.addEventListener("visibilitychange", () => { if (document.hidden) V.drive(false); });
  /* the strip that changes between them */
  const bar = el("div", "position:fixed;z-index:99;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 132px);display:flex;gap:6px;font:600 13px/1 system-ui,sans-serif"), NAMES = ["Hold to go", "Steps", "Small map"]; let mode = Math.max(1, Math.min(3, +new URLSearchParams(location.search).get("move") || 1));
  NAMES.forEach((n, i) => { const b = el("button", "flex:1;padding:9px 4px;border-radius:8px;border:1px solid rgba(160,220,205,.5);font:inherit;color:#dfeee9"); b.type = "button"; b.textContent = (i + 1) + ". " + n; b.onclick = () => { mode = i + 1; show(); }; bar.append(b); }); document.body.append(bar);
  function show() { [...bar.children].forEach((b, i) => { const on = i + 1 === mode; b.style.background = on ? "rgba(20,70,58,.92)" : "rgba(6,14,20,.82)"; b.setAttribute("aria-pressed", on); }); controls(mode); }
  show();
})();
