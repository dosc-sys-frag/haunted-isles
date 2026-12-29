/* The Haunted Isles: the ghost diary. A blank page to write on, saved as it is written, and under it everything somebody has written, here and on their trips, month by month. */
(async function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#dylist"), form = $("#notes"), K = "sighting", LONG = 700;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* an entry is kept as its answers, one under another. js/ferry.js reads "Where" and "What happened" out of it */
  const F = [["Where", "#n-where"], ["When", "#n-when"], ["Who else was there", "#n-who"], ["What happened", "#n-what"], ["What I saw, heard, smelt or felt", "#n-like"], ["Stories I had heard about the place", "#n-story"]], SC = "The ghost I scanned";   /* SC is what the veil's scan said, a line to each with its page last. It's filled in for them and isn't a box to write in */
  const parts = (t) => { const o = {}; t.replace(/\n\nWritten [^\n]*$/, "").split(/\n\n(?=[A-Z][^\n]*:\n)/).forEach((b) => { const i = b.indexOf(":\n"), n = b.slice(0, i); if (n === SC || F.some((x) => x[0] === n)) { o[n] = b.slice(i + 2); o.last = n; } else if (o.last) o[o.last] += "\n\n" + b; }); return o; };
  const some = (e) => (e.t || "").trim() || (e.p || []).length, day = (t) => new Date(t).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const made = (e) => { const t = parseInt(String(e.id).slice(0, 8), 36); return t > 16e11 && t < 4e12 ? t : e.at || Date.now(); };
  $("#dybook").innerHTML = Diary.book();
  let by = {}, items = [], now = null, wait = 0, told = 0; const months = new Set(), read = new Set();

  /* ---- writing ---- */
  const say = (m, stay) => { $("#n-msg").textContent = m; clearTimeout(told); if (m && !stay) told = setTimeout(() => { $("#n-msg").textContent = ""; }, 3500); };
  const text = () => F.map((x) => [x[0], $(x[1]).value.trim()]).concat([[SC, (now && now.sc) || ""]]).filter((x) => x[1]).map((x) => x[0] + ":\n" + x[1]).join("\n\n");
  /* what the scan said, laid out. The link only ever goes to a page of this site */
  const scanned = (v) => { const L = v.split("\n"), u = (L[L.length - 1].match(/^https:\/\/thehauntedisles\.co\.uk\/((?:places\/[a-z0-9-]+\/|index\.html#[ks]-[a-z0-9-]+))$/) || [])[1]; if (u) L.pop(); return '<div class="dy-scan"><small>' + SC + "</small><h4>" + esc(L[0]) + "</h4>" + L.slice(1).map((x) => "<span>" + esc(x) + "</span>").join("") + (u ? '<a href="' + esc(u) + '">Read its story</a>' : "") + "</div>"; };
  const grow = (t) => { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
  const pics = () => { $("#n-pics").innerHTML = now.p.map((d, i) => '<figure><img src="' + d + '" alt="Your picture"><button type="button" data-x="' + i + '" aria-label="Delete this picture">&#x2715;</button></figure>').join(""); $("#n-add").hidden = now.p.length >= Diary.MAX; };
  /* the words go down at every key as well, in the one place that is certain to finish if the page is closed half way through a sentence */
  const spare = (v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem("hi-page") || "null"); if (v) localStorage.setItem("hi-page", JSON.stringify(v)); else localStorage.removeItem("hi-page"); } catch (e) {} return null; };
  async function save() {
    clearTimeout(wait); wait = 0; const e = now; if (!e) return true; const t = text(); if (!t && !e.p.length && !e.at) return true; e.t = t;
    try { await Diary.put(e); if (!wait) spare(null); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); say(some(e) ? (Account.has() ? "Saved in the ghost diary" : "Saved on this " + Trips.DEV) : ""); return true; } catch (x) { say("That couldn't be saved. Your device may be out of space.", true); return false; }
  }
  function write(e) {
    now = e || { k: K, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: "", p: [] }; now.p = now.p || [];
    const o = parts(now.t || ""); F.forEach((f) => { $(f[1]).value = o[f[0]] || ""; }); $("#n-date").textContent = day(made(now)); now.sc = o[SC] || ""; $("#n-scan").innerHTML = now.sc ? scanned(now.sc) : ""; $("#n-more").open = [now.sc ? "" : "When", "Who else was there", F[4][0], F[5][0]].some((n) => o[n]); say(""); pics();
    form.hidden = false; $(".dy-head").hidden = $("#dylist").hidden = true; form.querySelectorAll("textarea").forEach(grow);
    $("#n-send").hidden = true; $("#n-sent").hidden = true; $("#n-tell").textContent = sentTo()[now.id] ? "Send it to him again" : "Send it to the ferryman"; mode(false);
    scrollTo(0, 0); $("#n-what").focus({ preventScroll: true });
  }
  async function done() { const e = now; if (!(await save())) return; now = null; form.hidden = true; $(".dy-head").hidden = $("#dylist").hidden = false; if (location.hash) history.replaceState(null, "", location.pathname); if (some(e)) months.add(month(made(e))); await draw(); const a = some(e) && box.querySelector('[data-id="s' + e.id + '"]'); (a || $("#diary")).scrollIntoView({ block: a ? "center" : "start" }); }
  form.addEventListener("submit", (e) => { e.preventDefault(); done(); });
  form.addEventListener("input", (e) => { if (e.target.type === "file") return; if (e.target.tagName === "TEXTAREA") grow(e.target); spare({ id: now.id, t: text() }); clearTimeout(wait); wait = setTimeout(save, 500); });
  $("#n-more").addEventListener("toggle", () => form.querySelectorAll("#n-more textarea").forEach(grow));
  const quick = () => { if (wait) save(); }; addEventListener("pagehide", quick); document.addEventListener("visibilitychange", () => { if (document.hidden) quick(); });
  $("#n-add input").addEventListener("change", async (ev) => {
    const files = [...ev.target.files], had = now.p.length, room = Diary.MAX - had; ev.target.value = ""; say("Adding", true); let bad = 0;
    for (const f of files.slice(0, room)) { try { now.p.push(await Diary.shrink(f)); } catch (x) { bad++; } }
    if (await save()) { if (bad) say("One of those pictures couldn't be opened."); else if (files.length > room) say("You can add up to six pictures to each entry."); } else now.p.length = had; pics();
  });
  $("#n-pics").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || !confirm("Delete this picture from your ghost diary?")) return; now.p.splice(+b.dataset.x, 1); pics(); save(); });
  $("#n-share").addEventListener("click", async () => {
    const t = text(); if (!t) return say("Write something first.");
    if (navigator.share) { try { await navigator.share({ title: "From my ghost diary", text: t }); } catch (e) { /* cancelled */ } return; }
    try { await navigator.clipboard.writeText(t); say("Copied. Paste it into a message."); } catch (e) { say("That couldn't be copied. Select the words and copy them yourself."); }
  });

  /* ---- reading ---- */
  const TRIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/></svg>', month = (t) => new Date(t).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  function entry(x) {
    const d = new Date(x.day), size = x.main.length + x.rest.reduce((n, r) => n + r[1].length, 0), cut = size > LONG && !read.has(x.id);
    return '<article data-id="' + esc(x.id) + '"><span class="d"><b>' + d.getDate() + "</b>" + d.toLocaleDateString("en-GB", { weekday: "short" }) + "</span><div><h4>" + esc(x.n) + "</h4>" + (x.trip ? "<small>" + TRIP + '<span class="vh">Road trip: </span>' + esc(x.trip) + "</small>" : x.when ? "<small>" + esc(x.when) + "</small>" : "") +
      '<div class="w' + (cut ? " cut" : "") + '">' + (x.main ? "<p>" + esc(x.main) + "</p>" : "") + x.rest.map((r) => "<b>" + esc(r[0]) + "</b><p>" + esc(r[1]) + "</p>").join("") + "</div>" + (x.scan ? scanned(x.scan) : "") + (cut ? '<button type="button" data-more="' + esc(x.id) + '">Read more</button>' : "") +
      (x.p.length ? '<div class="ph n' + Math.min(2, x.p.length) + '">' + x.p.map((s) => '<img src="' + s + '" alt="Your picture">').join("") + "</div>" : "") + '<p class="do">' + x.end + "</p></div></article>";
  }
  let groups = [];
  async function draw() {
    const E = (await Diary.every()).filter(some), title = (t) => Trips.title(t, t.s.map((x) => by[x]).filter(Boolean)); items = E.filter((e) => e.k === K);
    const A = items.map((e) => { const o = parts(e.t || ""); return { id: "s" + e.id, day: made(e), n: (o.Where || "Something you saw").split("\n")[0], when: o.When || "", main: o["What happened"] || "", scan: o[SC] || "", rest: [F[2], F[4], F[5]].filter((f) => o[f[0]]).map((f) => [f[0], o[f[0]]]), p: e.p || [], end: (sentTo()[e.id] ? '<span class="told">Sent to the ferryman</span>' : "") + '<button type="button" data-ch="' + esc(e.id) + '">Change</button><button type="button" data-rm="' + esc(e.id) + '">Delete</button>' }; });
    Trips.list().forEach((t) => t.s.map((id) => E.find((x) => x.k === t.k && x.id === id)).concat(E.filter((x) => x.k === t.k && !t.s.includes(x.id))).filter(Boolean).forEach((x, i) => A.push({ id: "t" + t.k + x.id, day: (t.d ? Date.parse(t.d + "T12:00:00") : x.at || 0) - i, n: by[x.id] ? by[x.id].n : "A stop on your trip", trip: title(t), scan: "", main: (x.t || "").trim(), rest: [], p: x.p || [], end: '<a href="' + esc(Trips.link(t)) + "&amp;at=diary." + esc(x.id) + '">Change</a>' })));
    A.sort((a, b) => b.day - a.day); groups = [];
    A.forEach((x) => { const m = month(x.day); if (!groups.length || groups[groups.length - 1].m !== m) groups.push({ m, a: [] }); groups[groups.length - 1].a.push(x); });
    if (groups.length && !months.size) months.add(groups[0].m);
    $("#dynone").hidden = !!A.length; $(".dy-head").classList.toggle("full", !!A.length);
    /* a month that is shut has nothing in it until it is opened, so that years of pictures don't slow the page */
    box.innerHTML = (A.length ? '<div class="dy-page">' + groups.map((g, i) => '<details class="mo" data-g="' + i + '"' + (months.has(g.m) ? " open" : "") + "><summary><h3>" + g.m + "</h3></summary><div>" + (months.has(g.m) ? g.a.map(entry).join("") : "") + "</div></details>").join("") + "</div>" : "") +
      '<p class="dy-where">' + (Account.has() ? (A.some((x) => x.p.length) ? "Your pictures are saved on the device you added them on. Your words are on every device you sign in on." : "") : 'Your diary is only on this ' + Trips.DEV + ". " + Trips.JOIN.replace("<a ", '<a id="dyin" ') + " to keep it safe.") + "</p>";
  }
  box.addEventListener("toggle", (e) => { const d = e.target; if (!d.classList.contains("mo")) return; const g = groups[d.dataset.g]; if (!g) return; if (!d.open) { months.delete(g.m); return; } months.add(g.m); const b = d.lastElementChild; if (!b.firstChild) b.innerHTML = g.a.map(entry).join(""); }, true);
  $("#dynew").addEventListener("click", () => write());
  box.addEventListener("click", async (e) => {
    const b = e.target.closest("#dyin,[data-more],[data-ch],[data-rm]"); if (!b) return;
    if (b.id === "dyin") { try { sessionStorage.setItem("hi-back", location.href.replace(/#.*/, "")); } catch (x) {} return; }
    if (b.dataset.more) { read.add(b.dataset.more); b.parentNode.querySelector(".cut").classList.remove("cut"); b.remove(); return; }
    const x = items.find((i) => i.id === (b.dataset.ch || b.dataset.rm)); if (!x) return;
    if (b.dataset.ch) return write(x);
    if (!confirm("Delete this from your ghost diary?")) return; x.t = ""; x.p = []; await Diary.put(x); draw();
  });
  addEventListener("hi-synced", () => { if (!now) draw(); }); addEventListener("pageshow", (e) => { if (e.persisted && !now) draw(); });
  /* ---- telling the ferryman ---- */
  /* An entry in the diary can be sent to him. Somebody who hasn't joined keeps what they wrote, pays the fare, and comes back to this entry (James, 27 December 2026). */
  const sentTo = () => { try { return JSON.parse(localStorage.getItem("hi-sent")) || {}; } catch (e) { return {}; } };
  const sheet = (on) => { $("#n-send").hidden = !on; if (!on) return; try { $("#t-name").value = localStorage.getItem("hi-name") || ""; } catch (e) {} $("#t-msg").textContent = ""; $("#n-send").scrollIntoView({ block: "center" }); };
  const mode = (t) => { const d = form.querySelector('[type=submit]'); $("#n-tell").classList.toggle("ok", t); d.classList.toggle("ok", !t); d.textContent = t ? "Keep it in the diary" : "Done"; $("#n-line").hidden = !t; };
  $("#n-tell").addEventListener("click", async () => {
    if (!$("#n-what").value.trim()) { say("Write what happened first."); $("#n-what").focus(); return; }
    if (!(await save())) return;
    if (!Account.has()) { try { sessionStorage.setItem("hi-back", location.href.replace(/#.*/, "") + "#tell=" + now.id); sessionStorage.setItem("hi-tell", JSON.stringify({ id: now.id, t: text() })); sessionStorage.setItem("hi-why", "To send it, the ferryman needs your email address. What you've written is kept on this " + (matchMedia("(min-width:760px)").matches ? "computer" : "phone") + "."); } catch (e) {} location.href = "account.html#in"; return; }
    sheet(true);
  });
  $("#t-no").addEventListener("click", () => sheet(false));
  $("#t-go").addEventListener("click", async () => {
    const b = $("#t-go"), m = $("#t-msg"), name = $("#t-name").value.trim(); b.disabled = true; m.textContent = "Sending"; if (!(await save())) { b.disabled = false; m.textContent = ""; return; } try { localStorage.setItem("hi-name", name); } catch (e) {}
    const r = await Account.tell({ entry: now.id, words: text(), name, show: $("#t-show").checked, pictures: now.p.length }); b.disabled = false;
    if (r.ok) { const t = sentTo(); t[now.id] = Date.now(); try { localStorage.setItem("hi-sent", JSON.stringify(t)); } catch (e) {} sheet(false); $("#n-tell").textContent = "Send it to him again"; mode(false); say(""); $("#n-sent").hidden = false; $("#n-sent").scrollIntoView({ block: "center", behavior: "smooth" }); }   /* said large, with his coin: a line of small print was missed (James, 28 December) */
    else m.textContent = { wait: "That's enough for one day. He'll take more tomorrow.", "sign-in": "Sign in again, then send it." }[r.error] || "That didn't go. Try again in a minute.";
  });
  $("#dynew").insertAdjacentHTML("afterbegin", Diary.ICON); 
  { const v = spare(); if (v && v.id) { const e = (await Diary.every()).find((x) => x.k === K && x.id === v.id) || { k: K, id: v.id, p: [] }; if ((e.t || "") !== v.t) { e.t = v.t; try { await Diary.put(e); spare(null); } catch (x) { /* it is still in the spare */ } } else spare(null); } }
  /* #write is a new page in the diary. #tell is the same page, opened from the ferryman's. #tell=ID is somebody coming back from paying the fare to send what they wrote. */
  /* #scan=ID is somebody who has just scanned that ghost in the veil, and #at=ID somebody who has only got to the place. The same ghost on the same day is the same page */
  async function page(id, sc) {
    let W = null; try { const G = await Get("data/guide.json"), b = sc && Reading.book(G, await Get("data/ghosts.json"))[id], p = G.places.find((x) => x.id === id), h = G.haunts.find((x) => x[6] === id); W = b ? { n: b.n, pl: b.pl, sc: [b.n, ...Reading.lines(b.r), "https://thehauntedisles.co.uk/" + b.u].join("\n") } : p ? { n: p.n, pl: p.pl } : h ? { n: h[2], pl: h[7] } : null; } catch (e) { /* no signal: a blank page is better than none */ }
    if (now) return; if (!W) return write(); const E = (await Diary.every()).filter((x) => x.k === K && some(x)), had = W.sc && E.find((x) => new Date(made(x)).toDateString() === new Date().toDateString() && parts(x.t || "")[SC] === W.sc); if (now) return; if (had) return write(had);
    const d = new Date(); write({ k: K, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), p: [], t: [["Where", [W.n, W.pl].filter(Boolean).join(", ")], ["When", d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + ", " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })], [SC, W.sc]].filter((x) => x[1]).map((x) => x[0] + ":\n" + x[1]).join("\n\n") });
  }
  const asked = async () => {
    const h = location.hash; if (now) return;
    if (h === "#write" || h === "#tell") { write(); mode(h === "#tell"); return; }
    if (/^#(scan|at)=[a-z0-9]+$/.test(h)) return page(h.slice(h.indexOf("=") + 1), h[1] === "s");
    if (!h.startsWith("#tell=")) return; const id = h.slice(6); let e = (await Diary.every()).find((x) => x.k === K && x.id === id);
    if (!e) { try { const v = JSON.parse(sessionStorage.getItem("hi-tell")); if (v && v.id === id) { e = { k: K, id, t: v.t, p: [] }; await Diary.put(e); } } catch (x) {} }   /* a device that was somebody else's is cleared when a new person signs in */
    if (e) { write(e); mode(true); if (Account.has()) sheet(true); }
  }; asked(); addEventListener("hashchange", asked);
  try { by = Object.fromEntries((await Trips.world(await Get("data/guide.json"))).map((p) => [p.id, p])); } catch (e) { /* the names of places are extra */ }
  await draw();
})();
