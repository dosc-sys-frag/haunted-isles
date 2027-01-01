/* Keeps pictures, lettering and sounds that have been seen or heard. Pages, words and code always come from the site first, so changes show straight away; the last copy is used only when the site cannot be reached or takes over a second and a half.
   If a picture is replaced under the same name, change the number. */
const KEEP = "hi-pics-10", LAST = "hi-last";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("hi-pics-") && x !== KEEP).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || e.request.headers.has("range")) return;
  if (!/\/(img|audio|fonts)\//.test(u.pathname)) {
    if (!/(\/|\.html|\.js|\.css|\.json)$/.test(u.pathname) || /sw\.js$/.test(u.pathname)) return;
    const k = u.origin + u.pathname;
    /* a script or a style sheet with its mark on it (tools/stamp.py) never changes, so a kept copy is used at once. So is one with its version in its name (js/maplibre-4.7.1.js). A new mark is a new file; the one before it is kept too, for a page that is still open */
    if (/^\?v=\w+$/.test(u.search) || /-\d+\.\d+\.\d+\.(js|css)$/.test(u.pathname)) {
      e.respondWith(caches.open(LAST).then(async (c) => {
        const hit = await c.match(e.request.url); if (hit) return hit;
        const ask = (q) => fetch(q).then((r) => { if (r.status === 200 && r.type === "basic" && !r.redirected) { const copy = r.clone(); c.put(e.request.url, copy).then(() => c.keys()).then((all) => all.filter((x) => { const y = new URL(x.url); return y.pathname === u.pathname && y.search; }).slice(0, -2).forEach((x) => c.delete(x))).catch(() => {}); } return r; });
        const net = ask(e.request); net.catch(() => {});
        return Promise.any([net, new Promise((ok) => setTimeout(ok, 3000)).then(() => ask(new Request(e.request.url, { cache: "reload" })))]).catch(async () => (await c.match(k, { ignoreSearch: true })) || net);
      })); return;
    }
    e.respondWith(caches.open(LAST).then(async (c) => {
      const ask = (q) => fetch(q).then((r) => { if (r.status === 200 && r.type === "basic" && !r.redirected) c.put(k, r.clone()).catch(() => {}); return r; }), net = ask(e.request);
      net.catch(() => {}); const old = await c.match(k);
      /* never seen before, and no answer after three seconds: ask again, and take whichever comes first */
      if (!old) return Promise.any([net, new Promise((ok) => setTimeout(ok, 3000)).then(() => ask(new Request(k + u.search, { cache: "reload" })))]).catch(() => net);
      return Promise.race([net.then((r) => (r.status < 500 && r.status !== 429 ? r : old), () => old), new Promise((ok) => setTimeout(() => ok(old), 1500))]);
    })); return;
  }
  const key = u.origin + u.pathname;
  e.respondWith(caches.open(KEEP).then(async (c) => { const hit = await c.match(key); if (hit) return hit; const net = fetch(e.request); net.catch(() => {});
    /* a picture that hasn't begun to come after five seconds is asked for again, as a page is, and whichever comes first is used */
    const r = await (/\/img\//.test(u.pathname) ? Promise.any([net, new Promise((ok) => setTimeout(ok, 5000)).then(() => fetch(new Request(key, { cache: "reload" })))]).catch(() => net) : net); if (r.status === 200 && r.type === "basic") c.put(key, r.clone()).catch(() => {}); return r; }));
});
