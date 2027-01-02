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
    veil: '<path d="M12 2.500c5.200 5.400 5.200 13.600 0 19-5.200-5.400-5.200-13.600 0-19z"/><circle cx="12" cy="12" r="1.5"/>',
    /* a lantern, for the page that is the visitor's own */
    account: '<path d="M9.5 6.5h5M10 6.5V5a2 2 0 0 1 4 0v1.5M8.5 9h7l1 9.5h-9zM7 18.5h10M12 12.2c1.2 1.3 1.6 2.3 1.6 3.1a1.6 1.6 0 0 1-3.2 0c0-.8.4-1.8 1.6-3.1z"/>',
  };
  /* the almanac is in the bar (James, 28 December 2026).
     On a phone the bar is Almanac, Map, Veil, Tales, Trips, and everything else is behind the lantern at the top right of every page (James, 28 December, 17:48: "Build on the test site now", after mock-ups).
     Second sight is the page that's held up to look through (veil.html). It was Veil until 29 December 2026, 17:24, when James chose this: it's an old belief of these islands, and it says what the button does. It's amber, in the middle, the same size as the rest ("I think we should do the level one"). A computer's bar has it as well since 30 December, when its page there was made for looking round from a chair */
  const MAIN = [["map", "Map", "index.html"], ["almanac", "Almanac", "almanac.html"], ["veil", "Second sight", "veil.html"], ["stories", '<i class="sn-long">Fireside tales</i><i class="sn-short">Tales</i>', "stories.html"], ["trips", "Trips", "plan.html"]];
  /* the one switch for the portal, Japan and Wander. false shuts all of them on the live site, and only there (James, 2 January 2027, 10:39: "push all of these updates to live"). ADDING.md, "The portal's switch" */
  window.HI_OPEN = true;
  /* Which end they're at (AT) and which is their own (OWN). Only the portal moves anybody: opening the other island's map doesn't. ADDING.md, "Who's where" */
  const ISLES = { japan: ["map-japan.html", "visit-chigasaki.html"] }, MINE = { doordover: "japan", doorchigasaki: "isles" }, LIVE = !window.HI_OPEN && /(^|\.)thehauntedisles\.co\.uk$/.test(location.hostname);
  /* Where the phone's clock is set says which end is theirs, in these islands and in Japan. The portal on their account only settles it for anybody else. It used to come first, so somebody here who had once started from Chigasaki had this map with Japan's bar on it, no Where am I, and Second sight opening over there (James, 2 January 2027, 11:32) */
  const CLOCK = { "Asia/Tokyo": "japan", "Europe/London": "isles", "Europe/Dublin": "isles", "Europe/Belfast": "isles", "Europe/Jersey": "isles", "Europe/Guernsey": "isles", "Europe/Isle_of_Man": "isles" };
  let AT = "isles", OWN = "isles", SURE = ""; if (!LIVE) try {
    const L = localStorage, f = JSON.parse(L.getItem("hi-favs") || "{}"), d = Object.keys(MINE).filter((k) => f[k] && f[k][1]).sort((x, y) => f[y][0] - f[x][0])[0];
    SURE = CLOCK[Intl.DateTimeFormat().resolvedOptions().timeZone] || ""; OWN = SURE || (d ? MINE[d] : "isles"); AT = (window.VISIT || {}).isle || (Date.now() - (+L.getItem("hi-on") || 0) < 216e5 && L.getItem("hi-at")) || OWN;   /* six hours away, and they're back at their own end */
    if (OWN === "isles" && document.body.dataset.page === "map" && !window.ISLE) AT = "isles";   /* the map here is home for anybody from here. Opening it brings them back, whatever they were doing before, so it never has the other end's bar */
    L.setItem("hi-at", AT); L.setItem("hi-on", Date.now());
  } catch (e) { /* private window */ }
  if (ISLES[AT]) { MAIN[0][2] = ISLES[AT][0]; MAIN[2][2] = ISLES[AT][1]; } else if (OWN !== "isles") MAIN[2][2] = "visit-dover.html";
  const SHOWN = (window.ISLE || {}).isle || (document.body.dataset.page === "map" ? "isles" : AT);
  window.Island = { at: AT, own: OWN, sure: !!SURE, map: MAIN[0][2], far: SHOWN !== OWN }; document.body.classList.toggle("far", SHOWN !== OWN); document.body.classList.toggle("abroad", AT !== "isles");
  addEventListener("pageshow", (e) => { try { if (e.persisted && !window.VISIT && !LIVE && localStorage.getItem("hi-at") !== AT) location.reload(); } catch (x) { /* no storage */ } });
  /* from the Japan end a place in these islands opens its own page to read, and not the map here */
  if (AT !== "isles" && document.body.dataset.page !== "map") document.addEventListener("click", (e) => { const x = e.target.closest && e.target.closest('a[href*="index.html"]'), m = x && /index\.html(?:#[pk]-([a-z0-9]+).*)?$/.exec(x.getAttribute("href")); if (!m || x.dataset.p || x.dataset.open || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (!m[1]) { location.href = MAIN[0][2]; return; } fetch("data/list.json").then((r) => r.json()).then((G) => { const p = G.places.find((y) => y.id === m[1]); location.href = p ? "places/" + p.u + "/" : x.href; }).catch(() => { location.href = x.href; }); }, true);
  /* At the Japan end the bar is Map, Second sight and Trips: the Almanac and the tales are about these islands (James, 1 January 2027, 21:01: "removes them and they will move along so it fits either side of the veil nicely"). Anybody who's here has all five, wherever they've come from */
  /* Japanese (James, 2 January 2027, 13:14). A page that's in Japanese has the same bar and menu, without what's only in English: the almanac, the tales, Scariest, Patterns, Pictures and About. ADDING.md, "The Japanese pages" */
  const JP = document.documentElement.lang === "ja";
  const BAR = ISLES[AT] || JP ? MAIN.filter((p) => !/^(almanac|stories)$/.test(p[0])) : MAIN;
  let signed = false; try { signed = !!localStorage.getItem("hi-auth"); } catch (e) {}
  /* the visitor's own page comes first behind the lantern, lit. The ghost diary is reached from it (James, 25 December). Along a computer's bar, Places still comes first */
  /* somebody who already has an account needs to see the words "Sign in" (James, 29 December 2026). It goes once they're in */
  const SIGNIN = '<a class="sn-in" href="account.html#signin"' + (signed ? " hidden" : "") + "><span>Sign in</span></a>";
  const MORE = [["account", "Your Haunted Isles", "account.html"], ["hidden", "The hidden land", "hidden-land.html"], ["places", "Places", "places.html"], ["scariest", "Scariest", "scariest.html"], ["patterns", "Patterns", "patterns.html"], ["pictures", "Pictures", "pictures.html"], ["about", "About", "about.html"]];
  if (JP) MORE.splice(0, 9, ["account", "Your Haunted Isles", "ja/account.html"], ["places", "Places", "ja/places/"]);
  const here = (document.body.dataset.page || "").replace(/^trip$/, "trips").replace(/^themes?$/, "trips").replace(/^diary$/, "account");
  const icon = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + "</svg>";
  const link = (p, withIcon) => '<a href="' + p[2] + '"' + (p[0] === "account" ? ' data-you="1"' : p[0] === "veil" ? ' class="sn-veil' + (fresh ? " fresh" : "") + '"' : "") + (p[0] === here ? ' aria-current="page"' : "") + ">" + (withIcon || p[0] === "account" ? icon(p[0]) : "") + "<span>" + p[1] + "</span></a>";
  /* until somebody has opened Beyond the veil once, its button has an amber glow behind it (James, 29 December 2026: "When you first go to the site the veil should have an orange glow behind it to draw the eye") */
  let fresh = false; try { if (here === "veil") localStorage.setItem("hi-veiled", "1"); else fresh = !localStorage.getItem("hi-veiled"); } catch (e) { /* no storage */ }
  const inMore = MORE.some((p) => p[0] === here);
  const nav = document.createElement("nav");
  nav.className = "site-nav"; nav.setAttribute("aria-label", "Main");
  nav.innerHTML = '<a class="sn-brand" href="' + MAIN[0][2] + '">Haunted <em>Isles</em></a><div class="sn-links">' + BAR.map((p) => link(p, true)).join("") +
    (JP ? [MORE[1], MORE[0]] : [MORE[1], MORE[2], MORE[0]].concat(MORE.slice(3))).map((p) => link(p, false).replace("<a ", '<a class="sn-wide" ') + (p[0] === "account" ? SIGNIN.replace("sn-in", "sn-wide sn-in") : "")).join("") +
    /* More. On a phone it's the lantern, at the top right */
    '<button type="button" class="sn-more" aria-expanded="false" aria-controls="sn-menu" aria-label="Your Haunted Isles, and more"' + (inMore ? ' data-on="1"' : "") + ">" + icon("account") + "<span>More</span></button></div>";
  document.body.appendChild(nav);
  /* The phone menu lives outside the bar, as its own layer, so nothing in the bar can swallow its taps. */
  const shade = document.createElement("div"); shade.className = "sn-shade"; shade.hidden = true;
  const menu = document.createElement("div"); menu.className = "sn-menu"; menu.id = "sn-menu"; menu.hidden = true;
  menu.innerHTML = MORE.map((p) => link(p, false) + (p[0] === "account" ? SIGNIN : "")).join("");
  document.body.appendChild(shade); document.body.appendChild(menu);
  /* the site's icon on somebody's phone: js/phone.js says how. Only on a phone, and never once it's been opened from the icon */
  { const U = navigator.userAgent, phone = /iPhone|iPad|iPod|Android/.test(U) || (/Macintosh/.test(U) && navigator.maxTouchPoints > 1); let ask = null; addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ask = e; });
    if (phone && !navigator.standalone && !matchMedia("(display-mode:standalone)").matches) {
      /* fetched before it's needed, so it opens at once. Tapping again while it was coming used to put up one box on top of another, and the cross only shut the top one (James, 31 December 2026, 17:31) */
      let coming = null; const get = () => coming || (coming = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "js/phone.js"; s.onload = ok; s.onerror = () => { coming = null; s.remove(); no(); }; document.head.append(s); })); addEventListener("load", () => setTimeout(() => get().catch(() => {}), 2500));
      let busy = false; const go = async (b) => { if (busy || document.querySelector(".ly.ph")) return; set(false); if (ask) { const a = ask; ask = null; a.prompt(); return; } busy = true; const word = b.querySelector("span") || b, was = word.textContent; if (!window.OnPhone) word.textContent = "One moment"; await get().catch(() => {}); word.textContent = window.OnPhone ? was : "That didn't load. Try again"; busy = false; if (window.OnPhone) OnPhone(b); };
      menu.insertAdjacentHTML("beforeend", '<button type="button" class="sn-put"><span>Add this site to your phone</span></button>'); document.querySelectorAll("[data-put]").forEach((x) => { x.hidden = false; }); document.querySelectorAll(".sn-put").forEach((b) => b.addEventListener("click", () => go(b)));
    } }
  const btn = nav.querySelector(".sn-more");
  /* the switch between the two languages: one small link, in the menu and at the foot of every page that has a foot. It goes to the same page in the other language, or to the front of the Japanese pages if this one isn't in Japanese, and the phone remembers it. What the phone itself is set to only decides for somebody who's never touched it (the lines at the head of each page, tools/ja.py) */
  { const turn = () => { const a = document.createElement("a"); a.className = "sn-lang"; a.dataset.lang = "1"; a.lang = JP ? "en" : "ja"; a.hreflang = a.lang; a.innerHTML = "<span>" + (JP ? "English" : "\u65e5\u672c\u8a9e") + "</span>"; const to = () => (JP ? (/^\/ja\/places\/(index\.html)?$/.test(location.pathname) ? "/places.html" : location.pathname.replace(/^\/ja\//, "/")) : window.HI_JA || "/ja/") + (JP || window.HI_JA ? location.search + location.hash : ""); a.href = to();
      a.addEventListener("click", () => { a.href = to(); try { localStorage.setItem("hi-lang", JP ? "en" : "ja"); sessionStorage.removeItem("hi-ja"); } catch (e) { /* no storage */ } }); return a; };
    const row = turn(); menu.append(row); const wide_ = turn(); wide_.classList.add("sn-wide"); nav.querySelector(".sn-links").insertBefore(wide_, btn); const main = document.querySelector("main");
    if (main && !/^(map|veil)$/.test(here)) { const p = document.createElement("p"); p.className = "legal"; p.append(turn()); main.append(p); }
    /* and somebody reading in Japanese who comes to a page that's only in English is told so */
    let ja = false; try { ja = (localStorage.getItem("hi-lang") || (sessionStorage.getItem("hi-ja") ? "ja" : (navigator.languages || [navigator.language])[0] || "").slice(0, 2)) === "ja"; } catch (e) { /* no storage */ }
    if (ja && !JP && !window.HI_JA && main) { const p = document.createElement("p"); p.lang = "ja"; p.style.cssText = "margin:0;padding:12px 128px 12px 18px;font-size:.95rem;line-height:1.7;color:var(--ash)"; p.textContent = "\u3053\u306e\u30da\u30fc\u30b8\u306f\u3001\u307e\u3060\u82f1\u8a9e\u3060\u3051\u3067\u3059\u3002"; const a = document.createElement("a"); a.href = "/ja/"; a.textContent = "\u65e5\u672c\u8a9e\u306e\u30da\u30fc\u30b8\u3078"; p.append(a); main.prepend(p); }
  }
  /* on a phone the lantern stands by itself and not inside the bar. It was a fixed thing inside a fixed thing, and an iPhone shook it about whenever Safari's own bar grew or shrank (James, 31 December 2026, 17:34: "juddering all over the show"). Whatever hides the bar has to hide .sn-more as well */
  { const wide = matchMedia("(min-width:900px)"), home = () => (wide.matches ? nav.querySelector(".sn-links") : document.body).append(btn); home(); wide.addEventListener("change", home); }
  /* an iPhone can leave the bar halfway up the screen after its keyboard has gone. js/adrift.js puts it back, and only an iPhone or an iPad fetches it */
  if (window.visualViewport && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) { const get = () => { const s = document.createElement("script"); s.src = "js/adrift.js"; document.head.append(s); }; document.readyState === "complete" ? get() : addEventListener("load", get); }
  const set = (open) => { menu.hidden = shade.hidden = !open; btn.setAttribute("aria-expanded", open); if (open) document.querySelectorAll(".toast").forEach((t) => t.remove()); /* a message still showing would sit behind the menu */ };
  btn.addEventListener("click", () => set(menu.hidden));
  /* down a long page the lantern gets out of the way of the words, and comes back as soon as they scroll up again */
  { let ly = 0; const stays = !!document.querySelector(".st-top:not(.hub-snd)"); /* on a tale the way back and the sound stay put beside it, so it does too: going by itself, it looked like a fault (James, 28 December) */ addEventListener("scroll", () => { const y = Math.max(0, scrollY), d = y - ly; if (Math.abs(d) < 12 || y > document.documentElement.scrollHeight - innerHeight - 2) return; ly = y; btn.classList.toggle("away", d > 0 && y > 90 && menu.hidden && !stays); }, { passive: true }); }
  /* a small light on More once anything has been kept, so that people who missed the message can find it (James, 25 December) */
  /* a trip counts as well as a favourite. Under "Your Haunted Isles" the menu counts what they have, so that anybody can see what the page is, and somebody with nothing yet is told what it is for (James, 29 December 2026: "Only on this phone" was "inhuman AI speak"). The number of diary notes is left by js/diary.js */
  const kept = () => {
    let on = false, lone = false, says = ""; try { const f = JSON.parse(localStorage.getItem("hi-favs") || "{}"), n = [[Object.keys(f).filter((k) => f[k] && f[k][1] && !/^(scan|glimpse|coin|door|star$)/.test(k)).length, "favourite"], [Object.keys(f).filter((k) => f[k] && f[k][1] && /^scan/.test(k)).length, "scanned ghost"], [(JSON.parse(localStorage.getItem("hi-trips") || "[]") || []).filter((t) => t && !t.gone && (t.s || []).length).length, "trip"], [+localStorage.getItem("hi-notes") || 0, "diary note"], [Object.keys(f).some((k) => /^door/.test(k) && f[k] && f[k][1]) ? 1 : 0, "portal"]].filter((x) => x[0]), pet = JSON.parse(localStorage.getItem("hi-swimmer")) || {}; if (pet.at) n.push([1 + (pet.rest || []).length, "spirit guide"]); on = n.length > 0; says = n.map((x) => x[0] + " " + x[1] + (x[0] > 1 ? "s" : "")).join(", "); lone = on && !localStorage.getItem("hi-auth"); } catch (e) {}
    try { const inn = !!localStorage.getItem("hi-auth"); document.querySelectorAll(".sn-in").forEach((a) => { a.hidden = inn; }); } catch (e) { /* no storage: it stays */ }
    if (on) btn.dataset.yours = "1"; else delete btn.dataset.yours;
    document.querySelectorAll("a[data-you]").forEach((a) => { let s = a.querySelector(".sn-has"); if (!s) { s = document.createElement("small"); s.className = "sn-has"; a.querySelector("span").append(s); } s.textContent = says || "Save favourites and plan trips"; if (lone) a.dataset.lone = "1"; else delete a.dataset.lone; });
  };
  kept(); ["hi-kept", "hi-synced", "hi-guide", "storage", "pageshow"].forEach((e) => addEventListener(e, kept));
  /* a small moon beside Almanac on the days when something comes back or happened (James, 27 December). The days are the calendar's own. ?on=12-31 tries another day, as it does in js/night.js */
  const moon = async () => {
    let on = new URLSearchParams(location.search).get("on"), n = new Date(), yes = null; try { on = on || sessionStorage.getItem("hi-on"); } catch (e) {}
    const day = /^\d+-\d+$/.test(on || "") ? on.split("-").map(Number).join("-") : n.getMonth() + 1 + "-" + n.getDate();
    try { const k = (sessionStorage.getItem("hi-moon") || "").split(":"); if (k[0] === day) yes = k[1] === "1"; } catch (e) {}
    if (yes === null) { try { yes = Object.values(await (await fetch("data/nights.json")).json()).some((l) => l.some((x) => x[1] && x[0] + "-" + x[1] === day)); } catch (e) { return; } try { sessionStorage.setItem("hi-moon", day + ":" + (yes ? 1 : 0)); } catch (e) {} }
    document.querySelectorAll('.site-nav a[href="almanac.html"],.sn-menu a[href="almanac.html"]').forEach((a) => { const w = a.querySelector(".vh"); if (w) w.remove(); if (yes) { a.dataset.moon = "1"; a.insertAdjacentHTML("beforeend", '<b class="vh">, there is something on this date</b>'); } else delete a.dataset.moon; });
    delete btn.dataset.moon;
  };
  /* a page that comes back just as it was left has the glow behind Second sight on it still, and it stayed there for good (James, 1 January 2027, 14:47: "stuck on a highlighted state") */
  addEventListener("pageshow", () => { try { if (localStorage.getItem("hi-veiled")) document.querySelectorAll(".sn-veil.fresh").forEach((a) => a.classList.remove("fresh")); } catch (e) { /* no storage */ } });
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
  /* once this page is up and quiet, the one that people are most likely to go to from it, which is the map. Every page on the menu used to be fetched, likely or not. The rest come when a finger or a mouse is on them (js/pics.js). The map and Places say what's next for themselves, and so do the tales */
  addEventListener("load", () => setTimeout(() => { if (!window.LATER && window.Ahead && !/^(map|places|stories|veil)$/.test(here)) Ahead(MAPPARTS); }, 6000));

  /* which page somebody was on when they opened a place on the map, so that the button at the top takes them back to it and not to the map's own list */
  const NAMED = { almanac: "Almanac", hidden: "The hidden land", places: "Places", scariest: "Scariest", themes: "Suggestions", patterns: "Patterns", pictures: "Pictures", diary: "Ghost diary", stories: "Fireside tales", account: "Your Haunted Isles", about: "About" };
  /* where somebody is now, by the name that the way back will have, and its address. A page about one thing (a place, a tale, a custom) goes by its own heading, so that "Back to" never names one page and opens another. On the map it's whatever is open in the panel */
  const whence = () => {
    const D = document.body.dataset, p = location.pathname, h = document.querySelector(D.page === "map" ? "#shhead b" : "h1"), own = D.page === "map" || /\/(places\/[^/]+|customs\/[^/]+|story-\w+\.html|sightings\.html|ghost-guide\.html)/.test(p);
    const n = D.back || (own ? h && h.textContent.trim() : { trip: "The trip", trips: "Trips" }[D.page] || NAMED[D.page]);
    return n ? [n, p + location.search + (/^(map|trips?)$/.test(D.page) || /\/places\.html$/.test(p) ? location.hash : "")] : null;
  };
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[data-p],a[href*="index.html#"]'), w = a && AT === "isles" && !a.dataset.open && document.body.dataset.page !== "map" && whence(); if (!w) return; try { sessionStorage.setItem("hi-back", JSON.stringify(w.concat(Date.now()))); } catch (x) { /* no storage */ } }, true);
  /* The same for every other page with an arrow at the top: a suggested trip or a theme (James, 28 December 2026: "\u2190 County Meath"), a place's own page, a trip, a tale, and Places when it opens on favourites (James, 30 December: he opened a ghost from Your Haunted Isles, and the arrow only said Places). From outside, or from the page that the arrow names anyway, it stays as it's written.
     Came() is [name, address] or null. It's kept with this page's place in the browser's history, so that going back and forward never mixes two of them up. A link with data-came goes straight back, so that the page before is where they left it */
  const HERE = document.body.dataset.page;
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href*="themes/"],a[href*="places/"],a[href*="trip.html"],a[href*="places.html#"],a[href*="story-"]'); if (!a || a.dataset.p || a.dataset.open || a.dataset.came) return;
    const to = new URL(a.href, location.href).pathname, theme = /\/themes\//.test(to), w = (theme && /^themes?$/.test(HERE)) || (/trip\.html$/.test(to) && /^trips?$/.test(HERE)) || (/story-/.test(to) && HERE === "stories") || (/places\.html$/.test(to) && HERE === "places") ? null : whence();
    try { if (w) sessionStorage.setItem("hi-from", JSON.stringify([to, w[0], w[1], Date.now()])); else sessionStorage.removeItem("hi-from"); } catch (x) { /* no storage */ }
  }, true);
  let came; window.Came = () => {
    if (came !== undefined) return came; came = (history.state && history.state.from) || null;
    try { const f = JSON.parse(sessionStorage.getItem("hi-from")); sessionStorage.removeItem("hi-from"); if (!came && f && f[0] === location.pathname && Date.now() - f[3] < 60000) { came = [f[1], f[2]]; history.replaceState(Object.assign({}, history.state, { from: came }), ""); } } catch (x) { /* no storage */ }
    return came;
  };
  { const a = document.querySelector(".th-back a:not(#chback),.pp-back a,body.st:not(.secret) .st-top a"), c = Came(); if (a && c) { a.textContent = "\u2190 " + c[0]; a.href = c[1]; a.dataset.came = "1"; } }
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-came]"), c = a && Came(); if (!c || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || !document.referrer) return; const r = new URL(document.referrer), t = new URL(c[1], location.href); if (r.origin === location.origin && r.pathname + r.search === t.pathname + t.search && history.length > 1) { e.preventDefault(); history.back(); } });
  /* A place in a list opens on the map when it is tapped. The link itself is to the place's own page, for search engines and for opening in a new tab. */
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-p]"); if (!a || AT !== "isles" || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); location.href = "index.html#p-" + a.dataset.p; });

  /* a steady sound (the wind, the almanac's rain) from its file, going round for ever. Made live, the wind alone was two thirds of what the whole mix cost, and rain more than that (28 December 2026). `live` is what to do if the file can't be had */
  const heardOf = {}; window.NightLoop = (ac, to, file, live) => {
    let s = null, off = false; const got = heardOf[file] || (heardOf[file] = fetch(file).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))));
    got.then((b) => { if (off) return; s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.25; s.loopEnd = 0.25 + Math.floor(b.duration - 0.9); s.connect(to); s.start(0, 0.25 + Math.random() * (b.duration - 2)); }).catch(() => { delete heardOf[file]; if (!off && live) s = live(); });
    const stop = () => { off = true; if (s) { try { (s.remove || s.stop).call(s); } catch (e) { /* stopped already */ } } }; return { stop, remove: stop };
  };
  window.WINDFILE = "audio/bed_e5543339.mp3";   /* recorded in real time, so that the gusts are in it (tools/bed.py) */
  /* how long each of the night's voices waits before it's first heard. The engine lets each one out at the same few seconds every time, so every press of the button began with the wolves (James, 28 December 2026: "incredibly repetitive"). Now one of them comes first, by chance, never either of the last two that did, and the others follow well apart in any order. An iPhone starts again on every page, so the last two are kept */
  window.NightOrder = (types) => {
    const R = Math.random, mix = types.map((t) => [R(), t]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); let last = []; try { last = (localStorage.getItem("hi-first") || "").split(",").filter(Boolean); } catch (e) { /* no storage */ }
    const i = mix.findIndex((t) => !last.includes(t)); if (i > 0) mix.unshift(mix.splice(i, 1)[0]); try { localStorage.setItem("hi-first", [mix[0], last[0]].filter(Boolean).join(",")); } catch (e) { /* no storage */ }
    const wait = {}; let t = R() * 5000; for (const k of mix) { wait[k] = t; t += 9000 + R() * 17000; } return wait;
  };

  /* What a sound's button says, the same everywhere (James, 1 January 2027, 22:04). It's on and heard, it's off, or it's on and the phone is waiting to be touched, when it says so and a touch on it starts the sound and doesn't turn it off. on and live say how things are, and start makes a sound. any: a touch anywhere will do. ADDING.md, "What the sound's button says" */
  window.SoundSign = (b, on, live, start, any) => {
    b.classList.add("hs"); const word = b.querySelector("span"), SAYS = { wait: ["Tap for sound", "Tap for sound"], play: ["Sound on", "Turn the sound off"], off: ["Sound off", "Turn the sound on"] };
    const look = () => { const s = !on() ? "off" : live() ? "play" : "wait"; if (b.dataset.now !== s) { b.dataset.now = s; b.setAttribute("aria-label", SAYS[s][1]); } if (word && word.textContent !== SAYS[s][0]) word.textContent = SAYS[s][0]; }, soon = () => setTimeout(look, 60);
    addEventListener("click", (e) => { if (!(e.target.closest && e.target.closest("#" + b.id)) || b.dataset.now !== "wait") return soon(); e.stopImmediatePropagation(); e.preventDefault(); start(); soon(); }, true);
    if (any) for (const n of ["touchend", "click", "keydown"]) addEventListener(n, (e) => { if (b.dataset.now === "wait" && !(e.target.closest && e.target.closest("a,#" + b.id))) { start(); soon(); } }, { passive: true });
    look(); setInterval(look, 350);
  };

  /* ---------- one sound for the whole site, and one switch (James, 28 December 2026: "it just literally plays, not based on page, but across the entire thing") ----------
     The night from the Far Shore, the same as on the map. The map, the Fireside tales, the stories and the camera page have a sound of their own with this in it, and share the switch (hi-sound in localStorage).
     It plays once somebody has opened the title screen or pressed the button on this visit, so nobody who comes in from a search is startled. A computer carries straight on from page to page. An iPhone won't let a new page play anything until it's been tapped, so there it comes back with the first tap */
  (() => {
    const own = document.querySelector("#b-sound,#snd") || document.querySelector('script[src*="js/story.js"],script[src*="js/veil"]'), get = (S, k) => { try { return S().getItem(k); } catch (e) { return null; } }, put = (S, k, v) => { try { S().setItem(k, v); } catch (e) { /* no storage */ } }, L = () => localStorage, V = () => sessionStorage;
    const heard = () => get(V, "hi-cover") === "1" || get(V, "hi-heard") === "1", want = () => get(L, "hi-sound") !== "off" && heard();
    if (own) { const n = () => { if (get(L, "hi-sound") !== "off") put(V, "hi-heard", "1"); }; addEventListener("click", (e) => { if (!(e.target.closest && e.target.closest("a"))) n(); }); return; }
    const b = document.createElement("button"); b.type = "button"; b.id = "site-snd"; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l4 3.500v-11L7 10z"/><path class="wv" d="M14.500 9.500a4 4 0 0 1 0 5M17 7a7.500 7.500 0 0 1 0 10"/><path class="mu" d="M15 9.500l5 5M20 9.500l-5 5"/></svg>';
    const wide = matchMedia("(min-width:900px)") /* where the bar goes to the top of the screen */, seat = () => (wide.matches ? nav.querySelector(".sn-links") : document.body).appendChild(b); seat(); wide.addEventListener("change", seat);
    const row = document.createElement("button"); row.type = "button"; row.className = "sn-snd"; menu.appendChild(row);   /* and in the menu, for somebody who's a long way down a page */
    let ac = null, out = null, rows = [], going = false, windy = null, blow = 1;
    const show = () => { const on = want(); b.setAttribute("aria-pressed", on); b.dataset.now = on ? (going ? "play" : "wait") : "off"; /* wait: it's on, but the phone won't start it until it's touched */ b.setAttribute("aria-label", on ? "Turn the sound off" : "Turn the sound on"); row.textContent = on && going ? "Turn the sound off" : "Turn the sound on"; b.setAttribute("aria-label", on && !going ? "Tap for sound" : on ? "Turn the sound off" : "Turn the sound on"); };
    let busy = null; const tell = () => dispatchEvent(new CustomEvent("hi-sound", { detail: going }));
    const engine = () => busy || (busy = window.SACore ? Promise.resolve() : document.querySelector('script[src*="js/sounds.js"]') ? new Promise((ok) => { const n = setInterval(() => { if (window.SACore) { clearInterval(n); ok(); } }, 60); }) /* it's on its way already: never two of them */ : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "js/sounds.js"; s.onload = ok; s.onerror = () => { busy = null; no(); }; document.head.appendChild(s); }));
    function begin() {
      if (going || !want() || !window.SACore) return; ac = SACore.ctx(); if (!ac) return;
      const go = () => { if (going || !want() || ac.state !== "running") return; going = true; out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const m = SACore.decode("SA1|80.45.0|wind.46.0.30.0.20.25.15.45|owl.73.0.99.0.45.80|thunder.70.0.50.0.30.74|wolf.66.0.75.0.30.75.40|ghost.58.0.85.0.46.78.40"), bus = SACore.Bus(ac, out); bus.setVolume(m.vol); bus.setEcho(m.echo); bus.setPhone(false); windy = ac.createGain(); windy.gain.value = blow; windy.connect(out); const to = out, gale = windy, wait = NightOrder(m.rows.map((r) => r.type).filter((t) => t !== "wind")), put1 = (r) => { const l = bus.add(r.type, r.p); l.start(); return l; }; m.rows.forEach((r, i) => { if (r.type === "wind") rows.push(NightLoop(ac, gale, WINDFILE, () => put1(r))); else setTimeout(() => { if (going && out === to) rows.push(put1(r)); }, 90 * i + wait[r.type]); /* never two at once, so that the page never stops for them */ }); out.gain.setTargetAtTime(1.7, ac.currentTime, 0.5); tell(); show(); };
      if (ac.state === "running") go(); else ac.resume().then(go, () => {});
    }
    function end(now) { if (!going) return; going = false; tell(); show(); const o = out, R = rows, x = ac; rows = []; o.gain.cancelScheduledValues(x.currentTime); o.gain.setTargetAtTime(0, x.currentTime, now ? 0.03 : 0.25); setTimeout(() => { R.forEach((l) => l.remove()); o.disconnect(); if (!going) x.suspend(); }, now ? 120 : 1300); }
    const turn = () => { if (want() && going) { put(L, "hi-sound", "off"); end(); } else { put(L, "hi-sound", "on"); put(V, "hi-heard", "1"); if (window.SACore) { if (!going && SACore.renew) SACore.renew(); begin(); } else engine().then(begin, () => {}); } show(); };
    b.addEventListener("click", turn); row.addEventListener("click", turn); show();
    const touch = (e) => { if (going || !want() || (e.target.closest && e.target.closest("a,#site-snd,.sn-snd"))) return; begin(); }; ["pointerup", "touchend", "click", "keydown"].forEach((n) => addEventListener(n, touch, { passive: true }));
    if (want()) engine().then(begin, () => {});
    document.addEventListener("visibilitychange", () => { if (going) document.hidden ? ac.suspend() : ac.resume(); });
    addEventListener("pagehide", () => end(true)); addEventListener("pageshow", (e) => { if (e.persisted) { show(); if (want()) begin(); } });
    /* there is one wind, and the almanac's weather turns it up. A second one on top of it sounded wrong (James, 30 December 2026) */
    window.SiteSound = { on: () => going, wind: (v) => { blow = v; if (going && windy) windy.gain.setTargetAtTime(v, ac.currentTime, 1.2); } };
  })();

  /* counting visits, for those who say yes (js/stats.js). Last, so that nothing waits for it */
  { const go = () => { const s = document.createElement("script"); s.src = "js/stats.js"; document.head.appendChild(s); }; if (document.readyState === "complete") go(); else addEventListener("load", go); }

  /* a page read from the camera (Beyond the veil) is open on top of it, so its way back is the camera, and shuts this. On the map it's js/app.js that does it (James, 28 December 2026: he came back to "List") */
  /* a place's own page, or a Fireside tale, feeds the spirit guide as well (js/pics.js) */
  { const m = location.pathname.match(/\/places\/([\w-]+)\/(?:index\.html)?$/), tale = /\/story-[\w-]+(\.html)?$/.test(location.pathname); if (window.Fed && (m || tale)) Fed(m ? m[1] : "tale"); }
  if (window.opener && /\/veil(\.html)?$/.test((document.referrer || "").split(/[?#]/)[0]) && document.body.dataset.page !== "map") {
    let a = document.querySelector(".pp-back a"); if (!a) { const p = document.createElement("p"); p.className = "pp-back cam"; a = document.createElement("a"); p.append(a); (document.querySelector("main") || document.body).prepend(p); }
    a.href = "veil.html"; a.textContent = "\u2190 Second sight"; a.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); window.close(); setTimeout(() => (location.href = "veil.html"), 400); });
  }
})();
