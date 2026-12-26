/* The Haunted Isles: the ferryman's page. The lantern breathes, sparks go up from it, and people sign in beside it. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), box = $("#fyin"), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---- the lantern ---- */
  (function scene() {
    if (still) return; const lit = $(".fy-pic .lit"), cv = $(".fy-pic canvas"), g = cv.getContext("2d"), M = []; let w = 0, h = 0, r = 1, last = 0, on = true;
    /* the picture is square and fills the box from 50% across, 74% down: where its flame falls */
    const at = (x, y) => { const s = Math.max(w, h); return [(w - s) / 2 + x * s, (h - s) * 0.74 + y * s, s]; };
    const size = () => { r = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; };
    size(); addEventListener("resize", size); new IntersectionObserver((e) => { on = e[0].isIntersecting; }).observe(cv);
    requestAnimationFrame(function tick(t) {
      requestAnimationFrame(tick); if (!on || document.hidden || t - last < 32) return; const dt = Math.min(0.1, (t - last) / 1000); last = t; const s = t / 1000;
      const b = 0.9 + 0.05 * Math.sin(s * 1.3) + 0.035 * Math.sin(s * 3.1 + 1) + 0.02 * Math.sin(s * 8.3 + 2); lit.style.opacity = b.toFixed(3);
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = "lighter"; const [fx, fy, S] = at(0.497, 0.632);
      const R = S * 0.2 * (b + 0.1), gl = g.createRadialGradient(fx, fy, 0, fx, fy, R); gl.addColorStop(0, "rgba(255,190,110," + 0.2 * b + ")"); gl.addColorStop(0.35, "rgba(255,150,70," + 0.07 * b + ")"); gl.addColorStop(1, "rgba(200,90,30,0)"); g.fillStyle = gl; g.fillRect(fx - R, fy - R, R * 2, R * 2);
      if (M.length < 26 && Math.random() < dt * 5) M.push({ x: fx + (Math.random() - 0.5) * S * 0.07, y: fy - S * 0.09, v: S * (0.012 + Math.random() * 0.028), p: Math.random() * 9, a: 0, l: 7 + Math.random() * 9, z: 0.6 + Math.random() * 1.1 });
      for (let i = M.length - 1; i >= 0; i--) { const m = M[i]; m.a += dt; if (m.a > m.l) { M.splice(i, 1); continue; } m.y -= m.v * dt; m.x += Math.sin(s * 0.7 + m.p) * S * 0.006 * dt * 3; const q = m.a / m.l, al = Math.min(1, m.a) * (1 - q) * (0.55 + 0.45 * Math.sin(s * 2.4 + m.p)); if (al <= 0) continue; g.fillStyle = "rgba(255,196,120," + al * 0.22 + ")"; g.beginPath(); g.arc(m.x, m.y, m.z * 3, 0, 7); g.fill(); g.fillStyle = "rgba(255,232,196," + al + ")"; g.beginPath(); g.arc(m.x, m.y, m.z * 0.8, 0, 7); g.fill(); }
      /* the light lying on the water */
      for (let i = 0; i < 16; i++) { const y = 0.6 + i * 0.022, [, py] = at(0, y); if (py > h) break; for (const d of [-1, 1]) { const x = 0.5 + d * (0.2 + 0.025 * Math.sin(i * 2.3 + s * 0.6)), [px] = at(x, 0), L = S * (0.012 + 0.012 * Math.sin(i * 1.7 + s * 1.1 + d)), a = 0.16 * b * Math.max(0, Math.sin(i * 1.9 + s * 1.5 + d)); g.fillStyle = "rgba(255,176,96," + a.toFixed(3) + ")"; g.fillRect(px - L, py, L * 2, 1.2); } }
      g.globalCompositeOperation = "source-over";
    });
  })();

  const WHY = { email: "That email address doesn't look right.", wait: "One was just sent. Give it a minute, then try again.", off: "The ferryman isn't here yet. Try again later.", offline: "There's no signal. Try again in a minute." }, why = (e) => WHY[e] || "That didn't work. Try again in a minute.";
  const say = (m) => { const p = $("#fym"); if (p) p.textContent = m; };

  /* ---- no more invitations ---- */
  if (box.dataset.stop) {
    box.innerHTML = '<h1>No more invitations?</h1><p>The ferryman won\'t bring you another one from anybody.</p><form><button class="btn" type="submit">No more, thank you</button></form><p class="fy-m" id="fym" role="status"></p>';
    box.querySelector("form").addEventListener("submit", async (e) => { e.preventDefault(); const b = box.querySelector(".btn"); b.disabled = true; const r = await Account.noMore(location.hash.slice(1)); if (r.ok) box.innerHTML = '<h1>He won\'t be back</h1><p>You won\'t get any more invitations.</p><div class="fy-q"><a href="index.html">The Haunted Isles</a></div>'; else { b.disabled = false; say(r.error === "id" ? "That link is too old to use. The one in the latest email will work." : why(r.error)); } });
    return;
  }

  /* ---- signing in ---- */
  let email = "";
  /* people leave for their email to fetch the code, and a phone may load this page afresh when they come back */
  const sent = (v) => { try { if (v === undefined) { const c = JSON.parse(localStorage.getItem("hi-code")); return c && Date.now() - c.at < 36e5 ? c.email : ""; } if (v) localStorage.setItem("hi-code", JSON.stringify({ email: v, at: Date.now() })); else localStorage.removeItem("hi-code"); } catch (e) {} return ""; };
  function start() {
    $("#ferry").classList.remove("home");
    box.innerHTML = '<h1>The ferryman\'s waiting</h1><p>Sign in to have favourites, trips and the ghost diary on any device.</p><form><label for="fe">Your email</label><input id="fe" type="email" autocomplete="email" inputmode="email" required value="' + esc(email) + '"><button class="btn" type="submit">Send me a code</button></form><p class="fy-m" id="fym" role="status"></p><div class="fy-q"><button type="button" id="notnow">Not now</button></div>'; $("#notnow").addEventListener("click", () => { try { sessionStorage.removeItem("hi-back"); } catch (e) {} history.replaceState(null, "", location.pathname); done(false); });
    box.querySelector("form").addEventListener("submit", async (e) => { e.preventDefault(); email = $("#fe").value.trim(); const b = box.querySelector(".btn"); b.disabled = true; say("Sending"); const r = await Account.ask(email); if (r.ok) return code(); b.disabled = false; say(why(r.error)); if (r.error === "wait") later(); });
  }
  const say2 = (n) => ["", "", "", "", "", "", "", "seven", "eight", "nine", "ten"][n] || n; /* "All seven trips": the link only shows above six */
  const later = () => { const p = document.createElement("div"); p.className = "fy-q"; p.innerHTML = '<button type="button">I have a code</button>'; p.firstChild.addEventListener("click", code); box.appendChild(p); };
  function code() {
    sent(email);
    box.innerHTML = '<h1>Check your email</h1><p>The ferryman has sent you a code. Look in your junk folder if it hasn\'t come.</p><form><label for="fc">Your code</label><input id="fc" class="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required><button class="btn" type="submit">Sign in</button></form><p class="fy-m" id="fym" role="status"></p><div class="fy-q"><button type="button" id="again">Send it again</button><button type="button" id="other">Use another address</button></div>';
    const f = box.querySelector("form"); let going = false; $("#fc").focus();
    const go = async () => { const c = $("#fc").value.replace(/\D/g, ""); if (going || c.length < 6) return; going = true; box.querySelector(".btn").disabled = true; say("One moment"); let ok = false; try { ok = await Account.enter(email, c); } catch (e) { say(WHY.offline); } if (ok) return done(true); going = false; box.querySelector(".btn").disabled = false; if (!/signal/.test($("#fym").textContent)) say("That isn't the code. Check the latest email."); };
    f.addEventListener("submit", (e) => { e.preventDefault(); go(); });
    $("#again").addEventListener("click", async () => { say("Sending"); const r = await Account.ask(email); say(r.ok ? "Sent again." : why(r.error)); }); $("#other").addEventListener("click", () => { sent(""); start(); });
  }
  async function done(fresh) {
    sent("");
    let back = ""; try { back = sessionStorage.getItem("hi-back") || ""; sessionStorage.removeItem("hi-back"); } catch (e) {}
    if (fresh && back.startsWith(location.origin + "/")) { location.href = back; return; }
    const inn = Account.has(), u = inn ? await Account.who().catch(() => null) : null; /* the page is everybody's: what is kept on this phone shows without signing in (James, 25 December) */
    const place = $("#ferry"); place.classList.add("home"); document.title = "Your Haunted Isles | The Haunted Isles";
    /* what is theirs: trips with the way round drawn over a picture, the places they kept, and the last thing they wrote */
    let by = {}; try { const G = await Get("data/guide.json"); (await Trips.world(G)).concat(Trips.extras(G)).forEach((p) => { by[p.id] = p; }); } catch (e) { /* the pictures are extra */ }
    const L = Trips.list(), F = Trips.favIds().map((x) => by[x]).filter(Boolean), W = (await Diary.every().catch(() => [])).filter((e) => (e.t || "").trim() || (e.p || []).length).sort((a, b) => b.at - a.at);
    const pic = (p, big) => (p && (p.im || p.et || p.pic) ? "img/" + (p.im ? p.im.f + (big ? ".webp" : "_t.jpg") : (p.et ? p.et.f : p.pic) + ".jpg") : "");
    const last = W[0], lt = last && L.find((t) => t.k === last.k), where = last && (last.k === "sighting" ? (last.t.match(/^Where:\n([^\n]+)/) || [])[1] || "Something you saw" : by[last.id] ? by[last.id].n : "Your road trip"), said = last ? (last.k === "sighting" ? (last.t.match(/What happened:\n([\s\S]*?)(?:\n\n|$)/) || [])[1] || last.t : last.t).trim() : "";
    box.innerHTML = "<h1>Your Haunted Isles</h1>" + (inn ? "" : '<p class="fh-top">kept on this phone or computer. <a href="account.html#in" id="fi2">Sign in</a> to have it on any device.</p>') +
      '<section id="fhf"><div class="fh-h"><h2>Favourites</h2>' + (F.length > 8 ? '<a href="places.html#fav">All ' + F.length + "</a>" : "") + "</div>" + (F.length ? '<ul class="fh-favs">' + F.slice(0, 8).map((p) => '<li><button type="button" class="fh-x" data-off="' + esc(p.id) + '" aria-label="Take ' + esc(p.n) + ' out of your favourites">&times;</button><a href="' + (p.href || Trips.onMap(p)) + '">' + (pic(p) ? '<img loading="lazy" src="' + pic(p, true) + '"' + Trips.at(p.im) + ' alt="">' : '<i class="glyph ' + p.k + '"></i>') + "<span><b>" + esc(p.n) + "</b><small>" + esc(p.pl) + "</small></span></a></li>").join("") + "</ul>" : '<p>None yet. Open anything on the map and tap the heart at the top to keep it.</p><p><a class="btn" href="index.html">Open the map</a></p>') + "</section>" +
      '<section><div class="fh-h"><h2>Road trips</h2>' + (L.length ? '<a href="plan.html#new">Plan another</a>' : "") + "</div>" + (L.length ? '<ul class="fh-trips">' + L.slice(0, 6).map((t) => "<li>" + Trips.card(t, (x) => by[x]) + "</li>").join("") + "</ul>" + (L.length > 6 ? '<p class="fy-q"><a href="plan.html">All ' + say2(L.length) + " trips</a></p>" : "") : '<p>You haven\'t planned one yet.</p><p><a class="btn" href="plan.html">Plan a road trip</a></p>') + "</section>" +
      '<section><div class="fh-h"><h2>Ghost diary</h2>' + (last ? '<a href="diary.html">Open the diary</a>' : "") + "</div>" + (last ? '<a class="fh-last" href="' + (lt ? esc(Trips.link(lt)) + "&amp;at=diary" : "diary.html") + '">' + ((last.p || [])[0] ? '<img src="' + last.p[0] + '" alt="">' : "") + "<span><small>" + new Date(last.at).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + "</small><b>" + esc(where) + "</b>" + (said ? "<q>" + esc(said.replace(/\s+/g, " ").slice(0, 220)) + (said.length > 220 ? "..." : "") + "</q>" : "") + "</span></a>" : '<p>You haven\'t written anything yet.</p><p><a class="btn" href="diary.html">Open the diary</a></p>') + "</section>" +
      (inn ? '<footer class="fh-end"><p>' + (u ? "Signed in as " + esc(u.email) + "." : "You're signed in.") + '</p><button type="button" id="fo">Sign out</button><button type="button" id="fd">Delete my account</button><p class="fy-m" id="fym" role="status"></p></footer>'
      : '<footer class="fh-end fh-in"><p>Sign in to have all of this on any device.</p><a class="btn go" href="account.html#in" id="fi">Sign in</a></footer>');
    box.querySelectorAll("[data-off]").forEach((x) => x.addEventListener("click", async () => { const id = x.dataset.off, n = by[id] ? by[id].n : "It"; Trips.setFav(id, false); await done(false); const h = $("#fhf .fh-h"); if (!h) return; const p = document.createElement("p"); p.className = "fh-undo"; p.setAttribute("role", "status"); p.innerHTML = esc(n) + ' has been taken out. <button type="button">Put it back</button>'; h.after(p); p.querySelector("button").addEventListener("click", () => { Trips.setFav(id, true); done(false); }); }));
    if (!inn) { [$("#fi"), $("#fi2")].forEach((x) => x.addEventListener("click", (e) => { e.preventDefault(); start(); scrollTo(0, 0); })); return; }
    const told = async (m, only) => { await done(false); const t = $(".fh-top"); if (t) { if (only) t.textContent = m; else t.insertAdjacentText("afterbegin", m + " "); } scrollTo(0, 0); }; /* signing out comes back to the page, and says so */
    $("#fo").addEventListener("click", async () => { say("One moment"); try { await Account.out(); await told("You're signed out. Everything is still"); } catch (e) { say(WHY.offline); } });
    $("#fd").addEventListener("click", async () => { if (!confirm("Delete your account, your favourites, your trips and your ghost diary? They can't be brought back.")) return; say("One moment"); let ok = false; try { ok = await Account.gone(); } catch (e) {} if (ok) { email = ""; await told("It's all gone.", true); } else say(why()); });
  }
  let asked = location.hash === "#in"; try { asked = asked || !!sessionStorage.getItem("hi-back"); } catch (e) {}
  if (Account.has()) done(false); else if ((email = sent())) code(); else if (asked) start(); else done(false);
  addEventListener("hashchange", () => { if (location.hash === "#in" && !Account.has()) { start(); scrollTo(0, 0); } });
  addEventListener("hi-synced", () => { if ($("#fo")) done(false); });
})();
