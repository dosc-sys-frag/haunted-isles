/* The Haunted Isles: tells a story. Scenery on a canvas, sound that follows the words, and the words themselves. */
(function () {
  "use strict";
  const D = JSON.parse(document.getElementById("story").textContent), $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const cv = $("#scene"), scene = Scenes[D.scene](cv), OWN = Scenes.sounds || {}, SHUT = D.scene === "deep", beats = D.beats, els = $$(".beat"), tap = D.way === "tap";
  let begun = false, gone = false, cur = -1, W = 0, H = 0, dpr = 1;

  /* ---------- sound ---------- */
  const Snd = (function () {
    let ac, out, bus, on = false, live = {}, want = {}, now = {}, whale, hold = 0, duck = 1, bed, bedG, bedWant = 1, bedNow = -1, tick = 0, wb = null, room = "";
    const rand = Math.random;
    const samples = {}, BATTLE = {
      drums: { gain: 0.85, wet: 1.1, open: 6 },
      trumpets: { gain: 0.42, wet: 1.0, open: 8 },
      muskets: { src: "audio/eh_musket.mp3", gain: 0.6, wet: 0, open: 14, cuts: [[0.3, 0.5], [0.75, 0.45], [1.35, 0.6], [1.9, 0.55], [2.65, 0.6], [3.2, 0.7], [3.25, 1.4], [0.3, 0.9]],
        tracks: [{ from: 0, lp: 700, gain: 0.3, wet: 1.6, rate: [0.66, 0.9], gap: 2.6, volley: 0.6, many: 8 }, { from: 0, lp: 1100, gain: 0.22, wet: 1.4, rate: [0.8, 1.0], gap: 4.3, volley: 0.35, many: 5 }, { from: 0.3, lp: 2600, gain: 0.6, wet: 0.7, rate: [0.85, 1.12], gap: 3.7, volley: 0.4, many: 5 }, { from: 0.62, lp: 9000, gain: 1.0, wet: 0.25, rate: [0.95, 1.2], gap: 8.5, volley: 0.2, many: 3 }] },
      cannon: { src: "audio/eh_cannon.mp3", gain: 0.65, wet: 0, open: 10, cuts: [[0, 1.75]],
        tracks: [{ from: 0, lp: 380, gain: 0.5, wet: 1.6, rate: [0.48, 0.66], gap: 7, volley: 0.25, many: 3 }, { from: 0.35, lp: 1200, gain: 0.75, wet: 0.9, rate: [0.62, 0.8], gap: 13, volley: 0.12, many: 2 }, { from: 0.65, lp: 6000, gain: 1.0, wet: 0.4, rate: [0.8, 0.95], gap: 24, volley: 0, many: 1 }] },
      horses: { src: "audio/eh_horse.mp3", gain: 0.42, wet: 0.9, open: 12, every: [6, 15], rate: [0.88, 1.1], cuts: [[0, 1.95], [3.9, 4.7]] },
      cries: { src: "audio/eh_battle.mp3", gain: 0.48, wet: 1.0, open: 9 },
    };
    /* the noises of a house at night, made here: bare feet, knuckles on a board, somebody walking overhead, boxes going down the stairs. Nothing keeps time and nothing repeats. */
    /* the sounds of the bus: the conductor's bell, the engine pulling and easing, and at the end a car telling its driver something. The two bells are made the same way. */
    const ROAD = { bell: 1, engine: 1, warn: 1, moan: 1, pans: 1, horn: 1, irons: 1, guns: 1, chirp: 1, tam: 1 };
    /* blows on pots and pans. Each is worked out once and kept, and only so many are let sound together: the first version made every one from scratch, and a few quick taps had four hundred going at once, which broke up the sound on a phone. to: where it goes. v: how loud. kind: "near" for the reader's own pan */
    const PAN = { made: null, up: [], MAX: 12 };
    function pans() {
      if (PAN.made) return PAN.made; const sr = 22050, one = (f, len, bright) => { const n = sr * len | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); let top = 0; for (const [m, a, l] of [[1, 1, 0.3], [1.83, 0.7, 0.24], [2.71, 0.5, 0.17], [3.64, 0.34 * bright, 0.11], [5.2, 0.24 * bright, 0.06]]) { const w = 2 * Math.PI * f * m * (0.985 + rand() * 0.03) / sr, p = rand() * 6, k = Math.exp(-1 / (sr * l * 0.42)); let e = a; for (let i = 0; i < n; i++) { d[i] += Math.sin(p + w * i) * e; e *= k; } } let e = 1.1 * bright; for (let i = 0; i < 700; i++) { d[i] += (rand() * 2 - 1) * e; e *= 0.993; } for (let i = 0; i < 40; i++) d[i] *= i / 40; for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= 0.9 / top * Math.min(1, (n - i) / 900); return b; };
      return (PAN.made = { near: [312, 342, 371].map((f) => one(f, 0.62, 1)), far: [215, 262, 318, 384, 447].map((f) => one(f, 0.4, 0.35)) });
    }
    /* what else people bring to a wassail: two heavy lids, sticks on a trunk, a wooden rattle for scaring birds, an old tub and a horn. All of them dull and low: James found anything that rang like a bell too much. Each is made once and kept */
    function odds() {
      if (PAN.odd) return PAN.odd; const sr = 22050, make = (len, fill) => { const n = sr * len | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); fill(d, n); /* the top taken off, twice over */ for (let q = 0; q < 2; q++) { let y = 0; for (let i = 0; i < n; i++) { y += (d[i] - y) * 0.27; d[i] = y; } } let top = 0.001; for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= 0.9 / top * Math.min(1, (n - i) / 900); return b; };
      const ring = (d, n, at, f, parts, hiss) => { const o = at * sr | 0; for (const [m, a, l] of parts) { const w = 2 * Math.PI * f * m / sr, k = Math.exp(-1 / (sr * l)); let e = a; for (let i = o; i < n; i++) { d[i] += Math.sin(w * (i - o)) * e * Math.min(1, (i - o) / 30); e *= k; } } let e = hiss; for (let i = o; i < Math.min(n, o + 1500); i++) { d[i] += (rand() * 2 - 1) * e; e *= 0.996; } };
      const LID = [[1, 0.9, 0.09], [1.47, 0.6, 0.07], [2.09, 0.35, 0.045], [2.56, 0.2, 0.03]], STICK = [[1, 1, 0.02], [1.62, 0.6, 0.014], [2.4, 0.3, 0.009]], TUB = [[1, 1, 0.09], [1.7, 0.7, 0.06], [3.3, 0.5, 0.035]];
      return (PAN.odd = [
        [0.12, make(0.6, (d, n) => { ring(d, n, 0, 318, LID, 0.8); ring(d, n, 0.14, 296, LID, 0.6); })],
        [0.13, make(0.8, (d, n) => { [0, 0.17, 0.36, 0.52].forEach((t, i) => ring(d, n, t + rand() * 0.02, i % 2 ? 330 : 390, STICK, 0.5)); })],
        [0.1, make(0.95, (d, n) => { for (let t = 0; t < 0.85; t += 0.05 + rand() * 0.016) ring(d, n, t, 520 + rand() * 90, [[1, 0.8, 0.007], [2.1, 0.25, 0.004]], 0.5); })],
        [0.15, make(0.6, (d, n) => { [0, 0.21].forEach((t) => ring(d, n, t, 172, TUB, 0.35)); })],
        [0.075, make(0.85, (d, n) => { for (let h = 1; h < 8; h++) { let p = 0; for (let i = 0; i < n; i++) { const q = i / n, fr = 226 * (0.9 + 0.1 * Math.min(1, q * 7)) * (q > 0.8 ? 1 - (q - 0.8) * 0.5 : 1); p += 2 * Math.PI * fr * h / sr; d[i] += Math.sin(p) / (h * (1 + h * 0.18)) * Math.min(1, q * 9) * Math.min(1, (1 - q) * 5); } } })]]);
    }
    function clang(to, v, kind) {
      const L = kind.push ? kind : pans()[kind], now = ac.currentTime; PAN.up = PAN.up.filter((x) => x.end > now); if (PAN.up.length >= PAN.MAX) { if (kind !== "near") return; const x = PAN.up.shift(); try { x.g.gain.cancelScheduledValues(now); x.g.gain.setTargetAtTime(0, now, 0.012); x.s.stop(now + 0.06); } catch (e) {} }
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = L[rand() * L.length | 0]; s.playbackRate.value = 0.94 + rand() * 0.12; g.gain.value = v; s.connect(g); g.connect(to); s.start(); PAN.up.push({ s, g, end: now + s.buffer.duration }); s.onended = () => { s.disconnect(); g.disconnect(); };
    }
    function roadNoise(n, g, send, set) {
      let alive = true, lvl = 0, timer = 0, rung = false; send.gain.value = { bell: 0.7, engine: 0.12, warn: 0.5, moan: 1.1, pans: 0.55, horn: 1.3, irons: 0.9, guns: 1.2, chirp: 0.6, tam: 0.8 }[n];
      const ding = (t, f, a, d, parts) => parts.forEach(([r, v, k]) => { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = f * r; e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(a * v, t + 0.004); e.gain.exponentialRampToValueAtTime(0.0002, t + d * k); o.connect(e); e.connect(g); o.start(t); o.stop(t + d * k + 0.05); });
      if (n === "engine") {
        /* an old diesel a little way off: it never holds one note, it pulls, eases and drops */
        const s = ac.createOscillator(), s2 = ac.createOscillator(), nz = ac.createBufferSource(), f = ac.createBiquadFilter(), nf = ac.createBiquadFilter(), m = ac.createGain(), ng = ac.createGain(), am = ac.createGain(), lfo = ac.createOscillator(), ld = ac.createGain();
        s.type = "sawtooth"; s2.type = "sawtooth"; s.frequency.value = 46; s2.frequency.value = 69.6; f.type = "lowpass"; f.frequency.value = 520; f.Q.value = 0.8; nz.buffer = SACore.noise(ac, "brown", 3); nz.loop = true; nf.type = "bandpass"; nf.frequency.value = 480; nf.Q.value = 0.7; m.gain.value = 0.1; ng.gain.value = 0.5; am.gain.value = 0.7; lfo.type = "triangle"; lfo.frequency.value = 23; ld.gain.value = 0.3; lfo.connect(ld); ld.connect(am.gain);
        s.connect(f); s2.connect(f); f.connect(m); m.connect(am); nz.connect(nf); nf.connect(ng); ng.connect(am); am.connect(g); [s, s2, nz, lfo].forEach((x) => x.start());
        const go = () => { if (!alive) return; const t = ac.currentTime, k = 0.8 + rand() * 0.55, d = 1.2 + rand() * 2.4; s.frequency.setTargetAtTime(46 * k, t, d * 0.4); s2.frequency.setTargetAtTime(69.6 * k, t, d * 0.4); lfo.frequency.setTargetAtTime(23 * k, t, d * 0.4); f.frequency.setTargetAtTime(380 + 420 * (k - 0.8) / 0.55, t, d * 0.4); ng.gain.setTargetAtTime(0.25 + rand() * 0.4, t, d * 0.5); timer = setTimeout(go, d * 1000); }; go();
        return { set, stop: () => { alive = false; clearTimeout(timer); [s, s2, nz, lfo].forEach((x) => { try { x.stop(); } catch (e) {} }); } };
      }
      if (n === "pans") {
        /* people beating pots and pans, some way off across an orchard. Each has their own pan and their own pace, and they stop and start, so that it never settles into a beat */
        const timers = [], side = [-0.6, 0.55, -0.15].map((x) => { if (!ac.createStereoPanner) return g; const p = ac.createStereoPanner(); p.pan.value = x; p.connect(g); return p; }), one = (i) => { if (!alive) return; let wait = 0.24 + rand() * 0.75; if (lvl > 0.02) { clang(side[i], 0.14 + rand() * 0.14, "far"); if (rand() < 0.18) wait += 1.2 + rand() * 3.4; } else wait = 0.6; timers[i] = setTimeout(() => one(i), wait * 1000); };
        for (let i = 0; i < 3; i++) timers[i] = setTimeout(() => one(i), 100 + rand() * 900); return { set: (v) => { lvl = v; set(v); }, stop: () => { alive = false; timers.forEach(clearTimeout); } };
      }
      if (n === "horn") {
        /* a cow's horn: one note, breathy, that climbs to its pitch and sags at the end. A second horn, lower and further off, answers it. Then a long gap */
        let two = false;
        const blow = () => { if (!alive) return; if (lvl < 0.25) { timer = setTimeout(blow, 150); return; } let d = 0; { const t = ac.currentTime + 0.05, f = (176 + rand() * 26) * (two ? 0.8 : 1), v = two ? 0.72 : 1; d = 1.6 + rand() * (two ? 0.8 : 1.5); const e = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.7; lp.frequency.setValueAtTime(320, t); lp.frequency.linearRampToValueAtTime(900, t + 0.35); lp.frequency.linearRampToValueAtTime(420, t + d); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(0.16 * v, t + 0.22); e.gain.linearRampToValueAtTime(0.11 * v, t + d * 0.75); e.gain.linearRampToValueAtTime(0.0001, t + d); lp.connect(e); e.connect(g);
          for (const [m, a] of [[1, 0.6], [1.006, 0.4]]) { const o = ac.createOscillator(), k = ac.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * m * 0.86, t); o.frequency.linearRampToValueAtTime(f * m, t + 0.2); o.frequency.setValueAtTime(f * m, t + d * 0.8); o.frequency.linearRampToValueAtTime(f * m * 0.9, t + d); k.gain.value = a; o.connect(k); k.connect(lp); o.start(t); o.stop(t + d + 0.05); } } two = !two; timer = setTimeout(blow, (d + (two ? 0.35 + rand() * 0.4 : 7 + rand() * 9)) * 1000); };
        timer = setTimeout(blow, 150); return { set: (v) => { lvl = v; set(v); }, stop: () => { alive = false; clearTimeout(timer); } };
      }
      if (n === "guns") {
        /* four old guns, loaded with powder and no shot, let off raggedly across an orchard, and again when they've had time to load. Both rounds are heard out, even if the reader has moved on. Not again after that until the reader has gone away and come back */
        let fired = false; const boom = (t, v, pan) => { const z = ac.createBufferSource(), lp = ac.createBiquadFilter(), e = ac.createGain(), o = ac.createOscillator(), oe = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (p.pan) p.pan.value = pan; z.buffer = SACore.noise(ac, "brown", 3); lp.type = "lowpass"; lp.Q.value = 0.4; lp.frequency.setValueAtTime(3400, t); lp.frequency.exponentialRampToValueAtTime(260, t + 0.32); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + 0.004); e.gain.exponentialRampToValueAtTime(v * 0.22, t + 0.13); e.gain.exponentialRampToValueAtTime(0.0002, t + 1.1);
          o.frequency.setValueAtTime(112, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.22); oe.gain.setValueAtTime(0.0001, t); oe.gain.linearRampToValueAtTime(v * 0.7, t + 0.006); oe.gain.exponentialRampToValueAtTime(0.0002, t + 0.4); z.connect(lp); lp.connect(e); e.connect(p); o.connect(oe); oe.connect(p); p.connect(g); z.start(t, rand()); z.stop(t + 1.15); o.start(t); o.stop(t + 0.45); };
        return { set: (v) => { lvl = v; const left = (PAN.guns || 0) - ac.currentTime; if (left > 0) { set(1); if (v < 0.03) setTimeout(() => { if (lvl < 0.03) set(0); }, left * 1000); return; } set(v > 0.3 ? 1 : v); if (v < 0.03) fired = false; else if (v > 0.6 && !fired && alive) { fired = true; PAN.guns = ac.currentTime + 7.5; let t = ac.currentTime + 0.12; [[0.078, -0.35], [0.057, 0.4], [0.069, 0.05], [0.042, -0.6]].forEach(([a, x]) => { boom(t, a, x); t += 0.16 + rand() * 0.42; }); t += 1.9 + rand() * 0.6; [[0.074, 0.3], [0.056, -0.5], [0.068, -0.1]].forEach(([a, x]) => { boom(t, a, x); t += 0.2 + rand() * 0.45; }); } }, stop: () => { alive = false; } };
      }
      if (n === "chirp") {
        /* a small bird somewhere up in the tree: two thin notes and a run of short ones, then nothing for a while. Quiet */
        const note = (t, f, f2, d, v) => { const o = ac.createOscillator(), e = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + 0.008); e.gain.exponentialRampToValueAtTime(0.0002, t + d); o.connect(e); e.connect(g); o.start(t); o.stop(t + d + 0.02); };
        const sing = () => { if (!alive) return; if (lvl < 0.3) { timer = setTimeout(sing, 150); return; } let t = ac.currentTime + 0.05; const k = 0.95 + rand() * 0.1, c = 3 + (rand() * 3 | 0); for (let i = 0; i < 2; i++) { note(t, 5600 * k, 5000 * k, 0.09, 0.03); t += 0.16 + rand() * 0.03; } t += 0.05; for (let i = 0; i < c; i++) { note(t, 4300 * k, 3500 * k, 0.05, 0.025 * (1 - i * 0.1)); t += 0.075; } timer = setTimeout(sing, 2200 + rand() * 2600); };
        timer = setTimeout(sing, 150); return { set: (v) => { lvl = v; set(v); }, stop: () => { alive = false; clearTimeout(timer); } };
      }
      if (n === "tam") {
        /* the Apple Tree Man, while his face is in the trunk: a slow, low groaning that goes up and down as if there were words in it (James, 28 December 2026). A rough voice, through the shapes that a mouth makes, with the wood creaking as each word starts. The pitch is low, but most of what's heard is between 250 and 1100, because a phone can't play much under that */
        const lp = ac.createBiquadFilter(), nz = SACore.noise(ac, "white", 2), M = [[300, 620], [460, 800], [560, 960], [390, 1040], [340, 760]]; lp.type = "lowpass"; lp.frequency.value = 1300; lp.Q.value = 0.3; lp.connect(g);
        const say = () => { if (!alive) return; if (lvl < 0.12) { timer = setTimeout(say, 300); return; }
          const t0 = ac.currentTime + 0.05, k = 3 + (rand() * 4 | 0), f = 80 + rand() * 12, e = ac.createGain(), am = ac.createGain(), src = ac.createGain(), saw = [1, 1.007, 0.5].map((m, i) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = "sawtooth"; a.gain.value = [0.5, 0.42, 0.3][i]; o.connect(a); a.connect(src); return [o, m]; });
          /* the roughness: it catches as it goes, like a branch rubbing on another */
          const rub = ac.createOscillator(), rg = ac.createGain(); rub.type = "triangle"; rub.frequency.value = 19 + rand() * 6; rg.gain.value = 0.3; am.gain.value = 0.7; rub.connect(rg); rg.connect(am.gain);
          const mouth = [[7, 1], [8, 0.5]].map(([q, a]) => { const b = ac.createBiquadFilter(), v = ac.createGain(); b.type = "bandpass"; b.Q.value = q; v.gain.value = a; src.connect(b); b.connect(v); v.connect(am); return b; }); am.connect(e); e.connect(lp);
          const pitch = (v, at) => saw.forEach(([o, m]) => o.frequency.linearRampToValueAtTime(f * m * v, at)), shape = (w, at) => mouth.forEach((b, i) => b.frequency.linearRampToValueAtTime(M[w][i], at));
          let t = t0, w = rand() * M.length | 0, last = 0.9; saw.forEach(([o, m]) => o.frequency.setValueAtTime(f * m * last, t)); mouth.forEach((b, i) => b.frequency.setValueAtTime(M[w][i], t)); e.gain.setValueAtTime(0.0001, t);
          for (let i = 0; i < k; i++) { const end = i === k - 1, d = (end ? 1.5 : 0.65) + rand() * 0.75, v = 0.55 + rand() * 0.45, up = end ? 1.02 : last > 1.08 ? 0.86 + rand() * 0.12 : 1.1 + rand() * 0.24; w = (w + 1 + (rand() * (M.length - 1) | 0)) % M.length;
            for (let j = 0, q = t; j < 3 + rand() * 4; j++) { const c = ac.createBufferSource(), a = ac.createGain(), b = ac.createBiquadFilter(); b.type = "bandpass"; b.Q.value = 5; b.frequency.value = 330 + rand() * 260; c.buffer = nz; a.gain.setValueAtTime(0.2 * v, q); a.gain.exponentialRampToValueAtTime(0.001, q + 0.016); c.connect(b); b.connect(a); a.connect(lp); c.start(q, rand()); c.stop(q + 0.02); q += 0.018 + rand() * 0.03; }
            pitch(up, t + d * 0.45); pitch(end ? 0.72 : up * 0.95, t + d); shape(w, t + d * 0.5); e.gain.linearRampToValueAtTime(v, t + d * 0.32); e.gain.linearRampToValueAtTime(v * 0.75, t + d * 0.7); t += d; e.gain.linearRampToValueAtTime(end ? 0.0001 : v * (0.12 + rand() * 0.25), t); last = up; }
          [...saw.map((x) => x[0]), rub].forEach((o) => { o.start(t0); o.stop(t + 0.1); }); timer = setTimeout(say, (t - t0 + 1.2 + rand() * 2.4) * 1000); };
        /* he's heard once he can be seen: his face takes a few seconds to come */
        timer = setTimeout(say, 2300); return { set: (v) => { lvl = v; set(v); }, stop: () => { alive = false; clearTimeout(timer); } };
      }
      if (n === "irons") {
        /* rusty iron taking a weight as the wind turns it: a slow creak that catches and slips. Seldom, and never twice the same */
        const creak = () => { if (!alive) return; if (lvl > 0.05) { let t = ac.currentTime + 0.05; const o = ac.createOscillator(), b = ac.createBiquadFilter(), e = ac.createGain(), f = 190 + rand() * 150, d = 0.7 + rand() * 0.9, k = 9 + (rand() * 7 | 0); o.type = "sawtooth"; b.type = "bandpass"; b.Q.value = 5; b.frequency.setValueAtTime(f * 3.1, t); b.frequency.linearRampToValueAtTime(f * (3.6 + rand()), t + d); e.gain.setValueAtTime(0.0001, t); for (let i = 0; i <= k; i++) { const q = i / k; o.frequency.linearRampToValueAtTime(f * (0.86 + 0.32 * Math.sin(q * 2.4) + (rand() - 0.5) * 0.07), t + d * q); e.gain.linearRampToValueAtTime(i === k ? 0.0001 : Math.sin(Math.PI * q) * (0.05 + rand() * 0.09), t + d * q); } o.connect(b); b.connect(e); e.connect(g); o.start(t); o.stop(t + d + 0.05); } timer = setTimeout(creak, lvl > 0.05 ? 2800 + rand() * 5200 : 300); };
        timer = setTimeout(creak, 200); return { set: (v) => { lvl = v; set(v); }, stop: () => { alive = false; clearTimeout(timer); } };
      }
      if (n === "moan") {
        /* somebody a long way off in the trees: one low breath, let out slowly, that rises a little and sinks. Some have a voice in them and some are only air. Long gaps, and never the same one twice */
        const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1050; lp.Q.value = 0.3; lp.connect(g); const pk = SACore.noise(ac, "pink", 7);
        const sigh = () => { if (!alive) return; const t = ac.currentTime + 0.05, d = 6 + rand() * 6, f = 150 + rand() * 75, voiced = rand() < 0.62, e = ac.createGain(), out = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (out.pan) { const x = rand() * 1.5 - 0.75; out.pan.setValueAtTime(x, t); out.pan.linearRampToValueAtTime(x * 0.3, t + d); }
          e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(1, t + d * 0.38); e.gain.linearRampToValueAtTime(0.7, t + d * 0.62); e.gain.linearRampToValueAtTime(0.0001, t + d); e.connect(out); out.connect(lp);
          const air = ac.createBufferSource(); air.buffer = pk; air.loop = true; [[430, 5, 1], [820, 7, 0.42]].forEach(([v, q, a]) => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(v * 0.82, t); b.frequency.linearRampToValueAtTime(v * 1.12, t + d * 0.4); b.frequency.linearRampToValueAtTime(v * 0.72, t + d); k.gain.value = a * (voiced ? 0.32 : 0.75); air.connect(b); b.connect(k); k.connect(e); }); air.start(t, rand() * 5); air.stop(t + d + 0.1);
          if (voiced) { const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 3.4 + rand() * 1.3; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.014, t + d * 0.6); vib.connect(vg); vib.start(t); vib.stop(t + d + 0.1);
            [[1, 0.05], [2, 0.06], [3, 0.032], [4, 0.012]].forEach(([m, a]) => { const o = ac.createOscillator(), k = ac.createGain(), z = o.frequency; z.setValueAtTime(f * m * 0.8, t); z.linearRampToValueAtTime(f * m * 1.05, t + d * 0.36); z.linearRampToValueAtTime(f * m * 0.98, t + d * 0.62); z.linearRampToValueAtTime(f * m * 0.7, t + d); vg.connect(z); k.gain.value = a; o.connect(k); k.connect(e); o.start(t); o.stop(t + d + 0.1); }); }
          timer = setTimeout(sigh, (d * (0.75 + rand() * 0.5) + 2 + rand() * 7) * 1000); };
        timer = setTimeout(sigh, 600); return { set: (v) => set(v), stop: () => { alive = false; clearTimeout(timer); } };
      }
      const BELL = [[1, 1, 1], [2.76, 0.3, 0.55], [5.4, 0.08, 0.3], [0.5, 0.18, 1.1]], CAR = [[1, 1, 1], [2, 0.16, 0.6]];
      const ring = () => { if (!alive) return; if (lvl > 0.05) { const t = ac.currentTime + 0.05; if (n === "bell") { if (!rung) { ding(t, 1480, 0.034, 1.5, BELL); ding(t + 0.42, 1480, 0.031, 1.7, BELL); rung = true; } } else { const k = 3 + (rand() * 2 | 0); for (let i = 0; i < k; i++) ding(t + i * 0.92, 784, 0.072, 0.9, CAR); } } else rung = false; timer = setTimeout(ring, n === "bell" ? 500 : lvl > 0.05 ? 9000 + rand() * 9000 : 500); };
      timer = setTimeout(ring, 200); return { set: (v) => { lvl = v; set(v); }, stop: () => { alive = false; clearTimeout(timer); } };
    }
    const HOUSE = { patter: 1, knock: 1, tread: 1, drag: 1, air: 1 };
    function houseNoise(n, g, send, set) {
      let alive = true, lvl = 0, timer = 0; const nz = SACore.noise(ac, "white", 2), bn = SACore.noise(ac, "brown", 3); send.gain.value = { patter: 0.9, knock: 0.6, tread: 0.7, drag: 0.7, air: 0.5 }[n];
      /* air: the timbers of an old house easing now and then. The wind is James's own, in the bed */
      if (n === "air") {
        let t2 = 0;
        /* a board or a beam: a run of tiny ticks, close together and then further apart, through the sound of wood */
        const creak = () => { let t = ac.currentTime + 0.05, gap = 0.012 + rand() * 0.012; const f = 340 + rand() * 420, k = 9 + (rand() * 16 | 0), v = 0.25 + rand() * 0.5, bp = ac.createBiquadFilter(), e = ac.createGain(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = 5; e.gain.value = v; bp.connect(e); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = rand() * 1.5 - 0.75; e.connect(p); p.connect(g); } else e.connect(g); for (let i = 0; i < k; i++) { const s = ac.createBufferSource(), a = ac.createGain(), q = Math.sin(Math.PI * (i + 0.5) / k) * (0.6 + rand() * 0.4); s.buffer = nz; a.gain.setValueAtTime(q, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.014); s.connect(a); a.connect(bp); s.start(t, rand()); s.stop(t + 0.018); gap *= 0.93 + rand() * 0.22; t += gap; } t2 = setTimeout(creak, 7000 + rand() * 17000); };
        t2 = setTimeout(creak, 1800 + rand() * 5000); return { set, stop: () => { clearTimeout(t2); } };
      }
      const at = (x) => { if (!ac.createStereoPanner) return g; const p = ac.createStereoPanner(); p.pan.value = clamp(x, -1, 1); p.connect(g); return p; };
      const puff = (t, f, q, a, d, to, buf, type) => { const s = ac.createBufferSource(); s.buffer = buf || nz; s.loop = true; const b = ac.createBiquadFilter(); b.type = type || "bandpass"; b.frequency.value = f; b.Q.value = q; const e = ac.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(a, t + Math.min(0.006, d * 0.2)); e.gain.exponentialRampToValueAtTime(0.0005, t + d); s.connect(b); b.connect(e); e.connect(to); s.start(t, rand()); s.stop(t + d + 0.02); };
      const thud = (t, f, a, d, to) => { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(a, t + 0.006); e.gain.exponentialRampToValueAtTime(0.0005, t + d); o.connect(e); e.connect(to); o.start(t); o.stop(t + d + 0.02); };
      /* a soft noise that swells and dies instead of striking, for a foot put down on boards */
      const press = (t, f, a, up, down, to, buf) => { const s = ac.createBufferSource(); s.buffer = buf || bn; s.loop = true; const b = ac.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = f; b.Q.value = 0.4; const e = ac.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(a, t + up); e.gain.setTargetAtTime(0.0001, t + up, down / 3); s.connect(b); b.connect(e); e.connect(to); s.start(t, rand()); s.stop(t + up + down * 1.6); };
      /* everything heard through a floor or a wall: the edge taken off it, more so the further away it is */
      const through = (x, f) => { const l = ac.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = f; l.Q.value = 0.3; l.connect(at(x)); return l; };
      const go = () => { if (!alive) return; let t = ac.currentTime + 0.06, wait = 3; const t0 = t;
        if (lvl > 0.02) {
          if (n === "patter") {
            /* one or two of them, sometimes three, not in step: each sets off, crosses the floor at its own pace, slows, and stops. Heel, then the rest of the foot. */
            const many = 1 + (rand() * 2.4 | 0); for (let k = 0; k < many; k++) { const x = rand() * 1.4 - 0.7; let tt = t0 + k * (0.5 + rand() * 1.3); const far = 0.35 + rand() * 0.65, steps = 4 + (rand() * 6 | 0), pace = 0.34 + rand() * 0.17, foot = rand() < 0.5 ? 0 : 1, to = through(x, 800 + 1100 * far);
              for (let i = 0; i < steps; i++) { const z = i / (steps - 1), v = far * (0.35 + 0.65 * Math.sin(Math.PI * (0.12 + 0.8 * z))) * (0.75 + rand() * 0.45) * ((i + foot) % 2 ? 1 : 0.84), g1 = tt + (rand() - 0.5) * 0.035; press(g1, 420 + rand() * 120, 0.8 * v, 0.011, 0.095, to); press(g1 + 0.04 + rand() * 0.03, 1050 + rand() * 450, 0.2 * v, 0.018, 0.085, to, nz); tt += pace * (0.88 + rand() * 0.26) * (1 + 0.45 * Math.pow(z, 3)) + (rand() < 0.07 ? 0.3 : 0); } t = Math.max(t, tt); }
            wait = 2.5 + rand() * 6; }
          else if (n === "knock") { const k = 2 + (rand() * 3 | 0), f = 190 + rand() * 60, to = through(rand() * 0.8 - 0.4, 900); for (let i = 0; i < k; i++) { const a = 0.5 + rand() * 0.45; thud(t, f, 0.2 * a, 0.11, to); thud(t, f * 2.2, 0.05 * a, 0.05, to); press(t, 520, 0.3 * a, 0.004, 0.06, to); t += 0.3 + rand() * 0.26; } wait = 7 + rand() * 11; }
          else if (n === "tread") {
            /* somebody heavy on the floor above: across the room, a stop at the window, and back */
            const d = rand() < 0.5 ? 1 : -1, k = 4 + (rand() * 4 | 0), pace = 0.78 + rand() * 0.22, to = through((rand() - 0.5) * 0.7, 720); for (let i = 0; i < k; i++) { const v = (0.55 + rand() * 0.35) * (i % 2 ? 1 : 0.87) * (i === 0 || i === k - 1 ? 0.7 : 1), h = t + (rand() - 0.5) * 0.06; press(h, 300, 1.3 * v, 0.016, 0.17, to); thud(h + 0.004, 58 + rand() * 8, 0.26 * v, 0.24, to); thud(h + 0.003, 172 + rand() * 26, 0.12 * v, 0.12, to); press(h + 0.1 + rand() * 0.05, 520, 0.6 * v, 0.024, 0.13, to); if (rand() < 0.22) press(h + 0.2, 1100, 0.05 * v, 0.12, 0.2, to, nz); t += pace * (0.9 + rand() * 0.24); }
            wait = 2.2 + rand() * 4.5; }
          else { const to = at(rand() * 1.4 - 0.7), what = rand();
            if (what < 0.62) { const L = 0.7 + rand() * 1.1, s = ac.createBufferSource(); s.buffer = bn; s.loop = true; const b = ac.createBiquadFilter(); b.type = "bandpass"; b.frequency.setValueAtTime(260 + rand() * 120, t); b.frequency.linearRampToValueAtTime(180 + rand() * 160, t + L); b.Q.value = 0.9; const e = ac.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(1.1, t + 0.15); for (let i = 1; i < 7; i++) e.gain.linearRampToValueAtTime(0.5 + rand() * 0.8, t + 0.15 + (L - 0.25) * i / 7); e.gain.linearRampToValueAtTime(0.0001, t + L); s.connect(b); b.connect(e); e.connect(to); s.start(t, rand()); s.stop(t + L + 0.05); t += L + 0.05; const k = 2 + (rand() * 5 | 0); for (let i = 0; i < k; i++) { const a = 0.55 + rand() * 0.45; thud(t, 58 + rand() * 14, a, 0.22, to); puff(t, 420, 0.7, 0.6 * a, 0.09, to, bn, "lowpass"); t += 0.26 + rand() * 0.3; } }
            else if (what < 0.82) { thud(t, 74, 1, 0.3, to); puff(t, 900, 0.5, 0.75, 0.13, to); puff(t + 0.05, 2300, 2, 0.16, 0.05, to); t += 0.4; }
            else { for (let i = 0; i < 2 + rand() * 3; i++) { thud(t, 88 + rand() * 40, 0.5, 0.14, to); puff(t, 600, 0.8, 0.3, 0.07, to); t += 0.35 + rand() * 0.6; } } wait = 0.7 + rand() * 3.2; }
        }
        timer = setTimeout(go, (t - t0 + wait) * 1000); };
      timer = setTimeout(go, 300 + rand() * 900); return { set: (v) => { lvl = v; set(v); }, stop: () => { alive = false; clearTimeout(timer); } };
    }
    function special(n) {
      const g = ac.createGain(); g.gain.value = 0; g.connect(bus.input); const send = ac.createGain(); send.gain.value = 0.2; g.connect(send); send.connect(bus.send);
      const set = (v) => g.gain.setTargetAtTime(v * v * 1.6, ac.currentTime, 0.15); let stop = () => {};
      if (OWN[n]) return OWN[n](ac, g, send, set);   /* sounds that belong to one tale, in its own scene file */
      if (ROAD[n]) return roadNoise(n, g, send, set);
      if (HOUSE[n]) return houseNoise(n, g, send, set);
      /* the real tape, streamed from where it is kept and played very low under the last screens. A phone ignores a volume set on a
         recording, so it goes through the same desk as everything else. It was started once, silently, on the first tap, or a phone would refuse it later. */
      if (n === "tape") { const el = tapeEl; if (!el || !tapeSrc) return { set() {}, stop() {} }; const bp = ac.createBiquadFilter(); bp.type = "highpass"; bp.frequency.value = 260; tapeSrc.disconnect(); tapeSrc.connect(bp); bp.connect(g); send.gain.value = 0.35;
        return { set: (v) => { set(tapeOff ? 0 : v * 0.7); if (el.paused && !tapeOff && !document.hidden) { const q = el.play(); if (q) q.catch(() => {}); } }, stop: () => { el.pause(); } }; }
      /* ---------- the battle over Edge Hill: recordings and two made sounds, each a long way off until it is turned up ---------- */
      if (BATTLE[n]) {
        const c = BATTLE[n], lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700; lp.Q.value = 0.3; lp.connect(g); send.gain.value = c.wet; let alive = true, lvl = 0, buf = null, timer = 0; const timers = [];
        const level = (v) => { lvl = v; set(v * c.gain); lp.frequency.setTargetAtTime(500 * Math.pow(c.open, clamp(v, 0, 1)), ac.currentTime, 0.8); };
        const env = (t0, dur, peak, a, r) => { const e = ac.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.setValueAtTime(peak, Math.max(t0 + a, t0 + dur - r)); e.gain.linearRampToValueAtTime(0, t0 + dur); return e; };
        const pan = (x) => { if (!ac.createStereoPanner) return lp; const p = ac.createStereoPanner(); p.pan.value = x; p.connect(lp); return p; };
        const again = (f, lo, hi) => { timer = setTimeout(() => { if (alive) f(); }, (lo + rand() * (hi - lo)) * 1000 / (0.35 + lvl * 1.5)); };
        if (c.src) (samples[c.src] || (samples[c.src] = fetch(c.src).then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))))).then((b) => { buf = b; if (alive) go(); }).catch(() => {});
        const slice = (off, dur, rate, peak, x, a, r) => { const t0 = ac.currentTime + 0.03, s = ac.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; const e = env(t0, dur / rate, peak, a, r); s.connect(e); e.connect(pan(x)); s.start(t0, off, dur); };
        const go = n === "cries" ? function loop() { if (!alive) return; const rate = 0.7 + rand() * 0.26, len = 1.6 + rand() * 2.6, off = rand() * Math.max(0.1, buf.duration - len - 0.1); if (lvl > 0.02) slice(off, len, rate, 0.7 + rand() * 0.3, rand() * 1.2 - 0.6, 0.7, 0.9); timer = setTimeout(loop, (len / rate) * (0.45 + rand() * 0.75) * 1000); }
          : n === "drums" ? function beat() {
            /* a rope drum a long way off: a few strokes, sometimes a roll, then nothing for a while. No two calls the same, and no steady pulse. */
            if (!alive) return; const t0 = ac.currentTime + 0.08, gap = (0.34 + rand() * 0.3), hits = []; let t = 0;
            const n1 = 2 + (rand() * 5 | 0); for (let i = 0; i < n1; i++) { hits.push([t, 0.55 + rand() * 0.45]); t += gap * [1, 1, 0.5, 1.5, 0.75][rand() * 5 | 0] * (0.9 + rand() * 0.2); }
            if (rand() < 0.45) { const r = 5 + (rand() * 9 | 0); for (let i = 0; i < r; i++) { hits.push([t, 0.25 + 0.5 * i / r]); t += 0.055 + rand() * 0.02; } hits.push([t + 0.05, 1]); t += 0.3; }
            if (lvl > 0.02) hits.forEach(([dt, v]) => { const tt = t0 + dt, nz = ac.createBufferSource(); nz.buffer = noise; const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 210 + rand() * 70; bp.Q.value = 1.6; const ng = ac.createGain(); ng.gain.setValueAtTime(1.1 * v, tt); ng.gain.exponentialRampToValueAtTime(0.001, tt + 0.22); nz.connect(bp); bp.connect(ng); ng.connect(lp); nz.start(tt, rand() * 0.5, 0.26);
              const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(190, tt); o.frequency.exponentialRampToValueAtTime(140, tt + 0.08); og.gain.setValueAtTime(0.22 * v, tt); og.gain.exponentialRampToValueAtTime(0.001, tt + 0.12); o.connect(og); og.connect(lp); o.start(tt); o.stop(tt + 0.15);
              const sn = ac.createBufferSource(); sn.buffer = noise; const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1800; const sg = ac.createGain(); sg.gain.setValueAtTime(0.2 * v, tt); sg.gain.exponentialRampToValueAtTime(0.001, tt + 0.1); sn.connect(hp); hp.connect(sg); sg.connect(lp); sn.start(tt, rand() * 0.5, 0.12); });
            timer = setTimeout(beat, (t + 0.8 + rand() * 3.2 / (0.5 + lvl)) * 1000); }
          : n === "trumpets" ? function call() {
            /* a natural trumpet has only the notes of its own harmonics */
            if (!alive) return; if (lvl > 0.02) { const f0 = 146.8, notes = [[3, 0.28], [4, 0.28], [3, 0.2], [4, 0.2], [5, 0.7], [4, 0.9]].slice(0, 3 + (rand() * 4 | 0)), x = pan(rand() * 1.4 - 0.7); let t = ac.currentTime + 0.1;
              notes.forEach(([h, d]) => { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(f0 * h * 0.985, t); o.frequency.linearRampToValueAtTime(f0 * h, t + 0.05); const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2100, t + 0.06); f.frequency.linearRampToValueAtTime(1200, t + d); const e = env(t, d, 0.22, 0.03, 0.08); o.connect(f); f.connect(e); e.connect(x); o.start(t); o.stop(t + d + 0.05); t += d + 0.03; }); }
            again(call, 9, 20); }
          : !c.tracks ? function shot() { if (!alive) return; if (lvl > 0.02) { const k = c.cuts[rand() * c.cuts.length | 0]; slice(k[0], k[1], c.rate[0] + rand() * (c.rate[1] - c.rate[0]), 0.55 + rand() * 0.45, rand() * 1.6 - 0.8, 0.012, 0.3); } again(shot, c.every[0], c.every[1]); }
          : function tracks() {
            /* several lines of fire at once, each on its own clock: far ones dull and many, near ones sharp and few */
            c.tracks.forEach((k) => { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = k.lp; const dry = ac.createGain(); dry.gain.value = k.gain; const wet = ac.createGain(); wet.gain.value = k.gain * k.wet; f.connect(dry); dry.connect(g); f.connect(wet); wet.connect(bus.send);
              const one = (when, big) => { const t0 = ac.currentTime + 0.03 + when, cut = c.cuts[rand() * c.cuts.length | 0], rate = k.rate[0] + rand() * (k.rate[1] - k.rate[0]), dur = cut[1] / rate, s2 = ac.createBufferSource(); s2.buffer = buf; s2.playbackRate.value = rate; const e = env(t0, dur, (0.35 + rand() * 0.65) * big, 0.008, Math.min(0.3, dur * 0.5)); s2.connect(e); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = rand() * 1.8 - 0.9; e.connect(p); p.connect(f); } else e.connect(f); s2.start(t0, cut[0], cut[1]); };
              const next = () => { if (!alive) return; if (lvl >= k.from) { if (rand() < k.volley) { const n = 2 + (rand() * k.many | 0), spread = 0.25 + rand() * 1.3; for (let q = 0; q < n; q++) one(Math.pow(rand(), 1.6) * spread, 0.6 + rand() * 0.4); } else one(0, 1); }
                const lull = rand() < 0.14 ? 2.5 + rand() * 3 : 1; timers.push(setTimeout(next, -Math.log(1 - rand() * 0.98) * k.gap * lull * 1000 / (0.4 + lvl * 1.3) + 120)); };
              timers.push(setTimeout(next, rand() * k.gap * 1000)); }); };
        const noise = c.src ? null : SACore.noise(ac, "white", 2); if (!c.src) go();
        return { set: level, stop: () => { alive = false; clearTimeout(timer); timers.forEach(clearTimeout); } };
      }
      if (n === "hearth") { const f = FireSound(ac, g); send.gain.value = 0.05; stop = () => f.stop(); return { set, stop, pop: f.pop }; }
      if (n === "whale") {
        const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420; lp.Q.value = 0.4; lp.connect(g); send.gain.value = 0.9; let s = null, dead = false;
        (whale || (whale = fetch("audio/humpback.mp3").then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))))).then((buf) => { if (dead) return; s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(lp); s.start(0, 0); }).catch(() => {});
        stop = () => { dead = true; if (s) s.stop(ac.currentTime + 1); };
        return { set: (v) => { const open = clamp((v - 0.15) / 0.6, 0, 1); set(v); lp.frequency.setTargetAtTime(380 * Math.pow(16, open), ac.currentTime, 0.4); }, stop };
      }
      if (n === "geiger") { let alive = true, rate = 2; const b = ac.createBuffer(1, 220, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 220; i++) d[i] = (rand() * 2 - 1) * Math.exp(-i / 26);
        const go = () => { if (!alive) return; const s = ac.createBufferSource(); s.buffer = b; s.connect(g); s.start(); rate = clamp(rate + (rand() - 0.45) * 1.6, 1, 11); setTimeout(go, -Math.log(1 - rand()) / rate * 1000); }; go(); send.gain.value = 0.04; stop = () => { alive = false; }; return { set: (v) => set(v * 0.8), stop }; }
      /* hiss: a small tape running, with a hum under it */
      const s = ac.createBufferSource(); s.buffer = SACore.noise(ac, "pink", 7); s.loop = true; const bp = ac.createBiquadFilter(); bp.type = "highpass"; bp.frequency.value = 1500; s.connect(bp); bp.connect(g); s.start(); send.gain.value = 0; stop = () => s.stop(); return { set: (v) => set(v * 0.45), stop };
    }
    let tapeEl = null, tapeSrc = null, tapeOff = false;
    function tapePrime() { if (tapeEl || !D.layers.tape) return; try { const el = new Audio(); el.crossOrigin = "anonymous"; el.preload = "none"; el.src = D.layers.tape.src; tapeSrc = ac.createMediaElementSource(el); tapeEl = el; el.addEventListener("error", () => { tapeOff = true; });
      const q = el.play(); if (q) q.then(() => { if (!live.tape) el.pause(); }).catch(() => {}); } catch (e) { tapeEl = null; tapeSrc = null; } }
    function get(n) {
      if (live[n]) return live[n];
      if (n === "hearth" || n === "whale" || n === "geiger" || n === "hiss" || n === "tape" || OWN[n] || HOUSE[n] || ROAD[n] || BATTLE[n]) return (live[n] = special(n));
      const L = bus.add(n, Object.assign({}, D.layers[n], { vol: 0 })); L.start(); return (live[n] = { set: (v) => L.set("vol", v), stop: () => L.remove(), poke: () => L.gen.poke && L.gen.poke() });
    }
    /* the echo was nearly five seconds long. The end of it can't be heard over the wind, so it's let go at three and a half, and at two and a half in an old custom */
    function shorter(b) { const o = b.send.buffer, n = Math.min(o.length, o.sampleRate * (D.custom ? 2.5 : 3.5) | 0), f = o.sampleRate * 0.8 | 0, q = ac.createBuffer(o.numberOfChannels, n, o.sampleRate); for (let c = 0; c < o.numberOfChannels; c++) { const d = o.getChannelData(c).slice(0, n); for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f; q.copyToChannel(d, c); } b.send.buffer = q; }
    /* the ground under everything: James's own Far Shore mix, at his levels, played whole */
    function makeBed() { const mm = SACore.decode(D.bed); bedRows = mm.rows.filter((r) => !kept(r)); bedG = ac.createGain(); bedG.gain.value = 0; bedG.connect(out); bed = SACore.Bus(ac, bedG); shorter(bus); bed.setVolume(mm.vol); bed.setEcho(mm.echo); bed.setPhone(false); if (mm.feel) bed.setFeel(mm.feel, mm.key | 0); /* one echo for everything. Two of them were most of what the sound cost a phone, and both were the same echo */ wetK = Math.pow(mm.vol / 0.8, 2) * mm.echo / 0.45 * (bed.feelEcho || 1); bed.send.disconnect(); bed.send = bedE = ac.createGain(); bedE.gain.value = 0; bedE.connect(bus.send); }
    /* the room the sound plays in is slow to build, so it is built while the title is up; then the sounds go in one at a time and never hold the screen up */
    let bedRows = null, murk = null, bedE = null, wetK = 1; const F = D.steady, kept = (r) => !!F && F.has.includes(r.type);
    function prep() { if (bus) return; out = ac.createGain(); out.gain.value = 0; if (D.custom) { const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.18; out.connect(lim); lim.connect(ac.destination); } else out.connect(ac.destination); bus = SACore.Bus(ac, out); bus.setVolume(0.8); bus.setEcho(0.45); makeBed(); }
    /* the wind, and any music or cave under it, out of a file that was made with the same desk (tools/bed.py). Making it live took a phone more work than all of the drawing. Kept at 22,050 a second, because there's nothing in it above 1,000. If it can't be had it's made live after all */
    let blew = null; const blow = () => blew || (blew = !F ? null : fetch(F.f).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try { c = new O(2, 1, 22050); } catch (e) { c = ac; } return new Promise((ok, no) => c.decodeAudioData(b, ok, no)); }));
    function windy() { if (!F) return; blow().then((b) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = 0.25; s.loopEnd = 0.25 + F.len; g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(1, ac.currentTime + 2.5); s.connect(g); murk = ac.createBiquadFilter(); murk.type = "lowpass"; murk.frequency.value = room === "under" ? 420 : 20000; g.connect(murk); murk.connect(bedG); s.start(0, 0.25 + rand() * (F.has.includes("music") ? 0 : 30)); }).catch(() => SACore.decode(D.bed).rows.filter(kept).forEach((r) => bed.add(r.type, r.p).start())); }
    function fill() { const q = bedRows; bedRows = null; if (!q) return; windy(); const one = () => { const r = q.shift(); if (!r) return; const L = bed.add(r.type, r.p); L.start(); if (r.type === "wolf") live.bedwolf = L; setTimeout(one, 60); }; one(); }
    function step() {
      if (!on) return;
      const bv = bedWant * duck * (1 - hold * 0.8); if (Math.abs(bv - bedNow) > 0.004) { bedNow = bv; bedG.gain.setTargetAtTime(bv, ac.currentTime, 0.9); bedE.gain.setTargetAtTime(bv * wetK, ac.currentTime, 0.9); }
      for (const n in D.layers) {
        const t = (n === "whale" ? Math.max(want[n] || 0, hold * 0.95) : (want[n] || 0) * (1 - hold * 0.8)) * duck, v = now[n] || 0, nv = Math.abs(t - v) < 0.004 ? t : v + (t - v) * (hold ? 0.3 : 0.12);
        if (nv === v && !live[n]) continue; now[n] = nv;
        if (nv > 0.01) get(n).set(nv); else if (live[n]) { live[n].set(0); if (t < 0.01) { const x = live[n]; delete live[n]; now[n] = 0; setTimeout(() => x.stop(), 700); } }
      }
    }
    /* Get everything ready while the title is on the screen, so that Start and the whale are immediate. The noises are the slow part:
       they are made once in a silent rehearsal and kept. */
    function warm() {
      const c = SACore.ctx(); if (!c) return; ac = c; const wait = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 30);
      if (D.layers.whale) whale = fetch("audio/humpback.mp3").then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => c.decodeAudioData(b, ok, no)));
      if (D.layers.pans) { wait(pans); wait(odds); } if (F) { const go = () => blow().catch(() => {}), i = document.querySelector(".beat img"); if (!i || i.complete) go(); else ["load", "error"].forEach((n) => i.addEventListener(n, go, { once: true })); }
      const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!Off) return; let o, b; const jobs = [prep, () => { o = new Off(2, 128, c.sampleRate); b = SACore.Bus(o, o.destination); }];
      SACore.decode(D.bed).rows.filter((r) => !kept(r)).forEach((r) => jobs.push(() => { const L = b.add(r.type, r.p); L.start(); setTimeout(() => L.remove(), 0); }));
      Object.keys(D.layers).forEach((n) => { if (!["hearth", "whale", "geiger", "hiss", "tape"].includes(n) && !OWN[n] && !HOUSE[n] && !ROAD[n] && !BATTLE[n]) jobs.push(() => { const L = b.add(n, Object.assign({}, D.layers[n], { vol: 0 })); L.start(); setTimeout(() => L.remove(), 0); }); });
      const next = () => { const j = jobs.shift(); if (!j || on) return; try { j(); } catch (e) {} wait(next); }; wait(next);
    }
    return {
      warm, get on() { return on; }, get live() { return on && !!ac && ac.state === "running"; }, wake() { if (ac) ac.resume(); },
      start() { ac = SACore.ctx(); if (!ac) return false; prep(); tapePrime(); on = true; setTimeout(fill, 30); ac.resume(); out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(1, ac.currentTime, 1); clearInterval(tick); tick = setInterval(step, 120); step(); return true; },
      /* the reader's own pan, near to, and then everybody else's */
      strike() { if (!on || !bus) return; if (!PAN.g) { PAN.g = ac.createGain(); PAN.g.gain.value = 0.9; PAN.g.connect(bus.input); const w = ac.createGain(); w.gain.value = 0.3; PAN.g.connect(w); w.connect(bus.send); } clang(PAN.g, 0.145, "near"); const t = ac.currentTime; PAN.hits = (PAN.hits || 0) + 1; if (PAN.hits > 1 && t > (PAN.odder || 0) && rand() < 0.6) { const L = odds(); let i = rand() * L.length | 0; if (i === PAN.was) i = (i + 1) % L.length; PAN.was = i; PAN.odder = t + 0.45; setTimeout(() => { if (on) clang(PAN.g, L[i][0], [L[i][1]]); }, 60 + rand() * 170); } if (t < (PAN.next || 0)) return; PAN.next = t + 1.6; for (let i = 0; i < 9; i++) setTimeout(() => { if (on) clang(PAN.g, 0.05 + rand() * 0.07, "far"); }, 150 + Math.pow(rand(), 0.8) * 1900); },
      cut() { on = false; clearInterval(tick); if (tapeEl) tapeEl.pause(); if (ac) ac.suspend(); },
      stop() { on = false; clearInterval(tick); if (tapeEl) setTimeout(() => { if (!on) tapeEl.pause(); }, 700); if (out) out.gain.setTargetAtTime(0, ac.currentTime, 0.2); setTimeout(() => { if (!on && ac) ac.suspend(); }, 900); },
      want(m, b) { want = m; bedWant = b == null ? 1 : b; }, room(r) { if (bus && r !== room) { room = r; bus.setRoom(r || "open"); bed.setRoom(r || "open"); if (murk) murk.frequency.setTargetAtTime(r === "under" ? 420 : 20000, ac.currentTime, 0.4); if (!r) setTimeout(() => { if (!room) shorter(bus); }, 200); } }, hold(v) { hold = v; if (on) step(); }, duck(v) { duck = v; },
      phone() { const h = ac.createBiquadFilter(), k = ac.createBiquadFilter(), a = ac.createAnalyser(); h.type = k.type = "highpass"; h.frequency.value = k.frequency.value = 380; a.fftSize = 4096; out.connect(h); h.connect(k); k.connect(a); const d = new Float32Array(4096); return () => { a.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((q, x) => q + x * x, 0) / 4096); }; },
      level() { const d = new Float32Array(bus.meter.fftSize); bus.meter.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length); },
      bedLevel() { const d = new Float32Array(bed.meter.fftSize); bed.meter.getFloatTimeDomainData(d); return bedNow * Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length); },
      poke(n) { if (n === "wolf") { const w = live.bedwolf; if (on && w && w.gen.poke) w.gen.poke(); return; } if (on && live[n] && live[n].poke) live[n].poke(); }, pop() { if (live.hearth) live.hearth.pop(true); },
      hide(h) { if (!ac || !on) return; if (h && tapeEl) setTimeout(() => { if (document.hidden) tapeEl.pause(); }, 120); /* once it has faded */ h ? ac.suspend() : ac.resume(); },
      /* when the reader presses play on the tape itself, the one underneath stops for good */
      tapeDone() { tapeOff = true; if (tapeEl) tapeEl.pause(); },
    };
  })();
  const sb = $("#snd");
  /* On unless somebody turns it off, and then it stays off in the next story too. A phone won't play anything until the first tap. */
  let loud = true; try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (e) {}
  function showSound() { sb.setAttribute("aria-pressed", loud); sb.querySelector("span").textContent = loud ? "Sound on" : "Sound off"; }
  function play() { if (loud && begun && !Snd.on) { Snd.start(); Snd.room((beats[Math.max(0, cur)] || {}).room); } }
  function setLoud(v) { loud = v; try { localStorage.setItem("hi-sound", v ? "on" : "off"); } catch (e) {} if (v) play(); else if (Snd.on) Snd.stop(); showSound(); }
  sb.addEventListener("click", () => setLoud(!loud)); showSound(); { const sign = () => SoundSign(sb, () => loud, () => !begun || Snd.live, () => { if (Snd.on) Snd.wake(); else play(); }); window.SoundSign ? sign() : addEventListener("DOMContentLoaded", sign); }
  ["click", "touchend", "keydown"].forEach((n) => addEventListener(n, (e) => { if (!(e.target.closest && e.target.closest("#snd"))) play(); }, { passive: true }));
  document.addEventListener("visibilitychange", () => { Snd.hide(document.hidden); if (!document.hidden) kick(); });

  /* ---------- the state of the scene ---------- */
  const KEYS = [...new Set(beats.flatMap((b) => Object.keys(b.s)))], st = {}; const val = (b, k) => (b && b.s[k]) || 0;
  /* a few words that something waits for: <span data-cue="horn">. That sound, or that part of the scene, comes in as those words reach the middle of the screen, and not when the screen they're on does */
  const cues = $$("[data-cue]").map((e) => ({ e, n: e.dataset.cue, b: els.indexOf(e.closest(".beat")) })), due = (i, n) => { const c = cues.find((c) => c.b === i && c.n === n); return c ? clamp((innerHeight * 0.68 - c.e.getBoundingClientRect().top) / (innerHeight * 0.16), 0, 1) : 1; };
  let aim = {}, way = 0, wayTo = 0, pop = 0, held = 0, holding = false;
  function place() {
    if (tap) { const b = beats[Math.max(0, cur)]; KEYS.forEach((k) => (aim[k] = val(b, k))); Snd.want(begun ? b.m : {}, b.bed); return; }
    /* where the middle of the screen is among the parts of the story */
    const mid = innerHeight * 0.55; let i = 0, k = 0; const hold = els.map((e) => (e.classList.contains("long") ? innerHeight * 0.14 : 0)), c = els.map((e, n) => { const r = e.getBoundingClientRect(); return r.top + (r.height - hold[n]) / 2; });
    wayTo = c.length > 1 ? clamp((mid - c[0]) / (c[c.length - 1] - c[0]), 0, 1) : 0; while (i < c.length - 1 && c[i + 1] < mid) i++;
    if (i < c.length - 1) k = clamp((mid - c[i] - hold[i]) / (c[i + 1] - c[i] - hold[i]), 0, 1); k = clamp((k - 0.2) / 0.6, 0, 1); k = k * k * (3 - 2 * k);
    const a = beats[i], b = beats[i + 1] || a; const j = Math.min(i + 1, beats.length - 1), cued = cues.length > 0; KEYS.forEach((q) => (aim[q] = mix(val(a, q) * (cued ? due(i, q) : 1), val(b, q) * (cued ? due(j, q) : 1), k)));
    const m = {}; new Set([...Object.keys(a.m), ...Object.keys(b.m)]).forEach((n) => (m[n] = mix((a.m[n] || 0) * (cued ? due(i, n) : 1), (b.m[n] || 0) * (cued ? due(j, n) : 1), k))); Snd.want(begun ? m : {}, mix(a.bed, b.bed, k));
    const n = k > 0.5 ? Math.min(i + 1, beats.length - 1) : i; if (n !== cur) { cur = n; Snd.room(beats[n].room); (beats[n].poke || []).forEach((x) => setTimeout(() => Snd.poke(x), 1200)); }
  }

  /* ---------- drawing: at most 30 frames a second, and not at all when nobody can see it ---------- */
  let raf = 0, last = 0, t0 = performance.now(), dirty = true;
  function size() { dpr = Math.min(1.25, devicePixelRatio || 1); const w = innerWidth, h = Math.max(innerHeight, cv.clientHeight || 0); if (w === W && Math.abs(h - H) < 120) return; W = w; H = h; cv.width = W * dpr; cv.height = H * dpr; scene.size(cv.width, cv.height); dirty = true; }
  KEYS.forEach((k) => (st[k] = val(beats[0], k)));
  /* thirty frames a second while the page is moving, or something in the picture is going fast (a scene says so with quick()), and twenty otherwise. That's enough for branches and eyes, and the flames have fewer pictures than that */
  let moved = 0; if (!tap) addEventListener("scroll", () => { moved = performance.now(); }, { passive: true }); let drag = 0; const hurry = (n) => drag < 0.5 && (n - moved < (tap ? 1500 : 400) || pop > 0.4 || (st.guns || 0) > 0.05 || (scene.quick && scene.quick(st)));
  function frame(n) {
    raf = 0; if (document.hidden) return; if (!calm) raf = requestAnimationFrame(frame); if (n - last < (hurry(n) ? 31 : 47) && !dirty) return; if (n - last < 400 && hurry(n)) drag += ((n - last > 52 ? 1 : 0) - drag) * 0.04; /* a phone that can't keep up is let off with twenty */ const dt = Math.min(0.1, (n - last) / 1000); last = n; dirty = false;
    held += ((holding ? 1 : 0) - held) * Math.min(1, dt * 3); pop = Math.max(0, pop - dt * 0.7);
    KEYS.forEach((k) => { st[k] += ((aim[k] == null ? st[k] : aim[k]) - st[k]) * (calm ? 1 : Math.min(1, dt * (tap ? 1.3 : 5))); });
    way += (wayTo - way) * (calm ? 1 : Math.min(1, dt * 3)); const s = Object.assign({}, st, { pop, way }); if (SHUT) { s.held = held; s.door = 1 - (s.open || 0); const h = $(".hold").getBoundingClientRect(); s.hx = (h.left + h.width / 2) * cv.width / innerWidth; s.hy = (h.top + h.height / 2) * cv.width / innerWidth; } else if (held > 0.01) { s.depth = mix(s.depth || 0, 0.75, held); s.whale = Math.max(s.whale || 0, held * 0.9); } if (D.scene === "moor") s.fire = clamp(st.fire + pop * 0.5, 0, 1.15);
    scene.draw(s, (n - t0) / 1000);
  }
  function kick() { if (!gone && !raf) raf = requestAnimationFrame(frame); }
  size(); place(); kick(); { const up = () => { dirty = true; kick(); requestAnimationFrame(() => requestAnimationFrame(() => cv.classList.add("up"))); }; if (scene.ready) scene.ready(up); else up(); } setTimeout(() => { if (loud) Snd.warm(); }, 250); addEventListener("resize", () => { size(); place(); dirty = true; kick(); }); 
  if (!tap) addEventListener("scroll", () => { place(); if (calm) { dirty = true; kick(); } }, { passive: true });

  /* ---------- beginning ---------- */
  function begin() { if (begun) return; begun = true; play(); document.body.classList.add("begun"); if (tap) go(0); else { place(); els[0].scrollIntoView({ behavior: calm ? "auto" : "smooth", block: els[0].offsetHeight > innerHeight * 0.85 ? "start" : "center" }); } }
  $("#go").addEventListener("click", begin);
  if (!tap) { addEventListener("scroll", () => { if (!begun && scrollY > innerHeight * 0.6) { begun = true; document.body.classList.add("begun"); } }, { passive: true }); }

  /* ---------- by the fire: one part at a time ---------- */
  function go(i) {
    const from = els[cur]; if (turning) return; if (from && cur !== i && !calm) { turning = true; from.classList.remove("in"); from.classList.add("out"); setTimeout(() => { turning = false; from.classList.remove("out"); show(i); }, 430); } else show(i);
  }
  let turning = false;
  function show(i) {
    cur = i; moved = performance.now(); els.forEach((e, k) => { e.hidden = k !== i; e.classList.remove("in"); }); if (calm) els[i].classList.add("in"); else requestAnimationFrame(() => requestAnimationFrame(() => els[i].classList.add("in"))); place(); const b = beats[i]; if (i) { pop = 1; Snd.pop(); } (b.poke || []).forEach((x) => setTimeout(() => cur === i && Snd.poke(x), 2600));
    const end = i === beats.length - 1; $("#bnext").hidden = end; $("#bnext").textContent = b.ask || "Next"; $("#bafter").hidden = !end; $("#bprev").hidden = i === 0; $("#after").hidden = !end; $("#count").textContent = i + 1 + "/" + beats.length; scrollTo(0, 0); if (calm) { dirty = true; kick(); }
    const h = els[i].querySelector(".say"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
  }
  /* on a computer the buttons go under the words, wherever those end, and stay on the screen when the words are longer than it */
  if (tap) { const bar = $(".fireside"), big = matchMedia("(min-width:900px)"), put = () => { const w = els[cur] && els[cur].querySelector(".say"); if (!big.matches || !w || !w.offsetHeight) { bar.style.removeProperty("--ft"); return; } let y = 0; for (let n = w; n; n = n.offsetParent) y += n.offsetTop; bar.style.setProperty("--ft", Math.min(y + w.offsetHeight - scrollY + 4, innerHeight - bar.offsetHeight - 10) + "px"); };
    if (window.ResizeObserver) { const ro = new ResizeObserver(put); els.forEach((x) => ro.observe(x)); } addEventListener("resize", put); addEventListener("scroll", put, { passive: true }); }
  if (tap) { addEventListener("scroll", () => $(".fireside").classList.toggle("away", !$("#after").hidden && scrollY > 120), { passive: true }); $("#bafter").addEventListener("click", (e) => { e.preventDefault(); $("#after h2").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); }); $("#bnext").addEventListener("click", () => go(cur + 1)); $("#bprev").addEventListener("click", () => go(cur - 1)); }
  else if ("IntersectionObserver" in window) { const io = new IntersectionObserver((L) => L.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); }), { rootMargin: "-12% 0px -18% 0px" }); els.forEach((e) => io.observe(e)); } else els.forEach((e) => e.classList.add("in"));

  /* ---------- things to press ---------- */
  $$(".hold").forEach((b) => { const on = (e) => { if (e.type === "keydown" && e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!Snd.on) { begun = true; setLoud(true); } holding = true; b.classList.add("down"); Snd.hold(1); if (!SHUT) Snd.room("under"); if (calm) { held = 1; dirty = true; kick(); } }, up = () => { if (!holding) return; holding = false; if (calm) { held = 0; dirty = true; kick(); } b.classList.remove("down"); Snd.hold(0); Snd.room((beats[cur] || {}).room); };
    b.addEventListener("pointerdown", (e) => { try { b.setPointerCapture(e.pointerId); } catch (x) {} on(e); }); b.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false }); ["pointerup", "pointercancel", "lostpointercapture", "blur", "keyup"].forEach((n) => b.addEventListener(n, up)); b.addEventListener("keydown", on); b.addEventListener("contextmenu", (e) => e.preventDefault()); });
  /* a pan to beat (customs/wassail/): each press is a blow, and what is in the tree goes */
  $$(".beatit").forEach((b) => b.addEventListener("click", () => { if (!Snd.on && loud) { begun = true; play(); } Snd.strike(); if (scene.strike) scene.strike(st.walk || 0); dirty = true; kick(); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); }));
  $$("audio").forEach((a) => { a.addEventListener("play", () => { Snd.tapeDone(); Snd.duck(0.12); }); ["pause", "ended"].forEach((n) => a.addEventListener(n, () => Snd.duck(1))); const src = a.querySelectorAll("source"); if (src.length) src[src.length - 1].addEventListener("error", () => { a.hidden = true; a.parentNode.querySelector(".gone").hidden = false; }); });
  $$(".vid").forEach((v) => v.querySelector("button").addEventListener("click", () => { Snd.duck(0); const f = document.createElement("iframe"); f.src = "https://www.youtube-nocookie.com/embed/" + v.dataset.yt + "?autoplay=1&rel=0&playsinline=1"; f.title = v.dataset.label; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin"; v.querySelector(".vf").replaceChildren(f); }));
  if (tap) [$("#bnext"), $("#bprev")].forEach((b) => b.addEventListener("click", () => { Snd.duck(1); $$("iframe").forEach((f) => { const v = f.closest(".vid"); f.replaceWith(Object.assign(document.createElement("a"), { href: "https://www.youtube.com/watch?v=" + v.dataset.yt, textContent: "Watch it on YouTube" })); }); }));
  /* the story's own pictures come first, and they come with the page. After them the list of stories, which is a tap away the whole time. The map and the rest of the site wait until the last of the story is up, because the Devon picture in the wassail was waiting behind all of it (James, 28 December 2026). js/nav.js leaves it to this as well */
  window.LATER = true; if (!D.custom) { const list = () => setTimeout(() => D.secret || Ahead(["stories.html", "img/hub_moor.jpg", "img/st_" + D.id + ".jpg"].concat($$(".door img").map((i) => i.getAttribute("src")))), 300); document.readyState === "complete" ? list() : addEventListener("load", list); }
  { const rest = () => { window.LATER = false; Ahead(MAPPARTS); }; if ("IntersectionObserver" in window) { const o = new IntersectionObserver((L) => { if (L.some((x) => x.isIntersecting)) { o.disconnect(); setTimeout(rest, 1500); } }); o.observe(tap ? els[els.length - 1] : $("#after") || els[els.length - 1]); } }
  /* Back: stop the scene and the sound first, so that the phone has nothing else to do, and go back to the list as it was left */
  let late = 0; const quiet = () => { gone = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } Snd.cut(); };
  const back = $(".st-top a"); ["pointerdown", "touchstart"].forEach((n) => back.addEventListener(n, () => back.classList.add("down"), { passive: true }));
  const home = (e) => { if (/stories\.html$/.test(document.referrer.split(/[?#]/)[0]) && history.length > 1) { e.preventDefault(); history.back(); late = setTimeout(() => { location.href = back.href; }, 500); } };
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest(".st-top a,.site-nav a,.sn-menu a"); if (!a || e.metaKey || e.ctrlKey) return; quiet(); if (/stories\.html$/.test(a.getAttribute("href"))) home(e); });
  $$(".door, #after a.go").forEach((a) => a.addEventListener("click", quiet)); addEventListener("pagehide", () => { clearTimeout(late); quiet(); }); addEventListener("pageshow", (e) => { if (e.persisted) { gone = false; if (loud && begun) Snd.start(); kick(); } });
  window.Story = { st: () => st, go, begin, Snd, held: (v) => { holding = v; } };
})();
