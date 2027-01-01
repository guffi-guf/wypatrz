# miniatury gier bez wody: zostaje trawa z piaskowym brzegiem, żeby stały na lądzie wyspy
import numpy as np,cv2,sys,json
from PIL import Image
M='/home/claude/mapa/';S='/home/claude/wypatrz/site/img/mapa/'
F=dict(szukaj=S+'szukaj.webp',pary=S+'pary.webp',quiz=S+'quiz.webp',kalambury=S+'kalambury.webp',skarb=M+'skarb/skarb_duza.png',tratwa=M+'tratwa/tratwa_duza.png',polacz=M+'polacz/polacz_duza.png',labirynt=M+'labirynt/labirynt_duza.png',kroliki=M+'kroliki/kroliki_duza.png',wieza=M+'puzzle/wieza_duza.png',lawa=M+'lawa/lawa_duza.png',wyscig=M+'wyscig/wyscig_duza.png',lina=M+'lina/lina_duza.png',stworek=M+'stworek/stworek_duza.png',misiek=M+'misiek/misiek_duza.png',bomba=M+'bomba/bomba_duza.png')
def zrob(n):
    if n=='tratwa':im=Image.open(F[n]).convert('RGBA');return im.resize((1000,round(im.height*1000/im.width)),Image.LANCZOS)
    im=Image.open(F[n]).convert('RGBA');k=1000/im.width;im=im.resize((1000,round(im.height*k)),Image.LANCZOS);A=np.asarray(im).astype(np.float32);R,G,B,al=[A[...,i] for i in range(4)];H,W=al.shape
    hsv=cv2.cvtColor(A[...,:3].astype('u1'),cv2.COLOR_RGB2HSV);h,s,v=[hsv[...,i].astype(int) for i in range(3)]
    y=np.arange(H)[:,None]/H;x=np.arange(W)[None]/W
    cyan=(h>=87)&(h<=103)&(s>78)&(v>140)&(B>R+30)       # woda i niebieska poświata, ale nie niebieskie rzeczy
    if n=='polacz':cyan&=(y>.68)|(x>.86)|(x<.10)
    pz=(al<235)
    bl=cv2.dilate((cyan|(al<40)).astype('u1'),np.ones((25,25),'u1'))>0
    piana=(s<70)&(v>160)&(B>=R-16)&bl&((y>.63)|((y>.45)&((x<.11)|(x>.90))))
    dz=(h>=92)&(h<=101)&(s>150)&(v>170)&(y<.62)&(n in('szukaj','pary','quiz','kalambury','skarb','wyscig') or n=='wieza' and True)&((n!='wieza')|(x>.62))&((n!='szukaj')|(x<.38))          # niebo prześwitujące między rzeczami
    w=(cyan|pz|piana|(al<40)).astype('u1');w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,np.ones((5,5),'u1'))
    p=np.pad(w,2,constant_values=1);m=np.zeros((p.shape[0]+2,p.shape[1]+2),'u1');q=p.copy();cv2.floodFill(q,m,(0,0),2);t=(q==2)[2:-2,2:-2]
    o=(~t&~dz).astype('u1') if n!='lupa' else (~t).astype('u1');o=cv2.morphologyEx(o,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)));c,l,st,_=cv2.connectedComponentsWithStats(o);g=np.zeros_like(o)
    for i in range(1,c):
        if st[i,4]>.004*o.sum():g|=(l==i).astype('u1')
    g=cv2.erode(g,np.ones((3,3),'u1'));f=cv2.GaussianBlur(g.astype(np.float32),(0,0),1.6);X=A.copy();
    # krawędź bez niebieskiego nalotu: kolor z najbliższego pewnego piksela
    pew=cv2.erode(g,np.ones((9,9),'u1'));_,lab=cv2.distanceTransformWithLabels(1-pew,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(pew>0);ix=np.zeros(lab.max()+1,int);ix[lab[ys,xs]]=np.arange(len(ys));e=(g>0)&(pew==0)|(f>0)&(g==0);e&=(B>R+6)|(f<.98);yy,xx=np.where(e);j=ix[lab[yy,xx]];X[yy,xx,:3]=A[ys[j],xs[j],:3]
    X[...,3]=f*255;return Image.fromarray(X.round().clip(0,255).astype('u1'),'RGBA')
def tabl(a): # ramka kremowej tabliczki z krótką nazwą
    A=np.asarray(a).astype(int);H,W=A.shape[:2];m=((A[...,0]>243)&(A[...,1]>238)&(A[...,2]>226)&(A[...,3]>250)&(np.arange(H)[:,None]>H*.5)).astype('u1');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((61,61),'u1'));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((40,120),'u1'));c,l,st,_=cv2.connectedComponentsWithStats(m);i=1+int(np.argmax(st[1:,4]));return st[i,:4]
if __name__=='__main__':
    # wspólne płótno 720 × 720, tabliczka zawsze w tym samym miejscu i tej samej szerokości
    C=720;TX,TY,TW=360,548,470;L=list(F);o=Image.new('RGB',(4*480,4*480),(236,205,140));ek=[]
    for i,n in enumerate(L):
        a=zrob(n);x,y,w,h=tabl(a) if n not in('polacz','bomba') else tabl(zrob('labirynt'));k=TW/w*{'tratwa':.80,'kalambury':1.07}.get(n,1);b=a.getbbox();X=lambda q:TX+(q-x-w/2)*k;Y=lambda q:TY+(q-y-h/2)*k;ek.append((n,round(w),round(h*k),round(X(b[0])),round(Y(b[1])),round(X(b[2])),round(Y(b[3]))))
        p=a.transform((C,C),Image.AFFINE,(1/k,0,x+w/2-TX/k,0,1/k,y+h/2-TY/k),Image.BICUBIC) if k>=1 else None
        if p is None:g=a.resize((round(a.width*k),round(a.height*k)),Image.LANCZOS);p=Image.new('RGBA',(C,C));p.paste(g,(round(TX-(x+w/2)*k),round(TY-(y+h/2)*k)))
        p.save(f'bez/{n}.webp',quality=88,method=6);p.save(f'bez/{n}.png');o.paste(p.resize((470,470),Image.LANCZOS),(i%4*480+5,i//4*480+5),p.resize((470,470),Image.LANCZOS))
    print(*ek,sep='\n');o.save('/tmp/m1.png')
