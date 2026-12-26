/* The Haunted Isles: the calendar. Choosing a month or a kind changes the list where it is. Starts on this month. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), now = new Date(), M = [...document.querySelectorAll("#months .month")], u = new URLSearchParams(location.search);
  const hash = M.findIndex((x) => "#" + x.id === location.hash) + 1, st = { m: hash || (u.has("month") ? +u.get("month") || 0 : now.getMonth() + 1), k: u.get("kind") || "" };
  M[now.getMonth()].querySelectorAll("li").forEach((li) => { if (+li.dataset.d === now.getDate()) li.classList.add("today"); });
  $("#ck").value = st.k; if ($("#ck").value !== st.k) $("#ck").value = st.k = "";
  function draw() {
    let n = 0;
    M.forEach((s) => { const show = !st.m || +s.dataset.m === st.m; let c = 0; s.querySelectorAll("li").forEach((li) => { li.hidden = !!st.k && li.dataset.k !== st.k; if (!li.hidden) c++; }); s.hidden = !show || !c; if (!s.hidden) n += c; });
    document.querySelectorAll("#mjump button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.m === st.m));
    $("#ccount").textContent = n ? n + (n === 1 ? " date" : " dates") : "Nothing of that kind this month.";
    const o = new URLSearchParams(); if (u.has("on")) o.set("on", u.get("on")); if (st.at) o.set("at", st.at); o.set("month", st.m); if (st.k) o.set("kind", st.k); history.replaceState(null, "", location.pathname + "?" + o);
  }
  function change() { draw(); const top = $("#ctop").getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle($("#cbar")).top) || 0); if (scrollY > top) scrollTo(0, top); }
  const centre = () => { const b = $("#mjump [aria-pressed=true]"), r = $("#mjump"); r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; };
  $("#mjump").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { st.m = +b.dataset.m; change(); centre(); } });
  $("#ck").addEventListener("change", (e) => { st.k = e.target.value; change(); });
  /* turning the year turns the list below to that month */
  const yr = $("#year"); let first = true; if (yr) yr.addEventListener("night", (e) => { st.at = e.detail.at; if (first) { first = false; if (hash || u.has("month")) { draw(); return; } } st.m = e.detail.m; draw(); centre(); });
  draw(); centre(); if (document.fonts) document.fonts.ready.then(centre);
})();
