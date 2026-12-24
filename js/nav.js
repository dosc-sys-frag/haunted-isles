/* The Haunted Isles: one navigation for every page. Bottom tab bar on phones, top bar on wide screens. */
(function () {
  "use strict";
  const I = {
    map: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/>',
    places: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="4" cy="6" r=".6"/><circle cx="4" cy="12" r=".6"/><circle cx="4" cy="18" r=".6"/>',
    trails: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
    sightings: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    stories: '<path d="M12 3c3 3.600 5.500 6.200 5.500 10a5.500 5.500 0 0 1-11 0c0-2 1-3.700 2.400-5 .2 1.700.9 2.700 2 3C11 8.500 11 5.500 12 3z"/><path d="M6 21l12-2.500M6 18.500L18 21"/>',
    scariest: '<path d="M6 21c-.6-5 .3-8 2-10C7.500 6 9.500 3 12 3s4.500 3 4 8c1.700 2 2.600 5 2 10"/><path d="M12 6.500c-2 0-3 2-2.800 4.500.2 2.300 1.400 4 2.800 4s2.600-1.700 2.800-4c.2-2.500-.8-4.500-2.800-4.500z"/><path d="M10.700 10.300l.8.500M13.300 10.300l-.8.500"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  };
  const MAIN = [["map", "Map", "index.html"], ["places", "Places", "places.html"], ["stories", "Stories", "stories.html"], ["scariest", "Scariest", "scariest.html"]];
  const MORE = [["trails", "Trails", "trails.html"], ["sightings", "Seen one?", "sightings.html"], ["calendar", "Calendar", "calendar.html"], ["patterns", "Patterns", "patterns.html"], ["pictures", "Pictures", "pictures.html"], ["about", "About", "about.html"]];
  /* Road trips are being tried out before everybody sees them: the address ?preview=on turns them on for this phone, ?preview=off turns them off. */
  let pv = false; try { const q = location.search; if (/[?&]preview=on\b/.test(q)) localStorage.setItem("hi-preview", "1"); if (/[?&]preview=off\b/.test(q)) localStorage.removeItem("hi-preview"); pv = localStorage.getItem("hi-preview") === "1"; } catch (e) {}
  window.HIPreview = pv; if (pv) document.documentElement.classList.add("pv-on");
  if (pv) MORE.splice(1, 0, ["trips", "Road trips", "plan.html"]);
  const here = document.body.dataset.page || "";
  const icon = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + "</svg>";
  const link = (p, withIcon) => '<a href="' + p[2] + '"' + (p[0] === here ? ' aria-current="page"' : "") + ">" + (withIcon ? icon(p[0]) : "") + "<span>" + p[1] + "</span></a>";
  const inMore = MORE.some((p) => p[0] === here);
  const nav = document.createElement("nav");
  nav.className = "site-nav"; nav.setAttribute("aria-label", "Main");
  nav.innerHTML = '<a class="sn-brand" href="index.html">Haunted <em>Isles</em></a><div class="sn-links">' + MAIN.map((p) => link(p, true)).join("") +
    MORE.map((p) => link(p, false).replace("<a ", '<a class="sn-wide" ')).join("") +
    '<button type="button" class="sn-more" aria-expanded="false" aria-controls="sn-menu"' + (inMore ? ' data-on="1"' : "") + ">" + icon("more") + "<span>More</span></button></div>";
  document.body.appendChild(nav);
  /* The phone menu lives outside the bar, as its own layer, so nothing in the bar can swallow its taps. */
  const shade = document.createElement("div"); shade.className = "sn-shade"; shade.hidden = true;
  const menu = document.createElement("div"); menu.className = "sn-menu"; menu.id = "sn-menu"; menu.hidden = true;
  menu.innerHTML = MORE.map((p) => link(p, false)).join("");
  document.body.appendChild(shade); document.body.appendChild(menu);
  const btn = nav.querySelector(".sn-more");
  const set = (open) => { menu.hidden = shade.hidden = !open; btn.setAttribute("aria-expanded", open); };
  btn.addEventListener("click", () => set(menu.hidden));
  shade.addEventListener("click", () => set(false));
  menu.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a) { e.preventDefault(); location.href = a.href; } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  addEventListener("pageshow", () => set(false));
  /* A place in a list opens on the map when it is tapped. The link itself is to the place's own page, for search engines and for opening in a new tab. */
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-p]"); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); location.href = "index.html#p-" + a.dataset.p; });
})();
