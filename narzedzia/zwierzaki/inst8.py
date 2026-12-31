import os,json
from PIL import Image
G='/home/claude/higgs/z7/gry/'; R='/home/claude/wypatrz/site/img/'; H='/home/claude/'
def zap(im,p,q=88): im.save(R+p,quality=q,alpha_quality=92,method=6); print(p,os.path.getsize(R+p)//1024,'KB',end='; ')
def wpasuj(im,W,H_,box): # box: (srodek x, dol, max szer, max wys)
    im=im.crop(im.getbbox()); k=min(box[2]/im.width,box[3]/im.height); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); o=Image.new('RGBA',(W,H_)); o.paste(im,(round(box[0]-im.width/2),round(box[1]-im.height))); return o
o=lambda n:Image.open(G+n+'.png').convert('RGBA')
# Króliki
for k in('bialy','szary','braz','zloty','gar'):
    for m in('norm','bum'): im=o(f'{k}_{m}'); im.save(H+f'kroliki/s/{k}_{m}.png'); zap(im,f'kroliki/{k}_{m}.webp')
im=o('kr_jez'); im.save(H+'kroliki/s/jez.png'); zap(im,'kroliki/jez.webp')
# Labirynt
for n in('bok','przod','tyl'):
    for k in range(4): im=o(f'j_{n}_{k}'); im.save(H+f'labirynt/s/j_{n}_{k}.png'); zap(im,f'labirynt/j_{n}_{k}.webp')
im=o('lab_jez'); im.save(H+'labirynt/s/jez.png'); zap(im,'labirynt/jez.webp')
for k in(1,2,3): im=wpasuj(o(f'n_kret{k}'),270,270,(135,252,264,252)); im.save(H+f'labirynt/s/k_{k}.png'); zap(im,f'labirynt/k_{k}.webp')
# Misiek
for n in('norm','strach','bum'): im=o('mis_'+n); im.save(H+f'misiek/s/{n}.png'); zap(im,f'misiek/{n}.webp')
# Tratwa: głowy w tym samym miejscu co dawne
for n in('lis','jez','zaba','mis','osmio'):
    s=Image.open(H+f'stare/tratwa_s/{n}.png').convert('RGBA').getbbox(); im=o('n_osmio') if n=='osmio' else o('glowa_'+n); sr=(s[0]+s[2])/2
    im=wpasuj(im,420,440,(sr,440 if n=='osmio' else s[3]+4,330 if n=='osmio' else 372,340 if n!='osmio' else 330)); im.save(H+f'tratwa/s/{n}.png'); zap(im,f'tratwa/{n}.webp')
im=wpasuj(o('n_rekin'),420,330,(210,318,408,300)); im.save(H+'tratwa/s/rekin.png'); zap(im,'tratwa/rekin.webp')
# Wieża
for i in range(8): zap(Image.open(H+f'wieza/s/b_{i}_1.png').convert('RGBA'),f'wieza/b_{i}_1.webp')
zap(Image.open(H+'wieza/s/statek.png').convert('RGBA'),'wieza/statek.webp')
# Lawek
for i,n in((1,'lawek_goni'),(2,'lawek_smutny')): im=wpasuj(o(f'n_lawek{i}'),480,430,(240,428,470,424)); im.save(H+f'lawa/s/{n}.png'); zap(im,f'lawa/{n}.webp')
