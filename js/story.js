/* The Haunted Isles: tells a story. Scenery on a canvas, sound that follows the words, and the words themselves. */
(function () {
  "use strict";
  const D = JSON.parse(document.getElementById("story").textContent), $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const cv = $("#scene"), scene = Scenes[D.scene](cv), beats = D.beats, els = $$(".beat"), tap = D.way === "tap";
  let begun = false, gone = false, cur = -1, W = 0, H = 0, dpr = 1;

  /* ---------- sound ---------- */
  const Snd = (function () {
    let ac, out, bus, on = false, live = {}, want = {}, now = {}, whale, hold = 0, duck = 1, bed, bedG, bedWant = 1, bedNow = -1, tick = 0, wb = null, room = "";
    const rand = Math.random;
    function special(n) {
      const g = ac.createGain(); g.gain.value = 0; g.connect(bus.input); const send = ac.createGain(); send.gain.value = 0.2; g.connect(send); send.connect(bus.send);
      const set = (v) => g.gain.setTargetAtTime(v * v * 1.6, ac.currentTime, 0.15); let stop = () => {};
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
    function get(n) {
      if (live[n]) return live[n];
      if (n === "hearth" || n === "whale" || n === "geiger" || n === "hiss") return (live[n] = special(n));
      const L = bus.add(n, Object.assign({}, D.layers[n], { vol: 0 })); L.start(); return (live[n] = { set: (v) => L.set("vol", v), stop: () => L.remove(), poke: () => L.gen.poke && L.gen.poke() });
    }
    /* the ground under everything: James's own Far Shore mix, at his levels, played whole */
    function makeBed() { const mm = SACore.decode(D.bed); bedRows = mm.rows; bedG = ac.createGain(); bedG.gain.value = 0; bedG.connect(out); bed = SACore.Bus(ac, bedG); bed.setVolume(mm.vol); bed.setEcho(mm.echo); bed.setPhone(false); if (mm.feel) bed.setFeel(mm.feel, mm.key | 0);; }
    /* the room the sound plays in is slow to build, so it is built while the title is up; then the sounds go in one at a time and never hold the screen up */
    let bedRows = null;
    function prep() { if (bus) return; out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); bus = SACore.Bus(ac, out); bus.setVolume(0.8); bus.setEcho(0.45); makeBed(); }
    function fill() { const q = bedRows; bedRows = null; if (!q) return; const one = () => { const r = q.shift(); if (!r) return; const L = bed.add(r.type, r.p); L.start(); if (r.type === "wolf") live.bedwolf = L; setTimeout(one, 60); }; one(); }
    function step() {
      if (!on) return;
      const bv = bedWant * duck * (1 - hold * 0.8); if (Math.abs(bv - bedNow) > 0.004) { bedNow = bv; bedG.gain.setTargetAtTime(bv, ac.currentTime, 0.9); }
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
      const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!Off) return; let o, b; const jobs = [prep, () => { o = new Off(2, 128, c.sampleRate); b = SACore.Bus(o, o.destination); }];
      SACore.decode(D.bed).rows.forEach((r) => jobs.push(() => { const L = b.add(r.type, r.p); L.start(); setTimeout(() => L.remove(), 0); }));
      Object.keys(D.layers).forEach((n) => { if (!["hearth", "whale", "geiger", "hiss"].includes(n)) jobs.push(() => { const L = b.add(n, Object.assign({}, D.layers[n], { vol: 0 })); L.start(); setTimeout(() => L.remove(), 0); }); });
      const next = () => { const j = jobs.shift(); if (!j || on) return; try { j(); } catch (e) {} wait(next); }; wait(next);
    }
    return {
      warm, get on() { return on; },
      start() { ac = SACore.ctx(); if (!ac) return false; prep(); on = true; setTimeout(fill, 30); ac.resume(); out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(1, ac.currentTime, 1); clearInterval(tick); tick = setInterval(step, 120); step(); return true; },
      cut() { on = false; clearInterval(tick); if (ac) ac.suspend(); },
      stop() { on = false; clearInterval(tick); if (out) out.gain.setTargetAtTime(0, ac.currentTime, 0.2); setTimeout(() => { if (!on && ac) ac.suspend(); }, 900); },
      want(m, b) { want = m; bedWant = b == null ? 1 : b; }, room(r) { if (bus && r !== room) { room = r; bus.setRoom(r || "open"); bed.setRoom(r || "open"); } }, hold(v) { hold = v; if (on) step(); }, duck(v) { duck = v; },
      level() { const d = new Float32Array(bus.meter.fftSize); bus.meter.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length); },
      bedLevel() { const d = new Float32Array(bed.meter.fftSize); bed.meter.getFloatTimeDomainData(d); return bedNow * Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length); },
      poke(n) { if (n === "wolf") { const w = live.bedwolf; if (on && w && w.gen.poke) w.gen.poke(); return; } if (on && live[n] && live[n].poke) live[n].poke(); }, pop() { if (live.hearth) live.hearth.pop(true); },
      hide(h) { if (!ac || !on) return; h ? ac.suspend() : ac.resume(); },
    };
  })();
  const sb = $("#snd");
  /* On unless somebody turns it off, and then it stays off in the next story too. A phone won't play anything until the first tap. */
  let loud = true; try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (e) {}
  function showSound() { sb.setAttribute("aria-pressed", loud); sb.querySelector("span").textContent = loud ? "Sound on" : "Sound off"; }
  function play() { if (loud && begun && !Snd.on) { Snd.start(); Snd.room((beats[Math.max(0, cur)] || {}).room); } }
  function setLoud(v) { loud = v; try { localStorage.setItem("hi-sound", v ? "on" : "off"); } catch (e) {} if (v) play(); else if (Snd.on) Snd.stop(); showSound(); }
  sb.addEventListener("click", () => setLoud(!loud)); showSound();
  ["click", "touchend", "keydown"].forEach((n) => addEventListener(n, (e) => { if (!(e.target.closest && e.target.closest("#snd"))) play(); }, { passive: true }));
  document.addEventListener("visibilitychange", () => { Snd.hide(document.hidden); if (!document.hidden) kick(); });

  /* ---------- the state of the scene ---------- */
  const KEYS = [...new Set(beats.flatMap((b) => Object.keys(b.s)))], st = {}; const val = (b, k) => (b && b.s[k]) || 0;
  let aim = {}, pop = 0, held = 0, holding = false;
  function place() {
    if (tap) { const b = beats[Math.max(0, cur)]; KEYS.forEach((k) => (aim[k] = val(b, k))); Snd.want(begun ? b.m : {}, b.bed); return; }
    /* where the middle of the screen is among the parts of the story */
    const mid = innerHeight * 0.55; let i = 0, k = 0; const c = els.map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; });
    while (i < c.length - 1 && c[i + 1] < mid) i++;
    if (i < c.length - 1) k = clamp((mid - c[i]) / (c[i + 1] - c[i]), 0, 1); k = clamp((k - 0.2) / 0.6, 0, 1); k = k * k * (3 - 2 * k);
    const a = beats[i], b = beats[i + 1] || a; KEYS.forEach((q) => (aim[q] = mix(val(a, q), val(b, q), k)));
    const m = {}; new Set([...Object.keys(a.m), ...Object.keys(b.m)]).forEach((n) => (m[n] = mix(a.m[n] || 0, b.m[n] || 0, k))); Snd.want(begun ? m : {}, mix(a.bed, b.bed, k));
    const n = k > 0.5 ? Math.min(i + 1, beats.length - 1) : i; if (n !== cur) { cur = n; Snd.room(beats[n].room); (beats[n].poke || []).forEach((x) => setTimeout(() => Snd.poke(x), 1200)); }
  }

  /* ---------- drawing: at most 30 frames a second, and not at all when nobody can see it ---------- */
  let raf = 0, last = 0, t0 = performance.now(), dirty = true;
  function size() { dpr = Math.min(1.5, devicePixelRatio || 1); const w = innerWidth, h = Math.max(innerHeight, cv.clientHeight || 0); if (w === W && Math.abs(h - H) < 120) return; W = w; H = h; cv.width = W * dpr; cv.height = H * dpr; scene.size(cv.width, cv.height); dirty = true; }
  KEYS.forEach((k) => (st[k] = val(beats[0], k)));
  function frame(n) {
    raf = 0; if (document.hidden) return; if (!calm) raf = requestAnimationFrame(frame); if (n - last < 31 && !dirty) return; const dt = Math.min(0.1, (n - last) / 1000); last = n; dirty = false;
    held += ((holding ? 1 : 0) - held) * Math.min(1, dt * 3); pop = Math.max(0, pop - dt * 0.7);
    KEYS.forEach((k) => { st[k] += ((aim[k] == null ? st[k] : aim[k]) - st[k]) * (calm ? 1 : Math.min(1, dt * (tap ? 1.3 : 5))); });
    const s = Object.assign({}, st, { pop }); if (held > 0.01) { s.depth = mix(s.depth || 0, 0.75, held); s.whale = Math.max(s.whale || 0, held * 0.9); } if (D.scene === "moor") s.fire = clamp(st.fire + pop * 0.5, 0, 1.15);
    scene.draw(s, (n - t0) / 1000);
  }
  function kick() { if (!gone && !raf) raf = requestAnimationFrame(frame); }
  size(); place(); kick(); requestAnimationFrame(() => requestAnimationFrame(() => cv.classList.add("up"))); setTimeout(() => { if (loud) Snd.warm(); }, 250); addEventListener("resize", () => { size(); place(); dirty = true; kick(); }); 
  if (!tap) addEventListener("scroll", () => { place(); if (calm) { dirty = true; kick(); } }, { passive: true });

  /* ---------- beginning ---------- */
  function begin() { if (begun) return; begun = true; play(); document.body.classList.add("begun"); if (tap) go(0); else { place(); els[0].scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); } }
  $("#go").addEventListener("click", begin);
  if (!tap) { addEventListener("scroll", () => { if (!begun && scrollY > innerHeight * 0.6) { begun = true; document.body.classList.add("begun"); } }, { passive: true }); }

  /* ---------- by the fire: one part at a time ---------- */
  function go(i) {
    cur = i; els.forEach((e, k) => { e.hidden = k !== i; e.classList.toggle("in", k === i); }); place(); const b = beats[i]; if (i) { pop = 1; Snd.pop(); } (b.poke || []).forEach((x) => setTimeout(() => cur === i && Snd.poke(x), 2600));
    const end = i === beats.length - 1; $("#bnext").hidden = end; $("#bnext").textContent = b.ask || "Next"; $("#bafter").hidden = !end; $("#bprev").hidden = i === 0; $("#after").hidden = !end; $("#count").textContent = i + 1 + "/" + beats.length; scrollTo(0, 0); if (calm) { dirty = true; kick(); }
    const h = els[i].querySelector(".say"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
  }
  if (tap) { addEventListener("scroll", () => $(".fireside").classList.toggle("away", !$("#after").hidden && scrollY > 120), { passive: true }); $("#bafter").addEventListener("click", (e) => { e.preventDefault(); $("#after h2").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); }); $("#bnext").addEventListener("click", () => go(cur + 1)); $("#bprev").addEventListener("click", () => go(cur - 1)); }
  else if ("IntersectionObserver" in window) { const io = new IntersectionObserver((L) => L.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); }), { rootMargin: "-12% 0px -18% 0px" }); els.forEach((e) => io.observe(e)); } else els.forEach((e) => e.classList.add("in"));

  /* ---------- things to press ---------- */
  $$(".hold").forEach((b) => { const on = (e) => { if (e.type === "keydown" && e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!Snd.on) { begun = true; setLoud(true); } holding = true; b.classList.add("down"); Snd.hold(1); Snd.room("under"); if (calm) { held = 1; dirty = true; kick(); } }, up = () => { if (!holding) return; holding = false; if (calm) { held = 0; dirty = true; kick(); } b.classList.remove("down"); Snd.hold(0); Snd.room((beats[cur] || {}).room); };
    b.addEventListener("pointerdown", (e) => { try { b.setPointerCapture(e.pointerId); } catch (x) {} on(e); }); b.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false }); ["pointerup", "pointercancel", "lostpointercapture", "blur", "keyup"].forEach((n) => b.addEventListener(n, up)); b.addEventListener("keydown", on); b.addEventListener("contextmenu", (e) => e.preventDefault()); });
  $$("audio").forEach((a) => { a.addEventListener("play", () => Snd.duck(0.12)); ["pause", "ended"].forEach((n) => a.addEventListener(n, () => Snd.duck(1))); const src = a.querySelectorAll("source"); if (src.length) src[src.length - 1].addEventListener("error", () => { a.hidden = true; a.parentNode.querySelector(".gone").hidden = false; }); });
  $$(".vid").forEach((v) => v.querySelector("button").addEventListener("click", () => { Snd.duck(0); const f = document.createElement("iframe"); f.src = "https://www.youtube-nocookie.com/embed/" + v.dataset.yt + "?autoplay=1&rel=0&playsinline=1"; f.title = v.dataset.label; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin"; v.querySelector(".vf").replaceChildren(f); }));
  if (tap) [$("#bnext"), $("#bprev")].forEach((b) => b.addEventListener("click", () => { Snd.duck(1); $$("iframe").forEach((f) => { const v = f.closest(".vid"); f.replaceWith(Object.assign(document.createElement("a"), { href: "https://www.youtube.com/watch?v=" + v.dataset.yt, textContent: "Watch it on YouTube" })); }); }));
  /* the map is the next stop: fetch it while the story is being read */
  setTimeout(() => ["data/guide.json", "data/trails.json", "js/app.js", "js/light.js", "js/nav.js", "js/grades.js", "css/app.css", "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js", "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css", "https://tiles.openfreemap.org/styles/dark"].forEach((u) => fetch(u, { priority: "low" }).catch(() => {})), 4000);
  /* Back: stop the scene and the sound first, so that the phone has nothing else to do, and go back to the list as it was left */
  let late = 0; const quiet = () => { gone = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } Snd.cut(); };
  const back = $(".st-top a"); ["pointerdown", "touchstart"].forEach((n) => back.addEventListener(n, () => back.classList.add("down"), { passive: true }));
  back.addEventListener("click", (e) => { quiet(); if (/stories\.html$/.test(document.referrer.split(/[?#]/)[0]) && history.length > 1) { e.preventDefault(); history.back(); late = setTimeout(() => { location.href = back.href; }, 900); } });
  $$(".door, #after a.go").forEach((a) => a.addEventListener("click", quiet)); addEventListener("pagehide", () => { clearTimeout(late); quiet(); }); addEventListener("pageshow", (e) => { if (e.persisted) { gone = false; if (loud && begun) Snd.start(); kick(); } });
  window.Story = { st: () => st, go, begin, Snd, held: (v) => { holding = v; } };
})();
