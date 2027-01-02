/* The Haunted Isles: the themes, as rows in a list. Used by the Trips page and by Suggestions (themes.html). */
window.Themes = async function (by, file) {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const T = (await Get(file || "data/themes.json")).map((t) => Object.assign(t, { P: t.ids.map((x) => by[x]).filter(Boolean) })).filter((t) => t.P.length), AWAY = 35;   /* by road, about as far as anybody would go to start */
  const closest = (t, a) => t.P.map((p) => [p, Trips.miles(a, p) * Trips.ROAD]).sort((x, y) => x[1] - y[1])[0];
  /* the ones to do together that are near enough come first, then the ones that are all over the country, and then the far ones to do together. Each in the order of its nearest place */
  function sort(L, a) {
    if (!a) return { near: L.filter((t) => t.near), wide: L.filter((t) => !t.near), far: [] };
    const D = new Map(L.map((t) => [t, closest(t, a)])), up = (x, y) => D.get(x)[1] - D.get(y)[1], N = L.filter((t) => t.near).sort(up); return { D, near: N.filter((t) => D.get(t)[1] <= AWAY), wide: L.filter((t) => !t.near).sort(up), far: N.filter((t) => D.get(t)[1] > AWAY) };
  }
  const many = (n) => n + (n === 1 ? " place" : " places"), low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const row = (t, c, a) => '<li data-th="' + t.id + '"><a href="themes/' + t.id + '/"><img loading="lazy" src="img/' + t.im.f + '_t.jpg"' + Trips.at(t.im) + ' alt=""><span><b>' + esc(t.n) + "</b><i>" + esc(t.line) + "</i><small>" + (c && !t.near ? "The nearest is " + esc(c[0].n) + ", " + Trips.way(c[1], c[0]) : many(t.P.length) + " &middot; " + (t.time ? esc(low(t.time)) : "all over the country") + (c && t.near && c[1] > AWAY ? " &middot; " + Trips.way(c[1], c[0]) + " away" : "")) + "</small></span></a></li>";
  return { T, sort, row, esc, many, AWAY };
};
