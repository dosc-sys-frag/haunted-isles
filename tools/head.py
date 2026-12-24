"""The lines in the head of every page that search engines, messages and phones read: the ghost icons, the share picture and the page's own address. Also writes sitemap.xml."""
import glob, html, os
SITE = 'https://thehauntedisles.co.uk/'
ICON = '<link rel="icon" href="favicon.ico" sizes="48x48">\n<link rel="icon" href="favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="manifest" href="site.webmanifest">'
ALT = 'Britain and Ireland at night, drawn in points of light'
def head(name, title, desc, pic='share', alt=ALT, kind='website'):
    e = lambda s: html.escape(html.unescape(str(s)), quote=True); url = SITE + ('' if name == 'index.html' else name)
    return (ICON + f'\n<link rel="canonical" href="{url}">\n<meta property="og:site_name" content="The Haunted Isles">\n<meta property="og:type" content="{kind}">\n<meta property="og:locale" content="en_GB">\n<meta property="og:url" content="{url}">'
            f'\n<meta property="og:title" content="{e(title)}">\n<meta property="og:description" content="{e(desc)}">\n<meta property="og:image" content="{SITE}img/{pic}.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="{e(alt)}">\n<meta name="twitter:card" content="summary_large_image">')
def sitemap():
    pages = [f for f in sorted(glob.glob('*.html')) if 'http-equiv="refresh"' not in open(f, encoding='utf8').read() and 'noindex' not in open(f, encoding='utf8').read()]
    open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}{"" if p == "index.html" else p}</loc></url>\n' for p in sorted(pages, key=lambda p: p != 'index.html')) + ''.join(f'<url><loc>{SITE}places/{u}/</loc></url>\n' for u in sorted(J('content/slugs.json').values()) if os.path.exists(f'places/{u}/index.html')) + '</urlset>\n')
# ---- what search engines read. The titles are in content/titles.json; what is written on the pages is not touched.
import json, re
J = lambda f: json.load(open(f, encoding='utf8'))
SLUG = J('content/slugs.json') if os.path.exists('content/slugs.json') else {}
TITLES = J('content/titles.json')
NAME = 'The Haunted Isles'
JAMES = {'@type': 'Person', '@id': SITE + '#james', 'name': 'James Easley', 'url': SITE + 'about.html', 'sameAs': ['https://strangeadvantages.com', 'https://www.linkedin.com/in/jameseasley001']}
HOME = {'@type': 'WebSite', '@id': SITE + '#site', 'name': NAME, 'url': SITE}
LINKS = [('index.html', 'Map'), ('places.html', 'Places'), ('stories.html', 'Fireside tales'), ('plan.html', 'Trips'), ('scariest.html', 'Scariest'), ('trails.html', 'Trails'), ('sightings.html', 'Seen a ghost?'), ('calendar.html', 'Calendar'), ('patterns.html', 'Patterns'), ('pictures.html', 'Pictures'), ('about.html', 'About')]
NOSCRIPT = '<noscript><nav aria-label="Main"><p style="padding:20px">' + ' '.join(f'<a href="{u}">{t}</a>' for u, t in LINKS) + '</p></nav></noscript>'  # the menu is drawn by js/nav.js, so this is the way round for anything that doesn't run it
def seen(name, title, desc):
    """The title and the description a search result shows for a page."""
    t = TITLES.get(name, {}); return html.escape(t.get('title', html.unescape(title)), False) + ('' if NAME in t.get('title', '') else ' | ' + NAME), t.get('desc', desc)
def ld(*things): return '\n<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': list(things)}, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + '</script>'
def trail(*steps): return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate([(NAME, '')] + list(steps), 1)]}
def crumbs(name, title): return '' if name in ('plan.html', 'trip.html', 'account.html', 'diary.html', 'no-more.html') else ld(trail((html.unescape(title), name)))
def story(s):
    url = SITE + f"story-{s['id']}.html"
    return ld({'@type': 'Article', '@id': url, 'url': url, 'headline': s['title'], 'description': s['tag'], 'image': SITE + f"img/share_{s['id']}.jpg", 'inLanguage': 'en-GB', 'author': JAMES, 'isPartOf': HOME,
               'about': {'@type': 'Place', 'name': s['where'], 'url': SITE + f"places/{SLUG[s['place']]}/"}, 'citation': [c['url'] for c in s['credits'] if c.get('url')]}, trail(('Fireside tales', 'stories.html'), (s['title'], f"story-{s['id']}.html")))
def fixed():
    """index.html and pictures.html are edited by hand, so only their titles are filled in."""
    for f in ('index.html', 'pictures.html'):
        s = open(f, encoding='utf8').read(); t = seen(f, '', '')[0]
        open(f, 'w', encoding='utf8').write(re.sub(r'<title>.*?</title>', lambda m: f'<title>{t}</title>', s, count=1))
