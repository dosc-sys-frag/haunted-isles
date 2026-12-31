/* The Haunted Isles: a photograph with your spirit guide in it. James, 31 December 2026, 13:51: "I want the option to be able to take a selfie with it, or be able to take a picture of the environment behind it with it. So strip out all of the other options on the screen and all the other visible artifacts, just the ghost and yourself or the background behind it".
   So while this is open there's the camera's picture and the guide, and at the foot only what's needed to take it. js/veil-pet.js fetches it when Take a photo is pressed. js/veil.js turns the camera round and draws him (shooting, shoot), and js/veil-guide.js keeps him where he's put (pose).
   One finger moves him, two make him bigger or smaller, and a tap gets a trick out of him. What's saved is what was on the screen, with none of the buttons, and nothing written on it. It never leaves the phone unless they send it somewhere themselves. */
window.GuidePhoto = function (X) {
  "use strict";
  const $ = (s) => document.querySelector(s), B = document.body.classList, clamp = X.clamp; let box = null, self = true, on = false, url = "", file = null, pushed = false, busy = false, turn = 0, taught = false; try { taught = !!localStorage.getItem("hi-veil-photo"); } catch (e) { /* private window */ }
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (tag === "button") x.type = "button"; if (cls) x.className = cls; if (text) x.textContent = text; return x; };
  /* the camera's own dark sheet is much thinner here, so that people can be seen. TINT is used for the screen and for what's saved, so the two match */
  const TINT = "rgba(8,20,36,.3)", L = {};
  function build() {
    const st = el("style"); st.textContent = "body.ph-on>:not(#land,#cam,#tint,#ground,#see,#ph,script,style,link){display:none!important}.ph-on #ground{opacity:0}.ph-on.hills #ground{opacity:1}.ph-on #tint{background:" + TINT + "}.ph-self #cam{transform:scaleX(-1)}"
      + "#ph{position:fixed;inset:0;z-index:20;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;color:#eef3ee}#ph button{-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer;font:inherit;color:inherit}"
      + ".ph-foot{position:absolute;left:0;right:0;bottom:0;padding:0 20px calc(20px + env(safe-area-inset-bottom,0px));display:grid;justify-items:center;gap:16px;text-shadow:0 0 6px #04070a,0 0 3px #04070a}.ph-say{margin:0;max-width:300px;text-align:center;font-size:1rem;line-height:1.35;pointer-events:none;transition:opacity .6s}.ph-say.off{opacity:0}"
      + ".ph-pick{display:flex;border-radius:24px;background:rgba(8,14,17,.55);padding:3px}.ph-pick button{min-height:44px;padding:0 18px;border:0;border-radius:22px;background:none;font-size:1rem}.ph-pick button[aria-pressed=true]{background:rgba(238,243,238,.2);color:#fff}"
      + ".ph-row{width:100%;max-width:420px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center}.ph-row>:first-child{justify-self:start}#ph .ph-plain{min-height:48px;padding:0 6px;border:0;background:none;font-size:1.05rem;text-shadow:inherit}"
      + "#ph .ph-take{width:76px;height:76px;border-radius:50%;border:4px solid #fff;background:radial-gradient(closest-side,rgba(255,255,255,.94) 74%,transparent 78%);box-shadow:0 0 14px rgba(0,0,0,.45);transition:transform .12s}#ph .ph-take:active{transform:scale(.92)}#ph .ph-take:disabled{opacity:.4}"
      + ".ph-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.ph-flash.go{animation:ph-f .45s ease-out}@keyframes ph-f{from{opacity:.75}}"
      + ".ph-done{position:absolute;inset:0;background:#04070a;display:grid;grid-template-rows:1fr auto;touch-action:auto}.ph-done[hidden]{display:none}.ph-done img{width:100%;height:100%;min-height:0;object-fit:contain;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto}.ph-end{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px))}#ph .ph-end button{min-height:48px;padding:0 18px;border-radius:22px;border:1px solid rgba(169,216,210,.4);background:rgba(169,216,210,.08);color:var(--wisp)}#ph .ph-end .ph-save{border-color:#d9a05a;background:rgba(217,144,63,.14);color:#ffcf87}"
      + "@media(max-height:480px){.ph-foot{gap:8px;padding-bottom:10px}.ph-pick{position:absolute;right:20px;bottom:24px}#ph .ph-take{width:62px;height:62px}}@media(prefers-reduced-motion:reduce){.ph-flash.go{animation:none}}"; document.head.append(st);
    box = el("div"); box.id = "ph"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Take a photo with your spirit guide"); L.say = el("p", "ph-say"); L.say.setAttribute("role", "status"); L.pick = el("div", "ph-pick"); L.me = el("button", "", "Selfie"); L.view = el("button", "", "The view"); L.pick.append(L.me, L.view); L.shut = el("button", "ph-plain", "Close"); L.take = el("button", "ph-take"); L.take.setAttribute("aria-label", "Take the photo");
    const row = el("div", "ph-row"), foot = el("div", "ph-foot"); row.append(L.shut, L.take); foot.append(L.say, L.pick, row); L.flash = el("div", "ph-flash"); L.done = el("div", "ph-done"); L.done.hidden = true; L.img = el("img"); L.img.alt = "Your photo with your spirit guide"; const end = el("div", "ph-end"); L.save = el("button", "ph-save", "Save or share"); L.again = el("button", "", "Take another"); L.out = el("button", "", "Close"); end.append(L.save, L.again, L.out); L.done.append(L.img, end); box.append(foot, L.flash, L.done);
    L.me.onclick = () => face(true); L.view.onclick = () => face(false); L.shut.onclick = L.out.onclick = () => close(); L.take.onclick = take; L.again.onclick = again; L.save.onclick = save; hands(); addEventListener("popstate", () => { if (on && pushed) { pushed = false; close(); } }); addEventListener("keydown", (e) => { if (on && e.key === "Escape") close(); }); addEventListener("resize", () => { const s = Veil.shot(); if (on && s) place(s); });
  }
  /* where he starts. In a selfie he's at one side, behind a shoulder, and otherwise he's in the middle, further off. A finger can put him anywhere, but some of him always stays on the picture */
  const start = () => (self ? { x: innerWidth * 0.76, y: innerHeight * 0.86, h: innerHeight * 0.62 } : { x: innerWidth * 0.5, y: innerHeight * 0.78, h: innerHeight * 0.5 });
  function place(s) { const W = innerWidth, H = innerHeight; s.h = clamp(s.h, H * 0.14, H * 2.2); s.x = clamp(s.x, 0, W); const b = s.b, top = b ? clamp(b[3] / 2 - b[1], 0.2, 1) : 0.95; s.y = clamp(s.y, H * 0.12, H * 0.82 + s.h * top); }   /* y is his feet. The top of him can go down to the last fifth of the picture. It was the first fifth, so he jumped up when he was touched and wouldn't come down again (James, 31 December, 15:43) */
  function hands() {
    const F = new Map(); let two = null, one = null; const mid = () => { const [p, q] = [...F.values()]; return { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, d: Math.hypot(p[0] - q[0], p[1] - q[1]) || 1 }; }, skip = (e) => e.target.closest("button,.ph-done");
    box.addEventListener("pointerdown", (e) => { if (skip(e)) return; F.set(e.pointerId, [e.clientX, e.clientY]); try { box.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ } one = F.size === 1 ? { far: 0, x: e.clientX, y: e.clientY } : null; two = F.size === 2 ? mid() : null; });
    box.addEventListener("pointermove", (e) => { const was = F.get(e.pointerId), s = Veil.shot(); if (!was || !s) return; F.set(e.pointerId, [e.clientX, e.clientY]);
      if (two && F.size === 2) { const m = mid(), k = m.d / two.d, c = s.y - s.h / 2, h0 = s.h; s.h *= k; place(s); const r = s.h / h0; s.x = m.x + (s.x - two.x) * r; s.y = m.y + (c - two.y) * r + s.h / 2; two = m; place(s); learnt(); return; }
      if (!one) return; one.far = Math.max(one.far, Math.hypot(e.clientX - one.x, e.clientY - one.y)); if (one.far < 8) return; s.x += e.clientX - was[0]; s.y += e.clientY - was[1]; place(s); learnt(); });
    const up = (e) => { if (!F.delete(e.pointerId)) return; two = null; if (one && one.far < 8 && e.type === "pointerup") X.trick(); one = null; }; box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up); box.addEventListener("wheel", (e) => { const s = Veil.shot(); if (s && !skip(e)) { e.preventDefault(); s.h *= Math.exp(-e.deltaY / 500); place(s); } }, { passive: false });
  }
  const tell = (t) => { L.say.textContent = t; L.say.classList.toggle("off", !t); }, learnt = () => { if (taught) return; taught = true; try { localStorage.setItem("hi-veil-photo", "1"); } catch (e) { /* private window */ } setTimeout(() => { if (Veil.camera().cam.videoWidth) L.say.classList.add("off"); }, 1200); };
  async function face(v) {
    if (busy && v === self) return; const me = ++turn; self = v; busy = true; L.take.disabled = true; L.me.setAttribute("aria-pressed", v); L.view.setAttribute("aria-pressed", !v); B.toggle("ph-self", v); const s = Object.assign(start(), { self: v, tall: X.height, b: null }); tell("");
    await Veil.shooting(s); if (me !== turn || !on) return; for (let i = 0; i < 40 && !Veil.camera().cam.videoWidth && !Veil.camera().said; i++) await new Promise((ok) => setTimeout(ok, 100)); if (me !== turn || !on) return; busy = false; const c = Veil.camera();
    /* a camera asked for that isn't there gives the other one, and then the picture mustn't be turned round */
    const t = c.cam.srcObject && c.cam.srcObject.getVideoTracks()[0], got = t && t.getSettings ? t.getSettings().facingMode : ""; if (got) B.toggle("ph-self", got === "user"); L.take.disabled = !c.cam.videoWidth; tell(!c.cam.videoWidth ? (c.said || "The camera hasn\u2019t started. Close this and try again.").replace(/ The lines still work without it\.$/, "") : taught ? "" : X.who("Drag him to move him. Pinch to make him bigger or smaller."));
  }
  function open() {
    if (on || !X.pose(true)) return; if (!box) build(); on = true; document.body.append(box); B.add("ph-on"); L.done.hidden = true; face(self);
    /* the phone's Back shuts it. His menu is still taking its own place out of the history, so this waits for that */
    setTimeout(() => { if (on && !pushed) { history.pushState({ photo: 1 }, ""); pushed = true; } }, 800);
  }
  function close() {
    if (!on) return; on = false; turn++; busy = false; B.remove("ph-on", "ph-self"); box.remove(); drop(); Veil.shooting(null); X.pose(false); if (pushed) { pushed = false; history.back(); }
  }
  const drop = () => { if (url) URL.revokeObjectURL(url); url = ""; file = null; L.img.removeAttribute("src"); };
  /* the same as the screen, from the camera's own picture, so it's as sharp as the camera gives it */
  async function take() {
    const { cam } = Veil.camera(), vw = cam.videoWidth, vh = cam.videoHeight, W = innerWidth, H = innerHeight; if (!vw || busy) return; busy = true; const k = Math.max(W / vw, H / vh), z = clamp(1 / k, 2, 3.5), o = document.createElement("canvas"); o.width = Math.round(W * z); o.height = Math.round(H * z); const g = o.getContext("2d"); g.scale(z, z);
    g.save(); if (B.contains("ph-self")) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(cam, (W - vw * k) / 2, (H - vh * k) / 2, vw * k, vh * k); g.restore(); g.fillStyle = TINT; g.fillRect(0, 0, W, H); g.drawImage($("#see"), 0, 0, W, H);
    L.flash.classList.remove("go"); void L.flash.offsetWidth; L.flash.classList.add("go"); X.buzz(20); const b = await new Promise((ok) => o.toBlob(ok, "image/jpeg", 0.92)); busy = false; if (!b || !on) return; drop(); file = new File([b], "spirit-guide.jpg", { type: "image/jpeg" }); url = URL.createObjectURL(b); L.img.src = url; L.save.textContent = can() ? "Save or share" : "Save"; L.done.hidden = false; L.save.focus({ preventScroll: true });
  }
  const can = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { return false; } };
  function again() { L.done.hidden = true; drop(); }
  function save() { if (!file) return; if (can()) return navigator.share({ files: [file] }).catch(() => {}); const a = el("a"); a.href = url; a.download = file.name; a.click(); }
  return { open, close, on: () => on };
};
