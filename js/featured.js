/* The Haunted Isles: the featured ghost. One at a time, dressed for the time of year.
   To change her for the next one, change the few lines below. After `until` the line on the title screen, the snow (there and on
   the first screen of the story) and the different light on the map all go by themselves. `id` is the place on the map; `story` is the page
   the title screen opens; `snow` is whether any falls on the title screen, Places and the story's opening. James had it taken off everywhere but the almanac on
   29 December 2026 (22:56), so leave it false unless he asks for it; `snowTo` is the part of the story where the snow stops, as the view moves on to the next part. */
window.HI_FEATURED = { id: "oxney", edition: "", more: "Then explore the other ‘Places’ around the isles", name: "The Grey Lady of Oxney Bottom", story: "story-oxney.html", snow: false, snowTo: "stairs", from: "2026-12-24", until: "2027-01-06" };

/* The row at the top of Places while the featured ghost is up: [place, when, a line about it, another picture if the usual one is wrong for the season]. The lines are the calendar's. */
window.HI_FEATURED.row = { title: "Christmas ghost stories", list: [
  ["oxney", "Christmas 1958", "A ghostly figure got on the bus to Deal, went up to the top deck and never came back down."],
  ["hever", "Christmas Eve", "Anne Boleyn crosses the bridge over the Eden, going home."],
  ["cobdens", "Every Christmas", "Every Christmas all the lights went out at once at Cobden's Hotel, and the cook said that it was only the Christmas ghost."],
  ["wemyss", "Christmas Day", "Two girls were sitting by the fire at Wemyss Castle on Christmas afternoon when a lady in green came out from behind the curtain with a lamp."],
  ["edgehill", "Christmas 1642", "Shepherds saw the battle fought again in the night sky above the field."],
  ["beaulieu", "Christmas Eve", "At midnight the old vicar of Beaulieu lit the candles and held a service for the dead monks."],
  ["bramshill", "Christmas", "A bride hid in an oak chest on her wedding night. It was fifty years before anybody opened it."],
  ["flannan", "Boxing Day 1900", "The relief boat came out to the lighthouse and nobody came down to meet it."],
  ["highgate", "Christmas Eve 1969", "David Farrant was passing the gates when he saw a tall grey figure inside."],
  ["bradley", "Christmas Eve", "Call out three times that you have stolen her baby, and the Black Lady will come for it."],
  ["leithhall", "Christmas Day 1763", "John Leith was shot in the head. He was seen by a guest's bed two hundred years later."],
  ["rochester", "Christmas Eve", "Charles Dickens comes back to the moat, near the graveyard where he once hoped to be buried."],
  ["prestbury", "Christmas", "The Black Abbot walks out of the church."],
  ["warminster", "Christmas morning 1964", "People woke to a sound like chains being dragged over their roofs."],
  ["rendlesham", "After Christmas 1980", "American airmen went into the pines after strange lights, and some of them went back two nights later."],
  ["knighton", "New Year's Eve", "Lights and music in an empty field at Knighton Gorges, where a house was pulled down two hundred years ago."],
  ["arthurstone", "New Year's Eve", "The stone gets up and goes down to the sea to drink."]
] };

(function () {
  "use strict";
  /* the first button on the title screen is the almanac, all year round (James, 28 December 2026: "That button should always be the first thing") */
  const cover = document.getElementById("cover"), first = document.createElement("a"); let frame, tease;
  if (cover) { frame = cover.querySelector(".cv-frame"); tease = frame.querySelector(".cv-tease"); first.className = "cv-feat"; first.href = "almanac.html"; first.draggable = false; const s = document.createElement("small"), b = document.createElement("b"); s.textContent = "Start with"; b.textContent = "Tonight's almanac"; first.append(s, b); frame.insertBefore(first, tease); cover.classList.add("has-feat"); first.addEventListener("click", () => { try { sessionStorage.setItem("hi-cover", "1"); } catch (e) {} }); }
  const F = window.HI_FEATURED, d = new Date(), today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  if (!F || today < F.from || today > F.until) { window.HI_FEATURED = null; return; }
  /* the story itself: the same snow, up to the moment the view closes in on the bus */
  const told = document.getElementById("story");
  if (told) { let id = ""; try { id = JSON.parse(told.textContent).id; } catch (e) {} if (F.snow && F.story === "story-" + id + ".html") {
    const A = document.getElementById(F.snowTo), B = A && A.nextElementSibling, mid = (e) => { const q = e.getBoundingClientRect(); return q.top + q.height / 2; };
    Snow(document.body, () => { if (!B) return Math.max(0, 1 - scrollY / (innerHeight * 0.55)); const a = mid(A), k = (innerHeight * 0.55 - a) / (mid(B) - a); return Math.min(1, Math.max(0, 1 - (k - 0.1) / 0.35)); });
  } return; }
  /* Places: the same snow over the top of the page, gone by the time the reader is past the first row */
  if (document.body.dataset.page === "places") { if (F.snow) { document.body.classList.add("snowy"); Snow(document.body, () => { const t = document.getElementById("themes"); return t && t.hidden ? 0 : Math.max(0, Math.min(1, 1.5 - scrollY / (innerHeight * 0.6))); }); } return; }
  if (!cover) return;
  /* which edition it is, under the title (James had "Christmas Edition" taken off on 29 December 2026, 23:22, so it's empty), and the way to the rest of the row on Places */
  if (F.edition) { const p = document.createElement("p"); p.className = "cv-ed"; p.textContent = F.edition; frame.querySelector("h1").after(p); }
  const left = F.row ? F.row.list.length - 1 : 0;
  const m = document.createElement("a"); if (F.more && left > 1) { m.className = "cv-more"; m.href = "places.html"; m.draggable = false; m.textContent = F.more.replace("#", left); frame.insertBefore(m, tease); }
  /* so that coming back from the story lands on the map */
  [m].forEach((x) => x.addEventListener("click", () => { try { sessionStorage.setItem("hi-cover", "1"); } catch (e) {} }));
  if (F.snow) Snow(cover);

  /* Snow, made the way it is made on the Far Shore: three depths of flake, each with its own size and speed, swaying as they come down;
     gusts that rise, carry them sideways and die away; and snowfall that thickens and thins. The nearest are large, soft and out of focus,
     and pass in front of the title. The rest fall behind it. */
  function Snow(box, much) {
    const R = Math.random, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = Math.PI * 2, COL = "214,226,246";
    const sheet = (c) => { const x = document.createElement("canvas"); x.className = "cv-snow " + c; x.setAttribute("aria-hidden", "true"); return x; };
    const back = sheet("far"), front = sheet("near"); box.prepend(back); box.append(front);
    const LAY = [[0.56, 0.55, 1.1, 15, 25, 0.4, 0.65], [0.34, 1.2, 1.9, 29, 45, 0.45, 0.75], [0.1, 2.6, 5.2, 54, 88, 0.26, 0.5]]; /* share, size, speed, strength */
    const soft = document.createElement("canvas"); soft.width = soft.height = 32; { const x = soft.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(" + COL + ",1)"); g.addColorStop(0.35, "rgba(" + COL + ",.7)"); g.addColorStop(1, "rgba(" + COL + ",0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
    let W = 0, H = 0, fl = [], I = 0.62, tgt = 0.7, next = 0, w = 0, wt = 0, wnext = 0, last = 0;
    const cb = back.getContext("2d"), cf = front.getContext("2d");
    function size() {
      W = innerWidth; H = innerHeight; const D = Math.min(1.75, devicePixelRatio || 1), D2 = Math.min(1, D);
      back.width = W * D; back.height = H * D; front.width = W * D2; front.height = H * D2; cb.setTransform(D, 0, 0, D, 0, 0); cf.setTransform(D2, 0, 0, D2, 0, 0);
      const n = Math.min(620, W * H / 1250); fl = [];
      LAY.forEach(([sh, r0, r1, v0, v1, a0, a1], li) => { for (let k = Math.round(n * sh); k--;) fl.push({ li, x: R() * W, y: R() * H, r: r0 + R() * (r1 - r0), v: v0 + R() * (v1 - v0), a: a0 + R() * (a1 - a0), ph: R() * TAU, sw: 0.5 + R() * 1.1, amp: 5 + R() * 10 * (li + 1), th: R() }); });
    }
    function weather(now, dt) {
      if (!next) { next = now + 14000; wnext = now + 3500; }
      if (now > next) { const q = R(); tgt = q < 0.25 ? 0.25 + R() * 0.15 : q < 0.7 ? 0.5 + R() * 0.2 : 0.85 + R() * 0.15; next = now + 12000 + R() * 18000; }
      I += (tgt - I) * Math.min(1, dt * 0.12);
      if (now > wnext) { wt = wt > 0 ? 0 : 0.55 + R() * 0.45; wnext = now + (wt > 0 ? 3000 + R() * 3500 : 7000 + R() * 11000); }
      w += (wt - w) * Math.min(1, dt * (wt > 0 ? 0.9 : 0.5));
    }
    function draw(dt) {
      cb.clearRect(0, 0, W, H); cf.clearRect(0, 0, W, H); const on = 0.15 + 0.85 * I;
      for (const f of fl) {
        f.ph += dt * f.sw; f.x += (Math.cos(f.ph) * f.amp * 0.7 + w * (50 + 90 * f.li) + 6) * dt; f.y += f.v * (1 + 0.3 * w) * dt;
        if (f.y > H + 14) { f.y = -14 - R() * 30; f.x = R() * W; } if (f.x > W + 20) f.x -= W + 40; if (f.x < -20) f.x += W + 40;
        if (f.th > on) continue;
        if (f.li === 2) { const r = f.r * 2.4; cf.globalAlpha = f.a; cf.drawImage(soft, f.x - r, f.y - r, r * 2, r * 2); }
        else { cb.fillStyle = "rgba(" + COL + "," + f.a + ")"; cb.beginPath(); cb.arc(f.x, f.y, f.r, 0, TAU); cb.fill(); }
      }
    }
    function frame(now) {
      if (!box.isConnected) { removeEventListener("resize", again); return; }
      requestAnimationFrame(frame); if (now - last < 30 || !fade()) return; const dt = last ? Math.min(0.06, (now - last) / 1000) : 0; last = now; weather(now, dt); draw(dt);
    }
    /* how much of it shows: all of it, unless the page says otherwise */
    let shown = 1; function fade() { const m = much ? much() : 1; if (m !== shown) { shown = m; back.style.opacity = front.style.opacity = m; back.hidden = front.hidden = !m; } return m > 0; }
    if (much) { fade(); addEventListener("scroll", fade, { passive: true }); }
    const again = () => { if (innerWidth !== W || Math.abs(innerHeight - H) > 120) { size(); draw(0); } };
    size(); draw(0); addEventListener("resize", again); if (!calm) requestAnimationFrame(frame);
  }
})();
