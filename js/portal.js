/* The Haunted Isles: the portal on the map, at both ends. Pale green light going slowly round and in, like water down a hole, so that it's never taken for one of the map's own lights.
   James, 1 January 2027, 20:59: "it could be kind of swirling on the map... a bit more obvious... that calls you to it. So you go to the map, that's your home button." Touched, it goes to the crossing. ADDING.md, "The portal on the map" */
window.Portal = function (map, at, href, name) {
  "use strict";
  const S = 200, r = Math.min(2, devicePixelRatio || 1), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = Math.PI * 2, R = Math.random;
  const box = document.createElement("div"); box.className = "portal-at"; box.innerHTML = '<div><canvas aria-hidden="true"></canvas><a href="' + href + '" aria-label="' + name + '. Opens the crossing"></a><span aria-hidden="true">' + name + "</span></div>";
  const in_ = box.firstChild, cv = in_.firstChild, c = cv.getContext("2d"); cv.width = cv.height = S * r; cv.style.width = cv.style.height = S + "px"; c.scale(r, r);
  /* one soft dot, made once */
  const dot = document.createElement("canvas"); dot.width = dot.height = 32; { const x = dot.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(236,255,246,1)"); g.addColorStop(0.25, "rgba(150,246,196,.7)"); g.addColorStop(1, "rgba(90,220,160,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
  /* black water under it, or it's lost among the lights of a crowded town */
  const pool = document.createElement("canvas"); pool.width = pool.height = 200; { const x = pool.getContext("2d"), g = x.createRadialGradient(100, 100, 0, 100, 100, 92); g.addColorStop(0, "rgba(3,12,11,.94)"); g.addColorStop(0.62, "rgba(3,12,11,.84)"); g.addColorStop(1, "rgba(3,12,11,0)"); x.fillStyle = g; x.fillRect(0, 0, 200, 200); }
  /* each comes in from the rim along one of three arms and quickens as it nears the middle. Some stray from the arm, or it looks like a drawing of a spiral */
  const M = Array.from({ length: 300 }, () => ({ u: R(), v: 0.05 + R() * 0.06, arm: Math.floor(R() * 3) * TAU / 3, off: (R() + R() + R() - 1.5) * 0.62, z: 1.2 + R() * R() * 4.4, b: 0.35 + R() * 0.65, w: R() * 9 }));
  const paint = (t) => {
    c.clearRect(0, 0, S, S); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.drawImage(pool, 0, 0, S, S); c.globalCompositeOperation = "lighter"; const q = S / 2, beat = 0.86 + 0.09 * Math.sin(t * 0.9) + 0.05 * Math.sin(t * 2.3 + 1);
    c.globalAlpha = 0.17 * beat; c.drawImage(dot, q - 52, q - 52, 104, 104); c.globalAlpha = 0.85 * beat; c.drawImage(dot, q - 11, q - 11, 22, 22);
    for (const m of M) { const k = 1 - m.u, d = 5 + 68 * Math.pow(k, 1.15), a = m.arm + m.off * (0.35 + 0.65 * k) + t * 0.32 + 5.2 * Math.pow(m.u, 1.35) + 0.06 * Math.sin(t * 0.7 + m.w), fade = Math.min(1, m.u * 5) * Math.min(1, (1 - m.u) * 7);
      c.globalAlpha = 0.85 * m.b * fade * beat; const z = m.z * (1.5 - 0.5 * m.u); c.drawImage(dot, q + Math.cos(a) * d - z, q + Math.sin(a) * d * 0.94 - z, z * 2, z * 2); }
  };
  let last = 0, seen = true, T = 20;
  const step = (n) => { if (!box.isConnected) return; requestAnimationFrame(step); if (document.hidden || !seen || n - last < 33) return; const dt = Math.min(0.1, (n - last) / 1000); last = n; T += dt; for (const m of M) { m.u += m.v * dt * (0.7 + 1.5 * m.u); if (m.u > 1) { m.u = 0; m.off = (R() + R() + R() - 1.5) * 0.62; } } paint(T); };
  /* smaller from far out, when its name goes too. Close in it stands just above the place's own light, so that can still be touched */
  const fit = () => { const z = map.getZoom(), k = Math.max(0, Math.min(1, (z - 5) / 8)); in_.style.transform = "translateY(" + (-82 * Math.max(0, Math.min(1, (z - 11.5) / 1.5))).toFixed(1) + "px) scale(" + (0.42 + 0.58 * k).toFixed(3) + ")"; box.classList.toggle("named", z > 7.5); const p = map.project(at), e = map.getContainer(); box.style.transform = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px)"; seen = p.x > -90 && p.y > -90 && p.x < e.clientWidth + 90 && p.y < e.clientHeight + 90; };
  const sheet = document.createElement("div"); sheet.className = "portal-in"; sheet.append(box); (document.getElementById("light") || map.getContainer()).after(sheet); map.on("move", fit); map.on("resize", fit); fit();   /* after the lights, which are a layer of their own over the whole map, or they shine through it */ if (calm) paint(T); else requestAnimationFrame(step); requestAnimationFrame(() => box.classList.add("on")); return box;
};
