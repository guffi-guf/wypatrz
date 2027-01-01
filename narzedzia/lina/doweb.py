# arkusze póz, łąka z przezroczystym niebem i miejsca dłoni w plikach gry
import json,os,numpy as np
from PIL import Image
O='/home/claude/wypatrz/site/img/lina/';os.makedirs(O,exist_ok=True);S='/home/claude/lina/s/'
for f in os.listdir(S):
    if f.endswith('.png'):Image.open(S+f).save(O+'z_'+f[:-4]+'.webp',quality=86,method=6)
b=Image.open('/home/claude/lina/render/boisko.png').convert('RGBA');a=np.asarray(b);w=np.where(a[...,3].max(1)>200)[0];print('boisko',b.size,'wiersze',w[0],w[-1]);h=b.height;g=h/2+1.12*b.width/9 # linia stóp
b=b.crop((0,0,b.width,w[-1]-2));b.save(O+'laka.webp',quality=84,method=6);print('stopy na',round(g),'z',b.height)
L=json.load(open(S+'dlonie.json'));print('const DL='+json.dumps({z:[[round(x) for x in q] for q in v[:5]] for z,v in L.items()},separators=(',',':')).replace('"',''))
print({f:os.path.getsize(O+f)//1024 for f in sorted(os.listdir(O))});b.resize((990,round(b.height/2))).convert('RGBA').save('/tmp/bo.png')
