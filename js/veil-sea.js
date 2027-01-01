/* The Haunted Isles: where the sea is, in Second sight (veil.html), at either end and here. Fetched by js/veil.js once the land is up.
   James, 1 January 2027, 18:01: "We should be able to tell the difference between land and see when in the veil". The land's dots were laid over the water as well, as flat ground, so no shore could be seen.
   It asks the same map the site uses, OpenFreeMap, for the sea round where somebody is, by square, as any map does, and paints it into one small picture about fifteen miles across. The land's dots read that picture (sea() in js/veil-lights.js):
   the sea has none but a slow glint here and there, and the shore is a thin pale line. Inland nothing is fetched twice and nothing changes. Where somebody is stays on their phone. Rivers and lakes are left as land for now. */
(function () {
  "use strict";
  const V = window.Veil, L = V && V.land && V.land.lights; if (!L || !L.sea || !window.GuideLand || !GuideLand.tile) return;
  const RAD = Math.PI / 180, Z = 10, N = 2 ** Z, S = 768, HALF = 12000, X = (lo) => (lo + 180) / 360 * N, Y = (la) => (1 - Math.asinh(Math.tan(la * RAD)) / Math.PI) / 2 * N;
  let at = null, busy = false;
  async function paint(me) {
    const per = 40075016 * Math.cos(me.lat * RAD) / N, cx = X(me.lon), cy = Y(me.lat), r = HALF / per, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, S, S); g.fillStyle = "#fff"; let any = false;
    for (let tx = Math.floor(cx - r); tx <= Math.floor(cx + r); tx++) for (let ty = Math.floor(cy - r); ty <= Math.floor(cy + r); ty++) for (const f of await GuideLand.tile(tx, ty, Z)) {
      if (f.l !== "water" || f.k !== "ocean" || f.type !== 3) continue; any = true; g.beginPath(); for (const ring of f.L) { ring.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"]((x - cx) / r * S / 2 + S / 2, (y - cy) / r * S / 2 + S / 2)); g.closePath(); } g.fill("evenodd"); }
    /* a soft edge, about sixty yards of it, for the shore's line: made small and put back, because not every phone can blur a picture */
    const t = document.createElement("canvas"); t.width = t.height = S / 2; const h = t.getContext("2d"); h.imageSmoothingQuality = "high"; h.drawImage(c, 0, 0, S / 2, S / 2); g.imageSmoothingQuality = "high"; g.drawImage(t, 0, 0, S, S);
    at = { lat: me.lat, lon: me.lon }; L.sea(any ? c : null, () => { const l = V.lay(at.lon, at.lat), C = V.C_ || [0, 0]; return [l.e - C[0], l.n - C[1], 2 * HALF]; });
  }
  const far = (a, b) => Math.hypot((a.lat - b.lat) * 111195, (a.lon - b.lon) * 111195 * Math.cos(a.lat * RAD));
  const look = () => { const me = V.S.me; if (!V.S.on || !me || busy || V.S.rough || (at && far(me, at) < 5000)) return; busy = true; paint(me).catch(() => {}).then(() => { busy = false; }); };
  look(); setInterval(look, 4000);
})();
