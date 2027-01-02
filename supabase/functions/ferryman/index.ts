// The ferryman: everything the site sends by email. { do: "code" | "invite" | "stop" | "tell" }
// Open to anybody, so codes are held back by address, by connection and by day. Invitations are only for somebody who is signed in, and only a few a day.
import { admin, cors, isEmail, json, scramble, send } from "./send.ts";
import { codeMail, inviteMail, reportMail, SITE, warnMail } from "./mail.ts";
const FERRYMAN = "ferryman@thehauntedisles.co.uk";
const clean = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);
const linky = (s: string) => /https?:|www\.|\b[a-z0-9-]+\.(com|co|net|org|io|uk|ru|xyz|info|biz|shop|top|link|me|ly|app|site|online)\b/i.test(s);
// deno-lint-ignore no-explicit-any
type Any = any;
let guide: Any[] | null = null, got = 0, jp: Any[] | null = null, gotJp = 0;

// Tells James when the day's emails are running out. The database says if there's a warning to send, and only once a day for each kind. It goes after the reply, and if it can't be sent, it's tried again the next time.
function warn(sb: Any) {
  const go = (async () => { const { data: w, error } = await sb.rpc("mail_warning"); if (error) throw error; if (w && !(await send(FERRYMAN, warnMail(w)))) await sb.from("mail_warned").update({ at: null }).eq("kind", w.kind); })().catch((e) => console.error("warn", e));
  (globalThis as Any).EdgeRuntime?.waitUntil?.(go);
}
// Why a code was held back, so that the page can say when to try again (James, 30 December 2026). "day": the day's 90 emails have gone. "wait": one went to them less than a minute ago. "hour": too many from them in an hour.
async function held(sb: Any, to: string) {
  const since = (s: number) => new Date(Date.now() - s * 1000).toISOString(), log = () => sb.from("mail_log").select("id", { count: "exact", head: true });
  const { count: all } = await log().gt("at", since(86400)); if ((all ?? 0) >= 90) return "day";
  const { count: now } = await log().eq("kind", "code").eq("to_code", to).gt("at", since(45)); return (now ?? 0) > 0 ? "wait" : "hour";
}
async function code(req: Request, b: Any) {
  if (!isEmail(b.email)) return json(req, { error: "email" }, 400);
  if (!Deno.env.get("RESEND_API_KEY")) return json(req, { error: "off" }, 503);
  const sb = admin(), email = b.email.trim().toLowerCase(), ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const to = await scramble(email), { data: ok, error: e1 } = await sb.rpc("mail_may_send", { p_kind: "code", p_to: to, p_ip: ip ? await scramble("ip " + ip) : "", p_user: null });
  if (e1) throw e1; warn(sb); if (!ok) return json(req, { error: await held(sb, to) }, 429);
  const { data, error } = await sb.auth.admin.generateLink({ type: "magiclink", email });
  if (error || !data?.properties?.email_otp) throw error || new Error("no code");
  return (await send(email, codeMail(data.properties.email_otp, b.lang === "ja"))) ? json(req, { ok: true }) : json(req, { error: "send" }, 502);
}

async function invite(req: Request, b: Any) {
  const sb = admin(), { data: { user } } = await sb.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer /i, ""));
  if (!user?.email) return json(req, { error: "sign-in" }, 401);
  if (!isEmail(b.to)) return json(req, { error: "email" }, 400);
  const from = clean(b.from, 40), name = clean(b.name, 60), note = clean(b.note, 240), who = clean(b.who, 60), date = /^\d{4}-\d\d-\d\d$/.test(b.date || "") ? b.date : "";
  if (!from) return json(req, { error: "from" }, 400);
  if ([from, name, note, who].some(linky)) return json(req, { error: "link" }, 400);
  if (!guide || Date.now() - got > 36e5) { const all = await (await fetch(SITE + "data/guide.json")).json(); guide = all.places;
    /* the short hauntings and the ancient sites, in the same shape. One with no id or no place is an older copy, and is left out */
    const short = (t: string) => t.split(/(?<=[.!?]) (?=[A-Z])/)[0].replace(/\.$/, "");
    guide!.push(...(all.haunts || []).filter((h: Any) => h[6]).map((h: Any) => ({ id: h[6], n: h[2], pl: h[7], tag: short(h[3]), et: h[8] })));
    try { guide!.push(...(await (await fetch(SITE + "data/ancient.json")).json()).filter((a: Any) => a[6]).map((a: Any) => ({ id: a[6], n: a[2], pl: a[7], tag: short(a[4]), et: a[8] }))); } catch (_) { /* the main places are still there */ }
    /* the places in Japan (James, 2 January 2027, 13:24) */
    try { guide!.push(...(await (await fetch(SITE + "data/visit/japan-list.json")).json()).places); } catch (_) { /* the ones here are still there */ } got = Date.now(); }
  /* somebody who's reading in Japanese sends it in Japanese, with the places that are in Japanese laid over the English ones (James, 2 January 2027, 14:40) */
  const ja = b.lang === "ja"; if (ja && (!jp || Date.now() - gotJp > 36e5)) { jp = []; for (const f of ["ja/data/list.json", "ja/data/visit/japan-list.json"]) try { jp.push(...(await (await fetch(SITE + f)).json()).places); } catch (_) { /* the English is still there */ } if (jp.length) gotJp = Date.now(); }
  const by = Object.fromEntries(guide!.concat(ja ? jp! : []).map((x) => [x.id, x])), stops = (Array.isArray(b.stops) ? b.stops : []).slice(0, 24).map((i: string) => by[i]).filter(Boolean);
  if (!stops.length) return json(req, { error: "stops" }, 400);
  if (!Deno.env.get("RESEND_API_KEY")) return json(req, { error: "off" }, 503);
  const { data: id, error } = await sb.rpc("mail_may_send", { p_kind: "invite", p_to: await scramble(b.to), p_ip: "", p_user: user.id });
  if (error) throw error; warn(sb); if (!id) return json(req, { error: "wait" }, 429);
  const q = ["s=" + stops.map((x: Any) => x.id).join(".")]; if (name) q.push("n=" + encodeURIComponent(name)); if (date) q.push("d=" + date); if (who) q.push("w=" + encodeURIComponent(who));
  const stop = SITE + (ja ? "ja/" : "") + "no-more.html#" + id, trip = (l: string) => SITE + l + "trip.html#" + q.join("&");
  return (await send(b.to.trim(), inviteMail({ from, name, date, note, stops, link: trip(ja ? "ja/" : ""), stop, ja, english: trip("") }), user.email)) ? json(req, { ok: true }) : json(req, { error: "send" }, 502);
}

async function stop(req: Request, b: Any) {
  if (!/^[0-9a-f-]{36}$/.test(b.id || "")) return json(req, { error: "id" }, 400);
  const sb = admin(), { data } = await sb.from("mail_log").select("to_code").eq("id", b.id).eq("kind", "invite").maybeSingle();
  if (!data) return json(req, { error: "id" }, 404);
  const { error } = await sb.from("mail_stop").upsert({ to_code: data.to_code }); if (error) throw error;
  return json(req, { ok: true });
}

// What somebody sent him from their ghost diary is already in `reports`, put there by the person themselves. This reads their own row and passes it on to his address, once.
async function tell(req: Request, b: Any) {
  const sb = admin(), { data: { user } } = await sb.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer /i, ""));
  if (!user?.email) return json(req, { error: "sign-in" }, 401);
  if (!/^[0-9a-f-]{36}$/.test(b.id || "")) return json(req, { error: "id" }, 400);
  const { data: r, error } = await sb.from("reports").select("id,words,name,may_show,pictures,sent_at,told").eq("id", b.id).eq("user_id", user.id).maybeSingle();
  if (error) throw error; if (!r) return json(req, { error: "id" }, 404);
  if (r.told) return json(req, { ok: true });
  if (!Deno.env.get("RESEND_API_KEY")) return json(req, { error: "off" }, 503);
  if (!(await send(FERRYMAN, reportMail({ words: r.words, name: r.name, show: r.may_show, pictures: r.pictures, from: user.email, at: r.sent_at }), user.email))) return json(req, { error: "send" }, 502);
  await sb.from("reports").update({ told: new Date().toISOString() }).eq("id", r.id);
  return json(req, { ok: true });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "post" }, 405);
  try { const b = await req.json(), f = { code, invite, stop, tell }[b.do as "code"]; return f ? await f(req, b) : json(req, { error: "do" }, 400); }
  catch (e) { console.error(e); return json(req, { error: "broken" }, 500); }
});
