"""The steady part of the sound under a Fireside tale or an old custom, made once into a file (James, 28 December 2026: the wassail page was "starting to give the iPhone processor a lot of grief", and "check the other stories for the same things").
**It's recorded in real time, as long as it lasts, and never worked out faster than that** (James, 30 December 2026: "The wind sounds off in the background"). The gusts are timed by the clock, so when this was done with an OfflineAudioContext, which gets through a minute in a second or two, they never happened: every wind on the site was one flat note for two days. It says how much each one rises and falls: a wind that says less than 3 is flat, and something's wrong.
Made live, the wind took more of a phone than all the drawing did, and the music under the Blaskets and Flannan twice that. This plays it through the same desk, at the same levels, with its echo, and joins the end to the beginning so that it can go round. Owls, thunder and the rest that come and go are still made live, so they never repeat.
python3 tools/bed.py     with the site served at localhost:8123. Makes audio/bed_*.mp3 for every mix that hasn't got one, and takes away any that nothing uses.
The name comes from the mix, so a page whose "bed" is changed goes back to making it live until this is run again (check.py says so)."""
import base64, glob, hashlib, json, os, subprocess
STEADY = ('wind', 'cave', 'music', 'rain')
EXTRA = ['SA1|80.20.0|rain.62.0.20.0.19.13.4']   # the almanac's rain (js/sky.js has the file's name)
def steady(bed):
    p = bed.split('|'); return p[:3] if p[2][:1].isdigit() else p[:2], [x for x in p if x.split('.')[0] in STEADY]
def file(bed):
    """Where a mix's file is, whether or not it has been made."""
    head, rows = steady(bed); return 'audio/bed_' + hashlib.sha1(('' if rows[0].startswith('rain') else 'real time|').encode() + '|'.join(head + rows).encode()).hexdigest()[:8] + '.mp3' if rows else ''
def run(bed):
    """What goes on the page: the file, and which of the sounds are in it. Nothing if it hasn't been made."""
    f = file(bed); has = [x.split('.')[0] for x in steady(bed)[1]]; return dict(f=f, has=has, len=76 if 'music' in has else 90) if f and os.path.exists(f) else None
def beds(): return [json.load(open(f, encoding='utf8'))['bed'] for f in sorted(glob.glob('content/stories/*.json') + glob.glob('content/customs/*.json') + glob.glob('content/hidden/*.json'))] + EXTRA
JS = '''async ([bed, has, S, sr]) => { const o = new AudioContext({ sampleRate: sr }); await o.resume(); const src = 'registerProcessor("tape", class extends AudioWorkletProcessor { process(i) { if (i[0].length) this.port.postMessage([i[0][0].slice(), (i[0][1] || i[0][0]).slice()]); return true; } })';
  await o.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: "text/javascript" }))); const t = new AudioWorkletNode(o, "tape", { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 2, channelCountMode: "explicit" }), n = Math.ceil(S * sr), q = [new Float32Array(n), new Float32Array(n)]; let at = 0;
  const m = SACore.decode(bed), b = SACore.Bus(o, t); t.connect(o.destination); b.setVolume(m.vol); b.setEcho(m.echo); b.setPhone(false); if (m.feel) b.setFeel(m.feel, m.key | 0);
  m.rows.filter((r) => has.includes(r.type)).forEach((r) => b.add(r.type, r.p).start());
  await new Promise((ok) => { t.port.onmessage = (e) => { if (at >= n) return; for (let c = 0; c < 2; c++) q[c].set(e.data[c].subarray(0, n - at), at); at += e.data[0].length; if (at >= n) ok(); }; });
  const out = []; for (const x of q) { const u = new Uint8Array(x.buffer); let s = ""; for (let i = 0; i < u.length; i += 8190) s += btoa(String.fromCharCode(...u.subarray(i, i + 8190))); out.push(s); } o.close(); return out; }'''
if __name__ == '__main__':
    import numpy as np
    from playwright.sync_api import sync_playwright
    FADE, SKIP, SR = 4, 8, 44100; want = {}
    for b in beds():
        if file(b): want.setdefault(file(b), b)
    for f in set(glob.glob('audio/bed_*.mp3')) - set(want): os.remove(f)
    with sync_playwright() as p:
        br = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--mute-audio'], **({'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {})); g = br.new_page(); g.goto('http://localhost:8123/story-hexham.html'); g.wait_for_timeout(1500)
        for f, bed in want.items():
            if os.path.exists(f): continue
            has = [x.split('.')[0] for x in steady(bed)[1]]; tune = 'music' in has; LOOP = 76 if tune else 40 if 'rain' in has else 90; full = tune or 'rain' in has   # rain is nearly all high up, so it keeps more of the top
            a = np.stack([np.frombuffer(base64.b64decode(x), np.float32) for x in g.evaluate(JS, [bed, has, SKIP + LOOP + FADE + 1, SR])])
            x = a[:, SKIP * SR:]; L, F = LOOP * SR, FADE * SR; k = np.linspace(0, np.pi / 2, F); y = x[:, :L].copy(); y[:, :F] = x[:, :F] * np.sin(k) + x[:, L:L + F] * np.cos(k)
            y = np.concatenate([y[:, -SR // 2:], y, y[:, :SR // 2]], 1)   # half a second over at each end, so that where the file is cut never matters
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-ar', '32000' if full else '22050', '-b:a', '64k' if full else '40k', f], input=y.T.astype(np.float32).tobytes(), check=True)
            sec = [20 * np.log10(np.sqrt((y[:, k:k + SR] ** 2).mean()) + 1e-9) for k in range(0, y.shape[1] - SR, SR)]; print(f, 'rises and falls by', round(max(sec) - min(sec), 1), 'dB')
            F2 = np.abs(np.fft.rfft(y[0])) ** 2; fr = np.fft.rfftfreq(y.shape[1], 1 / SR); print(f, has, 'loudness', round(float(np.sqrt((y ** 2).mean())), 4), 'size', os.path.getsize(f) // 1000, 'over 10k', round(float(F2[fr > 10000].sum() / F2.sum()), 5), 'over 15k', round(float(F2[fr > 15000].sum() / F2.sum()), 6))
        br.close()
