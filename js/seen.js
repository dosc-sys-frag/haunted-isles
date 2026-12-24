/* The Haunted Isles: the ghost diary. Everything somebody has written, on their trips and at home, in one book, and the form for writing down something they saw. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#dylist"), form = $("#notes"), K = "sighting";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const F = [["Where", "#n-where"], ["When", "#n-when"], ["Who else was there", "#n-who"], ["What happened", "#n-what"], ["What I saw, heard, smelt or felt", "#n-like"], ["Stories I had heard about the place", "#n-story"]];
  const say = (m) => { $("#n-msg").textContent = m; };
  const opened = new Set();
  $("#dybook").innerHTML = Diary.book();
  let by = {}, whole = false, editing = null, items = [];

  /* ---- the form ---- */
  const text = () => F.map((x) => [x[0], $(x[1]).value.trim()]).filter((x) => x[1]).map((x) => x[0] + ":\n" + x[1]).join("\n\n") + "\n\nWritten " + new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });
  const empty = () => F.every((x) => !$(x[1]).value.trim());
  /* a kept account, back into its answers */
  const parts = (t) => { const o = {}; t.replace(/\n\nWritten [^\n]*$/, "").split(/\n\n(?=[A-Z][^\n]*:\n)/).forEach((b) => { const i = b.indexOf(":\n"), n = b.slice(0, i); if (F.some((x) => x[0] === n)) { o[n] = b.slice(i + 2); o.last = n; } else if (o.last) o[o.last] += "\n\n" + b; }); return o; };
  const copy = async () => { if (empty()) return say("Write something first."); try { await navigator.clipboard.writeText(text()); say("Copied."); } catch (e) { say("That couldn't be copied. Select the words and copy them yourself."); } };
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (empty()) return say("Write something first.");
    const x = editing || { k: K, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), p: [] }; x.t = text();
    try { await Diary.put(x); } catch (err) { return say("That couldn't be saved. Copy it so that you don't lose it."); }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    editing = null; opened.add("s" + x.id); form.reset(); say(""); writing(false); await draw(); $("#diary").scrollIntoView({ block: "start" });
  });
  $("#n-copy").addEventListener("click", copy);
  $("#n-share").addEventListener("click", async () => { if (empty()) return say("Write something first."); if (!navigator.share) return copy(); try { await navigator.share({ title: "What I saw", text: text() }); } catch (e) { /* cancelled */ } });

  /* the form opens straight under the book, and closes again when it is saved */
  function writing(on) { form.hidden = !on; $("#dyform").hidden = on; $("#dylist").hidden = on; if (on) { form.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); $("#n-where").focus({ preventScroll: true }); } }
  /* ---- the pages. Every stop of every trip and everything seen is an entry of its own, newest first ---- */
  const some = (e) => (e.t || "").trim() || (e.p || []).length, SHOW = 12, TRIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/></svg>';
  async function draw() {
    const E = (await Diary.every()).filter(some), L = Trips.list(), title = (t) => Trips.title(t, t.s.map((x) => by[x]).filter(Boolean));
    items = E.filter((e) => e.k === K);
    const A = items.map((e) => { const o = parts(e.t), made = parseInt(String(e.id).slice(0, 8), 36), all = F.slice(2).filter((x) => o[x[0]]);
      return { id: "s" + e.id, day: made > 16e11 && made < 4e12 ? made : e.at, n: (o.Where || "Something you saw").split("\n")[0], first: o["What happened"] || (all.length ? o[all[0][0]] : ""), when: o.When || "", p: e.p || [],
        h: all.map((x) => (x[0] === "What happened" ? "" : "<b>" + esc(x[0]) + "</b>") + "<p>" + esc(o[x[0]]) + "</p>").join(""), end: '<button type="button" data-ch="' + esc(e.id) + '">Change</button><button type="button" data-rm="' + esc(e.id) + '">Delete</button>' }; });
    L.forEach((t) => t.s.map((id) => E.find((x) => x.k === t.k && x.id === id)).concat(E.filter((x) => x.k === t.k && !t.s.includes(x.id))).filter(Boolean).forEach((x, i) => A.push({ id: "t" + t.k + x.id, day: (t.d ? Date.parse(t.d + "T12:00:00") : x.at || 0) - i, n: by[x.id] ? by[x.id].n : "A stop on your trip", first: x.t || "", trip: title(t), p: x.p || [], h: (x.t || "").trim() ? "<p>" + esc(x.t.trim()) + "</p>" : "", end: '<a href="' + esc(Trips.link(t)) + '&amp;at=diary.' + esc(x.id) + '">Change your notes</a>' })));
    A.sort((a, b) => b.day - a.day);
    let month = ""; const shown = whole ? A : A.slice(0, SHOW), rows = shown.map((x) => {
      const d = new Date(x.day), m = d.toLocaleDateString("en-GB", { month: "long", year: "numeric" }), head = m !== month ? "<h3>" + m + "</h3>" : ""; month = m;
      return head + '<details data-id="' + esc(x.id) + '"' + (opened.has(x.id) ? " open" : "") + '><summary><span class="d"><b>' + d.getDate() + "</b>" + d.toLocaleDateString("en-GB", { weekday: "short" }) + '</span><span class="m"><b>' + esc(x.n) + "</b>" + (x.first.trim() ? '<span class="w">' + esc(x.first.trim()) + "</span>" : "") + (x.trip ? "<small>" + TRIP + '<span class="vh">Road trip: </span>' + esc(x.trip) + "</small>" : x.when ? "<small>" + esc(x.when) + "</small>" : "") + "</span>" + (x.p[0] ? '<img src="' + x.p[0] + '" alt="">' : "") + '</summary><div class="in">' + x.h + (x.p.length ? '<div class="ph">' + x.p.map((s) => '<img src="' + s + '" alt="Your picture">').join("") + "</div>" : "") + "<p>" + x.end + "</p></div></details>";
    }).join("");
    $("#dynone").hidden = !!A.length; $(".dy-head").classList.toggle("full", !!A.length);
    const pics = A.some((x) => x.p.length);
    box.innerHTML = (A.length ? '<div class="dy-page">' + rows + (A.length > shown.length ? '<button type="button" id="dyall">Show all ' + A.length + " entries</button>" : "") + "</div>" : "") +
      '<p class="dy-where">' + (Account.has() ? (pics ? "Your pictures are saved on the device you added them on. Your words are on every device you sign in on." : "") : 'Your ghost diary is saved on this device. <a id="dyin" href="account.html">Sign in</a> to see it on your other devices.') + "</p>";
  }
  box.addEventListener("toggle", (e) => { const id = e.target.dataset && e.target.dataset.id; if (id) opened[e.target.open ? "add" : "delete"](id); }, true);
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("#dyall,#dynew,#dyin,#n-no,#diary [data-ch],#diary [data-rm]"); if (!b) return;
    if (b.id === "dyin") { try { sessionStorage.setItem("hi-back", location.href.replace(/#.*/, "")); } catch (x) {} return; }
    if (b.id === "dyall") { whole = true; return draw(); }
    if (b.id === "dynew") { editing = null; form.reset(); say(""); return writing(true); }
    if (b.id === "n-no") { editing = null; form.reset(); say(""); return writing(false); }
    const x = items.find((i) => i.id === (b.dataset.ch || b.dataset.rm)); if (!x) return;
    if (b.dataset.rm) { if (!confirm("Delete this from your ghost diary?")) return; x.t = ""; x.p = []; await Diary.put(x); if (editing && editing.id === x.id) { editing = null; form.reset(); writing(false); } return draw(); }
    const o = parts(x.t); F.forEach((f) => { $(f[1]).value = o[f[0]] || ""; }); editing = x; say(""); writing(true);
  });
  addEventListener("hi-synced", draw); addEventListener("pageshow", (e) => { if (e.persisted) draw(); });
  try { by = Object.fromEntries((await Trips.world(await Get("data/guide.json"))).map((p) => [p.id, p])); } catch (e) { /* the names of places are extra */ }
  await draw(); $("#dynew").insertAdjacentHTML("afterbegin", Diary.ICON); if (location.hash === "#write") writing(true);
})();
