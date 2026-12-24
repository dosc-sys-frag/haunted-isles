/* The Haunted Isles: the sound of the map. James's own night mix from the Far Shore, without its chimes and sparkles, and with his ghost and a few whispers.
   It begins when the cover is opened. After that it comes back with the first touch each time the map is opened in the same visit. */
(function () {
  "use strict";
  const MIX = "SA1|80.45.0|wind.46.0.30.0.20.25.15.45|owl.73.0.99.0.45.80|thunder.70.0.50.0.30.74|wolf.66.0.75.0.30.75.40|ghost.58.0.85.0.46.78.40|whispers.34.0.85.0.24.82.20.45.60.30";
  const b = document.getElementById("b-sound"); let loud = true, want = false, going = false, ac = null, out = null, bus = null, rows = [], timers = [];
  try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (e) {}
  const opened = () => { try { return sessionStorage.getItem("hi-cover") === "1"; } catch (e) { return false; } };
  const show = () => { b.setAttribute("aria-pressed", loud); b.setAttribute("aria-label", loud ? "Sound on" : "Sound off"); };
  function start() {
    want = true; if (!loud || !window.SACore) return; if (going) { if (ac.state !== "running") ac.resume(); return; }
    ac = SACore.ctx(); if (!ac) return; going = true; ac.resume();
    /* the room it plays in takes a moment to build, so it waits until the cover is out of the way */
    timers.push(setTimeout(() => {
      out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const m = SACore.decode(MIX); bus = SACore.Bus(ac, out); bus.setVolume(m.vol); bus.setEcho(m.echo); bus.setPhone(false);
      m.rows.forEach((r, i) => timers.push(setTimeout(() => { const L = bus.add(r.type, r.p); L.start(); rows.push(L); }, 90 * i))); out.gain.setTargetAtTime(1.7, ac.currentTime, 1.6);
    }, 620));
  }
  function stop(now) {
    if (!going) return; going = false; timers.forEach(clearTimeout); timers = []; const o = out, R = rows, x = ac; out = null; rows = []; if (!o) { x.suspend(); return; }
    o.gain.cancelScheduledValues(x.currentTime); o.gain.setTargetAtTime(0, x.currentTime, now ? 0.03 : 0.3); setTimeout(() => { R.forEach((L) => L.remove()); o.disconnect(); if (!going) x.suspend(); }, now ? 120 : 1400);
  }
  const touch = (e) => { if (e.target.closest && e.target.closest("#b-sound,#cover,.site-nav a")) return; if (want || opened()) start(); };
  ["click", "touchend", "keydown"].forEach((n) => addEventListener(n, touch, { passive: true }));
  b.addEventListener("click", () => { loud = !loud; try { localStorage.setItem("hi-sound", loud ? "on" : "off"); } catch (e) {} show(); if (loud) start(); else stop(); }); show();
  document.addEventListener("visibilitychange", () => { if (going) document.hidden ? ac.suspend() : ac.resume(); });
  addEventListener("pagehide", () => stop(true)); addEventListener("pageshow", (e) => { if (e.persisted) { try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (x) {} show(); } });
  window.MapSound = { start, stop, on: () => going, rows: () => rows, out: () => out, ac: () => ac };
  if (window.HI_OPENED) start();
})();
