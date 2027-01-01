/* The Haunted Isles: what the ghost path sounds like for folklore, strange places, old stones, and lines and roads. The hauntings' own is in js/veil-sound.js, which starts and stops everything here.
   It has a file to itself so that Second sight opens without waiting for it (James, 1 January 2027, 20:14: "Yeah, absolutely. Do that fix"). js/veil-later.js brings it once the page is up, and js/veil-sound.js runs it when somebody's led to one of these.
   Nothing here loops or has a beat. */
window.PathSound = (function () {
  "use strict";
  let ac, out, pan, near, hiss, echo_;   /* lent by js/veil-sound.js each time */
  const PATH = {
    /* folklore: warmer and reedier, like an old pipe held on one note, a fourth apart */
    folk: { notes: [[49, 0.195, 0, 0.5], [65.4, 0.17, 0.18, 0.5]], r: [1, 1.008, 2], g: [1, 0.9, 0.3], reed: [1, 0.3, 0.12, 0.05], cut: 420 },
    /* strange places: the two notes don't agree, and neither keeps still */
    strange: { notes: [[41, 0.34, 0, 0.5, [1, 1.013, 1.414], [1, 0.9, 0.55], 1], [58, 0.24, 0.18, 0.5, [1, 1.02], [1, 0.7], -1.4]], drift: 0.012 },
    /* old stones: the lowest and plainest, with a very slow swell */
    stones: { notes: [[36.7, 0.32, 0, 0.5], [55, 0.24, 0.18, 0.5]], r: [1, 1.0045, 2], g: [1, 0.9, 0.4] },
    /* ley lines, old roads, hollow ways and the shapes: the bass, with a thin hum over it like wind in a wire */
    lines: { notes: [[55, 0.36, 0, 0.5], [82.4, 0.2, 0.18, 0.5]], r: [1, 1.006, 1.5], g: [1, 0.9, 0.35], wire: [5, 7, 9, 11] }
  };
  /* somewhere for one of those sounds to go. to: where it's heard from (the side the place is on, or anywhere). far: how much of it is echo. side: a place of its own, -1 left to 1 right. It tidies itself away after `secs` */
  function send(to, loud_, far, side, secs) {
    const inp = ac.createGain(), dry = ac.createGain(), wet = ac.createGain(), p = side != null && ac.createStereoPanner ? ac.createStereoPanner() : null, from = p || inp; dry.gain.value = loud_; wet.gain.value = loud_ * far; if (p) { p.pan.value = side; inp.connect(p); } from.connect(dry).connect(to); from.connect(wet).connect(echo_);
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
  /* called many times a second while somebody's on a path. k: how near they are and how squarely they face it. v: how near. It answers with the time that the next one is due, if it has just made a sound, or nothing */
  function step(c) {
    ({ ac, out, pan, near, hiss, echo_ } = c); const { now, k, v, next } = c, K = near.kind, R = Math.random; let then = 0;
    /* the gaps are the ones in the recordings he passed. How loud each thing is was set by playing these in a test browser beside the recordings (1 January 2027): each recording had been brought to the same loudness, so folklore is a little up and the stones a little down on the first sums, and the stone's ring is held back so that it can't overload a phone */
    if (K === "folk") { if (now > next && k > 0.1) { horn(pan, 1.04 * (0.09 + 0.3 * k * k)); then = now + 9 + R() * (15 - 7 * k); } if (now > near.t1 && k > 0.3) { knock(1.04 * (0.35 + 0.7 * k)); near.t1 = now + 6 + R() * 14; } }
    else if (K === "strange") { if (now > next && k > 0.1) { backward(0.9 * (0.3 + 1.1 * k * k)); then = now + 6 + R() * (14 - 7 * k); } if (now > near.t1 && k > 0.25) { ticks(0.8 * (0.25 + 0.7 * k)); near.t1 = now + 5 + R() * 13; } if (!near.once && k > 0.7) { near.once = true; thin(); }
      if (now - near.at > 2) { near.at = now; near.dr = Math.max(-0.012, Math.min(0.012, near.dr + (R() - 0.5) * 0.008)); near.os.forEach((o) => o.detune.setTargetAtTime(1731 * near.dr * o.way, now, 2)); } }
    else if (K === "stones") { if (now > next && k > 0.1) { ring(0.55 * (0.3 + k * k)); then = now + 8 + R() * (15 - 8 * k); } if (now > near.t1 && k > 0.35) { grind(pan, 0.64 * (0.3 + 0.6 * k)); near.t1 = now + 9 + R() * 13; } }
    else if (K === "lines") { if (!near.once && k > 0.5) { near.once = true; pass(0.88); then = next; } if (now - near.at > 1.5) { near.at = now; const w = 0.04 * Math.max(0, Math.min(1, (v - 0.1) / 0.9)); near.wire.forEach((x) => x.g.gain.setTargetAtTime(R() * w / x.h, now, 1.2)); } }
    return then;
  }
  return { PATH, step };
})();
