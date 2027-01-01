# „Ukryty skarb”: skarby, rzeczy na piasku i łopatka. python3 rzeczy.py nazwa [próbki]
import sys;sys.path.insert(0,'.');from wyspa import *
def zloto(n='zl',k=(1.,.52,.08)):return prosty(n,k,.24,1.,.10,18)
def obiekt(f,mat,**k):
    f(**k);o=bpy.context.object;o.data.materials.append(mat);bpy.ops.object.shade_smooth();return o
kula=lambda p,r,mat,sk=(1,1,1):(lambda o:(setattr(o,'scale',sk),o)[1])(obiekt(bpy.ops.mesh.primitive_uv_sphere_add,mat,segments=40,ring_count=24,radius=r,location=p))
def obrot(s,prof,mat,n=96,mod=None,z0=0.):
    """bryła obrotowa z profilu [(r,z)...]; mod(a,i) -> mnożnik promienia i dodatek wysokości"""
    V=[];F=[]
    for i,(r,z) in enumerate(prof):
        for k in range(n):
            a=k/n*6.28318;q,dz=mod(a,i) if mod else (1,0);V.append((r*q*math.cos(a),r*q*math.sin(a),z+dz+z0))
    F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(prof)-1) for k in range(n)];return siatka(s,'obr',V,F,mat)
def szklo(n,k,ior=1.9,emi=.18):
    w=Wez(n);b=w.n('BsdfPrincipled');b.inputs['Base Color'].default_value=(*k,1);b.inputs['Roughness'].default_value=.03;b.inputs['IOR'].default_value=ior;b.inputs['Transmission Weight'].default_value=.55;b.inputs['Emission Color'].default_value=(*k,1);b.inputs['Emission Strength'].default_value=emi;w.l(b.outputs[0],w.out.inputs[0]);return w.m
def brylant(s,p,r,mat,rot=(0,0,0),n=8):
    V=[(0,0,-.95)];F=[]
    for R,z,o in((1.,-.02,0),(1.,.05,0),(.80,.26,.5),(.52,.38,0)):V+=[(R*math.cos((k+o)/n*6.28318),R*math.sin((k+o)/n*6.28318),z) for k in range(n)]
    g=lambda q,k:1+q*n+k%n
    for k in range(n):F+=[(0,g(0,k+1),g(0,k)),(g(0,k),g(0,k+1),g(1,k+1),g(1,k)),(g(1,k),g(1,k+1),g(2,k)),(g(1,k+1),g(2,k+1),g(2,k)),(g(2,k),g(3,k+1),g(3,k)),(g(2,k),g(2,k+1),g(3,k+1))]
    F.append(tuple(g(3,k) for k in range(n)));o=siatka(s,'br',V,F,mat,False);o.location=p;o.scale=(r,r,r);o.rotation_euler=rot;return o
def muszla_siatka(s,mat,r=1.,wkl=1.,zeb=11,n=220,m=70): # wachlarz z żebrami, zawias w (0,0)
    V=[];F=[];C=[];rg=np.random.default_rng(4)
    for i in range(m+1):
        u=i/m
        for k in range(n+1):
            t=(k/n-.5)*2;a=t*math.radians(74);ze=math.cos(t*zeb*math.pi);R=r*(.10+.90*u)*(1-.16*t*t)*(1+.035*ze*u*u);x=R*math.sin(a);y=R*math.cos(a)
            w_=wkl*(.46*math.sin(min(1,u*1.05)*math.pi*.62)**.9*math.cos(t*1.22)+.035*ze*u*(1.05-u*.35));V.append((x*r if 0 else x,y,w_*r));b=.5+.5*math.sin(u*17);C.append((u,b,.5+.5*ze,1))
    F=[(i*(n+1)+k,i*(n+1)+k+1,(i+1)*(n+1)+k+1,(i+1)*(n+1)+k) for i in range(m) for k in range(n)]
    for st in(-1,1): # uszka przy zawiasie
        q=len(V);V+=[(0,-.02*r,.10*r),(st*.30*r,-.04*r,.03*r),(st*.26*r,.17*r,.05*r),(0,.16*r,.16*r)];C+=[(.1,.5,.5,1)]*4;F.append((q,q+1,q+2,q+3) if st>0 else (q+3,q+2,q+1,q))
    o=siatka(s,'mu',V,F,mat,True,C);d=o.modifiers.new('g','SOLIDIFY');d.thickness=.03*r;return o
def mat_muszla(n,a,b,c):
    w=Wez(n);at=w.n('Attribute');at.attribute_name='kol';sp=w.n('SeparateColor');w.l(at.outputs[0],sp.inputs[0]);k=w.mix(w.skala(sp.outputs[0],.05,.95),a,b);k=w.mix(w.mat('MULTIPLY',w.skala(sp.outputs[1],.45,.95),.35),k,c);k=w.mix(w.mat('MULTIPLY',w.skala(sp.outputs[2],.45,.0),.45),k,tuple(x*.55 for x in a));p=w.n('BsdfPrincipled');w.l(k,p.inputs['Base Color']);p.inputs['Roughness'].default_value=.34;p.inputs['Coat Weight'].default_value=.35;w.l(p.outputs[0],w.out.inputs[0]);return w.m
def kadr(sk,cel,el,sam,px=460,cien=False):
    s=scena(px,px,sk,cel,sam,el);l=bpy.data.lights.new('a','AREA');l.energy=38;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.86,.84,.86,1) if not cien else (.62,.76,1.,1);l.size=4;l.color=(1,.96,.9);o=bpy.data.objects.new('a',l);o.location=(-2.5,-3.5,3.5);o.rotation_euler=Vector((-2.5,-3.5,3.5)).to_track_quat('Z','Y').to_euler();s.collection.objects.link(o)
    if cien:
        bpy.ops.mesh.primitive_plane_add(size=12);bpy.context.object.is_shadow_catcher=True
    return s
# ---------- skarby ----------
def korona(sam):
    s=kadr(2.75,(0,0,.52),24,sam);zl=zloto();n=240;V=[];F=[];H=14
    for i in range(H+1):
        for k in range(n):
            a=k/n*6.28318;zab=abs(((k/n*6)%1)-.5)*2;gora=.52+.62*(1-zab)**1.25*1.0;z=i/H*gora;R=.92+.20*(z/1.1)**1.6;V.append((R*math.cos(a),R*math.sin(a),z))
    F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(H) for k in range(n)];o=siatka(s,'kor',V,F,zl);o.modifiers.new('g','SOLIDIFY').thickness=.07
    for z,r in((.03,.075),(.34,.05)):obiekt(bpy.ops.mesh.primitive_torus_add,zl,major_radius=.94+.03*z,minor_radius=r,location=(0,0,z),major_segments=96,minor_segments=20)
    kol=[szklo('g1',(.95,.02,.05)),szklo('g2',(.02,.30,.95)),szklo('g3',(.03,.70,.15))]
    for i in range(6):
        a=(i+.0)/6*6.28318;a2=(i+.5)/6*6.28318;kula((1.155*math.cos(a2),1.155*math.sin(a2),1.20),.105,prosty('per',(.80,.77,.76),.16,0,.03,coat=.8));brylant(s,(1.0*math.cos(a),1.0*math.sin(a),.20),.125,kol[i%3],(math.pi/2,0,a+math.pi/2));kula((1.0*math.cos(a2),1.0*math.sin(a2),.20),.055,zl)
    obrot(s,[(.0,.72),(.3,.70),(.6,.60),(.82,.40),(.90,.1)],prosty('aks',(.62,.02,.05),.75,0,.15,30));return s
def diament(sam):s=kadr(2.5,(0,0,-.10),14,sam);brylant(s,(0,0,0),1.06,szklo('d',(.03,.42,.95),2.1,.10),(math.radians(8),math.radians(-9),.2),10);return s
def perla(sam):
    s=kadr(2.75,(0,0,.58),26,sam);m=mat_muszla('m',(.62,.09,.16),(.85,.34,.30),(.92,.58,.48));m2=mat_muszla('m2',(.70,.20,.24),(.88,.50,.44),(.92,.66,.58))
    d=muszla_siatka(s,m2,1.28,-.62);d.rotation_euler=(0,0,math.pi);d.location=(0,.62,.42);d2=muszla_siatka(s,m,1.28,.72);d2.rotation_euler=(math.radians(112),0,0);d2.location=(0,.58,.40)
    w=Wez('perla');b=w.n('BsdfPrincipled');b.inputs['Base Color'].default_value=(.80,.76,.80,1);b.inputs['Roughness'].default_value=.12;b.inputs['Coat Weight'].default_value=1.;b.inputs['Sheen Weight'].default_value=.3;b.inputs['Emission Color'].default_value=(1,.92,.95,1);b.inputs['Emission Strength'].default_value=.02;w.l(b.outputs[0],w.out.inputs[0]);kula((0,-.16,.62),.40,w.m);return s
def monety(sam):
    s=kadr(2.7,(0,0,.42),34,sam);zl=zloto('zl',(1.,.55,.08));zl2=zloto('zl2',(.95,.40,.04));r=np.random.default_rng(3)
    def mon(x,y,z,rx=0,ry=0,rz=0):
        ob=[obrot(s,[(0,.045),(.20,.045),(.225,.030),(.245,.030),(.262,.058),(.298,.058),(.312,.04),(.312,-.04),(.298,-.058),(0,-.058)],zl,64)]
        V=[];
        for k in range(10):a=k/10*6.28318+math.pi/2;R=.165 if k%2==0 else .072;V.append((R*math.cos(a),R*math.sin(a),.062))
        ob.append(siatka(s,'gw',V+[(0,0,.085)],[(k,(k+1)%10,10) for k in range(10)],zl2,False))
        for o in ob:o.location=(x,y,z);o.rotation_euler=(rx,ry,rz)
    for x,y,n in((-.42,.16,6),(.36,.26,8),(-.04,-.30,4),(.70,-.20,3),(-.80,-.22,2)):
        for i in range(n):mon(x+r.uniform(-.03,.03),y+r.uniform(-.03,.03),.06+i*.118,0,0,r.uniform(-.5,.5))
    mon(-.34,-.72,.24,math.radians(62),.12,.2);mon(.42,-.66,.06,0,0,.4);mon(-.95,.35,.06,0,0,1.);return s
# ---------- na piasku ----------
def na_piasku(f,sk=1.75):return lambda sam:(lambda s:(f(s),s)[1])(kadr(sk,(0,0,.12),EL,sam,300,True))
def muszla(s):o=muszla_siatka(s,mat_muszla('m',(.66,.10,.22),(.86,.36,.36),(.92,.62,.55)),.92,.80);o.location=(-.05,-.42,.0);o.rotation_euler=(0,0,.25)
def rozgwiazda(s):
    n,m=400,70;A,U=np.meshgrid(np.linspace(0,2*np.pi,n,endpoint=False),np.linspace(0,1,m));f=np.abs(((A+.3)/6.28318*5)%1-.5)*2;R=.27+.43*f**1.9;X=U*R*np.cos(A);Y=U*R*np.sin(A);d=np.hypot(X,Y);Z=.25*np.sqrt(np.clip(1-U**2.4,0,1))*(1-.45*d)
    for k in range(5):
        for u in np.linspace(.0,.54,7):
            ak=(k+1.0)/5*6.28318-.3;Z+=.040*np.exp(-((X-u*math.cos(ak))**2+(Y-u*math.sin(ak))**2)/.0011)*(U<.97)
    I=np.arange(n*m).reshape(m,n);J=np.roll(I,-1,1);F=np.stack([I[:-1],I[1:],J[1:],J[:-1]],-1).reshape(-1,4);v=np.clip((Z-.14)*4,0,1)[...,None];C=np.ones((m,n,4));C[...,:3]=np.array([.62,.085,.01])*(1-v)+np.array([.95,.34,.04])*v;siatka(s,'rg',np.stack([X,Y,Z],-1).reshape(-1,3),F,prosty('rg','wierzch',.55),True,C.reshape(-1,4))
def kokos(s):
    o=kula((0,0,.34),.40,prosty('kk',(.20,.095,.035),.85,0,.45,9,rozc=(7,7,1.2),bump=1.),(1,1,.94));o.rotation_euler=(.6,.5,0)
    for a in(0,2.1,4.2):kula((.10*math.cos(a)+.10,.10*math.sin(a)-.16,.685),.042,prosty('oc',(.03,.014,.008),.8),(1,1,.5))
def kamyki(s):
    m=prosty('ska',(.27,.25,.25),.8,0,.28,6,bump=.6);m2=prosty('ska2',(.42,.30,.22),.8,0,.25,6,bump=.6)
    for i,(x,y,r,q) in enumerate(((-.16,.10,.34,m),(.30,-.06,.22,m2),(.02,-.36,.15,m))):kamien(s,x,y,0,r,20+i,q)
def patyk(s):
    m=prosty('dr',(.48,.33,.20),.9,0,.35,5,rozc=(1,8,8),bump=.8);V=[];F=[];n=40;k_=16
    def ga(p0,p1,r0,r1,wyg):
        b=len(V);d=Vector(p1)-Vector(p0);u=Vector((-d.y,d.x,0)).normalized();w=Vector((0,0,1))
        for i in range(n+1):
            t=i/n;c=Vector(p0)+d*t+u*wyg*math.sin(t*3.1)+w*.0;R=(r0+(r1-r0)*t)*(1+.10*math.sin(i*1.3))
            for k in range(k_):a=k/k_*6.28318;V.append(tuple(c+(u*math.cos(a)+w*math.sin(a))*R*(1+.10*math.sin(3*a+i*.2))))
        for i in range(n):
            for k in range(k_):F.append((b+i*k_+k,b+i*k_+(k+1)%k_,b+(i+1)*k_+(k+1)%k_,b+(i+1)*k_+k))
        F.append(tuple(b+k for k in range(k_))[::-1]);F.append(tuple(b+n*k_+k for k in range(k_)))
    ga((-.68,-.20,.12),(.66,.22,.10),.125,.075,.10);ga((.0,.08,.13),(.24,.50,.16),.065,.035,.02);ga((-.25,-.05,.12),(-.34,-.40,.13),.05,.03,.0);siatka(s,'pa',V,F,m)
def zamek(s):
    m=piasek();sc=.62
    def wieza(x,y,r,h,st=True):
        o=[obrot(s,[(r*1.06,0),(r,.06),(r*.97,h),(r*1.10,h+.02),(r*1.10,h+.13),(r*.80,h+.13),(r*.80,h+.06),(0,h+.06)],m,48)]
        if st:o=o+[obrot(s,[(r*.86,h+.06),(0,h+.06+r*2.1)],m,48)]
        for q in o:q.location=(x*sc,y*sc,0);q.scale=(sc,sc,sc)
    for x,y in((-.55,.45),(.55,.45),(-.55,-.45),(.55,-.45)):wieza(x,y,.24,.55)
    wieza(0,.05,.36,.86);
    for a,b in(((-.55,-.45),(.55,-.45)),((-.55,.45),(.55,.45)),((-.55,-.45),(-.55,.45)),((.55,-.45),(.55,.45))):
        d=(abs(a[0]-b[0])+.0,abs(a[1]-b[1])+.0);klocek(s,((a[0]+b[0])/2*sc,(a[1]+b[1])/2*sc,.19*sc),(max(.16,d[0])*sc,max(.16,d[1])*sc,.40*sc),m,faza=.02)
    walec(s,(0,.05*sc,(.86+.7)*sc),(0,.05*sc,(.86+1.2)*sc),.014,.014,prosty('ma',(.5,.3,.15)));siatka(s,'fl',[(0.01,.05*sc,2.04*sc),(.01,.05*sc,1.78*sc),(.27,.05*sc-.04,1.91*sc)],[(0,1,2)],prosty('fl',(.85,.03,.05),.7),False)
def walec(s,a,b,r1,r2,mat,n=24):
    a,b=Vector(a),Vector(b);d=(b-a).normalized();u=d.orthogonal().normalized();v=d.cross(u);V=[]
    for p,r in((a,r1),(b,r2)):V+=[tuple(p+(u*math.cos(i/n*6.2832)+v*math.sin(i/n*6.2832))*r) for i in range(n)]
    return siatka(s,'w',V,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))],mat,True)
def klocek(s,c,d,mat,rot=(0,0,0),faza=.012):
    x,y,z=[q/2 for q in d];V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)];o=siatka(s,'k',V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],mat,False);o.location=c;o.rotation_euler=rot;m=o.modifiers.new('f','BEVEL');m.width=faza;m.segments=3;return o
def wiaderko(s): # przewrócone na bok, żeby z góry było widać, że to wiaderko
    st=set(bpy.data.objects);m=prosty('wi',(.02,.42,.20),.28,coat=.6);z=prosty('zo',(1.,.62,.02),.3,coat=.6);obrot(s,[(0,.03),(.27,.03),(.30,0),(.33,.03),(.43,.62),(.47,.62),(.48,.68),(.44,.70),(.40,.68),(.31,.16),(0,.16)],m,80)
    P=[(.47*math.cos(a),-.50*math.sin(a)*.96,.64-.34*math.sin(a)) for a in np.linspace(0,math.pi,40)];V=[];F=[];n=12
    for i,p in enumerate(P):
        t=(Vector(P[min(i+1,39)])-Vector(P[max(i-1,0)])).normalized();u=t.cross(Vector((0,0,1))).normalized();v=t.cross(u);V+=[tuple(Vector(p)+(u*math.cos(k/n*6.28)+v*math.sin(k/n*6.28))*.030) for k in range(n)]
    siatka(s,'ra',V,[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(39) for k in range(n)],z);[kula((x,0,.64),.055,z) for x in(-.47,.47)]
    r=bpy.data.objects.new('w',None);s.collection.objects.link(r)
    for o in set(bpy.data.objects)-st:
        if o is not r:o.parent=r
    r.rotation_euler=(math.radians(66),math.radians(-8),math.radians(38));r.location=(-.22,.30,.36)
def listek(s):trawka(s,0,-.05,.0,.50,prosty('tr','wierzch',.5,prze=.3),190)
# ---------- łopatka ----------
def lopatka(sam):
    s=kadr(3.9,(0,-.02,0),90,sam,460);c=prosty('cz',(.80,.02,.03),.26,coat=.7);z=prosty('zo',(1.,.52,.02),.28,coat=.6);n,m=90,110;Q,U=np.meshgrid(np.linspace(-1,1,n),np.linspace(0,1,m));sz=.60*np.sqrt(np.clip(1-np.clip(.9-np.clip(U/.30,0,1)*.90,0,1)**2.6,.05,1))*(.80+.20*U)*np.where(U>.84,1-.50*((U-.84)/.16)**2.2,1);X=Q*sz;Y=-1.70+1.40*U;Z=.05+.26*np.abs(Q)**3+.05*np.exp(-(X/.10)**2)*U
    I=np.arange(n*m).reshape(m,n);F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);o=siatka(s,'bl',np.stack([X,Y,Z],-1).reshape(-1,3),F,c);o.modifiers.new('g','SOLIDIFY').thickness=.08;o.modifiers.new('b','BEVEL').width=.02
    walec(s,(0,-.42,.12),(0,1.12,.12),.105,.095,z);P=[(.36*math.sin(a),1.36-.27*math.cos(a),.12) for a in np.linspace(0,2*math.pi,49)];n=14;V=[]
    for i,p in enumerate(P[:-1]):
        t=(Vector(P[i+1])-Vector(P[i-1 if i else 47])).normalized();u=Vector((-t.y,t.x,0));V+=[tuple(Vector(p)+(u*math.cos(k/n*6.28318)+Vector((0,0,1))*math.sin(k/n*6.28318))*.10) for k in range(n)]
    siatka(s,'ucz',V,[(i*n+k,i*n+(k+1)%n,((i+1)%48)*n+(k+1)%n,((i+1)%48)*n+k) for i in range(48) for k in range(n)],c);return s
if __name__=='__main__':
    sam=int(sys.argv[2]) if len(sys.argv)>2 else 24;W=dict(korona=korona,diament=diament,perla=perla,monety=monety,lopatka=lopatka,**{f.__name__:na_piasku(f) for f in(muszla,rozgwiazda,kokos,kamyki,patyk,zamek,wiaderko,listek)})
    for a in(sys.argv[1].split(',') if sys.argv[1]!='all' else W):s=W[a](sam);s.render.filepath=f'/home/claude/skarb/render/{a}.png';bpy.ops.render.render(write_still=True)
