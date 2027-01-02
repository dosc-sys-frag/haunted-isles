"""Checks the whole site, or one draft. Errors stop a draft going in. Warnings are for a person to read.
usage: python3 tools/check.py            every entry, and every piece that is connected to them
       python3 tools/check.py --brief    the same, with only the totals for the warnings"""
import json, glob, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import J, km, ROOT
os.chdir(ROOT)
TEMPER = {0: 'none given', 1: 'keeps to itself', 2: 'wants company', 3: 'plays tricks', 4: 'follows you', 5: 'means you harm'}
PLACE = {0: 'private, look from outside', 1: 'open to everyone', 2: 'ticket or tour', 3: 'stay the night', 4: 'a long way from anybody', 5: 'dangerous ground'}
FIELDS = 'id n pl nat k era lat lon tag text visit grade src checked claims'.split()
NATS = {'England', 'Scotland', 'Wales', 'N. Ireland', 'Ireland', 'Isle of Man'}
BOX = (-11, 49.8, 2.1, 61)
# ---------- language ----------
META = r"\b(this (guide|site|website|map|entry|page)|our (analysis|data|research|records?|map)|we (found|think|have|believe|know|could)|on record|the (evidence|data) (shows?|suggests?)|dataset|debunk\w*|sceptics?|skeptics?|allegedly|purported\w*|paranormal activity|believers?)\b"
STOCK = r"\b(nestled|steeped in|shrouded in|testament to|a tapestry of|chilling|spine-tingling|eerie|haunting tale|legend has it|to this day|a mix of|boasts|whispers of|echoes of|little did|delve|bustling|serves as)\b"
SHAPES = [(r"[—–]", 'a dash used as an aside'), (r"\bnot (just|only|merely)\b", '"not just" turn'), (r"\b(it|this|that) (is|was)n't (a|an|the) [\w ]{1,30}\. (It|This|That) (is|was)\b", 'a "not this, but that" turn'), (r"!", 'an exclamation mark'), (r"\?\s*$", 'ends on a question')]
AMERICAN = r"\b(color|gray|center|neighbor\w*|favorite|traveler\w*|realiz\w*|recogniz\w*|harbor)\b"
sents = lambda t: [s for s in re.split(r'(?<=[.!?])["”\']?\s+(?=["“\'A-Z0-9])', t) if s.strip()]
def language(c):
    E, W = [], []; paras = c['text']; t = ' '.join(paras); S = sents(t); L = [len(s.split()) for s in S]; words = sum(L)
    m = re.search(META, re.sub(r'"[^"]*"', '', t) + ' ' + c['tag'] + ' ' + c['visit'], re.I)   # what somebody says out loud in the story isn't the site talking
    if m: E.append(f'talks about itself or judges the story: "{m[0]}"')
    m = re.search(STOCK, t, re.I)
    if m: W.append(f'stock phrase: "{m[0]}"')
    for rx, why in SHAPES:
        m = re.search(rx, t)
        if m: W.append(f'{why}: "...{t[max(0, m.start() - 25):m.end() + 15]}..."')
    m = re.search(AMERICAN, t)
    if m: W.append(f'American spelling: "{m[0]}"')
    low, high = (90, 340) if c['k'] == 'stones' else (110, 340)
    if words < low: E.append(f'too short to tell the story: {words} words, at least {low}')
    if words > high: W.append(f'long for a phone: {words} words')
    if len(paras) < 3: E.append(f'{len(paras)} paragraphs, at least 3')
    if L and words / len(L) < 11: E.append(f'clipped: {words / len(L):.1f} words a sentence on average, at least 11')
    run = best = 0
    for n in L:
        run = run + 1 if n <= 7 else 0; best = max(best, run)
    if best >= 3: W.append(f'{best} very short sentences in a row')
    for i, x in enumerate(paras):
        z = [s for s in re.split(r'(?<=[.!?])\s+(?=[A-Z"\'“‘])', x) if s]
        if len(z) > 1 and len(z[-1].split()) <= 6: W.append(f'neat closing line, join it up or cut it: "{z[-1]}"')
    z = [len(x.split()) for x in paras]
    if len(z) > 2 and max(z) < 1.45 * min(z): W.append('every paragraph is about the same length: ' + ', '.join(map(str, z)) + ' words')
    for x in repeats(t): W.append('said more than once: ' + x)
    if len(c['tag'].split()) > 14: W.append('the line under the title is long')
    return E, W
# ---------- credit where possible: a gap never keeps a story out, but somebody has to have looked ----------
URL = re.compile(r'https?://')
def credit_gaps(c):
    G = []; S = c.get('src') or []
    if not S: G.append('source not known')
    G += [f'no link for {s[0]}' for s in S if len(s) < 2 or not s[1]]
    im = c.get('im')
    if im:
        k = im.get('c') or {}
        if not k.get('a') or k['a'].lower() in ('unknown', 'see file page'): G.append('photographer not known')
        if not k.get('l'): G.append('picture licence not known')
        if not k.get('u'): G.append('no link for the picture')
    return G
# ---------- one place ----------
def place(c, P, new=False):
    E, W = [], []
    miss = [f for f in FIELDS if f not in c]
    if miss: return [f'missing: {", ".join(miss)}'], W
    if not re.fullmatch(r'[a-z0-9]+', c['id']): E.append('id must be plain lower-case letters and numbers')
    if c['k'] not in ('haunt', 'folk', 'stones', 'strange'): E.append(f"kind is {c['k']}, not haunt, folk, stones or strange. Which is which is in ADDING.md, 'The four kinds of place'")
    if c['nat'] not in NATS: E.append(f"country is {c['nat']}")
    if not (BOX[0] < c['lon'] < BOX[2] and BOX[1] < c['lat'] < BOX[3]): E.append('outside Britain and Ireland')
    others = [q for q in P if q['id'] != c['id']]
    if new and any(q['id'] == c['id'] for q in P): E.append('that id is already on the map')
    for q in others:
        if q['n'].lower() == c['n'].lower(): E.append(f"same name as {q['id']}")
        elif km(c, q) < 0.3 and q['id'] not in c.get('apart', []) and c['id'] not in q.get('apart', []): (E if new else W).append(f"{round(km(c, q) * 1000)} m from {q['n']}: is it the same place?")
    # sources
    for s in c['src']:
        if not s or not s[0] or len(s) > 2 or (len(s) == 2 and s[1] and not URL.match(s[1])): E.append(f'bad source: {s}')
    gaps = credit_gaps(c)
    for x in gaps: W.append(f'credit: {x}')
    if gaps and new and not c.get('looked'): E.append('credit is missing something, so say in "looked" where it was searched for: ' + ', '.join(gaps))
    if new and len({re.sub(r'^www\.', '', s[1].split('/')[2].lower()) for s in c['src'] if len(s) == 2 and s[1]}) < 2: W.append('fewer than two linked sources')
    if new and not c['checked']: W.append('nobody has checked it against its sources (checked is empty)')
    if new and not c['claims']: W.append('no claims listed for its names, dates and visiting facts')
    for x in c['claims']:
        if not x.get('says'): E.append(f'empty claim: {x}')
        elif not URL.match(x.get('src') or ''): W.append(f"claim with no link: {x['says'][:60]}")
    if not c['checked'] and not new: W.append('names and dates not re-checked since the last rewrite')
    # every year in a new story has to be in a claim
    t = ' '.join(c['text'])
    if new:
        said = ' '.join(x['says'] for x in c['claims'])
        for y in sorted(set(re.findall(r'\b1[0-9]\d\d\b|\b20\d\d\b', t + ' ' + str(c['grade'].get('last', ''))))):
            if y not in said: W.append(f'{y} is in the story but no claim covers it')
    # gradings
    if c['grade'].get('last') not in ('', None, 'Never') and not c['grade'].get('temper'): W.append('graded, but with no temper')
    g = c['grade']
    if set(g) != {'last', 'by', 'temper', 'place'}: E.append('grade needs last, by, temper and place')
    else:
        if g['temper'] not in range(6): E.append('temper is 0 to 5')
        if g['place'] not in range(6): E.append('place is 0 to 5')
        if (g['temper'] or g['place']) and not (g['last'] and g['by']): E.append('graded, but last seen or seen by is empty')
        if g['last'] == 'Never' and (g['temper'] or g['place'] or g['by']): E.append('last seen is "Never", so there is no ghost story: no temper, no place and no seen by (James, 25 December 2026)')
        for y in re.findall(r'\b\d{4}\b', g['last']):
            if y not in t and not any(y in x['says'] for x in c['claims']): (E if new else W).append(f'last seen says {y}, which is not in the story or a claim')
        if g['last'].startswith('Still') and new and not any(re.search(r'still|recent|20[12]\d', x['says']) for x in c['claims']): E.append('"Still seen" needs a claim that says so')
        for k in ('ex', 'hear'):
            for w in [x.get('by') for x in (c[k] if isinstance(c.get(k), list) else [c.get(k) or {}])]:
                if w and sum(w in x for x in c['text']) != 1: E.append(f'"{k}" should come after the words "{w}", which are not in the text once')
        private = re.search(r'\b(private (home|house)|not open|leave the house alone|closed to visitors|family still lives)\b', c['visit'], re.I)
        if private and g['place'] and not re.search(r'show\w* (people|visitors) round|by booking', c['visit']): W.append('the visiting note says it is private: place should be 0')
    if re.search(r'\btrunk road|dual carriageway|fast (dual|trunk)|A\d+\b', c['visit']) and not re.search(r"(never|don't|not) stop", c['visit'], re.I) and re.search(r'fast|trunk', c['visit']): W.append('on a fast road, but the note does not say not to stop')
    # picture
    im = c.get('im')
    if im:
        for f in (f"img/{im['f']}.jpg", f"img/{im['f']}_t.jpg"):
            if not os.path.exists(f): E.append(f'picture missing: {f}')
        if len(im.get('x') or []) > 4: E.append('more than five pictures')
        if im.get('own') and not im.get('cap'): E.append(f"img/{im['f']} was drawn for the site and has no caption saying what it shows")
        for x in im.get('x') or []:
            if not x.get('cap'): E.append(f"img/{x.get('f')} has no caption")
            if not x.get('whole') and x['f'] not in J('content/focus.json'): E.append(f"nobody has said where img/{x['f']} is cropped: python3 tools/focus.py {x['f']}")
            for f in (f"img/{x['f']}.jpg", f"img/{x['f']}.webp", f"img/{x['f']}_t.jpg"):
                if not os.path.exists(f): E.append(f'picture missing: {f}')
        if im['f'] not in J('content/alt.json'): E.append(f"content/alt.json has no line saying what is in img/{im['f']}.jpg. Look at the picture and write what's there")
    e, w = language(c); return E + e, W + w
# ---------- everything joined to the places ----------
slug = lambda n: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', n.lower())).strip('-')
def connected():
    E, W = [], []; G = J('data/guide.json'); E += [f'{f} fetches data/guide.json, which is over 400 KB: use Guide(), More(p) or Words(G) in js/pics.js' for f in glob.glob('js/*.js') if f != 'js/read.js' and re.search(r'(Get|fetch|J)\("data/guide', open(f, encoding='utf8').read())]; LI = {p['id'] for p in J('data/list.json')['places']}; E += [] if LI == {p['id'] for p in G['places']} == set(J('data/words.json')) == {i for f in glob.glob('data/near/*.json') for i in J(f)} == {os.path.basename(f)[:-5] for f in glob.glob('data/more/*.json')} else ['the light list, the search file, data/near/ and data/more/ don\'t have the same places as data/guide.json: run tools/build.py']; P = G['places']; I = {p['id'] for p in P}; C = {os.path.basename(f)[:-5] for f in glob.glob('content/places/*.json')}
    for i in ('knucker', 'brigidwell', 'scarborough', 'shovell', 'carabrownie'):   # the ferryman's star: js/coins.js
        if i not in I: E.append(f"{i} has gone, and it's one of the five points of the ferryman's star (ADDING.md)")
    # Beyond the veil shows whatever is on the map by itself, but somebody has to say what each ghost looks like (James, 28 December 2026: "when we update something on the site, whatever it is, it also gets updated on the veil")
    look = J('content/ghosts.json'); seen = set(re.findall(r'(\w+): "', re.search(r'const NAMES = \{(.*?)\}', open('js/veil-ghosts.js', encoding='utf8').read())[1])); kinds = set(re.findall(r'(\w+): \["', re.search(r'const CLASS = \{(.*?)\n  \}', open('js/veil-reading.js', encoding='utf8').read(), re.S)[1])); hs = [p['id'] for p in P if p['k'] == 'haunt'] + [h['id'] for h in J('content/haunts.json')]
    for i in hs:
        if i not in look: E.append(f"{i} is a haunting, and content/ghosts.json doesn't say what a phone shows there (ADDING.md, \"What the ghost at each place looks like\")")
    for i, v in look.items():
        if len(v) < 3 or v[2] not in kinds: E.append(f"content/ghosts.json doesn't say what class of ghost {i} has. It's the third word: {', '.join(sorted(kinds))}")
        if len(v) != 4 or not isinstance(v[3], str): E.append(f"content/ghosts.json doesn't say what the ghost at {i} is called. It's the fourth thing: its name from the story, or \"\" if nobody knows")
        if len(i) > 20 or not re.fullmatch('[a-z0-9]+', i): E.append(f"{i} is too long to be kept when somebody scans it: 20 small letters and numbers at most")
        if v[0] not in seen: E.append(f"content/ghosts.json gives {i} a \"{v[0]}\", which js/veil-ghosts.js can't draw")
    for f in ['sitemap.xml'] + glob.glob('data/*.json'):
        if "ferryman's star" in open(f, encoding='utf8').read().lower(): E.append(f"{f} gives away the ferryman's star, which is a secret until somebody finds it")
    for w in J('content/holloways.json') + J('content/hollow-lanes.json'):
        for k in ('id', 'n', 'pl', 'tag', 'text', 'visit', 'src', 'who'):
            if not w.get(k) and (k, w.get('id')) != ('visit', 'riverhollow'): E.append(f"the hollow way {w.get('id')} has no {k} (ADDING.md, \"Hollow ways\")")
        if w.get('im'):   # a hollow way's picture: always with who took it, except riverhollow, which is left as it is
            m = w['im']; c = m.get('c') or {}
            if w['id'] == 'riverhollow':
                if m.get('c') or m.get('cap'): E.append("riverhollow has a credit or a caption on its picture: take it off")
            elif not (c.get('a') and c.get('l') and str(c.get('u', '')).startswith('http')): E.append(f"the picture of the hollow way {w['id']} doesn't say who took it, the licence and where it's from")
            if not m.get('alt'): E.append(f"the picture of the hollow way {w['id']} has no alt: say what's in it")
            for x in m.get('x') or []:
                if not x.get('cap') or not (x.get('c') or {}).get('a') or w['id'] == 'riverhollow': E.append(f"img/{x['f']}, on the hollow way {w['id']}, needs a caption and who took it")
            for x in [m] + (m.get('x') or []):
                if not x.get('whole') and x['f'] not in J('content/focus.json') and w['id'] != 'riverhollow': E.append(f"nobody has said where img/{x['f']} is cropped: python3 tools/focus.py {x['f']}")
                for e in ('.webp', '.jpg', '_t.jpg'):
                    if not os.path.exists('img/' + x['f'] + e): E.append(f"img/{x['f']}{e} is missing")
        if len(w['ll']) < 3 or any(not (-11 < q[0] < 2 and 49.8 < q[1] < 61) for q in w['ll']): E.append(f"the route of the hollow way {w['id']} isn't right")
    for f in glob.glob('js/*.js') + ['tools/pages.py', 'tools/places.py', 'tools/customs.py', 'index.html', 'veil.html']:   # small words that James has thrown out (ADDING.md, "Headings, buttons and small messages")
        t = re.sub(r'/\*.*?\*/', '', open(f, encoding='utf8').read(), flags=re.S).lower()
        for x in ('only on this phone', 'only on this device', 'only on this " +', "only on this ' +", 'nothing matches', "couldn't be fetched", 'at this address', "where it's done", 'who saw what'):
            if x in t and not (x == 'at this address' and f == 'tools/pages.py'): E.append(f'{f} says "{x}". A heading names the thing, and a message says what happened as a person would')
    H = J('content/haunts.json')
    if I != C: E.append(f'the built file and content/ differ: {sorted(I ^ C)}. Run build.py')
    want = len(H) + sum(p['k'] != 'stones' for p in P)
    pts = {(round(x, 4), round(y, 4)) for x, y in G['glow']}
    lost = [p['id'] for p in P if p['k'] != 'stones' and (round(p['lon'], 4), round(p['lat'], 4)) not in pts]
    if len(G['glow']) != want or lost: E.append(f"heat map has {len(G['glow'])} points and should have {want}. Missing: {lost}")
    for p in P:
        if len(p['near']) != 6 or any(n[0] not in I for n in p['near']): E.append(f"{p['id']}: nearby places are wrong")
    hs = {slug(h['n']) for h in H}
    import feasts, nights; DRAWN = nights.drawn()
    for e in J('content/calendar.json'):
        k = e['link']; ok = slug(k[2:]) in hs if k.startswith('h:') else k in I
        if not ok: E.append(f"calendar: {e['label']} links to {k}, which is not there")
        if not 1 <= e['month'] <= 12 or not 0 <= e['day'] <= 31 or e['kind'] not in ('back', 'sun', 'was'): E.append(f"calendar: bad date or kind, {e['label']}")
        E += [f'calendar, {k}: {x}' for x in feasts.faults(e)]   # what the night is called, and how the date is written
        if e['day'] and not k.startswith('h:') and k not in DRAWN[0] & DRAWN[1]: E.append(f"calendar: {k} is on the wheel and has no drawing, or no small icon (js/drawn.js)")
    import themes; e, w = themes.faults(); E += e; W += w
    # only a haunting has a figure in Second sight (ADDING.md, "The four kinds of place"). These two were there before the rule
    V_ = json.load(open('data/veil.json', encoding='utf8')); K_ = {p['id']: p['k'] for p in V_['g']['places']}
    E += [f'{i} has a figure in Second sight and is {K_[i]}, not a haunting: see "The four kinds of place" in ADDING.md' for i in V_['w'] if K_.get(i, 'haunt') != 'haunt' and i not in ('sandlingroad', 'theatreshoreditch')]
    cal = {e['link'] for e in J('content/calendar.json')}; MON = 'January|February|March|April|May|June|July|August|September|October|November|December'
    for p in P:
        t = p['story'] + ' ' + p['rec']
        if p['id'] not in cal and re.search(rf"(every|each) year|anniversary|Christmas Eve|Halloween|New Year's Eve|\b\d{{1,2}} ({MON})\b", t): W.append(f"{p['id']}: mentions a date and is not on the calendar")
    for h in H:
        if not h['line']: E.append(f"shorter haunting without a line: {h['n']}")
        if not URL.match(h['src'] or ''): W.append(f"credit: no link for {h['n']}")
    for f in ('patterns.html', 'about.html', 'places.html', 'themes.html', 'almanac.html'):
        if '@CROP' in open(f, encoding='utf8').read(): E.append(f'{f}: a total was not filled in')
    S = J('content/slugs.json')
    for p in P:
        f = f"places/{S.get(p['id'])}/index.html"
        if not os.path.exists(f): E.append(f"{p['id']}: no page of its own, so run build.py")
    if len(set(S.values())) != len(S): E.append('two places have the same address in content/slugs.json')
    e, w = search(P, S); E += e; W += w
    import counties
    for c in counties.all_():
        if not c.get('open') or not c.get('title') or not c.get('desc'): E.append(f"county {c['id']}: needs an opening, a title and a desc")
        named = {i for x in c['groups'] for i in x['ids']}
        for i in named - I: E.append(f"county {c['id']}: no place called {i}")
        for p in P:
            if p['pl'].split(',')[-1].strip() in c['ends'] and p['id'] not in named: W.append(f"county {c['id']}: {p['id']} isn't in a group by name, so it was put with the nearest")
        for n in ('', '_w'):
            if not os.path.exists(f"img/map_{c['id']}{n}.webp"): E.append(f"county {c['id']}: no still of its map. Run tools/still.py")
    import bed
    for b in set(bed.beds()):
        if bed.file(b) and not os.path.exists(bed.file(b)): W.append(f'the wind for "{b[:40]}" is being made live, which is heavy on a phone: run tools/bed.py, then build')
    for n, k in due(P): W.append(f"{n} has {k} places and no county page: see 'Starting a county' in ADDING.md")
    return E, W
def due(P):
    """Counties with enough places for a page of their own that haven't got one."""
    import counties, collections
    have = {e for c in counties.all_() for e in c['ends']}
    return [(n, k) for n, k in collections.Counter(p['pl'].split(',')[-1].strip() for p in P).most_common() if k >= 5 and n not in have]
def search(P, S):
    """What Google shows for each place (content/search.json), the links to it, and its date."""
    E, W = [], []; F = J('content/search.json'); seen = {}; into = {p['id']: 0 for p in P}; site = open('sitemap.xml', encoding='utf8').read()
    for p in P:
        for n in p['near']: into[n[0]] = into.get(n[0], 0) + 1
    for i in set(F) - {p['id'] for p in P}: E.append(f'content/search.json: no place called {i}')
    for p in P:
        i = p['id']; x = F.get(i) or {}; t, d = x.get('title', ''), x.get('desc', '')
        if not t or not d: E.append(f'{i}: needs a title and a desc in content/search.json, for Google'); continue
        if len(t) > 65: E.append(f'{i}: its title for Google is {len(t)} letters, and 65 is the most')
        if not 105 <= len(d) <= 165: E.append(f'{i}: its description for Google is {len(d)} letters, and it should be 105 to 165')
        for y in (t, d):
            if y in seen: E.append(f'{i}: the same title or description for Google as {seen[y]}')
            seen[y] = i
        if re.search('ghost|haunt', t, re.I) and p['k'] != 'haunt' and not p['g'][0]: E.append(f'{i}: its title for Google says ghost, and there is no ghost there')
        if into[i] < 2 and not p.get('on'): W.append(f'{i}: only {into[i]} other place links to it')
        if f"/places/{S.get(i)}/</loc><lastmod>" not in site: E.append(f'{i}: not in the sitemap with its date')
    return E, W
COMMON = set('about after again always another anybody anything around because before could every first found going having might nobody never other people people\'s right should something somebody still their there these thing things those three through under until where which while would years'.split())
def repeats(t):
    """Words and phrases said too often in one part. Names are let off."""
    from collections import Counter
    t = re.sub(r'<[^>]+>', '', t); w = re.findall(r"[A-Za-z\u00c0-\u017f']+", t); names = {x.lower() for x in re.findall(r"(?<=[a-z,] )[A-Z][\w']+", t)}; l = [x.lower() for x in w]
    c = Counter(re.sub(r's$', '', x) for x in l if len(x) > 4 and x not in COMMON and x not in names); out = [f'"{k}" {v} times' for k, v in c.items() if v > 2]
    g = Counter(' '.join(l[i:i + 4]) for i in range(len(l) - 3)); return out + [f'"{k}" twice' for k, v in g.items() if v > 1]
def stories():
    E, W = [], []; I = {os.path.basename(f)[:-5] for f in glob.glob('content/places/*.json')}
    for f in sorted(glob.glob('content/stories/*.json')):
        s = J(f); n = s['id']; T = ' '.join(b['x'] for x in s['beats'] for b in x['b'] if b['t'] == 'p')
        if s['place'] not in I: E.append(f'story {n}: no place called {s["place"]}')
        m = re.search(META, T, re.I)
        if m and not (n == "rendlesham" and m[0].lower() == "sceptics"): E.append(f'story {n}: talks about itself or judges the story: "{m[0]}"')  # that paragraph was approved by James, 23 December
        for x in s['beats']:
            r = repeats(' '.join(b['x'] for b in x['b'] if b['t'] == 'p'))
            if r: W.append(f'story {n}, {x["id"]}: repeats ' + ', '.join(r))
            for k in x['m']:
                if k not in s['layers']: E.append(f'story {n}, {x["id"]}: sound {k} is not set up')
        if not s['credits']: E.append(f'story {n}: nobody is credited')
        for c in s['credits']:
            if not c.get('who') or not c.get('url'): W.append(f"story {n}: credit has a gap: {c['what']}")
        for x in s['beats']:
            for b in x['b']:
                if b['t'] in ('img', 'audio', 'video', 'link') and not any(k in json.dumps(s['credits']) for k in [b.get('page'), b.get('yt'), b.get('u'), 'Memorandum' if b.get('f') == 's_memo' else None] if k) and b['t'] != 'link': W.append(f'story {n}: a {b["t"]} is not in the credits')
    return E, W
def ancient():
    """Every ancient site on the map has something written about it, and a link to where it came from."""
    E, W, seen = [], [], set()
    for a in J('content/ancient.json'):
        n = a['n']; t = a.get('text', '')
        if len(t.split()) < 12: E.append(f'ancient site {n}: nothing written about it, so it belongs in ancient-queue.csv')
        if not a.get('src'): W.append(f'ancient site {n}: no link to where it came from')
        if a.get('g') not in ('circle', 'stone', 'tomb', 'well', 'fort', 'mound'): E.append(f'ancient site {n}: unknown type')
        if (n, round(a['lon'], 3)) in seen: E.append(f'ancient site {n}: there twice')
        seen.add((n, round(a['lon'], 3))); m = re.search(META, t, re.I)
        if m: E.append(f'ancient site {n}: talks about itself or judges the story: "{m[0]}"')
    D = J('data/crops.json')
    for c in D['c']:
        if not any(d[1] for d in c[5]): E.append(f'crop circle {c[2]}: no page to read and nothing written, so there is nothing to open')
    return E, W
# ---------- a ley beside a shape ----------
def sides(leys=None, shapes=None):
    """A ley and the side of a shape that start at the same place and go to nearly the same place, but not quite, look like a mistake on the map: the bluestone line and the Stonehenge Triangle did (James, 30 December 2026). They either end at the same spot, or the ley says why not, in "apart": {"shape id": "the reason"}. And a place with one name is in one spot, on both."""
    leys = leys or J('content/site.json')['leys']; shapes = shapes or J('content/shapes.json'); E = []; d = lambda a, b: km(dict(lon=a[0], lat=a[1]), dict(lon=b[0], lat=b[1]))
    for l in leys:
        if l['k'] in ('road', 'path'): continue
        a = [l['ll'][0], l['ll'][-1]]; long = d(*a)
        for s in shapes:
            named = {q['n'].lower(): (q['lon'], q['lat']) for q in s.get('pts', [])}
            for n, q in (zip(l['m'], l['ll']) if len(l['m']) == len(l['ll']) else []):
                if n.lower() in named and d(q, named[n.lower()]) > .05: E.append(f"{l['n']} and {s['n']}: {n} is in two different spots, {d(q, named[n.lower()]):.1f} km apart")
            if s['id'] in l.get('apart', {}): continue
            p = s.get('poly', []); side = list(zip(p, p[1:] + p[:1])) + [(x[0], x[-1]) for x in s.get('lines', []) if len(x) > 1]
            for b in side:
                if b[0] == b[1]: continue
                for b in (b, b[::-1]):
                    near, off = sorted((d(a[0], b[0]), d(a[1], b[1])))
                    if near < .3 and .05 < off < min(12, long / 5): E.append(f"{l['n']} runs beside a side of {s['n']} and ends {off:.1f} km away from it. Which end is right?")
    return E
def main():
    brief = '--brief' in sys.argv; P = [J(f) for f in sorted(glob.glob('content/places/*.json'))]; ne = 0; kinds = {}
    for c in P:
        E, W = place(c, P); ne += len(E)
        for e in E: print('ERROR  ', c['id'] + ':', e)
        for w in W:
            k = re.sub(r':.*|\d+(\.\d+)?', '', w).strip(); kinds.setdefault(k, []).append(c['id'])
            if not brief: print('look at', c['id'] + ':', w)
    import hashlib
    for p in glob.glob('*.html') + glob.glob('places/*/index.html') + glob.glob('counties/*/index.html') + glob.glob('customs/*/index.html'):
        for f, v in re.findall(r'"((?:js|css)/[\w.-]+)(\?v=\w+)?"', open(p, encoding='utf8').read()):
            if re.search(r'-\d+\.\d+\.\d+\.', f):   # its version is in its name
                if not os.path.exists(f): ne += 1; print('ERROR  ', p, 'asks for', f + ', which is not there')
                continue
            if v != '?v=' + hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]: ne += 1; print('ERROR  ', p, 'asks for an old copy of', f + ': run tools/build.py')
    import paper; E0 = [f'img/{n}.jpg looks like ink on white: python3 tools/paper.py {n} (or put it in "photo" in content/paper.json if it is a photograph)' for n in paper.left()]; ne += len(E0)
    for e in E0: print('ERROR  ', e)
    import heavy; H = heavy.check()[0]; ne += len(H)   # no page heavier than its kind is allowed to be, and no lettering from Google
    for e in H[:12] + ([f'and {len(H) - 12} more: python3 tools/heavy.py'] if len(H) > 12 else []): print('ERROR  ', e)
    for e in sides(): ne += 1; print('ERROR  ', e)
    import anchors; AN, _, old_ = anchors.points()   # every ley, road and shape tied to the right places: tools/anchors.py
    for e in AN + anchors.agree(): ne += 1; print('ERROR  ', e)
    E, W = connected(); e, w = stories(); E += e; W += w; e, w = ancient(); E += e; W += w; ne += len(E)
    for e in E: print('ERROR  ', e)
    if not brief:
        for w in W: print('look at', w)
    print(f'\n{len(P)} places, {ne} errors.')
    import ja; J_ = ja.stale()   # Japanese that was made from English which has changed since: content/ja/
    if J_: print(f'  {len(J_):3} in Japanese whose English has changed since: ' + ', '.join(J_) + '. Look at the Japanese, take its line out of content/ja/from.json, and build')
    if (C_ := ja.changed()): print(f'  {len(C_):3} paragraphs on the Japanese pages are in English, because the English has changed (content/ja/pages.json): ' + '; '.join(C_))
    for k, v in sorted(kinds.items(), key=lambda x: -len(x[1])): print(f'  {len(v):3} {k}')
    if due(P): print('  ready for a county page: ' + ', '.join(f'{n} ({k})' for n, k in due(P)))
    import counties; long = [c['id'] for c in counties.all_() if len(c['open'][0].split()) > 150]
    if long: print(f"  {len(long):3} county openings are over 150 words before the map. Is each an overview, or one story told step by step? ({', '.join(long)})")
    if old_: print(f'  {old_:3} points on old lines and shapes that the open map can\'t settle: content/anchors.json, "old"')
    print(f'  {len(W):3} mention a date and are not on the calendar')
    if os.path.exists('content/ready.json') and os.path.basename(sys.argv[0]) == 'check.py':
        import ready; D = ready.everything(); B = J(ready.BOOK); n = [k for k in D if ready.needs(D, B, k)]
        print(f'  {len(n):3} new or changed and not finished: python3 tools/ready.py' + (' (' + ', '.join(n[:6]) + ')' if n else ''))
    return ne
if __name__ == '__main__': sys.exit(1 if main() else 0)
