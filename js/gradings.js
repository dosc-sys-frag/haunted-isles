/* The Haunted Isles: gradings. Filters stay on screen and change the list where it is. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), G = Grades;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const P = (await (await fetch("data/guide.json")).json()).places.filter((p) => p.g[0]);
  const tname = (t) => G.TEMPER[t] || "No temper", bare = (n) => n.replace(/^The /, "");
  const u = new URLSearchParams(location.search), st = { t: u.get("temper") || "", n: u.get("nerve") || "", s: u.get("sort") || "worst", q: u.get("q") || "" };
  const az = (a, b) => bare(a.n).localeCompare(bare(b.n));
  const sorters = { worst: (a, b) => b.g[2] - a.g[2] || b.g[3] - a.g[3] || az(a, b), nerve: (a, b) => b.g[3] - a.g[3] || b.g[2] - a.g[2] || az(a, b), gentle: (a, b) => (a.g[2] || 9) - (b.g[2] || 9) || (a.g[3] || 9) - (b.g[3] || 9) || az(a, b), az };
  const opt = (sel, L) => { $(sel).innerHTML = L.map((x) => '<option value="' + x[0] + '">' + esc(x[1]) + "</option>").join(""); };
  opt("#gn", [["", "How hard to visit?"]].concat([5, 4, 3, 2, 1, 0].map((n) => [n, G.NERVE[n]])));
  opt("#gs", [["worst", "Nastiest first"], ["gentle", "Gentlest first"], ["nerve", "Hardest to visit"], ["az", "A to Z"]]);
  if (!sorters[st.s]) st.s = "worst";
  $("#gn").value = st.n; $("#gs").value = st.s; $("#gq").value = st.q;
  function pool() {
    const words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    return P.filter((p) => (st.n === "" || p.g[3] === +st.n) && words.every((w) => (p.n + " " + p.pl + " " + p.g[0] + " " + p.g[1]).toLowerCase().includes(w)));
  }
  function draw() {
    const A = pool(), L = A.filter((p) => st.t === "" || p.g[2] === +st.t).sort(sorters[st.s]);
    $("#gc").innerHTML = ["", 5, 4, 3, 2, 1].map((t) => { const c = t === "" ? A.length : A.filter((p) => p.g[2] === t).length;
      return '<button type="button" data-t="' + t + '" aria-pressed="' + (String(t) === st.t) + '">' + (t === "" ? "All" : tname(t)) + " <small>" + c + "</small></button>"; }).join("");
    $("#gcount").textContent = L.length ? L.length + (L.length === 1 ? " place" : " places") : "Nothing matches. Try another filter.";
    $("#gl").innerHTML = L.map((p) => '<li><a href="index.html?grades#p-' + p.id + '"><span class="gf">' + (p.g[2] ? G.face(p.g[2]) : "") + "</span><span class=\"gt\"><b>" + esc(p.n) + '</b><span class="pl">' + esc(p.pl) + '</span><span class="gw">' + tname(p.g[2]) + " &middot; " + esc(G.NERVE[p.g[3]]) + "</span>" + (p.g[0] ? "<small>Last seen: " + esc(p.g[0]) + "</small><small>Seen by: " + esc(p.g[1]) + "</small>" : "<small>Left ungraded</small>") + '</span><span class="gk">' + G.candles(p.g[3]) + "</span></a></li>").join("");
    const o = new URLSearchParams(); if (st.t !== "") o.set("temper", st.t); if (st.n !== "") o.set("nerve", st.n); if (st.s !== "worst") o.set("sort", st.s); if (st.q) o.set("q", st.q);
    history.replaceState(null, "", location.pathname + (o.toString() ? "?" + o : ""));
  }
  /* a new choice starts the list from its top, with the filters still in view */
  function change() {
    draw();
    const bar = $("#gbar"), top = $("#gtop").getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(bar).top) || 0);
    if (scrollY > top) scrollTo(0, top);
  }
  $("#gc").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const x = $("#gc").scrollLeft; st.t = b.dataset.t; change(); $("#gc").scrollLeft = x; const n = $("#gc [aria-pressed=true]"); n.focus({ preventScroll: true }); n.scrollIntoView({ inline: "center", block: "nearest" }); });
  $("#gn").addEventListener("change", (e) => { st.n = e.target.value; change(); });
  $("#gs").addEventListener("change", (e) => { st.s = e.target.value; change(); });
  $("#gq").addEventListener("input", (e) => { st.q = e.target.value.trim(); change(); });
  /* coming back from a place returns to the same spot */
  const K = "hi-gradings"; draw();
  try { const y = +sessionStorage.getItem(K); sessionStorage.removeItem(K); if (y) scrollTo(0, y); } catch (e) {}
  $("#gl").addEventListener("click", (e) => { if (e.target.closest("a")) try { sessionStorage.setItem(K, scrollY); } catch (x) {} });
})();
