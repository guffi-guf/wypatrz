import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from pymatting import estimate_alpha_cf,estimate_foreground_ml
def wytnij(im,box,wy,prog=16,podloga=None,er=5,di=6,dod=()):
    """tło jest prawie jednolite i szare: dopasowujemy gładką płaszczyznę, a brzeg liczy pymatting"""
    a=np.asarray(im.convert('RGB').crop(box)).astype('f8')/255; h,w=a.shape[:2]; y,x=np.mgrid[:h,:w]; X=np.stack([np.ones((h,w)),x/w,y/h,(x/w)**2,(y/h)**2,x*y/w/h],-1)
    r=max(6,h//60); br=np.zeros((h,w),bool); br[:r]=br[-r:]=1; br[:,:r]=br[:,-r:]=1; tlo=np.stack([X@np.linalg.lstsq(X[br],a[...,k][br],rcond=None)[0] for k in range(3)],-1)
    d=np.abs(a-tlo).max(-1)*255; pod=nd.gaussian_filter(d,1.2)>prog
    if podloga is not None: # cień i poświata na podłodze: liczy się tylko nasycony kolor
        s=(a.max(-1)-a.min(-1))/np.maximum(a.max(-1),1e-3); pod&=~((y>podloga*h)&(s<.42))
    pod=nd.binary_closing(np.pad(pod,14),iterations=9)[14:-14,14:-14]|pod
    for q in dod: m0=Image.new('L',(w,h)); ImageDraw.Draw(m0).polygon(q,fill=1); pod|=np.asarray(m0)>0
    l,n=nd.label(~pod); b=np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]); zew=np.isin(l,b[b>0]); m=~zew; l,n=nd.label(m); m=l==1+np.argmax(nd.sum(m,l,range(1,n+1)))
    fg=nd.binary_erosion(m,iterations=er); bg=~nd.binary_dilation(m,iterations=di); tr=np.where(fg,1.,np.where(bg,0.,.5)); al=estimate_alpha_cf(a,tr); al=np.where(al<.04,0,np.where(al>.96,1,al)); f=estimate_foreground_ml(a,al)
    o=Image.fromarray((np.dstack([f,al]).clip(0,1)*255+.5).astype('u1'),'RGBA'); return o.crop(o.getbbox())
if __name__=='__main__':
    K=Image.open('ark_kret.png'); M=Image.open('ark_morze.png'); L=Image.open('ark_lawek.png'); W={}
    for i,(x0,x1) in enumerate(((40,700),(705,1345),(1350,2010))): W[f'kret{i+1}']=wytnij(K,(x0,230,x1,920),'')
    for n,b in dict(osmio=(90,150,690,730),rekin=(750,150,1490,730),krab=(60,850,750,1400),ryba=(830,810,1480,1400)).items(): W[n]=wytnij(M,b,'',dod=[[(100,400),(150,520),(330,520),(380,460),(300,330),(160,380)]] if n=='rekin' else ())
    for i,(x0,x1) in enumerate(((90,1010),(1050,1960))): W[f'lawek{i+1}']=wytnij(L,(x0,120,x1,1080),'',podloga=.70)
    R=Image.new('RGB',(1800,1100),(70,150,200))
    x=y=0
    for n,a in W.items():
        a.save(f'gry/n_{n}.png'); print(n,a.size); b=a.copy(); b.thumbnail((440,350)); 
        if x+450>1800: x=0;y+=360
        R.paste(b,(x,y),b); x+=450
    R.save('/tmp/m8.png')
