from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
import glob
fs=sorted(glob.glob('fonts/*.ttf')); im=Image.new('RGB',(1500,230*len(fs)),'#F5EFE6'); d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    c=TTFont(f).getBestCmap(); print(f,{k:(v in c) for k,v in dict(okina=0x2bb,tutuq=0x2bc,lq=0x2018,rq=0x2019).items()})
    d.text((20,230*i+10),'Qahva kayfiyati',font=ImageFont.truetype(f,120),fill='#53200F'); d.text((20,230*i+165),'Shirinlik  Ichimlik  Taom  Buyurtma berish  O‘zbek 28 000  '+f[6:20],font=ImageFont.truetype(f,36),fill='#A33A1A')
im.save('fonttest.png')
