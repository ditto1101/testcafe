"""Onest (OFL) — matn shrifti, lotin kesmasi, o'zgaruvchan qalinlik saqlanadi."""
from fontTools.ttLib import TTFont
from fontTools import subset
f = TTFont('fonts/Onest.ttf')
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'ccmp', 'tnum', 'calt']; o.name_IDs = [0, 13, 14]
s = subset.Subsetter(o); s.populate(unicodes=[*range(0x20, 0x7F), 0xA0, 0xAB, 0xBB, 0xB7, 0xD7, 0x2BB, 0x2BC, 0x2013, 0x2014, 0x2018, 0x2019, 0x2026, 0x202F, 0x2212, 0x2192])
s.subset(f); subset.save_font(f, '../src/fonts/onest.woff2', o)
