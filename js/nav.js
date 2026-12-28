/* The Haunted Isles: one navigation for every page. Bottom tab bar on phones, top bar on wide screens. */
(function () {
  "use strict";
  const I = {
    almanac: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/><path d="M17 4v4M15 6h4"/>',
    map: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/>',
    places: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="4" cy="6" r=".6"/><circle cx="4" cy="12" r=".6"/><circle cx="4" cy="18" r=".6"/>',
    trips: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
    sightings: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    stories: '<path d="M12 3c3 3.600 5.500 6.200 5.500 10a5.500 5.500 0 0 1-11 0c0-2 1-3.700 2.400-5 .2 1.700.9 2.700 2 3C11 8.500 11 5.500 12 3z"/><path d="M6 21l12-2.500M6 18.500L18 21"/>',
    scariest: '<path d="M6 21c-.6-5 .3-8 2-10C7.500 6 9.500 3 12 3s4.500 3 4 8c1.700 2 2.600 5 2 10"/><path d="M12 6.500c-2 0-3 2-2.800 4.500.2 2.300 1.400 4 2.800 4s2.600-1.700 2.800-4c.2-2.500-.8-4.500-2.800-4.500z"/><path d="M10.700 10.300l.8.500M13.300 10.300l-.8.500"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    /* a lantern, for the page that is the visitor's own */
    account: '<path d="M9.5 6.5h5M10 6.5V5a2 2 0 0 1 4 0v1.5M8.5 9h7l1 9.5h-9zM7 18.5h10M12 12.2c1.2 1.3 1.6 2.3 1.6 3.1a1.6 1.6 0 0 1-3.2 0c0-.8.4-1.8 1.6-3.1z"/>',
  };
  /* the almanac is in the bar, and Places comes first under More (James, 28 December 2026) */
  const MAIN = [["almanac", "Almanac", "almanac.html"], ["map", "Map", "index.html"], ["stories", '<i class="sn-long">Fireside tales</i><i class="sn-short">Tales</i>', "stories.html"], ["trips", "Trips", "plan.html"]];
  let signed = false; try { signed = !!localStorage.getItem("hi-auth"); } catch (e) {}
  /* the visitor's own page comes first in More, lit, with a lantern. The ghost diary is reached from it (James, 25 December) */
  const MORE = [["places", "Places", "places.html"], ["veil", "Beyond the veil", "veil.html"], ["account", "Your Haunted Isles", "account.html"], ["scariest", "Scariest", "scariest.html"], ["patterns", "Patterns", "patterns.html"], ["pictures", "Pictures", "pictures.html"], ["about", "About", "about.html"]];
  const here = (document.body.dataset.page || "").replace(/^trip$/, "trips").replace(/^themes?$/, "trips").replace(/^diary$/, "account");
  const icon = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + "</svg>";
  const link = (p, withIcon) => '<a href="' + p[2] + '"' + (p[0] === "account" ? ' data-you="1"' : "") + (p[0] === here ? ' aria-current="page"' : "") + ">" + (withIcon || p[0] === "account" ? icon(p[0]) : "") + "<span>" + p[1] + "</span></a>";
  const inMore = MORE.some((p) => p[0] === here);
  const nav = document.createElement("nav");
  nav.className = "site-nav"; nav.setAttribute("aria-label", "Main");
  nav.innerHTML = '<a class="sn-brand" href="index.html">Haunted <em>Isles</em></a><div class="sn-links">' + MAIN.map((p) => link(p, true)).join("") +
    MORE.filter((p) => p[0] !== "veil").map((p) => link(p, false).replace("<a ", '<a class="sn-wide" ')).join("") +
    '<button type="button" class="sn-more" aria-expanded="false" aria-controls="sn-menu"' + (inMore ? ' data-on="1"' : "") + ">" + icon("more") + "<span>More</span></button></div>";
  document.body.appendChild(nav);
  /* The phone menu lives outside the bar, as its own layer, so nothing in the bar can swallow its taps. */
  const shade = document.createElement("div"); shade.className = "sn-shade"; shade.hidden = true;
  const menu = document.createElement("div"); menu.className = "sn-menu"; menu.id = "sn-menu"; menu.hidden = true;
  menu.innerHTML = MORE.map((p) => (p[0] === "veil" ? link(p, false).replace("<a ", '<a class="byv" ') : link(p, false))).join("");   /* the camera page is only for something that can be held up */
  document.body.appendChild(shade); document.body.appendChild(menu);
  const btn = nav.querySelector(".sn-more");
  const set = (open) => { menu.hidden = shade.hidden = !open; btn.setAttribute("aria-expanded", open); if (open) document.querySelectorAll(".toast").forEach((t) => t.remove()); /* a message still showing would sit behind the menu */ };
  btn.addEventListener("click", () => set(menu.hidden));
  /* a small light on More once anything has been kept, so that people who missed the message can find it (James, 25 December) */
  /* a trip counts as well as a favourite, and for somebody with no account the menu says what the light means: it is only on this phone (James, 28 December) */
  const kept = () => {
    let on = false, lone = false; try { const f = JSON.parse(localStorage.getItem("hi-favs") || "{}"); on = Object.keys(f).some((k) => f[k] && f[k][1]) || (JSON.parse(localStorage.getItem("hi-trips") || "[]") || []).some((t) => t && !t.gone && (t.s || []).length); lone = on && !localStorage.getItem("hi-auth"); } catch (e) {}
    if (on) btn.dataset.yours = "1"; else delete btn.dataset.yours;
    document.querySelectorAll("a[data-you]").forEach((a) => { const s = a.querySelector(".sn-lone"); if (lone) { a.dataset.lone = "1"; if (!s) a.insertAdjacentHTML("beforeend", '<small class="sn-lone">Only on this ' + (matchMedia("(min-width:760px)").matches ? "computer" : "phone") + "</small>"); } else { delete a.dataset.lone; if (s) s.remove(); } });
  };
  kept(); ["hi-kept", "hi-synced", "storage", "pageshow"].forEach((e) => addEventListener(e, kept));
  /* a small moon beside Almanac on the days when something comes back or happened (James, 27 December). The days are the calendar's own. ?on=12-31 tries another day, as it does in js/night.js */
  const moon = async () => {
    let on = new URLSearchParams(location.search).get("on"), n = new Date(), yes = null; try { on = on || sessionStorage.getItem("hi-on"); } catch (e) {}
    const day = /^\d+-\d+$/.test(on || "") ? on.split("-").map(Number).join("-") : n.getMonth() + 1 + "-" + n.getDate();
    try { const k = (sessionStorage.getItem("hi-moon") || "").split(":"); if (k[0] === day) yes = k[1] === "1"; } catch (e) {}
    if (yes === null) { try { yes = Object.values(await (await fetch("data/nights.json")).json()).some((l) => l.some((x) => x[1] && x[0] + "-" + x[1] === day)); } catch (e) { return; } try { sessionStorage.setItem("hi-moon", day + ":" + (yes ? 1 : 0)); } catch (e) {} }
    document.querySelectorAll('.site-nav a[href="almanac.html"],.sn-menu a[href="almanac.html"]').forEach((a) => { const w = a.querySelector(".vh"); if (w) w.remove(); if (yes) { a.dataset.moon = "1"; a.insertAdjacentHTML("beforeend", '<b class="vh">, there is something on this date</b>'); } else delete a.dataset.moon; });
    delete btn.dataset.moon;
  };
  moon(); addEventListener("pageshow", (e) => { if (e.persisted) moon(); });
  shade.addEventListener("click", () => set(false));
  menu.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a) { e.preventDefault(); location.href = a.href; } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  addEventListener("pageshow", () => set(false));
  /* the ferryman's address is put together only when somebody asks for it, so that the programs that trawl pages for addresses don't find one. Never write it out on a page */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button.fm"); if (!b) return;
    const to = ["ferryman", ["thehauntedisles", "co", "uk"].join(".")].join(String.fromCharCode(64)), a = document.createElement("a");
    a.href = "mail" + "to:" + to + (b.dataset.about ? "?subject=" + encodeURIComponent(b.dataset.about) : ""); a.textContent = to; a.className = "fm-to"; if (!b.classList.contains("btn")) b.before("write to "); b.replaceWith(a); a.focus({ preventScroll: true }); location.href = a.href;
  });
  /* every page on the menu, fetched quietly once this one is up, so that the first visit to it doesn't wait on the line */
  window.Menu = () => { if (window.Ahead) Ahead(MAIN.concat(MORE).filter((p) => p[0] !== here).map((p) => p[2]).concat(["trip.html"])); };
  addEventListener("load", () => setTimeout(() => { if (!window.LATER) Menu(); }, 3000));

  /* which page somebody was on when they opened a place on the map, so that the button at the top takes them back to it and not to the map's own list */
  const NAMED = { almanac: "Almanac", places: "Places", scariest: "Scariest", themes: "Themes", patterns: "Patterns", pictures: "Pictures", diary: "Ghost diary", stories: "Fireside tales", account: "Your Haunted Isles", about: "About" };
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[data-p],a[href*="index.html#"]'), n = document.body.dataset.back || NAMED[document.body.dataset.page]; if (!a || !n) return; try { sessionStorage.setItem("hi-back", JSON.stringify([n, location.pathname + location.search + (document.body.dataset.page === "places" && !document.body.dataset.back ? location.hash : ""), Date.now()])); } catch (x) { /* no storage */ } }, true);
  /* the arrow at the top of a suggested trip or a theme goes back to the page that sent them there, by its name: "← County Meath" (James, 28 December 2026). From the list of suggestions, or from outside, it says "← Suggestions" */
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[href*="themes/"]'); if (!a || document.body.dataset.page === "theme") return; const n = document.body.dataset.page === "trips" ? "Trips" : document.body.dataset.page === "themes" ? "" : document.body.dataset.back || NAMED[document.body.dataset.page]; try { if (n) sessionStorage.setItem("hi-from", JSON.stringify([new URL(a.href, location.href).pathname, n, location.pathname + location.search])); else sessionStorage.removeItem("hi-from"); } catch (x) { /* no storage */ } }, true);
  (() => {
    const a = document.body.dataset.page === "theme" && document.querySelector(".th-back a"); if (!a) return; let f = null; try { f = JSON.parse(sessionStorage.getItem("hi-from")); } catch (x) { /* no storage */ }
    if (!f || f[0] !== location.pathname) return; a.textContent = "\u2190 " + f[1]; a.href = f[2];
    /* straight back, so that the page is where they left it, if it's the one before this */
    a.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || !document.referrer) return; const r = new URL(document.referrer); if (r.origin === location.origin && r.pathname + r.search === f[2] && history.length > 1) { e.preventDefault(); history.back(); } });
  })();
  /* A place in a list opens on the map when it is tapped. The link itself is to the place's own page, for search engines and for opening in a new tab. */
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-p]"); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); location.href = "index.html#p-" + a.dataset.p; });

  /* ---------- one sound for the whole site, and one switch (James, 28 December 2026: "it just literally plays, not based on page, but across the entire thing") ----------
     The night from the Far Shore, the same as on the map. The map, the Fireside tales, the stories and the camera page have a sound of their own with this in it, and share the switch (hi-sound in localStorage).
     It plays once somebody has opened the title screen or pressed the button on this visit, so nobody who comes in from a search is startled. A computer carries straight on from page to page. An iPhone won't let a new page play anything until it's been tapped, so there it comes back with the first tap */
  /* air under the night, so that it never drops to nothing between one gust and the next. It drifts, and doesn't repeat: three slow swells that never line up. The map has it as well */
  window.NightAir = (ac, to) => {
    const N = ac.sampleRate * 7, bf = ac.createBuffer(1, N, ac.sampleRate), d = bf.getChannelData(0); let p = 0; for (let i = 0; i < N; i++) { p = 0.94 * p + 0.06 * (Math.random() * 2 - 1); d[i] = p * 3; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[N - 4000 + i] = d[N - 4000 + i] * (1 - k) + d[i] * k; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t0 = Math.random() * 900; s.buffer = bf; s.loop = true; s.loopStart = 4000 / ac.sampleRate; s.loopEnd = 7; f.type = "bandpass"; f.frequency.value = 520; f.Q.value = 0.5; g.gain.value = 0.09; s.connect(f); f.connect(g); g.connect(to); s.start();
    const h = setInterval(() => { const t = ac.currentTime + t0, w = 0.5 + 0.22 * Math.sin(t / 5.3) + 0.17 * Math.sin(t / 8.9 + 1) + 0.11 * Math.sin(t / 14.7 + 2); g.gain.setTargetAtTime(0.04 + 0.1 * w, ac.currentTime, 0.9); f.frequency.setTargetAtTime(360 + 420 * w, ac.currentTime, 1.2); }, 600);
    return { remove() { clearInterval(h); try { s.stop(); } catch (e) { /* stopped already */ } g.disconnect(); } };
  };
  (() => {
    const own = document.querySelector("#b-sound,#snd") || document.querySelector('script[src*="js/story.js"],script[src*="js/veil"]'), get = (S, k) => { try { return S().getItem(k); } catch (e) { return null; } }, put = (S, k, v) => { try { S().setItem(k, v); } catch (e) { /* no storage */ } }, L = () => localStorage, V = () => sessionStorage;
    const heard = () => get(V, "hi-cover") === "1" || get(V, "hi-heard") === "1", want = () => get(L, "hi-sound") !== "off" && heard();
    if (own) { const n = () => { if (get(L, "hi-sound") !== "off") put(V, "hi-heard", "1"); }; addEventListener("click", (e) => { if (!(e.target.closest && e.target.closest("a"))) n(); }); return; }
    const b = document.createElement("button"); b.type = "button"; b.id = "site-snd"; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l4 3.500v-11L7 10z"/><path class="wv" d="M14.500 9.500a4 4 0 0 1 0 5M17 7a7.500 7.500 0 0 1 0 10"/><path class="mu" d="M15 9.500l5 5M20 9.500l-5 5"/></svg>';
    const wide = matchMedia("(min-width:760px)"), seat = () => (wide.matches ? nav.querySelector(".sn-links") : document.body).appendChild(b); seat(); wide.addEventListener("change", seat);
    const row = document.createElement("button"); row.type = "button"; row.className = "sn-snd"; menu.appendChild(row);   /* and in the menu, for somebody who's a long way down a page */
    let ac = null, out = null, rows = [], going = false;
    const show = () => { const on = want(); b.setAttribute("aria-pressed", on); b.dataset.now = on ? (going ? "play" : "wait") : "off"; /* wait: it's on, but the phone won't start it until it's touched */ b.setAttribute("aria-label", on ? "Turn the sound off" : "Turn the sound on"); row.textContent = on ? "Turn the sound off" : "Turn the sound on"; };
    let busy = null; const tell = () => dispatchEvent(new CustomEvent("hi-sound", { detail: going }));
    const engine = () => busy || (busy = window.SACore ? Promise.resolve() : document.querySelector('script[src*="js/sounds.js"]') ? new Promise((ok) => { const n = setInterval(() => { if (window.SACore) { clearInterval(n); ok(); } }, 60); }) /* it's on its way already: never two of them */ : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "js/sounds.js"; s.onload = ok; s.onerror = () => { busy = null; no(); }; document.head.appendChild(s); }));
    function begin() {
      if (going || !want() || !window.SACore) return; ac = SACore.ctx(); if (!ac) return;
      const go = () => { if (going || !want() || ac.state !== "running") return; going = true; out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const m = SACore.decode("SA1|80.45.0|wind.46.0.30.0.20.25.15.45|owl.73.0.99.0.45.80|thunder.70.0.50.0.30.74|wolf.66.0.75.0.30.75.40|ghost.58.0.85.0.46.78.40"), bus = SACore.Bus(ac, out); bus.setVolume(m.vol); bus.setEcho(m.echo); bus.setPhone(false); m.rows.forEach((r) => { const l = bus.add(r.type, r.p); l.start(); rows.push(l); }); rows.push(NightAir(ac, out)); out.gain.setTargetAtTime(1.9, ac.currentTime, 0.4); tell(); show(); };
      if (ac.state === "running") go(); else ac.resume().then(go, () => {});
    }
    function end(now) { if (!going) return; going = false; tell(); show(); const o = out, R = rows, x = ac; rows = []; o.gain.cancelScheduledValues(x.currentTime); o.gain.setTargetAtTime(0, x.currentTime, now ? 0.03 : 0.25); setTimeout(() => { R.forEach((l) => l.remove()); o.disconnect(); if (!going) x.suspend(); }, now ? 120 : 1300); }
    const turn = () => { if (want()) { put(L, "hi-sound", "off"); end(); } else { put(L, "hi-sound", "on"); put(V, "hi-heard", "1"); if (window.SACore) begin(); else engine().then(begin, () => {}); } show(); };
    b.addEventListener("click", turn); row.addEventListener("click", turn); show();
    const touch = (e) => { if (going || !want() || (e.target.closest && e.target.closest("a,#site-snd,.sn-snd"))) return; begin(); }; ["pointerup", "touchend", "click", "keydown"].forEach((n) => addEventListener(n, touch, { passive: true }));
    if (want()) engine().then(begin, () => {});
    document.addEventListener("visibilitychange", () => { if (going) document.hidden ? ac.suspend() : ac.resume(); });
    addEventListener("pagehide", () => end(true)); addEventListener("pageshow", (e) => { if (e.persisted) { show(); if (want()) begin(); } });
    window.SiteSound = { on: () => going };
  })();

  /* a page read from the camera (Beyond the veil) is open on top of it, so its way back is the camera, and shuts this. On the map it's js/app.js that does it (James, 28 December 2026: he came back to "List") */
  if (window.opener && /\/veil(\.html)?$/.test((document.referrer || "").split(/[?#]/)[0]) && document.body.dataset.page !== "map") {
    let a = document.querySelector(".pp-back a"); if (!a) { const p = document.createElement("p"); p.className = "pp-back cam"; a = document.createElement("a"); p.append(a); (document.querySelector("main") || document.body).prepend(p); }
    a.href = "veil.html"; a.textContent = "\u2190 The camera"; a.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); window.close(); setTimeout(() => (location.href = "veil.html"), 400); });
  }
})();
