# „Przeciąganie liny”: pozy ośmiu zwierzaków w całości (głowa i ciało) i miejsca dłoni na linie. python3 lina8.py [zwierzak…]
import sys,json
from pozy7 import *
OUT='/home/claude/lina/s'
import os;os.makedirs(OUT,exist_ok=True)
R1=[[.34,-.12,1],[-.05,.16,1],[-.34,-.12,1],[.05,.16,1]]
def rob(z):
    S=CFG[z].get('S',268)*1.12;Z=dict(w=360,h=390,x0=172,y0=366,skala=S,el=.12,yaw=1.08,clip='idle')
    N=lambda a,b:[[.16,-.80,a],[.10,-1,a*.45],[-.16,-.95,b],[-.10,-1,b-.10]]
    P=[dict(Z,pitch=-.20,rece=R1,nogi=N(.55,-.05)),
       dict(Z,pitch=-.38,rece=R1,nogi=N(.72,.05)),
       dict(Z,pitch=-.60,rece=R1,nogi=N(1.0,.28),glowa=[.14,0,0]),
       dict(Z,pitch=.10,rece=[[.30,.10,1],[.0,.25,1],[-.30,.10,1],[.0,.25,1]],nogi=N(.70,.45),mina='oj'),
       dict(Z,pitch=.34,rece=[[.30,.30,1],[.0,.45,1],[-.30,.30,1],[.0,.45,1]],nogi=N(.20,-.35),mina='oj',glowa=[-.18,0,0]),
       dict(Z,pitch=-.10,yaw=.70,nogi=[[.38,.0,1],[.3,-.12,1],[-.38,.0,1],[-.3,-.12,1],[.2,1,.35],[-.2,1,.35]],rece=[[.9,.1,.2],[.8,.7,.2],[-.9,.1,.2],[-.8,.7,.2]],mina='oj'),
       dict(Z,yaw=.25,rece=UP),
       dict(Z,clip='jump',u=.38,yaw=.25,rece=[[.8,1,.1],[.7,1,.15],[-.8,1,.1],[-.7,1,.15]],air=.06,nogi=[[.45,-.8,.45],[.35,-1,-.2],[-.45,-.8,.45],[-.35,-1,-.2]])]
    dl=[]
    with Sc(z) as s:
        A=Image.new('RGBA',(1440,780))
        for k,o in enumerate(P):
            im,g=s.r(**o);A.paste(im,(k%4*360,k//4*390));dl.append([round(x,1) for q in s.g.evaluate("o=>[9,13].map(i=>{const v=new THREE.Vector3();b[i].getWorldPosition(v);v.project(cam);return[(v.x+1)/2*o.w,(1-v.y)/2*o.h]})",o) for x in q])
    A.save(f'{OUT}/{z}.png');return dl
if __name__=='__main__':
    L=json.load(open(OUT+'/dlonie.json')) if os.path.exists(OUT+'/dlonie.json') else {}
    for z in sys.argv[1:] or list(CFG):L[z]=rob(z)
    json.dump(L,open(OUT+'/dlonie.json','w'));print(L)
