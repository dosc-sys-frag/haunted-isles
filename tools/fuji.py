"""Mount Fuji as it stands from Chigasaki, drawn in lights: img/visit/fuji.webp, for js/veil-visit.js. The heights are the ones that the crossing uses (img/doors/fuji.webp, from the Terrain Tiles on AWS), 2.7 times as tall, as they are there. Run by hand, once."""
import json, math, os
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import map_coordinates
L = next(l for l in json.load(open('data/doors/chigasaki.json'))['land'] if l['f'] == 'fuji'); A = np.asarray(Image.open('img/doors/fuji.webp').convert('L')).astype(float) / 255 * L['top']
AZ0, AZ1, TOP, W, H = 256, 295, 11.5, 1170, 345; rng = np.random.default_rng(3)
flip = A[::-1]                                   # rows of the picture go from north to south
def h(e, n): return map_coordinates(flip, [(n - L['y']) / L['step'], (e - L['x']) / L['step']], order=1, mode='constant')
gy, gx = np.gradient(A[::-1], L['step']); S = lambda a, e, n: map_coordinates(a, [(n - L['y']) / L['step'], (e - L['x']) / L['step']], order=1, mode='constant')
out = np.zeros((H, W)); top = np.full(W, -9.0); D = np.exp(np.linspace(math.log(38000), math.log(82000), 260))
for d in D:
    az = AZ0 + (np.arange(W) + .5) / W * (AZ1 - AZ0); r = np.radians(az); e, n = d * np.sin(r), d * np.cos(r); z = h(e, n); el = np.degrees(np.arctan((z * L['up'] - d * d * 6.83e-8 * 1) / d)); new = el > top
    sx, sy = S(gx, e, n), S(gy, e, n); lit = np.clip(.5 + 1.5 * (-(sx * np.sin(r - .75) + sy * np.cos(r - .75))) * -1, 0, 1); steep = np.clip(np.hypot(sx, sy) * 1.6, 0, 1); snow = np.clip((z - 2300) / 900, 0, 1)
    b = (.10 + .62 * lit * steep + .55 * snow * (.35 + .65 * lit)) * (z > 500) * np.clip((z - 500) / 900, 0, 1); pick = new & (rng.random(W) < .55)
    for x in np.where(pick)[0]:
        y = H * (1 - el[x] / TOP) + rng.normal(0, .6)
        if 0 <= y < H - 1: out[int(y), x] = max(out[int(y), x], b[x] * (.55 + .6 * rng.random()))
    top = np.maximum(top, el)
im = Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8')); g = np.asarray(im).astype(float) + 1.5 * np.asarray(im.filter(ImageFilter.GaussianBlur(1.3))).astype(float) + 1.1 * np.asarray(im.filter(ImageFilter.GaussianBlur(5))).astype(float); g = np.clip(g / 255, 0, 1)
white = np.clip((np.arange(H)[:, None] * -1 + H * .62) / (H * .4), 0, 1); col = np.stack([g * (.56 + .36 * white), g * (.72 + .2 * white), g * (.9 + .08 * white)], -1)
# only the light is kept, so that the sky shows through
os.makedirs('img/visit', exist_ok=True); al = np.clip(col.max(-1, keepdims=True), 1e-3, 1); Image.fromarray((np.concatenate([col / al, al], -1) * 255).astype('uint8'), 'RGBA').save('img/visit/fuji.webp', quality=50, alpha_quality=55, method=6); print(os.path.getsize('img/visit/fuji.webp') // 1024, 'KB', round(float(top.max()), 1), 'degrees at', AZ0 + (AZ1 - AZ0) * int(top.argmax()) / W)
