"""The lines in the head of every page that search engines, messages and phones read: the ghost icons, the share picture and the page's own address. Also writes sitemap.xml."""
import datetime, glob, hashlib, html, json, os, re
SITE = 'https://thehauntedisles.co.uk/'
ICON = '<link rel="icon" href="favicon.ico" sizes="48x48">\n<link rel="icon" href="favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="manifest" href="site.webmanifest">'
# our own copies of the lettering (fonts/, described at the top of css/base.css). These two are on every page, so they are asked for at once
FONTS = '<link rel="preload" as="font" type="font/woff2" href="fonts/spectral-400-v15.woff2" crossorigin>\n<link rel="preload" as="font" type="font/woff2" href="fonts/fell-v14.woff2" crossorigin>'
ALT = 'Britain and Ireland at night, drawn in points of light'
def head(name, title, desc, pic='share', alt=ALT, kind='website'):
    e = lambda s: html.escape(html.unescape(str(s)), quote=True); url = SITE + ('' if name == 'index.html' else name)
    return (ICON + '\n' + FONTS + f'\n<link rel="canonical" href="{url}">\n<meta property="og:site_name" content="The Haunted Isles">\n<meta property="og:type" content="{kind}">\n<meta property="og:locale" content="en_GB">\n<meta property="og:url" content="{url}">'
            f'\n<meta property="og:title" content="{e(title)}">\n<meta property="og:description" content="{e(desc)}">\n<meta property="og:image" content="{SITE}img/{pic}.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="{e(alt)}">\n<meta name="twitter:card" content="summary_large_image">')
def words(p):
    """A mark of what is written on a page, so that a change to how it is built doesn't count as a change to it."""
    if p.startswith('counties/'): c = J(f'content/counties/{p.split("/")[1]}.json'); t = [c['open'], [x['ids'] for x in c.get('groups', [])], sum(x['pl'].split(',')[-1].strip() in c['ends'] for x in J('data/guide.json')['places'])]
    elif p == 'places/index.html': t = seen_words(open(p, encoding='utf8').read())
    elif p.startswith('places/'):
        i = {v: k for k, v in SLUG.items()}[p.split('/')[1]]; c = J(f'content/places/{i}.json'); t = [c['n'], c['tag'], c['text'], c['visit']]
    else: t = seen_words(open(p, encoding='utf8').read())
    return hashlib.sha1(json.dumps(t, ensure_ascii=False).encode()).hexdigest()[:10]
def seen_words(h): return ' '.join(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style|noscript|svg|head)\b.*?</\1>', ' ', h, flags=re.S)).split())
def sitemap():
    """Every page, with the day its words really changed (content/dates.json). Search engines stop believing dates that aren't true, so never set one by hand."""
    pages = [f for f in sorted(glob.glob('*.html')) if not re.search('http-equiv="refresh"|noindex', open(f, encoding='utf8').read())]
    A = [(p, '' if p == 'index.html' else p) for p in sorted(pages, key=lambda p: p != 'index.html')] + [(f, f[:-10]) for f in sorted(glob.glob('counties/*/index.html')) + sorted(glob.glob('customs/*/index.html')) + sorted(f for f in glob.glob('themes/*/index.html') if not f.startswith('themes/japan-'))] + [('places/index.html', 'places/')] + [(f'places/{u}/index.html', f'places/{u}/') for u in sorted(SLUG.values()) if os.path.exists(f'places/{u}/index.html')]
    f = 'content/dates.json'; old = J(f) if os.path.exists(f) else {}; new = {}
    for p, u in A:
        k = 'place:' + {v: k for k, v in SLUG.items()}[p.split('/')[1]] if p.startswith('places/') and p != 'places/index.html' else p; m = words(p)
        new[k] = old[k] if old.get(k, [''])[0] == m else [m, datetime.date.today().isoformat()]
        A[A.index((p, u))] = (new[k][1], u)
    json.dump(dict(sorted(new.items())), open(f, 'w', encoding='utf8'), indent=0)
    open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}{u}</loc><lastmod>{d}</lastmod></url>\n' for d, u in A) + '</urlset>\n')
# ---- what search engines read. The titles are in content/titles.json; what is written on the pages is not touched.
J = lambda f: json.load(open(f, encoding='utf8'))
SLUG = J('content/slugs.json') if os.path.exists('content/slugs.json') else {}
TITLES = J('content/titles.json')
NAME = 'The Haunted Isles'
JAMES = {'@type': 'Person', '@id': SITE + '#james', 'name': 'James Easley', 'url': SITE + 'about.html', 'sameAs': ['https://strangeadvantages.com', 'https://www.linkedin.com/in/jameseasley001']}
HOME = {'@type': 'WebSite', '@id': SITE + '#site', 'name': NAME, 'url': SITE}
LINKS = [('index.html', 'Map'), ('almanac.html', 'Almanac'), ('hidden-land.html', 'The hidden land'), ('places.html', 'Places'), ('stories.html', 'Fireside tales'), ('plan.html', 'Trips'), ('scariest.html', 'Scariest'), ('themes.html', 'Suggested trips'), ('veil.html', 'Second sight'), ('sightings.html', 'Seen a ghost?'), ('patterns.html', 'Patterns'), ('pictures.html', 'Pictures'), ('about.html', 'About')]
NOSCRIPT = '<noscript><nav aria-label="Main"><p style="padding:20px">' + ' '.join(f'<a href="{u}">{t}</a>' for u, t in LINKS) + '</p></nav></noscript>'  # the menu is drawn by js/nav.js, so this is the way round for anything that doesn't run it
def seen(name, title, desc):
    """The title and the description a search result shows for a page."""
    t = TITLES.get(name, {}); s = t.get('title', html.unescape(title)); return html.escape(s, False) + ('' if NAME in s or len(s) + len(NAME) + 3 > 60 else ' | ' + NAME), t.get('desc', desc)   # Google cuts a title at about 60 letters, and shows the site's name above it anyway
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
