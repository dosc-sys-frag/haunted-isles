/* How to put the site's icon on a phone (James, 30 December 2026, 17:55). js/nav.js fetches this when "Add this site to your phone" is tapped. On Android the phone asks by itself, when it can. An iPhone has no way for a page to do it, so this says how. An iPhone keeps the icon's own copy of everything apart from Safari's, which is why it asks for the town again */
(() => {
  const U = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(U) || (/Macintosh/.test(U) && navigator.maxTouchPoints > 1), inside = /FBAN|FBAV|Instagram|Line\/|Twitter|TikTok|Snapchat/i.test(U), other = ios && /CriOS|FxiOS|EdgiOS/.test(U);
  const li = (L) => "<ol class=\"ph-how\">" + L.map((x) => "<li>" + x + "</li>").join("") + "</ol>";
  const how = inside ? "<p>You're reading this inside another app, and it can't be done from here. Open thehauntedisles.co.uk in " + (ios ? "Safari" : "Chrome") + ", then open the menu there and tap Add this site to your phone.</p>"
    : ios ? "<p>The Haunted Isles will have an icon beside your apps, and it'll open like one.</p>" + li([other ? "Tap the Share button. It's a square with an arrow coming out of the top." : "Tap the Share button. It's a square with an arrow coming out of the top. If you can't see it, tap the three dots at the bottom of the screen first.", "Scroll down and tap <b>Add to Home Screen</b>.", "Tap <b>Add</b>."]) + "<p>An iPhone keeps it apart from Safari, so the first time you open it you'll have to give your town, and sign in if you've got an account.</p>"
    : "<p>The Haunted Isles will have an icon beside your apps, and it'll open like one.</p>" + li(["Tap the three dots, at the top or the bottom of the screen.", "Tap <b>Add to Home screen</b>. Some phones say <b>Install app</b>.", "Tap <b>Add</b> or <b>Install</b>."]);
  window.OnPhone = (back) => {
    const box = document.createElement("div"); box.className = "ly sheet"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Add this site to your phone");
    box.innerHTML = '<style>.ph-how{margin:0 0 16px;padding-left:1.3em;color:var(--bone)}.ph-how li{margin:0 0 10px;padding-left:4px}.ph-how b{font-weight:600}</style><div class="ly-in" tabindex="-1"><button type="button" class="ly-x"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span>Close</span></button><div class="ly-b"><h3>Add this site to your phone</h3>' + how + "</div></div>";
    const shut = () => { box.remove(); document.documentElement.classList.remove("ly-on"); removeEventListener("keydown", key); if (back && back.isConnected) back.focus({ preventScroll: true }); }, key = (e) => { if (e.key === "Escape") shut(); };
    box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".ly-x")) shut(); }); addEventListener("keydown", key);
    document.body.append(box); document.documentElement.classList.add("ly-on"); box.querySelector(".ly-in").focus({ preventScroll: true });
  };
})();
