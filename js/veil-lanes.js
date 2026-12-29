/* The Haunted Isles: what a hollow in the ground really is (veil.html).
   The laser survey only knows that the ground is cut. It took the main railway line for an old lane, and put people walking along it (29 December 2026). So each hollow is looked up on the same map that the site uses, OpenFreeMap, before it's shown.
   Railways, rivers and big new roads are thrown out. What's left has the name of the lane or the kind of path that goes along it, if there is one.
   If the map can't be fetched, nothing is shown, because then nobody can tell. */
window.Lanes = (function () {
  "use strict";
  const RAD = Math.PI / 180, Z = 14, N = 2 ** Z, KEEP = new Map(), utf = new TextDecoder(); let tpl = null;
  /* a small reader for the map's own files (vector tiles). Only the three layers that are wanted */
  function read(buf) {
    const b = new Uint8Array(buf); let p = 0; const num = () => { let r = 0, m = 1, x; do { x = b[p++]; r += (x & 127) * m; m *= 128; } while (x > 127); return r; };
    const each = (end, f) => { while (p < end) { const k = num(), w = k & 7, t = Math.floor(k / 8); if (w === 2) { const n = num(), e = p + n; f(t, e, w); p = e; } else if (w === 0) f(t, num(), w); else { f(t, p, w); p += w === 5 ? 4 : 8; } } };
    const out = [];
    each(b.length, (t, e) => { if (t !== 3) return; let name = ""; const keys = [], vals = [], feats = []; let ext = 4096; const at = p;
      each(e, (q, x, w) => { if (q === 1) name = utf.decode(b.subarray(p, x)); else if (q === 5 && w === 0) ext = x; }); p = at; if (name !== "transportation" && name !== "transportation_name" && name !== "waterway") return;
      each(e, (q, x) => { if (q === 3) keys.push(utf.decode(b.subarray(p, x))); else if (q === 4) { let v = null; each(x, (a, y, w) => { v = a === 1 ? utf.decode(b.subarray(p, y)) : w === 0 ? y : null; }); vals.push(v); } else if (q === 2) feats.push([p, x]); });
      for (const [s, x] of feats) { p = s; let type = 0, tags = [], g = []; each(x, (a, y, w) => { if (a === 3 && w === 0) type = y; else if (a === 2 && w === 2) while (p < y) tags.push(num()); else if (a === 4 && w === 2) while (p < y) g.push(num()); }); if (type !== 2) continue;
        const o = {}; for (let i = 0; i < tags.length; i += 2) o[keys[tags[i]]] = vals[tags[i + 1]]; const L = []; let i = 0, cx = 0, cy = 0; const zz = (v) => (v % 2 ? -(v + 1) / 2 : v / 2);
        while (i < g.length) { const c = g[i] & 7, n = g[i++] >> 3; for (let k = 0; k < n && c !== 7; k++) { cx += zz(g[i++]); cy += zz(g[i++]); if (c === 1) L.push([]); L[L.length - 1].push([cx / ext, cy / ext]); } }
        out.push({ layer: name, o, L }); } });
    return out;
  }
  const X = (lo) => (lo + 180) / 360 * N, Y = (la) => (1 - Math.asinh(Math.tan(la * RAD)) / Math.PI) / 2 * N;
  const get = async (u) => { const r = await fetch(u); if (!r.ok) throw Error(u); return r; };
  function tile(x, y) { const k = x + "/" + y; if (!KEEP.has(k)) { const p = (async () => { if (!tpl) tpl = get("https://tiles.openfreemap.org/planet").then((r) => r.json()).then((d) => d.tiles[0]); const t = await tpl; return read(await (await get(t.replace("{z}", Z).replace("{x}", x).replace("{y}", y))).arrayBuffer()).map((f) => Object.assign(f, { L: f.L.map((l) => l.map(([u, v]) => [x + u, y + v])) })); })(); p.catch(() => { KEEP.delete(k); tpl = null; }); KEEP.set(k, p); } return KEEP.get(k); }
  const BIG = /^(motorway|trunk|primary)/, RAIL = /^(rail|transit)/, FOOT = /^(path|track)/;
  /* ways: { ll, long, deep, h }. h: the height of the ground at each point of ll. Gives back the ones that could be hollow ways, with name and foot */
  async function sift(ways) {
    if (!ways.length) return []; const lo = ways.flatMap((w) => w.ll.map((p) => p[0])), la = ways.flatMap((w) => w.ll.map((p) => p[1])), T = [];
    for (let x = Math.floor(X(Math.min(...lo))); x <= Math.floor(X(Math.max(...lo))); x++) for (let y = Math.floor(Y(Math.max(...la))); y <= Math.floor(Y(Math.min(...la))); y++) T.push(tile(x, y));
    const F = (await Promise.all(T)).flat().filter((f) => f.o.brunnel !== "tunnel"), m = 40075016 * Math.cos(la[0] * RAD) / N;
    F.forEach((f) => { f.b = f.L.map((l) => [Math.min(...l.map((p) => p[0])), Math.min(...l.map((p) => p[1])), Math.max(...l.map((p) => p[0])), Math.max(...l.map((p) => p[1]))]); });
    const near = (f, x, y, r) => f.L.some((l, i) => { const b = f.b[i]; if (x < b[0] - r || y < b[1] - r || x > b[2] + r || y > b[3] + r) return false; for (let k = 1; k < l.length; k++) { const [ax, ay] = l[k - 1], dx = l[k][0] - ax, dy = l[k][1] - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - ax - u * dx, y - ay - u * dy) < r) return true; } return false; });
    return ways.map((w) => {
      const n = w.ll.length, P = w.ll.map((p) => [X(p[0]), Y(p[1])]), c = { rail: 0, water: 0, big: 0, lane: 0, foot: 0 }, names = {};
      for (const [x, y] of P) { const s = {}; for (const f of F) { const k = f.o.class || "", t = f.layer; if (!near(f, x, y, (RAIL.test(k) ? 20 : 13) / m)) continue; if (t === "waterway") s.water = 1; else if (t === "transportation_name") { if (f.o.name && !BIG.test(k)) s["n" + f.o.name] = 1; } else s[RAIL.test(k) ? "rail" : BIG.test(k) ? "big" : FOOT.test(k) ? "foot" : "lane"] = 1; } for (const k in s) if (k in c) c[k] += 1 / n; else names[k.slice(1)] = (names[k.slice(1)] || 0) + 1 / n; }
      /* a line that has gone leaves its cutting behind, and the map doesn't show it. It's long, level and smooth, and a lane never is, so one with no way along it is left out if it hardly climbs. So is a deep one: that's the ditch of a fort, or a quarry */
      const h = w.h, climb = Math.abs(h[n - 1] - h[0]) / w.long, used = c.lane + c.foot; let off = 0; for (let i = 0; i < n; i++) off = Math.max(off, Math.abs(h[i] - h[0] - (h[n - 1] - h[0]) * i / (n - 1)));
      const why = c.rail > 0.2 ? "rail" : c.big > 0.3 ? "big" : c.water > 0.45 ? "water" : used < 0.5 && climb < 0.03 && off < 4 ? "level" : used < 0.5 && w.deep > 1.8 ? "deep" : "", top = Object.entries(names).sort((a, b) => b[1] - a[1])[0];
      return Object.assign({}, w, { why, name: top && top[1] > 0.5 ? top[0] : "", kind: c.foot > 0.5 && c.foot >= c.lane ? "path" : c.lane > 0.5 ? "lane" : "lost", c, climb });
    });
  }
  return { all: sift, sift: (w) => sift(w).then((o) => o.filter((x) => !x.why)) };
})();
