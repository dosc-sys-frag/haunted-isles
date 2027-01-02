/* The Haunted Isles: the sound of the map. James's own night mix from the Far Shore, without its chimes and sparkles, and with his ghost and a few whispers.
   It begins when the cover is opened. After that it comes back with the first touch each time the map is opened in the same visit. */
(function () {
  "use strict";
  const MIX = "SA1|80.45.0|wind.46.0.30.0.20.25.15.45|owl.73.0.99.0.45.80|thunder.70.0.50.0.30.74|wolf.66.0.75.0.30.75.40|ghost.58.0.85.0.46.78.40";
  /* the whispers are kept apart: far off, low and drawn out, once every couple of minutes, and silent the rest of the time */
  const WHISPERS = "SA1|80.45.0|whispers.17.0.99.0.0.99.0.99.99.99";
  const b = document.getElementById("b-sound"); let loud = true, want = false, going = false, ac = null, out = null, bus = null, rows = [], timers = [];
  try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (e) {}
  const opened = () => { try { return sessionStorage.getItem("hi-cover") === "1"; } catch (e) { return false; } };
  const show = () => { b.setAttribute("aria-pressed", loud); b.setAttribute("aria-label", loud ? "Sound on" : "Sound off"); };
  function start() {
    want = true; if (!loud || !window.SACore) return; if (going) { if (ac.state !== "running") { SACore.ctx(); ac.resume(); } return; }
    ac = SACore.ctx(); if (!ac) return; going = true; ac.resume();
    /* the room it plays in takes a moment to build, so it waits until the cover is out of the way */
    timers.push(setTimeout(() => {
      out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const m = SACore.decode(MIX); bus = SACore.Bus(ac, out); bus.setVolume(m.vol); bus.setEcho(m.echo); bus.setPhone(false);
      /* the wind is a file, the same one that the camera page and the tales use, because making it live is most of what the sound costs a phone */
      const to = out, wind = m.rows.filter((r) => r.type === "wind"); m.rows = m.rows.filter((r) => r.type !== "wind"); fetch("audio/bed_e5543339.mp3").then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then((b) => { if (!going || out !== to) return; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.25; s.loopEnd = 0.25 + Math.floor(b.duration - 0.9); s.connect(to); s.start(0, 0.25 + Math.random() * (b.duration - 2)); rows.push({ remove: () => s.stop() }); }).catch(() => { if (going && out === to) wind.forEach((r) => { const L = bus.add(r.type, r.p); L.start(); rows.push(L); }); });
      const wait = NightOrder(m.rows.map((r) => r.type)); /* js/nav.js */ m.rows.forEach((r, i) => timers.push(setTimeout(() => { const L = bus.add(r.type, r.p); L.start(); rows.push(L); }, 90 * i + wait[r.type]))); out.gain.setTargetAtTime(1.7, ac.currentTime, quick ? 0.4 : 1.6); quick = false;
      const w = SACore.decode(WHISPERS).rows[0], v = w.p.vol, W = bus.add(w.type, Object.assign({}, w.p, { vol: 0 })); W.start(); rows.push(W);
      const now = () => { W.set("vol", v); if (W.gen && W.gen.poke) W.gen.poke(true); timers.push(setTimeout(() => W.set("vol", 0), 13000), setTimeout(now, 95000 + Math.random() * 110000)); };
      timers.push(setTimeout(now, 60000 + Math.random() * 50000)); window.MapSound.whisper = now;
    }, quick ? 40 : 620));
  }
  function stop(now) {
    if (!going) return; going = false; timers.forEach(clearTimeout); timers = []; const o = out, R = rows, x = ac; out = null; rows = []; if (!o) { x.suspend(); return; }
    o.gain.cancelScheduledValues(x.currentTime); o.gain.setTargetAtTime(0, x.currentTime, now ? 0.03 : 0.3); setTimeout(() => { R.forEach((L) => L.remove()); o.disconnect(); if (!going) x.suspend(); }, now ? 120 : 1400);
  }
  /* James, 28 December: coming back to the map from Beyond the veil, "shouldn't it just continue, seeing as it's the same soundtrack?" It's a different page, so the sound has to begin again, but it does that by itself and quickly. If the phone won't have that, the first touch brings it */
  let quick = false; const again = () => { try { if (sessionStorage.getItem("hi-veil-sound") !== "1") return; sessionStorage.removeItem("hi-veil-sound"); } catch (e) { return; } quick = true; start(); };
  const touch = (e) => { if (e.target.closest && e.target.closest("#b-sound,#cover,.site-nav a")) return; if (want || opened()) start(); };
  ["click", "touchend", "keydown"].forEach((n) => addEventListener(n, touch, { passive: true }));
  b.addEventListener("click", () => { loud = !loud; try { localStorage.setItem("hi-sound", loud ? "on" : "off"); } catch (e) {} show(); if (loud) { if (!going && window.SACore && SACore.renew) SACore.renew(); start(); } else stop(); }); show(); { const sign = () => SoundSign(b, () => loud, () => going && !!ac && ac.state === "running", start); window.SoundSign ? sign() : addEventListener("DOMContentLoaded", sign); }
  document.addEventListener("visibilitychange", () => { if (going) document.hidden ? ac.suspend() : ac.resume(); });
  addEventListener("pagehide", () => stop(true)); addEventListener("pageshow", (e) => { if (e.persisted) { try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (x) {} show(); } again(); });
  window.MapSound = { start, stop, on: () => going, rows: () => rows, out: () => out, ac: () => ac };
  if (window.HI_OPENED) start();
})();
