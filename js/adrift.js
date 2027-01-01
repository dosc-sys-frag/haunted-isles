/* The Haunted Isles: putting the bar back at the foot of an iPhone. An iPhone moves the page up to make room for its keyboard, and sometimes doesn't put it back. Everything fixed to the screen is then left as high as the keyboard was: the bar stood halfway up Places and the lantern had gone off the top (James, 1 January 2027, 17:05). So when the keyboard goes, the page is moved by one pixel and back, which makes the phone work it out again. If there's still a gap, it's measured, and css/base.css moves the bar and the rest down by --drop until it has gone. ADDING.md, "When an iPhone leaves the bar halfway up" */
(() => {
  const nav = document.querySelector(".site-nav"), V = window.visualViewport, H = document.documentElement, slim = matchMedia("(max-width:899.98px)"), app = navigator.standalone && /iPhone/.test(navigator.userAgent); if (!nav) return; let on = false, drop = 0, due = 0;
  const field = (e) => !!e && (e.isContentEditable || e.tagName === "TEXTAREA" || (e.tagName === "INPUT" && !/^(button|submit|reset|checkbox|radio|range|file|color|image)$/.test(e.type)));
  /* opened from the home screen there are no bars of Safari's to come and go, so the tallest the screen has been is how tall it is */
  const tall = () => { if (!app) return V.height; const k = "hi-tall" + innerWidth; let t = V.height; try { t = Math.max(t, +sessionStorage.getItem(k) || 0); sessionStorage.setItem(k, t); } catch (e) { /* no storage */ } return t; };
  const gap = () => {
    if (!slim.matches || V.scale > 1.01 || !nav.getClientRects().length) return 0;
    const full = tall(); if (field(document.activeElement) && V.height < Math.max(full, H.clientHeight) - 120) return 0;   /* the keyboard is up */
    const g = Math.round(V.offsetTop + full - (nav.getBoundingClientRect().bottom - drop)); return g > 16 ? g : 0;
  };
  const look = () => { due = 0; const g = gap(); if (g === drop) return; drop = g; H.style.setProperty("--drop", g + "px"); H.classList.toggle("adrift", g > 0); };
  const soon = () => { if (on && !due) due = requestAnimationFrame(look); };
  const settle = () => [60, 350, 800].forEach((t) => setTimeout(() => { if (field(document.activeElement) || V.scale > 1.01) return; if (t < 100 || gap()) { const y = scrollY, by = y > 1 ? -1 : 1; scrollBy({ top: by, behavior: "instant" }); scrollTo({ top: y, behavior: "instant" }); } look(); }, t));
  tall(); on = field(document.activeElement); document.addEventListener("focusin", (e) => { if (field(e.target)) on = true; }); document.addEventListener("focusout", (e) => { if (field(e.target)) settle(); });
    V.addEventListener("resize", soon); V.addEventListener("scroll", soon); addEventListener("scroll", soon, { passive: true });
    /* they may have come from a page where it had already happened, or back from another app */
    const back = () => setTimeout(() => { if (gap() > 60) { on = true; settle(); } }, 400); addEventListener("pageshow", back); document.addEventListener("visibilitychange", () => { if (!document.hidden) back(); }); back();
})();
