/* The Haunted Isles: Seen one? What somebody has written, on their trips and at home, read back at the top of the page, and the form for writing down something they saw. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#diary"), form = $("#notes"), K = "sighting";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const F = [["Where", "#n-where"], ["When", "#n-when"], ["Who else was there", "#n-who"], ["What happened", "#n-what"], ["What I saw, heard, smelt or felt", "#n-like"], ["Stories I had heard about the place", "#n-story"]];
  const say = (m) => { $("#n-msg").textContent = m; };
  let by = {}, whole = false, editing = null, items = [];

  /* ---- the form ---- */
  const text = () => F.map((x) => [x[0], $(x[1]).value.trim()]).filter((x) => x[1]).map((x) => x[0] + ":\n" + x[1]).join("\n\n") + "\n\nWritten " + new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });
  const empty = () => F.every((x) => !$(x[1]).value.trim());
  /* a kept account, back into its answers */
  const parts = (t) => { const o = {}; t.replace(/\n\nWritten [^\n]*$/, "").split(/\n\n(?=[A-Z][^\n]*:\n)/).forEach((b) => { const i = b.indexOf(":\n"), n = b.slice(0, i); if (F.some((x) => x[0] === n)) { o[n] = b.slice(i + 2); o.last = n; } else if (o.last) o[o.last] += "\n\n" + b; }); return o; };
  const copy = async () => { if (empty()) return say("Write something first."); try { await navigator.clipboard.writeText(text()); say("Copied."); } catch (e) { say("Your browser would not copy it. Select the text and copy it by hand."); } };
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (empty()) return say("Write something first.");
    const x = editing || { k: K, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), p: [] }; x.t = text();
    try { await Diary.put(x); } catch (err) { return say("Your browser would not keep that. Copy it instead."); }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    editing = null; form.reset(); say(""); await draw(); box.scrollIntoView({ block: "start" });
  });
  $("#n-copy").addEventListener("click", copy);
  $("#n-share").addEventListener("click", async () => { if (empty()) return say("Write something first."); if (!navigator.share) return copy(); try { await navigator.share({ title: "What I saw", text: text() }); } catch (e) { /* cancelled */ } });

  /* ---- the diary ---- */
  const card = (b, t, p) => '<div class="dy-e">' + (b ? "<b>" + esc(b) + "</b>" : "") + (t.trim() ? "<p>" + esc(t.trim()) + "</p>" : "") + ((p || []).length ? '<div class="dy-p">' + p.map((s) => '<img src="' + s + '" alt="Your picture">').join("") + "</div>" : "") + "</div>";
  async function draw() {
    const E = (await Diary.every()).filter((e) => (e.t || "").trim() || (e.p || []).length), L = Trips.list(), at = (t) => esc(Trips.link(t)) + "&amp;at=diary", title = (t) => Trips.title(t, t.s.map((x) => by[x]).filter(Boolean));
    items = E.filter((e) => e.k === K);
    const A = items.map((e) => { const o = parts(e.t); return { last: e.at, h: '<section class="dy-trip"><h3>' + esc((o.Where || "Something seen").split("\n")[0]) + "</h3>" + (o.When ? "<small>" + esc(o.When) + "</small>" : "") + card("", F.slice(2).filter((x) => o[x[0]]).map((x) => (x[0] === "What happened" ? "" : x[0] + ": ") + o[x[0]]).join("\n\n") || o.Where || "", e.p) + '<p class="dy-q"><button type="button" data-ch="' + esc(e.id) + '">Change</button><button type="button" data-rm="' + esc(e.id) + '">Delete</button></p></section>' }; });
    const rest = [];
    L.forEach((t) => {
      const e = E.filter((x) => x.k === t.k); if (!e.length) { rest.push(t); return; }
      const o = t.s.map((id) => e.find((x) => x.id === id)).concat(e.filter((x) => !t.s.includes(x.id))).filter(Boolean);
      A.push({ last: Math.max(...e.map((x) => x.at || 0)), h: '<section class="dy-trip"><h3><a href="' + at(t) + '">' + esc(title(t)) + "</a></h3>" + (t.d ? "<small>" + esc(Trips.longDate(t.d)) + "</small>" : "") + o.map((x) => card(by[x.id] ? by[x.id].n : "Another stop", x.t || "", x.p)).join("") + '<p class="dy-q"><a href="' + at(t) + '">Write some more</a></p></section>' });
    });
    A.sort((a, b) => b.last - a.last);
    const write = rest.slice(0, 2).map((t) => '<a href="' + at(t) + '">Write about ' + esc(title(t)) + "</a>").join(""), sign = Account.has() ? "" : '<a id="dyin" href="account.html">Sign in to keep your diary</a>';
    box.innerHTML = A.length ? '<section class="view"><div class="wrap"><div class="dy-top"><h2>Your diary</h2>' + (whole ? A : A.slice(0, 2)).map((x) => x.h).join("") + '<p class="dy-q" style="margin-top:16px">' + '<button type="button" class="dbtn" id="dynew">' + Diary.ICON + 'Write in your diary</button>' + (!whole && A.length > 2 ? '<button type="button" id="dyall">The whole diary (' + A.length + ")</button>" : "") + write + sign + "</p></div></div></section>" : "";
    /* nothing written yet: one line under the opening words */
    let line = $("#dyline"); if (!line) { line = document.createElement("p"); line.id = "dyline"; line.className = "dy-q"; form.closest(".wrap").querySelector(".lede").after(line); }
    line.hidden = !!A.length; line.style.display = A.length ? "none" : ""; line.innerHTML = '<button type="button" class="dbtn" id="dynew2">' + Diary.ICON + 'Write in your diary</button>' + write;
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("#dyall,#dynew,#dynew2,#dyin,#diary [data-ch],#diary [data-rm]"); if (!b) return;
    if (b.id === "dyin") { try { sessionStorage.setItem("hi-back", location.href.replace(/#.*/, "") + "#diary"); } catch (x) {} return; }
    if (b.id === "dyall") { whole = true; return draw(); }
    if (b.id === "dynew" || b.id === "dynew2") { editing = null; form.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
    const x = items.find((i) => i.id === (b.dataset.ch || b.dataset.rm)); if (!x) return;
    if (b.dataset.rm) { if (!confirm("Delete this from your diary?")) return; x.t = ""; x.p = []; await Diary.put(x); if (editing && editing.id === x.id) { editing = null; form.reset(); } return draw(); }
    const o = parts(x.t); F.forEach((f) => { $(f[1]).value = o[f[0]] || ""; }); editing = x; say(""); form.scrollIntoView({ block: "start", behavior: "smooth" });
  });
  addEventListener("hi-synced", draw); addEventListener("pageshow", (e) => { if (e.persisted) draw(); });
  try { by = Object.fromEntries((await Get("data/guide.json")).places.map((p) => [p.id, p])); } catch (e) { /* the names of places are extra */ }
  await draw(); if (location.hash === "#diary") (box.firstChild ? box : $("main")).scrollIntoView();
})();
