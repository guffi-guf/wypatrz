import sys;sys.path.insert(0,'.');from wsp import *
import bmesh
K=1.5;RG=np.random.default_rng(5)
def prosty(nazwa,kol,rough=.6,metal=0.,szum=0.,sk=8.,prze=0.,rozc=(1,1,1),bump=0.):
    w=Wez(nazwa);b=w.n('BsdfPrincipled');tc=w.n('TexCoord');mp=w.n('Mapping');w.l(tc.outputs['Object'],mp.inputs[0]);mp.inputs[3].default_value=rozc
    if kol=='wierzch':a=w.n('Attribute');a.attribute_name='kol';k=a.outputs[0]
    else:
        n=w.szum(mp.outputs[0],sk,6,.6,.5);k=w.mix(w.skala(n,.3,.7),tuple(c*(1-szum) for c in kol),tuple(min(1,c*(1+szum)) for c in kol))
        if bump:bp=w.n('Bump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.03;w.l(n,bp.inputs['Height']);w.l(bp.outputs[0],b.inputs['Normal'])
    w.l(k,b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;wy=b.outputs[0]
    if prze:t=w.n('BsdfTranslucent');w.l(k,t.inputs[0]);m=w.n('MixShader');m.inputs[0].default_value=prze;w.l(wy,m.inputs[1]);w.l(t.outputs[0],m.inputs[2]);wy=m.outputs[0]
    w.l(wy,w.out.inputs[0]);return w.m
def promien(t,R,a):return np.interp(np.mod(a,2*np.pi),np.append(t,2*np.pi),np.append(R,R[0]))
def szumy(x,y,s,o):return np.array([noise.fractal((a*s+o,b*s,o),1.,2.,4) for a,b in zip(x,y)])
def trawa(s,t,R,rx,ry,h,N,omin=None):
    a=RG.uniform(0,2*np.pi,N);r=np.sqrt(RG.uniform(0,1,N))*.965;x=np.cos(a)*r*promien(t,R,a)*rx;y=np.sin(a)*r*promien(t,R,a)*ry
    k=szumy(x,y,1.1,3.);k2=szumy(x,y,3.4,9.);wys=(.105+.075*np.clip(k+.5,0,1.4)+.05*np.clip(k2,0,1))*RG.uniform(.6,1.25,N);wys*=np.where(r>.90,.72,1)
    ok=(k2>-.62)|(RG.uniform(0,1,N)<.25)
    if omin:
        for ox,oy,orr in omin:ok&=((x-ox)**2+(y-oy)**2)>orr**2
    x,y,r,k,k2,wys=[q[ok] for q in(x,y,r,k,k2,wys)];n=len(x);b=RG.uniform(0,2*np.pi,n);sz=RG.uniform(.007,.0125,n);po=RG.uniform(.2,1.,n)*wys;kie=RG.uniform(0,2*np.pi,n)
    V=np.zeros((n,5,3));C=np.ones((n,5,4));dx=np.cos(b)*sz;dy=np.sin(b)*sz
    for i,(u,q) in enumerate(((0,1),(0,-1),(.55,.8),(.55,-.8),(1,0))):
        V[:,i,0]=x+dx*q+np.cos(kie)*po*u*u;V[:,i,1]=y+dy*q+np.sin(kie)*po*u*u;V[:,i,2]=h-.02+wys*u*(1-.25*u*(po/wys))
        c1=np.array([.045,.125,.020]);c2=np.array([.27,.43,.060]);c3=np.array([.42,.33,.11]);m=np.clip(.25+.55*u+.30*k2+RG.uniform(-.15,.15,n),0,1)[:,None];su=np.clip((r-.80)*4.6+RG.uniform(-.3,.25,n)+(k<-.35)*.3,0,.85)[:,None]
        C[:,i,:3]=((c1*(1-m)+c2*m)*(1-su)+c3*su)*(.42+.58*u)
    I=np.arange(n)[:,None]*5;F=np.concatenate([I+np.array([0,1,3]),I+np.array([0,3,2]),I+np.array([2,3,4])]);return siatka(s,'trawa',V.reshape(-1,3),F,prosty('trawa','wierzch',.55,prze=.35),True,C.reshape(-1,4))
def krzak(s,x,y,h,r,mat,N=2600,cie=1.):
    P=RG.normal(size=(N,3));P/=np.linalg.norm(P,axis=1)[:,None];P[:,2]=np.abs(P[:,2])*.95-.10;g=np.array([1+.28*noise.noise((a*2.1+x*3,b*2.1,c*2.1)) for a,b,c in P]);P*=(r*g*RG.uniform(.72,1.04,N)**.5)[:,None]
    nor=P/np.linalg.norm(P,axis=1)[:,None]+RG.normal(size=(N,3))*.55;nor/=np.linalg.norm(nor,axis=1)[:,None];u=np.cross(nor,RG.normal(size=(N,3)));u/=np.linalg.norm(u,axis=1)[:,None];v=np.cross(nor,u);L=(RG.uniform(.05,.095,N))[:,None]
    pk=[(-1,0),(-.35,.42),(.35,.36),(1,0),(.35,-.36),(-.35,-.42)];V=np.zeros((N,6,3));C=np.ones((N,6,4));d=np.linalg.norm(P,axis=1)/r
    for i,(a,b) in enumerate(pk):
        V[:,i]=P+u*a*L+v*b*L+nor*(-.12*a*a)*L;m=np.clip(.2+.5*RG.uniform(0,1,N)+.35*(P[:,2]/r),0,1)[:,None];C[:,i,:3]=(np.array([.030,.10,.022])*(1-m)+np.array([.17,.34,.055])*m)*np.clip(d-.15,.2,1.1)[:,None]*cie
    V+=np.array([x,y,h]);I=np.arange(N)[:,None]*6;F=np.concatenate([I+np.array(q) for q in((0,1,2),(0,2,3),(0,3,4),(0,4,5))]);siatka(s,'krzak',V.reshape(-1,3),F,mat,True,C.reshape(-1,4))
def walec(s,a,b,r1,r2,mat,n=20):
    a,b=Vector(a),Vector(b);d=(b-a).normalized();u=d.orthogonal().normalized();v=d.cross(u);V=[];F=[]
    for p,r in((a,r1),(b,r2)):V+=[tuple(p+(u*math.cos(i/n*6.2832)+v*math.sin(i/n*6.2832))*r) for i in range(n)]
    F=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))];o=siatka(s,'w',V,F,mat,True);return o
def klocek(s,c,d,mat,rot=(0,0,0),faza=.012):
    x,y,z=[q/2 for q in d];V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)];o=siatka(s,'k',V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],mat,False);o.location=c;o.rotation_euler=rot;m=o.modifiers.new('f','BEVEL');m.width=faza;m.segments=2;return o
def kwiat(s,x,y,h,kol,mat,mats,sk=1.):
    w=RG.uniform(.20,.32)*sk;px,py=RG.uniform(-.05,.05,2);walec(s,(x,y,h-.02),(x+px,y+py,h+w),.007,.006,mats['lod'],8);c=Vector((x+px,y+py,h+w));os=Vector((RG.uniform(-.3,.3),-.75+RG.uniform(-.2,.2),1)).normalized();u=os.orthogonal().normalized();v=os.cross(u);n=RG.integers(9,13)
    V=[];F=[];r=.062*sk
    for i in range(n):
        a=i/n*6.2832+RG.uniform(-.08,.08);d=u*math.cos(a)+v*math.sin(a);e=u*-math.sin(a)+v*math.cos(a);k=len(V)
        for l,b,z in((.12,.06,0),(.55,.24,.10),(.95,.16,.02),(1.05,0,-.03),(.95,-.16,.02),(.55,-.24,.10)):V.append(tuple(c+d*r*l*1.25+e*r*b*1.2+os*r*z))
        F+=[(k,k+1,k+5),(k+1,k+2,k+4,k+5),(k+2,k+3,k+4)]
    siatka(s,'pl',V,F,mat);bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=r*.34,location=c+os*r*.05);o=bpy.context.object;o.scale=(1,1,.7);o.data.materials.append(mats['sro'])
def skrzynia(s,x,y,z,obr=.0,q=1.):
    dr=[prosty(f'dr{i}',k,.62,0,.42,5,rozc=(1.2,9,9),bump=.5) for i,k in enumerate(((.17,.078,.030),(.215,.10,.040),(.13,.058,.023)))];zel=prosty('zel',(.10,.085,.075),.42,1.,.45,14,bump=.3);zl=prosty('zl',(1.,.62,.16),.24,1.,.12,20);mos=prosty('mos',(.75,.47,.14),.30,1.,.25,12)
    st=[];A,B,H=1.30,.84,.56
    def kl(c,d,m,r=(0,0,0),f=.012):o=klocek(s,c,d,m,r,f);st.append(o);return o
    kl((0,0,.03),(A,B,.06),dr[2])
    for i in range(4):
        zz=.06+(i+.5)*H/4
        for yy,k in((-B/2,0),(B/2,1)):kl((0,yy,zz),(A,.05,H/4-.008),dr[(i+k)%3])
        for xx in(-A/2,A/2):kl((xx,0,zz),(.05,B-.04,H/4-.008),dr[(i+1)%3])
    for xx in(-A*.36,A*.36):kl((xx,-B/2-.030,.06+H/2),(.10,.022,H+.03),mos,f=.006)
    for xx in(-A/2,A/2):
        for yy in(-B/2,B/2):kl((xx+math.copysign(.012,xx),yy+math.copysign(.012,yy),.06+H/2),(.085,.085,H+.03),zel,f=.012)
    kl((0,-B/2-.005,.06+H-.02),(A+.05,.07,.045),zel,f=.010);kl((0,-B/2-.050,.06+H-.09),(.21,.045,.23),mos,f=.02);walec(s,(0,-B/2-.076,.06+H-.075),(0,-B/2-.070,.06+H-.075),.026,.026,prosty('dz',(.01,.01,.01)))
    st.append(s.collection.objects[-1])
    # wieko: łukowate, odchylone do tyłu
    kat=math.radians(-68);C,Sn=math.cos(kat),math.sin(kat);zy,zz0=B/2,.06+H
    def wie(c,d,m,r,f=.01):
        yy,zz=c[1]-0,c[2];y1=(yy-B/2)*C-zz*Sn*1.;z1=(yy-B/2)*Sn+zz*C
        # obrót wokół zawiasu (tylna krawędź), dodatni = otwarcie
        a=-kat;yr=(yy-B/2)*math.cos(a)+zz*math.sin(a);zr=-(yy-B/2)*math.sin(a)+zz*math.cos(a);o=klocek(s,(c[0],zy+yr,zz0+zr),d,m,(r-a,0,0),f);st.append(o)
    nl=7
    for i in range(nl):
        f=math.pi*(i+.5)/nl;yy=math.cos(f)*B/2;zz=math.sin(f)*.30;r=math.atan2(math.cos(f)*.30,-math.sin(f)*B/2);wie((0,yy,zz),(A,.185,.05),dr[i%3],r)
        for xx in(-A*.36,A*.36,-A/2+.03,A/2-.03):wie((xx,yy*1.05,zz*1.08),(.10,.19,.045),mos if abs(xx)<A*.4 else zel,r,.006)
    for xx in(-A/2+.03,A/2-.03):wie((xx,0,.11),(.04,B-.06,.22),dr[2],0.)
    # monety i klejnoty
    N=430;m=bpy.data.meshes.new('mon');bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=22,radius1=.074,radius2=.074,depth=.016);bm.to_mesh(m);bm.free();m.materials.append(zl);m.polygons.foreach_set('use_smooth',[False]*len(m.polygons))
    for i in range(N):
        xx=RG.uniform(-A/2+.10,A/2-.10);yy=RG.uniform(-B/2+.09,B/2-.09);gz=.40+.36*max(0,1-(xx/(A*.55))**2)*max(0,1-(yy/(B*.70))**2);o=bpy.data.objects.new('mo',m);s.collection.objects.link(o);o.location=(xx,yy,gz+RG.uniform(-.06,.035)+.06);o.rotation_euler=(RG.normal(0,.42)+(-yy)*.5,RG.normal(0,.42)+xx*.4,RG.uniform(0,6));b=o.modifiers.new('b','BEVEL');b.width=.004;st.append(o)
    for i,(xx,yy,k) in enumerate(((-.30,-.18,(.75,.01,.03)),(.05,-.02,(.01,.45,.10)),(.34,-.16,(.02,.14,.80)),(.18,-.28,(.55,.05,.65)))):
        w=Wez('gem');b=w.n('BsdfPrincipled');b.inputs['Base Color'].default_value=(*k,1);b.inputs['Roughness'].default_value=.04
        for nn in('Transmission Weight','Transmission'):
            if nn in b.inputs:b.inputs[nn].default_value=.45;break
        w.l(b.outputs[0],w.out.inputs[0]);bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=5,radius=.085);o=bpy.context.object;o.location=(xx,yy,.80-.3*abs(xx)**1.5);o.rotation_euler=(.5,.3,i);o.scale=(1,1,.8);o.data.materials.append(w.m);st.append(o)
    r=bpy.data.objects.new('skrz',None);s.collection.objects.link(r)
    for o in st:o.parent=r
    r.location=(x,y,z);r.rotation_euler=(0,0,obr);r.scale=(q,q,q);return r
def swiatla(s):swiatlo(s,(40,-30,0),3.3,7,(1,.94,.86));swiatlo(s,(-50,30,0),.7,30,(.6,.75,1))
def wyspa(kon):
    h=.50;el=40;s=czysto(int(820*K),int(560*K),8.2,el,(0,0,0),56);e=math.radians(el);up=Vector((0,math.sin(e),math.cos(e)));s.camera.location=Vector((0,0,h))+Vector((0,-math.cos(e),math.sin(e)))*40+up*(285-280)/100
    swiatla(s);lawa_swiatlo(s,2.2);rx,ry=3.70,1.86;V,F,(t,R)=bryla(rx,ry,h,8,.045,n=720,gora=40,bok=60,sch=.035,faz=9,garb=.05);siatka(s,'w',V,F,skala_mat('zwykly',None,h,gora=(.075,.080,.032),ziarno=8));pierscien(s,t,R,rx+.10,ry+.10,.965,1.055,ziarno=3)
    mats={'lod':prosty('lod',(.05,.14,.02),.6),'sro':prosty('sro',(.80,.42,.02),.8,0,.3,30)};lis=prosty('lis','wierzch',.5,prze=.3);om=[(0,0,.0)]
    kam=skala_mat('zimny',None,h,ziarno=2,gora=(.24,.21,.185))
    if kon:om+=[(-1.75,.52,.80),(-1.75,.15,.62)]
    trawa(s,t,R,rx,ry,h,70000,om)
    if kon:krzak(s,-3.0,.55,h,.36,lis,2200);skrzynia(s,-1.72,.50,h-.01,.16,1.05)
    else:krzak(s,-2.75,.70,h,.50,lis,3600);krzak(s,-2.05,1.02,h,.34,lis,2000,.95);krzak(s,-3.15,.30,h,.26,lis,1300)
    krzak(s,1.72,1.10,h,.40,lis,2500);krzak(s,2.25,1.0,h,.27,lis,1300)
    for i,(x,y,r) in enumerate(((-3.05,-.42,.20),(-2.72,-.66,.12),(3.05,-.18,.22),(2.80,-.50,.12),(1.15,1.28,.17),(-.6,1.42,.13),(2.1,-1.12,.10))):
        VV,FF,_=bryla(r*1.15,r*.95,r*1.05,50+i,.16,n=70,gora=10,bok=16,sch=.10,dol=0,pochyl=.12,faz=8,garb=.10);o=siatka(s,'ka',VV,FF,kam);o.location=(x,y,h-.05);o.rotation_euler=(RG.uniform(-.2,.2),RG.uniform(-.2,.2),0)
    kol=[prosty('p1',(.82,.80,.74),.6,prze=.25),prosty('p2',(.72,.10,.05),.6,prze=.25),prosty('p3',(.78,.52,.05),.6,prze=.25),prosty('p4',(.32,.20,.62),.6,prze=.25)]
    for i,(x,y) in enumerate(((-2.55,-.55),(-2.38,-.72),(-2.05,-.80),(-2.70,-.32),(-1.75,-1.05),(-1.55,-1.18),(1.55,-1.18),(1.78,-1.02),(2.35,-.72),(2.55,-.55),(2.62,-.80),(2.15,-.92),(-1.1,1.22),(.55,1.36),(.80,1.28),(-1.25,1.05))):kwiat(s,x,y,h,None,kol[(i*7+i//3)%4],mats,1.25)
    # drewniany maszt i płócienna flaga
    dr=prosty('maszt',(.26,.145,.065),.7,0,.4,6,rozc=(9,9,1.2),bump=.5);mx,my=2.62,.50;walec(s,(mx,my,h-.05),(mx+.02,my,h+1.62),.050,.040,dr);bpy.ops.mesh.primitive_uv_sphere_add(radius=.070,location=(mx+.02,my,h+1.66));bpy.context.object.data.materials.append(prosty('kula',(.95,.60,.18),.25,1.));bpy.ops.object.shade_smooth()
    lin=prosty('lina',(.45,.35,.2),.9);[walec(s,(mx+.02,my,h+z),(mx+.02,my,h+z+.05),.058,.058,lin) for z in(1.50,.86)]
    nx,ny=70,40;VV=[];FF=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx,j/ny;wc=1-.30*max(0,1-abs(v-.5)*2)*max(0,(u-.62)/.38);a=u*wc*1.10;f=.085*math.sin(u*8.2+v*1.7)*min(1,u*2.2)+.03*math.sin(u*17+v*4)*u;VV.append((mx+.05+a*.985,my+f*2.1-.02,h+.90+v*.62-.13*u*u+.02*math.sin(u*9)))
    FF=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    siatka(s,'flaga',VV,FF,prosty('plotno',(.90,.52,.05) if kon else (.62,.025,.025),.85,0,.10,60,prze=.30,bump=.15))
    s.render.filepath=f"render/wyspa_{'f' if kon else 'n'}.png";bpy.ops.render.render(write_still=True)
def skarb():
    s=czysto(700,700,2.35,30,(0,.06,.50),64);swiatla(s);l=bpy.data.lights.new('a','AREA');l.energy=60;l.size=3;l.color=(1,.8,.55);o=bpy.data.objects.new('a',l);o.location=(1.5,-3,2.2);o.rotation_euler=(math.radians(60),0,math.radians(25));s.collection.objects.link(o);skrzynia(s,0,0,0,.30,1.)
    s.render.filepath='render/skarb.png';bpy.ops.render.render(write_still=True)
for a in sys.argv[1:]:{'n':lambda:wyspa(0),'f':lambda:wyspa(1),'s':skarb}[a]()
