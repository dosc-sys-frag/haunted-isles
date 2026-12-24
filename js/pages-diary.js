/* The Haunted Isles: the diary, read back. Every trip somebody has written about, the newest first. The writing itself is done on each trip's own page (js/diary.js). */
(async function () {
  "use strict";
  const box = document.querySelector("#dy"), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let by = {}; try { by = Object.fromEntries((await Get("data/guide.json")).places.map((p) => [p.id, p])); } catch (e) { return; }
  const back = () => { const a = box.querySelector("#dyin"); if (a) a.addEventListener("click", () => { try { sessionStorage.setItem("hi-back", location.href); } catch (e) {} }); };
  async function draw() {
    const E = (await Diary.every()).filter((e) => (e.t || "").trim() || (e.p || []).length), L = Trips.list(), at = (t) => esc(Trips.link(t)) + "&amp;at=diary";
    const T = L.map((t) => { const e = E.filter((x) => x.k === t.k); return { t, e: t.s.map((id) => e.find((x) => x.id === id)).concat(e.filter((x) => !t.s.includes(x.id))).filter(Boolean), last: Math.max(0, ...e.map((x) => x.at || 0)), n: Trips.title(t, t.s.map((x) => by[x]).filter(Boolean)) }; });
    const W = T.filter((x) => x.e.length).sort((a, b) => b.last - a.last), O = T.filter((x) => !x.e.length);
    let h = W.map((x) => '<section class="dy-trip"><h3><a href="' + at(x.t) + '">' + esc(x.n) + "</a></h3>" + (x.t.d ? "<small>" + esc(Trips.longDate(x.t.d)) + "</small>" : "") +
      x.e.map((e) => '<div class="dy-e"><b>' + esc(by[e.id] ? by[e.id].n : "Another stop") + "</b>" + ((e.t || "").trim() ? "<p>" + esc(e.t.trim()) + "</p>" : "") + ((e.p || []).length ? '<div class="dy-p">' + e.p.map((s) => '<img src="' + s + '" alt="Your picture">').join("") + "</div>" : "") + "</div>").join("") +
      '<p class="pl-quiet"><a href="' + at(x.t) + '">Write some more</a></p></section>').join("");
    if (!L.length) h = '<p class="lede">Nothing in it yet. Go somewhere haunted.</p><p class="dy-start"><a class="btn go" href="plan.html">Plan a trip</a></p>';
    else if (O.length) h += '<section class="dy-next"><h3>' + (W.length ? "Still to write" : "Which trip?") + '</h3><ul class="pl-mine">' + O.map((x) => '<li><a href="' + at(x.t) + '"><b>' + esc(x.n) + "</b><small>" + (x.t.d ? esc(Trips.longDate(x.t.d)) : "No date yet") + "</small></a><span><a href=\"" + at(x.t) + '">Write in the diary</a></span></li>').join("") + "</ul></section>";
    h += '<p class="pl-quiet dy-next">' + (Account.has() ? "" : '<a id="dyin" href="account.html">Sign in to keep your diary</a>') + '<a href="sightings.html">What to write down if you see something</a></p>';
    box.innerHTML = h; back();
  }
  addEventListener("hi-synced", draw); addEventListener("pageshow", (e) => { if (e.persisted) draw(); });
  draw();
})();
