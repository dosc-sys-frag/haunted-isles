/* Is the scan better than chance? node tools/test/scan.js
   Random dots should mostly give nothing, and a shape that has been hidden among random dots should be found. */
global.window = {}; require("../../js/veil-scan.js"); const S = window.Scan, A = [10, 40, 380, 488], R = Math.random, dots = (n) => S.thin(Array.from({ length: 400 }, () => ({ x: 10 + R() * 370, y: 40 + R() * 448 })), 22, n), T = Math.PI * 2;
const go = (P) => { const j = S.judge(P, A, []); while (!j.step(50)); return j.best(); }, tally = (N, f) => { const k = {}; for (let i = 0; i < N; i++) { const r = go(f()); k[r ? r.kind : "none"] = (k[r ? r.kind : "none"] || 0) + 1; } return k; }, N = 80; let bad = 0;
for (const n of [14, 20, 28]) { const k = tally(N, () => dots(n)); console.log("random,", n, "dots:", k); if ((k.none || 0) < N * 0.45) bad++; }
const wob = (x, y) => ({ x: x + (R() - 0.5) * 3, y: y + (R() - 0.5) * 3 }), hide = (Q) => S.thin(Q.concat(dots(18)), 16, 26);
const PUT = { circle: () => Array.from({ length: 9 }, (_, i) => wob(195 + 120 * Math.cos(i / 9 * T), 260 + 120 * Math.sin(i / 9 * T))), star: () => { const a = R() * T; return Array.from({ length: 5 }, (_, i) => wob(195 + 130 * Math.cos(a + i / 5 * T), 260 + 130 * Math.sin(a + i / 5 * T))); }, line: () => Array.from({ length: 7 }, (_, i) => wob(30 + i * 55, 150 + i * 30)) };
for (const k in PUT) { const t = tally(N, () => hide(PUT[k]())); console.log("a hidden", k + ":", t); if ((t[k] || 0) < N * 0.4) bad++; }
console.log(bad ? bad + " wrong" : "as it should be"); process.exit(bad ? 1 : 0);
