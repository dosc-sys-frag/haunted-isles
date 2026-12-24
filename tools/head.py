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
    open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}{"" if p == "index.html" else p}</loc></url>\n' for p in sorted(pages, key=lambda p: p != 'index.html')) + '</urlset>\n')
