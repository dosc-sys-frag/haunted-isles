"""Finds a photograph for a place when the usual source refuses. The order to try, and what to do when all of it fails, is in ADDING.md under "When a source says no".
usage: python3 tools/picture.py near LAT LON            photographs on Geograph in that one-kilometre square, with who took each
       python3 tools/picture.py take PHOTO_ID OUT.jpg   fetch one, and print its title, photographer, licence and page
Geograph Britain and Ireland: every picture is CC BY-SA 2.0 and names its photographer. Its search has a robot check, so this goes by the map square, which has none. Britain only (the Irish grid is not worked out here). Needs pyproj."""
import sys, re, subprocess, html, json
UA = 'HauntedIsles/1.0 (https://thehauntedisles.co.uk)'
def get(u, out=None): return subprocess.run(['curl', '-s', '-L', '-m', '40', '-A', UA] + (['-o', out] if out else []) + [u], capture_output=True, text=True, errors='ignore').stdout
def square(lat, lon):
    from pyproj import Transformer
    e, n = Transformer.from_crs(4326, 27700, always_xy=True).transform(lon, lat); A = 'ABCDEFGHJKLMNOPQRSTUVWXYZ'; e1, n1 = int(e // 100000), int(n // 100000)
    return A[(19 - n1) - (19 - n1) % 5 + (e1 + 10) // 5] + A[(19 - n1) * 5 % 25 + e1 % 5] + '%02d%02d' % (int(e % 100000 // 1000), int(n % 100000 // 1000))
def near(lat, lon):
    h = get('https://www.geograph.org.uk/gridref/' + square(lat, lon)); seen = {}
    for t, i in re.findall(r'<a title="\w+ : ([^"]*?)\s+- click to view full size image" href="/photo/(\d+)"', h): seen[i] = html.unescape(t)
    return seen
def take(i, out):
    h = get(f'https://www.geograph.org.uk/photo/{i}'); t = re.search(r'<title>(.*?) &copy; (.*?) cc-by-sa/2.0', h); im = re.search(r'https://s\d\.geograph\.org\.uk/[^"]*?\.jpg', h)
    if not (t and im): return None
    get(im[0], out); return dict(title=html.unescape(t[1]), a=html.unescape(t[2]), l='CC BY-SA 2.0', u=f'https://www.geograph.org.uk/photo/{i}')
if __name__ == '__main__':
    if sys.argv[1] == 'near': [print(i, t) for i, t in near(float(sys.argv[2]), float(sys.argv[3])).items()]
    else: print(json.dumps(take(sys.argv[2], sys.argv[3])))
