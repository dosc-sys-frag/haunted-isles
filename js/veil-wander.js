/* The Haunted Isles: Wander, going off round the country in Second sight without leaving where you are, and coming back. Fetched by js/veil.js once the land is up, and run when the switch is pressed. Test site only. ADDING.md, "Wander".
   James, 2 January 2027, 08:16: "I wonder if we should be able to have this universal across the entire country for people that just want to explore normally. I just don't think they'd be able to capture ghosts". 08:19: "a subtle one where we can start travelling around the map". 08:54, of three places for the switch: "build 2 above the big 2 buttons".
   Getting about is js/veil-visit.js, the same as at the two ends of the portal: touch the ground to go there, the phone looks and a finger moves. Nothing here draws anything. It only says where they are, and remembers the way back. */
window.Wander = (function () {
  "use strict";
  const K = Veil.KIT, S = K.S, $ = (s) => document.querySelector(s), b = $("#wan"), B = document.body.classList, W = Math.PI / 180, calm = K.calm; let was = null, place = null, clock = 0, said = "";
  document.head.append(Object.assign(document.createElement("style"), { textContent: `.wandering #camb,.wandering #camn{display:none!important}#waft{position:fixed;inset:0;z-index:7;display:grid;place-items:center;padding:24px;background:#04070a;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .6s,visibility 0s .6s}#waft.on{opacity:1;visibility:visible;transition:opacity .6s}#waft b{font:400 1.5rem/1.25 var(--display);color:#e9e2d0;text-align:center}#wanat{position:fixed;right:calc(env(safe-area-inset-right,0px) + 11px);top:calc(env(safe-area-inset-top,0px) + 201px);z-index:1;max-width:124px;text-align:right;font-size:.86rem;line-height:1.25;color:#dfe9e2;pointer-events:none;text-shadow:0 0 8px #04070a,0 0 3px #04070a;transition:opacity .3s}.ringed #wanat,body:has(#card:not([hidden],[data-h=low])) #wanat{opacity:0}body:not(.wandering) #chart{opacity:0!important;visibility:hidden}@media (prefers-reduced-motion:reduce){#waft{transition:none!important}}` }));
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), box = (id, tag) => { let d = $("#" + id); if (!d) { d = document.createElement(tag || "div"); d.id = id; document.body.append(d); } return d; };
  /* it goes dark for a moment, something happens, and it comes up again. Nobody sees the land being laid out somewhere else */
  let turns = 0;
  /* to another part of the country they fly, over the real coast, with the land laid out underneath while they do (js/veil-flight.js). way: where from, where to, and which way they're looking. With less movement asked for, or if it hasn't come, it's the dark and the name, as it was */
  function travel(words, then, after, way) { const n = ++turns; Flight.go({ ...way, words, places: Veil.places(), covered: () => { if (n === turns) then(); }, ready: () => n !== turns || !S.me || !!K.land.level(), over: () => { if (n === turns && after) after(); } }); }
  async function dark(words, then, after, way) { if (way && !calm && window.Flight) return travel(words, then, after, way); const n = ++turns, d = box("waft"); d.innerHTML = ""; if (words) d.append(Object.assign(document.createElement("b"), { textContent: words })); void d.offsetWidth; d.classList.add("on"); await wait(calm ? 250 : 650); if (n !== turns) return; then(); const t0 = performance.now(); while (n === turns && S.me && !K.land.level() && performance.now() - t0 < 5000) await wait(120); await wait(words ? 700 : 260); if (n !== turns) return; d.classList.remove("on"); if (after) after(); }
  const dial = (id, v) => { const q = $(id); q.value = v; q.oninput(); K.dials(); };
  /* somewhere to begin for anybody whose phone isn't saying where it is, which would leave them with nothing to look at */
  const BEGIN = ["dover", "glamis", "chillingham", "tintagel", "muncaster", "leeds"];

  async function on(at) {
    await Promise.all([Later.get("landlib").catch(() => {}), (window.WANDER = { id: "wander", wander: true, isle: "isles", map: "index.html", tz: "Europe/London", fine: 15, door: [0, 0], stand: [0, 0], toname: "", dark }, Later.get("roundlib"))]);
    Later.get("flightlib").then(() => Flight.bring()).catch(() => {}); if (!S.on) return; const V = window.WANDER, f = K.view().f, me = S.me, here = at || (me && { lat: me.lat + K.C_[1] / 111195, lon: me.lon + K.C_[0] / (111195 * Math.cos(me.lat * W)), acc: S.acc }), z = me && !at ? K.shot().z : null;
    was = { fake: S.fake, me: at ? null : here, az: Math.atan2(f[0], f[1]) / W, el: Math.asin(f[2]) / W, up: $("#up").value, far: $("#far").value, tell: Object.assign({}, K.TELL) }; for (const k in K.TELL) delete K.TELL[k];
    K.dark(); K.shut(); K.drop(); if (K.aim()) K.leave(); S.hand = 0; S.held = false; $("#zero").hidden = true; S.look = { az: (was.az + 360) % 360, el: Math.max(-12, Math.min(8, was.el)) }; S.fake = true; K.set(V); Visit.wire(K); Visit.start(V, z); K.land.slid = (h) => Visit.moved(-h); B.add("wandering"); face();
    if (here) { dial("#up", Math.max(+was.up, 62)); /* up off the ground, softly: eye() in js/veil-visit.js */ } else { const L = Veil.places(), p = BEGIN.map((i) => L.find((q) => q.id === i)).filter(Boolean)[Math.random() * 4 | 0] || L[0]; was.lost = true; await dark("", () => stand_(p)); K.hush("Your phone isn\u2019t saying where you are, so you\u2019ve started at " + p.n + "."); }
    Later.get("minilib").catch(() => {}); clearInterval(clock); clock = setInterval(near, 900); if (!was.lost && !place && once()) K.hush("Your body stays where it is, and your spirit flies. Tap the ground to go there, or press Nearest ghost.");
  }
  const once = () => { try { const n = +localStorage.getItem("hi-wandered") || 0; localStorage.setItem("hi-wandered", n + 1); return n < 3; } catch (e) { return true; } };
  const stand_ = (p, m) => { m = m || (p.near || 12) + 170; const a = 200 * W; K.stand({ lat: p.lat + m * Math.cos(a) / 111195, lon: p.lon + m * Math.sin(a) / (111195 * Math.cos(p.lat * W)), az: 20, el: -3 }); dial("#up", 50); };
  /* where they are, under the small map */
  function near() { const t = (Visit.near_ && Visit.near_()) || ""; if (t === said && $("#wanat")) return; if (!t && said) return; said = t; const d = box("wanat"); d.textContent = t ? "Flying near " + t : "Spirit flight"; }
  function face() { const y = B.contains("wandering"); b.setAttribute("aria-pressed", y); b.querySelector("span").textContent = y ? "Return" : "Spirit flight"; b.setAttribute("aria-label", y ? "Return to where you\u2019re really standing" : "Spirit flight: fly round the country from here");
    /* and Back says where it goes: the map, or the trip they came from (James, 2 January 2027, 13:48). Ordinary Second sight has plain Back again */ const q = $("#stop"); q.textContent = "\u2190 " + (!y ? "Back" : tripped() ? "Back to trip" : "Back to map"); }
  const tripped = () => !!place && /\/trip\.html/.test(document.referrer);

  function put_back() {
    const w = was, V = window.WANDER, real = (V && V.real) || w.me; was = null; clearInterval(clock); said = ""; if ($("#wanat")) $("#wanat").remove(); if (K.aim()) K.leave(); K.shut(); K.drop(); Visit.stop(); K.set(null); window.WANDER = null; S.fake = w.fake; B.remove("wandering"); if (!real) Object.assign(K.TELL, w.tell);
    dial("#up", w.up); dial("#far", w.far); K.stand(real && { lat: real.lat, lon: real.lon, acc: real.acc, az: w.az, el: w.el }); face();
  }
  /* back to the place's own card, for anybody who came from one. It's still there, as they left it */
  const home = () => { let r = null; try { r = new URL(document.referrer); } catch (e) { /* straight here */ } if (r && r.origin === location.origin && history.length > 1) history.back(); else location.href = "index.html#p-" + place.id; };
  /* Return is always back to ordinary Second sight, where they're really standing, with the phone to look round. For somebody who'd come from a place's card it used to go back to the card, which is what Back is for (James, 2 January 2027, 11:59). The phone hasn't been asked where it is yet, and an iPhone only answers straight from the touch, so nothing here waits */
  function real() { place = null; end(); K.afresh(); }
  async function press() { if (!Veil.wandering()) return on(); if (place) return real(); await dark("", () => was && put_back()); K.hush("You\u2019re back where you\u2019re standing."); }
  /* Back at the foot of the screen */
  const back = () => { if (place) home(); else location.href = "index.html"; };
  /* Second sight itself is stopping */
  function end() { if (was) { turns++; if (window.Flight) Flight.stop(); const d = $("#waft"); if (d) d.classList.remove("on"); put_back(); } }
  /* straight here from a place's card: nobody's asked where they are, and it begins a little way off, looking at it */
  async function from(p) {
    place = p; const m = (p.near || 12) + 170, a = 200 * W, at = { lat: p.lat + m * Math.cos(a) / 111195, lon: p.lon + m * Math.sin(a) / (111195 * Math.cos(p.lat * W)), face: 20, tilt: -3 }; box("waft").classList.add("on"); K.begin(at); S.nocam = true; await on(at); B.remove("going"); dial("#up", 50); setTimeout(() => $("#waft").classList.remove("on"), 500); setTimeout(() => { if (S.on && !K.aim()) K.lead(K.goal(p)); }, 2200);
  }
  return { press, from, back, end, dark };
})();
