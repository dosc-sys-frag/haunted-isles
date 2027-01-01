/* The Haunted Isles: what makes the spirit guide seem alive when nobody's doing anything with him. James, 31 December 2026, 23:31: "It needs to feel like you have a real creature in your phone. Real creatures don't have set patterns, aren't that predictable and rarely do or say the same thing twice". From what was talked through he picked his first minute, a body to deal with, getting things wrong and noticing the world (23:34), and the frightened sounds broken up: "it's the same few sounds over and over and over again".
   The rule: something has to have happened for him to do a thing, and what he does next goes by it. Not a list on a timer. So a noise comes from what his body's doing, and nothing comes twice running (other).
   body()   goes on all the time, on top of whatever else he's doing: his weight, his breath after a run, and his head going after a moth
   fright() what being near a bad ghost does to him, from the first gasp to the breath out when it's over
   antic()  the habits: busy (what he's at when somebody arrives), itch, yawn, snatch (at the moth, and misses) and heed (his companion makes a noise)
   js/veil-pet.js fetches it, and works without it till it lands. On his card (js/guide-home.js) there's no sound, and speaking does nothing. */
window.GuideLife = function (X, PET_) {
  "use strict";
  const { G, M, clamp, smooth, rustle, spot, R, S, p, shares, doing, PAL, drift } = PET_, MO = X.MO;
  const wait = (least, more, most = 1e9) => Math.min(most, least - more * Math.log(1 - R())), up = (u, a, b) => smooth((u - a) / (b - a)), hump = (u, a, b, c, d) => up(u, a, b) * (1 - up(u, c, d));
  /* one of these by weight, but never either of the last two there were */
  const past = {}; function other(name, V) { const L = past[name] || (past[name] = []); let all = 0; const K_ = Object.keys(V).filter((k) => V[k] > 0 && !L.includes(k)); for (const k of K_) all += V[k]; let r = R() * all; const k = K_.find((x) => (r -= V[x]) <= 0) || K_[0]; if (k) { L.push(k); if (L.length > 2) L.shift(); } return k; }
  const bit = (k, l = 1) => PET_.bit(k, l);

  /* ---------- his body ---------- */
  /* James, 1 January 2027, 07:13: "A few times it sounded like he was panting. I don't want that kind of panting noise. That was a bit too repetitive and higher." So it's only seen, and he lets out one low breath when he stops. Nothing he does may be a run of quick breaths */
  let blown = 0, lean = [0, 0], to = [0, 0], leanAt = 0, wind = 0, ph = 0, was = null, moth = null, mothAt = 0, plan = null, head = 0;
  function body(o) {
    const { t, dt } = o, k = X.habit(), rest = !X.playing() && !X.riding() && !X.led(); MO.mouth = 0; MO.shut = 0; if (!G.want) { was = moth = null; wind = 0; return; }
    /* he comes up with his back to them already, because he was in the middle of something */
    if (G.fresh) { if (!plan || plan.born !== G.born) plan = { born: G.born, s: R() < 0.5 ? -1 : 1, k: other("busy", { itch: 1.2, ground: 1.2, nap: new Date().getHours() >= 22 || new Date().getHours() < 7 ? 1.6 : 0.6 }), will: p().trust < 0.3 || PET_.wary() }; if (PET_.opens() && !k) MO.turn = 2.6 * plan.s; }
    if (G.up < 0.97) { was = null; return; }
    /* he shifts his weight, stays like that, and shifts again */
    if (t > leanAt) { leanAt = t + wait(3, 6, 24); to = R() < 0.25 ? [0, 0] : [0.17 * (2 * R() - 1), 0.2 * (2 * R() - 1)]; } for (const i of [0, 1]) lean[i] += (to[i] - lean[i]) * Math.min(1, dt * 1.3); if (rest) { MO.side += lean[0]; MO.tilt += lean[1]; MO.hop -= 0.03 * Math.min(1, 2.5 * Math.abs(to[0] - lean[0])); }
    /* out of breath. It goes by how far and how fast he's been, so a long throw does it and a short one doesn't */
    const v = was ? Math.hypot(G.e - was[0], G.n - was[1]) / Math.max(dt, 0.001) : 0; was = [G.e, G.n]; if (v < 90) wind = clamp(wind + dt * (0.3 * S(v, 2.5, 9) * (0.7 + PET_.heavy()) - (v < 1.5 ? 0.1 : 0)), 0, 1);
    if (wind > 0.12 && v < 1.5) { ph += dt * (0.62 + 0.75 * wind) * (1 + 0.25 * drift(t * 0.6, 411)); if (ph > 1) ph -= 1; if (wind > 0.35 && !X.led() && t > blown) { blown = t + 14 + 10 * R(); bit("blow", 0.6 + 0.4 * wind); } const b = 0.5 - 0.5 * Math.cos(ph * 6.283); MO.hop -= 0.045 * wind * b; MO.tilt += 0.1 * wind * b; MO.mouth = 0.55 * wind * b; }
    mothing(o, k, rest);
  }
  /* now and then a moth comes by, drawn to his light. He may not see it. If he does his head goes round after it, a little late, and sometimes he has a go at it */
  function mothing(o, k, rest) {
    const { t, dt, V } = o; if (!mothAt) mothAt = t + wait(12, 16, 60); const quiet = rest && !X.busy() && !o.beside && PET_.fear < 0.1 && !PET_.asleep();
    if (!moth && t > mothAt) { if (!quiet) { mothAt = t + 8; return; } const d = Math.max(2, Math.hypot(G.e, G.n) - 0.35), w = d * o.W / 2 / o.F + 0.3, s = R() < 0.5 ? -1 : 1, look = Math.atan2(V.f[0], V.f[1]); moth = { t, s, w, d, look, x: -s * w, v: 0.42 + 0.3 * R(), z: 1 + 0.55 * R(), q: 99 * R(), see: R() < 0.85 ? t + 0.7 + 1.6 * R() : 1e9, go: R() < 0.34 }; }
    let want = 0; if (moth) { const m = moth, slow = m.off ? 3.2 : 0.35 + 0.65 * (0.5 + 0.5 * drift(t * 0.7, m.q)) + 0.5 * S(Math.abs(m.x), 0.3, 1.2); m.x += m.s * m.v * slow * dt; m.z += ((m.off ? 1.4 : 0.35 * drift(t * 1.7, m.q + 5)) - (m.off ? 0 : 0.5 * (m.z - 1.25))) * dt;
      const a = m.look, X_ = m.x, side = [Math.cos(a), -Math.sin(a)], e = Math.sin(a) * m.d + side[0] * X_, n = Math.cos(a) * m.d + side[1] * X_; m.P = spot(o, e, n, m.z + 0.05 * Math.sin(t * 7.3 + m.q)); const dx = m.P ? m.P[0] - (G.face || m.P[0]) : 0;
      if (t > m.see && !m.off && m.P && Math.abs(dx) < 190) { want = 1.15 * clamp(dx / 85, -1, 1); if (m.go && Math.abs(dx) < 62 && quiet && (!k || k === "itch") && PET_.L.crawl < 0.3) { m.go = false; doing.side = dx < 0 ? -1 : 1; X.begin("snatch"); } }
      if (m.x * m.s > m.w + 0.4 || t - m.t > 30 || !m.P && t - m.t > 3) { moth = null; mothAt = t + wait(35, 45, 170); } }
    head += ((k && k !== "itch" ? 0 : want) - head) * Math.min(1, dt * 3.2); MO.yaw += head;
  }
  function draw(o) { const m = moth, P = m && m.P; if (!P || !G.want) return; const a = up(o.t - m.t, 0, 1.2), r = clamp(0.036 * P[2], 2.6, 11), f = Math.abs(Math.sin(o.t * 21 + m.q)), hz = o.haze; hz(P[0], P[1], r * 3.4, r * 3.4, "236,232,214", 0.2 * a); for (const s of [-1, 1]) hz(P[0] + s * r * (0.35 + 0.5 * f), P[1] - r * 0.25 * f, r * (0.4 + 0.75 * f), r * 0.95, "236,232,214", 0.62 * a); hz(P[0], P[1], r * 0.35, r * 0.75, "255,252,240", 0.9 * a); }

  /* ---------- frightened ---------- it has a shape. He sees it, and gasps, and there's nothing at all for a while. Then his body gives him away, a different way each time, and more of it the nearer they are. When it's over he lets his breath out. The mean one won't admit to it, and grumbles */
  const FR = { on: 0, next: 0, gasped: -99, chat: -9, gulp: -9, sour: 0 };
  function fright(o, fear, bad, d) {
    const { t } = o, near = S(d, 220, 25), jump = () => { FR.f = t; }; if (!G.want || G.up < 0.97) { FR.on = 0; return; }
    if (bad >= 0.8 && fear <= 0.4 && shares().mean > 0.4) { if (!FR.sour) FR.sour = t + wait(2, 3); if (t > FR.sour) { FR.sour = t + wait(9, 13, 50); const k = other("sour", { huff: 1.2, growl: 1, hush: 1, sniff: 0.6 }); k === "growl" ? PET_.speak(0.7, "cross") : k !== "hush" && bit(k, 0.9); } } else FR.sour = 0;
    if (!FR.on) { if (fear > 0.4) { FR.on = t; FR.next = t + wait(3.5, 3, 11); if (t - FR.gasped > 25) { FR.gasped = t; bit("gasp"); jump(); } } }
    else if (fear < 0.2) { const long = t - FR.on; FR.on = 0; if (long > 6 && X.habit() !== "shiver") { bit("relief"); if (!X.busy() && !X.playing() && !X.habit() && R() < 0.6) setTimeout(() => G.want && !X.busy() && !X.playing() && !X.habit() && X.begin("shiver"), 1500); } }
    else if (t > FR.next) {
      const k = other("fright", { hush: 2.6 - 2 * near, chatter: 1.3, swallow: 1.2, creak: 0.9, held: 0.5 + 0.9 * near, whimper: 0.4 + 0.9 * near, voice: 0.35, drip: 0.7, sniff: 0.5 }); FR.next = t + (k === "hush" ? wait(7, 6, 24) : wait(2.6, 5, 17)) * (1 - 0.5 * near);
      if (k === "voice") { PET_.speak(0.75, "afraid"); jump(); } else if (k !== "hush") { bit(k, 0.75 + 0.35 * R()); if (k === "chatter") FR.chat = t; if (k === "swallow") FR.gulp = t; if (k === "whimper") jump(); } }
    if (t - FR.chat < 1.3) MO.tilt += 0.09 * Math.sin(t * 58) * (1 - (t - FR.chat) / 1.3); if (t - FR.gulp < 0.7) MO.hop -= 0.035 * Math.sin((t - FR.gulp) / 0.7 * Math.PI);
  }
  const flinch = () => FR.f || -9;

  /* ---------- when he talks to himself ---------- half of it isn't his voice at all */
  function mutter() { const s = shares(), k = other("mutter", { voice: 2.4, sniff: 0.8, sigh: 0.9, drip: 0.8, hum: 0.5 + 1.2 * s.friend + s.bouncy, huff: 0.4 + 1.5 * s.mean + s.brood, creak: 0.4 + s.husk, swallow: 0.4 }); if (k === "voice" || !k) PET_.speak(0.75); else bit(k, 0.8); }
  /* and as he goes along. The drag of him isn't the same twice, and it isn't always that */
  function drag(L) { const big = L.size > 1.2; if (L.crawl > 0.5) { const n = 1 + (R() * 3 | 0); for (let i = 0, a = 0; i < n; i++) { rustle(0.05, 700 + 200 * R(), 380, 0.03 + 0.025 * R(), a); a += 0.07 + 0.1 * R(); } return; }
    const k = other("drag", { drag: 2, slip: 1.2, drip: 1, creak: big ? 1 : 0.3, hush: 1.4 }); if (k === "drag") rustle((0.7 + 0.8 * R()) * (0.6 + 0.6 * L.size), big ? 110 : 220 + 90 * R(), big ? 150 : 330 + 110 * R(), (0.035 + 0.02 * R()) + 0.06 * Math.max(0, L.size - 1)); else if (k === "slip") { rustle(0.28 + 0.2 * R(), 420, 210, 0.04); if (R() < 0.5) rustle(0.2, 300, 180, 0.03, 0.4 + 0.3 * R()); } else if (k !== "hush") bit(k, 0.6); }

  /* ---------- the habits ---------- */
  const HAB = { busy: 8.5, itch: 5, yawn: 5.4, snatch: 4.4, heed: 5 };
  /* one hand up to his head and away at it, in bursts, with a stop between */
  const scratch = (t, k) => { const on = S(drift(t * 0.9, 420) + 0.35, 0, 0.25); M.fold = 1 + on; M.quick = 0.5; M.ra = k; M.tilt += k * (0.95 + 0.09 * Math.sin(t * 23 - 0.6) * on); M.side += 0.1 * k; if (on > 0.6 && k > 0.5 && t > (doing.sc || 0)) { doing.sc = t + wait(0.5, 0.5, 2); bit("itch", 0.8 * k); } };
  const step = (n) => ((doing.g || 0) < n ? ((doing.g = n), true) : false);
  function busy(o, u) {
    const t = o.t, P = plan || { s: 1, k: "itch", born: 0 }, s = P.s; if (!doing.at || doing.for !== P.born) { doing.for = P.born; doing.at = 0.3 + 0.24 * R(); doing.more = R() < 0.35; doing.way = P.will ? "off" : p().trust > 0.72 && p().full > 0.3 ? "come" : p().full < 0.25 ? "beg" : R() < 0.5 ? "come" : "look"; } step(1);
    const at = doing.at, on = 1 - up(u, at, at + 0.03), turn = up(u, at + 0.09, at + 0.19), back = 1 - turn; MO.turn = 2.6 * s * back; M.yaw = 0.8 * s * hump(u, at + 0.1, at + 0.14, at + 0.18, at + 0.27);
    if (P.k === "itch") { const again = doing.more ? hump(u, at + 0.2, at + 0.23, at + 0.34, at + 0.38) : 0; scratch(t, Math.max(on * up(u, 0, 0.05), again)); }
    else if (P.k === "ground") { const e = 1 - up(u, at, at + 0.14); M.dip = 0.17 * e * up(u, 0, 0.07); M.nod = -0.7 * e; M.tilt = 0.3 * s * e + 0.12 * Math.sin(t * 1.7) * on; M.ra = 0.34 * on * S(drift(t * 0.6, 431), 0, 0.3); M.side = 0.2 * s * e; }
    else { const e = 1 - up(u, at, at + 0.02); M.shut = u < at ? 1 : 0; M.dip = 0.12 * e + 0.012 * Math.sin(t * 1.3) * e; M.tilt = 0.95 * s * e; M.hop = 0.05 * hump(u, at, at + 0.012, at + 0.02, at + 0.06); if (u > at + 0.24 && u < at + 0.32) M.shut = (u * 60 | 0) % 2; }
    if (u > at && step(2)) bit(P.k === "nap" ? "gasp" : "sniff", P.k === "nap" ? 0.6 : 0.8);
    /* he's seen them. What he makes of it goes by how they've been getting on */
    const e = hump(u, at + 0.24, at + 0.36, 0.88, 1); if (doing.way === "come") { M.big = 1 + 0.13 * e; M.tilt += 0.45 * s * Math.sin(t * 1.3) * e; } else if (doing.way === "off") { MO.turn = 2.6 * s * Math.max(back, 0.8 * e); M.dip += 0.06 * e; } else if (doing.way === "beg") { M.la = 0.4 * e; M.ra = Math.max(M.ra, 0.4 * e); M.nod += 0.5 * Math.sin(t * 2.2) * e; } else M.tilt += 0.55 * s * e;
    if (u > at + 0.32 && step(3)) doing.way === "come" ? PET_.speak(0.8, "content") : doing.way === "beg" ? PET_.speak(0.8, "want") : bit(doing.way === "off" ? "huff" : "sniff", 0.7);
  }
  const calm = (o, k) => { MO.joy *= Math.exp(-o.dt * 9 * k); };   /* he can't be grinning while his mouth's doing something else */
  function antic(o, k, s, u) {
    const t = o.t; calm(o, k === "busy" ? 1 - up(u, 0.6, 0.72) : k === "snatch" ? 1 : k === "itch" ? 0.5 : hump(u, 0, 0.1, 0.7, 0.9)); if (k === "busy") return busy(o, u);
    if (k === "itch") { const e = hump(u, 0, 0.14, 0.82, 1); M.yaw = 0.35 * s * e; scratch(t, e); return; }
    if (k === "yawn") { /* it builds, he can't stop it, his arms come out with it, and he shakes it off */ const e = hump(u, 0.08, 0.36, 0.52, 0.66); M.mouth = 2.1 * e; M.nod = 0.75 * e; M.shut = u > 0.24 && u < 0.62 ? 1 : 0; M.la = 0.5 * hump(u, 0.2, 0.42, 0.52, 0.72); M.ra = 0.42 * hump(u, 0.26, 0.46, 0.54, 0.74); M.hop = 0.05 * e; M.tilt = 0.3 * s * e + 0.3 * Math.sin(t * 24) * hump(u, 0.76, 0.8, 0.84, 0.92); if (u > 0.1 && step(1)) bit("yawn"); return; }
    if (k === "snatch") { /* down, up at it, and he's gone past himself. Then he looks to see whether anybody saw, and then he was never doing it */ const d = doing.side || s, go = hump(u, 0.17, 0.22, 0.3, 0.46); M.dip = 0.13 * hump(u, 0, 0.13, 0.16, 0.2) + 0.15 * hump(u, 0.27, 0.32, 0.38, 0.5); M.ra = go; M.la = 0.7 * hump(u, 0.27, 0.31, 0.38, 0.48); M.side = 0.5 * d * go; M.tilt = 1.05 * d * hump(u, 0.18, 0.28, 0.34, 0.5); M.go = 0.24 * d * hump(u, 0.18, 0.28, 0.36, 0.56); M.quick = go; M.yaw = 0.95 * d * (1 - up(u, 0.4, 0.5)) + 1.25 * -d * hump(u, 0.74, 0.82, 0.92, 1); M.nod = -0.15 * hump(u, 0.5, 0.54, 0.7, 0.76); if (u > 0.17 && step(1)) { bit("swipe"); if (moth) moth.off = 1; } if (u > 0.3 && step(2)) bit("oops", 0.8); return; }
    if (k === "heed") { /* what was that? */ const at = PAL.e == null ? null : spot(o, PAL.e, PAL.n, PAL.z + 0.2), y = at ? clamp((at[0] - (G.face || at[0])) / 90, -1.2, 1.2) : 0, e = hump(u, 0.16, 0.24, 0.8, 0.94); if (step(1)) PET_.own(); M.yaw = y * e; M.tilt = -0.4 * Math.sign(y || 1) * hump(u, 0.34, 0.44, 0.74, 0.86); M.nod = -0.25 * e; if (u > 0.5 && R() < 0.4 && doing.g === 1) { doing.g = 2; bit("sniff", 0.6); } else if (u > 0.5) doing.g = 2; }
  }
  const weigh = (V, o) => { const h = new Date().getHours(); V.itch = 1.9; V.yawn = (h >= 21 || h < 8 ? 2.2 : 0.9) + 2 * PET_.heavy(); if (PAL.k && PAL.e != null && PAL.a > 0.9 && !PAL.gone && PET_.Pl) V.heed = 1.7; };
  return { HAB, body, draw, fright, flinch, mutter, drag, antic, weigh, wait, windy: (v) => { wind = v; }, moth: (go) => { mothAt = 0.001; moth = null; if (go) setTimeout(() => { if (moth) { moth.go = true; moth.see = 0; } }, 300); }, state: () => ({ wind, moth: moth && { x: moth.x, z: moth.z, P: moth.P }, head, plan, past, FR }) };
};
