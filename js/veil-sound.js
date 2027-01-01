/* The Haunted Isles: the sound of the camera test (veil.html). James's own sound engine (js/sounds.js) and night wind.
   feel(): when somebody is being led to a place, its sound comes from the side it's on, and grows as they get nearer and as they turn towards it. Each kind of place has a sound of its own (PATH).
   tap(): each kind of thing has a sound of its own when it's touched. Nothing here has a beat, except for the drummer boy, and nothing loops. */
window.VeilSound = (function () {
  "use strict";
  /* James, 28 December: "it's also killing the processor again". Making the wind and a low drone live, with two echoes, took a fifth of a desktop computer by itself. So the wind is the file that the Fireside tales use (tools/bed.py), the drone is three plain low notes, there's one echo and it's short. That's about a thirteenth of the work */
  const BED = "SA1|80.45.0|owl.60.0.99.0.35.85", WIND = "SA1|80.45.0|wind.46.0.30.0.20.25.15.45";
  /* James, 28 December, on the first ones (his engine's ghost and a choir): "too camp. They should be darker and lower and not as loud". So there are no voices that sing or wail here now */
  const TAP = { stones: ["glass", { vol: 0.34, high: 0.06, many: 0.2, far: 0.8 }], folk: ["glass", { vol: 0.34, high: 0.24, many: 0.3, far: 0.75 }], ley: ["glass", { vol: 0.3, high: 0.12, many: 0.2, far: 0.8 }], road: ["glass", { vol: 0.28, high: 0, many: 0.1, far: 0.85 }], shape: ["glass", { vol: 0.3, high: 0.18, many: 0.3, far: 0.8 }] };
  /* what a place sounds like from a way off, and closer. Each has its own nearness at which it begins */
  const FEEL = [[41, 0.34, 0, 0.5], [55, 0.3, 0.18, 0.5]];   /* a note, how loud, how near it begins, and the most it gets to */
  let heard = false, ac = null, out = null, bus = null, near = null, pan = null, rows = [], taps = {}, on = false, loud = true, timers = [], level = -1, room = null, echo_ = null, hiss = null, next = 0;
  try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (e) { /* private window */ }
  const add = (b, type, p) => { const L = b.add(type, Object.assign({}, SACore.TYPES[type].defs, p)); L.start(); return L; };
  const short = (b) => { const o = b.send && b.send.buffer; if (!o) return; const n = Math.min(o.length, o.sampleRate * 2.2 | 0), f = o.sampleRate * 0.7 | 0, q = ac.createBuffer(o.numberOfChannels, n, o.sampleRate); for (let c = 0; c < o.numberOfChannels; c++) { const d = o.getChannelData(c).slice(0, n); for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f; q.copyToChannel(d, c); } b.send.buffer = q; };
  let gust = null; function blow() { const to = out; fetch("audio/bed_e5543339.mp3").then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then((b) => { if (!on || out !== to) return; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.25; s.loopEnd = 0.25 + Math.floor(b.duration - 0.9); s.connect(to); s.start(0, 0.25 + Math.random() * (b.duration - 2)); gust = s; }).catch(() => { if (on && out === to) SACore.decode(WIND).rows.forEach((r) => { const L = bus.add(r.type, r.p); L.start(); rows.push(L); }); }); }
  /* wait: get the phone's leave to make a sound, which it only gives straight from a tap, and then say nothing. The wind comes in when the land is up, or when a ghost is close: swell() (James, 29 December: "sound could come in once a few things have loaded. It's visual feedback that matters most until they're near a ghost") */
  let soon = false;
  function start(wait) {
    if (!loud || !window.SACore) return; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older phones */ } ac = ac || SACore.ctx(); if (!ac) return; ac.resume(); if (on) return; on = heard = true; soon = false; if (!wait) swell(500);
  }
  function swell(ms) {
    if (!on || soon) return; soon = true; timers.push(setTimeout(() => { if (!on) return; out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); out.gain.setTargetAtTime(1, ac.currentTime, 2.4); const m = SACore.decode(BED); bus = SACore.Bus(ac, out); bus.setVolume(m.vol); bus.setEcho(m.echo); bus.setPhone(false); short(bus); blow(); const B = bus; m.rows.forEach((r) => timers.push(setTimeout(() => { if (!on || bus !== B) return; const L = B.add(r.type, r.p); L.start(); rows.push(L); }, 5000 + Math.random() * 16000))); }, ms || 0));
  }
  /* the part that leads somebody is only made when it's wanted.
     James, 1 January 2027, 19:36: "I love the sound of when you take the ghost path and it takes you to the thing, the bass and the throbbing, the noise in the background. But I think we need different sounds for different types of location. So folklore and strange places should have a different noise." He heard five recordings and passed them at 19:45 ("Those sounds are perfect"). So each kind of place keeps the same shape, a low pair of notes that throb and something that comes and goes at uneven gaps, and has its own notes and its own thing. Hauntings are as they were.
     Each row of notes: the note, how loud, how near it begins, the most it gets to, and for strange places its own copies and which way it drifts. r: the copies of each note (the one a little sharp is the throb). g: how loud each copy is */
  const KIND = { folk: "folk", strange: "strange", crop: "strange" /* James, 1 January 2027, 19:57: crop circles "shouldn't be the haunting one. They're a slightly stranger one" */, stones: "stones", old: "stones", ley: "lines", road: "lines", shape: "lines", trail: "lines" };
  const HAUNT = { notes: FEEL, r: [1, 1.011, 1.502], g: [1, 0.9, 0.35] };
  /* the other kinds' notes and sounds are in js/veil-paths.js, which comes after the page is up (James, 1 January 2027, 20:14). If somebody's on a path before it's here, there's only the wind until it is. If it can't be had at all, they get the haunting's */
  let asked = 0; const paths = () => { if (window.PathSound) return true; if (!asked && window.Later) { asked = 1; Later.get("pathlib").catch(() => { asked = 2; }); } return false; };
  function lead(kind) {
    kind = KIND[kind] || "haunt"; if (kind !== "haunt" && !paths() && (asked === 2 || !window.Later)) kind = "haunt"; if (near && near.kind !== kind) quiet(); if (near || !out || (kind !== "haunt" && !window.PathSound)) return; const P = kind === "haunt" ? HAUNT : PathSound.PATH[kind], os = [];
    pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); pan.connect(out); let into = pan; if (P.cut) { into = ac.createBiquadFilter(); into.type = "lowpass"; into.frequency.value = P.cut; into.connect(pan); }
    const wave = P.reed ? ac.createPeriodicWave(new Float32Array(P.reed.length + 1), Float32Array.from([0].concat(P.reed)), { disableNormalization: true }) : null;
    near = { kind, os, n: [], dr: 0, at: 0, once: false, L: P.notes.map(([f, d, from, most, r, g_, way]) => { const g = ac.createGain(); g.gain.value = 0; g.connect(into); const N = (r || P.r).map((h, i) => { const o = ac.createOscillator(), q = ac.createGain(); if (wave) o.setPeriodicWave(wave); o.frequency.value = f * h; q.gain.value = (g_ || P.g)[i]; o.connect(q).connect(g); o.start(); o.way = way || 0; os.push(o); return o; }); return { from, most, set: (k, v) => g.gain.setTargetAtTime(v * d, ac.currentTime, 1.2), remove: () => { N.forEach((o) => o.stop()); g.disconnect(); } }; }) }; level = -1;
    if (P.wire) { const W = P.wire.map((h) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 55 * h; g.gain.value = 0; o.connect(g).connect(pan); o.start(); return { o, g, h }; }); near.wire = W; near.x = { off: () => W.forEach((w) => w.g.gain.setTargetAtTime(0, ac.currentTime, 0.8)), remove: () => W.forEach((w) => { w.o.stop(); w.g.disconnect(); }) }; }
    next = ac.currentTime + 2.5; near.t1 = ac.currentTime + 6 + Math.random() * 6; if (kind !== "haunt") gear();
  }
  /* what the breath and every sound in js/veil-paths.js are made from: a long stretch of hiss, and one echo that they all share, because two or three echoes at once are hard work for a phone */
  function gear() {
    const R = Math.random;
    if (!hiss) { const n = ac.sampleRate * 6; hiss = ac.createBuffer(1, n, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1; }
    if (!room) { const n = Math.floor(ac.sampleRate * 2.6), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (R() * 2 - 1 - y) * (0.16 * (1 - u) + 0.02); d[i] = y * Math.pow(1 - u, 2.6) * Math.min(1, i / 900); } } room = b; }
    if (!echo_ || echo_.to !== out) { echo_ = ac.createConvolver(); echo_.buffer = room; echo_.to = out; echo_.connect(out); }
  }
  /* something breathing out, slowly, a long way down. Air through a big hollow place, with a rough low note inside it that sinks as it goes. Never the same twice */
  function breath(to, loud_) {
    const now = ac.currentTime + 0.05, R = Math.random, long = 3.6 + R() * 2.6, up = long * (0.3 + R() * 0.15), low = 0.85 + R() * 0.3;
    gear();
    const out_ = ac.createGain(), wet = ac.createGain(), env = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1000; lp.connect(env); env.connect(out_); out_.gain.value = wet.gain.value = loud_; out_.connect(to); env.connect(wet).connect(echo_);
    env.gain.setValueAtTime(0, now); env.gain.linearRampToValueAtTime(1, now + up); env.gain.setTargetAtTime(0, now + up, long * 0.22);
    const src = ac.createBufferSource(); src.buffer = hiss; src.loop = true; src.start(now, R() * 5); src.stop(now + long + 2.5);
    [[250, 5, 1.5], [540, 7, 1.1], [860, 9, 0.35]].forEach(([f, q, a]) => { const b = ac.createBiquadFilter(), g = ac.createGain(); b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f * low * 1.12, now); b.frequency.linearRampToValueAtTime(f * low * 0.78, now + long); g.gain.value = a; src.connect(b).connect(g).connect(lp); });
    [62, 65.7].forEach((f) => { const o = ac.createOscillator(), g = ac.createGain(), b = ac.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * low * 1.06, now); o.frequency.linearRampToValueAtTime(f * low * 0.88, now + long); b.type = "bandpass"; b.frequency.value = 390; b.Q.value = 1.4; g.gain.value = 0.16; o.connect(b).connect(g).connect(lp); o.start(now); o.stop(now + long + 2.5); });
    setTimeout(() => { out_.disconnect(); wet.disconnect(); }, (long + 8) * 1000);
  }
  /* s: how near, 0 to 1. side: -1 left to 1 right. face: 0 turned away to 1 straight at it. inside: it's in the room with them.
     Nothing is held on and on (James, 28 December: "The constant wail of the ghost in front of me was wrong"). What grows is how close the breaths are, and how often they come. In a room there is mostly silence, and then one */
  let since_ = -99;
  function feel(s, side, face, inside, kind) {
    if (!on || !out) return; lead(kind); if (!near) return; let heard_; const now = ac.currentTime, k = s * (0.3 + 0.7 * face), v = inside ? 0.12 : k, K = near.kind; if (pan.pan) pan.pan.setTargetAtTime(side * 0.85, now, 0.15);
    if (K === "haunt") { if (now > next && k > 0.12) { since_ = now; breath(pan, inside ? 0.15 + 0.1 * Math.random() : 0.05 + 0.18 * k * k); next = now + (inside ? 13 + Math.random() * 20 : 7 + Math.random() * (18 - 9 * k)); } }
    else if ((heard_ = PathSound.step({ ac, out, pan, near, now, k, v, next, hiss, echo_ }))) { since_ = now; next = heard_; }
    if (Math.abs(v - level) < 0.03) return; level = v; near.L.forEach((L) => L.set("vol", L.most * Math.max(0, Math.min(1, (v - L.from) / 0.3)) * (0.55 + 0.45 * v)));
  }
  /* a wartime radio: the one behind the hag stone and Dover Castle in Strange Advantages, with its hiss, its whistles, voices through a wall, and Morse. James, 28 December, 21:02: "It would be good to get that on the veil... if we got near to any of those locations".
     It's only made when there's one within range, and it goes when they've gone. k: how near, 0 to 1. side: -1 left to 1 right. face: 0 turned away to 1 straight at it. Turning the phone is what tunes it: away from the place there's only hiss, and it comes clear as they come round. word: what the Morse spells */
  let set_ = null; function radio(k, side, face, word) {
    if (!on || !out) return; if (set_ && (k <= 0 || set_.word !== word)) { const R = set_; set_ = null; R.L.set("vol", 0); setTimeout(() => { R.L.remove(); R.pan.disconnect(); }, 1600); } if (k <= 0) return; const now = ac.currentTime;
    if (!set_) { const P = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); P.connect(out); const B = SACore.Bus(ac, P); B.setVolume(0.8); B.setEcho(0); B.setPhone(false); const q = Object.assign({}, SACore.TYPES.radio.defs, { vol: 0, clear: 0.2, hiss: 0.5, voices: 0.6, morse: 0.6, heart: 0, words: [word, word, "CQ CQ", "QRV", "VVV", "DE", "K"] }), L = B.add("radio", q); L.start(); set_ = { word, L, pan: P, at: 0 }; }
    if (now - set_.at < 0.3) return; set_.at = now; if (set_.pan.pan) set_.pan.pan.setTargetAtTime(side * 0.7, now, 0.25); set_.L.set("vol", 0.5 * Math.pow(k, 1.4) * (0.75 + 0.25 * face)); set_.L.set("clear", 0.16 + 0.62 * face * (0.55 + 0.45 * k));
  }
  /* the drum of the boy at Dover. James, 28 December, 22:50: "The drummer should make drumming sounds not radio ones". The one thing here that has a beat, because his story is that it goes along the wall "quite steadily". An old rope drum with a slack skin: dull and low, with a little rattle under it, and the castle walls giving it back.
     when: seconds from now. kind: 1 a tap, 2 the heavy one, 3 a tap with a quick one just before it. k: how near, 0 to 1. From a long way off there's only the thud of it */
  const hall = () => { const n = Math.floor(ac.sampleRate * 1.5), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (Math.random() * 2 - 1 - y) * (0.3 * (1 - u) + 0.04); d[i] = y * Math.pow(1 - u, 3.2) * Math.min(1, i / 1400); } } return b; };
  let yard = null; function drum(when, kind, k, side) {
    if (!on || !out || k <= 0) return; const R = Math.random;
    if (!yard || yard.to !== out) { const p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), lp = ac.createBiquadFilter(), w = ac.createConvolver(), g = ac.createGain(), dry = ac.createGain(); w.buffer = yard ? yard.b : hall(); lp.type = "lowpass"; g.gain.value = 0.9; lp.connect(dry).connect(p); lp.connect(w).connect(g).connect(p); p.connect(out); yard = { to: out, b: w.buffer, p, lp, dry }; const n = ac.sampleRate * 0.4 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1; yard.n = b; }
    const now = ac.currentTime, at = now + Math.max(0.01, when) + 0.012 * R(); yard.lp.frequency.setTargetAtTime(420 + 4200 * k * k, now, 0.2); yard.dry.gain.setTargetAtTime(0.35 + 0.65 * k, now, 0.2); if (yard.p.pan) yard.p.pan.setTargetAtTime(side * 0.8, now, 0.15);
    const hit = (t, v, low) => { const g = ac.createGain(); g.gain.value = v * (0.88 + 0.24 * R()) * (0.1 + 0.5 * k * k); g.connect(yard.lp); for (const [f, a, len] of [[low ? 82 : 124, 1, low ? 0.3 : 0.17], [low ? 131 : 197, 0.5, 0.13], [low ? 178 : 281, 0.22, 0.07]]) { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.setValueAtTime(f * 1.28, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + 0.004); e.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(e).connect(g); o.start(t); o.stop(t + len + 0.03); }
      const s = ac.createBufferSource(), b = ac.createBiquadFilter(), e = ac.createGain(); s.buffer = yard.n; b.type = "bandpass"; b.frequency.value = 1500 + 500 * R(); b.Q.value = 0.7; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(low ? 0.28 : 0.42, t + 0.003); e.gain.exponentialRampToValueAtTime(0.001, t + 0.12); s.connect(b).connect(e).connect(g); s.start(t); s.stop(t + 0.16); setTimeout(() => g.disconnect(), (t - now + 0.8) * 1000); };
    if (kind === 3) hit(at - 0.045 < now ? now : at - 0.045, 0.4, false); hit(at, kind === 2 ? 1 : 0.62, kind === 2); beats++;
  }
  let beats = 0;
  /* one footstep on an old floor, for somebody who can't be seen: a dull knock a long way down, and the board giving after it */
  function step(v) {
    if (!on || !out || v < 0.02) return; const now = ac.currentTime + 0.02, R = Math.random, g = ac.createGain(), o = ac.createOscillator(), e = ac.createGain(); g.gain.value = Math.min(0.2, v); g.connect(pan || out);
    o.frequency.setValueAtTime(86 + 12 * R(), now); o.frequency.exponentialRampToValueAtTime(42, now + 0.13); e.gain.setValueAtTime(0, now); e.gain.linearRampToValueAtTime(0.9, now + 0.02); e.gain.exponentialRampToValueAtTime(0.001, now + 0.26); o.connect(e).connect(g); o.start(now); o.stop(now + 0.3);
    const n = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.12), ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / d.length, 3); const b = ac.createBufferSource(), f = ac.createBiquadFilter(), k = ac.createGain(); b.buffer = n; f.type = "lowpass"; f.frequency.value = 420; k.gain.value = 0.2; b.connect(f).connect(k).connect(g); b.start(now + 0.012); setTimeout(() => g.disconnect(), 900);
  }
  function quiet() { if (!near) return; const n = near, p = pan; near = pan = null; n.L.forEach((L) => L.set("vol", 0)); if (n.x) n.x.off(); setTimeout(() => { n.L.forEach((L) => L.remove()); if (n.x) n.x.remove(); p.disconnect(); }, 2500); }
  function tap(kind) {
    if (!on || !bus) return; if (kind === "haunt" || kind === "strange") return breath(out, kind === "haunt" ? 0.2 : 0.15); const [type, p] = TAP[kind] || TAP.ley, L = taps[kind] || (taps[kind] = { L: add(bus, type, Object.assign({}, p, { often: 0, vol: 0 })), t: 0 }); clearTimeout(L.t); L.L.set("vol", p.vol); if (L.L.gen && L.L.gen.poke) L.L.gen.poke(true); L.t = setTimeout(() => L.L.set("vol", 0), 8000);
  }
  function stop() { if (!on) return; on = false; timers.forEach(clearTimeout); timers = []; quiet(); if (set_) { rows.push(set_.L); set_ = null; } const o = out, R = rows.concat(Object.values(taps).map((x) => x.L)); out = bus = null; rows = []; taps = {}; if (o) { o.gain.cancelScheduledValues(ac.currentTime); o.gain.setTargetAtTime(0, ac.currentTime, 0.3); setTimeout(() => { R.forEach((L) => L.remove()); if (gust && !on) { gust.stop(); gust = null; } o.disconnect(); if (!on) ac.suspend(); }, 1300); } }
  document.addEventListener("visibilitychange", () => { if (on && ac) document.hidden ? ac.suspend() : ac.resume(); });
  addEventListener("pagehide", () => { try { sessionStorage.setItem("hi-veil-sound", loud && heard ? "1" : "0"); } catch (e) { /* private window */ } });   /* so that the map carries on with it */
  return { start, swell, stop, step, drum, beats: () => beats, pan: () => pan || out, due: () => next, since: () => since_, radio, radioing: () => (set_ ? { word: set_.word, clear: set_.L.p && set_.L.p.clear, vol: set_.L.p && set_.L.p.vol } : null), feel, quiet, tap, breath: () => breath(out, 0.2), loud: () => loud, turn() { loud = !loud; try { localStorage.setItem("hi-sound", loud ? "on" : "off"); } catch (e) { /* private window */ } loud ? start() : stop(); return loud; }, state: () => ({ on, near: !!near, kind: near && near.kind, level, vols: near && near.L.length }), ac: () => ac, out: () => out };
})();
