"""Wnętrze Wyspy Łamigłówek z czterema polanami: układ z Wyspy Wygłupów, a zamiast namiotu, zjeżdżalni i piłek puzzle i staw z tratwą (zamalowanie: LaMa)."""
import numpy as np,cv2,torch
from PIL import Image,ImageDraw,ImageFilter
D='/home/claude/wypatrz/site/img/mapa/wyspy/';Z=Image.open(D+'wyglupy-pion.webp').convert('RGBA');L=Image.open('/home/claude/mapa5/lamiglowki-pion-3.webp').convert('RGBA');W,H=Z.size
rgb=np.asarray(Z)[...,:3].copy();al=np.asarray(Z)[...,3]
m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
d.polygon([(535,105),(600,105),(700,100),(712,0),(810,0),(812,90),(770,110),(895,110),(895,275),(868,300),(800,335),(655,335),(560,285),(540,280)],fill=255) # namiot z chorągiewkami
d.polygon([(660,830),(830,830),(838,960),(900,1060),(895,1105),(840,1105),(775,1095),(735,1095),(650,1140),(535,1110),(540,1055),(660,940)],fill=255) # zjeżdżalnia
d.polygon([(68,1262),(310,1225),(315,1370),(285,1375),(340,1450),(340,1535),(200,1550),(105,1545),(100,1465),(145,1440),(110,1405),(75,1405)],fill=255) # chorągiewki i piłki
d.polygon([(545,110),(640,110),(700,60),(735,0),(810,0),(815,95),(900,112),(895,180),(545,180)],fill=255)
m=np.asarray(m.filter(ImageFilter.MaxFilter(7)));M=torch.jit.load('/home/claude/modele/big-lama.pt',map_location='cpu').eval();pw=(8-W%8)%8;ph=(8-H%8)%8
# przezroczyste morze zastępuje kolor brzegu, żeby zamalowanie nie ciągnęło czerni
baza=rgb.copy();baza[al<30]=(4,160,220);x=np.pad(baza,((0,ph),(0,pw),(0,0)),mode='reflect');k=np.pad(m,((0,ph),(0,pw)),mode='reflect')
with torch.no_grad():y=M(torch.from_numpy(x).permute(2,0,1)[None].float()/255,(torch.from_numpy(k)[None,None].float()>0).float())
y=(y[0].permute(1,2,0).numpy()*255).clip(0,255)[:H,:W];f=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),2)[...,None];o=Image.fromarray(np.concatenate([(baza*(1-f)+y*f).round().astype('u1'),al[...,None]],-1),'RGBA');o.save('/tmp/c0.png')
def wytnij(r,pad=26,woda=False):
    """rzecz z obrazka: GrabCut w prostokącie"""
    a=np.asarray(L)[r[1]-pad:r[3]+pad,r[0]-pad:r[2]+pad,:3];g=np.zeros(a.shape[:2],'u1');cv2.grabCut(a[...,::-1].copy(),g,(pad,pad,r[2]-r[0],r[3]-r[1]),np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_RECT);k=((g==1)|(g==3)).astype('u1')
    h=cv2.cvtColor(a,cv2.COLOR_RGB2HSV);zi=((h[...,0]>32)&(h[...,0]<85)&(h[...,1]>90));k[zi]=0;k[woda&(h[...,0]>84)&(h[...,0]<118)&(h[...,1]>45)]=0;k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((5,5),'u1'));k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((5,5),'u1'));c,l,s,_=cv2.connectedComponentsWithStats(k);k=(np.isin(l,[i for i in range(1,c) if s[i,4]>1500])).astype('u1');k=cv2.erode(k,np.ones((3,3),'u1'));q=cv2.GaussianBlur(k.astype(np.float32),(0,0),1);return Image.fromarray(np.dstack([a,(q*255).astype('u1')]),'RGBA')
def daj(im,cx,dol,szer,cien=True):
    b=im.getbbox();im=im.crop(b);im=im.resize((round(szer),round(im.height*szer/im.width)),Image.LANCZOS);X,Y=round(cx-im.width/2),round(dol-im.height)
    if cien:s=Image.new('RGBA',o.size,(0,0,0,0));s.paste((18,60,0,150),(X+6,Y+9),im.split()[3]);s=s.filter(ImageFilter.GaussianBlur(6));o.alpha_composite(s)
    w=Image.new('RGBA',o.size);w.paste(im,(X,Y));o.alpha_composite(w)
p1=wytnij((636,38,838,218));p1.save('/tmp/p1.png');daj(p1,715,300,235)
p2=wytnij((78,1408,282,1606));p2.save('/tmp/p2.png');daj(p2,205,1478,215)
# staw z tratwą
S_=4;st=Image.new('RGBA',(330*S_,210*S_));e=ImageDraw.Draw(st)
def owal(r,kol,fz):
    P=[];
    for i in range(160):t=i/160*2*np.pi;q=1+.030*np.sin(3*t+fz)+.022*np.sin(5*t+1.7*fz)+.012*np.sin(9*t);P.append((165*S_+np.cos(t)*(150-r)*q*S_,105*S_+np.sin(t)*(88-r)*q*S_))
    e.polygon(P,fill=kol)
owal(0,(242,205,128,255),.4);owal(9,(255,255,255,255),.4);owal(14,(120,226,250,255),.4);owal(24,(44,188,240,255),.7);owal(44,(14,156,226,255),1.1)
for x,y,w in((70,70,40),(215,60,44),(235,140,40),(80,140,36)):e.arc([x*S_,y*S_,(x+w)*S_,(y+12)*S_],190,350,fill=(190,240,255,255),width=3*S_)
st=st.resize((330,210),Image.LANCZOS);X,Y=712-165,1010-105;c=Image.new('RGBA',o.size,(0,0,0,0));c.paste((16,66,0,120),(X,Y+5),st.split()[3]);o.alpha_composite(c.filter(ImageFilter.GaussianBlur(5)));w=Image.new('RGBA',o.size);w.paste(st,(X,Y));o.alpha_composite(w)
p3=wytnij((686,1334,914,1612),woda=True);p3.save('/tmp/p3.png');t=Image.new('RGBA',o.size);ImageDraw.Draw(t).ellipse([632,1010,800,1062],fill=(6,84,140,130));o.alpha_composite(t.filter(ImageFilter.GaussianBlur(7)));daj(p3,716,1056,186,False)
b_=o.copy();b_.save(D+'lamiglowki-pion.webp',quality=90,method=6)
o.save('/tmp/c1.png');q=Image.new('RGB',(W*2,H),(4,160,220));q.paste(Image.open('/tmp/c0.png'),(0,0),Image.open('/tmp/c0.png'));q.paste(o,(W,0),o);q.save('/tmp/w.png');q=Image.new('RGB',(700,560),'#888');q.paste(p1,(0,0),p1);q.paste(p2,(300,0),p2);q.paste(p3,(0,250),p3);q.save('/tmp/w2.png')
