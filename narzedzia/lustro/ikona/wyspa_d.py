"""Wyspa „Druga połówka”: grunt z wyspy Quiz (odbity), plansza z gry, kot i ołówek."""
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
L='/home/claude/lawa/s/';o_=lambda n:Image.open(L+n+'.png').convert('RGBA')
# plansza z gry, kot zagląda zza niej i duży ołówek
def olowek(dl=150,gr=26,k=8):
    z=S*k//2;W_,H_=round(gr*z),round(dl*z);im=Image.new('RGBA',(W_,H_),(0,0,0,0));d=ImageDraw.Draw(im);u=np.linspace(0,1,W_);tr=dl*.17
    for(y0,y1,kol) in((0,13,(255,128,150)),(13,24,(205,214,226)),(24,dl-tr,(255,196,40))):
        j=.70+.42*np.clip(np.sin(np.pi*(u*.9+.02)),0,1)-.14*(np.abs(((u*3)%1)-.5)>.46);p=np.zeros((round((y1-y0)*z),W_,4),'u1');p[...,:3]=np.clip(np.array(kol)[None]*j[:,None]+22*np.exp(-((u-.3)/.08)**2)[:,None],0,255)[None];p[...,3]=255;im.paste(Image.fromarray(p,'RGBA'),(0,round(y0*z)))
    d.polygon([(0,H_-tr*z),(W_,H_-tr*z),(W_*.62,H_-tr*z*.30),(W_*.38,H_-tr*z*.30)],fill=(247,214,168,255));d.polygon([(W_*.60,H_-tr*z*.34),(W_*.40,H_-tr*z*.34),(W_/2,H_)],fill=(24,28,58,255))
    for i in range(3):d.ellipse([W_*i/3,H_-tr*z-W_*.10,W_*(i+1)/3,H_-tr*z+W_*.10],fill=(255,186,30,255))
    m=Image.new('L',(W_,H_),0);ImageDraw.Draw(m).rounded_rectangle([0,0,W_,H_*2],W_*.30,fill=255);im.putalpha(Image.composite(im.split()[3],Image.new('L',(W_,H_),0),m));return im
cien(70,250,400,292,170)
daj(o_('z_kot_hurra'),212,147,132)
daj(Image.open('tablica.png').convert('RGBA'),218,283,206,-2)
daj(olowek(96,20),348,287,52,-20)
# tabliczka: czysta, z nowym napisem
n=np.asarray(napis).astype(float).copy();x0,x1=128*S,322*S
n[269*S:369*S,x0:x1]=np.median(n[269*S:369*S,104*S:126*S],axis=1)[:,None,:]
n=Image.fromarray(n.round().astype('u1'),'RGBA')
p=Image.new('L',(sz[0]*2,sz[1]*2));ImageDraw.Draw(p).rounded_rectangle([65.6*2*S,270.6*2*S,376.4*2*S,371*2*S],50*2*S,fill=255);p=p.resize(sz,Image.LANCZOS)
n=ImageOps.mirror(razy(n,p))
T_='Połówka';roz=60*S;F=[ImageFont.truetype(x,roz) for x in('n_latin.ttf','n_latin-ext.ttf')];[x.set_variation_by_axes([940]) for x in F]
d=ImageDraw.Draw(n);cx=(467-221)*S;K=(9,12,48,255);sw=round(.9*S);sz_=[F[c in 'łąęś'].getlength(c) for c in T_];x=cx-sum(sz_)/2
for c,w in zip(T_,sz_):d.text((x,342*S),c,font=F[c in 'łąęś'],fill=K,anchor='ls',stroke_width=sw,stroke_fill=K);x+=w
q.alpha_composite(n)
# poświata w kolorze morza, jak u innych wysp
a=q.split()[3].point(lambda v:255 if v>150 else 0).filter(ImageFilter.MaxFilter(9*S//2*2+1)).filter(ImageFilter.GaussianBlur(5*S))
W=Image.new('RGBA',sz,(4,176,218,0));W.putalpha(a.point(lambda v:round(v*.8)));W.alpha_composite(q)
W.save('druga_duza.png');print(W.size,W.getbbox())
b=Image.new('RGBA',sz,(4,176,216,255));b.alpha_composite(W);b.resize((sz[0]*2//3,sz[1]*2//3),3).save('pod.png')
o=W.resize((700,round(700*sz[1]/sz[0])),Image.LANCZOS);o.save('druga_mapa.webp',quality=90,method=6);print(o.size)
# kształt do dotykania: w pasach co ok. 4,5 % jak u innych wysp
A=np.asarray(q.split()[3])>90;N0=22;L=[];Rr=[]
for i in range(N0):
    r=A[int(i*A.shape[0]/N0):int((i+1)*A.shape[0]/N0)].any(0);x=np.where(r)[0]
    if not len(x):continue
    u,v=100*i/N0,100*(i+1)/N0;Rr+=[(100*(x[-1]+1)/A.shape[1],u),(100*(x[-1]+1)/A.shape[1],v)];L+=[(100*x[0]/A.shape[1],u),(100*x[0]/A.shape[1],v)]
open('ksztalt.txt','w').write('#mDru{clip-path:polygon('+','.join(f'{x:.1f}% {y:.1f}%' for x,y in Rr+L[::-1])+')}\n')
