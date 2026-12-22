/* The Haunted Isles: reading page. Fills the gallery, charts, credits and the grade-your-own form from data/guide.json. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const sv = (t, a) => { const e = document.createElementNS("http://www.w3.org/2000/svg", t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const credit = (c) => (c ? '<a href="' + esc(c.u) + '" rel="noopener">' + esc(c.a === "Unknown" ? "Unknown author" : c.a) + "</a>, " + esc(c.l) : "Wikimedia Commons");
  const COL = { haunt: "#a9d8d2", road: "#a9d8d2", stones: "#cfba5c", strange: "#d48f66" };
  const tierOf = (n) => (n >= 10 ? "Strong record" : n >= 7 ? "Solid record" : n >= 4 ? "Thin record" : "Folklore");

  /* the scorer needs no data, so it works even if the fetch fails */
  const QS = [["Who saw it?", ["Only me", "Me and the people with me", "Others, separately, who had not heard my account"]],
    ["Has it happened before?", ["Just this once", "Several times, to me or my household", "To unrelated people, over years"]],
    ["When was it recorded?", ["From memory, long afterwards", "Written down within days", "Notes, photo or log made at the time"]],
    ["What were you expecting?", ["I went looking for a ghost", "I knew the stories about the place", "I had no idea there was a story"]],
    ["Has anyone tested it?", ["No", "I checked for ordinary causes myself", "Someone independent investigated properly"]],
    ["What is left when you rule things out?", ["An ordinary cause fits", "Possible causes, none confirmed", "Ordinary causes checked and ruled out"]]];
  const ADV = { "Strong record": "Rare. Write it all down today, get the other witnesses to do the same separately, and contact the Society for Psychical Research or ASSAP.", "Solid record": "Worth pursuing. The fastest gain is a second, separate account written before you talk it over.", "Thin record": "Interesting, but it would not survive a sceptic yet. Go back unprompted, at another hour, with someone who knows nothing.", "Folklore": "A good story. Start by ruling out the six ordinary causes above." };
  if ($("#score-q")) {
  QS.forEach((q, i) => { const f = el("fieldset"); f.innerHTML = "<legend>" + (i + 1) + ". " + q[0] + '</legend><div class="opt">' + q[1].map((o, j) => '<label for="sq' + i + "_" + j + '"><input type="radio" name="sq' + i + '" id="sq' + i + "_" + j + '" value="' + j + '"' + (j === 0 ? " checked" : "") + ">" + o + "</label>").join("") + "</div>"; $("#score-q").appendChild(f); });
  const scoreIt = () => { let n = 0; QS.forEach((q, i) => { const c = document.querySelector('input[name="sq' + i + '"]:checked'); n += c ? +c.value : 0; }); const t = tierOf(n); $("#sc-n").textContent = n + "/12"; $("#sc-t").textContent = t; $("#sc-a").textContent = ADV[t]; };
  $("#score").addEventListener("change", scoreIt); $("#score").addEventListener("submit", (e) => e.preventDefault()); scoreIt();
  }

  const G = await (await fetch("data/guide.json")).json(), S = G.places;
  if ($("#st-n")) { $("#st-n").textContent = S.length; $("#st-strong").textContent = S.filter((s) => s.tot >= 10).length; $("#st-pts").textContent = G.haunts.length; $("#st-ley").textContent = G.leys.length;
  if (G.hero && G.hero.c && $("#hero-cred")) $("#hero-cred").innerHTML = "Wistman's Wood. Photo: " + credit(G.hero.c); }

  if ($("#gal")) G.gal.forEach((g) => { const li = el("li"), hoax = /fraud|hoax/i.test(g.v);
    li.innerHTML = '<figure><div class="im"><img loading="lazy" src="img/' + g.f + '.jpg" width="' + g.w + '" height="' + g.h + '" alt="' + esc(g.t) + '"></div><figcaption><b>' + esc(g.t) + '</b><span class="yr">' + esc(g.y) + "</span><p>" + esc(g.cap) + '</p><span class="vd' + (hoax ? "" : " open") + '">' + esc(g.v) + '</span><div class="cred" style="margin-top:8px">' + credit(g.c) + "</div></figcaption></figure>"; $("#gal").appendChild(li); });

  if ($("#typebars")) (function () { const tot = G.types.reduce((a, t) => a + t[1], 0), mx = G.types[0][1];
    G.types.forEach((t) => $("#typebars").appendChild(el("div", "bar", "<span>" + esc(t[0]) + '</span><span class="tr"><i style="width:' + (100 * t[1] / mx).toFixed(0) + '%"></i></span><span class="v">' + Math.round(100 * t[1] / tot) + "%</span>"))); })();

  if ($("#scat")) (function () { const sc = $("#scat"), X0 = 34, X1 = 388, Y0 = 34, Y1 = 262, x = (v) => X0 + (X1 - X0) * v / 12, y = (v) => Y1 - (Y1 - Y0) * (v - 1) / 4;
    for (let i = 0; i <= 12; i += 2) { sc.appendChild(sv("line", { x1: x(i), x2: x(i), y1: Y0 - 8, y2: Y1 + 10, class: "ax" })); const t = sv("text", { x: x(i), y: Y1 + 26, "text-anchor": "middle" }); t.textContent = i; sc.appendChild(t); }
    for (let j = 1; j <= 5; j++) { const t = sv("text", { x: X0 - 22, y: y(j) + 4, "text-anchor": "middle" }); t.textContent = j; sc.appendChild(t); }
    const tx = sv("text", { x: (X0 + X1) / 2, y: 312, "text-anchor": "middle" }); tx.textContent = "Strength of record, out of 12"; sc.appendChild(tx);
    const ty = sv("text", { x: 12, y: 14 }); ty.textContent = "Atmosphere, out of 5"; sc.appendChild(ty);
    const seen = {}; let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0; const n = S.length;
    S.forEach((s) => { const key = s.tot + "_" + s.eer, k = (seen[key] = (seen[key] || 0) + 1), dx = ((k - 1) % 3 - 1) * 10, dy = (Math.floor((k - 1) / 3) - 1) * 10;
      const c = sv("circle", { cx: x(s.tot) + dx, cy: y(s.eer) + dy, r: 5, tabindex: "0", role: "button", "aria-label": s.n + ": record " + s.tot + ", atmosphere " + s.eer, style: "fill:" + COL[s.k] });
      const tip = () => { $("#scat-tip").innerHTML = '<a href="index.html#p-' + s.id + '">' + esc(s.n) + "</a>: record " + s.tot + "/12, atmosphere " + s.eer + "/5"; };
      c.addEventListener("click", tip); c.addEventListener("focus", tip); c.addEventListener("pointerenter", tip); sc.appendChild(c);
      sx += s.tot; sy += s.eer; sxx += s.tot * s.tot; syy += s.eer * s.eer; sxy += s.tot * s.eer; });
    const r = (n * sxy - sx * sy) / Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
    $("#scat-r").textContent = "The two run against each other (correlation " + r.toFixed(2).replace("-", "\u2212") + ")."; })();

  if ($("#wdec")) (function () { const mx = Math.max(...G.wdec.map((d) => d[1]));
    G.wdec.forEach((d) => { if (d[0] < 1560 || d[0] > 1720) return; $("#wdec").appendChild(el("div", "bar", "<span>" + d[0] + 's</span><span class="tr"><i style="width:' + (100 * d[1] / mx).toFixed(1) + '%;background:var(--heather)"></i></span><span class="v">' + d[1] + "</span>")); }); })();

  if ($("#credits")) (function () { const ul = $("#credits"), add = (label, c) => { if (c) ul.appendChild(el("li", null, esc(label) + ": " + credit(c))); };
    add("Wistman's Wood", G.hero && G.hero.c); S.forEach((s) => { if (s.im) add(s.n, s.im.c); if (s.ex) add(s.ex.cap, s.ex.c); }); G.gal.forEach((g) => add(g.t, g.c)); })();
})();
