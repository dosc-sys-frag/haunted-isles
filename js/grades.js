/* The Haunted Isles: what it is like, and how much nerve it takes. Drawn, so there is nothing to load. */
window.Grades = (function () {
  "use strict";
  const TEMPER = ["", "Keeps to itself", "Wants company", "Plays tricks", "Follows you", "Means you harm"];
  const NERVE = ["Private. Leave it be", "Easy to visit", "Bring a friend", "Be gone by dark", "Don't go alone", "Think again"];
  let uid = 0;
  const HOOD = "M18 100C16 74 20 60 27 50C24 28 36 12 50 11C64 12 76 28 73 50C80 60 84 74 82 100Z";
  const VOID = "M50 21C39 21 32 33 33 47C34 62 42 72 50 72C58 72 66 62 67 47C68 33 61 21 50 21Z";
  function face(t) {
    const id = "gf" + ++uid;
    const eyes = {
      1: '<g class="gr-e" stroke="#7fa9a4" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M38 47q4 3.4 8 .4"/><path d="M54 47.4q4 3 8-.4"/></g>',
      2: '<g class="gr-e gr-blink"><path d="M37.6 46.4q4.6-4.6 9.2-.6q-4.4 3.6-9.2.6Z" fill="#a9cfc9" opacity=".85"/><path d="M62.4 46.4q-4.6-4.6-9.2-.6q4.4 3.6 9.2.6Z" fill="#a9cfc9" opacity=".85"/></g><linearGradient id="' + id + 'h" gradientUnits="userSpaceOnUse" x1="0" y1="61" x2="0" y2="101"><stop offset="0" stop-color="#7d8077"/><stop offset=".45" stop-color="#5a5f57"/><stop offset="1" stop-color="#1d2421"/></linearGradient><g class="gr-reach" fill="url(#' + id + 'h)" stroke="#070a09" stroke-width=".9"><path d="M62 101C61 92 62 88 60 82C57.6 79 55.4 76.6 56.6 75.6C58.4 74.6 60.6 78 62.4 79.4L60.6 67C60.4 64.4 63 64 63.6 66.4L65.6 75.6L65.8 63.6C65.8 61 68.6 61 68.8 63.6L69.4 75.4L71.6 65C72.2 62.6 74.8 63.2 74.4 65.8L73 77L76.4 70C77.6 67.8 79.8 69 79 71.4C77.4 76.6 76.6 80.6 75.4 84.6C74 89 74.4 94 74.8 101Z"/></g>',
      3: '<g class="gr-e gr-blink"><path d="M36 44q5-6 10 1.5q-5-2.2-10-1.5Z" fill="#e8cf7a"/><path d="M64 44q-5-6-10 1.5q5-2.2 10-1.5Z" fill="#e8cf7a"/></g><path d="M37 55q13 13 26 0q-3 11-13 11.5q-10-.5-13-11.5Z" fill="#e8cf7a"/><path d="M41 57.6v5M45 59.6v5.8M50 60.4v6M55 59.6v5.8M59 57.6v5" stroke="#0a0d0c" stroke-width="1.1"/>',
      4: '<g class="gr-e gr-watch"><circle cx="42.6" cy="46" r="4.4" fill="#fff" opacity=".07"/><circle cx="57" cy="44.4" r="4.4" fill="#fff" opacity=".07"/><circle cx="42.6" cy="46" r="1.55" fill="#f4eeda"/><circle cx="57" cy="44.4" r="1.55" fill="#f4eeda"/></g>',
      5: '<g class="gr-e gr-burn"><path d="M37 41.4L46.4 46.6Q41.8 48.4 38.8 45.6Q37.2 43.8 37 41.4Z" fill="#c93722"/><path d="M63 41.4L53.6 46.6Q58.2 48.4 61.2 45.6Q62.8 43.8 63 41.4Z" fill="#c93722"/><circle cx="42.6" cy="45.6" r=".7" fill="#ffd9a0"/><circle cx="57.4" cy="45.6" r=".7" fill="#ffd9a0"/></g><path d="M36.6 53.4Q50 60.4 63.4 53.4Q62 66.6 50 70.4Q38 66.6 36.6 53.4Z" fill="#160302"/><g stroke="#cbbb9c" stroke-width=".95" stroke-linecap="round" fill="none"><path d="M38.4 54.6l.9 5M41 55.8l.6 6.4M43.6 56.8l.5 6M46.2 57.4l.2 7M48.8 57.7v5.6M51.4 57.7l-.1 7M54 57.3l-.3 5.6M56.6 56.6l-.6 6.8M59.2 55.6l-.7 5.4M61.6 54.5l-.8 4.6"/><path d="M42.4 66.6l.4-4M45 68.4l.2-5M47.6 69.6v-4.2M50.2 70v-5.4M52.8 69.4l-.1-4.4M55.4 68.2l-.3-4.8M57.8 66.4l-.5-3.6" opacity=".75"/></g>',
    }[t] || "";
    const glow = { 1: "#22403d", 2: "#2c5450", 3: "#4a4224", 4: "#4a4438", 5: "#5a150c" }[t];
    return '<svg class="gr-face gr-t' + t + '" viewBox="0 0 100 100" role="img" aria-label="' + TEMPER[t] + '"><defs><radialGradient id="' + id + '" cx=".5" cy=".46" r=".6"><stop offset="0" stop-color="' + glow + '"/><stop offset="1" stop-color="#090c0b" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#' + id + ')"/><g class="gr-body"' + (t === 4 ? ' data-near="1"' : "") + '><g' + (t === 4 ? ' transform="translate(-34 -16) scale(1.62) rotate(5 50 50)"' : t === 1 ? ' transform="rotate(-4 50 90) translate(0 5)"' : "") + '><path d="' + HOOD + '" fill="#0b0f0e" stroke="#2b3733" stroke-width="1"/><path d="M30 62q-6 14-6 38M70 62q6 14 6 38M43 78q-3 10-3 22M58 78q3 10 3 22" stroke="#1b2421" stroke-width="1.4" fill="none"/><path d="' + VOID + '" fill="#020303"/>' + eyes + "</g></g></svg>";
  }
  function candles(n) {
    if (!n) return '<svg class="gr-can" viewBox="0 0 120 100" role="img" aria-label="' + NERVE[0] + '"><path d="M42 92V34a18 18 0 0 1 36 0v58Z" fill="#0b0f0e" stroke="#4a554f" stroke-width="1.6"/><path d="M42 92h36" stroke="#4a554f" stroke-width="1.6"/><circle cx="71" cy="60" r="2" fill="#8a8574"/><path d="M50 40l20 34M70 40l-20 34" stroke="#7d3a2c" stroke-width="2.4" stroke-linecap="round"/></svg>';
    const H = [46, 58, 40, 52, 44], order = [4, 0, 3, 1, 2], out = new Set(order.slice(0, n - 1));
    let s = "";
    H.forEach((h, i) => {
      const x = 12 + i * 24, y = 94 - h, on = !out.has(i);
      s += '<g transform="translate(' + x + ' 0)">' + (on ? '<circle cx="0" cy="' + (y - 9) + '" r="15" fill="#e9a24a" opacity=".13"/>' : "") +
        '<path d="M-6 94V' + (y + 1) + 'q0-3 6-3t6 3V94Z" fill="' + (on ? "#cdbf9f" : "#4c4a42") + '"/><path d="M-6 ' + (y + 2) + 'v12q1.6 4 3 0v-7q1.4-2 2.4 1v14q1.6 3.6 3 0V' + (y + 3) + 'Z" fill="' + (on ? "#e8dcc0" : "#5b584e") + '"/><path d="M0 ' + (y - 1) + 'v-5" stroke="#1a1713" stroke-width="1.5"/>' +
        (on ? '<g class="gr-fl" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's;transform-origin:0 ' + (y - 4) + 'px"><path d="M0 ' + (y - 21) + "q6 9 3.6 14q-3.6 5-7.2 0q-2.4-5 3.6-14Z" + '" fill="#e58a35"/><path d="M0 ' + (y - 14) + "q3 5 1.6 8q-1.6 2-3.2 0q-1.4-3 1.6-8Z" + '" fill="#fff0c4"/></g>' :
          '<path class="gr-sm" style="animation-delay:-' + (i * 0.9).toFixed(1) + 's" d="M0 ' + (y - 6) + "q-5-6 0-11t0-11t2-9" + '" fill="none" stroke="#8b918c" stroke-width="1.3" stroke-linecap="round"/>') + "</g>";
    });
    return '<svg class="gr-can" viewBox="0 0 120 100" role="img" aria-label="' + NERVE[n] + '">' + s + '<path d="M0 94.5h120" stroke="#2b3733" stroke-width="1"/></svg>';
  }
  /* on a place's page: one slim line under the opening, and who saw it further down */
  function strip(g, esc) { return !g || !g[0] ? "" : '<div class="gr-strip">' + (g[2] ? face(g[2]) + "<b>" + TEMPER[g[2]] + "</b>" : "") + candles(g[3]) + "<b>" + esc(NERVE[g[3]]) + "</b></div>"; }
  /* "Last seen" is only shown when there is a when to show. The files also say "No single date", "Only in the story" and "Never", which are notes for whoever writes them and mean nothing to a reader (James, 24 December) */
  const when = (g) => { const at = /^(No single date|Only in the story|Never)$/.test(g[0]) ? "" : g[0], by = g[0] === "Never" || (!at && g[1] === "Nobody living") ? "" : g[1]; /* "Never" means there is no ghost story, so nobody is named as having seen one (James, 25 December) */ return [["Last seen", at], ["Seen by", by]].filter((x) => x[1]); };
  function facts(g, esc) { const L = g && g[0] ? when(g) : []; return L.length ? '<dl class="gr-dl">' + L.map((x) => "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>").join("") + "</dl>" : ""; }
  function panel(g, esc) {
    if (!g || !g[0]) return "";
    const tiles = (g[2] ? '<div class="gr-tile gr-h' + g[2] + '">' + face(g[2]) + "<b>" + TEMPER[g[2]] + "</b></div>" : "") + '<div class="gr-tile gr-n' + g[3] + '">' + candles(g[3]) + "<b>" + esc(NERVE[g[3]]) + "</b></div>";
    return '<div class="gr">' + '<div class="gr-tiles">' + tiles + '</div>' + facts(g, esc) + "</div>";
  }
  return { strip, facts, when, panel, face, candles, TEMPER, NERVE };
})();
