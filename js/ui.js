/* The Haunted Isles: things that open over the page. Layer() is the sheet itself; a picture tapped anywhere on the site opens large in one; and the rows of cards get arrows and soft ends on a computer.
   A layer closes with its button, a click outside it, Escape, or the browser's own Back, and leaves the page exactly where it was. */
(function () {
  "use strict";
  const stack = []; let skip = 0;
  const top = () => stack[stack.length - 1];
  function drop(l) { const i = stack.indexOf(l); if (i < 0) return; stack.splice(i, 1); l.box.remove(); if (!stack.length) document.documentElement.classList.remove("ly-on"); if (l.back && l.back.isConnected) l.back.focus({ preventScroll: true }); if (l.o.closed) l.o.closed(); }
  /* Layer(what goes in it, { cls, label, closed }) gives back { box, body, close } */
  window.Layer = function (inside, o) {
    o = o || {}; const box = document.createElement("div"), l = { box, o, back: document.activeElement };
    box.className = "ly " + (o.cls || ""); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", o.label || "");
    box.innerHTML = '<div class="ly-in" tabindex="-1"><button type="button" class="ly-x"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span>Close</span></button><div class="ly-b"></div></div>';
    l.body = box.querySelector(".ly-b"); if (typeof inside === "string") l.body.innerHTML = inside; else l.body.appendChild(inside);
    l.close = () => { if (!stack.includes(l)) return; drop(l); if (history.state && history.state.ly) { skip++; history.back(); } };
    box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".ly-x")) l.close(); });
    document.body.appendChild(box); document.documentElement.classList.add("ly-on"); stack.push(l); history.pushState({ ly: stack.length }, "");
    box.querySelector(".ly-in").focus({ preventScroll: true }); return l;
  };
  addEventListener("popstate", () => { if (skip) { skip--; return; } if (top()) drop(top()); });
  document.addEventListener("keydown", (e) => {
    const l = top(); if (!l) return; if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); l.close(); return; }
    if (e.key !== "Tab") return; const f = [...l.box.querySelectorAll("a[href],button:not([disabled]),input,textarea,audio,summary")].filter((x) => x.offsetParent); if (!f.length) return;
    const a = document.activeElement; if (e.shiftKey ? a === f[0] || !l.box.contains(a) || a === l.box.querySelector(".ly-in") : a === f[f.length - 1] || !l.box.contains(a)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  }, true);

  /* ---- a picture, large ---- */
  const PIC = ".say figure img,.say a[href^='img/'],.ex:not(.hear) img,.d-img img,figure.filecard img,.tp-et img,.di-p img,.dy-page .ph img,.gal .im img";
  const words = (f) => {
    if (!f) return ""; if (f.matches(".pics")) { const c = f.querySelector(".pics-c .on"); return c ? c.innerHTML : ""; } if (f.matches(".d-img")) { const n = f.nextElementSibling, c = f.querySelector(".cred") || (n && n.matches(".cred.under") ? n : null); return c ? c.innerHTML : ""; }
    if (f.matches(".filecard")) { const b = f.querySelector("b"), s = b && b.nextElementSibling; return (b ? "<b>" + b.innerHTML + "</b>" : "") + (s ? s.innerHTML : ""); }
    const c = f.querySelector("figcaption") || f.querySelector("small"); if (!c) return ""; if (f.closest(".gal")) return "<b>" + c.querySelector("b").innerHTML + "</b>" + (c.querySelector("p") ? c.querySelector("p").innerHTML + "<br>" : "") + "<small>" + c.querySelector(".cred").innerHTML + "</small>"; return c.innerHTML;
  };
  /* several pictures of one place in the top of an entry (Entry.photo): a finger swipes the row, and the arrows and dots move it. The next one is fetched as soon as the one before it has come, and no sooner */
  const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches, slides = (r) => [...r.querySelectorAll(".pics-s img")], bring = (i) => { if (i && i.dataset.src) { const s = i.closest("[data-bg]"); if (s) { s.style.backgroundImage = "url(" + s.dataset.bg + ")"; delete s.dataset.bg; } i.src = i.dataset.src; delete i.dataset.src; } };
  const at = (t) => Math.round(t.scrollLeft / (t.clientWidth || 1));
  function turned(r, n) {
    const I = slides(r); bring(I[n]); bring(I[n + 1]);
    r.querySelectorAll(".pics-d button").forEach((b, i) => { b.classList.toggle("on", i === n); if (i === n) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    r.querySelectorAll(".pics-c p").forEach((p, i) => p.classList.toggle("on", i === n)); r.querySelector(".pics-a.l").hidden = !n; r.querySelector(".pics-a.r").hidden = n === I.length - 1;
  }
  const turn = (r, n, now) => { const t = r.querySelector(".pics-t"), I = slides(r); n = Math.max(0, Math.min(I.length - 1, n)); bring(I[n]); t.scrollTo({ left: n * t.clientWidth, behavior: now || still() ? "auto" : "smooth" }); };
  document.addEventListener("scroll", (e) => { const t = e.target; if (!t.classList || !t.classList.contains("pics-t")) return; const r = t.closest(".pics"), n = at(t); if (t.scrollLeft > 2) bring(slides(r)[n + 1]); if (r.dataset.at !== String(n)) { r.dataset.at = n; turned(r, n); } }, true);
  const second = (i) => { const s = i.closest && i.closest(".pics-s:first-child"); if (s) setTimeout(() => bring(slides(s.closest(".pics"))[1]), 900); };
  document.addEventListener("load", (e) => second(e.target), true); document.querySelectorAll(".pics-s:first-child img").forEach((i) => { if (i.complete) second(i); });
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".pics button"); if (!b) return; const r = b.closest(".pics"); turn(r, b.dataset.to ? +b.dataset.to : at(r.querySelector(".pics-t")) + +b.dataset.by); });
  addEventListener("resize", () => document.querySelectorAll(".pics").forEach((r) => { if (+r.dataset.at) turn(r, +r.dataset.at, true); }));

  function show(img) {
    const a = img.closest("a[href^='img/']"), src = a ? a.getAttribute("href") : img.currentSrc || img.src, f = img.closest("figure,.d-img"), cap = words(f);
    const l = Layer('<div class="ly-pic"><img alt=""></div><div class="ly-cap"><p></p><button type="button" class="ly-z" hidden>Look closer</button></div>', { cls: "pic", label: img.alt || "Picture" });
    const i = l.body.querySelector("img"), box = l.body.querySelector(".ly-pic"), z = l.body.querySelector(".ly-z"); i.alt = img.alt; l.body.querySelector("p").innerHTML = cap; let big = false;
    const zoom = (e) => { const r = i.getBoundingClientRect(), px = e && e.clientX ? (e.clientX - r.left) / r.width : 0.5, py = e && e.clientY && e.target === i ? (e.clientY - r.top) / r.height : 0; big = !big; box.classList.toggle("big", big); i.style.width = big ? Math.max(i.naturalWidth, r.width * 1.8) + "px" : ""; z.textContent = big ? "See all of it" : "Look closer"; if (big) { box.scrollLeft = i.offsetWidth * px - box.clientWidth / 2; box.scrollTop = i.offsetHeight * py - box.clientHeight / 2; } };
    i.addEventListener("load", () => { z.hidden = false; }); i.addEventListener("click", zoom); z.addEventListener("click", () => zoom()); box.addEventListener("click", (e) => { if (e.target === box) l.close(); });
    i.src = src;
    /* the same pictures, large: swipe, or the arrows, or the arrow keys. The row underneath goes along with it */
    const row = img.closest(".pics"); if (!row) return;
    const I = slides(row), C = [...row.querySelectorAll(".pics-c p")], bar = document.createElement("div"); let n = I.indexOf(img); bar.className = "ly-nav";
    bar.innerHTML = '<button type="button" aria-label="The picture before"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span aria-live="polite"></span><button type="button" aria-label="The next picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>'; l.body.querySelector(".ly-cap").prepend(bar);
    const B = bar.querySelectorAll("button"), say = () => { bar.querySelector("span").textContent = n + 1 + " of " + I.length; B[0].disabled = !n; B[1].disabled = n === I.length - 1; };
    const to = (k) => { if (k < 0 || k >= I.length || k === n) return; n = k; if (big) zoom(); bring(I[n]); bring(I[n + 1]); z.hidden = true; i.src = I[n].getAttribute("src"); i.alt = I[n].alt; l.body.querySelector("p").innerHTML = C[n].innerHTML; turn(row, n, true); say(); };
    B[0].addEventListener("click", () => to(n - 1)); B[1].addEventListener("click", () => to(n + 1)); say();
    let x0 = null, y0 = 0; box.addEventListener("touchstart", (e) => { x0 = big || e.touches.length > 1 ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    box.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 44 && Math.abs(dx) > 1.4 * Math.abs(dy)) to(n + (dx < 0 ? 1 : -1)); }, { passive: true });
    const keys = (e) => { if (!l.box.isConnected) return removeEventListener("keydown", keys); if (e.key === "ArrowLeft") to(n - 1); if (e.key === "ArrowRight") to(n + 1); }; addEventListener("keydown", keys);
  }
  document.addEventListener("click", (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || !e.target.closest || e.target.closest(".ly-pic")) return;
    let i = e.target.closest(PIC); if (!i) return; if (i.tagName === "A") i = i.querySelector("img"); if (!i) return;
    const a = i.closest("a"); if (a && !/^img\//.test(a.getAttribute("href") || "")) return; e.preventDefault(); show(i);
  });

  /* ---- Gef, from the hole in his own entry: the same hunt as on the wrong-address page (js/gef.js), over whatever is open ---- */
  let gef = null;
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-gef]"); if (!b || b.disabled) return; b.disabled = true;
    const go = () => {
      b.disabled = false; const was = !!(window.MapSound && MapSound.on()); if (was) MapSound.stop();
      const l = Layer(gef, { cls: "gefly", label: "Something behind the wall", closed: () => { GefHunt.stop(); if (was) MapSound.start(); } });
      gef.querySelector("#gback").onclick = () => l.close(); GefHunt.start();
    };
    if (window.GefHunt) return go();
    const css = document.createElement("link"), s = document.createElement("script"), no = () => { b.disabled = false; s.remove(); css.remove(); };
    gef = document.createElement("div"); gef.className = "gef"; gef.id = "gef";
    gef.innerHTML = '<canvas id="gc" tabindex="0" role="button" aria-label="Something behind the wall"></canvas><div class="g-head" id="ghead" aria-live="polite"><h2 id="gh" tabindex="-1"></h2><p id="gp"></p><div class="g-end" id="gend" hidden><button class="btn" id="gback" type="button">Leave him alone</button><button class="t" id="gagain" type="button">Do it again</button></div></div><p id="gsay" aria-live="polite"></p>';
    css.rel = "stylesheet"; css.href = "css/gef.css"; s.src = "js/gef.js"; css.onerror = s.onerror = no;
    css.onload = () => { window.GefStage = gef; s.onload = go; document.body.appendChild(s); }; document.head.appendChild(css);
  });

  /* ---- a row of cards on a computer: arrows, and ends that fade instead of being cut ---- */
  window.Reels = function (root) {
    if (!matchMedia("(min-width:900px)").matches) return;
    (root || document).querySelectorAll(".reel").forEach((r) => {
      if (r.dataset.reel || !r.children.length) return; r.dataset.reel = 1; const w = document.createElement("div"); w.className = "reel-w"; r.before(w); w.appendChild(r);
      const mk = (d) => { const b = document.createElement("button"); b.type = "button"; b.className = "reel-b " + (d < 0 ? "l" : "r"); b.setAttribute("aria-label", d < 0 ? "Back along the row" : "Further along the row"); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>'; b.addEventListener("click", () => r.scrollBy({ left: d * Math.max(300, r.clientWidth * 0.75), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" })); w.appendChild(b); return b; };
      const L = mk(-1), R = mk(1), see = () => { const a = r.scrollLeft > 20, z = r.scrollLeft < r.scrollWidth - r.clientWidth - 20; L.hidden = !a; R.hidden = !z; r.classList.toggle("fl", a); r.classList.toggle("fr", z); };
      r.addEventListener("scroll", see, { passive: true }); addEventListener("resize", see); see();
    });
  };
  Reels();
  /* a row that is on the screen keeps five pictures ahead of the thumb, instead of starting each one when it is already in view */
  const io = window.IntersectionObserver && new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const r = e.target, im = [...r.querySelectorAll("img")]; io.unobserve(r); const go = () => { const n = Math.ceil((r.scrollLeft + r.clientWidth) / ((r.firstElementChild || r).offsetWidth + 12)) + 5; im.slice(0, n).forEach((i) => { i.loading = "eager"; }); }; go(); r.addEventListener("scroll", go, { passive: true }); }), { rootMargin: "250px 0px" });
  if (io) document.querySelectorAll(".reel").forEach((r) => io.observe(r));
})();
