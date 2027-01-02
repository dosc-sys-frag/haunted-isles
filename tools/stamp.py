"""Marks every script and style sheet a page asks for with what is in it (js/nav.js?v=1a2b3c4d), so that a page always gets the files it was made with. The site's icons too, or a browser goes on showing an old one for weeks. Run last by build.py. Never write a ?v= by hand."""
import glob, hashlib, os, re
def stamp():
    seen = {}
    def v(f):
        if f not in seen: seen[f] = hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
        return seen[f]
    for p in glob.glob('*.html') + glob.glob('places/*/index.html') + ['places/index.html'] + glob.glob('counties/*/index.html') + glob.glob('customs/*/index.html') + glob.glob('themes/*/index.html') + glob.glob('japan/*/index.html') + glob.glob('japan/index.html'):
        s = open(p, encoding='utf8').read(); t = re.sub(r'\b(src|href)="((?:js|css)/[\w.-]+\.(?:js|css)|data/(?:veil|veil-words|list|isles|visit/[\w-]+)\.json|favicon\.(?:ico|svg)|apple-touch-icon\.png|site\.webmanifest)(?:\?v=\w+)?"', lambda m: m[0] if re.search(r'-\d+\.\d+\.\d+\.', m[2]) else f'{m[1]}="{m[2]}?v={v(m[2])}"', s)   # one with its version in its name (the map, js/maplibre-4.7.1.js) never changes, and scripts ask for it by that name too
        if t != s: open(p, 'w', encoding='utf8').write(t)
if __name__ == '__main__': os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); stamp()
