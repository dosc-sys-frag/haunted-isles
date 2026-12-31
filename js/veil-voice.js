/* The Haunted Isles: the spirit guide's voice. James, 31 December 2026, 15:42: "the different ghosts need to make a few different noises depending on their mood, temperament and the type of ghost that they are... we do need a bit more variance", and 16:13: "keep the sound the same for hauntings... But update the spirit guide".
   Each part of him has one job. What he's like is the throat it comes out of (THROAT, four families). His mood is how he uses it (PHRASE). What he's been fed on is what's round it (ROUND). How big he is is how deep it is (p).
   Never words, never singing or wailing, nothing held on, and nothing with a beat: every length and gap is a little different each time. All of it is under about 1100 cycles, and well back.
   js/veil-pet.js fetches it when he first comes up. ac: the page's own sound, out: where it goes. Both are asked for each time. */
window.GuideVoice = function (ac, out) {
  "use strict";
  const R = Math.random, about = (v, k = 0.12) => v * (1 + k * (2 * R() - 1)); let air = null, from = null;
  const hiss = (a) => { if (air && from === a) return air; const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = 2 * R() - 1; from = a; return (air = b); };
  const swell = (g, t, long, loud, hard) => { g.setValueAtTime(0.0001, t); g.exponentialRampToValueAtTime(loud, t + (hard ? 0.018 : Math.min(0.22, long * 0.35))); g.setTargetAtTime(0.0001, t + long * (hard ? 0.35 : 0.6), long * (hard ? 0.16 : 0.18)); };
  /* a throat: a low rough note and some air, through the shape of a mouth. a and b: where it starts and where it gets to. gravel: how torn it is. wet: how much of it is air */
  function throat(late, long, a, b, loud, { gravel = 0, wet = 0.3, mouth = [330, 760], hard = false, shake = 0 } = {}) {
    const c = ac(), to = out(); if (!c || !to) return; const t = c.currentTime + 0.02 + late, end = t + long * 1.7 + 0.1, g = c.createGain(), low = c.createBiquadFilter(), mix = c.createGain(), all = []; swell(g.gain, t, long, loud, hard); low.type = "lowpass"; low.frequency.value = 1100; mix.connect(low).connect(g).connect(to);
    const o = c.createOscillator(), og = c.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + long); og.gain.value = 0.9 * (1 - wet); o.connect(og); all.push(o);
    if (shake) { const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = about(9, 0.2); vg.gain.value = a * shake; v.connect(vg).connect(o.frequency); all.push(v); }
    const n = c.createBufferSource(), ng = c.createGain(); n.buffer = hiss(c); n.loop = true; ng.gain.value = 1.5 * wet; n.connect(ng); all.push(n);
    /* torn: it's opened and shut unevenly, by two rates that don't agree, so it never settles into a buzz */
    const chop = c.createGain(); chop.gain.value = 1 - 0.55 * gravel; if (gravel) for (const f of [about(27), about(41)]) { const w = c.createOscillator(), wg = c.createGain(); w.type = "triangle"; w.frequency.setValueAtTime(f, t); w.frequency.linearRampToValueAtTime(f * 0.7, t + long); wg.gain.value = 0.42 * gravel; w.connect(wg).connect(chop.gain); all.push(w); }
    og.connect(chop); ng.connect(chop); mouth.forEach((f, i) => { const m = c.createBiquadFilter(), mg = c.createGain(); m.type = "bandpass"; m.Q.value = i ? 5 : 3.5; m.frequency.setValueAtTime(f * (b > a ? 0.85 : 1.1), t); m.frequency.linearRampToValueAtTime(f * (b > a ? 1.2 : 0.85), t + long); mg.gain.value = i ? 0.9 : 1.6; chop.connect(m).connect(mg).connect(mix); });
    for (const x of all) { x.start(t); x.stop(end); } o.onended = () => g.disconnect();
  }
  /* air by itself: a breath, a sniff, leaves */
  function breath(late, long, a, b, loud, q = 1.4) { const c = ac(), to = out(); if (!c || !to) return; const t = c.currentTime + 0.02 + late, n = c.createBufferSource(), f = c.createBiquadFilter(), l = c.createBiquadFilter(), g = c.createGain(); n.buffer = hiss(c); n.loop = true; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + long); l.type = "lowpass"; l.frequency.value = 1100; swell(g.gain, t, long, loud, long < 0.12); n.connect(f).connect(l).connect(g).connect(to); n.start(t, R()); n.stop(t + long * 1.7 + 0.1); n.onended = () => g.disconnect(); }
  /* something small and hollow being struck: a tooth, a joint, a drip, a bubble if it rises */
  function knock(late, f, to_, long, loud) { const c = ac(), to = out(); if (!c || !to) return; const t = c.currentTime + 0.02 + late, o = c.createOscillator(), g = c.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to_, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g).connect(to); o.start(t); o.stop(t + long + 0.02); o.onended = () => g.disconnect(); }

  /* ---------- his mood ---------- each is a few pieces: when, how long, where it starts and gets to, how loud. Content sinks. Wanting something goes up at the end. Cross is short and hard. Frightened comes in bits, and shakes */
  const PHRASE = {
    content: () => [[0, about(0.95), 1, 0.8, 1], ...(R() < 0.45 ? [[about(1.35), about(0.5), 0.86, 0.72, 0.6]] : [])],
    want: () => [[0, about(0.3), 0.9, 0.98, 0.8], [about(0.52), about(0.58), 0.95, 1.42, 1.05]],
    cross: () => [[0, about(0.26), 1.2, 0.78, 1.5, 1], ...(R() < 0.65 ? [[about(0.42, 0.2), about(0.2), 1.1, 0.72, 1.25, 1]] : [])],
    afraid: () => { let at = 0; return Array.from({ length: 3 + (R() * 3 | 0) }, () => { const long = 0.1 + 0.11 * R(), x = [at, long, 1.22 + 0.2 * R(), 1.12 + 0.24 * R(), 0.85, 0, 1]; at += long + 0.09 + 0.24 * R(); return x; }); } };
  /* ---------- what he's like ---------- one piece of a phrase, in that throat. p: how deep he is. l: how loud. i: which piece it is. m: the mood */
  const bubbles = (at, n, p, l) => { for (let i = 0; i < n; i++) { const f = about(230 * p, 0.25); knock(at + 0.075 * i + 0.06 * R(), f, f * 1.75, 0.075, 0.1 * l); } };
  const THROAT = {
    /* warm: round, and nothing torn in it */
    friend: ([at, long, a, b, l, hard, sh], p, L) => throat(at, long * 1.15, 132 * p * a, 132 * p * b, 0.2 * L * l, { wet: 0.16, mouth: [300, 620], hard, shake: sh ? 0.07 : 0 }),
    bouncy: ([at, long, a, b, l, hard, sh], p, L) => { throat(at, long * 0.6, 178 * p * a, 178 * p * b * 1.06, 0.15 * L * l, { wet: 0.14, mouth: [380, 820], hard, shake: sh ? 0.07 : 0 }); bubbles(at + long * 0.35, hard ? 2 : sh ? 1 : 4, p * b, L * l); },
    /* threatening: torn, out of the chest */
    mean: ([at, long, a, b, l, hard, sh], p, L) => throat(at, long * 0.95, 92 * p * a, 92 * p * b, 0.46 * L * l, { gravel: 1, wet: 0.36, mouth: [270, 690], hard, shake: sh ? 0.05 : 0 }),
    brood: ([at, long, a, b, l, hard, sh], p, L) => { breath(at, long * 1.9, 300 * a, 220 * b, 0.32 * L * l); throat(at + long * 0.4, long * 1.3, 74 * p * a, 74 * p * b, 0.28 * L * l, { gravel: 0.6, wet: 0.55, mouth: [230, 480], hard, shake: sh ? 0.05 : 0 }); },
    /* nervy: small, quick and broken up */
    frantic: ([at, long, a, b, l], p, L) => { const n = Math.max(2, Math.round(long * 9)); let t = at; for (let i = 0; i < n; i++) { const f = 560 * p * (a + (b - a) * i / n); knock(t, about(f, 0.1), f * 0.72, 0.028, 0.18 * L * l); t += 0.045 + 0.06 * R(); } throat(at + long * 0.5, 0.14, 205 * p * a, 205 * p * b, 0.17 * L * l, { gravel: 0.5, wet: 0.45, mouth: [420, 900] }); },
    cling: ([at, long, a, b, l, hard, sh], p, L) => { const k = long / 2; for (let i = 0; i < 2; i++) throat(at + i * k * 1.15, k * 0.85, 196 * p * (a + (b - a) * i / 2) * (i ? 0.95 : 1.04), 196 * p * (a + (b - a) * (i + 1) / 2) * 0.93, 0.21 * L * l, { wet: 0.42, mouth: [400, 860], hard, shake: 0.03 + (sh ? 0.05 : 0) }); },
    thief: ([at, long, a, b, l], p, L) => { breath(at, 0.13, 420 * a, 760 * b, 0.38 * L * l, 2.2); breath(at + about(0.2), 0.1, 520 * a, 880 * b, 0.32 * L * l, 2.2); if (long > 0.25) knock(at + about(0.46), 330 * p * b, 250 * p * b, 0.045, 0.13 * L * l); },
    /* withered: hardly any voice left, and his joints */
    husk: ([at, long, a, b, l, hard], p, L) => { breath(at, long * 1.25, 640 * a, 520 * b, 0.26 * L * l, 3.5); const n = hard ? 2 : 1 + (R() * 3 | 0); let t = at + long * 0.4; for (let i = 0; i < n; i++) { const f = about(300, 0.2); knock(t, f, f * 0.55, 0.035, 0.14 * L * l); t += 0.07 + 0.2 * R(); } } };
  /* ---------- what he's fed on ---------- round the voice, and quieter than it */
  const ROUND = {
    sea: (l) => { for (let i = 0, t = 0; i < 3; i++) { const f = about(520, 0.2); knock(t, f, f * 0.62, 0.13, 0.09 * l); t += 0.22 + 0.4 * R(); } breath(0.1, 1.3, 230, 420, 0.1 * l); },     /* drips in a cave, and a wave drawing back */
    river: (l) => { breath(0, 1.4, 420, 640, 0.1 * l, 2.4); for (let i = 0; i < 6; i++) { const f = about(400, 0.3); knock(0.1 + 1.1 * R(), f, f * 1.4, 0.06, 0.045 * l); } },     /* running over stones */
    wood: (l) => { breath(0, 1, 820, 560, 0.1 * l); throat(0.35, 0.5, 58, 47, 0.13 * l, { gravel: 0.9, wet: 0.05, mouth: [380, 620] }); },     /* leaves, and a branch that creaks */
    hill: (l) => breath(0, 2.1, 260, 520, 0.36 * l, 3.2),     /* wind over the top */
    stone: (l) => { throat(0, 0.9, 44, 38, 0.24 * l, { gravel: 1, wet: 0.8, mouth: [300, 640] }); knock(about(0.95), 230, 120, 0.2, 0.2 * l); },     /* stone dragged on stone, and set down */
    road: (l) => { for (let i = 0, t = 0; i < 4; i++) { knock(t, about(270), 150, 0.08, (0.08 + 0.02 * i) * l); breath(t + 0.03, 0.11, 560, 400, 0.16 * l); t += 0.4 + 0.2 * R(); } },     /* somebody walking up, not very evenly */
    haunt: (l) => { for (let i = 0; i < 3; i++) breath(0.38 * i + 0.1 * R(), 0.75, 380 + 110 * i, 300 + 90 * i, 0.4 * l / (1 + 0.4 * i), 4); },     /* the same breath, from more than one of them */
    sky: (l) => { for (let i = 0, t = 0; i < 9; i++) { breath(t, 0.05, 480, 300, 0.12 * l * (1 - 0.06 * i)); t += 0.05 + 0.03 * R(); } } };     /* wings */
  return { sorts: Object.keys(THROAT), moods: Object.keys(PHRASE), kinds: Object.keys(ROUND),
    /* like: what he's like. mood: how he is. round: what he's fed on, if it's to be heard this time */
    say(like, mood, { p = 1, l = 1, round = "" } = {}) { const F = (PHRASE[mood] || PHRASE.content)(); for (const f of F) (THROAT[like] || THROAT.friend)(f, p, l); if (round && ROUND[round]) { const last = F[F.length - 1], go = () => ROUND[round](l); setTimeout(go, 1000 * (last[0] + last[1]) + 150); } },
    round: (k, l = 1) => ROUND[k] && ROUND[k](l) };
};
