"""Old engravings, drawings and book pages on a white background, put on cream (James, 28 December 2026: "they jump out too much compared to the rest of the site").
python3 tools/paper.py NAME ...     tone these, by the name in img/ without its ending, and mark them in content/paper.json
python3 tools/paper.py --ink NAME ... the same for black ink on yellow paper, which comes out purple otherwise
python3 tools/paper.py --look       name any picture that still looks like ink on white
Only the paper changes. Each colour is scaled so that the paper comes out as CREAM, which leaves the ink dark. Photographs are left alone, unless a thing was photographed on white.
A picture that has been done is never done again. The ones that --look names by mistake go in "photo" in content/paper.json."""
import json, os, sys, glob
import cv2, numpy as np
CREAM = (229, 215, 185)
P = 'content/paper.json'
def book(): return json.load(open(P)) if os.path.exists(P) else {"done": {}, "photo": []}
def paper(a):
    """The colour of the paper: the brightest tone that a good part of the picture has."""
    s = cv2.resize(a, (300, 300), interpolation=cv2.INTER_AREA); g = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY)
    h = np.convolve(np.bincount(g.ravel(), minlength=256), np.ones(9), 'same'); top = np.percentile(g, 99); lo = int(max(150, top - 60))
    k = lo + int(h[lo:].argmax()) if lo < 255 else 255
    m = abs(g.astype(int) - k) < 6
    return np.median(s[m], axis=0) if m.sum() > 200 else np.percentile(s.reshape(-1, 3), 97, axis=0)
def tone(a, pap):
    t = np.array(CREAM[::-1], float); x = np.arange(256)
    return cv2.LUT(a, np.stack([np.clip(x * t[c] / max(pap[c], 1), 0, min(255, t[c] + 6)) for c in range(3)], -1).round().astype('uint8').reshape(256, 1, 3))
def do(n, ink=False):
    get = lambda f: cv2.cvtColor(cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR) if ink else cv2.imread(f)
    a = get(f'img/{n}.jpg'); pap = paper(a)
    for e, q in (('.jpg', None), ('.webp', None), ('_t.jpg', None)):
        f = f'img/{n}{e}'
        if not os.path.exists(f): continue
        b = tone(get(f), pap)
        cv2.imwrite(f, b, [cv2.IMWRITE_WEBP_QUALITY, 82] if e == '.webp' else [cv2.IMWRITE_JPEG_QUALITY, 78 if e == '_t.jpg' else 88])
    if os.path.exists(f'img/{n}_m.webp'): os.remove(f'img/{n}_m.webp')
    return [int(v) for v in pap[::-1]]
def white(f):
    """Ink on white: a good part of it is nearly white, and it has next to no colour."""
    s = cv2.resize(cv2.imread(f), (160, 160), interpolation=cv2.INTER_AREA); g = s.min(axis=2)
    return (g > 226).mean() > .3 and np.median(cv2.cvtColor(s, cv2.COLOR_BGR2HSV)[..., 1]) < 40
def left():
    B = book(); no = set(B['done']) | set(B['photo'])
    return [n for n in (os.path.basename(f)[:-4] for f in sorted(glob.glob('img/*.jpg')) if not f.endswith('_t.jpg')) if n not in no and white(f'img/{n}.jpg')]
if __name__ == '__main__':
    if sys.argv[1:] == ['--look']: print('\n'.join(left())); sys.exit()
    B = book(); ink = '--ink' in sys.argv
    for n in [x for x in sys.argv[1:] if x != '--ink']:
        if n in B['done']: print(n, 'is done already'); continue
        B['done'][n] = do(n, ink)
    json.dump(B, open(P, 'w'), indent=0, sort_keys=True)
