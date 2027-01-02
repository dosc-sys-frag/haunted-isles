"""The Japanese pages: everything under ja/. Run by build.py, after everything else has been made and stamped. Nothing under ja/ is ever edited by hand.

What's in Japanese is in content/ja/:
  *.md              the places and the old roads, one after another. `# id`, then name, place, era, tag, look (the first thing that's seen in Second sight, in Japan), visit, last, by, and then the story
  words.json        the buttons and messages, by the English: "map" for everywhere, "veil" for Second sight as well
  captions.json     what's under the pictures, by the English caption
  themes.json       the opening of each suggested trip that's in Japanese. One goes in when all of its places are
  pages.json        Seen a ghost?, What to do if you see a ghost, About, Pictures, Patterns and Scariest: what's written on the page, by the English, and the words that its scripts write
  privacy.json      the privacy page, paragraph by paragraph, by the English. When the English changes, the build stops and says which
  roads.json, spots.json, sunlore-japan.json   the short notes on the roads round Dover, the two ghosts in Dover Castle, and what's said about the sun in Japan
  from.json         a mark of the English that each place was made from, so that check.py can say when it has changed since

Each page is the English one with its words changed, <base href="/">, and js/ja.js in front of its scripts. The English scripts aren't touched. A place with no Japanese keeps its English, under a line in Japanese that says so.
It also puts the few lines at the head of every English page that has one in Japanese, which send a phone that's in Japanese to it. ADDING.md, "The Japanese pages"."""
import glob, hashlib, html, json, os, re, shutil
SITE = 'https://thehauntedisles.co.uk/'
J = lambda f: json.load(open(f, encoding='utf8')); e = lambda s: html.escape(str(s), quote=True)
ONLY = 'この話は、いまのところ英語だけです。'
PAGES = ['index.html', 'map-japan.html', 'veil.html', 'visit-dover.html', 'visit-chigasaki.html', 'crossing.html', 'plan.html', 'trip.html', 'account.html', 'diary.html', 'no-more.html', 'privacy.html', 'sightings.html', 'ghost-guide.html', 'about.html', 'pictures.html', 'patterns.html', 'scariest.html']
KIND = dict(haunt='幽霊', stones='古い石', strange='奇談', folk='言い伝え')
HIDDEN = re.compile(r'^(No single date|Only in the story|Never|Nobody )')   # what js/grades.js leaves out, so it has to go on seeing the English
TITLE = {'index.html': ('The Haunted Isles：イギリスとアイルランドの幽霊地図', 'イングランド、スコットランド、ウェールズ、アイルランドの幽霊、言い伝え、奇談、古い石を地図でたどる。'), 'map-japan.html': ('日本の地図 | The Haunted Isles', ''),
         'veil.html': ('霊視：スマートフォンで見る幽霊とレイライン', 'スマートフォンをかざすと、まわりの丘に重なって、レイラインと古道と幽霊が見えてくる。'), 'visit-dover.html': ('霊視：イングランド、ドーバー', ''), 'visit-chigasaki.html': ('霊視：日本、茅ヶ崎', ''), 'crossing.html': ('渡し場', ''),
         'plan.html': ('幽霊めぐりの旅 | The Haunted Isles', '幽霊の出る場所をめぐる旅を計画する。日本と、イギリスとアイルランドのおすすめの旅も。'), 'trip.html': ('幽霊めぐりの旅 | The Haunted Isles', '幽霊の出る場所をめぐる旅。訪ねる場所と、地図と、その夜の月。'), 'account.html': ('あなたの Haunted Isles | The Haunted Isles', 'お気に入り、旅、幽霊日記、調べた幽霊、案内霊。'), 'diary.html': ('幽霊日記 | The Haunted Isles', '見たものを書きとめて、渡し守に送る。'),
         'no-more.html': ('招待を止める | The Haunted Isles', ''), 'privacy.html': ('プライバシーと利用規約 | The Haunted Isles', 'The Haunted Isles のプライバシーの扱いと、利用規約。'),
         'sightings.html': ('幽霊を見ましたか | The Haunted Isles', '幽霊を見たなら、どこで見たのか、渡し守が知りたがっています。'), 'ghost-guide.html': ('幽霊を見たときは | The Haunted Isles', '幽霊がまだ目の前にいるうちに、しておくとよいこと。正体をめぐるいろいろな説と、話せる相手。'),
         'about.html': ('このサイトについて | The Haunted Isles', 'The Haunted Isles は、この島々の不思議な一面をたどる地図です。'), 'pictures.html': ('絵と写真に残る幽霊 | The Haunted Isles', '幽霊、魔女、悪魔、妖精を描いた古い版画と、心霊写真。'),
         'patterns.html': ('怪異の傾向 | The Haunted Isles', 'なぜ、幽霊はまだここにいるのか。この島々の話を並べてみると、見えてくること。'), 'scariest.html': ('どれくらい怖いか | The Haunted Isles', '幽霊の出る場所を、怖い順に。')}
# the front page says what's there, in an order that Japanese can be read in, and names only what is in Japanese
TEASE = '<div class="cv-tease"><p>この島々を、何百もの<b>幽霊</b>が歩いています。古い石のあいだを、<b>レイライン</b>に沿って。</p><p>地図の明かりに触れると、その場所の話が読めます。</p><p><b>霊視</b>をかざせば、暗闇の中に、その姿が見えてきます。</p></div>'

def places():
    P = {}
    for f in sorted(glob.glob('content/ja/*.md')):
        for i, b in re.findall(r'^# (\S+)\n(.*?)(?=^# |\Z)', open(f, encoding='utf8').read(), re.M | re.S):
            h, _, t = b.partition('\n\n'); q = dict(l.split(': ', 1) for l in h.strip().split('\n') if ': ' in l); assert i not in P, f'{i} is in content/ja/ twice'; assert q.get('name') and t.strip(), f'content/ja/: {i} has no name, or no story'
            q['text'] = [x.strip() for x in t.strip().split('\n\n')]; P[i] = q
    return P
def few(t, most=115):
    """The first few sentences, as few() in build.py does for English."""
    o = ''
    for z in re.findall(r'[^。]+。[」』]?', t) or [t]:
        if o and len(o + z) > most: break
        o += z
    return o
def english(p): return hashlib.sha1(json.dumps([p.get('story'), p.get('rec'), p.get('tag')], ensure_ascii=False).encode()).hexdigest()[:10]
def changed():
    """The paragraphs of the pages in content/ja/pages.json whose English has changed, so that they're in English on the Japanese page."""
    L = []
    for p, q in J('content/ja/pages.json').items():
        s = open(p + '.html', encoding='utf8').read(); L += [f'{p}: {re.sub("<[^>]+>", "", k)[:60]}' for k in q['blocks'] if not re.search('>' + re.sub(r'\d+', r'\\d+', re.escape(k)).replace(r'\{\}', '[a-z-]+') + '<', s)]
    return L
def stale():
    """The places whose English has changed since the Japanese was made."""
    O = J('content/ja/from.json') if os.path.exists('content/ja/from.json') else {}; E = sources(); return sorted(i for i in places() if i in E and O.get(i) not in (None, english(E[i])))
def sources():
    E = {p['id']: p for p in J('data/guide.json')['places']}
    for p in J('data/visit/japan-list.json')['places']: E[p['id']] = dict(J(f'data/visit/more/{p["id"]}.json'), tag=p['tag'])
    return E

def write():
    A = places(); CAP = J('content/ja/captions.json'); WORDS = J('content/ja/words.json'); ROAD = J('content/ja/roads.json'); SPOT = J('content/ja/spots.json'); PG = J('content/ja/pages.json'); GUIDE = {p['id']: p for p in J('data/guide.json')['places']}
    shutil.rmtree('ja', ignore_errors=True); os.makedirs('ja/data', exist_ok=True); F = {}
    def out(f, d):
        t = json.dumps(d, ensure_ascii=False, separators=(',', ':')); os.makedirs(os.path.dirname('ja/' + f), exist_ok=True); open('ja/' + f, 'w', encoding='utf8').write(t); F[f] = hashlib.sha1(t.encode()).hexdigest()[:8]
    W = dict(WORDS['map']); W.update(CAP)
    def pic(m):
        for k in ('cap', 'a'):
            if m.get(k) in CAP: m[k] = CAP[m[k]]
        for x in m.get('x') or []: pic(x)
        return m
    def grade(g, q): return g if not g else [g[0] if HIDDEN.search(str(g[0])) or not g[0] else q.get('last') or q.get('era') or g[0], q.get('by', g[1]) if g[1] else g[1], *g[2:]]
    def spots(p):
        for s in p.get('sp') or []:
            t = SPOT.get(p['id'], {}).get(s['id'])
            if t: s.update(n=t['who'], tag=t['tag'], t=t['text'], **({'a': t['after']} if t.get('after') else {}))
    def light(p):
        q = A.get(p['id'])
        if not q: return p
        W.setdefault(p['n'], q['name']); p.update({k: v for k, v in dict(n=q['name'], pl=q.get('place'), tag=q.get('tag'), era=q.get('era')).items() if v and k in p}); spots(p)
        if p.get('g') and len(p['g']) > 1 and p['g'][0]: p['g'] = grade(p['g'], q)
        if p.get('say'): p['say'] = few(q['text'][0])
        return p
    def line(l):
        q = A.get(l['id']); r = ROAD.get(l['id'])
        if q or l['id'] in ROAD or l.get('jp'): W.setdefault(l['n'], (q or {}).get('name') or l.get('jp') or W.get(l['n'], l['n'])); l['n'] = W[l['n']]
        if q and 'note' in l: l['note'] = q.get('tag') or q['text'][0]; l['story'] = q['text'] if q.get('tag') else q['text'][1:]
        elif r and 'note' in l: l['note'] = r['note']; l.update({'story': r['story']} if r.get('story') and l.get('story') else {})
        return l
    def rest(i, m):
        q = A.get(i)
        if q:
            if 'story' in m: m['story'] = '\n\n'.join(q['text'] if not m.get('rec') else q['text'][:-1]); m['rec'] = q['text'][-1] if m.get('rec') else ''
            if m.get('visit') and q.get('visit'): m['visit'] = q['visit']
        for k in ('im', 'et'):
            if m.get(k): pic(m[k])
        return m
    E_ = {**GUIDE, **{p['id']: p for p in J('data/visit/japan-list.json')['places']}}; en = {i: GUIDE[i]['n'] for i in A if i in GUIDE}; en.update({p['id']: p['n'] for p in J('data/visit/japan-list.json')['places']})
    # ---- the map of these islands
    d = J('data/list.json'); [light(p) for p in d['places']]; [line(l) for l in d['leys']]; out('data/list.json', d)
    d = J('data/words.json')
    for i, q in A.items():
        if i in d: d[i] = ['\n\n'.join(q['text'] + [en[i]]), '', q.get('visit', '')]   # only ever searched, so the English name is here too
    out('data/words.json', d)
    for i in A:
        if os.path.exists(f'data/more/{i}.json'): out(f'data/more/{i}.json', rest(i, J(f'data/more/{i}.json')))
    for f in sorted(glob.glob('data/near/*.json')):
        d = J(f)
        if set(d) & set(A): out(f, {i: rest(i, m) for i, m in d.items()})
    # ---- Japan's map
    d = J('data/visit/japan-list.json')
    for p in d['places']: light(p); p.pop('jp', None)
    for l in d['leys']: line(l); l.pop('jp', None)
    out('data/visit/japan-list.json', d)
    for f in sorted(glob.glob('data/visit/more/*.json')): i = os.path.basename(f)[:-5]; out(f, rest(i, J(f)))
    d = J('data/visit/japan-towns.json')
    for t in d:
        if t[3]: W.setdefault(t[0], t[3])
    # ---- Second sight
    GH = lambda w: {i: [*x[:4], W.get(x[4], x[4])] if len(x) > 4 else x for i, x in w.items()}
    def sight(a, b, abroad=0):
        d, w = J(a), J(b)
        for p in d['g']['places']: light(p)
        for l in d['g']['leys']: line(l)
        d['w'] = GH(d['w']); out(a, d)
        for i, x in w['p'].items():
            q = A.get(i)
            if q: x['tag'] = q.get('tag', x['tag']); x['story'] = (q['look'] + '\n\n' if abroad and q.get('look') else '') + few(q['text'][0]); x.update({'g': grade(x['g'], q)} if x.get('g') else {})
        for i, x in w['l'].items():
            q = A.get(i); r = ROAD.get(i)
            if q and q.get('tag'): x['note'] = q['tag']; x['story'] = [q['tag'] + '。\n\n' + few(q['text'][0])]
            elif q: x['note'] = few(q['text'][0]); x['story'] = [q['text'][0]]
            elif r: x['note'] = r['note']; x.update({'story': r['story']} if x.get('story') and r.get('story') else {})
        out(b, w)
    sight('data/veil.json', 'data/veil-words.json')
    for f in sorted(glob.glob('content/visit/*.json')):
        v = J(f)
        if isinstance(v, dict) and 'door' in v: sight(f'data/visit/{v["id"]}.json', f'data/visit/{v["id"]}-words.json', v.get('abroad'))
    out('data/sunlore-japan.json', J('content/ja/sunlore-japan.json'))
    for i, t in SPOT.items():
        d = J(f'data/walls/{i}.json')
        for s in d['spots']: s.update(t.get(s['id'], {}))
        out(f'data/walls/{i}.json', d)
    # ---- the suggested trips that are in Japanese all the way through
    TH = J('content/ja/themes.json'); mine = []
    for f in ('data/themes.json', 'data/visit/japan-themes.json'):
        d = [t for t in J(f) if t['id'] in TH and not set(t['ids']) - set(A)]   # one with a place that isn't in Japanese yet is left out until it is
        for t in d:
            for k in ('n', 'line'): assert t[k] in W, f'the suggested trip {t["id"]} has no Japanese for: {t[k]}'; t[k] = W[t[k]]
            t['time'] = W.get(t.get('time'), t.get('time'))
        mine += d; out(f, d)
    # ---- the words, and what js/ja.js needs to know
    for i, q in A.items():
        if i in en: W.setdefault(en[i], q['name'])
    T = [p for p in PAGES if os.path.exists(p)] + [GUIDE[i]['u'] for i in A if i in GUIDE] + [f'themes/{t["id"]}/' for t in mine]
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    open('ja/words.js', 'w', encoding='utf8').write(f'window.JA={{w:{js(W)},f:{js(F)},t:{js(T)},only:{js(ONLY)}}};\n'); open('ja/words-veil.js', 'w', encoding='utf8').write(f'Object.assign(JA.w,{js(WORDS["veil"])});\n')
    mark = lambda f: hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
    def front(veil=0): return f'<script src="ja/words.js?v={mark("ja/words.js")}"></script>\n' + (f'<script src="ja/words-veil.js?v={mark("ja/words-veil.js")}"></script>\n' if veil else '') + f'<script src="js/ja.js?v={mark("js/ja.js")}"></script>\n<link href="css/ja.css?v={mark("css/ja.css")}" rel="stylesheet">'
    def find(s):
        k = re.sub(r'\s+', ' ', html.unescape(s)).strip(); t = W.get(k) or WORDS['veil'].get(k); return None if t is None else t
    def text(s):
        """What's written on a page, outside its scripts."""
        B = re.split(r'(<script\b.*?</script>|<style\b.*?</style>|<noscript>.*?</noscript>|<!--.*?-->)', s, flags=re.S)
        for n in range(0, len(B), 2):
            B[n] = re.sub(r'(data-en)?>([^<>]*[A-Za-z][^<>]*)<', lambda m: m[0] if m[1] or find(m[2]) is None else '>' + html.escape(find(m[2]), quote=False) + (' ' if re.search(r'[A-Za-z] $', m[2]) and re.search(r'[A-Za-z]$', find(m[2])) else '') + '<', B[n])
            B[n] = re.sub(r'\b(aria-label|title|placeholder|alt)="([^"]*[A-Za-z][^"]*)"', lambda m: f'{m[1]}="{e(find(m[2]))}"' if find(m[2]) is not None else m[0], B[n])
        return ''.join(B)
    def page(p, url, title, desc, veil=0):
        s = open(p, encoding='utf8').read(); s = re.sub(r'<script id="hi-lang">.*?</script>\n(?:<link rel="alternate"[^>]*>\n)*', '', s, flags=re.S); s = re.sub(r'<base [^>]*>\n', '', s)
        s = s.replace('<html lang="en-GB">', '<html lang="ja">', 1); shut = 'noindex' in s
        s = re.sub(r'<link rel="canonical"[^>]*>\n?', '', s); s = re.sub(r'<meta (?:property="og:|name="twitter:|name="description")[^>]*>\n?', '', s); s = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', '', s, flags=re.S); s = re.sub(r'<link rel="preload" as="font"[^>]*>\n?', '', s)
        s = re.sub(r'(<link rel="preload" as="fetch"[^>]*href=")(data/[^"?]+)[^"]*"', lambda m: f'{m[1]}/ja/{m[2]}?v={F[m[2]]}"' if m[2] in F else m[0], s); s = re.sub(r'<title>.*?</title>', f'<title>{e(title)}</title>', s, count=1, flags=re.S)
        pic_ = re.search(r'<meta property="og:image" content="([^"]+)"', open(p, encoding='utf8').read()); meta = '' if shut else f'\n<meta name="description" content="{e(desc)}">\n<link rel="canonical" href="{SITE}{url}">\n<link rel="alternate" hreflang="ja" href="{SITE}{url}">\n<link rel="alternate" hreflang="en" href="{SITE}{"" if p == "index.html" else re.sub("index.html$", "", p)}">\n<meta property="og:site_name" content="The Haunted Isles">\n<meta property="og:locale" content="ja_JP">\n<meta property="og:url" content="{SITE}{url}">\n<meta property="og:title" content="{e(title)}">\n<meta property="og:description" content="{e(desc)}">' + (f'\n<meta property="og:image" content="{pic_[1]}">\n<meta name="twitter:card" content="summary_large_image">' if pic_ else '')
        s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/">' + meta, 1); s = s.replace('</head>', front(veil) + '\n</head>', 1); return s
    def save(f, s): os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf8').write(s)
    for p in PAGES:
        if not os.path.exists(p): continue
        veil = p in ('veil.html', 'visit-dover.html', 'visit-chigasaki.html', 'account.html', 'diary.html'); s = page(p, 'ja/' if p == 'index.html' else 'ja/' + p, *TITLE[p], veil)
        if p == 'index.html': s, n = re.subn(r'<div class="cv-tease">.*?</div>', lambda m: TEASE, s, count=1, flags=re.S); assert n, 'the front page has no words to put into Japanese'
        if p == 'plan.html':
            tile = lambda t, big: f'<li{" class=w" if big else ""}><a href="themes/{t["id"]}/"><img loading="lazy" src="img/{t["im"]["f"]}_m.webp"' + (f' style="object-position:{t["im"]["p"]}"' if t['im'].get('p') else '') + f' alt=""><b>{e(t["n"])}</b>' + (f'<span>{e(t["line"])}</span>' if big else '') + f'<small>{len(t["ids"])}か所</small></a></li>'
            here = [t for t in mine if not t['id'].startswith('japan-')]; s, n = re.subn(r'<ul class="th-tiles">.*(?=<p class="cred pl-cred">)', lambda m: '<ul class="th-tiles">' + ''.join(tile(t, not k) for k, t in enumerate(here)) + '</ul>', s, count=1, flags=re.S); assert n, 'plan.html has no suggested trips to put into Japanese'
            s = re.sub(r'<p class="cred pl-cred">.*?</p>', '<p class="cred pl-cred">テッドワースの太鼓打ち、ジョゼフ・グランヴィル『打ち砕かれたサドカイ主義』1681年より。狼男、1722年のドイツの木版画より。</p>', s, flags=re.S)
        if p == 'privacy.html':
            P_ = J('content/ja/privacy.json'); B_ = P_['blocks']; a = s.index('<main>'); z = s.index('</main>'); lost = []
            def put(m): lost.extend([] if m[2] in B_ else [m[2][:70]]); return m[1] + B_.get(m[2], m[2]) + m[3]
            body = re.sub(r'(<(?:h1|h3|p class="lede"|p|li)>)(.*?)(</(?:h1|h3|p|li)>)', put, s[a:z], flags=re.S); assert not lost, f'the privacy page has changed, and content/ja/privacy.json has no Japanese for: {lost}'
            s = s[:a] + body.replace('<p class="lede">', f'<p class="cred">{P_["note"]}</p>\n<p class="lede">', 1) + s[z:]
        if (q := PG.get(p[:-5])):
            a = s.index('<main'); z = s.index('</main>'); body = s[a:z]
            for en_, ja_ in q['blocks'].items():
                # a count in the English can change when a place is added, and the Japanese changes with it. Anything else that's changed stays in English until it's been looked at, and check.py says so
                m = re.search('>' + re.sub(r'\d+', r'(\\d+)', re.escape(en_)).replace(r'\{\}', '[a-z-]+') + '<', body)
                if not m: continue
                for was, now in zip(re.findall(r'\d+', en_), m.groups()): ja_ = ja_ if was == now else ja_.replace(was, now)
                body = body.replace(m[0], '>' + ja_ + '<')
            s = s[:a] + body + s[z:]; w = q['words']; old = {k: W.get(k) for k in w}; W.update(w); s = text(s); W.update({k: v for k, v in old.items() if v is not None}); [W.pop(k, None) for k, v in old.items() if v is None]
            s = s.replace('<script src="js/ja.js', '<script>Object.assign(JA.w,' + json.dumps(w, ensure_ascii=False, separators=(',', ':')) + ')</script>\n<script src="js/ja.js', 1) if w else s
        save('ja/' + p, text(s))
    for t in mine:
        p = f'themes/{t["id"]}/index.html'; s = page(p, f'ja/themes/{t["id"]}/', f'{t["n"]} | The Haunted Isles', t['line'] + '。'); s, n = re.subn(r'<p class="th-open">.*?</p>', lambda m: f'<p class="th-open">{e(TH[t["id"]])}</p>', s, count=1, flags=re.S); assert n, p
        for i in t['ids']:
            g = E_[i]; s = re.sub(rf'(<li id="s-{i}">.*?<i class="tn">\d+</i>).*?</b><span class="pl">.*?</span><span class="tg">.*?</span>', lambda m: f'{m[1]}{e(A[i]["name"])}</b><span class="pl">{e(A[i]["place"])}</span><span class="tg">{e(A[i]["tag"])}</span>', s, count=1, flags=re.S)
            s = s.replace(f'href="places/{g["u"]}/"', f'href="ja/places/{g["u"]}/"') if i in GUIDE else s.replace(f'href="japan/{g["u"]}/"', f'href="ja/map-japan.html#p-{i}"')
        s = s.replace('<a href="themes.html">More suggestions</a>', '<a href="ja/plan.html#choose=themes">ほかのおすすめ</a>').replace('<a href="themes.html">&larr; Suggestions</a>', '<a href="ja/plan.html#choose=themes">&larr; おすすめ</a>'); s = re.sub(r'data-back="[^"]*"', f'data-back="{e(t["n"])}"', s, count=1); save(f'ja/themes/{t["id"]}/index.html', text(s))
    # ---- a page for each place of these islands that's in Japanese, and the list of them all
    for i, q in A.items():
        if i not in GUIDE: continue
        g = GUIDE[i]; p = f'places/{g["u"]}/index.html'; s = page(p, f'ja/places/{g["u"]}/', f'{q["name"]} | The Haunted Isles', q['tag'] + '。' + few(q['text'][0], 90)); en_ = html.escape(g['n'], quote=True)
        s, n = re.subn(r'<header>.*?</header>', lambda m: f'<header><div class="eyebrow">{KIND[g["k"]]} ・ {e(q["era"])}</div><h1>{e(q["name"])}</h1><p class="pl"><span data-en>{en_}</span><br>{e(q["place"])}</p><p class="tag">{e(q["tag"])}</p></header>', s, count=1, flags=re.S); assert n, p
        a = s.index('</header>') + 9; z = s.index('<p class="pp-go">'); body = s[a:z]; strip = re.match(r'\s*<div class="gr-strip">.*?</div></div>', body, re.S); figs = re.findall(r'<figure class="ex.*?</figure>', body, re.S); t = [f'<p>{e(x)}</p>' for x in q['text']]; cut = max(1, len(t) - 1)
        s = s[:a] + (strip[0] if strip else '') + '\n' + ''.join(t[:cut]) + ''.join(figs) + ''.join(t[cut:]) + '\n' + s[z:]
        s = re.sub(r'<h2>Visiting</h2><p>.*?</p>', lambda m: f'<h2>訪ねるには</h2><p>{e(q.get("visit", ""))}</p>', s, flags=re.S); s = re.sub(r'<dt>Last seen</dt><dd>.*?</dd>', lambda m: f'<dt>最後の目撃</dt><dd>{e(q.get("last", ""))}</dd>', s); s = re.sub(r'<dt>Seen by</dt><dd>.*?</dd>', lambda m: f'<dt>見た人</dt><dd>{e(q.get("by", ""))}</dd>', s); s = re.sub(r'<p class="pp-up">.*?</p>', '', s); s = s.replace('<h2>Read more</h2>', '<h2>もっと読む（英語）</h2>')
        for w, c in CAP.items(): s = s.replace(f'>{e(w)}.', f'>{e(c)}。').replace(f'"{e(w)}"', f'"{e(c)}"').replace(f'>{e(w)}<', f'>{e(c)}<' if w != g['n'] else f'>{e(w)}<')
        s = s.replace('<p class="pp-back"><a href="places.html">&larr; Places</a></p>', '<p class="pp-back"><a href="ja/places/">&larr; 場所</a></p>'); save(f'ja/places/{g["u"]}/index.html', text(s))
    JP = J('data/visit/japan-list.json')['places']; row = lambda q, href, n: f'<li><a href="{href}"><span>{e(q["name"])}</span> <small data-en>{e(n)}</small><small class="tg">{e(q["tag"])}</small></a></li>'
    def group(f, h): return f'<h2>{h}</h2><ul class="isl-names">' + ''.join(row(A[i], f'ja/places/{GUIDE[i]["u"]}/', GUIDE[i]['n']) for i in re.findall(r'^# (\S+)', open(f'content/ja/{f}.md', encoding='utf8').read(), re.M) if i in GUIDE) + '</ul>'
    here = '<div class="ja-jp"><h2>茅ヶ崎とその近く</h2><ul class="isl-names">' + ''.join(row(A[p['id']], f'ja/map-japan.html#p-{p["id"]}', p['n']) for p in JP if p['id'] in A) + '</ul></div>'
    s = page('places/index.html', 'ja/places/', '場所 | The Haunted Isles', 'イギリスとアイルランドの、幽霊と言い伝えと古い石のある場所。'); s, n = re.subn(r'<main>.*?</main>', lambda m: f'<main>\n<section class="view"><div class="wrap"><h1>場所</h1><p class="lede">日本語で読める場所です。ほかの場所の話は、いまのところ英語だけです。</p><div class="ev-all jp">{here}{group("known", "よく知られた場所")}{group("dover", "ドーバー")}{group("kent", "ケント州")}</div></div></section>\n</main>', s, count=1, flags=re.S); assert n; s = re.sub(r'<script src="js/places\.js[^>]*></script>\n?', '', s); save('ja/places/index.html', text(s))
    # ---- at the head of every English page with one in Japanese: a phone that's in Japanese goes to it, unless somebody has chosen English (James, 1 January 2027)
    def head(p, to):
        s = open(p, encoding='utf8').read(); s = re.sub(r'<script id="hi-lang">.*?</script>\n(?:<link rel="alternate"[^>]*>\n)*', '', s, flags=re.S); shut = 'noindex' in s
        t = f'<script id="hi-lang">window.HI_JA="/{to}";try{{if((localStorage.getItem("hi-lang")||(sessionStorage.getItem("hi-ja")?"ja":(navigator.languages||[navigator.language])[0]||"").slice(0,2))==="ja")location.replace(HI_JA+location.search+location.hash)}}catch(e){{}}</script>\n' + ('' if shut else f'<link rel="alternate" hreflang="ja" href="{SITE}{to}">\n<link rel="alternate" hreflang="en" href="{SITE}{"" if p == "index.html" else re.sub("index.html$", "", p)}">\n')
        open(p, 'w', encoding='utf8').write(s.replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n' + t, 1))
    for p in PAGES:
        if os.path.exists(p): head(p, 'ja/' if p == 'index.html' else 'ja/' + p)
    for i in A:
        if i in GUIDE: head(f'places/{GUIDE[i]["u"]}/index.html', f'ja/places/{GUIDE[i]["u"]}/')
    for t in mine: head(f'themes/{t["id"]}/index.html', f'ja/themes/{t["id"]}/')
    head('places/index.html', 'ja/places/')
    if os.path.exists('places.html'): head('places.html', 'ja/places/')
    # ---- the map for search engines
    s = open('sitemap.xml', encoding='utf8').read(); U = ['ja/', 'ja/veil.html', 'ja/plan.html', 'ja/privacy.html', 'ja/places/', 'ja/about.html', 'ja/pictures.html', 'ja/patterns.html', 'ja/scariest.html', 'ja/sightings.html', 'ja/ghost-guide.html'] + [f'ja/themes/{t["id"]}/' for t in mine if not t['id'].startswith('japan-')] + [f'ja/places/{GUIDE[i]["u"]}/' for i in A if i in GUIDE]; open('sitemap.xml', 'w', encoding='utf8').write(re.sub(r'<url><loc>[^<]*/ja/.*?</url>\n', '', s).replace('</urlset>', ''.join(f'<url><loc>{SITE}{u}</loc></url>\n' for u in U) + '</urlset>'))
    f = 'content/ja/from.json'; old = J(f) if os.path.exists(f) else {}; E = sources(); json.dump({i: old.get(i) or english(E[i]) for i in sorted(A) if i in E}, open(f, 'w', encoding='utf8'), indent=0)   # to say that one's been looked at again, take its line out and build
    return len(A)
if __name__ == '__main__': os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); print(write(), 'places in Japanese')
