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
    /* three in a row, the same distance apart, like the stars of Orion's Belt. And the triangle whose sides are three, four and five */
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = P[i], b = P[j]; if (i === j) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy); if (i < j && d > m * 0.36) { const c = near((a.x + b.x) / 2, (a.y + b.y) / 2); if (c && c[1] < 0.55) keep("belt", 1 - c[1] + d / m * 0.3, [a, c[0], b], [[[a.x, a.y], [b.x, b.y]]], [a, c[0], b].map((q) => ring(q.x, q.y, m * 0.035, 30))); }
      if (d > m * 0.24 && d < m * 0.7) for (const z of [1, -1]) { const x = a.x - z * dy * 0.75, y = a.y + z * dx * 0.75, c = near(x, y); if (!c || c[1] > 0.6 || c[0] === b) continue; const u = [dx / 4, dy / 4], v = [(c[0].x - a.x) / 3, (c[0].y - a.y) / 3], tick = (o, w, k, q) => [[o[0] + w[0] * k - q[0] * 0.12, o[1] + w[1] * k - q[1] * 0.12], [o[0] + w[0] * k + q[0] * 0.12, o[1] + w[1] * k + q[1] * 0.12]], A = [a.x, a.y], C = [c[0].x, c[0].y], h = [(b.x - c[0].x) / 5, (b.y - c[0].y) / 5], hn = [-h[1], h[0]]; keep("thom", 1.1 - c[1] + d / m * 0.3, [a, b, c[0]], [[A, [b.x, b.y], C, A]], [1, 2, 3].map((k) => tick(A, u, k, v)).concat([1, 2].map((k) => tick(A, v, k, u)), [1, 2, 3, 4].map((k) => tick(C, h, k, hn)))); } }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { /* a circle through five or more */
      const a = P[i], b = P[j], c = P[k], D = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y)); if (Math.abs(D) < m * m * 0.02) continue; const A = a.x * a.x + a.y * a.y, B = b.x * b.x + b.y * b.y, C = c.x * c.x + c.y * c.y, x = (A * (b.y - c.y) + B * (c.y - a.y) + C * (a.y - b.y)) / D, y = (A * (c.x - b.x) + B * (a.x - c.x) + C * (b.x - a.x)) / D, r = hyp(a.x - x, a.y - y); if (r < m * 0.2 || r > m * 0.62 || !inn(x, y, -r * 0.7)) continue;
      const on = []; let e = 0; for (const p of P) { const o = Math.abs(hyp(p.x - x, p.y - y) - r); if (o < tol * 0.75) { on.push(p); e += o / tol; } } if (on.length < 5) continue; const T = on.map((p) => Math.atan2(p.y - y, p.x - x)).sort((p, q) => p - q), gap = Math.max(...T.map((t, q) => (q ? t - T[q - 1] : t + TAU - T[T.length - 1]))); if (gap > TAU * 0.45) continue;
      keep("circle", 1.6 + (on.length - 5) * 0.8 - e / on.length, on, [ring(x, y, r, 96)], on.map((p) => [[x, y], [p.x, p.y]])); }
    return all;
  }
  const BUILT = /^(arch|round|roof|eye|square|root|gold|double)/;
  const TIMES = 40, RARE = 0.05;
  /* step() does a few of the forty and says true when it has finished; best() is then the shape that was least likely to be there by chance, or null. last: the kinds that were found the last two times, so that the others get a turn */
  /* E: what js/veil-eye.js saw, if there was a picture. The shapes that somebody built, a roof or an arch, come before the ones that are only spots */
  function judge(P, area, last, E) {
    /* a line that only runs along a roof or a wall is nothing to find */
    const wall = (r, G) => { const [[x0, y0], [x1, y1]] = r.lines[0], t = Math.atan2(y1 - y0, x1 - x0); return G.segs.some((g) => { let d = Math.abs(t - g.t) % Math.PI; d = Math.min(d, Math.PI - d); return d < 0.09 && g.len > G.m * 0.16 && Math.abs(((g.x0 + g.x1) / 2 - x0) * Math.sin(t) - ((g.y0 + g.y1) / 2 - y0) * Math.cos(t)) < G.m * 0.05; }); };
    const all = (P_, E_) => { const a = P_.length > 3 ? find(P_, area) : {}; if (E_ && a.line && wall(a.line, E_)) delete a.line; return Object.assign(a, E_ ? window.Eye.find(E_, area) : {}); }, real = all(P, E), kinds = Object.keys(real), beat = {}, m = Math.min(area[2] - area[0], area[3] - area[1]) * 0.09; kinds.forEach((k) => (beat[k] = 0)); let n = kinds.length ? 0 : TIMES;
    const bell = () => { let s = 0; for (let i = 0; i < 4; i++) s += Math.random() - 0.5; return s * 1.7; };
    return { step(ms) { const t = performance.now(); while (n < TIMES && performance.now() - t < ms) { const o = all(P.map((p) => ({ x: Math.max(area[0], Math.min(area[2], p.x + bell() * m)), y: Math.max(area[1], Math.min(area[3], p.y + bell() * m)) })), E && window.Eye.nudge(E, bell)); for (const k of kinds) if (o[k] && o[k].score >= real[k].score) beat[k]++; n++; } return n >= TIMES; },
      /* faint: when nothing holds, the best of what nearly did, if chance only managed it one time in four. It's drawn dimmer, and the card says so */
      best(faint) { if (faint) { const g = this.best(); if (g) return g; const f = kinds.map((k) => Object.assign(real[k], { odds: beat[k] / TIMES })).filter((r) => r.odds <= 0.25 && !last.slice(0, 1).includes(r.kind)).sort((a, b) => a.odds - (BUILT.test(a.kind) ? 0.12 : 0) - b.odds + (BUILT.test(b.kind) ? 0.12 : 0)); return f[0] ? Object.assign(f[0], { faint: true }) : null; } const g = kinds.map((k) => Object.assign(real[k], { odds: beat[k] / TIMES })).filter((r) => r.odds <= RARE).sort((a, b) => a.odds + (last.includes(a.kind) ? 0.2 : 0) - (BUILT.test(a.kind) ? 0.1 : 0) - b.odds - (last.includes(b.kind) ? 0.2 : 0) + (BUILT.test(b.kind) ? 0.1 : 0) || b.on.length - a.on.length); return g[0] || null; } };
  }
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], num = (n) => NUM[n] || String(n), cap = (s) => s[0].toUpperCase() + s.slice(1);
  /* James, 28 December: "it's all very practical. It should be a bit more arcane", then "that could be randomized, and also I'm not totally sure that the user knows what it is you're referring to".
     So look() says first what the lights in front of them are, and then comes one of several old things about that shape, a different one each time. Every one is true, or is really told:
     Watkins: The Old Straight Track (1925), his dodmen and the Long Man. Michell's oak. The ring near Alnwick: Keightley, The Fairy Mythology, "nothing will induce them to venture a tenth run"; the one at Brington: Sternberg's Northamptonshire. The triangle and the circle: the Lesser Key of Solomon. Abracadabra: Serenus Sammonicus. Bligh Bond: The Gate of Remembrance, and the lid at Chalice Well, 1919. The endless knot: Sir Gawain and the Green Knight. Faust: Goethe */
  const look = (n) => "Look at the " + num(n) + " lights. Each one is on the edge or the corner of something in front of you, and ";
  const LORE = {
    line: { see: (n) => look(n) + "they all fall on one line.", old: [
      ["The old straight track", "Alfred Watkins saw the hills of Herefordshire lined up like this one afternoon in 1921. He spent the rest of his life trying to prove that people had put things in lines on purpose, thousands of years ago, to find their way."],
      ["The dodman's line", "Alfred Watkins thought that lines like this were laid out by men who went about with a staff in each hand. He believed that the Long Man of Wilmington, on his hill in Sussex, is a picture of one of them."],
      ["The fairies' road", "In Ireland there were ways that belonged to the fairies, from one of their hills to the next. People took care never to build a house on one, because whoever lived there would have no peace."]] },
    circle: { see: (n) => look(n) + "they make a ring. The place in the middle is empty, and every one of them is the same distance from it.", old: [
      ["A ring with nothing in it", "A writer called John Michell once drew a ring like this on a map of England and Wales, more than a hundred miles across. There was an old oak growing in the middle of it."],
      ["The tenth time round", "There was a fairy ring near Alnwick that the children used to run round nine times. Nothing would make them do it a tenth."],
      ["The magician's circle", "A magician drew a circle on the floor and stood inside it before he called anything up. Whatever came couldn't get in, so long as he didn't step out."],
      ["What they heard at Brington", "In Northamptonshire they said that if you ran nine times round the fairies' ring at Brington, on the first night of the full moon, you'd hear them under the ground, laughing."]] },
    triangle: { see: () => look(3) + "they're all the same distance apart.", old: [
      ["The first figure", "Euclid was a Greek who wrote the most famous book there is about shapes, more than two thousand years ago. This is the first thing in it."],
      ["Where it had to stand", "The old books of magic have a triangle drawn on the floor, a little way outside the circle. It was for whatever was being called. It had to come and stand in there, where it could be seen."],
      ["The word that wastes away", "Abracadabra was written out in this shape, with one letter fewer on every line until there was only one left. People with a fever wore it round their necks. As the word got smaller, the fever was supposed to go."]] },
    almond: { see: () => "Look at the four lights. Each one is on the edge or the corner of something in front of you. Two of them are the middles of these circles, and the other two are the places where the circles cross.", old: [
      ["The almond", "The almond shape between them is called the vesica piscis, which is Latin for a fish's bladder. Painters used to put Christ inside it, as if he were coming through from the other side."],
      ["The lid of the Chalice Well", "This is on the lid of the Chalice Well at Glastonbury. Frederick Bligh Bond drew it, and he was the man who said that dead monks had told him where to dig in the abbey."],
      ["Two worlds and a door", "Some people say that one circle is this world and the other is the next one. The almond is the part that's in both."]] },
    star: { see: (n) => look(n) + (n === 5 ? "together they make every point of a star." : "together they make four points of a star. There's nothing at the fifth."), old: [
      ["The star with five points", "People scratched it on doors and cradles, to keep out whatever comes at night.", " On this one nothing's been left open.", " One of the points on this one is open. In the story of Faust that's how the Devil got in."],
      ["The endless knot", "Sir Gawain had it on his shield when he went to find the Green Knight. The English called it the endless knot, because the line goes round for ever and never comes to a stop.", "", " This one has a gap in it."]] }
  };
  /* the ones that js/veil-eye.js finds, and two more that come from spots. Milan: the masons met on 1 May 1392 to settle whether the cathedral should go up by the triangle or the square. Thom: Megalithic Sites in Britain, 1967. Thornborough: Jan Harding's work on the henges and Orion's Belt. Pacioli: De divina proportione, 1509, drawn by Leonardo. The Temple: 1 Kings 6 */
  Object.assign(LORE, {
    roof60: { see: () => "Look at the three lights. Two slopes meet at the top one, and if you carried them on down to the ground they'd make a triangle with three equal sides.", old: [
      ["By the triangle", "In 1392 the builders of Milan cathedral held a meeting about how high it should be. Some of them wanted to work it out with triangles, and some with squares. This is the triangle."],
      ["The first figure", "Euclid was a Greek who wrote the most famous book there is about shapes, more than two thousand years ago. This is the first thing in it."]] },
    roof90: { see: () => "Look at the light at the top, where two slopes meet. It's the corner of a square that's standing on its point, and the rest of the square is hidden in whatever is underneath.", old: [
      ["By the square", "In 1392 the builders of Milan cathedral held a meeting about how high it should be. Some of them wanted to work it out with triangles, and some with squares. This is the square."]] },
    roof108: { see: () => "Look at the light at the top, where two slopes meet. They lean the same way as the top of a shape with five equal sides, and if you join up the corners of that you get a star.", old: [
      ["The star in the roof", "People scratched this star on doors and cradles, to keep out whatever comes at night. This one is already in the shape of the roof."],
      ["The endless knot", "Sir Gawain had it on his shield when he went to find the Green Knight. The English called it the endless knot, because the line goes round for ever and never comes to a stop."]] },
    roof120: { see: () => "Look at the light at the top, where two slopes meet. Six corners like this one fit round a circle, and inside it you can draw a flower with six petals.", old: [
      ["The daisy wheel", "People scratched this flower beside doors and hearths and on the walls of barns, with a pair of compasses or the points of the sheep shears. It's thought that they did it to keep witches out."],
      ["The bees' shape", "Bees make their honeycomb with corners like this one. They do it in the dark, and nobody has shown them how."]] },
    roof135: { see: () => "Look at the light at the top, where two slopes meet. It's one corner of a shape with eight sides, and the rest of it is hidden.", old: [
      ["Eight sides", "Most of the old fonts in English churches have eight sides. God made the world in seven days, and the eighth was supposed to be the day when everything begins again."]] },
    roof36: { see: () => "Look at the light at the top, where two slopes come to a point. It's exactly as sharp as one point of a five-pointed star.", old: [
      ["One point of the star", "If somebody cut one point off a five-pointed star, this is what they'd have in their hand. It doesn't say what they did with the other four."]] },
    arch: { see: () => "Look at the light at the top of the arch. The two sides of it are parts of two circles, and each circle goes through the middle of the other.", old: [
      ["The masons' arch", "A mason drew it on the floor with a cord and a nail, and he never had to measure anything. Where the two circles cross they make the shape of an almond, and painters used to put Christ inside it."],
      ["Two worlds and a door", "Some people say that one circle is this world and the other is the next one. The doorway is the part that's in both."]] },
    round: { see: () => "Look at the light in the middle. The curve in front of you is part of a perfect circle, and that light is the middle of it.", old: [
      ["The nail and the cord", "To draw a big circle, a builder knocked in a nail and went round it with a piece of cord. This is where the nail would have been. Nearly everybody walks past without knowing that it's there."],
      ["The magician's circle", "A magician drew a circle on the floor and stood inside it before he called anything up. Whatever came couldn't get in, so long as he didn't step out."]] },
    eye: { see: (n, r) => "Look at the light. " + num(r.n)[0].toUpperCase() + num(r.n).slice(1) + " of the long edges in front of you are pointing straight at it, and they come at it from different sides.", old: [
      ["The place they all point to", "It moves when you do. Take three steps to one side, and everything here will point to a different place."],
      ["The eye", "Painters used to put a pin in the picture at this spot and stretch threads from it, so that every wall and floor would run to the same place. In a painting of the Last Supper it's usually Christ's head."]] },
    square: { see: () => "Look at the four lights. They're the corners of a perfect square.", old: [
      ["Four corners", "In the Bible the holiest room in the Temple was as long as it was wide, and as high as it was long. Nobody went in except the high priest, on one day in the year."]] },
    root: { see: () => "Look at the four lights. They make a shape that's a bit longer than a square. The long side is as long as a line drawn across the square from one corner to the other.", old: [
      ["The number that has no end", "If you try to work out how long the long side is, the number never comes to an end. The Greeks found that out, and they didn't like it. There's an old story that the man who told people was drowned."]] },
    gold: { see: () => "Look at the four lights. If you cut a square off this shape, the piece that's left is the same shape again, only smaller. You could go on doing it for ever.", old: [
      ["The divine proportion", "A friar called Luca Pacioli gave it that name, because it made him think of God. In 1509 he wrote a whole book about it, and Leonardo da Vinci did the drawings."]] },
    double: { see: () => "Look at the four lights. They make two squares side by side.", old: [
      ["The outer room", "In the Bible there's a room in the Temple that was this shape. It was the one before the holiest room of all, and the priests went in every day to see to the lamps."]] },
    belt: { see: () => "Look at the three lights. Each one is on something that stands out in front of you, and the middle one is exactly halfway between the other two.", old: [
      ["The three in the belt", "Three great rings of earth lie in a row like this at Thornborough in Yorkshire, and some people think that they were put there for the three stars in Orion's Belt."],
      ["The one in the middle", "Alfred Watkins used to look for a third thing between two others. If there was a stone or a pond or an old tree in the middle, he took it as a sign that an old track had gone that way."]] },
    thom: { see: () => "Look at the three lights. If you join them up you get a triangle. If one side was three steps long, the next would be four and the last would be five, and a triangle like that always has one perfectly square corner.", old: [
      ["Three, four, five", "Alexander Thom measured hundreds of stone circles, and he came to believe that the people who made them knew about this triangle, four thousand years ago. He thought that they marked it out on the grass with pegs before they put up a single stone."]] }
  });
  const NONE = [["It's keeping to itself", "None of the old shapes fits what's in front of you. Take a few steps to one side and try again."], ["Not from here", "There's nothing hidden here that we can find. Turn round a little way and try again."], ["Nothing answers", "No lines, no circles and no stars. Try it again with something in front of you that somebody built, such as a church or a gate."]];
  const was = {}, pick = (k, A) => { let i; do i = Math.floor(Math.random() * A.length); while (A.length > 1 && i === was[k]); was[k] = i; return A[i]; };
  const say_ = (r) => { const L = LORE[r.kind], n = r.on.length, o = pick(r.kind, L.old); return [o[0], L.see(n, r), o[1] + (o.length > 2 ? o[n === 5 ? 2 : 3] : "")]; }, none = () => pick("none", NONE);
  const odds = (r) => { const k = Math.round(r.odds * TIMES); return (r.faint ? "This is a faint one. " : "") + "We tried moving the lights about at random forty times, to see if a shape as good as this would turn up by accident. " + (k ? "It did " + (k === 1 ? "once" : k === 2 ? "twice" : num(k) + " times") + "." : "It never did."); };
  /* a made-up one of each kind, for trying the page out. Its points are found by the same search as a real one */
  function sample(kind, area) {
    const [x0, y0, x1, y1] = area, m = Math.min(x1 - x0, y1 - y0), x = (x0 + x1) / 2, y = (y0 + y1) / 2, R = Math.random, r = m * 0.4, t = R() * TAU, at = (n, k, q = r, X = x, Y = y) => Array.from({ length: n }, (_, i) => ({ x: X + q * Math.cos(t + (k ? k[i] : i / n) * TAU), y: Y + q * Math.sin(t + (k ? k[i] : i / n) * TAU) }));
    let P = kind === "line" ? [-0.46, -0.2, 0.08, 0.3, 0.47].map((k) => ({ x: x + k * m * 0.95 * Math.cos(0.3), y: y + k * m * 0.95 * Math.sin(0.3) })) : kind === "circle" ? at(6, [0, 0.13, 0.33, 0.5, 0.62, 0.84]) : kind === "triangle" ? at(3) : kind === "star" ? at(5) : kind === "belt" ? [-0.4, 0, 0.4].map((k) => ({ x: x + k * m * 0.9, y: y + k * m * 0.25 })) : kind === "thom" ? [{ x: x - m * 0.2, y: y + m * 0.15 }, { x: x + m * 0.2, y: y + m * 0.15 }, { x: x - m * 0.2, y: y - m * 0.15 }] : kind === "almond" ? [{ x: x - r * 0.45, y }, { x: x + r * 0.45, y }, { x, y: y - r * 0.9 * 0.8660254 }, { x, y: y + r * 0.9 * 0.8660254 }] : [];
    if (BUILT.test(kind)) { const g = (a, b) => ({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], t: ((Math.atan2(b[1] - a[1], b[0] - a[0]) % Math.PI) + Math.PI) % Math.PI, len: hyp(b[0] - a[0], b[1] - a[1]), w: 1 }), E = { m, segs: [], arcs: [] }, A = +kind.replace(/\D/g, "") * Math.PI / 360, s = m * 0.4, p = [x, y - m * 0.35], go = (o, l, t) => [o[0] + l * Math.cos(t), o[1] + l * Math.sin(t)], q = { square: 1, root: Math.SQRT2, gold: 1.618, double: 2 }[kind], w = q ? Math.min(m * 0.5, m * 0.8 / q) : 0, o = [x - w / 2, y - w * (q || 0) / 2];
      if (A) E.segs = [g(p, go(p, s, Math.PI / 2 + A)), g(p, go(p, s, Math.PI / 2 - A))]; else if (kind === "arch") E.arcs = [-0.5, 0.5].map((k) => ({ x: x + k * s, y: y + s * 0.3, r: s, from: 0, span: 1, v: 0.1 })); else if (kind === "round") E.arcs = [{ x, y, r: s, from: -Math.PI, span: 3.1, v: 0.5 }]; else if (kind === "eye") E.segs = [0.3, 1.2, 2.2, 2.9, 3.6, 4.5, 5.6].map((t) => g(go([x, y], s * 0.65, t), go([x, y], s * 1.15, t))); else E.segs = [g(o, [o[0] + w, o[1]]), g(o, [o[0], o[1] + w * q]), g([o[0] + w, o[1]], [o[0] + w, o[1] + w * q])];
      const b = window.Eye.find(E, area)[kind]; return { P: b ? b.on : [], r: b && Object.assign(b, { odds: 0.025 }) }; }
    const r_ = kind === "none" ? null : find(P, area)[kind], on = P; for (let i = 0; i < 60 && P.length < on.length + 9; i++) { const q = { x: x0 + R() * (x1 - x0), y: y0 + R() * (y1 - y0) }; if (P.every((p) => hyp(p.x - q.x, p.y - q.y) > m * 0.1)) P = P.concat([q]); }
    return { P, r: r_ && Object.assign(r_, { odds: 0.025 }) };
  }
  return { sample, points, thin, find, judge, odds, say: say_, none, lore: LORE };
})();
