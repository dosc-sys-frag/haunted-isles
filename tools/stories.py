"""Writes stories.html and one page for each file in content/stories. Run by build.py.
hidden=True keeps them out of the menu and out of search engines."""
import glob, html, json, re
import bed
FILES = {x['id']: x for x in __import__('json').load(open('content/files.json', encoding='utf8'))}
import head
HIDDEN = False
e = lambda s: html.escape(str(s), quote=True)
HEAD = '''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>%s</title>
<meta name="description" content="%s">
''' + ('<meta name="robots" content="noindex">\n' if HIDDEN else '') + '''<meta name="theme-color" content="#04070a">
%s
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Spectral:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link href="css/base.css" rel="stylesheet">
<link href="css/story.css" rel="stylesheet">
</head>
'''
def block(b):
    t = b['t']
    if t == 'p': return f"<p>{b['x']}</p>"
    if t == 'watch': return f"<p class=\"watch\">{b['x']}</p>"
    if t == 'hold': return f"<button type=\"button\" class=\"hold\">{b['x']}</button>"
    if b.get('file') and t != 'img':
        x = FILES[b['file']]; head = f"<span class=\"fd\">{x['when']} &middot; {x['where']}</span><b>{x['title']}</b><span>{x.get('film') or x['line']}</span>"
        if t == 'link': return f"<div class=\"filecard nopic\">{head}<a class=\"fo\" href=\"{e(b['u'])}\" target=\"_blank\" rel=\"noopener\">{b['x']}</a><small>{b['by']}</small></div>"
        if t == 'audio': return f"<div class=\"filecard nopic\">{head}<audio controls preload=\"none\"><source src=\"{e(b['src'])}\" type=\"audio/mpeg\"><source src=\"{e(b['alt'])}\" type=\"audio/ogg\"></audio><p class=\"gone\" hidden><a href=\"{e(b['page'])}\" rel=\"noopener\">Listen on Wikimedia Commons</a></p><small>{b['by']}. <a href=\"{e(b['page'])}\" target=\"_blank\" rel=\"noopener\">Listen there</a> if it won't play here.</small></div>"
        if t == 'video': return f"<div class=\"filecard nopic vid\" data-yt=\"{b['yt']}\" data-label=\"{e(b['label'])}\">{head}<div class=\"vf\"><button type=\"button\" class=\"go\">Play the film</button></div><small>{b['by']}. <a href=\"https://www.youtube.com/watch?v={b['yt']}\" target=\"_blank\" rel=\"noopener\">Watch it there</a> if it won't play here.</small></div>"
    if t == 'link': return f"<div class=\"media\"><a href=\"{e(b['u'])}\" target=\"_blank\" rel=\"noopener\">{b['x']}</a><small>{b['by']}</small></div>"
    if t == 'img' and b.get('file'):
        x = FILES[b['file']]; o = x.get('open')
        return (f"<figure class=\"filecard\"><a href=\"img/{b['f']}.jpg\" target=\"_blank\"><img fetchpriority=\"low\" decoding=\"async\" src=\"img/{b['f']}.webp\" width=\"{b['w']}\" height=\"{b['h']}\" alt=\"{e(b['alt'])}\"></a>"
                f"<span class=\"fd\">{x['when']} &middot; {x['where']}</span><b>{x['title']}</b><span>{b.get('cap') or x['line']}</span>"
                + (f"<a class=\"fo\" href=\"{e(o[2])}\" target=\"_blank\" rel=\"noopener\">{o[0]}</a><small>{o[1]}</small>" if o else "") + "</figure>")
    if t == 'img': return f"<figure class=\"media\"><a href=\"img/{b['f']}.jpg\" target=\"_blank\"><img fetchpriority=\"low\" decoding=\"async\" src=\"img/{b['f']}.webp\" width=\"{b['w']}\" height=\"{b['h']}\" alt=\"{e(b['alt'])}\"></a><small>{b.get('cap', '')}</small></figure>"
    if t == 'audio': return f"<div class=\"media\"><b>{b['label']}</b><audio controls preload=\"none\"><source src=\"{e(b['src'])}\" type=\"audio/mpeg\"><source src=\"{e(b['alt'])}\" type=\"audio/ogg\"></audio><p class=\"gone\" hidden><a href=\"{e(b['page'])}\" rel=\"noopener\">Listen on Wikimedia Commons</a></p><small>{b['by']}. <a href=\"{e(b['page'])}\" target=\"_blank\" rel=\"noopener\">Listen there</a> if it won't play here.</small></div>"
    if t == 'video': return f"<div class=\"media vid\" data-yt=\"{b['yt']}\" data-label=\"{e(b['label'])}\"><b>{b['label']}</b><div class=\"vf\"><button type=\"button\" class=\"go\">Play the film</button></div><small>{b['by']}. <a href=\"https://www.youtube.com/watch?v={b['yt']}\" target=\"_blank\" rel=\"noopener\">Watch it there</a> if it won't play here.</small></div>"
    raise ValueError(t)
CUE = lambda x: re.sub(r'\[\[(\w+)\|(.*?)\]\]', r'<span data-cue="\1">\2</span>', x)   # [[room|some words]]: what waits for them (js/story.js)
def hidden():
    """A tale that nobody is told about: content/hidden/. It has a page, and nothing on the site leads to it except what it belongs to (the ferryman's star). It isn't on the Tales page, in search, in the sitemap or in any count, it has no share picture, and search engines are asked to leave it alone."""
    for f in sorted(glob.glob('content/hidden/*.json')):
        s = json.load(open(f, encoding='utf8')); w = f"story-{s['id']}.html"
        beats = ''.join(f"<section class=\"beat\" id=\"{b['id']}\"><div class=\"say\">{''.join(block(dict(x, x=CUE(x['x'])) if x['t'] == 'p' else x) for x in b['b'])}</div></section>\n" for b in s['beats'])
        run = {k: s[k] for k in ('id', 'scene', 'way', 'layers', 'bed', 'secret')}; run['steady'] = bed.run(s['bed']); run['beats'] = [{k: b[k] for k in ('id', 's', 'm', 'bed', 'room', 'poke') if k in b} for b in s['beats']]
        cred = ''.join(f'<li><b>{e(c["what"])}</b><a href="{e(c["url"])}" target="_blank" rel="noopener">{e(c["who"])}</a>{"<small>" + c["lic"] + "</small>" if c["lic"] else ""}</li>' for c in s['credits'])
        open(w, 'w', encoding='utf8').write((HEAD % (e(s['title']), e(s['title']), '<meta name="robots" content="noindex,nofollow">\n' + head.ICON)) + f'''<body class="st scroll secret" data-page="stories">
<canvas id="scene" class="fade" aria-hidden="true"></canvas><div class="st-shade"></div>
<header class="st-top"><a href="index.html#g-ferryman">&larr; The ferryman's star</a>{SND}</header>
<main>
<section class="cover"><div class="eyebrow">{e(s['where'])} &middot; {e(s['when'])}</div><h1>{e(s['title'])}</h1><p class="tag">{e(s['tag'])}</p><button type="button" class="go" id="go">{e(s['begin'])}</button></section>
{beats}<section class="after" id="after"><div>{FIN}<h2>Where it happened</h2><p>{s['go']}</p><a class="go" href="index.html#p-{s['place']}">See it on the map</a>
<div class="cred"><h2>Sources and credits</h2><ul class="cr">{cred}</ul></div></div></section>
</main>
{head.NOSCRIPT}
<script type="application/json" id="story">{json.dumps(run, ensure_ascii=False, separators=(',', ':')).replace('<', chr(92) + 'u003c')}</script>
<script src="js/pics.js"></script>
<script src="js/account.js"></script>
<script src="js/sounds.js"></script>
<script src="js/scenes.js"></script>
<script src="js/scene-{s['id']}.js"></script>
<script src="js/ui.js"></script>
<script src="js/story.js"></script>
<script src="js/nav.js"></script>
</body>
</html>
''')
def door(s): return f'<li><a class="door {s["id"]}" href="story-{s["id"]}.html"><picture><source media="(min-width:900px)" srcset="img/st_{s["id"]}_w.jpg"><img src="img/st_{s["id"]}.jpg" alt=""></picture><i class="fx"></i><span><small class="eyebrow">{e(s["where"])}</small><b>{e(s["title"])}</b><span class="tg">{e(s["tag"])}</span><span class="ins">{" &middot; ".join(e(x) for x in s["inside"])}</span></span></a></li>'
SND = '<button type="button" id="snd" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l4 3.5v-11L7 10z"/><path class="wv" d="M14.5 9.5a4 4 0 0 1 0 5M17 7a7.500 7.500 0 0 1 0 10"/><path class="mu" d="M15 10l4 4M19 10l-4 4"/></svg><span>Sound on</span></button>'
# the mark that closes a story: a line, a skull, a line
FIN = '<div class="fin" aria-hidden="true"><i></i><svg viewBox="0 0 48 56"><path fill-rule="evenodd" d="M24 2C11 2 3 11 3 23c0 6 2 10.500 5.500 13.500 1.700 1.500 2.300 3 2.300 5.200v2.300c0 1.700 1.200 2.800 2.800 2.800h1.600v5.200c0 1.100.9 2 2 2h13.600c1.100 0 2-.9 2-2v-5.200h1.600c1.600 0 2.800-1.100 2.800-2.800v-2.300c0-2.200.6-3.700 2.300-5.200C43 33.500 45 29 45 23 45 11 37 2 24 2zM15.200 21.500c4 0 6.600 2.300 6.600 6s-2.900 6.800-6.900 6.800-6.300-2.600-6.300-6.200 2.600-6.600 6.600-6.600zM32.800 21.500c4 0 6.600 3 6.600 6.600s-2.300 6.200-6.300 6.200-6.900-3.100-6.900-6.800 2.600-6 6.600-6zM24 34.500c1.200 1.700 2.900 4.300 2.900 5.700 0 1-.9 1.300-1.600.8L24 40l-1.300 1c-.7.500-1.600.2-1.600-.8 0-1.400 1.700-4 2.900-5.700zM19 47h1.500v5.500H19zM23.250 47h1.500v5.500h-1.500zM27.500 47H29v5.500h-1.500z"/></svg><i></i></div>'
def write():
    S = sorted((json.load(open(f, encoding='utf8')) for f in glob.glob('content/stories/*.json')), key=lambda s: s['order'])
    for s in S:
        tap = s['way'] == 'tap'; beats = ''
        for b in s['beats']:
            ck = f"<span class=\"clock{' long' if len(b['clock']) > 6 else ''}\">{b['clock']}</span>" if b.get('clock') else ''
            beats += f"<section class=\"beat{' wide' if b.get('wide') else ''}\" id=\"{b['id']}\"{' hidden' if tap else ''}><div class=\"say\">{ck}{''.join(block(x) for x in b['b'])}</div></section>\n"
        after = f'''<section class="after" id="after"{' hidden' if tap else ''}><div>{FIN}<h2>Where it happened</h2><p>{s['go']}</p><a class="go" href="index.html#p-{s['place']}">See it on the map</a><button type="button" class="st-star" data-star="story{s['id']}"><span></span></button>
<div class="cred"><h2>Sources and credits</h2><ul class="cr">{''.join(f'<li><b>{e(c["what"])}</b>{c["who"] if not c.get("url") else f"""<a href="{e(c['url'])}" target="_blank" rel="noopener">{c['who']}</a>"""}{'<small>'+c['lic']+'</small>' if c['lic'] else ''}</li>' for c in s['credits'])}</ul></div>
<h2>More fireside tales</h2><ul class="more">{''.join(door(x) for x in S if x['id'] != s['id'])}</ul></div></section>'''
        run = {k: s[k] for k in ('id', 'scene', 'way', 'layers', 'bed')}; run['steady'] = bed.run(s['bed']); run['beats'] = [{k: b[k] for k in ('id', 's', 'm', 'bed', 'room', 'poke', 'ask') if k in b} for b in s['beats']]
        open(f"story-{s['id']}.html", 'w', encoding='utf8').write(HEAD % (*[e(x) for x in head.seen(f"story-{s['id']}.html", s['title'], s['tag'] + ' ' + s['where'] + ', ' + (s['when'][0].lower() + s['when'][1:] if s['when'].startswith('Recorded') else s['when']) + '.')], head.head(f"story-{s['id']}.html", s['title'], s['tag'], 'share_' + s['id'], s['title'], 'article') + head.story(s)) + f'''<body class="st {'tap' if tap else 'scroll'}" data-page="stories">
{f'<img class="still" src="img/{s["still"]}.jpg" alt="">' if s.get('still') else ''}<canvas id="scene" class="fade" aria-hidden="true"></canvas><div class="st-shade"></div>
<header class="st-top"><a href="stories.html">&larr; Fireside tales</a>{SND}</header>
<main>
<section class="cover"><div class="eyebrow">{e(s['where'])} &middot; {e(s['when'])}</div><h1>{e(s['title'])}</h1><p class="tag">{e(s['tag'])}</p><button type="button" class="go" id="go">{e(s['begin'])}</button></section>
{beats}{after}
</main>
{head.NOSCRIPT}
''' + (f'<div class="fireside"><button type="button" class="soft" id="bprev" hidden>Back</button><button type="button" class="go" id="bnext">{e(s["beats"][0].get("ask","Next"))}</button><a class="go" id="bafter" href="#after" hidden>{e(s.get("last","See where it happened"))}</a><span id="count"></span></div>\n' if tap else '') + f'''<script type="application/json" id="story">{json.dumps(run, ensure_ascii=False, separators=(',', ':')).replace('<', chr(92) + 'u003c')}</script>
<script src="js/pics.js"></script>
<script src="js/trips.js"></script>
<script src="js/account.js"></script>
<script src="js/sounds.js"></script>
<script src="js/scenes.js"></script>
<script src="js/ui.js"></script>
<script src="js/story.js"></script>
<script src="js/featured.js"></script>
<script src="js/nav.js"></script>
</body>
</html>
''')
    open('stories.html', 'w', encoding='utf8').write(HEAD.replace('</head>', '<link rel="preload" as="image" href="img/hub_moor.jpg">\n</head>') % (*[e(x) for x in head.seen('stories.html', 'Fireside tales', 'True ghost stories and strange tales from England, Scotland, Wales and Ireland, told by the fire, with the original recordings, documents and pictures.')], head.head('stories.html', 'Fireside tales', 'True ghost stories and strange tales from England, Scotland, Wales and Ireland, told by the fire, with the original recordings, documents and pictures.') + head.crumbs('stories.html', 'Fireside tales')) + f'''<body class="st page" data-page="stories">
<canvas id="scene" aria-hidden="true"></canvas><div class="st-shade"></div>
<div class="st-top hub-snd">{SND}</div>
<main>
<header class="hub-top"><h1>Fireside tales</h1><p>Come and sit down. There's room on this side, out of the smoke, and the fire will last until morning if we keep feeding it.</p><p>Don't mind the eyes, out past the light. They're here most nights, and they don't usually come any closer.</p><p>Now, where were we?</p></header>
<ul class="doors">{''.join(door(s) for s in S)}</ul>
<p class="hub-end">A new one goes up each month.</p>
</main>
{head.NOSCRIPT}
<script src="js/pics.js"></script>
<script src="js/scenes.js"></script>
<script src="js/sounds.js"></script>
<script src="js/stories.js"></script>
<script src="js/nav.js"></script>
</body>
</html>
''')
    hidden()
    return len(S)
