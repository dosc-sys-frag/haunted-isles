/* The Haunted Isles: fills the gallery, charts, credits and the write-it-down form. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const credit = (c) => { if (!c) return "Wikimedia Commons"; const w = esc(!c.a || c.a === "Unknown" || c.a === "See file page" ? "maker not known" : c.a); return (c.u ? '<a href="' + esc(c.u) + '" rel="noopener">' + w + "</a>" : w) + (c.l ? ", " + esc(c.l) : ""); };

  if ($("#notes")) {
    const text = () => [["Where", "#n-where"], ["When", "#n-when"], ["Who else was there", "#n-who"], ["What happened", "#n-what"], ["What I saw, heard, smelt or felt", "#n-like"], ["Stories I had heard about the place", "#n-story"]].map((x) => [x[0], $(x[1]).value.trim()]).filter((x) => x[1]).map((x) => x[0] + ":\n" + x[1]).join("\n\n") + "\n\nWritten " + new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });
    const say = (m) => { $("#n-msg").textContent = m; };
    const empty = () => !document.querySelectorAll("#notes input,#notes textarea").length || [...document.querySelectorAll("#notes input,#notes textarea")].every((e) => !e.value.trim());
    const copy = async () => { if (empty()) return say("Write something first."); try { await navigator.clipboard.writeText(text()); say("Copied. Paste it into a message or a note and keep it."); } catch (e) { say("Your browser would not copy it. Select the text and copy it by hand."); } };
    $("#notes").addEventListener("submit", (e) => { e.preventDefault(); copy(); });
    $("#n-share").addEventListener("click", async () => { if (empty()) return say("Write something first."); if (!navigator.share) return copy(); try { await navigator.share({ title: "What I saw", text: text() }); } catch (e) { /* cancelled */ } });
  }
  if (!$("#gal") && !$("#typebars") && !$("#credits")) return;

  const G = await (await fetch("data/guide.json")).json(), S = G.places;
  if (G.hero && G.hero.c && $("#hero-cred")) $("#hero-cred").innerHTML = "Wistman's Wood. Photo: " + credit(G.hero.c);

  if ($("#gal")) G.gal.forEach((g) => { const li = el("li");
    li.innerHTML = '<figure><div class="im"><img loading="lazy" src="img/' + g.f + '.jpg" width="' + g.w + '" height="' + g.h + '" alt="' + esc(g.t) + '"></div><figcaption><b>' + esc(g.t) + '</b><span class="yr">' + esc(g.y) + "</span><p>" + esc(g.cap) + '</p><div class="cred" style="margin-top:8px">' + credit(g.c) + "</div></figcaption></figure>"; $("#gal").appendChild(li); });

  if ($("#typebars")) (function () { const tot = G.types.reduce((a, t) => a + t[1], 0), mx = G.types[0][1];
    G.types.forEach((t) => $("#typebars").appendChild(el("div", "bar", "<span>" + esc(t[0]) + '</span><span class="tr"><i style="width:' + (100 * t[1] / mx).toFixed(0) + '%"></i></span><span class="v">' + Math.round(100 * t[1] / tot) + "%</span>"))); })();

  if ($("#wdec")) (function () { const mx = Math.max(...G.wdec.map((d) => d[1]));
    G.wdec.forEach((d) => { if (d[0] < 1560 || d[0] > 1720) return; $("#wdec").appendChild(el("div", "bar", "<span>" + d[0] + 's</span><span class="tr"><i style="width:' + (100 * d[1] / mx).toFixed(1) + '%;background:var(--heather)"></i></span><span class="v">' + d[1] + "</span>")); }); })();

  if ($("#credits")) (function () { const ul = $("#credits"), add = (label, c) => { if (c) ul.appendChild(el("li", null, esc(label) + ": " + credit(c))); };
    add("Wistman's Wood", G.hero && G.hero.c); S.forEach((s) => { if (s.im) add(s.n, s.im.c); if (s.ex) add(s.ex.cap, s.ex.c); }); G.gal.forEach((g) => add(g.t, g.c));
    const L = [...ul.children].sort((a, b) => a.textContent.localeCompare(b.textContent)); L.forEach((x) => ul.appendChild(x)); if ($("#crn")) $("#crn").textContent = L.length;
    if ($("#crq")) $("#crq").addEventListener("input", (e) => { const q = e.target.value.trim().toLowerCase(); L.forEach((x) => { x.hidden = !x.textContent.toLowerCase().includes(q); }); }); })();
})();
