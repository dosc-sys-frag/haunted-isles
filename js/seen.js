/* The Haunted Isles: Seen one? What somebody has written, on their trips and at home, read back at the top of the page, and the form for writing down something they saw, which opens in the same place. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#dylist"), form = $("#notes"), K = "sighting";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const F = [["Where", "#n-where"], ["When", "#n-when"], ["Who else was there", "#n-who"], ["What happened", "#n-what"], ["What I saw, heard, smelt or felt", "#n-like"], ["Stories I had heard about the place", "#n-story"]];
  const say = (m) => { $("#n-msg").textContent = m; };
  const opened = new Set();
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
    editing = null; opened.add("s" + x.id); form.reset(); say(""); writing(false); await draw(); $("#diary").scrollIntoView({ block: "start" });
  });
  $("#n-copy").addEventListener("click", copy);
  $("#n-share").addEventListener("click", async () => { if (empty()) return say("Write something first."); if (!navigator.share) return copy(); try { await navigator.share({ title: "What I saw", text: text() }); } catch (e) { /* cancelled */ } });

  /* the form opens straight under the button, where the diary is, and closes again when it is kept */
  function writing(on) { form.hidden = !on; $("#dynew").hidden = on; if (on) { $("#diary").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); $("#n-where").focus({ preventScroll: true }); } }
  /* ---- the diary ---- */
  const card = (b, t, p) => '<div class="dy-e">' + (b ? "<b>" + esc(b) + "</b>" : "") + (t.trim() ? "<p>" + esc(t.trim()) + "</p>" : "") + ((p || []).length ? '<div class="dy-p">' + p.map((s) => '<img src="' + s + '" alt="Your picture">').join("") + "</div>" : "") + "</div>";
  async function draw() {
    const E = (await Diary.every()).filter((e) => (e.t || "").trim() || (e.p || []).length), L = Trips.list(), at = (t) => esc(Trips.link(t)) + "&amp;at=diary", title = (t) => Trips.title(t, t.s.map((x) => by[x]).filter(Boolean));
    items = E.filter((e) => e.k === K);
    const A = items.map((e) => { const o = parts(e.t), made = parseInt(String(e.id).slice(0, 8), 36), what = F.slice(2).filter((x) => o[x[0]]).map((x) => (x[0] === "What happened" ? "" : x[0] + ": ") + o[x[0]]).join("\n\n") || o.Where || "";
      return { id: "s" + e.id, day: made > 16e11 && made < 4e12 ? made : e.at, n: (o.Where || "Something seen").split("\n")[0], first: o["What happened"] || what, pic: (e.p || [])[0], h: (o.When ? "<small>" + esc(o.When) + "</small>" : "") + card("", what, e.p) + '<p class="dy-q"><button type="button" data-ch="' + esc(e.id) + '">Change</button><button type="button" data-rm="' + esc(e.id) + '">Delete</button></p>' }; });
    const rest = [];
    L.forEach((t) => {
      const e = E.filter((x) => x.k === t.k); if (!e.length) { rest.push(t); return; }
      const o = t.s.map((id) => e.find((x) => x.id === id)).concat(e.filter((x) => !t.s.includes(x.id))).filter(Boolean), said = o.find((x) => (x.t || "").trim());
      A.push({ id: "t" + t.k, day: t.d ? Date.parse(t.d + "T12:00:00") : Math.max(...e.map((x) => x.at || 0)), n: title(t), first: said ? said.t : "", pic: (o.find((x) => (x.p || []).length) || { p: [] }).p[0], h: o.map((x) => card(by[x.id] ? by[x.id].n : "Another stop", x.t || "", x.p)).join("") + '<p class="dy-q"><a href="' + at(t) + '">Write some more</a></p>' });
    });
    A.sort((a, b) => b.day - a.day);
    /* a line for each night, under its month. A tap opens it where it is. */
    let month = ""; const shown = whole ? A : A.slice(0, 5), rows = shown.map((x) => {
      const d = new Date(x.day), m = d.toLocaleDateString("en-GB", { month: "long", year: "numeric" }), head = m !== month ? '<h3 class="dy-m">' + m + "</h3>" : ""; month = m;
      return head + '<details class="dy-r" data-id="' + esc(x.id) + '"' + (opened.has(x.id) ? " open" : "") + '><summary><span class="dy-d"><b>' + d.getDate() + "</b>" + d.toLocaleDateString("en-GB", { weekday: "short" }) + '</span><span class="dy-n"><b>' + esc(x.n) + "</b><small>" + esc(x.first.trim().replace(/\s+/g, " ").slice(0, 90)) + "</small></span>" + (x.pic ? '<img src="' + x.pic + '" alt="">' : "") + '</summary><div class="dy-in">' + x.h + "</div></details>";
    }).join("");
    const write = rest.slice(0, 2).map((t) => '<a href="' + at(t) + '">Write about ' + esc(title(t)) + "</a>").join(""), sign = Account.has() ? "" : '<a id="dyin" href="account.html">Sign in to have your ghost diary on your other devices</a>';
    box.innerHTML = rows + '<p class="dy-q" style="margin-top:10px">' + (A.length > shown.length ? '<button type="button" id="dyall">The whole diary (' + A.length + ")</button>" : "") + write + sign + "</p>";
  }
  box.addEventListener("toggle", (e) => { const id = e.target.dataset && e.target.dataset.id; if (id) opened[e.target.open ? "add" : "delete"](id); }, true);
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("#dyall,#dynew,#dynew2,#dyin,#n-no,#diary [data-ch],#diary [data-rm]"); if (!b) return;
    if (b.id === "dyin") { try { sessionStorage.setItem("hi-back", location.href.replace(/#.*/, "") + "#diary"); } catch (x) {} return; }
    if (b.id === "dyall") { whole = true; return draw(); }
    if (b.id === "dynew" || b.id === "dynew2") { editing = null; form.reset(); say(""); return writing(true); }
    if (b.id === "n-no") { editing = null; form.reset(); say(""); return writing(false); }
    const x = items.find((i) => i.id === (b.dataset.ch || b.dataset.rm)); if (!x) return;
    if (b.dataset.rm) { if (!confirm("Delete this from your ghost diary?")) return; x.t = ""; x.p = []; await Diary.put(x); if (editing && editing.id === x.id) { editing = null; form.reset(); writing(false); } return draw(); }
    const o = parts(x.t); F.forEach((f) => { $(f[1]).value = o[f[0]] || ""; }); editing = x; say(""); writing(true);
  });
  addEventListener("hi-synced", draw); addEventListener("pageshow", (e) => { if (e.persisted) draw(); });
  try { by = Object.fromEntries((await Trips.world(await Get("data/guide.json"))).map((p) => [p.id, p])); } catch (e) { /* the names of places are extra */ }
  await draw(); $("#dynew").insertAdjacentHTML("afterbegin", Diary.ICON); if (location.hash === "#diary") $("#diary").scrollIntoView(); if (location.hash === "#write") writing(true);
})();
