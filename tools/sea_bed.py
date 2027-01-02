"""James's own "Mixed Sea" from his Sound Studio (the artifact "Sound Studio · Strange Advantages", saved mixes), recorded in real time, once through its two minutes, for the sea in Second sight: audio/sea_mixed.mp3. Nothing is added to it. ADDING.md, "Land and sea in Second sight".
python3 tools/sea_bed.py ../strange-advantages-volume-1     with this site served at localhost:8124, and nothing else running, or the recording has gaps in it."""
import sys,base64,numpy as np,subprocess
from bed import JS
from playwright.sync_api import sync_playwright
CODE='SA2|79.68.0.99.45.51.5.9574.98.120.1|sea.64.0.0.0.50.50.0.0.0......16:25:4:5-35:45:4:5-55:71:4:5|sea.41.0.0.0.19.81.0.0.0......12:40:4:6-41:56:4:5-64:75:4:5-83:87:4:5|sea.50.0.0.0.0.99.0.0.0......0:27:4:5-48:99:4:6|wind.65.0.86.0.67.59.74.42.2.0......'
core=open(sys.argv[1]+'/src/features/sound/25-sound-core.js',encoding='utf8').read()
js=JS.replace("if (m.feel) b.setFeel(m.feel, m.key | 0);","if (m.feel) b.setFeel(m.feel, m.key | 0); b.setTimeline(m.tl); b.tlStart(); window.M=m;")
SR,L,F=44100,120,5
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--mute-audio'])
    g=b.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.goto('http://localhost:8124/privacy.html'); g.add_script_tag(content=core)
    a=np.stack([np.frombuffer(base64.b64decode(x),np.float32) for x in g.evaluate(js,[CODE,['sea','wind'],L+F+1,SR])]); print(g.evaluate('JSON.stringify([M.tl,M.feel,M.rows.map(r=>r.type+JSON.stringify(r.p))])')); b.close()
n,f=L*SR,F*SR; k=np.linspace(0,np.pi/2,f); y=a[:,:n].copy(); y[:,:f]=a[:,:f]*np.sin(k)+a[:,n:n+f]*np.cos(k)
m=y.mean(0); print('side/mid',float(np.sqrt(((y[0]-y[1])**2).mean())/np.sqrt((m**2).mean())),'rms',float(np.sqrt((m**2).mean())),'peak',float(abs(m).max()))
print([round(float(20*np.log10(np.sqrt((m[i:i+5*SR]**2).mean())+1e-9)),1) for i in range(0,n,5*SR)])
P=np.abs(np.fft.rfft(m))**2; fr=np.fft.rfftfreq(len(m),1/SR); print({h:round(float(P[fr>h].sum()/P.sum()),4) for h in(500,1500,4000,8000)})
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-ar','22050','-b:a','40k','audio/sea_mixed.mp3'],input=m.astype(np.float32).tobytes(),check=True)
