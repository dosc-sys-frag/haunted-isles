"""The words of the site, laid out for the two readers, so many pieces to a file.
    python3 tools/readers/gather.py line OUTDIR [--each 8] [--only id,id]
Kinds: place, haunt, stone, line, story, page (Patterns), trail, date, county (the opening of a county's page). A place can be narrowed by county: --in Kent"""
import sys, os, json, argparse, re, html
sys.path.insert(0, 'tools'); import ready
a = argparse.ArgumentParser(); a.add_argument('kind'); a.add_argument('out'); a.add_argument('--each', type=int, default=8); a.add_argument('--only', default=''); a.add_argument('--in', dest='county', default=''); a = a.parse_args()
D = ready.everything()
def page(f):   # Patterns, one section to a piece
    h = re.sub(r'(?s)<(script|style|svg).*?</\1>', '', open(f, encoding='utf8').read()); o = {}
    for n, x in enumerate(re.split(r'(?=<h[12][ >])', h)[1:]):
        T = [html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<br ?/?>', ' ', t))).strip() for t in re.findall(r'(?s)<(?:h[123]|p|figcaption|b)[^>]*>(.*?)</(?:h[123]|p|figcaption|b)>', x)]; T = [t for t in T if t]
        if len(T) > 1: o[f'page:{n}'] = ([T[0], ''] + T[1:], [], [])
    return o
D.update(page('patterns.html')); only = set(filter(None, a.only.split(','))); K = []
for k, (w, _, _) in D.items():
    kind, i = k.split(':', 1) if ':' in k else ('place', k)
    if kind != a.kind or (only and i not in only): continue
    pl = json.load(open(f'content/places/{i}.json', encoding='utf8'))['pl'] if kind == 'place' else ''
    if a.county and a.county.lower() not in pl.lower(): continue
    w = [x for x in w if x]; K.append(f'## {w[0]}\n' + (pl + '\n' if pl else '') + ('\n' + (f'*{w[1]}*' if len(w) > 2 else w[1]) if len(w) > 1 else '') + '\n\n' + '\n\n'.join(w[2:]))
os.makedirs(a.out, exist_ok=True)
for n in range(0, len(K), a.each): open(f'{a.out}/{a.kind}-{n // a.each + 1:02}.md', 'w', encoding='utf8').write('\n\n'.join(K[n:n + a.each]) + '\n')
print(len(K), 'pieces in', -(-len(K) // a.each), 'files')
