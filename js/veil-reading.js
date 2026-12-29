/* The Haunted Isles: what a scan says about a ghost (veil.html), and the ghosts somebody has scanned (account.html).
   James, 29 December 2026: "scan ghost... attaches an identifying tag to the ghost", "a cheeky nod to ghostbusters, it classifies the type of ghost as well", and then "they use like a type 2 or an ecto kind of terminology... I want the same thing for this as well", with our own names beside it. The numbers and what they mean are ours.
   Type is what there is to see of it, and comes from how it's drawn. Class is what it does, and comes from its own story: the third word in content/ghosts.json. */
window.Reading = (function () {
  "use strict";
  const TYPE = { unseen: 1, light: 2, half: 3, legs: 3, headless: 3, drummer: 3, rider: 5, coach: 5, army: 5, hound: 6, hare: 6, thing: 7, devil: 7 };
  const FORM = [, "Formless", "Vapour", "Partial form", "Full form", "Mass form", "Beast", "Never human"], ECTO = [, "a trace", "vapour", "thin", "steady", "heavy", "dense", "off the scale"];
  /* name, how it moves, and what that means */
  const CLASS = {
    walker: ["Walker", "free-roaming", "It goes about the place."], watcher: ["Watcher", "anchored", "It stands and looks."], worker: ["Worker", "anchored", "It\u2019s still doing its job."],
    lingerer: ["Lingerer", "anchored", "It stays where it is."], seeker: ["Seeker", "free-roaming", "It\u2019s looking for somebody, or for something."], herald: ["Herald", "comes and goes", "It comes when something is going to happen."],
    repeater: ["Repeater", "repeating", "It does the same thing over and over again."], caller: ["Caller", "free-roaming", "It wants something from somebody."], hunter: ["Hunter", "free-roaming", "It goes for people."], knocker: ["Knocker", "anchored", "There\u2019s nobody to see, but you hear it, or things move."]
  };
  const GUESS = { unseen: "knocker", light: "lingerer", hound: "hunter", thing: "hunter", operator: "worker", coach: "repeater", army: "repeater", hare: "watcher", child: "lingerer" };   /* for the ones to try out, which have no story */
  /* w: [how it's drawn, its colour, its class, 1 if real people were killed there by other people and it's not to be made light of] */
  function of(w) { if (!w) return null; const t = TYPE[w[0]] || 4, c = CLASS[w[2]] || CLASS[GUESS[w[0]] || "walker"], grave = !!w[3]; return { type: grave ? 0 : t, form: FORM[t], ecto: grave ? "" : ECTO[t], cls: c[0], moves: c[1], means: c[2], top: grave ? FORM[t] : "Type " + t + ", " + FORM[t].toLowerCase(), low: c[0] + ", " + c[1] }; }
  /* the ones that have been scanned. Kept beside the favourites, as the coins are (js/coins.js), so that they follow somebody's account. The database only takes small letters and numbers there, and no more than 24 of them, and one that it won't take stops all the others: so "scan" and the id, and nothing between */
  const read = () => { try { return JSON.parse(localStorage.getItem("hi-favs")) || {}; } catch (e) { return {}; } }, has = (id) => { const f = read()["scan" + id]; return !!(f && f[1]); };
  function keep(id) { if (has(id)) return false; const f = read(); f["scan" + id] = [Date.now(), 1]; try { localStorage.setItem("hi-favs", JSON.stringify(f)); } catch (e) { return false; } if (window.Account && Account.nudge) Account.nudge(); return true; }
  const all = () => { const f = read(); return Object.keys(f).filter((k) => /^scan/.test(k) && f[k][1]).sort((a, b) => f[b][0] - f[a][0]).map((k) => ({ id: k.slice(4), at: f[k][0] })); };
  /* for Your Haunted Isles. G: data/guide.json. w: data/ghosts.json */
  function mine(G, w) {
    const L = all(), esc = (t) => String(t).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]); if (!L.length) return ""; const by = {}; let n = 0;
    G.places.forEach((p) => { if (!w[p.id]) return; const S = p.sp && p.sp.length ? p.sp : null; if (p.led) n += S ? S.length : 1; if (S) S.forEach((s) => { by[p.id + s.id] = { n: s.n, pl: p.n, r: of([s.gk, "", s.cl]), u: "index.html#k-" + p.id + "-" + s.id }; }); by[p.id] = by[p.id] || { n: p.n, pl: p.pl, r: of(w[p.id]), u: "places/" + p.u + "/" }; });
    G.haunts.forEach((h) => { if (w[h[6]]) by[h[6]] = { n: h[2], pl: h[7], r: of(w[h[6]]), u: "index.html#s-" + h[6] }; }); const R = L.map((x) => by[x.id] && Object.assign({ at: x.at }, by[x.id])).filter(Boolean); if (!R.length) return "";
    return '<section id="fhg"><div class="fh-h"><h2>Ghosts you\u2019ve scanned</h2><a class="byv" href="veil.html">Find another</a></div><p>' + R.length + " of " + n + ". The ferryman is coming back for all of them.</p><ul class=\"fh-ghosts\">" + R.map((x) => '<li><a href="' + esc(x.u) + '"><b>' + esc(x.n) + "</b><small>" + esc(x.pl) + "</small><i>" + esc(x.r.top) + "</i><i>" + esc(x.r.low) + "</i></a></li>").join("") + "</ul></section>";
  }
  return { of, has, keep, all, mine, CLASS };
})();
