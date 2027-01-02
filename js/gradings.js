/* The Haunted Isles: gradings. Filters stay on screen and change the list where it is. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), G = Grades;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const P = (await Guide()).places.filter((p) => p.g[0] && (!window.Ja || /[\u3040-\u30ff\u4e00-\u9fff]/.test(p.n)));   /* on the Japanese page, the ones that can be read in Japanese */
  const tname = (t) => G.TEMPER[t] || "No temper", bare = (n) => n.replace(/^The /, "");
  const u = new URLSearchParams(location.search), st = { t: u.get("temper") || "", n: u.get("place") || "", s: u.get("sort") || "worst", q: u.get("q") || "" };
  const az = (a, b) => bare(a.n).localeCompare(bare(b.n));
  const sorters = { worst: (a, b) => b.g[2] - a.g[2] || az(a, b), gentle: (a, b) => (a.g[2] || 9) - (b.g[2] || 9) || az(a, b), az };
  const SORT = { worst: "Nastiest first", gentle: "Gentlest first", az: "A to Z" };
  /* easiest first, and the ones to leave alone at the end */
  const HARD = [1, 2, 3, 4, 5, 0];
  if (!sorters[st.s]) st.s = "worst";
  $("#gq").value = st.q;
  function pool() {
    const words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    return P.filter((p) => (st.n === "" || p.g[3] === +st.n) && words.every((w) => /[^\x00-\x7f]/.test(w) ? (p.n + " " + p.pl + " " + p.g[0] + " " + p.g[1]).includes(w) : new RegExp("(^|[^a-z0-9])" + w.replace(/[^a-z0-9]/g, ".?")).test((p.n + " " + p.pl + " " + p.g[0] + " " + p.g[1]).toLowerCase())));
  }
  function draw() {
    const A = pool(), L = A.filter((p) => st.t === "" || p.g[2] === +st.t).sort(sorters[st.s]);
    $("#gfaces").innerHTML = [1, 2, 3, 4, 5].map((t) => '<button type="button" data-t="' + t + '" aria-pressed="' + (String(t) === st.t) + '">' + G.face(t) + "<b>" + tname(t) + "</b></button>").join("");
    $("#gn").innerHTML = "<span>" + (st.n === "" ? "Can you visit?" : esc(G.PLACE[st.n])) + "</span>"; $("#gn").classList.toggle("on", st.n !== ""); $("#gs").innerHTML = "<span>" + SORT[st.s] + "</span>";
    $("#gcount").textContent = L.length ? L.length + (L.length === 1 ? " place" : " places") : "No places fit all of that. Try taking one of your choices off.";
    $("#gall").hidden = !(st.t || st.n || st.q);
    $("#gl").innerHTML = L.map((p) => '<li><a href="places/' + p.u + '/" data-p="' + p.id + '"><span class="gf">' + (p.g[2] ? G.face(p.g[2]) : "") + "</span><span class=\"gt\"><b>" + esc(p.n) + '</b><span class="pl">' + esc(p.pl) + '</span><span class="gw">' + tname(p.g[2]) + " &middot; " + esc(G.PLACE[p.g[3]]) + "</span>" + (p.g[0] ? G.when(p.g).map((x) => "<small>" + x[0] + ": " + esc(x[1]) + "</small>").join("") : "<small>Left ungraded</small>") + '</span><span class="gk">' + G.pic(p.g[3]) + "</span></a></li>").join("");
    const o = new URLSearchParams(); if (st.t !== "") o.set("temper", st.t); if (st.n !== "") o.set("place", st.n); if (st.s !== "worst") o.set("sort", st.s); if (st.q) o.set("q", st.q);
    history.replaceState(null, "", location.pathname + (o.toString() ? "?" + o : ""));
  }
  /* a new choice starts the list from its top, with the filters still in view */
  function change() {
    draw();
    const bar = $("#gbar"), top = $("#gtop").getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(bar).top) || 0);
    if (scrollY > top) scrollTo(0, top);
  }
  $("#gfaces").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; st.t = st.t === b.dataset.t ? "" : b.dataset.t; change(); });
  $("#gall").addEventListener("click", () => { st.t = st.n = st.q = ""; $("#gq").value = ""; change(); });
  /* Two buttons that each open a menu under them. The question is the heading, so it can't be taken for one of the answers. */
  const gm = $("#gm"); let open = "";
  function shut(back) { if (!open) return; const b = $("#" + open); open = ""; gm.hidden = true; b.setAttribute("aria-expanded", "false"); if (back) b.focus({ preventScroll: true }); }
  function menu(id) {
    if (open === id) return shut(true); shut(); open = id; $("#" + id).setAttribute("aria-expanded", "true"); const hard = id === "gn", now = hard ? st.n : st.s, A = P.filter((p) => st.t === "" || p.g[2] === +st.t);
    const row = (v, label, pic, n) => '<button type="button" data-v="' + v + '" aria-pressed="' + (String(v) === String(now)) + '"' + (n === 0 ? " disabled" : "") + ">" + (pic || "") + "<span>" + esc(label) + "</span>" + (n == null ? "" : "<small>" + n + "</small>") + "</button>";
    gm.setAttribute("aria-label", hard ? "What is it like to visit?" : "What order?");
    gm.innerHTML = "<h3>" + (hard ? "What is it like to visit?" : "What order?") + "</h3>" + (hard ? HARD.map((n) => row(n, G.PLACE[n], G.pic(n), A.filter((p) => p.g[3] === n).length)).join("") + (st.n === "" ? "" : row("", "Show all of them")) : Object.keys(SORT).map((k) => row(k, SORT[k])).join(""));
    gm.classList.toggle("hard", hard); gm.hidden = false;
    /* make room for it */
    const low = gm.getBoundingClientRect().bottom - (innerHeight - 64), up = $("#gbar").getBoundingClientRect().top; if (low > 0 && up > 0) scrollBy({ top: Math.min(low + 12, up), behavior: "smooth" });
  }
  $("#gn").addEventListener("click", () => menu("gn")); $("#gs").addEventListener("click", () => menu("gs"));
  gm.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (open === "gn") st.n = st.n === b.dataset.v ? "" : b.dataset.v; else st.s = b.dataset.v; shut(true); change(); });
  document.addEventListener("pointerdown", (e) => { if (open && !e.target.closest("#gm,.gpick")) shut(); }); document.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(true); });
  $("#gq").addEventListener("input", (e) => { st.q = e.target.value.trim(); change(); });
  /* coming back from a place returns to the same spot */
  const K = "hi-gradings"; draw();
  try { const y = +sessionStorage.getItem(K); sessionStorage.removeItem(K); if (y) scrollTo(0, y); } catch (e) {}
  $("#gl").addEventListener("click", (e) => { if (e.target.closest("a")) try { sessionStorage.setItem(K, scrollY); } catch (x) {} });
})();
