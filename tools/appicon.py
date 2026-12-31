"""Makes the site's own icon in every size it is asked for, from the spirit guide's outline (James, 31 December 2026, 18:14: "I thought we'd updated the favicon to the new ghost"). The wailing ghost that was on phones till then is still in tools/appicon as ghost*.svg. Needs rsvg-convert and Pillow. Not part of build.py: run it by hand when a drawing changes, then build.
favicon.svg is for a browser tab, and is the spirit guide (31 December 2026). In tools/appicon: guide.svg (corners cut), guide-square.svg (an iPhone cuts its own), guide-round.svg (Android may cut a circle, so the ghost is smaller)."""
import io, os, subprocess
from PIL import Image
def draw(f, n): return Image.open(io.BytesIO(subprocess.run(['rsvg-convert', '-w', str(n), '-h', str(n), f], check=True, capture_output=True).stdout)).convert('RGBA')
if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = 'tools/appicon/'
    draw(D + 'guide-square.svg', 180).convert('RGB').save('apple-touch-icon.png', optimize=True)
    for n in (192, 512): draw(D + 'guide.svg', n).save(f'icon-{n}.png', optimize=True)
    draw(D + 'guide-round.svg', 512).convert('RGB').save('icon-round-512.png', optimize=True)
    small = [draw('favicon.svg', n) for n in (48, 32, 16)]
    small[0].save('favicon.ico', sizes=[(48, 48), (32, 32), (16, 16)], append_images=small[1:])
