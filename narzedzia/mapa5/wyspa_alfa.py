# odcina płaskie niebieskie tło od wyspy (duża wyspa na mapę albo wnętrze) i liczy obszar dotyku
import numpy as np,cv2,sys,json
from PIL import Image
def zrob(plik,prog=34,mgla=26,wn=2.2):
    im=Image.open(plik).convert('RGB');A=np.asarray(im).astype(np.float32);H,W=A.shape[:2]
    R=np.concatenate([A[:6].reshape(-1,3),A[-6:].reshape(-1,3),A[:,:4].reshape(-1,3),A[:,-4:].reshape(-1,3)]);t=np.median(R,axis=0);d=np.linalg.norm(A-t,axis=2)
    # tło: niebieskie jak woda i połączone z brzegiem obrazka
    hsv=cv2.cvtColor(A.astype('u1'),cv2.COLOR_RGB2HSV);h0=int(cv2.cvtColor(np.uint8([[t]]),cv2.COLOR_RGB2HSV)[0,0,0]);n=(np.abs(hsv[...,0].astype(int)-h0)<7)&(hsv[...,1]>150)&(d<prog*1.5)
    p=np.pad(n.astype('u1'),2,constant_values=1);m=np.zeros((p.shape[0]+2,p.shape[1]+2),'u1');cv2.floodFill(p,m,(0,0),2);tl=(p==2)[2:-2,2:-2]
    g=(~tl).astype('u1');c,l,st,_=cv2.connectedComponentsWithStats(g);ok=np.zeros_like(g)
    for i in range(1,c):
        if st[i,4]>250:ok|=(l==i).astype('u1')
    f=cv2.GaussianBlur(cv2.dilate(ok,np.ones((3,3),'u1')).astype(np.float32),(0,0),wn);return im,np.clip(f,0,1),ok
def rgba(im,f):return Image.fromarray(np.dstack([np.asarray(im),(f*255).round().astype('u1')]),'RGBA')
def wielokat(ok,rz=18): # schodkowy obrys widocznej części w procentach
    H,W=ok.shape;L=[];P=[]
    for i in range(rz):
        b=ok[i*H//rz:(i+1)*H//rz];xs=np.where(b.any(0))[0]
        if len(xs)<W*.02:continue
        P.append((i/rz*100,(i+1)/rz*100,xs.min()/W*100,(xs.max()+1)/W*100))
    return ','.join([f'{b:.0f}% {y:.1f}%,{b:.0f}% {Y:.1f}%' for y,Y,a,b in P]+[f'{a:.0f}% {Y:.1f}%,{a:.0f}% {y:.1f}%' for y,Y,a,b in P[::-1]])
