"""The wind under an old custom's page, made once into a file (James, 28 December 2026: the wassail page was "starting to give the iPhone processor a lot of grief").
Made live it took more of a phone than all the drawing did. This plays it through the same desk, at the same levels, and joins the end to the beginning so that it can go round.
python3 tools/bed.py wassail     with the site served at localhost:8123. Makes audio/bed_ID.mp3. Needs "blow" in content/customs/ID.json, and to be run again if "bed" changes"""
import base64, json, subprocess, sys
import numpy as np
from playwright.sync_api import sync_playwright
LOOP, FADE, SKIP, SR = 40, 4, 8, 44100
JS = '''async ([bed, S, sr]) => { const o = new OfflineAudioContext(2, S * sr, sr), m = SACore.decode(bed), b = SACore.Bus(o, o.destination); b.setVolume(m.vol); b.setEcho(m.echo); b.setPhone(false); if (m.feel) b.setFeel(m.feel, m.key | 0);
  m.rows.filter((r) => r.type === "wind").forEach((r) => b.add(r.type, r.p).start()); const q = await o.startRendering(), out = []; for (let c = 0; c < 2; c++) { const u = new Uint8Array(q.getChannelData(c).buffer); let s = ""; for (let i = 0; i < u.length; i += 8190) s += btoa(String.fromCharCode(...u.subarray(i, i + 8190))); out.push(s); } return out; }'''
if __name__ == '__main__':
    n = sys.argv[1]; bed = json.load(open(f'content/customs/{n}.json'))['bed']
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(); g.goto(f'http://localhost:8123/customs/{n}/'); g.wait_for_timeout(1500); a = np.stack([np.frombuffer(base64.b64decode(x), np.float32) for x in g.evaluate(JS, [bed, SKIP + LOOP + FADE + 1, SR])]); b.close()
    x = a[:, SKIP * SR:]; L, F = LOOP * SR, FADE * SR; k = np.linspace(0, np.pi / 2, F); y = x[:, :L].copy(); y[:, :F] = x[:, :F] * np.sin(k) + x[:, L:L + F] * np.cos(k)
    y = np.concatenate([y[:, -SR // 2:], y, y[:, :SR // 2]], 1)   # half a second over at each end, so that where the file is cut never matters
    print('loudness', round(float(np.sqrt((y ** 2).mean())), 4), 'peak', round(float(np.abs(y).max()), 3))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-ar', '22050', '-b:a', '40k', f'audio/bed_{n}.mp3'], input=y.T.astype(np.float32).tobytes(), check=True)
