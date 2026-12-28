/* The Haunted Isles: the scan, for the camera test (veil.html). Looks at what the camera sees and tries the old rules on it, all on the phone.
   1. points(): the corners and sharp edges in the camera's picture, well spread out. The places, hilltops and banks that are in view join them.
   2. find(): tries every line, circle, triangle, almond and five-pointed star those points could make, and gives the best of each.
   3. judge(): lines and circles always turn up if you look (scattered dots gave a circle 297 times in 300). So each spot is nudged at random, forty times over, and the same search is run each time.
      A shape is only kept if the nudged spots hardly ever do as well. On nothing but random dots it should say "nothing" more often than not: tools/test/scan.js checks that.
   What it says is what fitted and whose rule it was, never that anybody put it there. */
window.Scan = (function () {
  "use strict";
  const TAU = Math.PI * 2, hyp = Math.hypot;
  function thin(P, gap, most) { const out = []; for (const p of P) { if (out.length >= most) break; if (out.every((q) => hyp(p.x - q.x, p.y - q.y) > gap)) out.push(p); } return out; }
  /* video: what the camera sees. W, H: the screen, which the picture fills. top, foot: how much of the screen is covered */
  function points(video, W, H, top, foot, zoom = 1) {
    const s = 0.5, w = Math.round(W * s), h = Math.round(H * s), c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }), k = Math.max(w / video.videoWidth, h / video.videoHeight) * zoom, vw = video.videoWidth * k, vh = video.videoHeight * k;
    g.drawImage(video, (w - vw) / 2, (h - vh) / 2, vw, vh); const d = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    const B = new Float32Array(L); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const q = y * w + x; B[q] = (L[q] * 4 + 2 * (L[q - 1] + L[q + 1] + L[q - w] + L[q + w]) + L[q - w - 1] + L[q - w + 1] + L[q + w - 1] + L[q + w + 1]) / 16; }
    const out = [], a = Math.max(5, Math.round(top * s)), b = Math.min(h - 5, Math.round((H - foot) * s));
    for (let y = a; y < b; y += 2) for (let x = 6; x < w - 6; x += 2) { let xx = 0, yy = 0, xy = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = (y + j) * w + x + i, gx = B[q + 1] - B[q - 1], gy = B[q + w] - B[q - w]; xx += gx * gx; yy += gy * gy; xy += gx * gy; } const v = (xx + yy) / 2 - Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy); if (v > 260) out.push({ x: x / s, y: y / s, w: v }); }
    out.sort((p, q) => q.w - p.w); return thin(out, Math.min(W, H) * 0.075, 26);
  }
  const ring = (x, y, r, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * TAU - TAU / 4; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
  /* P: the points. area: [x0, y0, x1, y1] that a shape has to keep mostly inside */
  function find(P, area) {
    const n = P.length, m = Math.min(area[2] - area[0], area[3] - area[1]), tol = Math.max(3, m * 0.014), all = {}, inn = (x, y, e) => x > area[0] - e && x < area[2] + e && y > area[1] - e && y < area[3] + e;
    const near = (x, y) => { let b = null, e = tol * 1.5; for (const p of P) { const d = hyp(p.x - x, p.y - y); if (d < e) { e = d; b = p; } } return b && [b, e / tol]; };
    const keep = (kind, score, on, lines, guide) => { if (!all[kind] || score > all[kind].score) all[kind] = { kind, score, on, lines, guide: guide || [] }; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i === j) continue; const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy); if (d < m * 0.2) continue;
      if (i < j && d > m * 0.6) { /* a straight line of four or more, not all bunched */
        const on = []; let e = 0; for (const p of P) { const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / d, o = Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / d; if (t > -1 && t < d + 1 && o < tol * 0.6) { on.push(Object.assign({ t }, p)); e += o / tol; } }
        if (on.length >= 4) { const ux = dx / d * m * 0.35, uy = dy / d * m * 0.35; keep("line", 1.1 + (on.length - 4) * 0.9 - e / on.length, on, [[[a.x - ux, a.y - uy], [b.x + ux, b.y + uy]]]); } }
      if (i < j && d < m * 0.95) { /* two circles, each through the middle of the other. The almond's points have to be there too */
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, q = 0.8660254, p1 = near(mx - dy * q, my + dx * q), p2 = near(mx + dy * q, my - dx * q);
        if (p1 && p2 && inn(a.x, a.y, 0)) { const A = Math.atan2(b.y - a.y, b.x - a.x), arc = (x, y, t) => Array.from({ length: 31 }, (_, k) => { const g = t + (k / 30 - 0.5) * TAU / 3; return [x + d * Math.cos(g), y + d * Math.sin(g)]; }); keep("almond", 3.1 - p1[1] - p2[1], [a, b, p1[0], p2[0]], [arc(a.x, a.y, A).concat(arc(b.x, b.y, A + Math.PI))], [ring(a.x, a.y, d, 72), ring(b.x, b.y, d, 72)]); } 
        for (const s of [1, -1]) { const x = mx - s * dy * q, y = my + s * dx * q, t = d > m * 0.35 && near(x, y); if (t && t[1] < 0.8) keep("triangle", 1.35 - t[1], [a, b, t[0]], [[[a.x, a.y], [b.x, b.y], [t[0].x, t[0].y], [a.x, a.y]]], [ring(a.x, a.y, d, 72), ring(b.x, b.y, d, 72)]); } }
      if (d < m * 0.62) { /* a star: a and b are two neighbouring points of it, and it needs at least two of the other three */
        const r = d / (2 * Math.sin(TAU / 10)), ap = r * Math.cos(TAU / 10), cx = (a.x + b.x) / 2 - dy / d * ap, cy = (a.y + b.y) / 2 + dx / d * ap; if (!inn(cx, cy, -r * 0.75)) continue; const t0 = Math.atan2(a.y - cy, a.x - cx), V = Array.from({ length: 5 }, (_, k) => [cx + r * Math.cos(t0 + k * TAU / 5), cy + r * Math.sin(t0 + k * TAU / 5)]), got = V.map((v) => near(v[0], v[1])), on = got.filter(Boolean); if (on.length >= 4) keep("star", on.length * 1.15 - 2 - on.reduce((e, g) => e + g[1], 0) * 0.35, on.map((g) => g[0]), [[0, 2, 4, 1, 3, 0].map((k) => V[k])], [ring(cx, cy, r, 90)]); }
    }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { /* a circle through five or more */
      const a = P[i], b = P[j], c = P[k], D = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y)); if (Math.abs(D) < m * m * 0.02) continue; const A = a.x * a.x + a.y * a.y, B = b.x * b.x + b.y * b.y, C = c.x * c.x + c.y * c.y, x = (A * (b.y - c.y) + B * (c.y - a.y) + C * (a.y - b.y)) / D, y = (A * (c.x - b.x) + B * (a.x - c.x) + C * (b.x - a.x)) / D, r = hyp(a.x - x, a.y - y); if (r < m * 0.2 || r > m * 0.62 || !inn(x, y, -r * 0.7)) continue;
      const on = []; let e = 0; for (const p of P) { const o = Math.abs(hyp(p.x - x, p.y - y) - r); if (o < tol * 0.75) { on.push(p); e += o / tol; } } if (on.length < 5) continue; const T = on.map((p) => Math.atan2(p.y - y, p.x - x)).sort((p, q) => p - q), gap = Math.max(...T.map((t, q) => (q ? t - T[q - 1] : t + TAU - T[T.length - 1]))); if (gap > TAU * 0.45) continue;
      keep("circle", 1.6 + (on.length - 5) * 0.8 - e / on.length, on, [ring(x, y, r, 96)], on.map((p) => [[x, y], [p.x, p.y]])); }
    return all;
  }
  const TIMES = 40, RARE = 0.05;
  /* step() does a few of the forty and says true when it has finished; best() is then the shape that was least likely to be there by chance, or null. last: the kinds that were found the last two times, so that the others get a turn */
  function judge(P, area, last) {
    const real = find(P, area), kinds = Object.keys(real), beat = {}, m = Math.min(area[2] - area[0], area[3] - area[1]) * 0.09; kinds.forEach((k) => (beat[k] = 0)); let n = kinds.length ? 0 : TIMES;
    const bell = () => { let s = 0; for (let i = 0; i < 4; i++) s += Math.random() - 0.5; return s * 1.7; };
    return { step(ms) { const t = performance.now(); while (n < TIMES && performance.now() - t < ms) { const o = find(P.map((p) => ({ x: Math.max(area[0], Math.min(area[2], p.x + bell() * m)), y: Math.max(area[1], Math.min(area[3], p.y + bell() * m)) })), area); for (const k of kinds) if (o[k] && o[k].score >= real[k].score) beat[k]++; n++; } return n >= TIMES; },
      best() { const g = kinds.map((k) => Object.assign(real[k], { odds: beat[k] / TIMES })).filter((r) => r.odds <= RARE).sort((a, b) => a.odds + (last.includes(a.kind) ? 0.2 : 0) - b.odds - (last.includes(b.kind) ? 0.2 : 0) || b.on.length - a.on.length); return g[0] || null; } };
  }
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], num = (n) => NUM[n] || String(n), cap = (s) => s[0].toUpperCase() + s.slice(1);
  /* James, 28 December: "it's all very practical. It should be a bit more arcane", then "that could be randomized, and also I'm not totally sure that the user knows what it is you're referring to".
     So look() says first what the lights in front of them are, and then comes one of several old things about that shape, a different one each time. Every one is true, or is really told:
     Watkins: The Old Straight Track (1925), his dodmen and the Long Man. Michell's oak. The ring near Alnwick: Keightley, The Fairy Mythology, "nothing will induce them to venture a tenth run"; the one at Brington: Sternberg's Northamptonshire. The triangle and the circle: the Lesser Key of Solomon. Abracadabra: Serenus Sammonicus. Bligh Bond: The Gate of Remembrance, and the lid at Chalice Well, 1919. The endless knot: Sir Gawain and the Green Knight. Faust: Goethe */
  const look = (n) => "Look at the " + num(n) + " lights. Each one is on the edge or the corner of something in front of you, and ";
  const LORE = {
    line: { see: (n) => look(n) + "they all fall on one line.", old: [
      ["The old straight track", "Alfred Watkins saw the hills of Herefordshire strung together like this one afternoon in 1921, and he spent the rest of his life believing that somebody had walked there first."],
      ["The dodman's line", "Alfred Watkins thought that lines like this were laid out by men who went about with a staff in each hand. He believed that the Long Man of Wilmington, on his hill in Sussex, is a picture of one of them."],
      ["The fairies' road", "In Ireland there were ways that belonged to the fairies, from one of their hills to the next. People took care never to build a house on one, because whoever lived there would have no peace."]] },
    circle: { see: (n) => look(n) + "they stand in a ring, all as far as each other from an empty place in the middle.", old: [
      ["A ring with nothing in it", "John Michell once found a ring like this that was more than a hundred miles across. An old oak was growing in the middle of it."],
      ["The tenth time round", "There was a fairy ring near Alnwick that the children used to run round nine times. Nothing would make them do it a tenth."],
      ["The magician's circle", "A magician drew a circle on the floor and stood inside it before he called anything up. Whatever came couldn't get in, so long as he didn't step out."],
      ["What they heard at Brington", "In Northamptonshire they said that if you ran nine times round the fairies' ring at Brington, on the first night of the full moon, you'd hear them under the ground, laughing."]] },
    triangle: { see: () => look(3) + "they're all exactly as far from each other.", old: [
      ["The first figure", "It's the first thing that Euclid teaches anybody to draw. Everything else in his book has to wait until it's done."],
      ["Where it had to stand", "The old books of magic have a triangle drawn on the floor, a little way outside the circle. It was for whatever was being called. It had to come and stand in there, where it could be seen."],
      ["The word that wastes away", "Abracadabra was written out in this shape, with a letter less on every line until there was only one. People wore it round their necks, and the fever was supposed to dwindle as the word did."]] },
    almond: { see: () => "Look at the four lights. Each one is on the edge or the corner of something in front of you. Two of them are the middles of these circles, and the other two are the places where the circles cross.", old: [
      ["The vesica", "The almond between them is called the vesica piscis. Painters used to put Christ inside it, as if he were coming through from the other side."],
      ["The lid of the Chalice Well", "This is on the lid of the Chalice Well at Glastonbury. Frederick Bligh Bond drew it, and he was the man who said that dead monks had told him where to dig in the abbey."],
      ["Two worlds and a door", "Some people take one circle for this world and the other for the next. The almond is where they both are at once."]] },
    star: { see: (n) => look(n) + (n === 5 ? "together they make every point of a star." : "together they make four points of a star. There's nothing at the fifth."), old: [
      ["The star with five points", "People scratched it on doors and cradles, to keep out whatever comes at night.", " On this one nothing's been left open.", " One of the points on this one is open, and in Faust that's how the Devil got in."],
      ["The endless knot", "Sir Gawain had it on his shield when he went to find the Green Knight. The English called it the endless knot, because the line goes round for ever and never comes to a stop.", "", " This one has a gap in it."]] }
  };
  const NONE = [["It's keeping to itself", "Every one of the old shapes has been tried against what's in front of you, and none of them would hold. Sometimes it's only a few steps to one side."], ["Not from here", "There's nothing drawn in this. The old shapes were all tried on it, and each of them slipped off. Turn a little way round, and try again."], ["Nothing answers", "The lines were drawn and the circles were turned, and nothing in front of you would stand on them. Another day it might. So might the next field."]];
  const was = {}, pick = (k, A) => { let i; do i = Math.floor(Math.random() * A.length); while (A.length > 1 && i === was[k]); was[k] = i; return A[i]; };
  const say_ = (r) => { const L = LORE[r.kind], n = r.on.length, o = pick(r.kind, L.old); return [o[0], L.see(n), o[1] + (o.length > 2 ? o[n === 5 ? 2 : 3] : "")]; }, none = () => pick("none", NONE);
  const odds = (r) => { const k = Math.round(r.odds * TIMES); return "Chance was given forty tries at making one as true as this. It " + (k ? "managed it " + (k === 1 ? "once" : k === 2 ? "twice" : num(k) + " times") + "." : "never did."); };
  /* a made-up one of each kind, for trying the page out. Its points are found by the same search as a real one */
  function sample(kind, area) {
    const [x0, y0, x1, y1] = area, m = Math.min(x1 - x0, y1 - y0), x = (x0 + x1) / 2, y = (y0 + y1) / 2, R = Math.random, r = m * 0.4, t = R() * TAU, at = (n, k, q = r, X = x, Y = y) => Array.from({ length: n }, (_, i) => ({ x: X + q * Math.cos(t + (k ? k[i] : i / n) * TAU), y: Y + q * Math.sin(t + (k ? k[i] : i / n) * TAU) }));
    let P = kind === "line" ? [-0.46, -0.2, 0.08, 0.3, 0.47].map((k) => ({ x: x + k * m * 0.95 * Math.cos(0.3), y: y + k * m * 0.95 * Math.sin(0.3) })) : kind === "circle" ? at(6, [0, 0.13, 0.33, 0.5, 0.62, 0.84]) : kind === "triangle" ? at(3) : kind === "star" ? at(5) : kind === "almond" ? [{ x: x - r * 0.45, y }, { x: x + r * 0.45, y }, { x, y: y - r * 0.9 * 0.8660254 }, { x, y: y + r * 0.9 * 0.8660254 }] : [];
    const r_ = kind === "none" ? null : find(P, area)[kind], on = P; for (let i = 0; i < 60 && P.length < on.length + 9; i++) { const q = { x: x0 + R() * (x1 - x0), y: y0 + R() * (y1 - y0) }; if (P.every((p) => hyp(p.x - q.x, p.y - q.y) > m * 0.1)) P = P.concat([q]); }
    return { P, r: r_ && Object.assign(r_, { odds: 0.025 }) };
  }
  return { sample, points, thin, find, judge, odds, say: say_, none, lore: LORE };
})();
