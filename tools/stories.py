"""Writes stories.html and one page for each file in content/stories. Run by build.py.
hidden=True keeps them out of the menu and out of search engines."""
import glob, html, json, re
ICON = re.search(r'<link rel="icon"[^>]+>', open('index.html', encoding='utf8').read()).group(0)
HIDDEN = False
e = lambda s: html.escape(str(s), quote=True)
HEAD = '''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>%s | The Haunted Isles</title>
<meta name="description" content="%s">
''' + ('<meta name="robots" content="noindex">\n' if HIDDEN else '') + '''<meta name="theme-color" content="#04070a">
''' + ICON.replace('%', '%%') + '''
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
    if t == 'link': return f"<div class=\"media\"><a href=\"{e(b['u'])}\" target=\"_blank\" rel=\"noopener\">{b['x']}</a><small>{b['by']}</small></div>"
    if t == 'img': return f"<figure class=\"media\"><a href=\"img/{b['f']}.jpg\" target=\"_blank\"><img loading=\"lazy\" src=\"img/{b['f']}.jpg\" width=\"{b['w']}\" height=\"{b['h']}\" alt=\"{e(b['alt'])}\"></a><small>{b.get('cap', '')}</small></figure>"
    if t == 'audio': return f"<div class=\"media\"><b>{b['label']}</b><audio controls preload=\"none\"><source src=\"{e(b['src'])}\" type=\"audio/mpeg\"><source src=\"{e(b['alt'])}\" type=\"audio/ogg\"></audio><p class=\"gone\" hidden><a href=\"{e(b['page'])}\" rel=\"noopener\">Listen to it where it is kept</a></p><small>{b['by']}. <a href=\"{e(b['page'])}\" target=\"_blank\" rel=\"noopener\">Listen there</a> if it won't play here.</small></div>"
    if t == 'video': return f"<div class=\"media vid\" data-yt=\"{b['yt']}\" data-label=\"{e(b['label'])}\"><b>{b['label']}</b><div class=\"vf\"><button type=\"button\" class=\"go\">Play the film</button></div><small>{b['by']}. <a href=\"https://www.youtube.com/watch?v={b['yt']}\" target=\"_blank\" rel=\"noopener\">Watch it there</a> if it won't play here.</small></div>"
    raise ValueError(t)
def door(s): return f'<li><a class="door {s["id"]}" href="story-{s["id"]}.html"><img src="img/st_{s["id"]}.jpg" alt=""><i class="fx"></i><span><small class="eyebrow">{e(s["where"])}</small><b>{e(s["title"])}</b><span class="tg">{e(s["tag"])}</span><span class="ins">{" &middot; ".join(e(x) for x in s["inside"])}</span></span></a></li>'
SND = '<button type="button" id="snd" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l4 3.5v-11L7 10z"/><path class="wv" d="M14.5 9.5a4 4 0 0 1 0 5M17 7a7.500 7.500 0 0 1 0 10"/><path class="mu" d="M15 10l4 4M19 10l-4 4"/></svg><span>Sound off</span></button>'
def write():
    S = sorted((json.load(open(f, encoding='utf8')) for f in glob.glob('content/stories/*.json')), key=lambda s: s['order'])
    for s in S:
        tap = s['way'] == 'tap'; beats = ''
        for b in s['beats']:
            ck = f"<span class=\"clock{' long' if len(b['clock']) > 6 else ''}\">{b['clock']}</span>" if b.get('clock') else ''
            beats += f"<section class=\"beat{' wide' if b.get('wide') else ''}\" id=\"{b['id']}\"{' hidden' if tap else ''}><div class=\"say\">{ck}{''.join(block(x) for x in b['b'])}</div></section>\n"
        after = f'''<section class="after" id="after"{' hidden' if tap else ''}><div><h2>Where it happened</h2><p>{s['go']}</p><a class="go" href="index.html#p-{s['place']}">See it on the map</a>
<h2>Who it came from</h2><ul class="cr">{''.join(f'<li><b>{e(c["what"])}</b>{c["who"] if not c.get("url") else f"""<a href="{e(c['url'])}" target="_blank" rel="noopener">{c['who']}</a>"""}<small>{c['lic']}</small></li>' for c in s['credits'])}</ul>
<h2>Another one</h2><ul class="more">{''.join(door(x) for x in S if x['id'] != s['id'])}</ul></div></section>'''
        run = {k: s[k] for k in ('id', 'scene', 'way', 'layers', 'bed')}; run['beats'] = [{k: b[k] for k in ('id', 's', 'm', 'bed', 'room', 'poke') if k in b} for b in s['beats']]
        open(f"story-{s['id']}.html", 'w', encoding='utf8').write(HEAD % (e(s['title']), e(s['tag'])) + f'''<body class="st {'tap' if tap else 'scroll'}">
<canvas id="scene" aria-hidden="true"></canvas><div class="st-shade"></div>
<header class="st-top"><a href="stories.html">&larr; Stories</a>{SND}</header>
<main>
<section class="cover"><div class="eyebrow">{e(s['where'])} &middot; {e(s['when'])}</div><h1>{e(s['title'])}</h1><p class="tag">{e(s['tag'])}</p><button type="button" class="go" id="go">{e(s['begin'])}</button><button type="button" class="soft" id="quiet">Go without sound</button></section>
{beats}{after}
</main>
''' + (f'<div class="fireside"><button type="button" class="soft" id="bprev" hidden>Back</button><button type="button" class="go" id="bnext">{e(s["next"])}</button><a class="go" id="bafter" href="#after" hidden>See where it happened</a><span id="count"></span></div>\n' if tap else '') + f'''<script type="application/json" id="story">{json.dumps(run, ensure_ascii=False, separators=(',', ':')).replace('<', chr(92) + 'u003c')}</script>
<script src="js/sounds.js"></script>
<script src="js/scenes.js"></script>
<script src="js/story.js"></script>
</body>
</html>
''')
    open('stories.html', 'w', encoding='utf8').write(HEAD % ('Stories', 'Ghost stories told in the places they happened, with the sounds and the film that people brought back.') + f'''<body class="st page" data-page="stories">
<canvas id="scene" aria-hidden="true"></canvas><div class="st-shade"></div>
<main>
<header class="hub-top"><h1>Stories</h1><p>For after dark, with the sound up. All of them come from real places, and somebody brought something back from each.</p></header>
<ul class="doors">{''.join(door(s) for s in S)}</ul>
<p class="hub-end">There's a new one every month.</p>
</main>
<script src="js/scenes.js"></script>
<script src="js/stories.js"></script>
<script src="js/nav.js"></script>
</body>
</html>
''')
    return len(S)
