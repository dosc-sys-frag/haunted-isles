"""Where each picture is cropped, when it has to be shown square: content/focus.json, {picture: [across, down]}, 0 to 100, like CSS object-position.
Run after adding a picture. Any that isn't in the file gets a guess (the part with the most detail, leaving out sky), and its small picture (_t.jpg) is cut again round that point.
Then look at it, and put the number right by hand if a tower has lost its top. "python3 tools/focus.py NAME" cuts one again after its number is changed."""
import glob, json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
P = 'content/focus.json'; F = json.load(open(P))
def names():
    for f in glob.glob('content/places/*.json'):
        im = json.load(open(f)).get('im')
        if im: yield im['f']; yield from (x['f'] for x in im.get('x') or [])
    for x in json.load(open('content/photos.json')): yield x['f']
    for w in json.load(open('content/holloways.json')) + json.load(open('content/hollow-lanes.json')):
        if w.get('im') and w['id'] != 'riverhollow': yield w['im']['f']; yield from (x['f'] for x in w['im'].get('x') or [])
def guess(f):
    s = Image.open(f'img/{f}.jpg').convert('RGB'); w, h = s.size; s.thumbnail((200, 200)); a = np.asarray(s).astype(float) / 255; g = a.mean(-1); H, W = g.shape
    e = G(np.hypot(*np.gradient(G(g, 1))), 3); e = e * ~((g > .62) & (e < .012)) * np.where((a[..., 1] > a[..., 0] * 1.08) & (a[..., 1] > a[..., 2] * 1.15), .55, 1) + .0005
    if .94 < w / h < 1.06: return [50, 50]
    k, c = (H, e.sum(0)) if w > h else (W, e.sum(1)); S = np.convolve(c, np.ones(k), 'valid'); m = (len(S) - 1) / 2; S = S / S.max() - .1 * ((np.arange(len(S)) - m) / max(m, 1)) ** 2
    v = round(100 * int(S.argmax()) / max(1, len(S) - 1)); return [v, 50] if w > h else [50, v]
def small(f):
    i = Image.open(f'img/{f}.jpg').convert('RGB'); w, h = i.size; r = 4 / 3; cw, ch = min(w, h * r), min(h, w / r); x, y = (w - cw) * F[f][0] / 100, (h - ch) * F[f][1] / 100
    i.crop((x, y, x + cw, y + ch)).resize((360, 270), Image.LANCZOS).save(f'img/{f}_t.jpg', quality=76)
if __name__ == '__main__':
    do = sys.argv[1:] or [f for f in names() if f not in F]
    for f in do:
        if f not in F: F[f] = guess(f)
        small(f); print(f, F[f])
    open(P, 'w').write(json.dumps(dict(sorted(F.items())), separators=(', ', ': ')).replace('], ', '],\n '))
