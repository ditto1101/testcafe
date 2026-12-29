"""Restoran zali (savatda ichimlikdan boshqa narsa bo'lsa ko'rinadigan fon): source/zal.jpg → src/img/savat/zal-w.webp, zal-t.webp.
Surat: Nilo Velez, CC0 — https://wordpress.org/photos/photo/244679fed0/ (2048×1365)."""
import os
import numpy as np
from PIL import Image
from scipy.signal import fftconvolve
im = Image.open('source/zal.jpg').convert('RGB'); k = im.width / 1500
def make(box, w, name, r, q=80):
    """r — obyektiv xiraligi (px): chiziqli yorug'likda doira yadro, shunda chiroqlar haqiqiy kameradagidek yoyiladi"""
    c = im.crop([round(v * k) for v in box]); c = c.resize((w, round(w * c.height / c.width)), Image.LANCZOS); a = (np.asarray(c, np.float32) / 255) ** 2.2
    y, x = np.mgrid[-r:r + 1, -r:r + 1]; d = np.clip(r + .5 - np.hypot(x, y), 0, 1); d /= d.sum(); p = np.pad(a, ((r, r), (r, r), (0, 0)), 'reflect')
    b = np.stack([fftconvolve(p[..., i], d, 'valid') for i in range(3)], 2); f = f'../src/img/savat/{name}.webp'
    Image.fromarray((np.clip(b, 0, 1) ** (1 / 2.2) * 255).round().astype('uint8')).save(f, quality=q, method=6); print(name, c.size, round(w / c.height, 3), os.path.getsize(f) // 1024, 'KB')
make((0, 420, 1500, 889), 1900, 'zal-w', 6); make((330, 285, 1110, 850), 1000, 'zal-t', 6)
