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
  const PATH = {
    haunt: { notes: FEEL, r: [1, 1.011, 1.502], g: [1, 0.9, 0.35] },
    /* folklore: warmer and reedier, like an old pipe held on one note, a fourth apart */
    folk: { notes: [[49, 0.195, 0, 0.5], [65.4, 0.17, 0.18, 0.5]], r: [1, 1.008, 2], g: [1, 0.9, 0.3], reed: [1, 0.3, 0.12, 0.05], cut: 420 },
    /* strange places: the two notes don't agree, and neither keeps still */
    strange: { notes: [[41, 0.34, 0, 0.5, [1, 1.013, 1.414], [1, 0.9, 0.55], 1], [58, 0.24, 0.18, 0.5, [1, 1.02], [1, 0.7], -1.4]], drift: 0.012 },
    /* old stones: the lowest and plainest, with a very slow swell */
    stones: { notes: [[36.7, 0.32, 0, 0.5], [55, 0.24, 0.18, 0.5]], r: [1, 1.0045, 2], g: [1, 0.9, 0.4] },
    /* ley lines, old roads, hollow ways and the shapes: the bass, with a thin hum over it like wind in a wire */
    lines: { notes: [[55, 0.36, 0, 0.5], [82.4, 0.2, 0.18, 0.5]], r: [1, 1.006, 1.5], g: [1, 0.9, 0.35], wire: [5, 7, 9, 11] }
  };
  function lead(kind) {
    kind = KIND[kind] || "haunt"; if (near && near.kind !== kind) quiet(); if (near || !out) return; const P = PATH[kind], os = [];
    pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); pan.connect(out); let into = pan; if (P.cut) { into = ac.createBiquadFilter(); into.type = "lowpass"; into.frequency.value = P.cut; into.connect(pan); }
    const wave = P.reed ? ac.createPeriodicWave(new Float32Array(P.reed.length + 1), Float32Array.from([0].concat(P.reed)), { disableNormalization: true }) : null;
    near = { kind, os, n: [], dr: 0, at: 0, once: false, L: P.notes.map(([f, d, from, most, r, g_, way]) => { const g = ac.createGain(); g.gain.value = 0; g.connect(into); const N = (r || P.r).map((h, i) => { const o = ac.createOscillator(), q = ac.createGain(); if (wave) o.setPeriodicWave(wave); o.frequency.value = f * h; q.gain.value = (g_ || P.g)[i]; o.connect(q).connect(g); o.start(); o.way = way || 0; os.push(o); return o; }); return { from, most, set: (k, v) => g.gain.setTargetAtTime(v * d, ac.currentTime, 1.2), remove: () => { N.forEach((o) => o.stop()); g.disconnect(); } }; }) }; level = -1;
    if (P.wire) { const W = P.wire.map((h) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 55 * h; g.gain.value = 0; o.connect(g).connect(pan); o.start(); return { o, g, h }; }); near.wire = W; near.x = { off: () => W.forEach((w) => w.g.gain.setTargetAtTime(0, ac.currentTime, 0.8)), remove: () => W.forEach((w) => { w.o.stop(); w.g.disconnect(); }) }; }
    next = ac.currentTime + 2.5; near.t1 = ac.currentTime + 6 + Math.random() * 6;
  }
  /* what every sound below is made from: a long stretch of hiss, and one echo that they all share, because two or three echoes at once are hard work for a phone */
  function gear() {
    const R = Math.random;
    if (!hiss) { const n = ac.sampleRate * 6; hiss = ac.createBuffer(1, n, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1; }
    if (!room) { const n = Math.floor(ac.sampleRate * 2.6), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (R() * 2 - 1 - y) * (0.16 * (1 - u) + 0.02); d[i] = y * Math.pow(1 - u, 2.6) * Math.min(1, i / 900); } } room = b; }
    if (!echo_ || echo_.to !== out) { echo_ = ac.createConvolver(); echo_.buffer = room; echo_.to = out; echo_.connect(out); }
  }
  /* somewhere for one of those sounds to go. to: where it's heard from (the side the place is on, or anywhere). far: how much of it is echo. side: a place of its own, -1 left to 1 right. It tidies itself away after `secs` */
  function send(to, loud_, far, side, secs) {
    gear(); const inp = ac.createGain(), dry = ac.createGain(), wet = ac.createGain(), p = side != null && ac.createStereoPanner ? ac.createStereoPanner() : null, from = p || inp; dry.gain.value = loud_; wet.gain.value = loud_ * far; if (p) { p.pan.value = side; inp.connect(p); } from.connect(dry).connect(to); from.connect(wet).connect(echo_);
    setTimeout(() => { dry.disconnect(); wet.disconnect(); }, secs * 1000); return { inp, p };
  }
  const noise = (t, len) => { const s = ac.createBufferSource(); s.buffer = hiss; s.loop = true; s.start(t, Math.random() * 5); s.stop(t + len); return s; };
  const filt = (type, f, q) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; };
  const gain_ = (v) => { const g = ac.createGain(); g.gain.value = v; return g; };
  const pick = (a) => a[Math.random() * a.length | 0];
  /* folklore: a horn blown a long way off, two slow notes, the second lower */
  let hornw = null; function horn(to, loud_) {
    const R = Math.random, t0 = ac.currentTime + 0.05, base = pick([98, 103.8, 110]) * (1 + (R() - 0.5) * 0.012), drop = pick([0.749, 0.8409, 0.667]), a = 2.6 + R() * 1.6, b = 3 + R() * 2.2, gap = R() * 0.5, S = send(to, loud_ * 0.16, 2.2, null, a + b + gap + 10);
    if (!hornw) { const im = new Float32Array(9); for (let h = 1; h < 9; h++) im[h] = 1 / Math.pow(h, 1.25); hornw = ac.createPeriodicWave(new Float32Array(9), im, { disableNormalization: true }); }
    [[0, a, base], [a + gap - 0.5, b, base * drop]].forEach(([st, long, f]) => { const t = t0 + st, o = ac.createOscillator(), lp = filt("lowpass", 260 + 320 * R()), e = gain_(0); o.setPeriodicWave(hornw); o.frequency.setValueAtTime(f * 0.97, t); o.frequency.setTargetAtTime(f, t, 0.35); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1, t + 0.7 + R() * 0.5); e.gain.setTargetAtTime(0, t + long, 0.45); o.connect(lp).connect(e).connect(S.inp); o.start(t); o.stop(t + long + 3); noise(t, long + 3).connect(filt("bandpass", f * 4, 2)).connect(gain_(0.05)).connect(e); });
  }
  /* folklore: something wooden, once, in the trees */
  function knock(loud_) {
    const R = Math.random, t = ac.currentTime + 0.05, f = 150 + 80 * R(), S = send(out, loud_ * 0.25, 1.6, R() * 1.6 - 0.8, 6);
    [[f, 1, 0.41], [f * 2.7, 0.5, 0.17]].forEach(([h, a, len]) => { const o = ac.createOscillator(), e = gain_(a); o.frequency.value = h; e.gain.setValueAtTime(a, t); e.gain.exponentialRampToValueAtTime(a * 0.001, t + len); o.connect(e).connect(S.inp); o.start(t); o.stop(t + len + 0.02); });
    const e = gain_(0.6); e.gain.setValueAtTime(0.6, t); e.gain.exponentialRampToValueAtTime(0.0006, t + 0.083); noise(t, 0.1).connect(filt("lowpass", 900)).connect(e).connect(S.inp);
  }
  /* strange places: a sound that arrives backwards and stops dead */
  function backward(loud_) {
    const R = Math.random, t = ac.currentTime + 0.05, long = 2.6 + R() * 2.4, c = 230 + 130 * R(), S = send(out, loud_ * 0.1, 1.5, R() * 1.4 - 0.7, long + 8), e = gain_(0);
    e.gain.setValueAtTime(0.0106, t); e.gain.exponentialRampToValueAtTime(1, t + long); e.gain.linearRampToValueAtTime(0, t + long + 0.012); e.connect(S.inp);
    [[1, 1], [1.027, 0.8], [1.093, 0.6], [1.498, 0.3], [2.06, 0.18]].forEach(([r, a]) => { const o = ac.createOscillator(); o.frequency.setValueAtTime(c * r, t); o.frequency.linearRampToValueAtTime(c * r * 1.024, t + long); o.connect(gain_(a)).connect(e); o.start(t); o.stop(t + long + 0.05); });
    noise(t, long + 0.05).connect(filt("bandpass", c * 2.4, 3)).connect(gain_(1.2)).connect(e);
  }
  /* strange places: a dry crackle, like a wireless near a storm */
  function ticks(loud_) {
    const R = Math.random, long = 1.2 + R() * 2.5, sr = ac.sampleRate, n = long * sr | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), rate = 5 + 11 * R(), S = send(out, loud_ * 0.12, 0.3, R() * 1.8 - 0.9, long + 4);
    for (let t = 0; ;) { t += -Math.log(1 - R()) / rate * (0.4 + 1.6 * Math.abs(Math.sin(t * 1.3))); const i = t * sr | 0; if (i >= n - 200) break; const m = 40 + R() * 120 | 0, v = 0.3 + 0.7 * R(); for (let j = 0; j < m; j++) d[i + j] += (R() * 2 - 1) * Math.exp(-j / (m / 4)) * v; }
    const s = ac.createBufferSource(); s.buffer = b; s.connect(filt("highpass", 1300)).connect(filt("lowpass", 5200)).connect(S.inp); s.start(ac.currentTime + 0.05);
  }
  /* strange places: a thin note that comes up once for a moment and goes again. James, 19:42, on the first one, which was twice as high and kept coming back: "really piercing and quite irritating... should only get there for one moment, maybe not quite as high, and then back down again" */
  function thin() {
    const t = ac.currentTime + 0.05, o = ac.createOscillator(), e = gain_(0), c = new Float32Array(64); for (let i = 0; i < 64; i++) c[i] = 0.0088 * Math.exp(-Math.pow((i / 63 * 7 - 3.5) / 1.25, 2)); c[0] = c[63] = 0;
    o.frequency.value = 1320; e.gain.setValueCurveAtTime(c, t, 7); o.connect(e).connect(out); o.start(t); o.stop(t + 7.1); setTimeout(() => e.disconnect(), 8000);
  }
  /* old stones: a great stone struck softly, and how long it takes to stop */
  function ring(loud_) {
    const R = Math.random, t = ac.currentTime + 0.05, f = pick([82.4, 92.5, 98, 110, 123.5]) * (1 + (R() - 0.5) * 0.02), S = send(out, loud_ * 0.2, 2, R() - 0.5, 16);
    [[1, 1, 2.6], [2.76, 0.42, 1.5], [5.4, 0.16, 0.7], [8.93, 0.05, 0.3]].forEach(([r, a, d]) => { const o = ac.createOscillator(), e = gain_(0); o.frequency.value = f * r * (1 + (R() - 0.5) * 0.004); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + 0.02); e.gain.setTargetAtTime(0, t + 0.02, d * (0.8 + 0.5 * R())); o.connect(e).connect(S.inp); o.start(t); o.stop(t + 11); });
    const e = gain_(1.6); e.gain.setValueAtTime(1.6, t); e.gain.exponentialRampToValueAtTime(0.0016, t + 0.345); noise(t, 0.4).connect(filt("lowpass", 240)).connect(e).connect(S.inp);
  }
  /* old stones: something heavy shifting a little */
  function grind(to, loud_) {
    const R = Math.random, t = ac.currentTime + 0.05, long = 1.6 + R() * 1.8, m = Math.ceil(long * 24) + 2, c = new Float32Array(m), S = send(to, loud_ * 0.55, 1, null, long + 6), e = gain_(0);
    for (let i = 1; i < m - 1; i++) { const g = Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R()) * 0.44; c[i] = Math.pow(Math.min(1, Math.abs(g)), 2) * Math.pow(Math.sin(Math.PI * i / (m - 1)), 1.5); }
    e.gain.setValueCurveAtTime(c, t, long); e.connect(S.inp); noise(t, long + 0.1).connect(filt("bandpass", 140 + 70 * R(), 1.2)).connect(e); noise(t, long + 0.1).connect(filt("lowpass", 110)).connect(gain_(0.6)).connect(e);
  }
  /* ley lines and old roads: something low going slowly by along the line, from one ear to the other, once. James, 19:42, on the first ones, which were quicker and higher and kept coming: "a slower whoosh past, a lower whoosh past, and really only does that bit once" */
  function pass(loud_) {
    const R = Math.random, t = ac.currentTime + 0.05, long = 10.5 + R(), way = R() < 0.5 ? -1 : 1, f = pick([185, 196, 208]), S = send(out, loud_, 0.8, -0.95 * way, long + 6), e = gain_(0), N = 48, c = new Float32Array(N), fr = new Float32Array(N), bf = new Float32Array(N);
    for (let i = 0; i < N; i++) { const u = i / (N - 1), cl = Math.exp(-Math.pow((u - 0.5) / 0.19, 2)); c[i] = 0.3 * cl; fr[i] = 1.03 - 0.06 / (1 + Math.exp(-(u - 0.5) * 9)); bf[i] = 190 + 520 * cl; } c[0] = c[N - 1] = 0;
    if (S.p) { S.p.pan.setValueAtTime(-0.95 * way, t); S.p.pan.linearRampToValueAtTime(0.95 * way, t + long); }
    e.gain.setValueCurveAtTime(c, t, long); e.connect(S.inp); const tone = gain_(0.1); tone.connect(e);
    [[1, 1], [1.5, 0.5], [2.01, 0.22]].forEach(([r, a]) => { const o = ac.createOscillator(); o.frequency.setValueCurveAtTime(fr.map((x) => x * f * r), t, long); o.connect(gain_(a)).connect(tone); o.start(t); o.stop(t + long + 0.1); });
    const b = filt("bandpass", 190, 1.1); b.frequency.setValueCurveAtTime(bf, t, long); noise(t, long + 0.1).connect(b).connect(gain_(0.7)).connect(e);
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
    if (!on || !out) return; lead(kind); const now = ac.currentTime, k = s * (0.3 + 0.7 * face), v = inside ? 0.12 : k, K = near.kind, R = Math.random; if (pan.pan) pan.pan.setTargetAtTime(side * 0.85, now, 0.15);
    if (K === "haunt") { if (now > next && k > 0.12) { since_ = now; breath(pan, inside ? 0.15 + 0.1 * Math.random() : 0.05 + 0.18 * k * k); next = now + (inside ? 13 + Math.random() * 20 : 7 + Math.random() * (18 - 9 * k)); } }
    /* the gaps are the ones in the recordings he passed. How loud each thing is was set by playing these in a test browser beside the recordings (1 January 2027): each recording had been brought to the same loudness, so folklore is a little up and the stones a little down on the first sums, and the stone's ring is held back so that it can't overload a phone */
    else if (K === "folk") { if (now > next && k > 0.1) { since_ = now; horn(pan, 1.04 * (0.09 + 0.3 * k * k)); next = now + 9 + R() * (15 - 7 * k); } if (now > near.t1 && k > 0.3) { knock(1.04 * (0.35 + 0.7 * k)); near.t1 = now + 6 + R() * 14; } }
    else if (K === "strange") { if (now > next && k > 0.1) { since_ = now; backward(0.9 * (0.3 + 1.1 * k * k)); next = now + 6 + R() * (14 - 7 * k); } if (now > near.t1 && k > 0.25) { ticks(0.8 * (0.25 + 0.7 * k)); near.t1 = now + 5 + R() * 13; } if (!near.once && k > 0.7) { near.once = true; thin(); }
      if (now - near.at > 2) { near.at = now; near.dr = Math.max(-0.012, Math.min(0.012, near.dr + (R() - 0.5) * 0.008)); near.os.forEach((o) => o.detune.setTargetAtTime(1731 * near.dr * o.way, now, 2)); } }
    else if (K === "stones") { if (now > next && k > 0.1) { since_ = now; ring(0.55 * (0.3 + k * k)); next = now + 8 + R() * (15 - 8 * k); } if (now > near.t1 && k > 0.35) { grind(pan, 0.64 * (0.3 + 0.6 * k)); near.t1 = now + 9 + R() * 13; } }
    else if (K === "lines") { if (!near.once && k > 0.5) { near.once = true; since_ = now; pass(0.88); } if (now - near.at > 1.5) { near.at = now; const w = 0.04 * Math.max(0, Math.min(1, (v - 0.1) / 0.9)); near.wire.forEach((x) => x.g.gain.setTargetAtTime(R() * w / x.h, now, 1.2)); } }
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
