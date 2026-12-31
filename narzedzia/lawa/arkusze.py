# składa rendery w pliki gry
from PIL import Image
import os,numpy as np
def rozj(m): # trawa i liście odrobinę jaśniejsze i cieplejsze, żar bez zmian
    a=np.asarray(m).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2];k=np.clip((g-np.maximum(r*.86,b))/18,0,1)[...,None];q=np.clip(255*(a[...,:3]/255)**.80*np.array([1.06,1.08,.95]),0,255);a[...,:3]=a[...,:3]*(1-k)+q*k;return Image.fromarray(a.astype(np.uint8))
R='render/';D='../../site/img/lawa/'
c=Image.new('RGBA',(2040,1260))
for r,t in enumerate(('zwykly','swieci','gorace')):
    for i in range(4):c.paste(Image.open(f'{R}k_{i}_{t}.png'),(i*510,r*420))
c.save(D+'kamienie.webp',quality=78,method=6,alpha_quality=88)
for n in('n','f'):
    if os.path.exists(f'{R}wyspa_{n}.png'):rozj(Image.open(f'{R}wyspa_{n}.png')).save(f'{D}wyspa_{n}.webp',quality=84,method=6,alpha_quality=90)
if os.path.exists(R+'skarb.png'):
    m=Image.open(R+'skarb.png');m=m.crop(m.getbbox());m.thumbnail((520,520));m.save(D+'skarb.webp',quality=86,method=6)
for f in('kamienie','wyspa_n','wyspa_f','skarb','lawa1','lawa2'):print(f,os.path.getsize(D+f+'.webp')//1024,'KB',Image.open(D+f+'.webp').size)
