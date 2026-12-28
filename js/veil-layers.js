/* The Haunted Isles: the extra layers of the camera test (veil.html), which James asked for on 28 December 2026: "Do the extra stuff like ghost trails and the additional layers you said".
   sunken(): follows the long narrow hollows in the laser survey. Many are old lanes, worn down by feet and hooves. Some are only ditches, streams or cuttings, and the survey can't say which, so the card says so.
   sun(), moon(): where they are, worked out on the phone. protected(): Historic England's list of protected ancient sites, which is open data. */
window.Layers = (function () {
  "use strict";
  const RAD = Math.PI / 180;
  /* a: heights, S by S, m metres to a dot. A way is deeper than the ground on both sides of it, about 10 metres off, and goes on being so for a good distance */
  function sunken(a, S, m) {
    const w = Math.max(2, Math.round(9 / m)), N = 12, DX = [], DY = []; for (let i = 0; i < N; i++) { DX.push(Math.cos(i * Math.PI / N)); DY.push(Math.sin(i * Math.PI / N)); }
    const at = (x, y) => { const i = x | 0, j = y | 0, u = x - i, v = y - j, q = j * S + i; return (a[q] * (1 - u) + a[q + 1] * u) * (1 - v) + (a[q + S] * (1 - u) + a[q + S + 1] * u) * v; };
    /* how deep it is at x, y if the way runs in direction k: the lower of its two sides. More than 5 metres is a valley, a quarry or the edge of a survey */
    const deep = (x, y, k) => { const h = at(x, y), l = at(x - DY[k] * w, y + DX[k] * w) - h, r = at(x + DY[k] * w, y - DX[k] * w) - h; return l > 5 || r > 5 || Math.abs(l - r) > 3 ? 0 : Math.min(l, r); };
    const seen = new Uint8Array(S * S), pad = w + 6, seeds = []; for (let y = pad; y < S - pad; y += 3) for (let x = pad; x < S - pad; x += 3) { let b = 0, k = 0; for (let i = 0; i < N; i++) { const d = deep(x, y, i); if (d > b) { b = d; k = i; } } if (b > 0.5) seeds.push([b, x, y, k]); }
    seeds.sort((p, q) => q[0] - p[0]); const out = [], step = 2;
    const mark = (P) => { for (const [x, y] of P) for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) seen[Math.round(y + j) * S + Math.round(x + i)] = 1; };
    const go = (x, y, k0, s) => { const P = []; let ang = k0 * Math.PI / N + (s < 0 ? Math.PI : 0), weak = 0, sum = 0; for (let n = 0; n < 260; n++) {
      let b = -9, B = null; for (let t = -2; t <= 2; t++) { const g = ang + t * 0.17, nx = x + Math.cos(g) * step, ny = y + Math.sin(g) * step; if (nx < pad || ny < pad || nx > S - pad || ny > S - pad) continue; const k = ((Math.round(g / Math.PI * N) % N) + N) % N, d = deep(nx, ny, k) - Math.abs(t) * 0.02; if (d > b) { b = d; B = [nx, ny, g]; } }
      if (!B || seen[Math.round(B[1]) * S + Math.round(B[0])]) break; weak = b < 0.28 ? weak + 1 : 0; if (weak > 3) { P.splice(-3); break; } x = B[0]; y = B[1]; ang = B[2]; P.push([x, y]); sum += b; } return [P, sum]; };
    for (const [, x, y, k] of seeds) { if (seen[y * S + x] || out.length > 23) continue; const [f, p] = go(x, y, k, 1), [b, q] = go(x, y, k, -1), P = b.reverse().concat([[x, y]], f), long = P.length * step * m; mark(P); if (long < 170) continue; const ends = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) * m; if (ends < long * 0.45) continue; out.push({ P: P.filter((_, i) => i % 3 === 0 || i === P.length - 1), long, deep: (p + q) / P.length }); }
    return out;
  }
  /* ---------- the sun and the moon ---------- good to about a third of a degree */
  const J = (t) => t / 864e5 + 2440587.5 - 2451545, E = 23.4397 * RAD, wrap = (x) => ((x % 360) + 360) % 360;
  function place(l, b, d, la, lo) { const ra = Math.atan2(Math.sin(l) * Math.cos(E) - Math.tan(b) * Math.sin(E), Math.cos(l)), de = Math.asin(Math.sin(b) * Math.cos(E) + Math.cos(b) * Math.sin(E) * Math.sin(l)), H = (280.46062 + 360.98564737 * d + lo) * RAD - ra, f = la * RAD; return { alt: Math.asin(Math.sin(f) * Math.sin(de) + Math.cos(f) * Math.cos(de) * Math.cos(H)) / RAD, az: wrap(Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(de) * Math.cos(f)) / RAD + 180) }; }
  const lift = (h) => (h > -1.5 ? h + 0.0167 / Math.tan((h + 10.3 / (h + 5.11)) * RAD) : h);   /* the air bends the light up a little near the ground */
  const lsun = (d) => { const g = (357.5291 + 0.98560028 * d) * RAD; return (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD; };
  function sun(t, la, lo) { const d = J(t), p = place(lsun(d), 0, d, la, lo); p.alt = lift(p.alt); return p; }
  function moon(t, la, lo) { const d = J(t), L = 218.316 + 13.176396 * d, M = (134.963 + 13.064993 * d) * RAD, F = (93.272 + 13.22935 * d) * RAD, D = (297.85 + 12.190749 * d) * RAD, g = (357.529 + 0.98560028 * d) * RAD, l = (L + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D) + 0.214 * Math.sin(2 * M) - 0.186 * Math.sin(g) - 0.114 * Math.sin(2 * F)) * RAD, b = (5.128 * Math.sin(F) + 0.281 * Math.sin(M + F) + 0.278 * Math.sin(M - F) + 0.173 * Math.sin(2 * D - F)) * RAD, p = place(l, b, d, la, lo); p.alt = lift(p.alt - 0.95 * Math.cos(p.alt * RAD)); p.age = wrap((l - lsun(d)) / RAD) / 360; return p; }
  /* where the sun first shows over the real hills, or goes behind them, on a day. sky(az): how high the land stands that way, in degrees */
  function edge(day, la, lo, up, sky) { const noon = day - lo * 240000; for (let m = 0; m < 720; m += 1) { const t = noon + (up ? -720 + m : 720 - m) * 60000, p = sun(t, la, lo); if (p.alt + 0.27 > sky(p.az)) return p.alt > 12 ? null : { az: p.az, alt: p.alt, t }; } return null; }
  /* ---------- protected ancient sites, England only ---------- */
  function protected_(la, lo, mi) { const y = mi / 69, x = y / Math.cos(la * RAD), q = new URLSearchParams({ where: "1=1", geometry: [lo - x, la - y, lo + x, la + y].map((v) => v.toFixed(2)).join(","), geometryType: "esriGeometryEnvelope", inSR: 4326, outSR: 4326, outFields: "Name,ListEntry", returnGeometry: false, returnCentroid: true, f: "json" }); return fetch("https://services-eu1.arcgis.com/ZOdPfBS3aqqDYPUQ/arcgis/rest/services/National_Heritage_List_for_England_NHLE_v02_VIEW/FeatureServer/6/query?" + q).then((r) => r.json()).then((d) => (d.features || []).filter((f) => f.centroid).map((f) => ({ n: f.attributes.Name.trim(), id: f.attributes.ListEntry, lon: f.centroid.x, lat: f.centroid.y }))); }
  return { sunken, sun, moon, edge, protected: protected_ };
})();
