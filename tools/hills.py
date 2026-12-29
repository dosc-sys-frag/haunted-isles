"""The skyline for the veil (js/veil-ground.js): the heights of Britain and Ireland in small squares, img/hills/<x>_<y>.webp, so that the hills come up at once and are there without a signal.
Made once from the Terrain Tiles on AWS (the same heights, credited in the same place), about 120 metres to a dot, to the nearest metre. Each square is one zoom 10 tile at half the detail. Red and green are the height plus 32768, as in the originals.
Run: python3 tools/hills.py. It only needs running again if the squares are lost. It writes which ones there are into js/veil-ground.js (HAVE), then build."""
import io, os, re, time, urllib.request, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('img/hills', exist_ok=True)
X0, X1, Y0, Y1 = 240, 259, 142, 174   # zoom 9: Kerry to Lowestoft, Shetland to the Channel Islands
def one(t):
    x, y = t; f = f'/tmp/hills/{x}_{y}.png'
    for k in range(5):
        try:
            if not os.path.exists(f): d = urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/{x}/{y}.png', timeout=40).read(); open(f, 'wb').write(d)
            a = np.asarray(Image.open(f).convert('RGB')).astype(int); break
        except Exception as e:
            if k == 4: raise
            time.sleep(1 + k)
    h = np.maximum(0, np.round(a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768)).astype(int); out = []
    for j in (0, 1):
        for i in (0, 1):
            q = h[j * 128:j * 128 + 128, i * 128:i * 128 + 128]
            if q.max() < 3: continue   # sea
            v = q + 32768; Image.fromarray(np.dstack([v >> 8, v & 255, v * 0]).astype('uint8')).save(f'img/hills/{2 * x + i}_{2 * y + j}.webp', lossless=True, quality=100, method=6); out.append((2 * x + i, 2 * y + j))
    return out
if __name__ == '__main__':
    os.makedirs('/tmp/hills', exist_ok=True)
    with ThreadPoolExecutor(16) as T: got = [q for r in T.map(one, [(x, y) for x in range(X0, X1 + 1) for y in range(Y0, Y1 + 1)]) for q in r]
    w, h = 2 * (X1 - X0 + 1), 2 * (Y1 - Y0 + 1); b = np.zeros(w * h, int)
    for x, y in got: b[(y - 2 * Y0) * w + x - 2 * X0] = 1
    s = ''.join('%x' % int(''.join(map(str, b[i:i + 4])), 2) for i in range(0, w * h, 4)); f = 'js/veil-ground.js'; t = open(f, encoding='utf8').read()
    n = re.sub(r'const HAVE = \{.*?\};', f'const HAVE = {{ x: {2 * X0}, y: {2 * Y0}, w: {w}, h: {h}, b: "{s}" }};', t); open(f, 'w', encoding='utf8').write(n)
    print(len(got), 'squares', sum(os.path.getsize('img/hills/' + q) for q in os.listdir('img/hills')) // 1024, 'KB', 'written in' if n != t else '')
