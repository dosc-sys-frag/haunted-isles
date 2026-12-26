"""Makes img/moon.webp: the near side of the Moon, with its seas and bright craters where they really are. Run once; nothing is copied from a photograph."""
import numpy as np
from PIL import Image
N = 768; rng = np.random.default_rng(7)
y, x = np.mgrid[0:N, 0:N]; X = (x + .5) / N * 2 - 1; Y = 1 - (y + .5) / N * 2; r2 = X * X + Y * Y; Z = np.sqrt(np.clip(1 - r2, 0, 1))
def noise(cells):
    g = rng.random((cells + 3, cells + 3)); u = (X + 1) / 2 * cells; v = (Y + 1) / 2 * cells; i, j = u.astype(int), v.astype(int); f, h = u - i, v - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h)
    return (g[j, i] * (1 - f) + g[j, i + 1] * f) * (1 - h) + (g[j + 1, i] * (1 - f) + g[j + 1, i + 1] * f) * h
fbm = lambda c, o: sum(noise(c * 2 ** k) / 2 ** k for k in range(o)) / sum(1 / 2 ** k for k in range(o))
def away(lat, lon):   # degrees on the ground from a point
    a, b = np.radians(lat), np.radians(lon); return np.degrees(np.arccos(np.clip(X * np.cos(a) * np.sin(b) + Y * np.sin(a) + Z * np.cos(a) * np.cos(b), -1, 1)))
edge = (fbm(7, 5) - .5) * 15 + (fbm(26, 4) - .5) * 6; sea = np.zeros((N, N))
for lat, lon, r, k in [(34, -17, 18, .95), (27, 18, 10.5, .95), (9, 30, 13, 1), (17, 59, 7.5, 1), (-7, 51, 10.5, .85), (-15, 35, 5.5, .85), (20, -52, 17, .85), (2, -48, 15, .8), (36, -60, 9, .7), (-24, -39, 6.8, .95), (-20, -16, 11, .75), (-10, -23, 7, .8), (4, -31, 9, .75), (13, 4, 4.5, .75), (1, 0, 4, .5), (57, -25, 5, .6), (58, -8, 5, .6), (57, 9, 5, .6), (55, 25, 4.5, .55), (-2, 87, 6, .5), (13, 86, 5, .5), (40, 28, 4, .4), (51, -9, 1.6, 1)]:
    sea = np.maximum(sea, k / (1 + np.exp((away(lat, lon) + edge - r) / 1.15)))
a = .80 + (fbm(10, 6) - .5) * .20 - sea * (.36 + (fbm(16, 4) - .5) * .16)
ang = lambda lat, lon: np.arctan2(Y - np.sin(np.radians(lat)), X - np.cos(np.radians(lat)) * np.sin(np.radians(lon)))
for lat, lon, r, reach, k in [(-43, -11, 1.5, 34, .20), (10, -20, 1.7, 11, .20), (8, -38, .9, 7, .20), (24, -47, .9, 6, .26), (16, 47, .8, 6, .16), (-9, 61, 1.3, 7, .12), (32, 0, .5, 3, .1)]:   # bright craters and their rays
    d = away(lat, lon); t = ang(lat, lon); s = sum(np.maximum(0, np.cos(t * m + p)) ** 14 for m, p in zip([3, 5, 7, 11], rng.random(4) * 6.3)); a += k * np.exp(-d / (reach * .42)) * (.45 + .55 * np.clip(s, 0, 1.3)) * (d > r * .8); a -= .10 * np.exp(-(d / (r * .6)) ** 2)
for _ in range(520):   # small craters, thicker in the south, away from the seas
    la = np.degrees(np.arcsin(rng.uniform(-.97, .9))) - 6; lo = rng.uniform(-78, 78); r = .5 + rng.random() ** 3.2 * 2.7; cx = np.cos(np.radians(la)) * np.sin(np.radians(lo)); cy = np.sin(np.radians(la)); i, j = int((cx + 1) / 2 * N), int((1 - cy) / 2 * N)
    if not (0 <= i < N and 0 <= j < N) or sea[j, i] > .3 and rng.random() < .85: continue
    d = away(la, lo); w = (X - cx) / np.radians(r); m = np.exp(-((d - r) / (r * .24)) ** 2); a += m * (.030 - .034 * w) - .035 * np.exp(-(d / (r * .7)) ** 2)
a = np.clip(a * (.60 + .40 * Z ** .55), 0, 1); al = np.clip((1 - np.sqrt(r2)) * N / 2 * .8, 0, 1)
im = np.dstack([a * 238, a * 243, a * 236, al * 255]).clip(0, 255).astype('uint8'); Image.fromarray(im, 'RGBA').resize((420, 420), Image.LANCZOS).save('img/moon.webp', quality=82, method=6)
