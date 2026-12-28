"""Bagel Fat One (OFL) dan lotin kesmasi; o‘/g‘ uchun ʻ (U+02BB) va tutuq ʼ (U+02BC) qo'shiladi."""
from fontTools.ttLib import TTFont
from fontTools import subset
f = TTFont('fonts/BagelFatOne-Regular.ttf')
for t in f['cmap'].tables:
    if t.isUnicode():
        t.cmap[0x2BB] = t.cmap[0x2018]; t.cmap[0x2BC] = t.cmap[0x2019]
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl']; o.name_IDs = [0, 13, 14]
s = subset.Subsetter(o); s.populate(unicodes=[*range(0x20, 0x7F), 0xA0, 0xAB, 0xBB, 0xD7, 0x2BB, 0x2BC, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x2212])
s.subset(f)
subset.save_font(f, '../src/fonts/shogirt-display.woff2', o)
