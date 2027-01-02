/* The Haunted Isles: the pictures in the ghost diary, kept with the account. js/account.js fetches this only for somebody who has some, with its own mark on the end of the address */
window.Pictures = function (sb, me) {
  "use strict";
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, ms = (s) => new Date(s).getTime(), iso = (n) => new Date(n).toISOString();
  /* The pictures in the diary (James, 2 January 2027, 13:24). Each is a file of its own in the account's folder, named for what's in it, and the diary's row has the list. hi-pics is what this device and the account agreed on last time, so it's plain whether a picture that only one of them has is new or was deleted on the other. ADDING.md, "Pictures in the diary" */
  const spot_ = (k, id, h) => me().id + "/" + k + "/" + id + "/" + h + ".jpg", box_ = () => sb.storage.from("diary"), shed = async (L) => { const { error } = await box_().remove(L); return !error; };
  const mark_ = async (d) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(d)))].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
  const file_ = (d) => { const b = atob(d.slice(d.indexOf(",") + 1)), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: "image/jpeg" }); }, text_ = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok("data:image/jpeg;base64," + r.result.slice(r.result.indexOf(",") + 1)); r.onerror = no; r.readAsDataURL(b); });
  /* the ones that came from the account go in, and the ones deleted elsewhere come out. The words, and when they were written, stay as they are */
  const into = (k, id, more, less, at) => Diary.turn(k + "/" + id, (m) => { m = m || { key: k + "/" + id, k, id, t: "", p: [], at }; m.p = (m.p || []).filter((x) => !less.includes(x)); for (const x of more) if (!m.p.includes(x)) m.p.push(x); return m; }).then(Diary.tally);
  async function sync(rows, trips, kept) {
    const agreed = read("hi-pics", {}), far = Object.fromEntries(rows.map((r) => [r.k + "/" + r.place_id, r])), near = Object.fromEntries(kept.map((e) => [e.key, e])); let changed = false, left = 0;
    for (const key of new Set([...Object.keys(near), ...Object.keys(far)])) {
      const [k, id] = key.split("/"), e = near[key], r = far[key], P = (e && e.p) || []; if (trips[k] && trips[k].gone) continue; if (!P.length && !(r && r.pics && r.pics.length) && !(agreed[key] || []).length) continue;
      const mine = {}; for (const d of P) mine[await mark_(d)] = d; const M = Object.keys(mine), A = agreed[key] || [], R = (r && r.pics) || [];
      const want = R.filter((h) => M.includes(h) || !A.includes(h)).concat(M.filter((h) => !R.includes(h) && !A.includes(h))), less = M.filter((h) => !want.includes(h)), sent = [], more = {};
      for (const h of want) {
        if (R.includes(h)) { sent.push(h); if (!mine[h]) { const { data } = await box_().download(spot_(k, id, h)); if (data) more[h] = await text_(data); } continue; }
        const { error } = await box_().upload(spot_(k, id, h), file_(mine[h]), { contentType: "image/jpeg", cacheControl: "31536000" }); if (!error || /exist|duplicate/i.test(error.message)) sent.push(h); else { left++; console.warn("picture", error.message); }
      }
      if (sent.join() !== R.join()) {
        /* only if the list is still what was read, so that two devices at once can't put one over the other. The one that's late tries again next time */
        if (!r) await sb.from("diary").upsert({ user_id: me().id, k, place_id: id, words: (e.t || "").slice(0, 20000), updated_at: iso(e.at) }, { onConflict: "user_id,k,place_id", ignoreDuplicates: true });
        let q = sb.from("diary").update({ pics: sent }).eq("k", k).eq("place_id", id); q = r && r.pics ? q.filter("pics", "eq", "{" + R.join() + "}") : q.is("pics", null); const { data, error } = await q.select("k"); if (error || !data.length) { left += sent.filter((h) => !R.includes(h)).length; continue; }
        const gone = R.filter((h) => !sent.includes(h)); if (gone.length) await shed(gone.map((h) => spot_(k, id, h)));
      }
      if (less.length || Object.keys(more).length) { await into(k, id, Object.values(more), less.map((h) => mine[h]), e ? e.at : ms(r.updated_at)); changed = true; }
      const ps = sent.filter((h) => mine[h] || more[h]); if (ps.length) agreed[key] = ps; else delete agreed[key]; write("hi-pics", agreed);
    }
    if (+read("hi-pics-left", 0) !== left) changed = true; write("hi-pics-left", left); return changed;
  }
  /* every picture that the account has, before the account itself goes */
  async function burn() {
    try { const look = async (at) => { const { data, error } = await box_().list(at, { limit: 1000 }); if (error) throw error; return data; }; for (const a of await look(me().id)) for (const b of await look(me().id + "/" + a.name)) { const at = me().id + "/" + a.name + "/" + b.name, L = (await look(at)).map((x) => at + "/" + x.name); if (L.length && !(await shed(L))) return false; } return true; } catch (e) { return false; }
  }
  const lose = (rows) => { const L = rows.flatMap((r) => r.pics.map((h) => spot_(r.k, r.place_id, h))); return L.length ? shed(L) : true; };
  return { sync, burn, lose };
};
