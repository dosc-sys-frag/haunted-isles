/* Google Analytics, and the question that comes before it (James, 2 January 2027). Nothing is asked of Google, and no cookie is set, until somebody has said yes. How it works is in ADDING.md, "Counting visits".
   ID is the measurement ID from Google Analytics (G-...). While it's empty nothing happens on the live site, and the test site shows the question but counts nobody. */
(function () {
  "use strict";
  const ID = "";
  const live = /^(www\.)?thehauntedisles\.(co\.uk|com)$/.test(location.hostname), KEY = "hi-stats", HALF = 182 * 864e5;
  if (live && !/^G-\w+$/.test(ID)) return;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && Date.now() - v.t < HALF ? v.a : ""; } catch (e) { return ""; } };
  const keep = (a) => { try { localStorage.setItem(KEY, JSON.stringify({ a, t: Date.now() })); } catch (e) { /* no storage */ } };
  const page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
  /* only the page's own address. What comes after # or ? can hold a trip's name, its date and who's going */
  const clean = (u) => { try { const x = new URL(u); return x.origin + x.pathname; } catch (e) { return ""; } };
  const TITLE = { trip: "A trip", diary: "Ghost diary", account: "Your Haunted Isles", "no-more": "Stop invitations" }[page] || document.title;

  let on = false;
  function count() {
    if (on || !live) return; on = true; window["ga-disable-" + ID] = false;
    const d = (window.dataLayer = window.dataLayer || []); function gtag() { d.push(arguments); }
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    const about = { page_location: clean(location.href), page_title: TITLE, page_referrer: clean(document.referrer) };
    gtag("set", about);
    gtag("config", ID, Object.assign({ send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: HALF / 1000, cookie_update: false }, about));
    gtag("event", "page_view", about);
    const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID; document.head.appendChild(s);
  }
  function stop() {
    on = false; window["ga-disable-" + ID] = true;
    for (const c of document.cookie.split(";")) { const n = c.split("=")[0].trim(); if (!/^_ga/.test(n)) continue; for (const d of ["", ";domain=" + location.hostname, ";domain=." + location.hostname.replace(/^www\./, "")]) document.cookie = n + "=;path=/;max-age=0" + d; }
  }

  let box = null;
  function shut() { if (box) { box.remove(); box = null; } }
  function choose(a) { keep(a); shut(); if (a === "yes") count(); else stop(); show(); }
  function ask() {
    if (box) return; box = document.createElement("section"); box.className = "st-ask"; box.setAttribute("aria-label", "Counting visits");
    box.innerHTML = '<p>Can we use Google Analytics cookies to count visits and see which pages people read? <a href="privacy.html#visits">More about this</a></p><div><button type="button" class="btn" data-a="no">No</button><button type="button" class="btn" data-a="yes">Yes</button></div>';
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b) choose(b.dataset.a); }); document.body.appendChild(box);
  }

  /* the privacy page says what they chose, and lets them change it */
  const row = document.getElementById("st-row");
  function show() {
    if (!row) return; const a = read(); row.textContent = "";
    const s = document.createElement("span"), b = document.createElement("button"); b.type = "button";
    s.textContent = a === "yes" ? "Your visits are being counted. " : a === "no" ? "Your visits aren't being counted. " : "You haven't chosen yet, so your visits aren't being counted. ";
    b.textContent = a === "yes" ? "Stop counting my visits" : "Count my visits"; b.addEventListener("click", () => choose(a === "yes" ? "no" : "yes")); row.append(s, b);
  }
  show();

  const was = read(); if (was === "yes") return count(); if (was === "no") return;
  /* never over Second sight, a Fireside tale or the title screen */
  if (/^(veil|crossing|landscape|story-)/.test(page)) return;
  const cover = document.getElementById("cover"), up = () => cover && cover.isConnected && !document.documentElement.classList.contains("seen") && getComputedStyle(cover).display !== "none" && !window.HI_OPENED;
  const wait = () => { if (read()) return; if (up()) return setTimeout(wait, 1000); setTimeout(() => { if (!read()) ask(); }, 2500); };
  wait();
})();
