# „Ukryty skarb”: piaskowa wyspa 5 × 6 kopczyków, dołek i rzeczy na piasku. python3 wyspa.py w|d|o [próbki]
import sys;sys.path.insert(0,'.');from wsp import *
RG=np.random.default_rng(11);KX,KY=5,6;EL=60;H0=.34;SK=1.0
RX,RY=2.74,3.02            # brzeg płaskiego piasku
SZER,WYS=7.90,8.30          # kadr w jednostkach sceny (szerokość, wysokość na ekranie)
def fbm(x,y,s,o,okt=4):
    """szum z sumy losowych fal – szybki dla całych tablic"""
    r=np.random.default_rng(o);w=np.zeros_like(x);a=1.;f=s
    for _ in range(okt):
        for _ in range(7):
            k=r.uniform(0,6.28);w+=a*np.sin((x*np.cos(k)+y*np.sin(k))*f*r.uniform(.7,1.4)+r.uniform(0,6.28))
        a*=.5;f*=2.03
    return w/7
def brzeg(x,y):
    """odległość znormalizowana: 1 na brzegu piasku (zaokrąglony prostokąt z falistym brzegiem)"""
    a=np.arctan2(y/RY,x/RX);p=4.2;r=(np.abs(x/RX)**p+np.abs(y/RY)**p)**(1/p);return r/(1+.030*np.sin(3*a+1.)+.022*np.sin(5*a+.4)+.016*np.sin(8*a+2.))
def sm(a,b,v):t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
def srodki():return[(i-(KX-1)/2,(KY-1)/2-j) for j in range(KY) for i in range(KX)]
def teren(x,y,kop=True):
    q=brzeg(x,y);h=H0*(1-sm(1.0,1.26,q))-.10*sm(1.2,1.5,q)
    fal=.0085*np.sin((y*1.0+x*.32+.25*fbm(x,y,1.3,5))*21)*(1-sm(1.02,1.2,q)) # zmarszczki od wiatru
    h=h+fal+.020*fbm(x,y,1.6,7)+.0055*fbm(x,y,9.,9)
    if kop:
        for n,(cx,cy) in enumerate(srodki()):
            r=np.random.default_rng(100+n);dx,dy=x-cx,y-cy;a=np.arctan2(dy,dx);R=.400*(1+.05*np.sin(3*a+r.uniform(0,6))+.03*np.sin(5*a+r.uniform(0,6)));d=np.hypot(dx,dy)/R
            m=np.clip(1-d*d,0,1)**1.05*.235*r.uniform(.92,1.08);row=-.030*np.exp(-((d-1.06)/.10)**2);h=np.where(d<1,h-fal*.7,h)+m+row+m*.35*fbm(x*1.,y,7.,200+n,2)*.35
    return h
def piasek(): # sypki piasek: ziarna, ciemniejsze dolne partie i mokry brzeg przy wodzie
    w=Wez('piasek');tc=w.n('TexCoord');P=tc.outputs['Object'];se=w.n('SeparateXYZ');w.l(P,se.inputs[0]);z=se.outputs[2];n1=w.szum(P,1.1,4,.55);n2=w.szum(P,26,4,.7);n3=w.szum(P,150,2,.6);g=w.n('NewGeometry')
    k=w.ramp(w.mat('ADD',w.mat('MULTIPLY',n1,.6),w.mat('MULTIPLY',n2,.4)),[(.30,(.72,.455,.195)),(.52,(.84,.580,.275)),(.72,(.92,.680,.360))]);k=w.mix(w.mat('MULTIPLY',w.skala(n3,.60,.74),.40),k,(.56,.35,.16));k=w.mix(w.mat('MULTIPLY',w.skala(n3,.40,.26),.45),k,(1.,.90,.70))
    k=w.mix(w.mat('MULTIPLY',w.skala(g.outputs['Pointiness'],.5,.44),.55),k,(.60,.36,.15))
    mok=w.skala(w.mat('ADD',z,w.mat('MULTIPLY',w.mat('SUBTRACT',n1,.5),.10)),.155,.045);k=w.mix(mok,k,(.50,.315,.150));b=w.n('BsdfPrincipled');w.l(k,b.inputs['Base Color']);w.set(b.inputs['Roughness'],w.mat('SUBTRACT',.95,w.mat('MULTIPLY',mok,.62)))
    bp=w.n('Bump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.012;w.l(w.mat('ADD',n3,w.mat('MULTIPLY',n2,.8)),bp.inputs['Height']);w.l(bp.outputs[0],b.inputs['Normal']);w.l(b.outputs[0],w.out.inputs[0]);return w.m
def prosty(nazwa,kol,rough=.6,metal=0.,szum=0.,sk=8.,prze=0.,rozc=(1,1,1),bump=0.,coat=0.):
    w=Wez(nazwa);b=w.n('BsdfPrincipled');tc=w.n('TexCoord');mp=w.n('Mapping');w.l(tc.outputs['Object'],mp.inputs[0]);mp.inputs[3].default_value=rozc
    if kol=='wierzch':a=w.n('Attribute');a.attribute_name='kol';k=a.outputs[0]
    else:
        n=w.szum(mp.outputs[0],sk,5,.6,.4);k=w.mix(w.skala(n,.3,.7),tuple(c*(1-szum) for c in kol),tuple(min(1,c*(1+szum)) for c in kol))
        if bump:bp=w.n('Bump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.03;w.l(n,bp.inputs['Height']);w.l(bp.outputs[0],b.inputs['Normal'])
    w.l(k,b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12;wy=b.outputs[0]
    if prze:t=w.n('BsdfTranslucent');w.l(k,t.inputs[0]);m=w.n('MixShader');m.inputs[0].default_value=prze;w.l(wy,m.inputs[1]);w.l(t.outputs[0],m.inputs[2]);wy=m.outputs[0]
    w.l(wy,w.out.inputs[0]);return w.m
def siatkaH(s,x0,x1,y0,y1,n,m,fh,mat,pokaz=None):
    X,Y=np.meshgrid(np.linspace(x0,x1,n),np.linspace(y0,y1,m));Z=fh(X,Y);V=np.stack([X,Y,Z],-1).reshape(-1,3);I=np.arange((n)*(m)).reshape(m,n);F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
    if pokaz is not None:k=pokaz(X,Y)[:-1,:-1].reshape(-1);F=F[k]
    return siatka(s,'teren',V,F,mat)
def scena(w,h,skala,cel,sam,el=EL):
    s=czysto(w,h,skala,el,cel,sam);s.world.node_tree.nodes['Background'].inputs[0].default_value=(.62,.76,1.,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.52
    swiatlo(s,(40,-44,0),3.9,5,(1,.93,.82));swiatlo(s,(-40,36,0),.35,40,(.6,.78,1));s.view_settings.view_transform='Standard';return s
def palma(s,x,y,z,wys,pochyl,ziarno,sk=1.,lisci=11):
    r=np.random.default_rng(ziarno);P=[];n=26;kx,ky=math.cos(pochyl),math.sin(pochyl)
    for i in range(n+1):u=i/n;d=.34*wys*u**1.8;P.append(Vector((x+kx*d,y+ky*d,z+wys*u)))
    pie=prosty('pien',(.42,.26,.12),.85,0,.35,7,rozc=(3,3,10),bump=.5);V=[];F=[];m=18
    for i,p in enumerate(P):
        R=(.115-.045*i/n)*sk*(1+.16*(i%2))*(1.35 if i==0 else 1)
        V+=[(p.x+R*math.cos(k/m*6.2832),p.y+R*math.sin(k/m*6.2832),p.z) for k in range(m)]
    F=[(i*m+k,i*m+(k+1)%m,(i+1)*m+(k+1)%m,(i+1)*m+k) for i in range(n) for k in range(m)];siatka(s,'pien',V,F,pie)
    c=P[-1];ml=prosty('lisc','wierzch',.42,prze=.30);V=[];F=[];C=[]
    for L in range(lisci):
        a=L/lisci*6.2832+r.uniform(-.18,.18);dl=r.uniform(1.0,1.28)*sk;wz=r.uniform(.30,.62);J=30;d=Vector((math.cos(a),math.sin(a),0));b=Vector((-d.y,d.x,0));pr=[]
        for j in range(J+1):u=j/J;pr.append(c+d*(dl*u*(1-.10*u))+Vector((0,0,1))*(dl*(wz*u-1.02*u*u)+.05))
        for j in range(1,J):
            u=j/J;t=(pr[j+1]-pr[j-1]).normalized();sz=dl*.34*math.sin(math.pi*min(1,u*.93+.07))**.75*(1-.25*u);q=.034*sk*(1.15-.5*u)
            for st in(-1,1):
                k=len(V);o=(b*st*.86+t*.52).normalized();kon=pr[j]+o*sz+Vector((0,0,-.34*sz));sr=pr[j]+o*sz*.5+Vector((0,0,-.05*sz+.02));V+=[tuple(pr[j]-t*q*.6),tuple(pr[j]+t*q*.6),tuple(sr+t*q),tuple(sr-t*q),tuple(kon)];F+=[(k,k+1,k+2,k+3),(k+3,k+2,k+4)]
                m1=np.array([.045,.20,.025]);m2=np.array([.25,.50,.045]);v=np.clip(.35+.5*u+r.uniform(-.2,.2),0,1);kl=m1*(1-v)+m2*v;C+=[(*(kl*.72),1)]*2+[(*kl,1)]*2+[(*(kl*1.1),1)]
        k=len(V)
        for j in range(J+1):w_=.018*sk*(1-.8*j/J);V+=[tuple(pr[j]+b*w_+Vector((0,0,.012))),tuple(pr[j]-b*w_+Vector((0,0,.012)))];C+=[(.36,.50,.08,1)]*2
        F+=[(k+2*j,k+2*j+1,k+2*j+3,k+2*j+2) for j in range(J)]
    siatka(s,'liscie',V,F,ml,True,C);ko=prosty('kokos',(.25,.115,.045),.6,0,.3,14,bump=.3)
    for i in range(3):
        a=i*2.1+.5;bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,radius=.095*sk,location=(c.x+.12*sk*math.cos(a),c.y+.12*sk*math.sin(a),c.z-.08*sk));bpy.context.object.data.materials.append(ko);bpy.ops.object.shade_smooth()
def kamien(s,x,y,z,r,ziarno,mat):
    V,F,_=bryla(r*1.15,r*.95,r*.95,50+ziarno,.13,n=90,gora=14,bok=22,sch=.07,dol=0,pochyl=.12,faz=6,garb=.10);o=siatka(s,'ka',V,F,mat);o.location=(x,y,z);o.rotation_euler=(RG.uniform(-.2,.2),RG.uniform(-.2,.2),RG.uniform(0,6));o.modifiers.new('b','BEVEL').width=.01;return o
def trawka(s,x,y,z,r,mat,N=130):
    V=[];F=[];C=[]
    for i in range(N):
        a=RG.uniform(0,6.28);d=r*RG.uniform(0,.45);px,py=x+math.cos(a)*d,y+math.sin(a)*d;l=r*RG.uniform(.9,1.5);o=RG.uniform(.25,.9)*l;w_=.020;bx,by=-math.sin(a)*w_,math.cos(a)*w_;k=len(V)
        for u,q in((0,1),(0,-1),(.5,.9),(.5,-.9),(1,0)):V.append((px+math.cos(a)*o*u*u+bx*q,py+math.sin(a)*o*u*u+by*q,z-.02+l*.8*u*(1-.35*u)));m=.3+.6*u;C.append((.06*(1-m)+.34*m,.22*(1-m)+.52*m,.03*(1-m)+.07*m,1))
        F+=[(k,k+1,k+3,k+2),(k+2,k+3,k+4)]
    siatka(s,'tr',V,F,mat,True,C)
def wyspa(sam,px=1160,maska=False): # maska: same palmy, kępki i kamienie, żeby piana ich nie wycięła
    s=scena(px,round(px*WYS/SZER),max(SZER,WYS),(0,0,H0),sam);s.camera.location+=Vector((0,math.sin(math.radians(EL)),math.cos(math.radians(EL))))*.40
    if not maska:siatkaH(s,-4.4,4.4,-5.,5.,900,1020,teren,piasek(),lambda x,y:brzeg(x,y)<1.245)
    sk=prosty('skala',(.44,.40,.37),.85,0,.28,5,bump=.7);tr=prosty('trawka','wierzch',.5,prze=.3)
    for i,(x,y,r) in enumerate(((2.92,-2.55,.25),(2.72,-3.02,.16),(-2.95,.95,.22),(-2.98,.52,.13),(.85,3.24,.18),(-2.80,-2.95,.18),(2.98,1.15,.15))):kamien(s,x,y,float(teren(np.array([x*1.]),np.array([y*1.]),False)[0])-.05,r,i,sk)
    for x,y,r in((-2.75,2.9,.32),(-2.2,3.2,.22),(2.66,2.9,.28),(2.15,3.2,.20),(2.94,-2.16,.19),(-2.86,1.32,.19),(-2.45,-3.16,.20)):trawka(s,x,y,float(teren(np.array([x*1.]),np.array([y*1.]),False)[0]),r,tr)
    palma(s,-2.62,3.1,H0-.05,1.55,1.9,3,.92);palma(s,2.66,3.1,H0-.05,1.22,1.1,8,.80,10)
    s.render.filepath='/home/claude/skarb/render/'+('maska.png' if maska else 'wyspa.png');bpy.ops.render.render(write_still=True)
def dolek(sam): # dołek z wałem świeżego piasku; brzeg zanika w dwuwymiarowej obróbce
    s=scena(420,420,1.45,(0,-.02,H0),sam);s.camera.location+=Vector((0,0,0))
    def f(x,y):
        a=np.arctan2(y,x);d=np.hypot(x,y)/(1+.05*np.sin(3*a+1)+.035*np.sin(5*a+2.2));w_=.155*np.exp(-((d-.47)/.105)**2)*(1+.25*np.sin(4*a+.6)+.18*np.sin(7*a));dz=-.44*(1-sm(.10,.41,d));return H0+w_+dz+.018*fbm(x,y,11.,31,3)*np.exp(-((d-.45)/.22)**2)+.005*fbm(x,y,9.,9)
    siatkaH(s,-1.,1.,-1.,1.,420,420,f,piasek());s.render.filepath='/home/claude/skarb/render/dolek.png';bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    sam=int(sys.argv[2]) if len(sys.argv)>2 else 24
    {'m':lambda:wyspa(6,int(sys.argv[3]),True),'w':lambda:wyspa(sam,int(sys.argv[3]) if len(sys.argv)>3 else 1160),'d':lambda:dolek(sam)}[sys.argv[1]]()
