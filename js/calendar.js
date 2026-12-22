/* The Haunted Isles: starts the calendar at this month and marks today. */
(function () {
  "use strict";
  const now = new Date(), m = now.getMonth() + 1, d = now.getDate(), box = document.getElementById("months"), bar = document.getElementById("mjump");
  const all = [...box.children], links = [...bar.children];
  all.slice(m - 1).concat(all.slice(0, m - 1)).forEach((x) => box.appendChild(x));
  links.slice(m - 1).concat(links.slice(0, m - 1)).forEach((x) => bar.appendChild(x));
  links[m - 1].setAttribute("aria-current", "true");
  box.firstElementChild.querySelectorAll("li[data-d]").forEach((li) => { if (+li.dataset.d === d) li.classList.add("today"); });
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
