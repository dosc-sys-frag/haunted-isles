/* The Haunted Isles: the sound of the camera test (veil.html). James's own sound engine (js/sounds.js) and night wind.
   feel(): when somebody is being led to a place, its sound comes from the side it's on, and grows as they get nearer and as they turn towards it.
   tap(): each kind of thing has a sound of its own when it's touched. Nothing here has a beat, and nothing loops. */
window.VeilSound = (function () {
  "use strict";
  const BED = "SA1|80.45.0|wind.46.0.30.0.20.25.15.45|owl.60.0.99.0.35.85";
  const TAP = { haunt: ["ghost", { vol: 0.7, far: 0.55, pack: 0.2 }], stones: ["choir", { vol: 0.62, high: 0.4, vowel: 0.2 }], folk: ["glass", { vol: 0.7, high: 0.62, many: 0.5, far: 0.45 }], strange: ["swell", { vol: 0.62, length: 0.4, bright: 0.6 }], ley: ["glass", { vol: 0.6, high: 0.35, many: 0.3, far: 0.6 }], road: ["glass", { vol: 0.55, high: 0.2, many: 0.2, far: 0.7 }], shape: ["choir", { vol: 0.55, high: 0.62 }] };
  /* what a place sounds like from a way off, and closer. Each has its own nearness at which it begins */
  const FEEL = [["glass", { often: 0.55, high: 0.5, many: 0.35, far: 0.75 }, 0, 0.62], ["ghost", { often: 0.4, far: 0.75, pack: 0.3 }, 0.3, 0.72], ["choir", { often: 0.6, high: 0.4, voices: 0.5 }, 0.5, 0.66], ["whispers", { often: 0.5, far: 0.8, soft: 0.9, drawn: 0.95, many: 0.3, mixlong: 0.99 }, 0.72, 0.36]];
  let ac = null, out = null, bus = null, near = null, pan = null, hum = null, rows = [], taps = {}, on = false, loud = true, timers = [], level = -1;
  try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (e) { /* private window */ }
  const add = (b, type, p) => { const L = b.add(type, Object.assign({}, SACore.TYPES[type].defs, p)); L.start(); return L; };
  function start() {
    if (!loud || !window.SACore) return; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older phones */ } ac = ac || SACore.ctx(); if (!ac) return; ac.resume(); if (on) return; on = true;
    timers.push(setTimeout(() => { if (!on) return; out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); out.gain.setTargetAtTime(1.5, ac.currentTime, 1.4); const m = SACore.decode(BED); bus = SACore.Bus(ac, out); bus.setVolume(m.vol); bus.setEcho(m.echo); bus.setPhone(false); m.rows.forEach((r) => { const L = bus.add(r.type, r.p); L.start(); rows.push(L); }); }, 500));
  }
  /* the part that leads somebody is only made when it's wanted */
  function lead() {
    if (near || !out) return; pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); pan.connect(out); near = { bus: SACore.Bus(ac, pan), L: [] }; near.bus.setVolume(0.8); near.bus.setEcho(0.6); near.bus.setPhone(false); near.L = FEEL.map((f) => add(near.bus, f[0], Object.assign({}, f[1], { vol: 0 }))); level = -1;
    /* a thin, wavering note under it all, high enough for a phone's speaker. Three voices that never quite agree */
    hum = ac.createGain(); hum.gain.value = 0; hum.connect(pan); hum.v = [523, 786, 1181].map((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.value = 0; o.connect(g).connect(hum); o.start(); return { o, g, f, i }; });
  }
  /* s: how near, 0 to 1. side: -1 left to 1 right. face: 0 turned away to 1 straight at it */
  function feel(s, side, face) {
    if (!on || !out) return; lead(); const now = ac.currentTime, k = s * (0.3 + 0.7 * face); if (pan.pan) pan.pan.setTargetAtTime(side * 0.85, now, 0.15); const t = now * 0.7;
    hum.gain.setTargetAtTime(0.004 + 0.05 * k * k, now, 0.25); hum.v.forEach((v) => { v.g.gain.setTargetAtTime(Math.max(0, 0.5 + 0.5 * Math.sin(t * (0.61 + v.i * 0.37) + v.i * 2) * Math.sin(t * 0.23 + v.i)) / (1 + v.i * 0.8), now, 0.2); v.o.frequency.setTargetAtTime(v.f * (1 + 0.012 * Math.sin(t * 0.5 + v.i * 3) + 0.05 * k), now, 0.3); });
    if (Math.abs(k - level) < 0.03) return; level = k; FEEL.forEach((f, i) => near.L[i].set("vol", f[3] * Math.max(0, Math.min(1, (k - f[2]) / 0.3)) * (0.55 + 0.45 * k)));
  }
  function quiet() { if (!near) return; const n = near, h = hum, p = pan; near = hum = pan = null; n.L.forEach((L) => L.set("vol", 0)); h.gain.setTargetAtTime(0, ac.currentTime, 0.3); setTimeout(() => { n.L.forEach((L) => L.remove()); h.v.forEach((v) => v.o.stop()); p.disconnect(); }, 2500); }
  function tap(kind) {
    if (!on || !bus) return; const [type, p] = TAP[kind] || TAP.ley, L = taps[kind] || (taps[kind] = { L: add(bus, type, Object.assign({}, p, { often: 0, vol: 0 })), t: 0 }); clearTimeout(L.t); L.L.set("vol", p.vol); if (L.L.gen && L.L.gen.poke) L.L.gen.poke(true); L.t = setTimeout(() => L.L.set("vol", 0), 8000);
  }
  function stop() { if (!on) return; on = false; timers.forEach(clearTimeout); timers = []; quiet(); const o = out, R = rows.concat(Object.values(taps).map((x) => x.L)); out = bus = null; rows = []; taps = {}; if (o) { o.gain.cancelScheduledValues(ac.currentTime); o.gain.setTargetAtTime(0, ac.currentTime, 0.3); setTimeout(() => { R.forEach((L) => L.remove()); o.disconnect(); if (!on) ac.suspend(); }, 1300); } }
  document.addEventListener("visibilitychange", () => { if (on && ac) document.hidden ? ac.suspend() : ac.resume(); });
  return { start, stop, feel, quiet, tap, loud: () => loud, turn() { loud = !loud; try { localStorage.setItem("hi-sound", loud ? "on" : "off"); } catch (e) { /* private window */ } loud ? start() : stop(); return loud; }, state: () => ({ on, near: !!near, level, vols: near && near.L.map((L) => L.p && L.p.vol) }), ac: () => ac, out: () => out };
})();
