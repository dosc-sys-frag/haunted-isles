"""Marks every script and style sheet a page asks for with what is in it (js/nav.js?v=1a2b3c4d), so that a page always gets the files it was made with. Run last by build.py. Never write a ?v= by hand."""
import glob, hashlib, os, re
def stamp():
    seen = {}
    def v(f):
        if f not in seen: seen[f] = hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
        return seen[f]
    for p in glob.glob('*.html') + glob.glob('places/*/index.html') + glob.glob('counties/*/index.html') + glob.glob('customs/*/index.html') + glob.glob('themes/*/index.html'):
        s = open(p, encoding='utf8').read(); t = re.sub(r'\b(src|href)="((?:js|css)/[\w.-]+\.(?:js|css))(?:\?v=\w+)?"', lambda m: f'{m[1]}="{m[2]}?v={v(m[2])}"', s)
        if t != s: open(p, 'w', encoding='utf8').write(t)
if __name__ == '__main__': os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); stamp()
