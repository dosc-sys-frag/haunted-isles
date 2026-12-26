/* Serves the draft copy the way GitHub Pages serves the live one: a folder's address gives its index.html, and .html stays in the address.
   Search engines are told to leave it alone, and every page has a small DRAFT mark so that it can't be mistaken for the live site. */
const MARK = '<div style="position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:2147483647;pointer-events:none;background:#d9903f;color:#17120c;font:700 10px/1 sans-serif;letter-spacing:.12em;padding:3px 8px 4px;border-radius:0 0 6px 6px">DRAFT</div>';
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } });
    const dir = u.pathname.endsWith("/"); if (dir) u.pathname += "index.html";
    let r = await env.ASSETS.fetch(new Request(u, req));
    if (r.status === 404 && !dir && !/\.\w+$/.test(u.pathname)) {
      const v = new URL(u); v.pathname += "/index.html";
      if ((await env.ASSETS.fetch(new Request(v, { method: "HEAD" }))).ok) { const to = new URL(req.url); to.pathname += "/"; return Response.redirect(to.href, 301); }
    }
    /* a wrong address gets the site's own page for it, as it does on GitHub Pages */
    if (r.status === 404 && !/\.(?!html$)\w+$/.test(u.pathname)) { const n = new URL(u); n.pathname = "/404.html"; n.search = ""; const m = await env.ASSETS.fetch(new Request(n)); if (m.ok) r = new Response(m.body, { status: 404, headers: m.headers }); }
    r = new Response(r.body, r); r.headers.set("X-Robots-Tag", "noindex, nofollow");
    /* an iPhone asks for a sound a piece at a time and won't play one that comes whole */
    const want = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") || "");
    if (want && r.status === 200 && /\/audio\//.test(u.pathname)) {
      const all = await r.arrayBuffer(), from = +want[1], to = Math.min(want[2] ? +want[2] : all.byteLength - 1, all.byteLength - 1), h = new Headers(r.headers);
      h.set("accept-ranges", "bytes"); h.delete("content-length");
      if (from > to) { h.set("content-range", "bytes */" + all.byteLength); return new Response(null, { status: 416, headers: h }); }
      h.set("content-range", "bytes " + from + "-" + to + "/" + all.byteLength); return new Response(all.slice(from, to + 1), { status: 206, headers: h });
    }
    if (!(r.headers.get("content-type") || "").includes("text/html")) return r;
    return new HTMLRewriter().on("body", { element(e) { e.append(MARK, { html: true }); } }).on("title", { element(e) { e.prepend("DRAFT: "); } }).transform(r);
  }
};
