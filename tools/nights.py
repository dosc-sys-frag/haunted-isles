"""Anything with a date of its own. Used by ready.py. What a dated place needs before it is finished:
  1. its day in content/calendar.json, which puts it on the calendar and its wheel
  2. a drawing in js/drawn.js, in D under the place's id, and how it is cut for the small icon, in TILE. The map, the wheel, the cards and the line at the top of the entry all use that one drawing
  3. the date said in its words, so that it can be lit there (js/night.js finds it)
content/undrawn.json lists the places that had a day before 26 December 2026 and are still waiting for a drawing. Nothing new is added to it."""
import json, os, re
MON = 'January|February|March|April|May|June|July|August|September|October|November|December'.split('|')
J = lambda f: json.load(open(f, encoding='utf8'))
def drawn():
    s = open('js/drawn.js', encoding='utf8').read(); return set(re.findall(r'(?m)^    (\w+): \{ w: \d', s)) - {'ghost'}, set(re.findall(r'(\w+): \[-?\d', re.search(r'const TILE = \{(.*?)\};', s)[1])) | set(re.findall(r'(\w+)\(g\) \{', s.split('const EXTRA')[1].split('const KEPT')[0]))
def said(i, m, d):
    """Is the date in the words, in a way the page can find? The ways of saying it are read from js/night.js."""
    s = open('js/night.js', encoding='utf8').read(); also = dict(re.findall(r'"(\d+-\d+)": "(.*?)"', s)); o = dict(re.findall(r'(\d+): "([\w-]+)"', re.search(r'ORD = \{(.*?)\}', s)[1]))
    r = rf"\b{d}(?:st|nd|rd|th)?(?: of)? {MON[m - 1]}|\b{o.get(str(d), '#')} of {MON[m - 1]}" + ('|' + also[f'{m}-{d}'] if f'{m}-{d}' in also else '')
    return bool(re.search(r, ' '.join(J(f'content/places/{i}.json')['text']), re.I))
def of(i): return [e for e in J('content/calendar.json') if e['link'] == i and e['day']]
def wants(i):
    """What a place with a day of its own still needs."""
    L = of(i); N = []; old = J('content/undrawn.json')
    if not L: return N
    D, T = drawn()
    if i not in D and i not in old['drawing']: N.append('a drawing for ' + L[0]['label'])
    elif i in D and i not in T: N.append('its small icon to be cut (TILE in js/drawn.js)')
    for e in L:
        if not said(i, e['month'], e['day']) and i not in old['words']: N.append(f"{e['day']} {MON[e['month'] - 1]} to be said in its words")
    return N
def loose(i):
    """A date in the words that is not on the calendar. Often that is right: it is a question, not a fault."""
    if of(i): return []
    t = ' '.join(J(f'content/places/{i}.json')['text']); return sorted({m[0] for m in re.finditer(rf"(?:every|each) (?:year|{'|'.join(MON)})|anniversary|(?:Christmas|New Year's|Midsummer|May|St \w+'s) Eve|Hallowe'?en|\b\d{{1,2}} (?:{'|'.join(MON)})\b", t)})
def sheet(ids, port_page):
    """One picture of each: the wheel, the map and the words, as they will be on the night, on a phone."""
    from PIL import Image
    import io
    out = []
    for i in ids:
        if i not in drawn()[0] or not of(i): continue
        e = of(i)[0]; on = f"?on={e['month']}-{e['day']}"; S = []
        for u, js in ((f'calendar.html{on}', None), (f'index.html{on}#p-{i}', None), (f'index.html{on}&again=1#p-{i}', "(document.querySelector('.nt-date.hot')||document.body).scrollIntoView({block:'center'})")):
            g = port_page(u); g.wait_for_timeout(5200)
            if js: g.evaluate(js); g.wait_for_timeout(900)
            S.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')); g.context.close()
        w, h = S[0].size; o = Image.new('RGB', ((w + 10) * 3, h)); [o.paste(x, (k * (w + 10), 0)) for k, x in enumerate(S)]; os.makedirs('/tmp/ready', exist_ok=True); f = f'/tmp/ready/{i}-night.png'; o.save(f); out.append(f)
    return out
