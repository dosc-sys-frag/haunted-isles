/* The Haunted Isles: where the spirit guide goes when nobody's with him. James, 31 December 2026, 21:41: "Do 1, 2 and 7", of what was put to him at 20:24 and 21:19: he goes off by himself, comes back with something from a real place on the map, and has it there when they usually come.
   Second sight (js/veil-pet.js) and his card in Your Haunted Isles (js/ferry.js) both ask this, so they always say the same.
   Nothing runs while the site's shut. It's worked out when they come back, from when somebody was last with him (pet.seen) and from him (pet.id), so asking twice gives the same answer:
     plan(q)       { out: { a, b } if he's off somewhere now, and when he'll be back; trips: the ones he's finished since }
     settle(q, G)  puts what he found on those with him (pet.finds). G is world(). New ones have w: 1 until they've been looked at, and 2 if he's hiding it
     send(q), call(q)   sent out for the night, and called back early, with nothing
   He doesn't go if he's starving, or if nobody's fed him yet. If they mostly come at one time of day (usual()), he's back just before it. The hours they come are kept on the phone and nowhere else (hi-hours).
   Never a place where real people were killed or treated cruelly: he doesn't bring souvenirs from those. */
window.GuideOut = (function () {
  "use strict";
  const H = 36e5, D = 864e5, MOST = 6, read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const rnd = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const hour = (t) => { const d = new Date(t); return d.getHours() + d.getMinutes() / 60; }, gap = (a, b) => { const x = Math.abs(a - b) % 24; return Math.min(x, 24 - x); };
  /* the time of day they mostly come: on at least four days of the last ten, and more often than not */
  function note(t = Date.now()) { const L = read("hi-hours", []); if (L.length && t - L[L.length - 1] < 2 * H) return; L.push(t); try { localStorage.setItem("hi-hours", JSON.stringify(L.slice(-14))); } catch (e) { /* private window */ } }
  function usual() { const L = read("hi-hours", []).filter((t) => typeof t === "number"), days = (M) => new Set(M.map((t) => new Date(t - 5 * H).toDateString())).size; if (days(L) < 4) return null; let best = null; for (const t of L) { const h = hour(t), M = L.filter((x) => gap(hour(x), h) <= 1); if (!best || M.length > best.M.length) best = { h, M }; } if (days(best.M) < 4 || best.M.length < 0.55 * L.length) return null; return (best.h + best.M.reduce((a, x) => a + ((hour(x) - best.h + 36) % 24) - 12, 0) / best.M.length + 24) % 24; }
  const next = (t, h) => { const d = new Date(t); d.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0); while (d.getTime() < t) d.setDate(d.getDate() + 1); return d.getTime(); };
  const goes = (q, t) => !!q && !q.anew && (q.meals || 0) > 0 && (q.full == null ? 0.5 : q.full) - Math.max(0, t - (q.at || t)) / (7 * D) > 0.2;
  function plan(q, now = Date.now()) {
    const trips = [], u = usual(), R = (n, s) => rnd(q.id + "|" + s + "|" + n); let out = null, a, b, s; if (!q || !(q.seen || q.fedAt)) return { out, trips };   /* one from before this goes by when he was last fed */
    if (q.sent) { a = q.sent.a; b = q.sent.b; s = a; } else { s = q.seen || q.fedAt; a = s + (1.5 + 1.5 * R("go", s)) * H; b = 0; }
    for (let i = 0; i < 45 && a <= now; i++) { if (!goes(q, a)) break; if (!b) b = u == null ? a + (4 + 5 * R("back", s)) * H : next(a + 2.5 * H, (u + 23.6) % 24); if (b > now) { out = { a, b }; break; } trips.push({ t: b, s: s + "." + i }); a = b + (u == null ? 15 + 8 * R("stay" + i, s) : 14 + 4 * R("stay" + i, s)) * H; b = 0; }
    return { out, trips: trips.slice(-2) };
  }
  const send = (q, now = Date.now()) => { const u = usual(), h = hour(now); q.sent = { a: now, b: h >= 17 || h < 4 ? next(now + 4 * H, 8) : u == null ? now + 6 * H : next(now + 3 * H, (u + 23.6) % 24) }; q.seen = now; }, call = (q, now = Date.now()) => { q.sent = null; q.seen = now; };
  /* everything that's needed to say where he went. places: the list the page already has. ghosts: data/ghosts.json, or a function that says whether one's never to be made light of */
  let lands = null; const get = () => lands || (lands = fetch("data/lands.json").then((r) => r.json()).catch(() => { lands = null; return {}; }));
  async function world(places, grave) { return { places, grave, lands: await get() }; }
  const LET = { s: "sea", r: "river", w: "wood", h: "hill", t: "road" };
  const BRINGS = { sea: ["stone", "fish", "bell", "shoe", "pipe"], river: ["shoe", "key", "toad", "horseshoe"], wood: ["feather", "toad", "bone", "candle"], hill: ["feather", "horseshoe", "stone", "bone"], stone: ["stone", "crown", "dagger", "feather"], road: ["key", "watch", "hat", "glasses", "teapot", "teeth"], haunt: ["candle", "doll", "hand", "violin", "glass", "bell", "eye"] };
  const CALLED = { stone: "a stone with a hole in it", fish: "a fish\u2019s bones", bell: "a bell with no clapper", shoe: "somebody\u2019s shoe", pipe: "a clay pipe", key: "a key", toad: "a live toad", horseshoe: "a horseshoe", feather: "a black feather", bone: "a bone", candle: "a candle that won\u2019t light", crown: "a crown that doesn\u2019t fit anyone", dagger: "a dagger with a name scratched on it", watch: "a stopped watch", hat: "a gentleman\u2019s hat", glasses: "a pair of spectacles", teapot: "half a teapot", teeth: "somebody\u2019s false teeth", doll: "a doll\u2019s head", hand: "a glove with something in it", violin: "a fiddle with one string", glass: "an hourglass, still running", eye: "a glass eye" };
  const miles = (a, b) => Math.hypot((a.lat - b.lat) * 69, (a.lon - b.lon) * 69 * Math.cos(a.lat * Math.PI / 180));
  function choose(q, s, G) {
    const bad = /^(mean|brood|thief)$/.test(q.sort || ""), had = (q.finds || []).map((f) => f.i), P = G.places.filter((p) => p.lat && !G.grave(p.id) && !had.includes(p.id)), R = (n) => rnd(q.id + "|" + s + "|" + n), pick = (L, n) => L[Math.floor(R(n) * L.length)]; let L = [];
    /* one that's cross goes where it's worst. The others keep near what's been saved, and then near where they've been fed */
    if (bad) L = P.filter((p) => p.k === "haunt" && p.g && p.g[2] >= 4); else { const F = read("hi-favs", {}), T = read("hi-trips", []), ids = Object.keys(F).filter((i) => F[i] && F[i][1]).concat(...(Array.isArray(T) ? T : []).filter((t) => !t.gone).map((t) => (t.s || []).map((x) => x && (x.id || x)))), A = G.places.filter((p) => ids.includes(p.id)), B = read("hi-been", {}), at = A.length ? pick(A, "by") : Object.keys(B).length ? { lat: B[pick(Object.keys(B), "by")][0], lon: B[pick(Object.keys(B), "by")][1] } : null; if (at) L = P.filter((p) => miles(at, p) < 40); }
    if (L.length < 3) L = P; const p = pick(L, "where"); if (!p) return null;
    const K = [...(G.lands[p.id] || "")].map((c) => LET[c]).filter(Boolean), k = p.k === "haunt" && (bad || (p.g && p.g[2] >= 4)) ? "haunt" : p.k === "stones" ? "stone" : K.find((x) => x !== "road") || (p.k === "haunt" ? "haunt" : K[0] || "hill"), seen = (q.finds || []).map((f) => f.o), O = BRINGS[k].filter((o) => !seen.includes(o));
    return { i: p.id, n: p.n, p: p.pl, k, o: pick(O.length ? O : BRINGS[k], "what") };
  }
  function settle(q, G, now = Date.now()) { const N = []; for (const x of plan(q, now).trips) { const f = choose(q, x.s, G); if (f) { f.t = x.t; f.w = q.sort === "mean" ? 2 : 1; q.finds = [f, ...(q.finds || [])].slice(0, MOST); N.unshift(f); } } if (q.sent && q.sent.b <= now) q.sent = null; return N; }
  /* "A glass eye. It's from Pluckley, Kent." By where the place is and not by its name, because a lot of them are called after what happened there */
  const tells = (f) => { const s = CALLED[f.o] || "something odd", w = f.p || f.n; return s[0].toUpperCase() + s.slice(1) + (/^(somebody|a pair)/.test(s) && /teeth|spectacles/.test(s) ? ". They\u2019re from " : ". It\u2019s from ") + w[0].replace("T", /^The /.test(w) ? "t" : "T") + w.slice(1) + "."; };
  const waiting = (q) => ((q && q.finds) || []).filter((f) => f.w).slice(0, 2), said = (o) => CALLED[o] || "something odd";
  return { plan, settle, send, call, world, note, usual, waiting, said, tells, hour, gap };
})();
