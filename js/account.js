/* The Haunted Isles: signing in, and keeping favourites, trips, the spirit guide and the ghost diary the same on every device.
   Nothing is loaded from Supabase unless somebody is signed in or is signing in. Newest wins, and something taken off on one device stays off. */
window.Account = (function () {
  "use strict";
  const URL_ = "https://oyshorvqybvrrwtydket.supabase.co", KEY = "sb_publishable_GOV57XBHduENIm6fT5_TnA_dDSKDLx3", AUTH = "hi-auth";   /* both are public: the database's own rules decide who sees what */
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const has = () => { try { return !!localStorage.getItem(AUTH); } catch (e) { return false; } };
  let sb = null, load = null, user = null, busy = null, later = 0;
  const client = () => load || (load = new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js"; s.onload = () => { sb = window.supabase.createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: AUTH } }); ok(sb); }; s.onerror = () => { load = null; no(new Error("offline")); }; document.head.appendChild(s);
  }));
  async function who() { if (user) return user; if (!has()) return null; const c = await client(), { data } = await c.auth.getSession(); return (user = data.session ? data.session.user : null); }
  async function call(body) {
    const h = { "Content-Type": "application/json", apikey: KEY }; if (user && sb) { const { data } = await sb.auth.getSession(); if (data.session) h.Authorization = "Bearer " + data.session.access_token; }
    let r; try { r = await fetch(URL_ + "/functions/v1/ferryman", { method: "POST", headers: h, body: JSON.stringify(body) }); } catch (e) { return { error: navigator.onLine === false ? "offline" : "refused" }; }   /* a reply that the browser threw away isn't a lost signal */
    return r.json().catch(() => ({ error: "broken" }));
  }
  const ask = (email) => call({ do: "code", email });
  async function enter(email, code) { const c = await client(), { data, error } = await c.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code, type: "email" }); if (error || !data.user) return false; user = data.user; await own(user.id); await sync(); await ticked().catch(() => {}); await waited().catch(() => {}); return true; }
  const wipe = async () => { try { ["hi-favs", "hi-trips", "hi-draft", "hi-page", "hi-born", "hi-swimmer", "hi-larder", "hi-been", "hi-hours", "hi-name", "hi-sent", "hi-crossed", "hi-pics", "hi-pics-left"].forEach((k) => localStorage.removeItem(k)); if (window.Diary) await Diary.clear(); } catch (e) {} };
  /* signing out leaves everything where it is. If somebody else then signs in here, they start with a clean page. */
  async function own(id) { let was = ""; try { was = localStorage.getItem("hi-owner") || ""; } catch (e) {} if (was && was !== id) await wipe(); try { localStorage.setItem("hi-owner", id); } catch (e) {} }
  async function out() { const c = await client(); await sync(); try { await c.auth.signOut({ scope: "local" }); } catch (e) {} try { localStorage.removeItem(AUTH); } catch (e) {} user = null; }
  async function gone() { const c = await client(); if (!(await who()) || !(await pics_().then((x) => x.burn()).catch(() => false))) return false; const { error } = await c.rpc("delete_me"); if (error) return false; try { await c.auth.signOut({ scope: "local" }); localStorage.removeItem(AUTH); localStorage.removeItem("hi-owner"); } catch (e) {} user = null; await wipe(); return true; }

  const ms = (s) => new Date(s).getTime(), iso = (n) => new Date(n).toISOString();
  async function sync() {
    if (busy) return busy; if (!(await who())) return false;
    return (busy = (async () => {
      let changed = false, fine = true; const uid = user.id, gave = (r) => { if (r.error) { fine = false; console.warn("sync", r.error.message); } };   /* one refusal doesn't stop the rest */
      const [F, T, D] = await Promise.all([sb.from("favourites").select("place_id,kept,updated_at"), sb.from("trips").select("k,name,trip_date,who,stops,gone,updated_at"), sb.from("diary").select("k,place_id,words,pics,updated_at")]);
      for (const r of [F, T, D]) if (r.error) throw r.error;
      /* favourites */
      const f = read("hi-favs", {}), up = [], seen = new Set();
      F.data.forEach((r) => { seen.add(r.place_id); const m = f[r.place_id], t = ms(r.updated_at); if (!m || t > m[0]) { if (!m || !!m[1] !== r.kept) changed = true; f[r.place_id] = [t, r.kept ? 1 : 0]; } else if (m[0] > t) up.push(r.place_id); });
      Object.keys(f).forEach((id) => { if (!seen.has(id)) up.push(id); }); write("hi-favs", f);
      if (up.length) gave(await sb.from("favourites").upsert(up.filter((id) => /^[a-z0-9]{1,40}$/.test(id)).map((id) => ({ user_id: uid, place_id: id, kept: !!f[id][1], updated_at: iso(f[id][0]) }))));
      /* trips */
      let t = read("hi-trips", []); if (!Array.isArray(t)) t = []; const by = Object.fromEntries(t.map((x) => [x.k, x])), tu = [], ts = new Set();
      T.data.forEach((r) => { ts.add(r.k); const m = by[r.k], at = ms(r.updated_at); if (!m || at > m.t) { by[r.k] = { k: r.k, n: r.name, d: r.trip_date || "", w: r.who, s: r.stops, t: at }; if (r.gone) by[r.k].gone = 1; changed = true; } else if (m.t > at) tu.push(r.k); });
      Object.keys(by).forEach((k) => { if (!ts.has(k)) tu.push(k); }); write("hi-trips", Object.values(by));
      if (tu.length) gave(await sb.from("trips").upsert(tu.map((k) => { const x = by[k]; return { user_id: uid, k, name: x.n || "", trip_date: x.d || null, who: x.w || "", stops: x.s || [], gone: !!x.gone, updated_at: iso(x.t) }; })));
      /* the diary: its words, and then its pictures */
      if (window.Diary) {
        const mine = Object.fromEntries((await Diary.every()).map((e) => [e.k + "/" + e.id, e])), du = [], ds = new Set();
        for (const r of D.data) { const key = r.k + "/" + r.place_id, m = mine[key], at = ms(r.updated_at); ds.add(key); if (by[r.k] && by[r.k].gone) continue; if (!m || at > m.at) { if ((m ? m.t : "") !== r.words) { await Diary.set(r.k, r.place_id, r.words, at); changed = true; } } else if (m.at > at && m.t !== r.words) du.push(m); }
        Object.keys(mine).forEach((key) => { if (!ds.has(key) && mine[key].t) du.push(mine[key]); });
        if (du.length) gave(await sb.from("diary").upsert(du.map((e) => ({ user_id: uid, k: e.k, place_id: e.id, words: e.t.slice(0, 20000), updated_at: iso(e.at) }))));
        try { const L = await Diary.every(); if (L.some((e) => (e.p || []).length) || D.data.some((r) => r.pics && r.pics.length) || localStorage.getItem("hi-pics")) { if (await (await pics_()).sync(D.data, by, L)) changed = true; } } catch (e) { fine = false; console.warn("pictures", e && e.message); }
        const dead = Object.values(by).filter((x) => x.gone && D.data.some((r) => r.k === x.k)).map((x) => x.k); if (dead.length) { const old = D.data.filter((r) => dead.includes(r.k) && r.pics && r.pics.length); if (old.length) await (await pics_()).lose(old); await sb.from("diary").delete().in("k", dead); }
      }
      await guide();
      if (changed) dispatchEvent(new Event("hi-synced")); return fine;
    })().catch((e) => { console.warn("sync", e && e.message); return false; }).finally(() => { busy = null; }));
  }
  /* ADDING.md, "Pictures in the diary" */
  const ME = document.currentScript ? document.currentScript.src : "js/account.js"; let album = null;
  const pics_ = () => album || (album = new Promise((ok, no) => { const x = document.createElement("script"); x.src = ME.replace("account.js", "pictures.js"); x.onload = () => ok(Pictures(sb, () => user)); x.onerror = () => { album = null; no(new Error("offline")); }; document.head.append(x); }));
  /* how many pictures haven't got to the account yet */
  const left = () => +read("hi-pics-left", 0) || 0;
  /* The spirit guide (js/veil-pet.js keeps him in hi-swimmer). K.at is when somebody last did something with him. Without it he's only just been made and nobody has touched him, so he's never sent, and never put over one that has.
     The same guide on two devices: newest wins. Two different ones, because he was looked after here before they signed in: the one that's been fed more stays out, and the other is put away with the saved ones */
  /* James, 31 December, 12:09: "I would like the ability to reset my guide". The time they did it is kept beside him (reset), and any other guide that was already alive then is one they've let go of. So another phone, or the account, can't bring it back */
  /* James, 31 December, 14:49: "you should be able to save it and have another one if you wanted". One is out at a time, and the others are kept beside it: K.rest is the ones put away, each with its own card and when that was (t), and K.let is the ids of any they've let go of for good, so that no other phone can bring one back */
  const known = (k, id) => (k.rest || []).some((g) => g.pet.id === id), freed = (k, id) => (k.let || []).includes(id), old_ = (a, b) => !!(a && b && a.pet.id !== b.pet.id && (freed(b, a.pet.id) || (b.reset && !known(b, a.pet.id) && (a.pet.born || 0) < b.reset)));
  const better = (a, b) => (old_(a, b) ? b : old_(b, a) ? a : !a || !a.at ? b : !b || !b.at ? a : a.pet.id === b.pet.id || known(a, b.pet.id) || known(b, a.pet.id) ? (a.at >= b.at ? a : b) : (a.pet.meals || 0) >= (b.pet.meals || 0) ? a : b);
  /* what the copy that lost had and the other hasn't: guides put away, and the one that was out, if anybody had looked after it */
  function flock(win, lost, dead) {
    const let_ = [...new Set([...(win.let || []), ...(lost.let || [])])].slice(-40), me = win.pet.id, rest = (win.rest || []).filter((g) => g.pet.id !== me && !let_.includes(g.pet.id)), had = (lost.rest || []).slice(); let more = let_.length > (win.let || []).length || rest.length < (win.rest || []).length;
    if (!dead && lost.pet.id !== me && (lost.pet.meals || lost.pet.name)) had.push({ pet: lost.pet, card: lost.card, mood: lost.mood, felt: lost.felt, t: lost.at });
    for (const g of had) { const id = g.pet.id; if (id === me || let_.includes(id)) continue; const n = rest.findIndex((x) => x.pet.id === id); if (n < 0) { rest.push(g); more = true; } else if ((g.t || 0) > (rest[n].t || 0)) { rest[n] = g; more = true; } }
    return more ? { rest, let: let_ } : null;
  }
  /* the score boards (scores in js/veil-pet.js) from two phones made into one: the best five of both */
  function join_(a, b) { const R = Object.assign({}, a); for (const k in b || {}) { if (!R[k]) { R[k] = b[k]; continue; } const up = /^(jump|splat|targets)$/.test(k), seen = {}; R[k] = { n: R[k].n, t: Math.max(R[k].t || 0, b[k].t || 0), r: [...R[k].r, ...b[k].r].filter((x) => !seen[x] && (seen[x] = 1)).sort((x, y) => (up ? y[0] - x[0] : x[0] - y[0])).slice(0, 5) }; } while (JSON.stringify(R).length > 2600) delete R[Object.keys(R).sort((x, y) => R[x].t - R[y].t)[0]]; return R; }
  function gather(q, o) {
    let more = false; q.parts = q.parts || {}; for (const k in o.parts || {}) { const L = q.parts[k] || []; for (const x of o.parts[k]) if (L.length < 3 && !L.some((y) => (y.n || "") === (x.n || "") && (x.n || L.length >= o.parts[k].length))) { L.push(x); more = true; } if (L.length) q.parts[k] = L; }
    /* a new part that's still to come (js/veil-pet.js) */ q.owed = (q.owed || []).filter((x) => !((q.parts[x.k] || []).some((y) => y.n === x.n))); for (const x of o.owed || []) if (!q.owed.some((y) => y.k === x.k && y.n === x.n) && !(q.parts[x.k] || []).some((y) => y.n === x.n)) { q.owed.push(x); more = true; }
    for (const f of ["quirk", "own"]) { q[f] = q[f] || {}; for (const k in o[f] || {}) if (!q[f][k]) { q[f][k] = o[f][k]; more = true; } } return more;
  }
  async function guide() {
    if (!(await who())) return false; const { data, error } = await sb.from("guide").select("state").maybeSingle(); if (error) { console.warn("guide", error.message); return false; }
    const far = data && data.state && data.state.pet ? data.state : null, near = read("hi-swimmer", null), here = near && near.pet && near.at ? near : null; if (!far && !here) return true; let win = better(here, far); let lost = win === here ? far : here;
    /* the ghosts they've helped across are theirs and not the guide's, so none is lost whichever copy wins, or if they've started again */
    { const over = [...new Set([...(win.over || []), ...((lost && lost.over) || [])])]; if (over.length > (win.over || []).length) win = Object.assign({}, win, { over, at: Date.now() }); }
    if (lost && lost.runs) { const R = join_(win.runs, lost.runs); if (JSON.stringify(R) !== JSON.stringify(win.runs || {})) win = Object.assign({}, win, { runs: R, at: Date.now() }); }
    if (lost) { const dead = old_(lost, win), F = flock(win, lost, dead); if (F) win = Object.assign({}, win, F, { at: Date.now() }); if ((lost.reset || 0) > (win.reset || 0)) win = Object.assign({}, win, { reset: lost.reset });
      if (lost.pet.id === win.pet.id) { if (gather(win.pet, lost.pet)) win = Object.assign({}, win, { at: Date.now() }); } /* he may be out with two people at once, so what either of them has found for him is kept (James, 31 December, 08:54) */
      else if (lost.coin && !win.coin && !known(win, lost.pet.id) && !dead) win = Object.assign({}, win, { coin: 1, at: Date.now() }); }
    if (!here || win.at !== here.at || win.pet.id !== here.pet.id) { write("hi-swimmer", win); dispatchEvent(new Event("hi-guide")); }
    if (!far || win.at !== far.at || win.pet.id !== far.pet.id) { const r = await sb.from("guide").upsert({ user_id: user.id, state: win, updated_at: iso(win.at) }); if (r.error) { console.warn("guide", r.error.message); return false; } } return true;
  }
  let soon = 0; const tend = () => { if (!has()) return; clearTimeout(soon); soon = setTimeout(() => { soon = 0; guide().catch(() => {}); }, 6000); };
  document.addEventListener("visibilitychange", () => { if (document.hidden && soon) { clearTimeout(soon); soon = 0; guide().catch(() => {}); } });
  /* something was changed here: send it on in a moment */
  const nudge = () => { if (!has()) return; clearTimeout(later); later = setTimeout(sync, 1200); };
  if (has()) { sync(); document.addEventListener("visibilitychange", () => { if (document.hidden) { if (later) { clearTimeout(later); sync(); } } else sync(); }); }
  /* News by email. Only a tick turns it on, so that signing in on another device, with the box empty, never turns it off. It is changed and then added, never both at once, because the database keeps a record of every yes and no. */
  async function news() { if (!(await who())) return null; const { data, error } = await sb.from("news").select("wants,county").maybeSingle(); if (error) throw error; return data || { wants: false, county: "" }; }
  async function setNews(wants, county, wording) {
    if (!(await who())) return false; const row = { wants: !!wants, county: county || "", wording: wording || "" };
    const { data, error } = await sb.from("news").update(row).eq("user_id", user.id).select("user_id"); if (error) return false;
    if (!data.length) { const r = await sb.from("news").insert(Object.assign({ user_id: user.id }, row)); if (r.error) return false; } return true;
  }
  /* the box that was ticked before the code was sent */
  async function ticked() { let p = null; try { p = JSON.parse(localStorage.getItem("hi-news")); localStorage.removeItem("hi-news"); } catch (e) {} if (p && Date.now() - p.at < 36e5) await setNews(true, p.county, p.wording); }
  /* The mark from the night they were born, with the town the almanac goes by (js/mark.js). It's on the account's own record, not in a table, so it goes when the account goes. Newest wins, and one that's been taken off stays off. Only the almanac and Your Haunted Isles ask for it */
  async function mark() {
    try { if (!(await who())) return false; const { data, error } = await sb.auth.getUser(); if (error || !data.user) return false; const m = read("hi-born", null), r = (data.user.user_metadata || {}).born;
      if (r && (!m || r.at > m.at)) { write("hi-born", r); dispatchEvent(new Event("hi-mark")); } else if (m && (!r || m.at > r.at)) { const x = await sb.auth.updateUser({ data: { born: m } }); if (x.error) return false; } return true; } catch (e) { return false; }
  }
  /* the one they asked to keep before they joined */
  async function waited() { const p = read("hi-born-wait", null); try { localStorage.removeItem("hi-born-wait"); } catch (e) {} if (p && Date.now() - p.at < 36e5) write("hi-born", Object.assign(p, { at: Date.now() })); await mark(); }
  if (has() && document.querySelector("#alm,#fyin")) mark();
  /* What somebody sends the ferryman from their ghost diary. The database takes five a day from a person. */
  async function tell(o) { if (!(await who())) return { error: "sign-in" }; const { data, error } = await sb.from("reports").insert({ entry: String(o.entry).slice(0, 60), words: o.words.slice(0, 20000), name: (o.name || "").slice(0, 80), may_show: !!o.show, pictures: o.pictures || 0 }).select("id").single(); if (error) return { error: error.code === "42501" ? "wait" : "broken" }; call({ do: "tell", id: data.id }); return { ok: true }; }   /* it is kept first, and then the ferryman is emailed: if the email fails, it is still kept */
  async function told() { if (!(await who())) return []; const { data } = await sb.from("reports").select("entry,sent_at"); return data || []; }
  return { has, who, ask, enter, out, gone, sync, nudge, left, guide, tend, news, setNews, mark, tell, told, invite: async (o) => { await who(); return call(Object.assign({ do: "invite" }, o)); }, noMore: (id) => call({ do: "stop", id }) };
})();
