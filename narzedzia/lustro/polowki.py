"""Obrazki do „Drugiej połówki” z obrazków Kalamburów: odbija jedną połowę, wygładza kreskę, rozdziela kolor od kreski i zapisuje linie do dorysowania.
python3 polowki.py -> site/img/lustro/<nr>.webp (lewa połowa), <nr>k.webp (jej same kolory) i site/lustro-obrazki.js"""
import sys,os,json,numpy as np,vtracer,cairosvg,io
from PIL import Image
from scipy import ndimage as nd
from skimage.morphology import skeletonize
from skimage.morphology import remove_small_holes,remove_small_objects
from skimage.measure import label,regionprops
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../');S=R+'site/img/kal/';O=R+'site/img/lustro/';os.makedirs(O,exist_ok=True)
# nr, poziom, nazwa do wymówienia, połowa do odbicia
L=[('113','maly','serce'),('121','maly','buźka'),('090','maly','choinka'),('083','maly','gwiazda'),('030','maly','lód na patyku'),('272','maly','tęcza'),('219','maly','pachołek'),('089','maly','drzewo'),('295','maly','kość'),('259','maly','arbuz'),('201','maly','namiot'),('011','maly','kapelusz'),
('050','sredni','motyl'),('051','sredni','biedronka'),('042','sredni','pies'),('278','sredni','sowa'),('057','sredni','miś'),('097','sredni','domek'),('109','sredni','prezent'),('094','sredni','słonecznik'),('149','sredni','żaba'),('299','sredni','bączek'),('048','sredni','pingwin'),('041','sredni','kot'),
('292','duzy','paw'),('160','duzy','homar'),('282','duzy','liść klonu'),('159','duzy','krab'),('158','duzy','ośmiornica'),('275','duzy','matrioszka'),('283','duzy','śnieżynka'),('300','duzy','spadochron'),('078','duzy','zamek'),('060','duzy','tygrys'),('252','duzy','ananas'),('126','duzy','latarenka')]
PRAWA=set();K=5
def os_(nr):
    a=np.asarray(Image.open(f'{S}{nr}.webp').convert('RGB')).astype(float)/255;xs=np.where(((1-a).sum(2)>.10).any(0))[0];x0,x1=xs.min(),xs.max();best=None
    for ax in np.arange((x0+x1)/2-14,(x0+x1)/2+14.1,.5):
        q=np.arange(0,int(max(ax-x0,x1-ax))+1);l=np.round(ax-q-.5).astype(int);r=np.round(ax+q+.5).astype(int);ok=(l>=0)&(r<a.shape[1]);s=np.abs(a[:,l[ok]]-a[:,r[ok]]).sum()
        if best is None or s<best[0]:best=(s,ax)
    return (a*255).astype(np.uint8),best[1]
def sym(nr):
    a,o=os_(nr);im=Image.fromarray(a);W=im.width*K;p=np.asarray(im.resize((W,W),Image.LANCZOS));c=int(round((o+.5)*K));h=p[:,c:][:,::-1] if nr in PRAWA else p[:,:c];return h # połowa, oś przy prawej krawędzi
def wektor(h):
    """ostra kreska: połowa z odbiciem -> krzywe -> obraz w tej samej wielkości"""
    x=np.concatenate([h,h[:,::-1]],1);b=io.BytesIO();Image.fromarray(x).save(b,'PNG');v=vtracer.convert_bytes(b.getvalue(),vtracer.Config(mode='spline',filter_speckle=14,color_precision=6,layer_difference=22,corner_threshold=70,length_threshold=6,splice_threshold=45,path_precision=1))
    v=v.replace('<svg ',f'<svg viewBox="0 0 {x.shape[1]} {x.shape[0]}" ',1) if 'viewBox' not in v else v
    y=np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(v.encode(),output_width=x.shape[1],output_height=x.shape[0],background_color='white'))).convert('RGB'));y=y[:,:h.shape[1]];return np.concatenate([y,y[:,::-1]],1)
def punkty(sk,d,wyb):
    """równo rozstawione punkty wzdłuż linii: idzie po szkielecie od końców i od osi, co d pikseli stawia punkt"""
    from collections import deque
    P=set(map(tuple,np.argwhere(sk)));N=lambda p:[(p[0]+a,p[1]+b) for a in(-1,0,1) for b in(-1,0,1) if(a or b) and (p[0]+a,p[1]+b) in P];zost=set(P)
    for st in sorted(P,key=lambda p:(p[1]>1,len(N(p))!=1,p[1])):
        if st not in zost:continue
        k=deque([st]);zost.discard(st)
        while k:
            p=k.popleft()
            if all((p[0]-q[0])**2+(p[1]-q[1])**2>=d*d for q in wyb):wyb.append(p)
            for q in N(p):
                if q in zost:zost.discard(q);k.append(q)
    return wyb
rozsz=lambda m,r:nd.distance_transform_edt(~m)<=r if m.any() else m.copy()
zwez=lambda m,r:nd.distance_transform_edt(m)>r
def zrob(nr):
    y=wektor(sym(nr));g=y.astype(int);ciemne=remove_small_objects(remove_small_holes((g.max(2)<95)&(g.sum(2)<200),max_size=500),max_size=260);H,W=ciemne.shape;c=W//2;ob=rozsz(g.sum(2)<735,2)
    dt=nd.distance_transform_edt(ciemne);sk=skeletonize(ciemne);gr=np.median(dt[sk]);gr=gr if gr<40 else 24;r=gr*2.0 # pół grubości kreski; r – od tej grubości to już plama, a nie kreska
    plamy=rozsz(dt>r,r*1.02)&ciemne;lab=label(plamy);pelne=plamy.copy()
    for p in regionprops(lab): # dziurki w plamie (buzia biedronki) nie są do rysowania
        m=lab==p.label;f=nd.binary_fill_holes(m);pelne|=f if (f&~m).sum()<.3*f.sum() else m
    linie=ciemne&~rozsz(pelne,gr*.5);sk=skeletonize(linie)
    kon=np.zeros_like(ciemne)
    for p in regionprops(lab): # ciemna plama (oko, kropka, kapelusz): rysuje się jej brzeg
        m=lab==p.label;f=nd.binary_fill_holes(m);m=f if (f&~m).sum()<.3*f.sum() else m;e=zwez(m,gr*.8);kon|=e&~zwez(e,1.5)
    kon=skeletonize(kon)
    ys,xs=np.where(ob);y0,y1=max(0,ys.min()-int(gr)),min(H,ys.max()+int(gr));pol=min(c,c-xs.min()+int(gr));wid=2*pol;hei=y1-y0;sk_=1000/max(wid,hei)
    # kolor bez kreski: kreska dostaje kolor najbliższego pola, duże ciemne plamy zostają
    kres=rozsz(ciemne,14)&~plamy;zrod=~kres;ix=nd.distance_transform_edt(~(zrod&zwez(ob,16)|plamy),return_indices=True)[1];kol=y.copy();m=kres;kol[m]=y[ix[0][m],ix[1][m]]
    srod=nd.binary_fill_holes(ciemne|ob);zew=nd.distance_transform_edt(srod)<gr*.9;al=np.where(srod&~zew,255,0).astype(np.uint8)
    def zap(a,n,alfa=None):
        im=Image.fromarray(a[y0:y1,c-pol:c]);
        im=im.convert('RGBA');im.putalpha(Image.fromarray((alfa if alfa is not None else np.where(srod,255,0).astype(np.uint8))[y0:y1,c-pol:c]))
        im=im.resize((round(pol*sk_),round(hei*sk_)),Image.LANCZOS);im.save(O+n+'.webp',quality=82,method=6,alpha_quality=90);return os.path.getsize(O+n+'.webp')
    s1=zap(y,nr);s2=zap(kol,nr+'k',al);l=[]
    for y_,x_ in punkty(kon[:,c:],17/sk_,punkty(sk[:,c:],17/sk_,[])):l+=[round(x_*sk_),round((y_-y0)*sk_)]
    return{'n':nr,'w':round(wid*sk_),'h':round(hei*sk_),'g':round(2*gr*sk_),'l':l},s1,s2
if __name__=='__main__':
    wyb=sys.argv[1:];TM='/tmp/lustro/';os.makedirs(TM,exist_ok=True)
    if wyb!=['zloz']:
        for nr,p,n in L:
            if wyb and nr not in wyb:continue
            o,a,b=zrob(nr);o.update(p=p,t=n);json.dump(o,open(TM+nr+'.json','w'));print(nr,n,o['w'],o['h'],'kreska',o['g'],'pkt',len(o['l'])//2,a//1024,b//1024,flush=True)
    if not wyb or wyb==['zloz']:
        T=[{**json.load(open(TM+nr+'.json')),'p':p,'t':n} for nr,p,n in L];json.dump(T,open('/tmp/lus.json','w'))
        open(R+'site/lustro-obrazki.js','w',encoding='utf8').write("'use strict';\n/* Obrazki „Drugiej połówki”, robi je narzedzia/lustro/polowki.py. w, h – wielkość, g – grubość kreski, l – punkty na liniach prawej połowy co 17 (x od osi, y), p – poziom, t – nazwa */\nconst LUSTRO=["+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in T)+"];\nif(typeof module==='object'&&module.exports)module.exports=LUSTRO;\n")
