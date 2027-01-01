/* The Haunted Isles: a strip for finding what makes a phone struggle in Second sight. Only on the test site's visit pages, and only with ?try on the address (js/veil-visit.js fetches it). Never linked to.
   It shows how many pictures a second the phone is managing (60 is the most), and turns three things off and on, so that James can say which one cures it. */
(function () {
  "use strict";
  const bar = document.createElement("div"); bar.id = "try-bar"; bar.style.cssText = "position:fixed;z-index:99;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 150px);display:flex;gap:6px;align-items:center;font:600 13px/1 system-ui,sans-serif;color:#dfeee9;pointer-events:none";
  const n = document.createElement("b"); n.style.cssText = "min-width:92px;padding:9px 8px;border-radius:8px;background:rgba(6,14,20,.82);text-align:center"; n.textContent = "Counting\u2026"; bar.append(n);
  const SW = [
    ["Sound", () => window.VeilSound && VeilSound.loud(), () => VeilSound.turn()],
    ["Land lights", () => Veil.land.lights.on(), () => Veil.land.look(Veil.land.lights.on() ? 0 : 3)],
    ["Ghosts drawn", () => !window.__noGhosts, () => { window.__noGhosts = !window.__noGhosts; }]
  ];
  for (const [name, on, flip] of SW) { const b = document.createElement("button"); b.type = "button"; b.style.cssText = "flex:1;padding:9px 4px;border-radius:8px;border:1px solid rgba(160,220,205,.5);font:inherit;color:inherit;pointer-events:auto"; const show = () => { const y = !!on(); b.textContent = name + (y ? ": on" : ": off"); b.style.background = y ? "rgba(20,70,58,.9)" : "rgba(60,20,20,.9)"; b.setAttribute("aria-pressed", y); }; b.onclick = () => { try { flip(); } catch (e) { /* not there yet */ } setTimeout(show, 60); }; setTimeout(show, 1500); bar.append(b); }
  document.body.append(bar);
  /* the ghosts and the spirit guide are all drawn through Ghosts.draw and Guide.draw */
  const wrap = (o, k) => { if (!o || !o[k] || o[k].tried) return; const f = o[k]; o[k] = function () { if (window.__noGhosts) return 0; return f.apply(this, arguments); }; o[k].tried = true; };
  setInterval(() => { wrap(window.Ghosts, "draw"); wrap(window.Guide, "draw"); }, 500);
  let c = 0, t0 = performance.now(), low = 99; const tick = (t) => { c++; if (t - t0 >= 1000) { const f = Math.round(c * 1000 / (t - t0)); low = Math.min(low, f); n.textContent = f + " a second"; n.style.background = f < 20 ? "rgba(120,20,20,.9)" : f < 40 ? "rgba(110,80,10,.9)" : "rgba(6,14,20,.82)"; n.title = "Lowest so far: " + low; c = 0; t0 = t; } requestAnimationFrame(tick); }; requestAnimationFrame(tick);
})();
