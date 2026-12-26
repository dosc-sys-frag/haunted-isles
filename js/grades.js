/* The Haunted Isles: what it is like, what the place is like, and when it was last seen. Drawn, so there is nothing to load. */
window.Grades = (function () {
  "use strict";
  const TEMPER = ["", "Keeps to itself", "Wants company", "Plays tricks", "Follows you", "Means you harm"];
  const PLACE = ["Private. Look from outside", "Open to everyone", "Ticket or tour", "Stay the night", "A long way from anybody", "Dangerous ground"];
  let uid = 0;
  const HOOD = "M18 100C16 74 20 60 27 50C24 28 36 12 50 11C64 12 76 28 73 50C80 60 84 74 82 100Z";
  const VOID = "M50 21C39 21 32 33 33 47C34 62 42 72 50 72C58 72 66 62 67 47C68 33 61 21 50 21Z";
  function face(t) {
    const id = "gf" + ++uid;
    const eyes = {
      /* eyes shut, then it looks to one side, sees you, shuts them again and sinks down out of the way */
      1: '<g class="gr-shut" stroke="#8fbab4" stroke-width="2" fill="none" stroke-linecap="round"><path d="M36.6 46.6q4.800 3.800 9.600 .4"/><path d="M53.8 47q4.800 3.400 9.600-.4"/></g><g class="gr-peek"><path d="M36.200 46.800q5-6.200 10.400-.2q-5.200 4.600-10.400 .2Z" fill="#c4e4de"/><path d="M53.400 46.600q5.400-6 10.400 .2q-5.200 4.400-10.400-.2Z" fill="#c4e4de"/><g class="gr-look" fill="#04100e"><circle cx="41.400" cy="46.200" r="2"/><circle cx="58.600" cy="46.200" r="2"/></g></g>',
      2: '<g class="gr-e gr-blink"><path d="M37.6 46.4q4.6-4.6 9.2-.6q-4.4 3.6-9.2.6Z" fill="#a9cfc9" opacity=".85"/><path d="M62.4 46.4q-4.6-4.6-9.2-.6q4.4 3.6 9.2.6Z" fill="#a9cfc9" opacity=".85"/></g><linearGradient id="' + id + 'h" gradientUnits="userSpaceOnUse" x1="0" y1="61" x2="0" y2="101"><stop offset="0" stop-color="#7d8077"/><stop offset=".45" stop-color="#5a5f57"/><stop offset="1" stop-color="#1d2421"/></linearGradient><g class="gr-reach" fill="url(#' + id + 'h)" stroke="#070a09" stroke-width=".9"><path d="M62 101C61 92 62 88 60 82C57.6 79 55.4 76.6 56.6 75.6C58.4 74.6 60.6 78 62.4 79.4L60.6 67C60.4 64.4 63 64 63.6 66.4L65.6 75.6L65.8 63.6C65.8 61 68.6 61 68.8 63.6L69.4 75.4L71.6 65C72.2 62.6 74.8 63.2 74.4 65.8L73 77L76.4 70C77.6 67.8 79.8 69 79 71.4C77.4 76.6 76.6 80.6 75.4 84.6C74 89 74.4 94 74.8 101Z"/></g>',
      3: '<g class="gr-e gr-blink"><path d="M36 44q5-6 10 1.5q-5-2.2-10-1.5Z" fill="#e8cf7a"/><path d="M64 44q-5-6-10 1.5q5-2.2 10-1.5Z" fill="#e8cf7a"/></g><path d="M37 55q13 13 26 0q-3 11-13 11.5q-10-.5-13-11.5Z" fill="#e8cf7a"/><path d="M41 57.6v5M45 59.6v5.8M50 60.4v6M55 59.6v5.8M59 57.6v5" stroke="#0a0d0c" stroke-width="1.1"/>',
      4: '<g class="gr-e gr-watch"><circle cx="42.6" cy="46" r="4.4" fill="#fff" opacity=".07"/><circle cx="57" cy="44.4" r="4.4" fill="#fff" opacity=".07"/><circle cx="42.6" cy="46" r="1.55" fill="#f4eeda"/><circle cx="57" cy="44.4" r="1.55" fill="#f4eeda"/></g>',
      5: '<g class="gr-e gr-burn"><path d="M37 41.4L46.4 46.6Q41.8 48.4 38.8 45.6Q37.2 43.8 37 41.4Z" fill="#c93722"/><path d="M63 41.4L53.6 46.6Q58.2 48.4 61.2 45.6Q62.8 43.8 63 41.4Z" fill="#c93722"/><circle cx="42.6" cy="45.6" r=".7" fill="#ffd9a0"/><circle cx="57.4" cy="45.6" r=".7" fill="#ffd9a0"/></g><path d="M36.6 53.4Q50 60.4 63.4 53.4Q62 66.6 50 70.4Q38 66.6 36.6 53.4Z" fill="#160302"/><g stroke="#cbbb9c" stroke-width=".95" stroke-linecap="round" fill="none"><path d="M38.4 54.6l.9 5M41 55.8l.6 6.4M43.6 56.8l.5 6M46.2 57.4l.2 7M48.8 57.7v5.6M51.4 57.7l-.1 7M54 57.3l-.3 5.6M56.6 56.6l-.6 6.8M59.2 55.6l-.7 5.4M61.6 54.5l-.8 4.6"/><path d="M42.4 66.6l.4-4M45 68.4l.2-5M47.6 69.6v-4.2M50.2 70v-5.4M52.8 69.4l-.1-4.4M55.4 68.2l-.3-4.8M57.8 66.4l-.5-3.6" opacity=".75"/></g>',
    }[t] || "";
    const glow = { 1: "#22403d", 2: "#2c5450", 3: "#4a4224", 4: "#4a4438", 5: "#5a150c" }[t];
    return '<svg class="gr-face gr-t' + t + '" viewBox="0 0 100 100" role="img" aria-label="' + TEMPER[t] + '"><defs><radialGradient id="' + id + '" cx=".5" cy=".46" r=".6"><stop offset="0" stop-color="' + glow + '"/><stop offset="1" stop-color="#090c0b" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#' + id + ')"/><g class="gr-body"' + (t === 4 ? ' data-near="1"' : "") + '><g' + (t === 4 ? ' transform="translate(-34 -16) scale(1.62) rotate(5 50 50)"' : t === 1 ? ' transform="rotate(-4 50 90) translate(0 5)"' : "") + '><path d="' + HOOD + '" fill="#0b0f0e" stroke="#2b3733" stroke-width="1"/><path d="M30 62q-6 14-6 38M70 62q6 14 6 38M43 78q-3 10-3 22M58 78q3 10 3 22" stroke="#1b2421" stroke-width="1.4" fill="none"/><path d="' + VOID + '" fill="#020303"/>' + eyes + "</g></g></svg>";
  }
  /* what the place itself is like to visit, from its visiting note and never from how frightening the story is (James, 26 December) */
  function pic(n) {
    const id = "gp" + ++uid, W = "#c9a56a", L = "#8d978f", D = "#0b100f";
    const moon = '<circle cx="76" cy="22" r="7" fill="#dfe6da"/><circle cx="76" cy="22" r="13" fill="#dfe6da" opacity=".1"/>';
    const bars = (x, w, k) => { let s = ""; for (let i = 0; i <= k; i++) s += "M" + (x + (w * i) / k).toFixed(1) + " " + (42 - Math.sin((i / k) * Math.PI) * 9).toFixed(1) + "V82"; return s; };
    const posts = '<path d="M14 88V36h9v52ZM77 88V36h9v52Z" fill="#59625b"/><path d="M12 36l6.5-8L25 36ZM75 36l6.5-8L88 36Z" fill="#7b857c"/>';
    const art = [
      /* a locked gate */
      posts + '<path d="' + bars(27, 46, 8) + '" stroke="' + L + '" stroke-width="2.4" fill="none"/><path d="M25 48h50M25 76h50" stroke="' + L + '" stroke-width="3"/><path d="M44 58v-5a6 6 0 0 1 12 0v5" fill="none" stroke="#e0b566" stroke-width="3"/><rect x="40" y="57" width="20" height="16" rx="2.5" fill="#d9a347"/><path d="M50 62.500v5" stroke="#2b1c08" stroke-width="3.200" stroke-linecap="round"/>',
      /* an open gate, and the path going in */
      '<path d="M38 90L47 50h6L62 90Z" fill="' + W + '" opacity=".75"/><path d="M0 52q26-9 50-3t50-2v7H0Z" fill="#1d2b26"/>' + posts + '<path d="M23 44L36 52V94L23 80ZM77 44L64 52V94L77 80Z" fill="none" stroke="' + L + '" stroke-width="2.600" stroke-linejoin="round"/><path d="M27.300 46.700V84.700M31.700 49.400V89.400M72.700 46.700V84.700M68.300 49.400V89.400M23 58l13 9M77 58l-13 9" stroke="' + L + '" stroke-width="2"/>',
      /* a ticket */
      '<g transform="rotate(-12 50 52)"><path d="M12 34h76v11a7 7 0 0 0 0 14v11H12V59a7 7 0 0 0 0-14Z" fill="#d9c08c"/><path d="M12 34h76v4H12ZM12 66h76v4H12Z" fill="#a98a50"/><path d="M66 40v24" stroke="#6d5527" stroke-width="2" stroke-dasharray="3 3"/><path d="M39 42q8 0 8 9v11q-2.700-3-5.300 0q-2.700 3-5.400 0q-2.600-3-5.300 0V51q0-9 8-9Z" fill="#33270f"/><circle cx="36.400" cy="50" r="1.500" fill="#d9c08c"/><circle cx="42" cy="50" r="1.500" fill="#d9c08c"/><path d="M73 46v12M78 46v12" stroke="#6d5527" stroke-width="2.200"/></g>',
      /* one lit window, and somebody's bed */
      '<circle cx="50" cy="50" r="42" fill="#e9a24a" opacity=".12"/><path d="M24 90V42q0-24 26-24t26 24V90Z" fill="#4d554f"/><path d="M30 84V43q0-19 20-19t20 19V84Z" fill="#f0b055"/><path d="M30 62q9-10 12-37l-3 1Q30 30 30 43ZM70 62q-9-10-12-37l3 1q9 4 9 17Z" fill="#8a3c26"/><path d="M34 84V66h4v6h28v12Z" fill="#6d3f1c"/><path d="M39 72q0-5 5-5h6v5Z" fill="#fff0cf"/><path d="M50 24v43M30 48h40" stroke="#4d554f" stroke-width="2.600"/><path d="M20 84h60v7H20Z" fill="#7b857c"/>',
      /* a path going over a hill */
      moon + '<path d="M0 62Q22 40 44 48T100 40V96H0Z" fill="#22332d"/><path d="M0 80Q30 50 58 52T100 66V96H0Z" fill="#34493f"/><path d="M34 96Q58 84 44 74T56 60T57 52.200L59.600 52.200Q62 58 54 66T56 78T56 96Z" fill="' + W + '"/><path d="M24 64v-9M20.500 59l3.500-7 3.500 7Z" stroke="#17231f" stroke-width="1.600" fill="#17231f"/>',
      /* the edge of a cliff, and what has come off it */
      moon + '<path d="M0 40h50l5 5-6 9 5 8-8 10 4 9-6 15H0Z" fill="#6c746b"/><path d="M0 40h50l5 5-6 2-10-1-12 2-12-2-15 1Z" fill="#8fa08b"/><path d="M14 56l12 4-4 12M34 58l-6 14 8 8" stroke="#434a44" stroke-width="2" fill="none"/><path d="M60 58l7-2 3 6-6 4ZM68 72l5 1-1 6-5-1ZM59 77l4 2-2 4-4-2Z" fill="#8a9188"/><path d="M44 90q7-5 14 0t14 0 14 0 14 0V100H40Z" fill="#3c6562"/><path d="M50 40l-2-13M42 40l-1-13M34 40l-1-13M30 31l22-1" stroke="' + W + '" stroke-width="2.400" stroke-linecap="round"/>',
    ][n];
    return '<svg class="gr-pic" viewBox="0 0 100 100" role="img" aria-label="' + PLACE[n] + '"><defs><radialGradient id="' + id + '" cx=".5" cy=".5" r=".62"><stop offset="0" stop-color="#26332f"/><stop offset="1" stop-color="#090c0b" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#' + id + ')"/>' + art + "</svg>";
  }
  /* "Last seen in the 1970s", or "People still report it" by itself. Whatever the file adds after a comma stays lower down. Nothing at all where there is no date. */
  function seen(g) {
    const t = g[0]; if (!t || /^(No single date|Only in the story|Never|Nobody )/.test(t)) return "";
    if (/^(.*, or some time before it)$/.test(t)) return "Last seen in or before " + t.replace(/^In | *, or some.*/g, "");
    if (/^Every /.test(t)) return t;
    const s = t.split(",")[0];
    if (/\b(still|every|always)\b/i.test(s)) return s;
    if (/^([A-Z][a-z]+ )?\d{4}$/.test(s) && !/^(About|Midsummer|In|Before)/.test(s)) return "Last seen in " + s;
    return "Last seen " + (/^(January|February|March|April|May|June|July|August|September|October|November|December|Midsummer|Boxing|\d)/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
  }
  /* on a place's page: two lines under the opening, and who saw it further down */
  function strip(g, esc) { if (!g || !g[0]) return ""; const s = seen(g); return '<div class="gr-strip"><div>' + (g[2] ? face(g[2]) : "") + "<span>" + (g[2] ? "<b>" + TEMPER[g[2]] + "</b>" : "") + (s ? "<small>" + esc(s) + "</small>" : "") + "</span></div><div>" + pic(g[3]) + "<span><b>" + esc(PLACE[g[3]]) + "</b></span></div></div>"; }
  /* "Last seen" is only shown when there is a when to show. The files also say "No single date", "Only in the story" and "Never", which are notes for whoever writes them and mean nothing to a reader (James, 24 December) */
  const when = (g) => { const at = /^(No single date|Only in the story|Never)$/.test(g[0]) ? "" : g[0], by = g[0] === "Never" || (!at && g[1] === "Nobody living") ? "" : g[1]; /* "Never" means there is no ghost story, so nobody is named as having seen one (James, 25 December) */ return [["Last seen", at], ["Seen by", by]].filter((x) => x[1]); };
  /* lower down it is not said twice, unless the file has more to say than the top did */
  function facts(g, esc) { const L = g && g[0] ? when(g).filter((x) => x[0] !== "Last seen" || !seen(g) || (/,(?! or some)/.test(x[1]) && x[1] !== seen(g))) : []; return L.length ? '<dl class="gr-dl">' + L.map((x) => "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>").join("") + "</dl>" : ""; }
  return { strip, facts, when, seen, face, pic, TEMPER, PLACE };
})();
