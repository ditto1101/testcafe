"""Sahna spraytlari uchun kesish: topA/topB (3×3) va props (2×2) → cut/*.png"""
import os, sys
import numpy as np
from PIL import Image
sys.argv = ['cut.py', '-']; SRC = open('cut.py').read().split("for d in ('products'")[0]; exec(SRC)
A = ['karamel-latte','kapuchino','matcha-latte','limonad','kok-choy','smuzi','klab-sendvich','avokado-tost','burger']; B = ['sezar','krem-shorva','somsa','san-sebastyan','kruassan','brauni','asalli-tort','makaron','tiramisu']
os.makedirs('cut', exist_ok=True)
def cell(sheet, names, cols, rows):
    im = Image.open(f'source/{sheet}.img').convert('RGB'); w, h = im.width / cols, im.height / rows
    for i, n in enumerate(names):
        if os.path.exists(f'cut/{n}.png'): continue
        x, y = (i % cols) * w, (i // cols) * h; a = cut(im.crop((int(x), int(max(0, y - h * .04)), int(x + w), int(min(im.height, y + h * 1.04)))))
        lab, m = nd.label(a[..., 3] > 30); big = np.argmax(nd.sum(np.ones_like(lab), lab, range(1, m + 1))) + 1; near = nd.binary_dilation(lab == big, iterations=30); a[..., 3] = a[..., 3] * near
        ys, xs = np.where(a[..., 3] > 14); Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA').save(f'cut/{n}.png'); print(n, xs.max() - xs.min(), ys.max() - ys.min(), flush=True)
im = Image.open('source/tray.img').convert('RGB'); a = cut(im); ys, xs = np.where(a[..., 3] > 14); print('tray', xs.min(), ys.min(), xs.max(), ys.max()); Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA').save('cut/tray.png')
cell('topB', B, 3, 3); cell('topA', A, 3, 3)
if os.path.exists('source/props.img'): cell('props', ['plate', 'bell', 'printer', 'plant'], 2, 2)
