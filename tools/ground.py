"""The ground at the two ends of the portal, kept on our own site, so that it doesn't come from a server in America each time: img/ground/<zoom>_<x>_<y>.webp. Dover and Chigasaki are always the same ground, and somebody has just been flown there and is waiting for it.
From the Terrain Tiles on AWS (the same heights, credited in the same place), with the same dots. The heights are rounded to a sixteenth of a metre close to and a quarter far off, which can't be seen, and makes them smaller. Anything outside these squares still comes from AWS, and so does one of these if ours doesn't answer.
Run: python3 tools/ground.py. Only needed again for a new end, or if where somebody arrives is moved by more than a mile or so. It writes which squares there are into js/veil-ground.js (OURS), and the ones wanted first into data/visit/<id>-ground.json, which the crossing fetches on the way there. Then build."""
import io, json, math, os, re, urllib.request, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('img/ground', exist_ok=True)
# where somebody stands on arriving, and the squares that Second sight asks for there: zoom, and how many more all round, for going about
ENDS = {'dover': (51.12796, 1.3243, {15: 1, 13: 0, 14: 1}), 'chigasaki': (35.33189, 139.38571, {10: 0, 13: 1})}
STEP = {15: 16, 14: 16, 13: 16, 10: 4}     # parts of a metre
def corner(z, la, lo): n = 2 ** z; return math.floor((lo + 180) / 360 * n - 1.5 + .5), math.floor((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n - 1.5 + .5)   # as corner() in js/veil-ground.js
def one(t):
    z, x, y = t; f = f'img/ground/{z}_{x}_{y}.webp'; d = urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', timeout=60).read()
    a = np.asarray(Image.open(io.BytesIO(d)).convert('RGB')).astype(float); h = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256; q = np.round(np.round(h * STEP[z]) / STEP[z] * 256).astype(int)
    Image.fromarray(np.dstack([q >> 16, q >> 8 & 255, q & 255]).astype('uint8')).save(f, lossless=True, quality=100, method=6)
    b = np.asarray(Image.open(f).convert('RGB')).astype(float); off = np.abs(b[..., 0] * 256 + b[..., 1] + b[..., 2] / 256 - h).max(); assert off <= .5 / STEP[z] + 1e-6, (t, off)
    return z, len(d), os.path.getsize(f)
if __name__ == '__main__':
    OURS, first, every = [], {}, set()
    for i, (la, lo, Z) in ENDS.items():
        first[i] = []
        for z, more in Z.items():
            x, y = corner(z, la, lo); OURS.append([z, x - more, y - more, 3 + 2 * more]); every |= {(z, x - more + a, y - more + b) for a in range(3 + 2 * more) for b in range(3 + 2 * more)}
            first[i] += [f'img/ground/{z}_{x + a}_{y + b}.webp' for a in range(3) for b in range(3)]
        x, y = corner(10, la, lo); H = [f'img/hills/{x + a}_{y + b}.webp' for a in range(3) for b in range(3)]; first[i] = [f for f in H if os.path.exists(f)] + first[i]
        json.dump(first[i], open(f'data/visit/{i}-ground.json', 'w'), separators=(',', ':'))
    with ThreadPoolExecutor(12) as T: R = list(T.map(one, sorted(every)))
    for f in os.listdir('img/ground'):
        if tuple(map(int, f[:-5].split('_'))) not in every: os.remove('img/ground/' + f)
    for z in sorted({r[0] for r in R}): print('zoom', z, sum(r[0] == z for r in R), 'squares', sum(r[1] for r in R if r[0] == z) // 1024, 'KB there,', sum(r[2] for r in R if r[0] == z) // 1024, 'KB here')
    for i in first: print(i, len(first[i]), 'wanted first,', sum(os.path.getsize(f) for f in first[i]) // 1024, 'KB')
    f = 'js/veil-ground.js'; t = open(f, encoding='utf8').read(); n = re.sub(r'const OURS = \[.*\];', 'const OURS = ' + json.dumps(OURS) + ';', t, count=1); assert 'const OURS' in n; open(f, 'w', encoding='utf8').write(n)
