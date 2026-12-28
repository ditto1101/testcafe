"""Savat sahnalari uchun rasmlar: cut/*.png → src/img/top (ovqatlar likopchada) va src/img/savat (fonlar)."""
import json, os
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
T, S = '../src/img/top', '../src/img/savat'; os.makedirs(T, exist_ok=True); os.makedirs(S, exist_ok=True)
# likopcha kengligi / mahsulot kengligi, mahsulot tagining likopcha ichidagi joyi
PLATED = {'klab-sendvich': 1.5, 'avokado-tost': 1.42, 'burger': 1.55, 'sezar': 1.2, 'somsa': 1.32, 'san-sebastyan': 1.5, 'kruassan': 1.4, 'brauni': 1.5, 'asalli-tort': 1.5, 'makaron': 2.1, 'tiramisu': 1.5}
PLAIN = ['karamel-latte', 'kapuchino', 'matcha-latte', 'limonad', 'kok-choy', 'smuzi', 'krem-shorva']
plate = Image.open('cut/plate.png').convert('RGBA'); plate = plate.resize((900, 450), Image.LANCZOS); ratio = {}
def fit(im, m=460):
    b = im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox(); im = im.crop(b); k = min(1, m / im.width, 520 / im.height); return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
def save(im, n): im = fit(im); ratio[n] = round(im.width / im.height, 3); im.save(f'{T}/{n}.webp', quality=84, method=6)
for n in PLAIN: save(Image.open(f'cut/{n}.png').convert('RGBA'), n)
for n, k in PLATED.items():
    p = Image.open(f'cut/{n}.png').convert('RGBA'); pw = round(p.width * k); pl = plate.resize((pw, pw // 2), Image.LANCZOS); deep = .5 if n == 'sezar' else .3
    # mahsulot likopcha markaziga: tagi — ellipsning o'rtasidan sal pastda
    H = p.height + pl.height; c = Image.new('RGBA', (pw, H)); py = H - pl.height; base = py + round(pl.height * (.5 + deep * .82)); x = (pw - p.width) // 2; c.alpha_composite(pl, (0, py))
    a = p.getchannel('A'); sh = Image.new('L', (pw, H)); foot = a.crop((0, int(p.height * .72), p.width, p.height)).resize((p.width, int(p.height * .16))); sh.paste(foot, (x + int(p.width * .03), base - foot.height + int(p.height * .025))); sh = sh.filter(ImageFilter.GaussianBlur(p.width * .022)); inside = np.asarray(c.getchannel('A'), np.float32) / 255
    s = Image.new('RGBA', (pw, H), (58, 28, 12, 0)); s.putalpha(Image.fromarray((np.asarray(sh, np.float32) * .62 * inside).astype('uint8'))); c.alpha_composite(s); c.alpha_composite(p, (x, base - p.height)); save(c, n)
json.dump(ratio, open(f'{T}/nisbat.json', 'w'), indent=0)
def bg(im, n, w, q=80): im = im.convert('RGB') if im.mode != 'RGBA' else im; im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{S}/{n}.webp', quality=q, method=6)
o = lambda n: Image.open(f'source/{n}.img').convert('RGB')
t = o('table-t'); bg(t.crop((0, 190, 1584, 1081)), 'stol-w', 1584, 84); bg(t, 'stol-t', 1000)
bg(o('marble'), 'marmar', 2000); bg(Image.open('cut/tray.png'), 'patnis', 1300, 84)
b = o('bar'); E = 877; bg(b.crop((0, 0, 2816, E)), 'bar-orqa', 1900); bg(b.crop((0, E, 2816, 1584)), 'bar-usti-w', 2200, 82); bg(b.crop((1560, E, 2260, 1560)), 'bar-usti-t', 860, 82)
bell = fit(Image.open('cut/bell.png').convert('RGBA'), 420); bell.save(f'{S}/qongiroq.webp', quality=86, method=6)
print(ratio); print({f: os.path.getsize(f'{S}/{f}') // 1024 for f in os.listdir(S)}, sum(os.path.getsize(f'{T}/{f}') for f in os.listdir(T)) // 1024)
