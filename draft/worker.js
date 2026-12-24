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
    r = new Response(r.body, r); r.headers.set("X-Robots-Tag", "noindex, nofollow");
    if (!(r.headers.get("content-type") || "").includes("text/html")) return r;
    return new HTMLRewriter().on("body", { element(e) { e.append(MARK, { html: true }); } }).on("title", { element(e) { e.prepend("DRAFT: "); } }).transform(r);
  }
};
