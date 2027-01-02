/* The Haunted Isles: the diary on a road trip. A line for each stop, which opens into a page for notes and pictures. */
window.Diary = (function () {
  "use strict";
  const MAX = 6;
  let base = null;
  const db = () => base || (base = new Promise((ok, no) => {
    const r = indexedDB.open("hi-diary", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("e", { keyPath: "key" });
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }));
  const run = (mode, f) => db().then((d) => new Promise((ok, no) => { const t = d.transaction("e", mode), q = f(t.objectStore("e")); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }));
  /* one entry: { key: "trip/place", k: trip, id: place, t: words, p: [pictures], at } */
  const range = (k) => IDBKeyRange.bound(k + "/", k + "/\uffff");
  /* p0: its pictures when it was read, for put() */
  const as_ = (a) => a.map((e) => Object.assign(e, { p0: (e.p || []).slice() }));
  const all = (k) => run("readonly", (s) => s.getAll(range(k))).then(as_).catch(() => []);
  /* how many notes there are, for the count in the menu (js/nav.js), which can't open the diary itself */
  const tally = (x) => run("readonly", (s) => s.getAll()).then((a) => { localStorage.setItem("hi-notes", a.filter((e) => (e.t || "").trim() || (e.p || []).length).length); dispatchEvent(new Event("hi-kept")); }).catch(() => {}).then(() => x);
  const turn = (key, f) => db().then((d) => new Promise((ok, no) => { const t = d.transaction("e", "readwrite"), s = t.objectStore("e"), q = s.get(key); q.onsuccess = () => { const x = f(q.result); if (x) s.put(x); else s.delete(key); }; t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); }));
  /* one that came from another device while this page was open isn't lost */
  const put = (e) => { e.key = e.k + "/" + e.id; e.at = Date.now(); return turn(e.key, (m) => { const had = e.p0 || []; for (const x of (m && m.p) || []) if (!had.includes(x) && !e.p.includes(x)) e.p.push(x); const { p0, ...x } = e; return e.t || e.p.length || (window.Account && Account.has()) ? x : null; }).then(() => { e.p0 = e.p.slice(); if (window.Account) Account.nudge(); return tally(); }); };
  const every = () => run("readonly", (s) => s.getAll()).then(as_).catch(() => []);
  /* words that came from another device. The pictures added on this one stay. */
  const set = (k, id, t, at) => run("readonly", (s) => s.get(k + "/" + id)).then((m) => run("readwrite", (s) => s.put({ key: k + "/" + id, k, id, t, p: (m && m.p) || [], at }))).then(tally);
  const clear = () => run("readwrite", (s) => s.clear()).then(tally).catch(() => {});
  const forget = (k) => run("readwrite", (s) => s.delete(range(k))).then(tally).catch(() => {});
  /* a picture is made smaller before it is kept, which also drops where it was taken */
  function shrink(file) {
    return new Promise((ok, no) => {
      const u = URL.createObjectURL(file), i = new Image();
      i.onload = () => { const s = Math.min(1, 1400 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); const d = c.toDataURL("image/jpeg", 0.8); d.length > 100 ? ok(d) : no(); };
      i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u;
    });
  }

  /* box: where it goes. stops: the places. trip(): the kept trip's key, keeping the trip first if it isn't yet. k: that key, if there is one already. */
  async function open(box, stops, k, trip, esc) {
    const was = [...box.querySelectorAll("details[open]")].map((d) => d.closest(".di").dataset.id);
    const E = {}; if (k) (await all(k)).forEach((e) => { E[e.id] = e; });
    const lost = Object.keys(E).filter((id) => !stops.some((p) => p.id === id));
    const row = (p, i) => '<li class="di" data-id="' + p.id + '"><details><summary><span class="no">' + (i == null ? "" : i + 1) + '</span><span class="di-n"><b>' + esc(p.n) + '</b><small></small></span><img class="di-e" alt="" hidden></summary><div class="di-o"><textarea rows="2" aria-label="Notes for ' + esc(p.n) + '" placeholder="What happened?"></textarea><p class="di-print" aria-hidden="true"></p><div class="di-p"></div><label class="di-add">Add a picture<input type="file" accept="image/*" multiple></label><span class="di-m" role="status"></span></div></details></li>';
    box.innerHTML = stops.map(row).join("") + lost.map((id) => row({ id, n: Diary.name(id) }, null)).join("");
    const get = (id) => E[id] || (E[id] = { id, t: "", p: [] });
    const pics = (li, e) => { li.querySelector(".di-p").innerHTML = e.p.map((d, i) => '<figure><img src="' + d + '" alt="Your picture"><button type="button" data-x="' + i + '" aria-label="Delete this picture">&#x2715;</button></figure>').join(""); li.querySelector(".di-add").hidden = e.p.length >= MAX; };
    /* the line a stop is closed up to: how many pictures, and how the words begin */
    const line = (li, e) => { const n = e.p.length, t = e.t.trim().replace(/\s+/g, " "); li.querySelector("small").textContent = [n ? n + (n === 1 ? " picture" : " pictures") : "", t.slice(0, 120)].filter(Boolean).join(" \u00b7 ") || "Add your notes"; li.classList.toggle("has", !!(n || t)); const i = li.querySelector(".di-e"); i.hidden = !n; if (n) i.src = e.p[0]; };
    const grow = (t) => { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
    const keep = async (li, e) => { const m = li.querySelector(".di-m"); try { e.k = trip(); await put(e); m.textContent = "Saved in your ghost diary"; clearTimeout(li.tm); li.tm = setTimeout(() => { m.textContent = ""; }, 3500); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return true; } catch (x) { m.textContent = "That couldn't be saved. There may be no room left on your " + Trips.DEV + "."; return false; } };
    box.querySelectorAll(".di").forEach((li) => {
      const e = get(li.dataset.id), t = li.querySelector("textarea"), pr = li.querySelector(".di-print"); let wait = 0;
      t.value = pr.textContent = e.t; pics(li, e); line(li, e);
      const d = li.querySelector("details"); if (was.includes(li.dataset.id)) { d.open = true; requestAnimationFrame(() => grow(t)); }
      d.addEventListener("toggle", () => { if (!d.open || box.printing) return; grow(t); box.querySelectorAll("details[open]").forEach((x) => { if (x !== d) { const h = d.getBoundingClientRect().top; x.open = false; scrollBy({ top: d.getBoundingClientRect().top - h, behavior: "instant" }); } }); });
      const now = () => { if (!wait) return; clearTimeout(wait); wait = 0; keep(li, e); };
      t.addEventListener("input", () => { e.t = pr.textContent = t.value; grow(t); line(li, e); clearTimeout(wait); wait = setTimeout(now, 500); });
      t.addEventListener("blur", now); addEventListener("pagehide", now); document.addEventListener("visibilitychange", () => { if (document.hidden) now(); });
      li.querySelector("input").addEventListener("change", async (ev) => {
        const m = li.querySelector(".di-m"), files = [...ev.target.files], had = e.p.length; ev.target.value = ""; m.textContent = "Adding"; let bad = 0;
        for (const f of files.slice(0, MAX - had)) { try { e.p.push(await shrink(f)); } catch (x) { bad++; } }
        if (await keep(li, e)) { if (bad) m.textContent = "One of those pictures couldn't be opened."; else if (files.length > MAX - had) m.textContent = "You can add up to six pictures to each stop."; } else e.p.length = had;
        pics(li, e); line(li, e);
      });
      li.querySelector(".di-p").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (!b || !confirm("Delete this picture from your ghost diary?")) return; e.p.splice(+b.dataset.x, 1); pics(li, e); line(li, e); keep(li, e); });
    });
  }
  /* on paper every stop is open */
  let shut = []; const lists = () => document.querySelectorAll("#diary");
  addEventListener("beforeprint", () => { lists().forEach((b) => { b.printing = true; shut = [...b.querySelectorAll(".di details:not([open])")]; shut.forEach((d) => { d.open = true; }); }); });
  addEventListener("afterprint", () => { shut.forEach((d) => { d.open = false; }); shut = []; setTimeout(() => lists().forEach((b) => { b.printing = false; }), 60); });
  /* the diary's own mark: a closed notebook with a ribbon */
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.500h10.500a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z"/><path d="M8.500 3.500v17M14 3.500v6.500l-1.500-1.300L11 10V3.500"/></svg>';
  /* the diary itself: the tan leather notebook from Strange Advantages, with a seven-pointed star in a ring of runes pressed into it (tools/seal.py) */
  const book = () => '<span class="bk"><img src="img/diary_cover3.webp" width="480" height="703" alt=""></span>';
  if (localStorage.getItem("hi-notes") === null) tally(); /* a diary begun before there was a count */
  return { ICON, book, shrink, MAX, open, all, put, every, set, turn, tally, clear, forget, name: (id) => id };
})();
