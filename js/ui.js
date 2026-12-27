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
    if (!f) return ""; if (f.matches(".d-img")) { const n = f.nextElementSibling, c = f.querySelector(".cred") || (n && n.matches(".cred.under") ? n : null); return c ? c.innerHTML : ""; }
    if (f.matches(".filecard")) { const b = f.querySelector("b"), s = b && b.nextElementSibling; return (b ? "<b>" + b.innerHTML + "</b>" : "") + (s ? s.innerHTML : ""); }
    const c = f.querySelector("figcaption") || f.querySelector("small"); if (!c) return ""; if (f.closest(".gal")) return "<b>" + c.querySelector("b").innerHTML + "</b>" + (c.querySelector("p") ? c.querySelector("p").innerHTML + "<br>" : "") + "<small>" + c.querySelector(".cred").innerHTML + "</small>"; return c.innerHTML;
  };
  function show(img) {
    const a = img.closest("a[href^='img/']"), src = a ? a.getAttribute("href") : img.currentSrc || img.src, f = img.closest("figure,.d-img"), cap = words(f);
    const l = Layer('<div class="ly-pic"><img alt=""></div><div class="ly-cap"><p></p><button type="button" class="ly-z" hidden>Look closer</button></div>', { cls: "pic", label: img.alt || "Picture" });
    const i = l.body.querySelector("img"), box = l.body.querySelector(".ly-pic"), z = l.body.querySelector(".ly-z"); i.alt = img.alt; l.body.querySelector("p").innerHTML = cap; let big = false;
    const zoom = (e) => { const r = i.getBoundingClientRect(), px = e && e.clientX ? (e.clientX - r.left) / r.width : 0.5, py = e && e.clientY && e.target === i ? (e.clientY - r.top) / r.height : 0; big = !big; box.classList.toggle("big", big); i.style.width = big ? Math.max(i.naturalWidth, r.width * 1.8) + "px" : ""; z.textContent = big ? "See all of it" : "Look closer"; if (big) { box.scrollLeft = i.offsetWidth * px - box.clientWidth / 2; box.scrollTop = i.offsetHeight * py - box.clientHeight / 2; } };
    i.addEventListener("load", () => { z.hidden = false; }); i.addEventListener("click", zoom); z.addEventListener("click", () => zoom()); box.addEventListener("click", (e) => { if (e.target === box) l.close(); });
    i.src = src;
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
})();
