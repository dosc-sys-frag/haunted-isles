"""How heavy each kind of page is allowed to be, so that a new feature which slows one down is caught before it goes up (James, 29 December 2026: "do fonts and size limits"). Run by check.py. `python3 tools/heavy.py` shows every kind of page against its limit.

Sizes are in KB as they're sent, squeezed. "page" is the page itself, "code" the scripts and style sheets it names. The map software and the drawings for the calendar aren't counted, because a page never waits for them, and nor are pictures and sounds. The limits are about a fifth above what each kind was on that day.

When something is over: see what can wait until the page is on the screen, or until it's asked for, and load that later (ADDING.md, "What's fetched ahead" and "The places, and what a page fetches"). Only raise a limit when the thing is worth the wait, and tell James what it costs."""
import glob, gzip, json, os, re, sys
LATER = ('js/drawn.js', 'js/veil-roam.js', 'js/veil-walls.js', 'js/veil-guide.js', 'js/veil-pet.js', 'js/veil-voice.js', 'js/veil-life.js', 'js/veil-world.js', 'js/veil-haunt.js', 'js/veil-paths.js', 'js/veil-hare.js', 'js/veil-scan.js', 'js/veil-eye.js', 'js/veil-sheet.js', 'js/veil-pal.js', 'js/veil-range.js', 'js/veil-hurl.js', 'js/veil-name.js', 'js/veil-cart.js', 'js/veil-cart-japan.js', 'js/veil-photo.js', 'js/guide-home.js', 'js/veil-land.js', 'js/veil-sea.js', 'js/veil-edge.js', 'js/veil-desk.js', 'js/ghosts-kit.js', 'js/ghosts-folk.js', 'js/ghosts-japan.js', 'js/ghosts-serpent.js')
#        page, code
LIMIT = {
    'index.html': (8, 180), 'almanac.html': (50, 138), 'veil.html': (8, 252), 'visit': (8, 279), 'japan/': (10, 50), 'places.html': (60, 85), 'plan.html': (8, 130), 'trip.html': (8, 110), 'themes.html': (8, 95),
    'story': (12, 150), 'stories.html': (8, 105), 'patterns.html': (20, 65), 'account.html': (8, 98),
    'places/index.html': (None, 60), 'places/': (10, 50), 'counties/': (35, 115), 'customs/': (12, 155), 'themes/': (10, 130)}
OTHER = (12, 85)     # any other page
EACH = .3            # places/ links to every place, and the lists of places grow with them: this much for each one
SQUARE = 130         # the stories of one square of the country (data/near/)
PICTURE = 800        # one picture, at its largest
CARD = 65            # the small copy of a picture, for a card (NAME_t.jpg)
def kind(p): return 'index.html' if p.startswith('map-') else p if p == 'places/index.html' else p.split('/')[0] + '/' if '/' in p else 'story' if p.startswith('story-') else 'visit' if p.startswith('visit-') else p
def pages(): return [p for p in glob.glob('*.html') + glob.glob('places/*/index.html') + ['places/index.html'] + glob.glob('counties/*/index.html') + glob.glob('customs/*/index.html') + glob.glob('themes/*/index.html') + glob.glob('japan/*/index.html') + ['japan/index.html']]
def sizes():
    kb = {}
    def z(f):
        if f not in kb: kb[f] = len(gzip.compress(open(f, 'rb').read(), 6)) / 1024 if os.path.exists(f) else 0
        return kb[f]
    for p in sorted(pages()):
        s = open(p, encoding='utf8').read()
        if 'http-equiv="refresh"' in s: continue
        A = set(re.findall(r'(?:src|href)="((?:js|css)/[\w.-]+)', s)); L_ = set(re.findall(r'<link rel="later"[^>]*href="((?:js|css)/[\w.-]+)', s)) if p in ('account.html', 'veil.html') else (); yield p, z(p), sum(z(a) for a in A if a not in LATER and a not in L_ and 'maplibre' not in a), s
# Your Haunted Isles is filled from the top down (fill_ in js/ferry.js), and its rel="later" pieces come after the page is up, so they aren't counted there
def check():
    E = []; n = len(json.load(open('data/guide.json', encoding='utf8'))['places']); worst = {}
    for p, page, code, s in sizes():
        a, b = LIMIT.get(kind(p), OTHER); a = a or 15 + .1 * n; w = worst.setdefault(kind(p), [0, 0, a, b]); w[0] = max(w[0], page); w[1] = max(w[1], code)
        if page > a: E.append(f'{p} is {page:.0f} KB, and {a:.0f} is the most for its kind: see the top of tools/heavy.py')
        if code > b: E.append(f'{p} fetches {code:.0f} KB of scripts and style sheets, and {b} is the most for its kind: see the top of tools/heavy.py')
        if re.search(r'fonts\.(googleapis|gstatic)\.com', s): E.append(f'{p} fetches lettering from Google. It comes from fonts/ now: run tools/build.py, or see "The lettering" in ADDING.md')
    for f, k in (('data/list.json', EACH), ('data/veil.json', EACH + .1)):
        if os.path.exists(f) and (z := len(gzip.compress(open(f, 'rb').read(), 6)) / 1024) > 20 + k * n: E.append(f'{f} is {z:.0f} KB, which is too much for {n} places: something has been added to it that could wait')
    for f in glob.glob('data/near/*.json'):
        if (z := len(gzip.compress(open(f, 'rb').read(), 6)) / 1024) > SQUARE: E.append(f'{f} is {z:.0f} KB, and {SQUARE} is the most for one square of stories: make the squares smaller, in split() in tools/build.py and square() in js/pics.js')
    for f in glob.glob('img/*.*') + glob.glob('img/visit/*.*') + glob.glob('img/ground/*.*'):
        z = os.path.getsize(f) / 1024; most = CARD if re.search(r'_t\.\w+$', f) else PICTURE
        if z > most: E.append(f'{f} is {z:.0f} KB, and {most} is the most: save it smaller')
    return sorted(set(E)), worst
if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); E, W = check()
    for k, (a, b, c, d) in sorted(W.items()): print(f'{k:18} page {a:4.0f} of {c:4.0f}    scripts and styles {b:4.0f} of {d}')
    print('\n'.join(E) or 'Nothing is too heavy.'); sys.exit(1 if E else 0)
