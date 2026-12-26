"""Finds a photograph for a place when the usual source refuses. The order to try, and what to do when all of it fails, is in ADDING.md under "When a source says no".
usage: python3 tools/picture.py near LAT LON            photographs on Geograph in that one-kilometre square, with who took each
       python3 tools/picture.py take PHOTO_ID OUT.jpg   fetch one, and print its title, photographer, licence and page
       python3 tools/picture.py wanted                  work through content/wanted.json: the pictures that could not be had last time
Wikimedia refuses in bursts, so its pictures are asked for a few at a time: "wanted" tries each one once, twenty seconds apart, stops asking Wikimedia the moment it refuses, and leaves the rest in the list for the next sitting. Run it at the start of every chat that works on the site. Whatever it fetches lands in /tmp/wanted with a line saying who made it; look at each one, then put it in with content/photos.json (a short place) or "im" in content/lines.json (a line).
Geograph Britain and Ireland: every picture is CC BY-SA 2.0 and names its photographer. SWITCHED OFF on 26 December 2026: its rules forbid programs reading its pages, and ask for its API and a key. "near" and "take" stop until they are rewritten for the API. Britain only (the Irish grid is not worked out here). Needs pyproj."""
import sys, re, subprocess, html, json
STOP = "Geograph forbids programs reading its pages, whatever name they give, and asks for its API and a key instead (https://www.geograph.org.uk/help/api, checked 26 December 2026). Until James has a key, go to the next source."
UA = 'HauntedIsles/1.0 (https://thehauntedisles.co.uk)'
def get(u, out=None): return subprocess.run(['curl', '-s', '-L', '-m', '40', '-A', UA] + (['-o', out] if out else []) + [u], capture_output=True, text=True, errors='ignore').stdout
def square(lat, lon):
    from pyproj import Transformer
    e, n = Transformer.from_crs(4326, 27700, always_xy=True).transform(lon, lat); A = 'ABCDEFGHJKLMNOPQRSTUVWXYZ'; e1, n1 = int(e // 100000), int(n // 100000)
    return A[(19 - n1) - (19 - n1) % 5 + (e1 + 10) // 5] + A[(19 - n1) * 5 % 25 + e1 % 5] + '%02d%02d' % (int(e % 100000 // 1000), int(n % 100000 // 1000))
def near(lat, lon):
    sys.exit(STOP)
    h = get('https://www.geograph.org.uk/gridref/' + square(lat, lon)); seen = {}
    for t, i in re.findall(r'<a title="\w+ : ([^"]*?)\s+- click to view full size image" href="/photo/(\d+)"', h): seen[i] = html.unescape(t)
    return seen
def take(i, out):
    print(STOP); return None
    h = get(f'https://www.geograph.org.uk/photo/{i}'); t = re.search(r'<title>(.*?) &copy; (.*?)(?: cc-by-sa/2\.0)? ::', h); im = re.search(r'https://s\d\.geograph\.org\.uk/[^"]*?\.jpg', h)
    if not (t and im): return None
    get(im[0], out); return dict(title=html.unescape(t[1]), a=html.unescape(t[2]), l='CC BY-SA 2.0', u=f'https://www.geograph.org.uk/photo/{i}')
def commons(name, out):
    """one file from Wikimedia Commons, 960 wide, and its page for the credit. None if it refuses"""
    import urllib.parse
    r = subprocess.run(['curl', '-s', '-L', '-m', '40', '-A', UA, '-o', out, '-w', '%{http_code}', 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(name.replace(' ', '_')) + '?width=960'], capture_output=True, text=True).stdout
    return dict(title=name, a='', l='', u='https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(name.replace(' ', '_')), note='open its page for who made it and the licence') if r == '200' else None
def wanted():
    import os, time
    os.makedirs('/tmp/wanted', exist_ok=True); W = json.load(open('content/wanted.json', encoding='utf8')); left = []; shut = False
    for w in W:
        got = None
        for how, what in w.get('try', []):
            if how == 'commons' and shut: continue
            got = take(what, f"/tmp/wanted/{w['place']}.jpg") if how == 'geograph' else commons(what, f"/tmp/wanted/{w['place']}.jpg")
            time.sleep(20 if how == 'commons' else 3)
            if got: break
            if how == 'commons': shut = True
        print(w['place'], '->', json.dumps(got) if got else 'still wanted' + (': ' + w['note'] if w.get('note') else ''))
        if not got: left.append(w)
    json.dump(left, open('content/wanted.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1); print(len(left), 'still wanted')
if __name__ == '__main__':
    if sys.argv[1] == 'wanted': wanted(); sys.exit()
    if sys.argv[1] == 'near': [print(i, t) for i, t in near(float(sys.argv[2]), float(sys.argv[3])).items()]
    else: print(json.dumps(take(sys.argv[2], sys.argv[3])))
