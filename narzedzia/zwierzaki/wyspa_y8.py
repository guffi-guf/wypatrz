"""Wyspa „Wyścig”: grunt z wyspy Quiz (odbity), miś z gry z zapalonym lontem, nowy napis."""
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageOps
D='/home/claude/wypatrz/site/img/mapa/';S=3
def wcz(f):im=Image.open(D+f).convert('RGBA');return im.resize((im.width*S,im.height*S),Image.LANCZOS)
def maska(sz,poly,r):
    m=Image.new('L',sz);ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in poly],fill=255);return m.filter(ImageFilter.GaussianBlur(r)) if r else m
def razy(im,m):a=np.asarray(im).copy().astype(float);a[...,3]*=np.asarray(m)/255.;return Image.fromarray(a.round().astype('u1'),'RGBA')
def zmyj(im,poly,r=2):return razy(im,ImageOps.invert(maska(im.size,poly,r)))
def lata(im,poly,dx,dy,r=6):
    z=Image.new('RGBA',im.size);z.paste(im,(-dx*S,-dy*S));o=im.copy();o.paste(z,(0,0),maska(im.size,poly,r));return o
q=wcz('quiz.webp');sz=q.size
napis=q.copy()
# trawa zamiast znaku zapytania, jego cienia i korzeni starego drzewa
q=lata(q,[(186,186),(268,186),(268,276),(186,276)],-46,0,8)
q=lata(q,[(54,234),(54,222),(74,200),(120,190),(146,212),(146,234)],96,0)
q=lata(q,[(110,186),(196,178),(196,206),(140,212)],-0,0)
# niebo nad trawą
q=zmyj(q,[(-9,-9),(480,-9),(480,190),(366,190),(352,200),(333,203),(313,201),(290,197),(260,189),(230,182),(200,180),(170,186),(150,192),(113,194),(88,199),(62,205),(45,207),(25,215),(-9,185)])
q=ImageOps.mirror(q)
import math
q=lata(q,[(196,226),(262,226),(262,284),(196,284)],-64,2,7);q=lata(q,[(186,182),(252,182),(252,232),(186,232)],62,8,5)
def daj(im,cx,dol,szer,obr=0):
    T=im.crop(im.getbbox());k=szer*S/T.width;T=T.resize((round(szer*S),round(T.height*k)),Image.LANCZOS);T=T.rotate(obr,Image.BICUBIC,expand=True) if obr else T;w=Image.new('RGBA',sz);w.paste(T,(round(cx*S-T.width/2),round(dol*S-T.height)));q.alpha_composite(w);return T
def cien(x0,y0,x1,y1,a=170,r=14):
    c=Image.new('L',sz);ImageDraw.Draw(c).ellipse([x0*S,y0*S,x1*S,y1*S],fill=a);c=c.filter(ImageFilter.GaussianBlur(r));c=Image.fromarray(np.minimum(np.asarray(c),np.asarray(q)[...,3]));q.paste((30,80,6,255),(0,0),c)
import sys;sys.path.insert(0,'/home/claude/wyscig')
import os;os.chdir('/home/claude/wyscig');import zloz;os.chdir('/home/claude/mapa/wyscig');import re,json
_W='/home/claude/wypatrz/site/';_G=re.search(r'const GLZ=(\{.*?\});',open(_W+'wyscig.js').read(),re.S).group(1);_G=json.loads(re.sub(r'(\w+):',r'"\1":',_G))
def _z(r,k):
    A=Image.open(_W+f'img/wyscig/z_{r}.webp').convert('RGBA');k=int(k[1:]);o=Image.new('RGBA',(420,440));o.alpha_composite(A.crop((k%5*288,k//5*256,k%5*288+288,k//5*256+256)),(66,170));h=A.crop((0,768,240,1056)).resize((192,230),1);x,y=_G[r][k];o.alpha_composite(h,(int(66+x-96),int(170+y-183.5*.8)));return o
zloz.zloz=_z
# kawałek toru i trzy zwierzaki w biegu, za nimi flaga mety
tor=Image.new('L',sz);ImageDraw.Draw(tor).polygon([(40*S,268*S),(70*S,206*S),(398*S,206*S),(424*S,268*S)],fill=255);tor=tor.filter(ImageFilter.GaussianBlur(5));tor=Image.fromarray(np.minimum(np.asarray(tor),np.asarray(q)[...,3]));q.paste((243,213,148,255),(0,0),tor)
d=ImageDraw.Draw(q)
for x0,y0,x1,y1 in((72,206,396,206),(56,236,409,236)):d.line([(x0*S,y0*S),(x1*S,y1*S)],fill=(255,255,255,255),width=3*S)
# flaga w szachownicę
d.line([(405*S,222*S),(405*S,46*S)],fill=(255,255,255,255),width=9*S);d.line([(405*S,222*S),(405*S,46*S)],fill=(240,52,60,255),width=5*S);d.ellipse([(397*S),(34*S),(413*S),(50*S)],fill=(255,194,31,255))
k=14
for i in range(4):
    for j in range(3):
        dy=lambda u:5*math.sin(u*1.5)
        x0=409+i*k;x1=409+(i+1)*k;y=54+j*15;d.polygon([(x0*S,(y+dy(i))*S),(x1*S,(y+dy(i+1))*S),(x1*S,(y+15+dy(i+1))*S),(x0*S,(y+15+dy(i))*S)],fill=(11,26,74,255) if (i+j)%2 else (255,255,255,255))
cien(84,240,380,282,46,14)
daj(zloz.zloz('krolik','b0'),112,262,102);daj(zloz.zloz('zaba','b7'),330,262,104);daj(zloz.zloz('lis','b0'),220,282,136)
# tabliczka: czysta, z nowym napisem
n=np.asarray(napis).astype(float).copy();x0,x1=128*S,322*S
n[269*S:369*S,x0:x1]=np.median(n[269*S:369*S,104*S:126*S],axis=1)[:,None,:]
n=Image.fromarray(n.round().astype('u1'),'RGBA')
p=Image.new('L',(sz[0]*2,sz[1]*2));ImageDraw.Draw(p).rounded_rectangle([65.6*2*S,270.6*2*S,376.4*2*S,371*2*S],50*2*S,fill=255);p=p.resize(sz,Image.LANCZOS)
n=ImageOps.mirror(razy(n,p))
T_='Wyścig';roz=66*S;F=[ImageFont.truetype(x,roz) for x in('n_latin.ttf','n_latin-ext.ttf')];[x.set_variation_by_axes([940]) for x in F]
d=ImageDraw.Draw(n);cx=(467-221)*S;K=(9,12,48,255);sw=round(.9*S);sz_=[F[c in 'ęś'].getlength(c) for c in T_];x=cx-sum(sz_)/2
for c,w in zip(T_,sz_):d.text((x,342*S),c,font=F[c in 'ęś'],fill=K,anchor='ls',stroke_width=sw,stroke_fill=K);x+=w
q.alpha_composite(n)
# poświata w kolorze morza, jak u innych wysp
a=q.split()[3].point(lambda v:255 if v>150 else 0).filter(ImageFilter.MaxFilter(9*S//2*2+1)).filter(ImageFilter.GaussianBlur(5*S))
W=Image.new('RGBA',sz,(4,176,218,0));W.putalpha(a.point(lambda v:round(v*.8)));W.alpha_composite(q)
W.save('wyscig_duza.png');print(W.size,W.getbbox())
b=Image.new('RGBA',sz,(4,176,216,255));b.alpha_composite(W);b.resize((sz[0]*2//3,sz[1]*2//3),3).save('pod.png')
o=W.resize((700,round(700*sz[1]/sz[0])),Image.LANCZOS);o.save(D+'wyscig.webp',quality=90,method=6);print(o.size)
# kształt do dotykania: w pasach co ok. 4,5 % jak u innych wysp
A=np.asarray(q.split()[3])>90;N0=22;L=[];Rr=[]
for i in range(N0):
    r=A[int(i*A.shape[0]/N0):int((i+1)*A.shape[0]/N0)].any(0);x=np.where(r)[0]
    if not len(x):continue
    u,v=100*i/N0,100*(i+1)/N0;Rr+=[(100*(x[-1]+1)/A.shape[1],u),(100*(x[-1]+1)/A.shape[1],v)];L+=[(100*x[0]/A.shape[1],u),(100*x[0]/A.shape[1],v)]
open('ksztalt.txt','w').write('#mWys{clip-path:polygon('+','.join(f'{x:.1f}% {y:.1f}%' for x,y in Rr+L[::-1])+')}\n')
