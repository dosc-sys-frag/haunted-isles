/* The Haunted Isles: everything the site says about one place. The map's panel is made with Entry.html, and Entry.open puts the same thing over the planner or a trip, so that a place can be read about without leaving it. */
window.Entry = (function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const credit = (c) => { if (!c) return "Wikimedia Commons"; const w = esc(!c.a || c.a === "Unknown" || c.a === "See file page" ? "maker not known" : c.a); return (c.u ? '<a href="' + esc(c.u) + '" rel="noopener">' + w + "</a>" : w) + (c.l ? ", " + esc(c.l) : ""); };
  const KIND = { haunt: "Haunting", stones: "Stones", strange: "Strange place", folk: "Folklore" };
  const GO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4L4 11l7 2 2 7z"/></svg>';
  const go = (x) => '<p class="golink"><a href="https://www.google.com/maps/dir/?api=1&amp;travelmode=walking&amp;destination=' + x.lat + "," + x.lon + '" target="_blank" rel="noopener">' + GO + "Directions</a></p>";
  /* what goes in the middle: the words, with a picture or a recording straight after the ones it belongs to. In the place's file, "by" on "ex" or "hear" holds a few of those words; a picture without it goes at the foot */
  function story(p) {
    let h = ""; const more = (x) => x.to ? '<a class="fo" href="' + esc(x.to[1]) + '" rel="noopener">' + esc(x.to[0]) + "</a>" : "";
    const extra = () => p.file && p.file.f === p.ex.f ? "" : '<figure class="ex"><img loading="lazy" src="img/' + p.ex.f + '.webp" width="' + p.ex.w + '" height="' + p.ex.h + '" alt="' + (p.ex.by ? esc(p.ex.cap) : "") + '"><figcaption>' + esc(p.ex.cap) + ". " + credit(p.ex.c) + "</figcaption>" + more(p.ex) + "</figure>";
    const hears = [].concat(p.hear || []), hear = (x) => '<figure class="ex hear"><figcaption>' + esc(x.cap) + (x.c ? ". " + credit(x.c) : "") + "</figcaption>" + (x.src ? '<audio controls preload="none"><source src="' + esc(x.src) + '" type="audio/mpeg"><source src="' + esc(x.alt) + '" type="audio/ogg"></audio>' : "") + more(x) + "</figure>";
    /* Gef's own entry has a hole in it, straight after he says that you'd faint. It opens the game from the wrong-address page (js/ui.js) */
    const hole = (t) => p.id === "dalby" && t.includes("you'd faint") ? '<button type="button" class="knot" data-gef><i aria-hidden="true"><b></b><b></b></i><span>Something\'s moving behind the panelling</span></button>' : "";
    h += (p.story + (p.rec ? "\n\n" + p.rec : "")).split("\n\n").map((t) => "<p>" + esc(t) + "</p>" + (p.ex && p.ex.by && t.includes(p.ex.by) ? extra() : "") + hears.filter((x) => t.includes(x.by)).map(hear).join("") + hole(t)).join("");
    /* the eight that are also told by the fire */
    if (p.tale) h += '<a class="tale" href="story-' + p.tale.id + '.html"><img loading="lazy" src="img/st_' + p.tale.id + '_w.jpg" alt=""><span><small>Fireside tale</small><b>' + esc(p.tale.n) + "</b><i>Come and sit by the fire</i></span></a>";
    if (p.custom) h += '<a class="tale" href="customs/' + p.custom.id + '/"><img loading="lazy" src="img/share_' + p.custom.id + '.jpg" alt=""><span><small>' + esc(p.custom.k) + "</small><b>" + esc(p.custom.n) + "</b><i>" + esc(p.custom.go) + "</i></span></a>";
    if (p.file) { const f = p.file, inner = '<img loading="lazy" src="img/' + f.f + '.jpg" alt="' + esc(f.alt) + '"><span class="fd">' + esc(f.when) + " &middot; " + esc(f.where) + "</span><b>" + esc(f.title) + "</b><span>" + esc(f.line) + "</span>";
      h += "<h3>From the files</h3>" + (f.to ? '<a class="filecard" href="' + f.to + '">' + inner + "</a>" : '<figure class="filecard">' + inner + (f.c ? "<small>" + credit(f.c) + "</small>" : "") + "</figure>"); }
    if (p.ex && !p.ex.by) h += extra();
    return h;
  }
  /* several pictures of one place, to be swiped through: "x" on the picture holds the others, each with a caption (content/places/leeds.json). They all sit in one square frame, each filling it round the point given in content/focus.json. One marked "whole" is shown whole over a soft copy of itself, and so is every one on a computer's page, where the frame is wide. The captions share one space, so that nothing jumps. The later ones are fetched just before they're wanted (js/ui.js) */
  const several = (p) => {
    const L = [p.im].concat(p.im.x), n = L.length, arrow = (d) => '<button type="button" class="pics-a ' + (d < 0 ? "l" : "r") + '" data-by="' + d + '" aria-label="' + (d < 0 ? "The picture before" : "The next picture") + '"' + (d < 0 ? " hidden" : "") + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg></button>';
    return '<div class="d-img pics"><div class="pics-f"><div class="pics-t">' + L.map((x, i) => '<div class="pics-s' + (x.whole ? " whole" : "") + '"' + (i ? ' data-bg="img/' + x.f + '_t.jpg"' : ' style="background-image:url(img/' + x.f + '_t.jpg)"') + '><img ' + (i ? "data-" : 'class="in" ') + 'src="img/' + x.f + '.webp" width="' + x.w + '" height="' + x.h + '"' + (x.p ? ' style="object-position:' + x.p + '"' : "") + ' alt="' + esc(i ? x.cap : x.a || p.n) + '"></div>').join("") + "</div>" + arrow(-1) + arrow(1) + "</div>" +
      '<div class="pics-d">' + L.map((x, i) => '<button type="button" data-to="' + i + '"' + (i ? "" : ' class="on" aria-current="true"') + ' aria-label="Picture ' + (i + 1) + " of " + n + '"></button>').join("") + '</div><div class="pics-c">' + L.map((x, i) => "<p" + (i ? "" : ' class="on"') + ">" + (x.cap ? esc(x.cap) + ". " : "") + (x.c ? credit(x.c) : x.own ? "Drawn for The Haunted Isles" : "") + "</p>").join("") + "</div></div>";
  };
  /* who the picture is by. A short one sits on the picture. A long one goes under it, where it can be read (James, 27 December 2026). "Photo" isn't said of an etching */
  const NOTPHOTO = /^(Etching|Engrav|Drawn|Drawing|Sketch|Woodcut|Painting|Watercolour|Lithograph|From |Photograph|Mapmaker)/;
  const by = (p) => { const c = p.im.c; if (!c) return p.im.own ? [(p.im.cap ? esc(p.im.cap) + ". " : "") + "Drawn for The Haunted Isles", !!p.im.cap] : null; if (p.im.cap) return [esc(p.im.cap) + ". " + credit(c), true]; const k = c.p || (NOTPHOTO.test(c.a || "") ? "" : "Photo"); return [(k ? k + ": " : "") + credit(c), (k + (c.a || "") + (c.l || "")).length > 40]; };
  const photo = (p) => p.im && p.im.x && p.story ? several(p) : p.im ? '<div class="d-img' + (p.im.w < 480 || p.im.h > p.im.w ? " small" : "") + '" style="background-image:url(img/' + p.im.f + '_t.jpg);--w:' + p.im.w + ';--h:' + p.im.h + '"><img class="in" src="img/' + p.im.f + '.webp" width="' + p.im.w + '" height="' + p.im.h + '" alt="' + esc(p.im.a || p.n) + '">' + (by(p) && !by(p)[1] ? '<span class="cred">' + by(p)[0] + "</span>" : "") + "</div>" + (by(p) && by(p)[1] ? '<p class="cred under">' + by(p)[0] + "</p>" : "") : "";
  /* a second or third photograph of a short place, under its words */
  const rest = (p) => ((p.im && !p.story && p.im.x) || []).map((x) => '<figure class="ex"><img loading="lazy" src="img/' + x.f + '.webp" width="' + x.w + '" height="' + x.h + '" alt="' + esc(x.cap) + '"><figcaption>' + esc(x.cap) + ". " + credit(x.c) + "</figcaption></figure>").join("");
  const old = (p) => p.et ? '<figure class="ex"><img loading="lazy" src="img/' + p.et.f + '.jpg" width="' + p.et.w + '" height="' + p.et.h + '" alt="' + esc(p.et.cap + ", in an old picture" + (p.et.when ? " of " + p.et.when : "")) + '"><figcaption>' + esc(p.et.cap) + ". " + esc(p.et.by.charAt(0).toUpperCase() + p.et.by.slice(1)) + (p.et.when ? ", " + esc(p.et.when) : "") + ', from <a href="' + esc(p.et.u) + '" rel="noopener">' + esc(p.et.book) + "</a></figcaption></figure>" : "";
  const visit = (p) => "<h3>Visiting</h3><p>" + esc(p.visit) + (/ticket|\btours?\b|opening|visitor centre|open days|set days/i.test(p.visit) && !/\bcheck\b/i.test(p.visit) ? " Check times before you travel." : "") + "</p>" + (p.site ? '<p class="golink"><a href="' + esc(p.site[1]) + '" target="_blank" rel="noopener">' + esc(p.site[0]) + "</a></p>" : "");
  const src = (p) => p.src && p.src.length ? '<h3>Read more</h3><ul class="links">' + p.src.map((x) => "<li>" + (x[1] ? '<a href="' + esc(x[1]) + '" rel="noopener">' + esc(x[0]) + "</a>" : esc(x[0])) + "</li>").join("") + "</ul>" : "";
  /* the short hauntings: ask anybody who knows more to write in. "ask" in content/haunts.json says what about */
  const ask = (p) => p.ask ? '<div class="ask"><p>If you know any more about ' + esc(p.ask) + ", or something has happened to you there, I'd love to hear about it.</p><button type=\"button\" class=\"btn fm\" data-about=\"" + esc(p.n) + '">Write to the ferryman</button></div>' : "";
  /* the whole of it over another page. o.button: what the button at the foot says, or nothing; o.press: what it does */
  function open(p, o) {
    if (p.lite && !(o && o.now) && !Whole(p)) { document.body.style.cursor = "progress"; return More(p).catch(() => { p.story = p.story || p.tag; p.rec = p.rec || ""; p.visit = p.visit || "The rest of the story hasn't loaded. Open it again when you've got a signal."; p.src = []; }).then(() => { document.body.style.cursor = ""; return open(p, Object.assign({}, o, { now: 1 })); }); }   /* the rest of it comes first */
    if (window.Fed && p.id) Fed(p.id);
    o = o || {}; const brief = p.anc || p.short;
    const l = Layer('<div class="detail">' + (photo(p) || (brief ? old(p) : "")) + '<div class="eyebrow">' + (p.kind || KIND[p.k] || "") + (p.era ? " &middot; " + esc(p.era) : "") + "</div><h2>" + esc(p.n) + '</h2><p class="pl">' + esc(p.pl) + "</p>" + (brief ? "" : '<p class="tag">' + esc(p.tag) + "</p>") + (p.g && window.Grades ? Grades.strip(p.g, esc) : "") + story(p) + rest(p) + (brief && !p.im ? "" : old(p)) + (p.g && window.Grades ? Grades.facts(p.g, esc) : "") + visit(p) + '<div class="gos">' + go(p) + '<p class="golink"><a href="' + Trips.onMap(p) + '">See it on the map</a></p></div>' + ask(p) + src(p) + "</div>" + (o.button ? '<div class="ly-foot"><button type="button" class="btn go">' + esc(o.button) + "</button></div>" : ""), { cls: "entry", label: p.n });
    const i = l.body.querySelector(".d-img img"); if (i) { const ok = () => i.classList.remove("in"); if (i.complete && i.naturalWidth) ok(); else i.addEventListener("load", ok); }
    const b = l.body.querySelector(".ly-foot .btn"); if (b) b.addEventListener("click", () => { l.close(); o.press(); });
    return l;
  }
  return { open, ask, photo, rest, story, old, visit, src, credit };
})();
