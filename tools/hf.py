"""Open pictures on Hugging Face.
python3 hf.py search "castle ruins engraving Norfolk" [n] [offset]    twelve million out-of-copyright pictures (PD12M), searched by a machine's description of each. Include the name of the place: old prints with their title on them are found by it
python3 hf.py bl "words" [n]     the British Library's million pictures out of old books, by book title
python3 hf.py get URL OUT.jpg
The descriptions are made by a machine and are often wrong about WHERE a picture is: only trust a place name printed on the picture, or trace it to its book. Credit: 'source' if there is nothing better."""
import sys,json,subprocess,urllib.parse as U,time
UA='HauntedIsles/1.0 (https://thehauntedisles.co.uk)'
def j(u):
    for k in range(3):
        r=subprocess.run(['curl','-s','-m','90','-A',UA,u],capture_output=True,text=True).stdout
        try: d=json.loads(r)
        except Exception: d={}
        if 'rows' in d: return d
        time.sleep(6)
    print('no answer:',r[:300]); sys.exit(2)
a=sys.argv
if a[1]=='get':
    print(subprocess.run(['curl','-sL','-m','90','-A',UA,'-o',a[3],'-w','%{http_code} %{size_download}',a[2]],capture_output=True,text=True).stdout)
else:
    ds,c=('Spawning/PD12M','default') if a[1]=='search' else ('biglam/british-library-book-images','plates')
    d=j(f'https://datasets-server.huggingface.co/search?dataset={U.quote(ds,safe="")}&config={c}&split=train&query={U.quote(a[2])}&offset={a[4] if len(a)>4 else 0}&length={a[3] if len(a)>3 else 10}')
    for r in d['rows']:
        r=r['row']; print(json.dumps({k:(v[:260] if isinstance(v,str) else v) for k,v in r.items() if k not in('id','hash','mime_type','image','embedding')},ensure_ascii=False)[:900])
