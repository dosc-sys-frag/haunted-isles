/* The Japanese pages (ja/, made by tools/ja.py). This comes before every other script on them, and on no English page at all, so the English scripts don't know that it's here.
   They go on writing English. Whatever they write is turned into Japanese before it's drawn: the words on the page, the labels, and the words on a canvas. The Japanese is in content/ja/words.json, which comes as ja/words.js (the map) and ja/words-veil.js (Second sight). {1} in it is the first {} of the English, {1:1.609} is that number times 1.609, for miles into kilometres.
   A script that reads back what it wrote gets its own English, so nothing that compares the two goes round for ever.
   Ja.missing() in the console lists the English that's had no Japanese yet. ADDING.md, "The Japanese pages" */
(function () {
  "use strict";
  const D = window.JA, W = D.w, LAT = /[A-Za-z]/, KANA = /[\u3040-\u30ff\u4e00-\u9fff]/, seen = new Map(), miss = new Set();
  const MON = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12, jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sept: 9, sep: 9, oct: 10, nov: 11, dec: 12 }, M = "(" + Object.keys(MON).join("|") + ")", C = { "1st": 1, first: 1 };
  /* dates and times, which come in too many shapes to list */
  const DAY = { mon: "月", tue: "火", wed: "水", thu: "木", fri: "金", sat: "土", sun: "日" }, WD = "(?:(mon|tue|wed|thu|fri|sat|sun)(?:day|sday|nesday|rsday|urday)?,? )", CLK = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11 };
  const WHEN = [
    [new RegExp("^" + WD + "(\\d{1,2}) " + M + "(?: (\\d{4}))?$", "i"), (a) => (a[4] ? a[4] + "年" : "") + MON[a[3].toLowerCase()] + "月" + a[2] + "日（" + DAY[a[1].toLowerCase()] + "）"],
    [new RegExp("^(" + Object.keys(CLK).join("|") + ") (tomorrow morning|in the morning|tomorrow afternoon|this afternoon|tomorrow night|tonight)$"), (a) => ({ "tomorrow morning": "明日の朝", "in the morning": "朝", "tomorrow afternoon": "明日の午後", "this afternoon": "今日の午後", "tomorrow night": "明日の夜", tonight: "今夜" })[a[2]] + CLK[a[1]] + "時"],
    [/^([^A-Za-z]+) to ([^A-Za-z]+)$/, (a) => (/\d$/.test(a[1]) ? null : a[1] + "から" + a[2] + "へ")],   /* a trip with no name goes by its first stop and its last */
    [/^(\d{1,2}[.:]\d\d ?[ap]m) at (.+)$/i, (a) => tr(a[1]) + "（" + tr(a[2]) + "）"], [/^\d+ [a-z ]+(?:, \d+ [a-z ]+)+$/, (a) => a[0].split(", ").map(tr).join("、")],
    [/^midnight$/, () => "真夜中"], [/^midday$/, () => "正午"],
    [new RegExp("^(\\d{1,2})(?:st|nd|rd|th)? " + M + "(?: (\\d{4}))?$", "i"), (a) => (a[3] ? a[3] + "年" : "") + MON[a[2].toLowerCase()] + "月" + a[1] + "日"],
    [new RegExp("^" + M + " (\\d{4})$", "i"), (a) => a[2] + "年" + MON[a[1].toLowerCase()] + "月"],
    [/^(\d{1,2})[.:](\d\d) ?(am|pm)$/i, (a) => (/a/i.test(a[3]) ? "午前" : "午後") + (a[1] % 12) + "時" + +a[2] + "分"],
    [/^(\d{1,2})[.:](\d\d)$/, (a) => +a[1] + "時" + +a[2] + "分"],
    [/^(\d{1,2}) ?(am|pm)$/i, (a) => (/a/i.test(a[2]) ? "午前" : "午後") + (a[1] % 12) + "時"],
    [/^(\d+)s$/, (a) => a[1] + "年代"], [/^(\d+) BC$/, (a) => "紀元前" + a[1] + "年"], [/^AD (\d+)$/, (a) => "西暦" + a[1] + "年"],
    [/^(.+?) to now$/, (a) => tr(a[1]) + "から現在まで"], [/^(\d+s?) to (\d+s?)$/, (a) => year(a[1]) + "から" + year(a[2])],
  ], year = (y) => (/s$/.test(y) ? y.slice(0, -1) + "年代" : y + "年");
  /* the ones with something filled in, longest first, so that the fullest of them wins */
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const COUNT = /^\{\} (favourite|trip|scanned ghost|diary note|portal|spirit guide|stop|place|mile|yard|feet|metre)s?$/;   /* only ever after a number */
  const P = Object.keys(W).filter((k) => k.includes("{}")).sort((a, b) => b.length - a.length).map((k) => { const bits = k.split("{}"); return { n: bits.slice().sort((a, b) => b.length - a.length)[0], re: new RegExp("^" + bits.map(esc).join(COUNT.test(k) ? "([\\d.,]+)" : "([\\s\\S]+?)") + "$"), to: W[k] }; });
  /* the spirit guide is "he" in the scripts, and turns into "it" or "she" on the way to the page (js/veil-pet.js). Japanese has none of the three, so they're all one here */
  const WHO = "(?:he|she|it|him|her|his|its|himself|herself|itself)", HIM = /\b(?:he|him|his|himself|she|her|it|its)\b/i, ANY = new RegExp("\\b" + WHO + "\\b", "gi"), flat = (s) => s.replace(/[\u2019']/g, "'").replace(ANY, "@").toLowerCase(); let G = null;
  const guide = () => { G = { one: new Map(), many: [] }; for (const k of Object.keys(W)) if (HIM.test(k)) { if (!k.includes("{}")) G.one.set(flat(k), W[k]); else G.many.push([k.length, new RegExp("^" + flat(k).split("{}").map(esc).join("([\\s\\S]+?)") + "$"), new RegExp("^" + k.split("{}").map((b) => esc(b).replace(/[\u2019']/g, "[\u2019']").replace(ANY, WHO)).join("([\\s\\S]+?)") + "$", "i"), W[k]]); } G.many.sort((a, b) => b[0] - a[0]); };
  const num = (x, by) => { const v = parseFloat(String(x).replace(/,/g, "")); if (isNaN(v)) return tr(x); const n = v * by; return n < 3 && by > 1 ? String(Math.round(n * 10) / 10) : n > 100 && by < 1 ? String(Math.round(n / 10) * 10) : String(Math.round(n)); };
  function find(s) {
    if (Object.prototype.hasOwnProperty.call(W, s)) return W[s];
    const q = s.replace(/\u2019/g, "'"); if (q !== s && Object.prototype.hasOwnProperty.call(W, q)) return W[q]; const q2 = s.replace(/'/g, "\u2019"); if (q2 !== s && Object.prototype.hasOwnProperty.call(W, q2)) return W[q2];
    for (const [re, f] of WHEN) { const a = re.exec(s); if (a) { const t = f(a); if (t) return t; } }
    if (s.includes(" \u00b7 ")) { const L = s.split(" \u00b7 ").map((x) => [x, tr(x)]); if (L.some((x) => x[0] !== x[1]) && L.every((x) => x[0] !== x[1] || !/[a-z]{2}/.test(x[0]) || KANA.test(x[0]))) return L.map((x) => x[1]).join(" \u30fb "); }   /* a row of small facts */
    if (/^[A-Z][a-z -]+, [a-z -]+$/.test(s)) { const L = s.split(", "); if (L.every((x) => Object.prototype.hasOwnProperty.call(W, x))) return L.map((x) => W[x]).join("、"); }   /* how a ghost moves, and how it behaves */
    for (const p of P) { if (!s.includes(p.n)) continue; const a = p.re.exec(s); if (a) return fill(p.to, a); }
    if (/\b(she|it|her|its|herself|itself)\b/i.test(s)) { if (!G) guide(); const f = flat(s); if (G.one.has(f)) return G.one.get(f); for (const g of G.many) { if (!g[1].test(f)) continue; const a = g[2].exec(s); if (a) return fill(g[3], a); } }
    return null;
  }
  const fill = (t, a) => t.replace(/\{(\d)(?::([\d.]+))?\}/g, (_, n, by) => (by ? num(a[n], +by) : tr(a[n])));
  function tr(v) {
    if (typeof v !== "string" || !LAT.test(v)) return v; let t = seen.get(v); if (t !== undefined) return t;
    const s = v.replace(/\s+/g, " ").trim(); t = find(s); if (t === s) t = v;
    if (t === null) { if (/[a-z]{2}/.test(s) && s.length > 2) miss.add(s); t = v; } else if (/^\s/.test(v) && !/^[\u3000-\u9fff]/.test(t)) t = " " + t;
    if (seen.size > 6000) seen.clear(); seen.set(v, t); return t;
  }
  /* ---------- the page ---------- */
  const WAS = new WeakMap(), NP = Node.prototype, TC = Object.getOwnPropertyDescriptor(NP, "textContent"), CD = Object.getOwnPropertyDescriptor(CharacterData.prototype, "data"), SKIP = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/, ATT = ["aria-label", "title", "placeholder", "alt"];
  const one = (n) => { const p = n.parentNode; if (p && SKIP.test(p.nodeName)) return; if (p && p.closest && p.closest("[data-en]")) return; const v = CD.get.call(n); if (!LAT.test(v)) return; const t = tr(v); if (t !== v) { WAS.set(n, [v, t]); CD.set.call(n, t); } };
  const mark = (e) => { for (const a of ATT) if (e.hasAttribute(a)) { const v = e.getAttribute(a), t = tr(v); if (t !== v) e.setAttribute(a, t); } };
  const all = (r) => { if (r.nodeType === 3) return one(r); if (r.nodeType !== 1 && r.nodeType !== 11) return; if (SKIP.test(r.nodeName)) return; if (r.nodeType === 1) mark(r); const w = document.createTreeWalker(r, 5); let n; while ((n = w.nextNode())) n.nodeType === 3 ? one(n) : mark(n); };
  new MutationObserver((L) => { for (const m of L) { if (m.type === "childList") m.addedNodes.forEach(all); else if (m.type === "characterData") one(m.target); else { const v = m.target.getAttribute(m.attributeName), t = v && tr(v); if (v && t !== v) m.target.setAttribute(m.attributeName, t); } } }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATT });
  const back = (n) => { const w = WAS.get(n), v = CD.get.call(n); return w && w[1] === v ? w[0] : v; };
  Object.defineProperty(NP, "textContent", { configurable: true, enumerable: true,
    get() { const s = TC.get.call(this); if (!s || !KANA.test(s)) return s; if (this.nodeType === 3) return back(this); let o = "", n; const w = document.createTreeWalker(this, 4); while ((n = w.nextNode())) o += back(n); return o; },
    set(v) { if (typeof v !== "string" || !LAT.test(v) || SKIP.test(this.nodeName)) { TC.set.call(this, v); return; } const t = tr(v); TC.set.call(this, t); if (t !== v) { const n = this.nodeType === 3 ? this : this.firstChild; if (n) WAS.set(n, [v, t]); } } });
  /* ---------- words on a canvas. A Japanese line has no spaces to break at, so the scripts that fit words into a width by themselves ask Ja.lines ---------- */
  for (const C2 of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) if (C2) for (const k of ["fillText", "strokeText", "measureText"]) { const f = C2.prototype[k]; C2.prototype[k] = function (t, ...a) { return f.call(this, tr(String(t)), ...a); }; }
  /* ---------- what's fetched: the Japanese copy of a file, where there is one ---------- */
  const F = D.f, ONLY = D.only, get = window.fetch, file = (u) => { try { const x = new URL(u, document.baseURI); return x.origin === location.origin ? x.pathname.slice(1) : ""; } catch (e) { return ""; } };
  window.fetch = function (u, o) {
    if (typeof u !== "string") return get.call(window, u, o); const p = file(u); if (F[p]) return get.call(window, "/ja/" + p + "?v=" + F[p], o);
    if (!/^data\/(near|more)\//.test(p)) return get.call(window, u, o);
    /* a story that's only in English so far says so, in Japanese, before it begins */
    return get.call(window, u, o).then(async (r) => { if (!r.ok) return r; const j = await r.json(), say = (x) => { if (x && typeof x.story === "string" && !KANA.test(x.story)) x.story = ONLY + "\n\n" + x.story; }; if (/^data\/more\//.test(p)) say(j); else Object.values(j).forEach(say); return new Response(JSON.stringify(j), { headers: { "content-type": "application/json" } }); });
  };
  /* ---------- where the links go. The pages have <base href="/">, as a place's own page does, so that one copy of everything else serves both ---------- */
  const T = D.t, twin = (p) => { p = p.replace(/^\//, ""); if (!p) p = "index.html"; if (p.startsWith("ja/")) return ""; if (/^themes\/[\w-]+\/(index\.html)?$/.test(p)) return T.includes("themes/" + p.split("/")[1] + "/") ? "/ja/themes/" + p.split("/")[1] + "/" : ""; if (/^places\/[\w-]+\/(index\.html)?$/.test(p)) return T.includes(p.split("/")[1]) ? "/ja/places/" + p.split("/")[1] + "/" : ""; return p === "places.html" || p === "places/" ? "/ja/places/" : T.includes(p) ? "/ja/" + p : ""; };
  addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (!a || a.dataset.lang) return; const h = a.getAttribute("href"); if (h[0] === "#") { a.setAttribute("href", location.pathname + location.search + h); return; } const u = new URL(a.href, document.baseURI); if (u.origin !== location.origin) return; const t = twin(u.pathname); if (t) a.setAttribute("href", t + u.search + u.hash); }, true);
  for (const k of ["pushState", "replaceState"]) { const f = history[k]; history[k] = function (s, t, u) { if (typeof u === "string") { if (u === "" || u[0] === "#") u = location.pathname + location.search + u; else if (u[0] === "?") u = location.pathname + u; } return u === undefined ? f.call(history, s, t) : f.call(history, s, t, u); }; }
  /* in a list by name, the ones that are in Japanese come first */
  { const f = String.prototype.localeCompare; String.prototype.localeCompare = function (b, ...a) { const x = KANA.test(this), y = KANA.test(b); return x !== y ? (x ? -1 : 1) : f.call(this, b, ...a); }; }
  /* anybody who's here stays in Japanese as they go round, until they say otherwise (the lines at the head of every page, tools/ja.py) */
  try { sessionStorage.setItem("hi-ja", "1"); } catch (e) { /* no storage */ }
  window.Ja = { tr, twin, missing: () => [...miss] };
})();
