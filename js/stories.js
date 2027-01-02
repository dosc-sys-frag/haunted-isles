/* The Haunted Isles: the night sky and the fire behind the list of stories. Stops when it is out of sight. */
(function () {
  "use strict";
  /* Fetch every story, and later the map, so that opening one doesn't wait for anything. Not in the first few seconds: that's when the fire is lit and the sound comes up, and a phone hasn't the room for all of it at once (James, 28 December 2026: it was making things "lag and clash") */
  setTimeout(() => Ahead([...document.querySelectorAll(".door")].map((a) => a.getAttribute("href"))), 5000);
  setTimeout(() => Ahead(["index.html", "js/maplibre-4.7.1.js", "audio/humpback.mp3"]), 11000);
  addEventListener("hi-leaving", () => { stop(true); });
  const cv = document.getElementById("scene"), sc = Scenes.moor(cv, innerWidth < 900 && innerHeight > innerWidth ? 0.05 : 0), calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let W = 0, H = 0, last = 0, on = true;
  const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); if (innerWidth === W && Math.abs(innerHeight - H) < 120) return; W = innerWidth; H = Math.max(innerHeight, cv.clientHeight); cv.width = W * d; cv.height = H * d; sc.size(cv.width, cv.height); };
  const f = (n) => { const see = !document.hidden && scrollY < innerHeight * 0.9; if (see && n - last > 47 /* twenty pictures a second, as in the tales */) { last = n; sc.draw({ fire: 0.75, eyes: 0.5 }, n / 1000); } if (!calm && !document.hidden) requestAnimationFrame(f); };
  size(); addEventListener("resize", size); requestAnimationFrame(f); document.addEventListener("visibilitychange", () => { if (!document.hidden && !calm) requestAnimationFrame(f); });

  /* ---------- the sound of it: the fire close to, wind and an owl a long way off, and now and then something in the grass where the eyes are ---------- */
  const sb = document.getElementById("snd"), rand = Math.random; let loud = true, ac = null, out = null, fire = null, bed = null, grass = 0, going = false;
  try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (e) {}
  const show = () => { sb.setAttribute("aria-pressed", loud); sb.querySelector("span").textContent = loud ? "Sound on" : "Sound off"; };
  /* quieter as the list comes up over the fire */
  const near = () => { if (going) out.gain.setTargetAtTime(1 - 0.72 * Math.min(1, scrollY / (innerHeight * 0.9)), ac.currentTime, 0.5); };
  /* a few stalks pushed aside, a stop, and perhaps another step or two; from the left or the right, never the middle */
  const rustle = () => {
    if (!going) return; if (document.hidden) { grass = setTimeout(rustle, 9000); return; } /* nobody's here to hear it */ const side = rand() < 0.5 ? -0.75 : 0.75, steps = 1 + (rand() * 3 | 0); let t = ac.currentTime + 0.1; const nz = SACore.noise(ac, "pink", 7);
    for (let k = 0; k < steps; k++) { const bits = 4 + (rand() * 7 | 0), v = 0.5 + rand() * 0.5; for (let j = 0; j < bits; j++) { const n = ac.createBufferSource(), b = ac.createBiquadFilter(), l = ac.createBiquadFilter(), e = ac.createGain(), d = 0.05 + rand() * 0.16; n.buffer = nz; b.type = "bandpass"; b.frequency.value = 1500 + rand() * 1900; b.Q.value = 0.7; l.type = "lowpass"; l.frequency.value = 3800; e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(0.2 * v * (0.4 + rand() * 0.6), t + d * 0.45); e.gain.linearRampToValueAtTime(0.0001, t + d); n.connect(b); b.connect(l); l.connect(e); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = side + (rand() - 0.5) * 0.2; e.connect(p); p.connect(out); } else e.connect(out); n.start(t, rand() * 5); n.stop(t + d + 0.02); t += 0.03 + rand() * 0.09; } t += 0.35 + rand() * 1.1; }
    grass = setTimeout(rustle, 16000 + rand() * 34000);
  };
  function start() {
    if (going || !loud || !window.SACore) return; ac = SACore.ctx(); if (!ac) return; going = true; ac.resume();
    out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const fg = ac.createGain(); fg.gain.value = 0.62; fg.connect(out); fire = FireSound(ac, fg);
    /* James's own Far Shore mix, with only its wind and its owl */
    const m = SACore.decode("SA1|80.45.0|wind.46.0.30.0.20.25.15.45|owl.73.0.99.0.45.80"), bg = ac.createGain(); bg.gain.value = 0.62; bg.connect(out); bed = { bus: null, rows: [] };
    /* the owl's echo takes a moment to build, so it waits until the fire is going */ const B = bed, put1 = (r) => { if (!B.bus) { B.bus = SACore.Bus(ac, bg); B.bus.setVolume(m.vol); B.bus.setEcho(m.echo); B.bus.setPhone(false); } const L = B.bus.add(r.type, r.p); L.start(); return L; }; m.rows.forEach((r, i) => { if (r.type === "wind" && window.NightLoop) B.rows.push(NightLoop(ac, bg, WINDFILE, () => put1(r))); else setTimeout(() => { if (going && bed === B) B.rows.push(put1(r)); }, 1500 + rand() * 14000); });
    out.gain.setTargetAtTime(1, ac.currentTime, 1.1); setTimeout(near, 2500); grass = setTimeout(rustle, 9000 + rand() * 9000);
  }
  function stop(now) { if (!going) return; going = false; clearTimeout(grass); const o = out, F = fire, B = bed, x = ac; o.gain.cancelScheduledValues(x.currentTime); o.gain.setTargetAtTime(0, x.currentTime, now ? 0.03 : 0.25); F.stop(); setTimeout(() => { B.rows.forEach((L) => L.remove()); o.disconnect(); if (!going) x.suspend(); }, now ? 120 : 1300); }
  /* a phone won't play anything until it is touched, so the fire comes up at the first touch, unless that touch is somebody leaving */
  let begun = false; const first = (e) => { const t = e.target; if (t && t.closest && t.closest("a,#snd,.site-nav")) return; if (!loud) return; begun = true; if (going) { if (ac.state !== "running") ac.resume(); } else start(); };
  ["click", "touchend", "keydown"].forEach((n) => addEventListener(n, first, { passive: true })); addEventListener("scroll", near, { passive: true });
  sb.addEventListener("click", () => { loud = !going; if (loud) { begun = true; if (window.SACore && SACore.renew) SACore.renew(); start(); } else stop(); try { localStorage.setItem("hi-sound", loud ? "on" : "off"); } catch (e) {} show(); }); show(); { const sign = () => SoundSign(sb, () => loud, () => going && !!ac && ac.state === "running", () => { begun = true; if (going) ac.resume(); else start(); }); window.SoundSign ? sign() : addEventListener("DOMContentLoaded", sign); }
  document.addEventListener("visibilitychange", () => { if (going) document.hidden ? ac.suspend() : ac.resume(); });
  addEventListener("pagehide", () => stop(true)); addEventListener("pageshow", (e) => { if (e.persisted) { try { loud = localStorage.getItem("hi-sound") !== "off"; } catch (x) {} show(); if (begun) start(); } });
  window.Hearth = { on: () => going, start, out: () => out, ac: () => ac, rustle };
})();
