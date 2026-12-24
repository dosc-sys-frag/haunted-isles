/* Keeps pictures and sounds that have been seen or heard. Pages, words and code always come from the site first, so changes show straight away; the last copy is used only when the site cannot be reached or takes over a second and a half.
   If a picture is replaced under the same name, change the number. */
const KEEP = "hi-pics-7", LAST = "hi-last";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("hi-pics-7") && x !== KEEP).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || e.request.headers.has("range")) return;
  if (!/\/(img|audio)\//.test(u.pathname)) {
    if (!/(\/|\.html|\.js|\.css|\.json)$/.test(u.pathname) || /sw\.js$/.test(u.pathname)) return;
    const k = u.origin + u.pathname;
    e.respondWith(caches.open(LAST).then(async (c) => {
      const ask = (q) => fetch(q).then((r) => { if (r.status === 200 && r.type === "basic" && !r.redirected) c.put(k, r.clone()).catch(() => {}); return r; }), net = ask(e.request);
      net.catch(() => {}); const old = await c.match(k);
      /* never seen before, and no answer after three seconds: ask again, and take whichever comes first */
      if (!old) return Promise.any([net, new Promise((ok) => setTimeout(ok, 3000)).then(() => ask(new Request(k + u.search, { cache: "reload" })))]).catch(() => net);
      return Promise.race([net.then((r) => (r.status < 500 && r.status !== 429 ? r : old), () => old), new Promise((ok) => setTimeout(() => ok(old), 1500))]);
    })); return;
  }
  const key = u.origin + u.pathname;
  e.respondWith(caches.open(KEEP).then(async (c) => { const hit = await c.match(key); if (hit) return hit; const r = await fetch(e.request); if (r.status === 200 && r.type === "basic") c.put(key, r.clone()).catch(() => {}); return r; }));
});
