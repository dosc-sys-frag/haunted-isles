/* Which slices of the land are drawn once somebody has gone on from where its dots were laid out (draw, in js/veil-lights.js). node tools/test/slices.js
   It takes the lines out of the file itself, and tries them on many thousands of views: phones upright and on their sides, computers, zoomed in, and up to 1,100 metres from where the land was laid. No dot that could be on the screen may be in a slice that is left out. */
const fs = require("fs"), path = require("path"), src = fs.readFileSync(path.join(__dirname, "../../js/veil-lights.js"), "utf8");
const at = src.indexOf("let see = null; if (!all) {"); if (at < 0) { console.log("FAIL the lines that choose the slices aren't in js/veil-lights.js any more"); process.exit(1); }
const choose = new Function("G", "stood", "SEE", "open", "az", "all", "TAU", src.slice(at, src.indexOf("\n", at)) + " return see;"), TAU = Math.PI * 2, SEE = new Uint8Array(33);
/* the slice that a dot is in, as the worker works it out when it sorts them */
const W = (e, no) => { const q = e * e + no * no; return q < 2500 ? 0 : 1 + Math.floor(((Math.atan2(e, no) / TAU + 1) % 1) * 15.9999) + (q < 120000 ? 0 : 16); };
let R = 12345; const rnd = () => (R = (R * 1103515245 + 12345) % 2147483648) / 2147483648; let miss = 0, tried = 0, drawn = 0, views = 0, near = 0;
for (const [w, h, fov] of [[390, 844, 60], [844, 390, 60], [1280, 720, 60], [390, 844, 30], [390, 844, 12], [1920, 600, 60], [1280, 720, 4]]) for (let v = 0; v < 3000; v++) {
  const f = h / 2 / Math.tan(fov / 2 * Math.PI / 180), wide = Math.hypot(w, h * 0.5), half = Math.atan(w / 2 / f), open = Math.atan(wide / 2 / f) * 1.25 + TAU / 32 + 0.06;
  const off = 20.5 + rnd() * 1080, oa = rnd() * TAU, ox = off * Math.sin(oa), oy = off * Math.cos(oa), az = rnd() * TAU, see = choose({ since: () => [ox, oy, 0] }, null, SEE, open, az, false, TAU); views++; if (!see) { miss++; continue; } if (w === 390 && fov === 60 && off < 600) { near++; for (let i = 1; i < 33; i++) drawn += see[i]; }
  for (let p = 0; p < 400; p++) { const b = az + (rnd() * 2 - 1) * half, d = rnd() < 0.5 ? rnd() * 900 : Math.exp(rnd() * Math.log(30000)), i = W(ox + Math.sin(b) * d, oy + Math.cos(b) * d); tried++; if (i && !see[i]) miss++; }
}
const still = choose({ since: () => [3, 4, 0] }, null, SEE, 0.7, 1, false, TAU), up = choose({ since: () => [300, 40, 0] }, null, SEE, 0.7, 1, true, TAU);
console.log(miss ? "FAIL" : "ok  ", "no dot that could be on the screen is in a slice that's left out:", miss, "of", tried, "in", views, "views");
console.log(still === null && up === null ? "ok  " : "FAIL", "standing where the land was laid, or looking steeply up or down, it's left as it was");
console.log("     on a phone held upright, within 600 metres:", (drawn / near).toFixed(1), "of the 32 slices are drawn, where all 32 were");
process.exit(miss || still !== null || up !== null ? 1 : 0);
