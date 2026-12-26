"""Gef's scream, for the page at a wrong address: audio/gef.mp3. Made here, with no recording in it. Needs numpy, scipy and ffmpeg; only run it to change the sound."""
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, iirpeak, lfilter
SR = 44100; N = int(SR * 2.1); t = np.arange(N) / SR; R = np.random.default_rng(7)
def slow(hz, k): x = np.interp(t, np.arange(0, 2.4, 1 / hz), R.standard_normal(int(2.4 * hz) + 1)[:len(np.arange(0, 2.4, 1 / hz))]); return x * k
def band(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def voice(points, rough, breath):
    f = np.interp(t, *zip(*points)) * (1 + slow(38, .022) + slow(9, .02) + .018 * np.sin(2 * np.pi * 7.5 * t)); ph = np.cumsum(f) / SR
    src = sum(np.sin(2 * np.pi * ph * n + n) / n ** .75 for n in range(1, 11)) + .8 * np.sin(np.pi * ph) * (slow(11, 1) > .1)
    # what makes a scream sound like one: the loudness shaking between 50 and 120 times a second
    src *= 1 - rough * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(78 + slow(14, 24)) / SR)); src += breath * R.standard_normal(N) * (.6 + .4 * np.sin(2 * np.pi * ph))
    out = .3 * src
    for hz, q, g in ((1150, 4, 1), (2700, 6, 1.5), (3700, 7, 1.2)): b, a = iirpeak(hz, q, fs=SR); out += g * lfilter(b, a, src)
    return np.tanh(1.5 * out / np.abs(out).max() * 2.2)
env = lambda a, h, e: np.clip(t / a, 0, 1) * np.where(t < h, 1, np.exp(-(t - h) / e))
s = voice([(0, 520), (.05, 1180), (.13, 1560), (.55, 1480), (.95, 1240), (1.3, 700), (2.1, 480)], .72, .5) * env(.006, .95, .13)
s += .6 * voice([(0, 900), (.06, 1900), (.3, 2240), (.8, 1980), (1.2, 1300), (2.1, 900)], .85, .8) * env(.012, .7, .16)
thud = np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-t * 16)) / SR) * np.exp(-t * 5.5) * 1.3 + band(R.standard_normal(N), 90, 900) * np.exp(-t * 26) * 2.4
wet = fftconvolve(s, R.standard_normal(int(SR * .8)) * np.exp(-np.arange(int(SR * .8)) / SR * 7))[:N]; m = s + .3 * wet / np.abs(wet).max() * np.abs(s).max() + thud
m = sosfilt(butter(2, 32, 'high', fs=SR, output='sos'), m); m = np.tanh(1.25 * m / np.abs(m).max() * 1.4); m *= .86 / np.abs(m).max() * np.clip((2.1 - t) / .15, 0, 1)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', 'audio/gef.mp3'], input=m.astype('<f4').tobytes(), check=True)
print('peak', round(float(np.abs(m).max()), 2), 'rms first second', round(float(np.sqrt((m[:SR] ** 2).mean())), 3))
