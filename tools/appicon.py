"""Makes the site's own icon in every size it is asked for, from the four drawings James chose on 29 December 2026 (number 15, the wailing ghost). Needs rsvg-convert and Pillow. Not part of build.py: run it by hand when a drawing changes, then build.
favicon.svg is the plain one, for a browser tab, where brush strokes are lost. In tools/appicon: ghost.svg (corners cut), ghost-square.svg (an iPhone cuts its own), ghost-round.svg (Android may cut a circle, so the ghost is smaller)."""
import io, os, subprocess
from PIL import Image
def draw(f, n): return Image.open(io.BytesIO(subprocess.run(['rsvg-convert', '-w', str(n), '-h', str(n), f], check=True, capture_output=True).stdout)).convert('RGBA')
if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = 'tools/appicon/'
    draw(D + 'ghost-square.svg', 180).convert('RGB').save('apple-touch-icon.png', optimize=True)
    for n in (192, 512): draw(D + 'ghost.svg', n).save(f'icon-{n}.png', optimize=True)
    draw(D + 'ghost-round.svg', 512).convert('RGB').save('icon-round-512.png', optimize=True)
    small = [draw('favicon.svg', n) for n in (48, 32, 16)]
    small[0].save('favicon.ico', sizes=[(48, 48), (32, 32), (16, 16)], append_images=small[1:])
