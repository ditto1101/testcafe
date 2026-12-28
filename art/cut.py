"""Fonni kesadi va tayyor webp'larni src/img ga yozadi. python cut.py [nom ...] — bo'sh bo'lsa hammasi."""
import sys, time, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
from rembg import remove, new_session
S = new_session('birefnet-general')
OUT = '../src/img'
SHEETS = {  # nom: (bo'linish nuqtalari, mahsulotlar)
    'drinks1': ([.303, .70], ['karamel-latte', 'kapuchino', 'matcha-latte']), 'drinks2': ([.286, .721], ['limonad', 'kok-choy', 'smuzi']),
    'foods1': ([.331, .672], [None, 'avokado-tost', 'burger']), 'klab': ([], ['klab-sendvich']), 'foods2': ([.349, .651], ['sezar', 'krem-shorva', 'somsa']),
    'sweets1': ([.317, .669], ['san-sebastyan', 'kruassan', 'brauni']), 'sweets2': ([.393, .60], ['asalli-tort', 'makaron', 'tiramisu']),
}
GRID = {'beans': ([f'bean-{i+1}' for i in range(12)], 200), 'bits': (['yalpiz', 'limon', 'anis', 'dolchin', 'rayhon', 'pomidor', 'bodring', 'rukola', 'qulupnay', 'malina', 'chernika', 'shokolad'], 260)}

def cut(im):
    a = np.asarray(remove(im, session=S, only_mask=True).convert('L'), np.float32) / 255
    a = np.clip((a - .05) / .9, 0, 1); rgb = np.asarray(im, np.float32); solid = a >= .97
    # chet piksellariga ichkaridagi eng yaqin toza rang beriladi — fon hoshiyasi qolmaydi
    idx = nd.distance_transform_edt(~nd.binary_erosion(solid, iterations=2), return_distances=False, return_indices=True)
    near = rgb[idx[0], idx[1]]; w = np.clip(1.15 - a, 0, 1)[..., None] * (a < .97)[..., None]
    return np.dstack([rgb * (1 - w) + near * w, a * 255]).round().astype('uint8')

def save(arr, path, size, q=86):
    ys, xs = np.where(arr[..., 3] > 14); p = 4
    im = Image.fromarray(arr[max(ys.min() - p, 0):ys.max() + p, max(xs.min() - p, 0):xs.max() + p], 'RGBA')
    im.thumbnail((size, size), Image.LANCZOS); im.save(path, quality=q, method=6, alpha_quality=92)
    print(os.path.basename(path), im.size, os.path.getsize(path) // 1024, 'KB', flush=True)

for d in ('products', 'bits', 'beans'): os.makedirs(f'{OUT}/{d}', exist_ok=True)
want = sys.argv[1:] or ['cupA', *SHEETS, *GRID]
for n in want:
    im = Image.open(f'source/{n}.img').convert('RGB'); W = im.width
    if n == 'cupA': save(cut(im), f'{OUT}/cup.webp', 1500, 88)
    elif n in SHEETS:
        cuts, names = SHEETS[n]; xs = [0, *[int(c * W) for c in cuts], W]
        for i, name in enumerate(names):
            if name: save(cut(im.crop((xs[i], 0, xs[i + 1], im.height))), f'{OUT}/products/{name}.webp', 900)
    else:
        names, size = GRID[n]; a = cut(im); lab, m = nd.label(a[..., 3] > 40)
        area = nd.sum(np.ones_like(lab), lab, range(1, m + 1)); big = np.argsort(area)[::-1][:12] + 1
        boxes = [(nd.find_objects(lab)[k - 1], k) for k in big]
        rows = sorted(boxes, key=lambda b: b[0][0].start + b[0][0].stop); order = [b for r in range(3) for b in sorted(rows[r * 4:r * 4 + 4], key=lambda b: b[0][1].start)]
        for name, ((sy, sx), k) in zip(names, order):
            c = a[sy, sx].copy(); own = nd.binary_dilation(lab[sy, sx] == k, iterations=3); c[..., 3] *= own
            save(c, f'{OUT}/{n}/{name}.webp', size)
