import os,json,sys
from wyspa_alfa import *
OUT='/home/claude/wypatrz/site/img/mapa/wyspy/';os.makedirs(OUT,exist_ok=True)
css=[]
for w in('tropiciele','lamiglowki','mistrzowie','refleks','wyglupy'):
    im,f,ok=zrob(f'canva/{w}.png');a=rgba(im,f);ys,xs=np.where(ok);b=(max(0,xs.min()-6),max(0,ys.min()-6),min(im.width,xs.max()+7),min(im.height,ys.max()+7));a=a.crop(b);ok=ok[b[1]:b[3],b[0]:b[2]]
    a=a.resize((1100,round(a.height*1100/a.width)),Image.LANCZOS) if a.width>1100 else a;a.save(OUT+w+'.webp',quality=86,method=6);css.append(f'#w_{w} .dotyk{{clip-path:polygon({wielokat(ok)})}}');print(w,a.size,os.path.getsize(OUT+w+'.webp'))
open('dotyk.css','w').write('\n'.join(css)+'\n')
for w,s in(('lamiglowki-pion','lam_pion'),('tropiciele-pion','tro_pion'),('refleks-pion','ref_pion'),('mistrzowie-pion','mis_pion'),('wyglupy-pion','wyg_pion'),('tropiciele-poziom','tro_poz'),('lamiglowki-poziom','lam_poz'),('refleks-poziom','ref_poz'),('mistrzowie-poziom','mis_poz'),('wyglupy-poziom','wyg_poz')):
    if not os.path.exists(f'canva/{s}.png'):continue
    im,f,ok=zrob(f'canva/{s}.png');a=rgba(im,f);a.save(OUT+w+'.webp',quality=84,method=6);print(w,a.size,os.path.getsize(OUT+w+'.webp'))
