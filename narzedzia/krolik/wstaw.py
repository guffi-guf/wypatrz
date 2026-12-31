import json,os,numpy as np
from PIL import Image
import pozy
from pozy import *
B='/home/claude/wypatrz/site/img/'
with Sc() as s:   # mruganie: do gotowej klatki dodajemy sama roznice miedzy oczami otwartymi i zamknietymi
    a=np.asarray(Image.open('klatki/arkusz.png').convert('RGBA')).astype('f4').copy(); W_,H_=250,330
    Z=dict(w=250,h=330,x0=125,y0=267,skala=250/1.09,el=17*np.pi/180,yaw=.3)
    for k,u in((13,13/24),(14,14/24),(24+27,27/30),(24+28,28/30)):
        x0=np.asarray(s.r(**Z,clip='idle',u=float(u))[0]).astype('f4'); x1=np.asarray(s.r(**Z,clip='idle',u=float(u),mina='mrug')[0]).astype('f4'); r=(x1-x0)[...,:3]*(np.minimum(x0[...,3:],x1[...,3:])/255)
        X,Y=k%10*W_,k//10*H_; print(k,'przesuniecie sylwetki',int(np.abs((a[Y:Y+H_,X:X+W_,3]>200).astype(int)-(x0[...,3]>200)).sum())); a[Y:Y+H_,X:X+W_,:3]=(a[Y:Y+H_,X:X+W_,:3]+r).clip(0,255)
    m=Image.fromarray(a.round().astype('u1'),'RGBA'); m.save('klatki/arkusz2.png'); m.save(B+'mapa/krolik_ruch.webp',quality=82,alpha_quality=88,method=6); m.crop((750,330,1250,660)).save('mrug_test.png')
Image.open('poz_wys.png').save(B+'wyscig/z_krolik.webp',quality=86,alpha_quality=90,method=6); Image.open('poz_law.png').save(B+'lawa/z_krolik.webp',quality=88,alpha_quality=92,method=6)
for n in('rad','oj'): Image.open(f'g_{n}.png').save(B+f'bomba/g_krolik_{n}.webp',quality=88,alpha_quality=92,method=6)
f='/home/claude/wypatrz/site/wyscig.js'; j=open(f).read(); gl=json.load(open('poz_gl.json')); a="function rysZw("; assert j.count(a)==1 and j.count("g=GL[k],m=")==1
j=j.replace(a,"const GLZ={krolik:"+json.dumps(gl,separators=(',',':'))+"}; // królik z modelu 3D ma głowę w innych miejscach\n"+a).replace("g=GL[k],m=","g=(GLZ[z]||GL)[k],m="); open(f,'w').write(j)
for p in('wyscig/z_krolik','wyscig/z_lis','lawa/z_krolik','lawa/z_lis','bomba/g_krolik_rad','mapa/krolik_ruch'): print(p,os.path.getsize(B+p+'.webp')//1024,'KB')
