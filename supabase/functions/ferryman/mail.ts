// The Haunted Isles: the ferryman's emails. One look, made of tables and plain styles so that it holds up in every mail program.
export const SITE = "https://thehauntedisles.co.uk/";
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const DISPLAY = "'IM Fell English',Georgia,'Times New Roman',serif", CAPS = "'IM Fell English SC','IM Fell English',Georgia,serif", BODY = "Spectral,Georgia,'Times New Roman',serif";
// Gmail's dark mode turns colours over; the two wrappers keep light words light
const keep = (h: string) => `<span class="gm-s"><span class="gm-d">${h}</span></span>`;
export const h1 = (t: string) => `<h1 class="h" style="margin:0 0 12px;font-family:${DISPLAY};font-weight:400;font-size:34px;line-height:1.1;color:#e9e2d0">${keep(esc(t))}</h1>`;
export const p = (t: string, x = "") => `<p style="margin:0 0 16px;font-family:${BODY};font-size:17px;line-height:1.55;color:#d6cfbd;${x}">${keep(t)}</p>`;
export const eyebrow = (t: string) => `<p style="margin:0 0 8px;font-family:${CAPS};font-size:14px;letter-spacing:2px;color:#e9a24a">${keep(esc(t))}</p>`;
export const button = (t: string, u: string) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 6px"><tr><td bgcolor="#e9a24a" style="background:#e9a24a;border-radius:99px"><a href="${esc(u)}" style="display:inline-block;padding:14px 28px;font-family:${CAPS};font-size:17px;letter-spacing:1px;color:#1a1208;text-decoration:none">${esc(t)}</a></td></tr></table>`;

export function shell(o: { title: string; pre: string; top: string; body: string; foot: string }) {
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><meta name="format-detection" content="telephone=no,date=no,address=no,email=no"><title>${esc(o.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Spectral:wght@400&display=swap" rel="stylesheet">
<style>:root{color-scheme:dark;supported-color-schemes:dark}body{margin:0;padding:0;background:#0d100f}u + .body .gm-s{background:#000;mix-blend-mode:screen}u + .body .gm-d{background:#000;mix-blend-mode:difference}a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}img{border:0;outline:none}@media (max-width:480px){.pad{padding-left:20px!important;padding-right:20px!important}.h{font-size:30px!important}}</style></head>
<body class="body" bgcolor="#0d100f" style="margin:0;padding:0;background:#0d100f">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.pre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0d100f" style="background:#0d100f;background-image:linear-gradient(#0d100f,#0d100f)"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
<tr><td style="line-height:0">${o.top}</td></tr>
<tr><td class="pad" style="padding:26px 34px 30px">${o.body}</td></tr>
<tr><td class="pad" style="padding:18px 34px 44px;border-top:1px solid #232c28"><p style="margin:0;font-family:${BODY};font-size:13px;line-height:1.55;color:#a8a494">${o.foot}</p></td></tr>
</table></td></tr></table></body></html>`;
}
// The same email in Japanese (James, 2 January 2027, 14:40): the reader's own Mincho lettering and nothing fetched for it, no slant, and no space between letters except in the code
const MINCHO = "'Hiragino Mincho ProN','Hiragino Mincho Pro','Yu Mincho','Noto Serif JP',serif";
const japanese = (h: string) => h.replace('lang="en-GB"', 'lang="ja"').replace(/<link href="https:\/\/fonts[^>]*>\n?/, "").replaceAll(DISPLAY, MINCHO).replaceAll(CAPS, MINCHO).replaceAll(BODY, MINCHO).replace(/letter-spacing:[12]px/g, "letter-spacing:0").replace(/font-style:italic/g, "font-style:normal").replace(/line-height:1\.(1|15|2|35|4|55)([;"])/g, "line-height:1.75$2");
export const lantern = `<img src="${SITE}email/lantern.gif" width="600" alt="A lantern on a post, with dark water behind it" style="display:block;width:100%;max-width:600px;height:auto">`;
const codeBox = (code: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 20px"><tr><td align="center" bgcolor="#151a18" style="background:#151a18;background-image:linear-gradient(#151a18,#151a18);border:1px solid #3a2f1c;border-radius:12px;padding:20px 8px 18px;font-family:${DISPLAY};font-size:42px;line-height:1;letter-spacing:9px;color:#f3c27a">${keep(esc(code))}</td></tr></table>`;
const homeJa = `<a href="${SITE}ja/" style="color:#a8a494">The Haunted Isles</a>`;
const home = `<a href="${SITE}" style="color:#a8a494">The Haunted Isles</a>`;

export function codeMail(code: string, ja = false) {
  if (ja) return {
    subject: `${code} は The Haunted Isles のログイン用コードです`,
    html: japanese(shell({
      title: "ログイン用コード", pre: "渡し守が、明かりをつけて待っています。", top: lantern.replace("A lantern on a post, with dark water behind it", "柱に掛かった提灯と、そのうしろの暗い水"),
      body: h1("渡し守が待っています") + p("この数字を伝えると、向こう岸へ渡してくれます。") + codeBox(code) + p("一時間のあいだ使えます。", "margin-bottom:0"),
      foot: `お心当たりのないときは、このメールを無視してください。<br>${homeJa}`,
    })),
    text: `渡し守が待っています。\n\nこの数字を伝えると、向こう岸へ渡してくれます。\n\n${code}\n\n一時間のあいだ使えます。お心当たりのないときは、このメールを無視してください。\n\nThe Haunted Isles\n${SITE}ja/`,
  };
  return {
    subject: `${code} is your code for The Haunted Isles`,
    html: shell({
      title: "Your code", pre: "The ferryman has kept the light on for you.", top: lantern,
      body: h1("The ferryman's waiting") + p("Tell him these numbers and he'll take you across.") +
        codeBox(code) +
        p("They're good for an hour.", "margin-bottom:0"),
      foot: `If you didn't ask for a code, you can ignore this.<br>${home}`,
    }),
    text: `The ferryman's waiting.\n\nTell him these numbers and he'll take you across:\n\n${code}\n\nThey're good for an hour. If you didn't ask for a code, you can ignore this.\n\nThe Haunted Isles\n${SITE}`,
  };
}

const TEMPER = ["", "Keeps to itself", "Wants company", "Plays tricks", "Follows you", "Means you harm"];
const TEMPER_JA = ["", "こちらにかまわない", "そばにいてほしがる", "いたずらをする", "ついてくる", "害をなす"];
const PLACE_JA = ["私有地。外から見る", "誰でも入れる", "入場券か見学ツアー", "泊まれる", "人里離れた場所", "危険な場所"];
const PLACE = ["Private. Look from outside", "Open to everyone", "Ticket or tour", "Stay the night", "A long way from anybody", "Dangerous ground"];
// deno-lint-ignore no-explicit-any
type Place = any;
export function inviteMail(o: { from: string; name: string; date: string; note: string; stops: Place[]; link: string; stop: string; ja?: boolean; english?: string }) {
  const ja = !!o.ja, T = ja ? { trip: "幽霊めぐりの旅", see: "旅を見る", more: (n: number) => `ほか${n}か所。`, to: (a: string, b: string) => `${a}から${b}へ`, subject: (t: string) => `${o.from}さんからの誘い：${t}`, going: `${o.from}さんが出かけます。あなたにも、一緒に来てほしいそうです。`, by: `${o.from}さんに頼まれて、渡し守がお届けしました。`, stop: "招待はもういりません", temper: TEMPER_JA, place: PLACE_JA, comma: "、" }
    : { trip: "a haunted road trip", see: "See the trip", more: (n: number) => `And ${n} more.`, to: (a: string, b: string) => a + " to " + b, subject: (t: string) => `${o.from} wants you to come: ${t}`, going: `${o.from} is going, and wants you to come too.`, by: `${o.from} asked the ferryman to bring you this.`, stop: "Don't bring me any more", temper: TEMPER, place: PLACE, comma: ", " };
  const S = o.stops, lead = S.find((x) => x.et && x.et.w >= x.et.h) || S.find((x) => x.im) || S.find((x) => x.et);
  const old = (x: Place) => x.et && (x.et.w >= x.et.h || !x.im), pic = (x: Place) => SITE + "img/" + (old(x) ? x.et.f : x.im.f) + ".jpg", alt = (x: Place) => ((old(x) && x.et.cap) || x.n);
  const day = o.date ? new Date(o.date + "T12:00:00Z").toLocaleDateString(ja ? "ja-JP" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";
  const top = !lead ? lantern : `<img src="${pic(lead)}" width="600" alt="${esc(alt(lead))}" style="display:block;width:100%;max-width:600px;height:auto">`;
  const cell = (src: string, w: number, h: number, t: string) => `<td valign="middle" width="50%" style="padding:8px 6px 8px 10px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td><img src="${SITE}email/${src}" width="${w}" height="${h}" alt="" style="display:block"></td><td style="padding-left:9px;font-family:${DISPLAY};font-size:16px;line-height:1.2;color:#e9e2d0">${keep(esc(t))}</td></tr></table></td>`;
  const stops = S.slice(0, 8).map((x, i) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#151a18" style="margin:0 0 14px;background:#151a18;background-image:linear-gradient(#151a18,#151a18);border:1px solid #232c28;border-radius:12px;border-collapse:separate;overflow:hidden">
${x === lead || !(x.im || x.et) ? "" : `<tr><td style="line-height:0"><img src="${pic(x)}" width="530" alt="${esc(alt(x))}" style="display:block;width:100%;height:auto;border-radius:12px 12px 0 0"></td></tr>`}
<tr><td style="padding:16px 18px 14px"><p style="margin:0 0 2px;font-family:${DISPLAY};font-size:24px;line-height:1.15;color:#e9e2d0">${keep(`<span style="color:#e9a24a">${i + 1}.</span> ${esc(x.n)}`)}</p><p style="margin:0 0 8px;font-family:${BODY};font-size:14px;color:#a8a494">${keep(esc(x.pl))}</p><p style="margin:0 0 12px;font-family:${DISPLAY};font-style:italic;font-size:18px;line-height:1.35;color:#d6cfbd">${keep(esc(x.tag))}</p>
${x.g && x.g[0] ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0a0e0d" style="background:#0a0e0d;background-image:linear-gradient(#0a0e0d,#0a0e0d);border-radius:8px"><tr>${x.g[2] ? cell(`ghost${x.g[2]}.png`, 44, 44, T.temper[x.g[2]]) : ""}${cell(`place${x.g[3]}.png`, 44, 44, T.place[x.g[3]])}</tr></table>` : ""}
</td></tr></table>`).join("") + (S.length > 8 ? p(T.more(S.length - 8)) : "");
  const title = o.name || (S.length > 1 ? T.to(S[0].n, S[S.length - 1].n) : S[0].n);
  return {
    subject: T.subject(title),
    html: (ja ? japanese : (h: string) => h)(shell({
      title, pre: `${day ? day + (ja ? "。" : ". ") : ""}${S.map((x) => x.n).join(T.comma)}`, top,
      body: eyebrow(T.trip) + h1(title) + (day ? p(esc(day), `font-family:${DISPLAY};font-style:italic;font-size:20px;color:#e3dcc9;margin-bottom:12px`) : "") +
        p(esc(T.going)) +
        (o.note ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px"><tr><td style="border-left:2px solid #e9a24a;padding:2px 0 2px 14px;font-family:${DISPLAY};font-style:italic;font-size:19px;line-height:1.4;color:#e9e2d0">${keep(esc(o.note))}</td></tr></table>` : "") +
        button(T.see, o.link) + `<div style="height:26px;line-height:26px">&nbsp;</div>` + stops + button(T.see, o.link),
      foot: `${esc(T.by)} <a href="${esc(o.stop)}" style="color:#a8a494">${T.stop}</a>${ja && o.english ? `<br><a href="${esc(o.english)}" lang="en" style="color:#a8a494">See the trip in English</a>` : ""}<br>${ja ? homeJa : home}`,
    })),
    text: ja ? `${T.going}\n\n${title}${day ? "\n" + day : ""}${o.note ? `\n\n「${o.note}」` : ""}\n\n${S.map((x, i) => `${i + 1}. ${x.n}、${x.pl}\n   ${x.tag}`).join("\n")}\n\n旅を見る：${o.link}\n\n招待はもういりません：${o.stop}${o.english ? `\n\nSee the trip in English: ${o.english}` : ""}\n\nThe Haunted Isles\n${SITE}ja/` : `${o.from} is going on a haunted road trip, and wants you to come too.\n\n${title}${day ? "\n" + day : ""}${o.note ? `\n\n"${o.note}"` : ""}\n\n${S.map((x, i) => `${i + 1}. ${x.n}, ${x.pl}\n   ${x.tag}`).join("\n")}\n\nSee the trip: ${o.link}\n\nDon't bring me any more: ${o.stop}\n\nThe Haunted Isles\n${SITE}`,
  };
}

// What somebody sent the ferryman from their ghost diary, passed on to his own address. It is for James to read, so it is plain.
export function reportMail(o: { words: string; name: string; show: boolean; pictures: number; from: string; at: string }) {
  const where = (o.words.match(/^Where:\n([^\n]+)/m) || [])[1] || "", title = where ? "Seen at " + where.slice(0, 70) : "Something somebody saw";
  const when = new Date(o.at).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "long", timeStyle: "short" });
  const facts: [string, string][] = [["From", o.from], ["Name to use", o.name || "None given"], ["May go on the site", o.show ? "Yes, if it's chosen" : "No"], ["Pictures in their diary", String(o.pictures)], ["Sent", when]];
  return {
    subject: ("For the ferryman: " + title).slice(0, 120),
    html: shell({
      title, pre: o.words.replace(/\s+/g, " ").slice(0, 110), top: "",
      body: eyebrow("Sent to the ferryman") + h1(title) + o.words.split(/\n{2,}/).map((x) => p(esc(x).replace(/\n/g, "<br>"))).join("") +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:10px 0 0;border-top:1px solid #232c28">` + facts.map(([k, v]) => `<tr><td style="padding:9px 14px 0 0;font-family:${BODY};font-size:14px;line-height:1.4;color:#a8a494;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:9px 0 0;font-family:${BODY};font-size:15px;line-height:1.4;color:#d6cfbd">${esc(v)}</td></tr>`).join("") + "</table>",
      foot: `Reply to this email to write to them. Nothing goes on the site until they have been asked.<br>${home}`,
    }),
    text: `Sent to the ferryman\n\n${o.words}\n\n` + facts.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nReply to this email to write to them. Nothing goes on the site until they have been asked.\n\nThe Haunted Isles\n${SITE}`,
  };
}

// A warning to James that the day's emails are running out. The red circle is so that he can see it in a full inbox (James, 30 December 2026)
export function warnMail(o: { kind: string; all: number; invites: number }) {
  const pay = "Go to resend.com and move to the Pro plan. Then ask Claude to raise the site's own limit, because paying won't lift that by itself.";
  const W: Record<string, [string, string[]]> = {
    soon: [`${o.all} of today's 90 emails have gone`, ["Nobody has been turned away yet. If it gets to 90, people won't be able to get a sign-in code until tomorrow.", pay]],
    full: ["today's emails have run out", ["All 90 have gone, so nobody can get a sign-in code until tomorrow. They're being told that, and everything else on the site still works.", pay]],
    invites: ["today's 40 invitations have gone", ["People can't email a trip to a friend until tomorrow. They can still send a link, and signing in still works.", "If this keeps happening: " + pay.charAt(0).toLowerCase() + pay.slice(1)]],
    test: ["this is a test warning", ["The warnings are working. A real one will look like this, and come to this address.", "You'll get one when 60 of the day's 90 emails have gone, another if all 90 go, and one if the 40 for invitations run out. Each comes once a day at most."]],
  };
  const [t, L] = W[o.kind] || W.test, count = `In the last day: ${o.all} emails, and ${o.invites} of them were invitations.`, title = t.charAt(0).toUpperCase() + t.slice(1);
  return {
    subject: `\u{1F534} Haunted Isles: ${t}`,
    html: shell({ title, pre: L[0], top: "", body: eyebrow("A warning about emails") + h1(title) + L.map((x) => p(esc(x))).join("") + p(esc(count), "color:#a8a494;font-size:15px"), foot: home }),
    text: `${title}\n\n${L.join("\n\n")}\n\n${count}\n\nThe Haunted Isles\n${SITE}`,
  };
}
