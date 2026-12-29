"""One page for each old custom that has a file in content/customs/: customs/<id>/index.html. It's told like a Fireside tale, with the same scenes and sound (js/story.js), and ends on the next time it's held and the way to a ticket. Run by build.py, before places.py.
The date, the times and the ticket link are in "event". After "day" the page says that it has been, by itself."""
import glob, html, json, os, re
import bed, head
from stories import block, SND, FIN
J = lambda f: json.load(open(f, encoding='utf8'))
e = lambda s: html.escape(str(s), quote=True)
def all_(): return [J(f) for f in sorted(glob.glob('content/customs/*.json'))]
def lighter(f):
    """The picture on the card: the share picture as .webp, at the same size. If the share picture changes, delete the .webp and build."""
    if not os.path.exists(f'img/{f}.webp'):
        from PIL import Image
        Image.open(f'img/{f}.jpg').convert('RGB').save(f'img/{f}.webp', quality=82, method=6)
    return f'img/{f}.webp'
def card(c, base=''): return f'<a class="tale" href="customs/{c["id"]}/"><img loading="lazy" src="{lighter("share_" + c["id"])}" alt=""><span><small>{e(c["kind"])}</small><b>{e(c["title"])}</b><em>{e(c["tag"])}</em><i>{e(c["begin"])}</i></span></a>'
def soon():
    """The same card, on Trips and on Places, until the night has been. It takes itself away the day after."""
    return ''.join(f'<div class="soon" data-until="{c["event"]["day"]}" hidden><h2>{e(c["event"]["soon"])}</h2>{card(c)}</div>' for c in all_() if c['event'].get('soon')) + ('<script>(function(){var d=new Date(),t=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);document.querySelectorAll(".soon").forEach(function(x){x.hidden=t>x.dataset.until})})()</script>' if any(c['event'].get('soon') for c in all_()) else '')
def part(x):
    if x['t'] == 'verse': return '<p class="verse">' + '<br>'.join(e(l) for l in x['x']) + '</p>'
    if x['t'] == 'beat': return f'<button type="button" class="beatit"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="26" cy="34" r="19"/><circle cx="26" cy="34" r="14"/><path d="M40 21L58 5"/></svg><span>{e(x["x"])}</span></button>'
    if x['t'] == 'p': return '<p>' + re.sub(r'\[\[(\w+)\|(.*?)\]\]', r'<span data-cue="\1">\2</span>', x['x']) + '</p>'   # [[horn|some words]]: what waits for them (js/story.js)
    return block(x)
def data(c):
    v = c['event']; url = head.SITE + f'customs/{c["id"]}/'; G = J('data/guide.json'); p = next(p for p in G['places'] if p['id'] == v['place'])
    art = {'@type': 'Article', '@id': url, 'url': url, 'headline': c['seo']['title'], 'description': c['seo']['desc'], 'image': head.SITE + f'img/share_{c["id"]}.jpg', 'inLanguage': 'en-GB', 'author': head.JAMES, 'isPartOf': head.HOME, 'citation': [x['url'] for x in c['credits']]}
    ev = {'@type': 'Event', 'name': v['name'], 'startDate': v['start'], 'endDate': v['end'], 'eventStatus': 'https://schema.org/EventScheduled', 'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode', 'description': v['say'], 'image': head.SITE + f'img/{v["im"]["f"]}.jpg', 'url': v['url'],
          'location': {'@type': 'Place', 'name': 'Gibbet Oak Farm', 'address': {'@type': 'PostalAddress', 'streetAddress': 'Appledore Road', 'addressLocality': 'Tenterden', 'addressRegion': 'Kent', 'postalCode': v['postcode'], 'addressCountry': 'GB'}, 'geo': {'@type': 'GeoCoordinates', 'latitude': p['lat'], 'longitude': p['lon']}},
          'organizer': {'@type': 'Organization', 'name': v['by'], 'url': v['url']}, 'offers': {'@type': 'Offer', 'url': v['url'], 'price': v['price'], 'priceCurrency': 'GBP'}}
    return head.ld(art, ev, head.trail(('Almanac', 'almanac.html'), (c['title'], f'customs/{c["id"]}/')))
def write():
    G = {p['id']: p for p in J('data/guide.json')['places']}
    for c in all_():
        v = c['event']; url = f'customs/{c["id"]}/'; beats = ''.join(f'<section class="beat{" wide" if b.get("wide") else ""}{" linger" if b.get("linger") else ""}{" long" if b.get("linger") == 2 else ""}" id="{b["id"]}"><div class="say">{"".join(part(x) for x in b["b"])}</div></section>\n' for b in c['beats'])
        run = {k: c[k] for k in ('id', 'scene', 'way', 'layers', 'bed')}; run['custom'] = 1; run['steady'] = bed.run(c['bed']); run['beats'] = [{k: b[k] for k in ('id', 's', 'm', 'bed', 'room', 'poke') if k in b} for b in c['beats']]
        links = ''.join(f'<li><a href="places/{G[i]["u"]}/" data-p="{i}"><img loading="lazy" src="img/{G[i]["im"]["f"]}_t.jpg" alt=""' + (f' style="object-position:{G[i]["im"]["p"]}"' if G[i]['im'].get('p') else '') + f'><span><b>{e(G[i]["n"])}</b><small>{e(G[i]["pl"])}</small></span></a></li>' for i in c['places'] if i in G)
        im = v['im']
        after = f'''<section class="after ev" id="after"><div>{FIN}
<div id="night" class="ev-on"><p class="ev-by">{e(v["by"])}</p><h2>{e(v["name"])}</h2><p class="ev-day">{e(v["label"])}, near {e(v["near"])}</p>
<img class="ev-im" loading="lazy" src="img/{im["f"]}.webp" width="{im["w"]}" height="{im["h"]}" alt="{e(im["alt"])}">
<div data-next><p>{e(v["say"])}</p><dl>{"".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in v["facts"])}</dl></div><p data-over hidden>{e(v["over"])}</p>
<a class="go" href="{e(v["url"])}" target="_blank" rel="noopener"><span data-next>Get tickets from {e(v["by"])}</span><span data-over hidden>See {e(v["by"])}'s page</span></a><p class="ev-small" data-next>Check the times with them before you travel.</p></div>
<h2>See it for yourself</h2><ul class="ev-pl">{links}</ul>
<div class="cred"><h2>Sources and credits</h2><ul class="cr">{"".join(f"""<li><b>{e(x["what"])}</b><a href="{e(x['url'])}" target="_blank" rel="noopener">{e(x["who"])}</a></li>""" for x in c["credits"])}</ul></div></div></section>'''
        os.makedirs(url, exist_ok=True)
        open(url + 'index.html', 'w', encoding='utf8').write(f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(c["seo"]["title"])}</title>
<meta name="description" content="{e(c["seo"]["desc"])}">
<meta name="theme-color" content="#04070a">
{head.head(url, c["title"], c["tag"], "share_" + c["id"], v["im"]["alt"], "article")}{data(c)}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Spectral:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link href="css/base.css" rel="stylesheet">
<link href="css/story.css" rel="stylesheet">
</head>
<body class="st scroll custom" data-page="almanac">
<canvas id="scene" class="fade" aria-hidden="true"></canvas><div class="st-shade"></div>
<header class="st-top"><a href="almanac.html">&larr; Almanac</a>{SND}</header>
<main>
<section class="cover"><div class="eyebrow">{e(c["where"])} &middot; {e(c["when"])}</div><h1>{e(c["title"])}</h1><p class="tag">{e(c["tag"])}</p><button type="button" class="go" id="go">{e(c["begin"])}</button><a class="ev-first" href="{url}#night" data-next>{e(v["near"].split(",")[0])}, {e(v["label"].split(" ",1)[1])}: tickets</a></section>
{beats}{after}
</main>
<script>(function(){{var d=new Date(),t=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);if(t>"{v["day"]}")document.querySelectorAll("[data-next],[data-over]").forEach(function(x){{x.hidden=x.hasAttribute("data-next")}})}})()</script>
{head.NOSCRIPT}
<script type="application/json" id="story">{json.dumps(run, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>
<script src="js/pics.js"></script>
<script src="js/sounds.js"></script>
<script src="js/scenes.js"></script>
<script src="js/{c["scene"]}.js"></script>
<script src="js/ui.js"></script>
<script src="js/story.js"></script>
<script src="js/nav.js"></script>
</body>
</html>
''')
