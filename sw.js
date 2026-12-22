/* Keeps pictures and sounds that have been seen or heard. It never touches the pages, the words or the code, so changes to those show straight away.
   If a picture is replaced under the same name, change the number. */
const KEEP = "hi-pics-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("hi-pics-") && x !== KEEP).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || !/\/(img|audio)\//.test(u.pathname) || e.request.headers.has("range")) return;
  const key = u.origin + u.pathname;
  e.respondWith(caches.open(KEEP).then(async (c) => { const hit = await c.match(key); if (hit) return hit; const r = await fetch(e.request); if (r.status === 200 && r.type === "basic") c.put(key, r.clone()).catch(() => {}); return r; }));
});
