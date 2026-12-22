(async function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const P = (await (await fetch("data/guide.json")).json()).places, G = Grades;
  const T = [5, 4, 3, 2, 1, 0], name = (t) => G.TEMPER[t] || "No temper given";
  document.getElementById("gj").innerHTML = T.map((t) => '<a href="#t' + t + '">' + name(t) + "</a>").join("");
  document.getElementById("gl").innerHTML = T.map((t) => {
    const L = P.filter((p) => p.g[2] === t).sort((a, b) => b.g[3] - a.g[3] || a.n.localeCompare(b.n));
    return '<section class="month" id="t' + t + '"><h3>' + name(t) + " <small style=\"color:var(--ash);font-size:.6em\">" + L.length + "</small></h3>" + (t ? '<div style="width:150px;margin:8px 0">' + G.face(t) + "</div>" : "") + '<ul class="cal">' + L.map((p) => '<li><a href="index.html?grades#p-' + p.id + '"><span style="float:right;width:74px;margin:-4px -4px 0 8px">' + G.candles(p.g[3]) + "</span><b>" + esc(p.n) + '</b><span class="cd">' + esc(G.NERVE[p.g[3]]) + "</span>" + (p.g[0] ? "<span>Last seen: " + esc(p.g[0]) + "</span><span>Seen by: " + esc(p.g[1]) + "</span>" : "<span>Left ungraded</span>") + "</a></li>").join("") + "</ul></section>";
  }).join("");
})();
