#!/usr/bin/env python3
"""Generate a distinct, branded social preview for the separate AI Live app."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[1]
W,H=1200,630
im=Image.new('RGB',(W,H))
p=im.load()
for y in range(H):
    for x in range(W):
        a=max(0,1-((x-1050)**2+(y-110)**2)**.5/1050)
        b=max(0,1-((x-160)**2+(y-610)**2)**.5/750)
        p[x,y]=(int(8+13*a),int(15+34*a+9*b),int(31+35*a+23*b))
d=ImageDraw.Draw(im)
fontroot=Path('/usr/share/fonts/truetype/dejavu')
if not (fontroot/'DejaVuSans.ttf').is_file():
    fontroot=Path('/System/Library/Fonts/Supplemental')
    regular,bold='Arial.ttf','Arial Bold.ttf'
else:regular,bold='DejaVuSans.ttf','DejaVuSans-Bold.ttf'
def f(px,heavy=False):return ImageFont.truetype(str(fontroot/(bold if heavy else regular)),px)
icon=Image.open(ROOT/'assets/img/icon-256.png').convert('RGB').resize((148,148),Image.Resampling.LANCZOS)
mask=Image.new('L',icon.size)
ImageDraw.Draw(mask).rounded_rectangle((0,0,147,147),radius=32,fill=255)
im.paste(icon,(74,76),mask)
d.rounded_rectangle((73,75,222,224),radius=32,outline='#77dfff',width=2)
d.text((250,85),'Poly-Glot',font=f(68,True),fill='#ffffff')
d.text((250,159),'AI Live',font=f(53,True),fill='#83e4ff')
d.text((74,296),'Speak together.',font=f(65,True),fill='#ffffff')
d.text((74,380),'Understand more.',font=f(65,True),fill='#8fe6ff')
d.text((76,507),'Live conversation translation · iPhone, iPad & Mac',font=f(27),fill='#c5d6e9')
out=ROOT/'assets/img/polyglot-live-social-20261225.jpg'
im.save(out,'JPEG',quality=90,optimize=True)
print('Rendered',out,im.size)
