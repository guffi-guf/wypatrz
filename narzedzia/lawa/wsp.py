# Wspólne: scena, światło, materiały skały i lawy dla rekwizytów „Podłoga to lawa”
import bpy, math, numpy as np, random
from mathutils import noise, Vector
from PIL import Image, ImageDraw, ImageFilter

def czysto(w,h,skala,elew,cel,sam=96):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles
    c.samples=sam;c.use_denoising=True;c.max_bounces=6;c.use_adaptive_sampling=True;c.adaptive_threshold=.02
    c.sample_clamp_indirect=4
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=True
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Standard'
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=skala;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o)
    e=math.radians(elew);d=Vector((0,-math.cos(e),math.sin(e)));o.location=Vector(cel)+d*30;o.rotation_euler=(math.pi/2-e,0,0);cam.clip_end=100;s.camera=o
    w_=bpy.data.worlds.new('w');s.world=w_;w_.use_nodes=True;b=w_.node_tree.nodes.get('Background') or w_.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=(.30,.36,.50,1);b.inputs[1].default_value=.55
    return s
def swiatlo(s,rot,moc,kat,kol):
    l=bpy.data.lights.new('s','SUN');l.energy=moc;l.angle=math.radians(kat);l.color=kol;o=bpy.data.objects.new('s',l);o.rotation_euler=[math.radians(r) for r in rot];s.collection.objects.link(o);return o
def siatka(s,nazwa,v,f,mat=None,gladko=True,kol=None):
    m=bpy.data.meshes.new(nazwa);m.from_pydata(v if isinstance(v,list) else v.tolist(),[],f if isinstance(f,list) else f.tolist());m.update()
    if kol is not None:
        a=m.color_attributes.new('kol','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.asarray(kol,dtype=np.float32).ravel())
    if gladko:m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    o=bpy.data.objects.new(nazwa,m);s.collection.objects.link(o)
    if mat:m.materials.append(mat)
    return o
class Wez: # krótszy zapis węzłów
    def __init__(s,nazwa):
        s.m=bpy.data.materials.new(nazwa);s.m.use_nodes=True;s.t=s.m.node_tree;s.t.nodes.clear();s.out=s.n('OutputMaterial')
    def n(s,typ,**k):
        x=s.t.nodes.new('ShaderNode'+typ)
        for a,b in k.items():setattr(x,a,b)
        return x
    def l(s,a,b):s.t.links.new(a,b)
    def set(s,inp,v):
        if hasattr(v,'is_output') or 'NodeSocket' in type(v).__name__:s.l(v,inp)
        else:inp.default_value=v
    def mat(s,op,a,b=0.0,c=None,clamp=False):
        x=s.n('Math',operation=op,use_clamp=clamp);s.set(x.inputs[0],a);s.set(x.inputs[1],b)
        if c is not None:s.set(x.inputs[2],c)
        return x.outputs[0]
    def ramp(s,v,pkt):
        x=s.n('ValToRGB');s.set(x.inputs[0],v);e=x.color_ramp.elements
        while len(e)<len(pkt):e.new(.5)
        for i,(p,k) in enumerate(pkt):e[i].position=p;e[i].color=(*k,1) if len(k)==3 else k
        return x.outputs[0]
    def skala(s,v,a,b,c=0.,d=1.):
        x=s.n('MapRange');x.clamp=True
        for i,q in enumerate((v,a,b,c,d)):s.set(x.inputs[i],q)
        return x.outputs[0]
    def szum(s,co,sk,det=6,ro=.55,dy=0.):
        x=s.n('TexNoise');s.set(x.inputs['Vector'],co);x.inputs['Scale'].default_value=sk;x.inputs['Detail'].default_value=det;x.inputs['Roughness'].default_value=ro;x.inputs['Distortion'].default_value=dy
        return x.outputs[0]
    def pek(s,co,sk):
        x=s.n('TexVoronoi',feature='DISTANCE_TO_EDGE');s.set(x.inputs['Vector'],co);x.inputs['Scale'].default_value=sk;return x.outputs[0]
    def moc(s,v,kam,sw):
        x=s.n('LightPath');return s.mat('MULTIPLY',v,s.mat('ADD',sw,s.mat('MULTIPLY',x.outputs['Is Camera Ray'],kam-sw)))
    def mix(s,f,a,b,typ='MIX'):
        x=s.n('MixRGB',blend_type=typ);s.set(x.inputs[0],f);s.set(x.inputs[1],a if not isinstance(a,tuple) else (*a,1)[:4]);s.set(x.inputs[2],b if not isinstance(b,tuple) else (*b,1)[:4]);return x.outputs[0]
def lawa_swiatlo(s,moc=5.,r=40):
    w=Wez('lsw');e=w.n('Emission');e.inputs[0].default_value=(1,.23,.03,1);e.inputs[1].default_value=moc;w.l(e.outputs[0],w.out.inputs[0])
    o=siatka(s,'lsw',[(-r,-r,0),(r,-r,0),(r,r,0),(-r,r,0)],[(0,1,2,3)],w.m,False);o.visible_camera=False;return o
def skala_mat(tryb='zwykly',maska=None,h=.6,jasn=1.,ziarno=0.,gora=(.27,.235,.21)):
    """bazalt: ciemny, u góry przykurzony, przy lawie rozżarzony; tryb: zwykly | swieci (wyryta łapka) | gorace"""
    w=Wez('skala_'+tryb);g=w.n('NewGeometry');tc=w.n('TexCoord');ma=w.n('Mapping');w.l(tc.outputs['Object'],ma.inputs[0]);ma.inputs[1].default_value=(ziarno*7.3,ziarno*3.1,ziarno*1.7);P=ma.outputs[0]
    sep=w.n('SeparateXYZ');w.l(tc.outputs['Object'],sep.inputs[0]);z=sep.outputs[2];sn=w.n('SeparateXYZ');w.l(g.outputs['Normal'],sn.inputs[0])
    n1=w.szum(P,2.2,8,.62,.4);n2=w.szum(P,11,6,.6);n3=w.szum(P,38,3,.6)
    zak=w.n('VectorMath',operation='ADD');w.l(P,zak.inputs[0]);nk=w.n('TexNoise');w.l(P,nk.inputs['Vector']);nk.inputs['Scale'].default_value=3.2;sc=w.n('VectorMath',operation='SCALE');w.l(nk.outputs[1],sc.inputs[0]);sc.inputs['Scale'].default_value=.42;w.l(sc.outputs[0],zak.inputs[1]);P2=zak.outputs[0]
    p1=w.pek(P2,1.35);p2=w.pek(P2,4.2)
    por=w.n('TexVoronoi',feature='F1');w.l(P,por.inputs['Vector']);por.inputs['Scale'].default_value=17;pory=w.skala(por.outputs[0],.10,.32)
    if maska:
        im=w.n('TexImage');im.image=bpy.data.images.load(maska,check_existing=True);im.image.colorspace_settings.name='Non-Color';im.extension='CLIP';mp=w.n('Mapping');w.l(tc.outputs['Object'],mp.inputs[0]);mp.inputs[1].default_value=(.5,.5,0);mp.inputs[3].default_value=(1/2.85,1/2.85,1);w.l(mp.outputs[0],im.inputs[0])
        sc2=w.n('SeparateColor');w.l(im.outputs[0],sc2.inputs[0]);lap0=w.skala(sc2.outputs[0],.05,.5)
    baza=w.ramp(n1,[(.28,(.034,.031,.034)),(.5,(.085,.077,.075)),(.72,(.165,.148,.138))])
    wierz=w.skala(sn.outputs[2],.62,.96);kurz=w.mat('MULTIPLY',wierz,w.skala(n2,.30,.66,.45,1.))
    kol=w.mix(kurz,baza,tuple(c*jasn for c in gora));ost=w.skala(g.outputs['Pointiness'],.50,.60)
    kol=w.mix(w.mat('MULTIPLY',ost,.55),kol,(.30,.27,.25));rys=w.mat('MULTIPLY',w.skala(p1,.0,.040),w.skala(p2,.0,.030,.62,1.));rys=w.mat('MAXIMUM',rys,lap0) if maska else rys;kol=w.mix(w.mat('SUBTRACT',1.,rys),kol,(.010,.008,.008));kol=w.mix(w.mat('SUBTRACT',1.,w.skala(pory,0,1,.25,1)),kol,(.02,.018,.018))
    b=w.n('BsdfPrincipled');w.l(kol,b.inputs['Base Color']);w.set(b.inputs['Roughness'],w.skala(n2,.3,.7,.62,.95))
    try:b.inputs['Specular IOR Level'].default_value=.35
    except Exception:pass
    # żar od dołu: im bliżej lawy, tym jaśniej, mocniej w pęknięciach
    zz=w.mat('ADD',z,w.mat('MULTIPLY',w.mat('SUBTRACT',n1,.5),.34));zar=w.skala(zz,.30 if tryb!='gorace' else .60,-.04) if tryb!='zimny' else w.mat('MULTIPLY',zz,0.)
    szp=w.mat('ADD',w.mat('SUBTRACT',1.,w.skala(p2,0.,.10)),w.mat('SUBTRACT',1.,w.skala(p1,0.,.10)),clamp=True)
    cie=w.mat('MULTIPLY',zar,w.mat('ADD',.42,w.mat('MULTIPLY',szp,1.2)));cie=w.mat('POWER',cie,1.55)
    if tryb=='gorace':cie=w.mat('MAXIMUM',cie,w.mat('MULTIPLY',szp,w.skala(n1,.32,.6,.35,1.)))
    zarK=w.ramp(cie,[(0,(0,0,0)),(.22,(.32,.012,.0)),(.5,(1,.13,.006)),(.8,(1,.42,.05)),(1,(1,.76,.28))])
    em=w.n('Emission');w.l(zarK,em.inputs[0]);w.set(em.inputs[1],w.moc(w.skala(cie,0,.5),1.15,5.));ad=w.n('AddShader');w.l(b.outputs[0],ad.inputs[0]);w.l(em.outputs[0],ad.inputs[1]);wy=ad.outputs[0]
    wys=w.mat('ADD',w.mat('MULTIPLY',w.mat('SUBTRACT',n1,.5),.10),w.mat('MULTIPLY',w.mat('SUBTRACT',n2,.5),.045));wys=w.mat('ADD',wys,w.mat('MULTIPLY',w.mat('SUBTRACT',n3,.5),.012));wys=w.mat('ADD',wys,w.mat('MULTIPLY',w.mat('SUBTRACT',rys,1.),.055));wys=w.mat('ADD',wys,w.mat('MULTIPLY',w.mat('SUBTRACT',pory,1.),.016))
    if maska:
        lap=w.mat('MULTIPLY',sc2.outputs[0],wierz);lun=w.mat('MULTIPLY',sc2.outputs[1],wierz)
        zyl=w.mat('MULTIPLY',w.mat('MULTIPLY',w.mat('SUBTRACT',1.,w.skala(p1,.0,.045)),w.skala(z,.12,.4)),w.mat('SUBTRACT',1.,lap0));zyl=w.mat('ADD',zyl,w.mat('MULTIPLY',w.mat('MULTIPLY',w.mat('SUBTRACT',1.,w.skala(p2,.0,.035)),w.skala(z,.2,.45)),.16),clamp=True)
        e1=w.n('Emission');w.l(w.mix(w.skala(lap,.35,1.),(.0,.72,.60),(.62,1.,.95)),e1.inputs[0]);si=w.mat('ADD',w.mat('MULTIPLY',lap,1.),w.mat('ADD',w.mat("MULTIPLY",lun,.60),w.mat('MULTIPLY',zyl,.95)),clamp=True);w.l(w.moc(si,1.05,4.5),e1.inputs[1]);a2=w.n('AddShader');w.l(wy,a2.inputs[0]);w.l(e1.outputs[0],a2.inputs[1]);wy=a2.outputs[0]
        wys=w.mat('SUBTRACT',wys,w.mat('MULTIPLY',lap,.055))
    w.l(wy,w.out.inputs['Surface']);d=w.n('Displacement');w.l(wys,d.inputs['Height']);d.inputs['Midlevel'].default_value=0;d.inputs['Scale'].default_value=1.;w.l(d.outputs[0],w.out.inputs['Displacement'])
    try:w.m.displacement_method='BOTH'
    except Exception:w.m.cycles.displacement_method='BOTH'
    return w.m
def obrys(n,ziarno,nier,faz=5): # nieregularny, lekko kanciasty obrys
    r=random.Random(ziarno);t=np.linspace(0,2*np.pi,n,endpoint=False);R=np.ones(n)
    for k in(2,3,4,5,7):R+=nier/k**.8*r.uniform(.5,1.)*np.cos(k*t+r.uniform(0,6.28))
    for _ in range(faz): # ścięte boki
        a=r.uniform(0,6.28);d=r.uniform(.90,1.02);c=np.cos(t-a);R=np.where(c>.2,np.minimum(R,d/np.maximum(c,.2)),R)
    k=np.array([1,2,4,2,1])/10;R=sum(np.roll(R,i-2)*k[i] for i in range(5));return t,R
def bryla(rx,ry,h,ziarno,nier=.10,n=420,gora=44,bok=64,sch=.05,dol=-.03,pochyl=.05,faz=5,garb=.03):
    """płaski kamień: środek w (0,0), lawa na z=0, wierzch na z=h"""
    t,R=obrys(n,ziarno,nier,faz);r=random.Random(ziarno+9);V=[(0,0,h)];pr=[]
    for i in range(1,gora+1):pr.append((i/gora*.90,h))
    for i in range(1,bok+1):
        u=i/bok;a=min(1,u*4.5);kr=.10*math.sin(a*math.pi/2);zz=h-(1-math.cos(a*math.pi/2))*.13*min(1,h*1.6)-max(0,u-.2)*(h-dol)/.8;pr.append((.90+kr+pochyl*max(0,u-.18)**.8,zz))
    for q,z in pr:
        for j in range(n):
            x=math.cos(t[j])*R[j]*q;y=math.sin(t[j])*R[j]*q;b=0
            if z<h-.02:b=sch*(noise.noise((math.cos(t[j])*2.6+ziarno,math.sin(t[j])*2.6,z*7.5))+.6*(noise.cell((math.cos(t[j])*3.1+ziarno,math.sin(t[j])*3.1,z*4.))-.5))
            f=1+b;gz=garb*noise.noise((x*1.7+ziarno,y*1.7,3.)) if z>h-.12 else 0;V.append((x*rx*f,y*ry*f,z+gz))
    F=[(0,1+j,1+(j+1)%n) for j in range(n)]
    for i in range(len(pr)-1):
        a=1+i*n;b=a+n
        for j in range(n):k=(j+1)%n;F.append((a+j,b+j,b+k,a+k))
    return V,F,(t,R)
def pierscien(s,t,R,rx,ry,w1=.90,w2=1.16,z=.012,moc=1.,ziarno=0): # świecąca lawa tuż przy skale, na zewnątrz zanika
    n=len(t);K=14;V=[];F=[];C=[]
    for i in range(K+1):
        u=i/K
        for j in range(n):q=w1+(w2-w1)*u;V.append((math.cos(t[j])*(R[j]*rx*w1+(w2-w1)*u*rx),math.sin(t[j])*(R[j]*ry*w1+(w2-w1)*u*rx),z));C.append((u,0,0,1))
    for i in range(K):
        for j in range(n):k=(j+1)%n;a=i*n;F.append((a+j,a+n+j,a+n+k,a+k))
    w=Wez('pier');at=w.n('Attribute');at.attribute_name='kol';sp=w.n('SeparateColor');w.l(at.outputs[0],sp.inputs[0]);u=sp.outputs[0];tc=w.n('TexCoord');sz=w.szum(tc.outputs['Object'],3.4+ziarno*.1,4,.6,.6)
    a=w.skala(w.mat('ADD',u,w.mat('MULTIPLY',w.mat('SUBTRACT',sz,.5),.75)),.92,.34);a=w.mat('MULTIPLY',a,w.skala(u,1.,.72))
    k=w.ramp(w.mat('ADD',u,w.mat('MULTIPLY',w.mat('SUBTRACT',sz,.5),.4)),[(.12,(1,.80,.34)),(.45,(1,.42,.05)),(.9,(.85,.10,.005))]);e=w.n('Emission');w.l(k,e.inputs[0]);e.inputs[1].default_value=1.05*moc
    tr=w.n('BsdfTransparent');mx=w.n('MixShader');w.l(a,mx.inputs[0]);w.l(tr.outputs[0],mx.inputs[1]);w.l(e.outputs[0],mx.inputs[2]);w.l(mx.outputs[0],w.out.inputs[0]);return siatka(s,'pier',V,F,w.m,True,C)
def lapka(plik,n=768): # czerwony: łapka, zielony: poświata
    im=Image.new('L',(n,n),0);d=ImageDraw.Draw(im);c=n/2
    def el(x,y,a,b):d.ellipse([c+(x-a)*n,c+(y-b)*n,c+(x+a)*n,c+(y+b)*n],fill=255)
    el(0,.095,.165,.118)
    for x,y in((-.185,-.045),(-.072,-.145),(.072,-.145),(.185,-.045)):el(x,y,.066,.080)
    a=im.filter(ImageFilter.GaussianBlur(n*.006));b=im.filter(ImageFilter.GaussianBlur(n*.07)).point(lambda v:min(255,int(v*1.7)));Image.merge('RGB',(a,b,b)).save(plik)
