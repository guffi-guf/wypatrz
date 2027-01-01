# składa rendery w pliki gry: wyspa z pianą i płycizną, dołek z miękkim brzegiem, rzeczy przycięte
import numpy as np,sys
from PIL import Image,ImageFilter
from scipy import ndimage as nd
sys.path.insert(0,'.')
import importlib.util,types
# sam obrys wyspy bez uruchamiania Blendera
src=open('wyspa.py').read();ns={'np':np};i=src.index('def fbm');j=src.index('def srodki');exec("RX,RY="+src.split('RX,RY=')[1].split('\n')[0].split('#')[0]+"\nSZER,WYS="+src.split('SZER,WYS=')[1].split('\n')[0].split('#')[0]+"\n"+src[i:j],ns)
SZER,WYS,brzeg,fbm=ns['SZER'],ns['WYS'],ns['brzeg'],ns['fbm'];O='/home/claude/wypatrz/site/img/skarb/';import os;os.makedirs(O,exist_ok=True)
r=Image.open('render/wyspa.png').convert('RGBA');w,h=r.size;k=w/SZER;X,Y=np.meshgrid((np.arange(w)-w/2)/k,-(np.arange(h)-h/2)/k);S=np.sin(np.radians(60));C=np.cos(np.radians(60));y=(Y+.40-(-.30)*C*0)/S
# linia wody: teren przecina z=0 mniej więcej przy q=1.19; przesunięcie o wysokość H0
ys=(Y+.40+.34*C)/S;q=brzeg(X,ys);ld=q<1.19;d=nd.distance_transform_edt(~ld)/k-nd.distance_transform_edt(ld)/k;n=fbm(X*1.,ys*1.,2.2,41,4);n2=fbm(X,ys,5.,42,3);rg=np.random.default_rng(1);zi=nd.gaussian_filter(rg.normal(size=(h,w)),2.2);zi/=zi.std()
d2=d+.10*n+.03*n2
pas=lambda c,s:np.exp(-((d2-c)/s)**2)
pi=np.clip(pas(.045,.040)*1.15+pas(.20,.030)*.62*np.clip(.6+n2*1.5+zi*.12,0,1)+pas(.36,.022)*.34*np.clip(.3+n2*1.8,0,1),0,1)*np.clip(1+zi*.10,0,1.1);pi=np.clip(pi,0,1)
pl=np.clip(1-np.clip(d2,0,None)/.56,0,1)**1.25*.88;kol=np.stack([np.full_like(X,v) for v in(120,232,232)],-1)*np.clip(1-d2/.56,0,1)[...,None]+np.array([6,182,220])*np.clip(d2/.56,0,1)[...,None]
B=np.zeros((h,w,4));B[...,:3]=kol*(1-pi[...,None])+255*pi[...,None];B[...,3]=255*np.clip(pl+pi*(1-pl),0,1)*(d2>-.25)
a=np.asarray(r).astype(float);A=a[...,3:]/255;mok=np.clip((d2+.02)/.05,0,1)[...,None] # piasek znika pod wodą
pas_=(np.abs(d)<.5)
ma=np.asarray(Image.open('render/maska.png').convert('RGBA'))[...,3]/255.;mok=mok*(1-ma[...,None])
A=np.where(pas_[...,None],A*(1-mok),A);al=A+B[...,3:]/255*(1-A);rgb=(a[...,:3]*A+B[...,:3]*B[...,3:]/255*(1-A))/np.maximum(al,1e-6)
W=Image.fromarray(np.concatenate([rgb,al*255],-1).clip(0,255).round().astype('u1'),'RGBA');W.save('render/wyspa_gra.png');W.save(O+'wyspa.webp',quality=86,method=6)
# dołek
d_=Image.open('render/dolek.png').convert('RGBA');a=np.asarray(d_).astype(float);N=a.shape[0];u=(np.arange(N)-N/2)/N*1.45;XX,YY=np.meshgrid(u,u);D=np.hypot(XX,YY/S);a[...,3]=255*np.clip((.655-D)/.13,0,1)**1.2;Image.fromarray(a.round().astype('u1'),'RGBA').resize((280,280),3).save(O+'dolek.webp',quality=88,method=6)
# rzeczy na piasku: cień łagodnie gaśnie przy brzegu obrazka
for f in 'muszla rozgwiazda kokos kamyki patyk zamek wiaderko listek'.split():
    im=Image.open(f'render/{f}.png').convert('RGBA');a=np.asarray(im).astype(float);N=a.shape[0];u=np.abs((np.arange(N)+.5)/N*2-1);XX,YY=np.meshgrid(u,u);m=np.clip((1-np.maximum(XX,YY))/.16,0,1);sol=a[...,3]>215;cie=np.clip(a[...,3]-16,0,255)*.78;a[...,3]=np.where(sol,a[...,3],cie*m);Image.fromarray(a.round().astype('u1'),'RGBA').resize((220,220),3).save(O+f'r_{f}.webp',quality=88,method=6)
for f in 'korona diament perla monety lopatka'.split():
    im=Image.open(f'render/{f}.png').convert('RGBA');
    if f=='diament': # szkło przepuszcza tło, więc podkładamy jasny błękit
        q=np.asarray(im).astype(float);al=np.clip(q[...,3:]*3,0,255);w_=q[...,3:]/255;q=np.concatenate([q[...,:3]*w_+np.array([120,205,255])*(1-w_),al],-1);im=Image.fromarray(q.clip(0,255).round().astype('u1'),'RGBA')
    im=im.crop(im.getbbox());im.thumbnail((340,340),3);im.save(O+f'{f}.webp',quality=90,method=6);print(f,im.size)
# krab bez jasnej obwódki
k=Image.open('/home/claude/wypatrz/narzedzia/zwierzaki/postacie/krab.webp').convert('RGBA');a=np.asarray(k).astype(float);mx,mn=a[...,:3].max(-1),a[...,:3].min(-1);bl=(mx-mn<58)&(mx>120)
lab,nn=nd.label(bl);zew=nd.binary_dilation(a[...,3]<200,iterations=3);ok=np.zeros_like(bl)
for l in np.unique(lab[zew&bl]):
    if l:ok|=lab==l
al=np.where(nd.binary_dilation(ok,iterations=1),0,a[...,3]);al=nd.gaussian_filter(nd.grey_erosion(al,size=3),.7);a[...,3]=al;k=Image.fromarray(a.clip(0,255).round().astype('u1'),'RGBA');k=k.crop(k.getbbox());k.thumbnail((340,340),3);k.save(O+'krab.webp',quality=90,method=6)
print('piksele na jednostkę',k.size,w/SZER,'kadr',w,h);[print(f,os.path.getsize(O+f)) for f in sorted(os.listdir(O))]
