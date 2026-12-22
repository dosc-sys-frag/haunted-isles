/* The Haunted Isles: pictures. One that fails is tried again, first as it was and then as the older kind of file, and never shows a broken box.
   Every picture that has been seen is kept on the phone, so it is there at once the next time and a new version of the site doesn't fetch it again. */
(function () {
  "use strict";
  addEventListener("error", (e) => {
    const i = e.target; if (!i || i.tagName !== "IMG" || !/\bimg\//.test(i.getAttribute("src") || "")) return;
    const n = +(i.dataset.n || 0); i.classList.add("bad"); if (n > 4) return; i.dataset.n = n + 1; const u = i.getAttribute("src").split("?")[0];
    setTimeout(() => { i.src = (n === 1 ? u.replace(/\.webp$/, ".jpg") : u) + "?again=" + (n + 1); }, [500, 900, 2000, 5000, 10000][n]);
  }, true);
  document.addEventListener("load", (e) => { if (e.target && e.target.tagName === "IMG") e.target.classList.remove("bad"); }, true);
  if ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "localhost") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
