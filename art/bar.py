"""Bar sahnasi: bar-w foni + stol yog'ochi (table-t) yong'oq rangida → source/bar-mix.png (Higgsfield uyg'unlashtiradi)."""
import numpy as np
from PIL import Image, ImageFilter
W, H, EDGE = 2816, 1584, 887
bg = Image.open('source/bar-w.img').convert('RGB').crop((0, 1037 - EDGE, W, 1037))
wood = Image.open('source/table-t.img').convert('RGB').crop((250, 420, 1334, 1500)).resize((W, H - EDGE), Image.LANCZOS)
a = np.asarray(wood, np.float32) / 255; lum = a.mean(2, keepdims=True)
walnut = np.array([.50, .285, .165]); g = np.clip(walnut * (lum / lum.mean()) ** 1.35 * 1.08, 0, 1)
y = np.linspace(0, 1, H - EDGE)[:, None, None]; g *= .80 + .35 * y
out = Image.new('RGB', (W, H)); out.paste(bg, (0, 0)); out.paste(Image.fromarray((np.clip(g, 0, 1) * 255).astype('uint8')), (0, EDGE)); out.save('source/bar-mix.png')
