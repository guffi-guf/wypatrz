# Nowa mapa: wspólne klocki scen 3D (teren z obrysu, drzewa, szyld, postacie z gier, woda i piana)
import sys
_a=sys.argv;sys.argv=['x'];sys.path.insert(0,'/home/claude/mapa5')
from wsp import *
import skarb_w as SW, skarb_r as SR, lawa_w as LW
from skarb_w import prosty,palma,sm,fbm
from skarb_r import walec,klocek,kula,obiekt,obrot,zloto
from scipy import ndimage as ND
sys.argv=_a
SITE='/home/claude/wypatrz/site/img/';RG=np.random.default_rng(7)
LIN=lambda h:tuple(((c/255+.055)/1.055)**2.4 if c/255>.04045 else c/255/12.92 for c in (int(h[i:i+2],16) for i in(0,2,4)))
class Scena:
    """ksztalt(d,sk) rysuje obrys lądu w PIL; jednostki sceny: środek obrazu (0,0), szer jednostek na szerokość obrazu"""
    def __init__(s,nazwa,px,py,szer,el,sam,cel=(0,0,0),sunx=-38,ziarno=3):
        s.nazwa,s.px,s.py,s.szer,s.el,s.cel=nazwa,px,py,szer,el,Vector(cel);s.e=math.radians(el);s.zi=ziarno
        s.b=czysto(px,py,szer if px>=py else szer*py/px,el,cel,sam);b=s.b
        n=b.world.node_tree.nodes['Background'];n.inputs[0].default_value=(.72,.84,1.,1);n.inputs[1].default_value=.95
        swiatlo(b,(38,sunx,0),3.0,9,(1,.95,.86));swiatlo(b,(-45,40,0),.35,40,(.75,.86,1));b.view_settings.view_transform='Standard'
        b.cycles.adaptive_threshold=.03;b.cycles.max_bounces=5
        s.wy=py/px*szer/math.sin(s.e) # ile jednostek w głąb mieści kadr na poziomie z=0
    def ekran(s,x,y,z=0): # punkt sceny -> piksel obrazu
        k=s.px/s.szer;dx=x-s.cel.x;dy=(y-s.cel.y)*math.sin(s.e)+(z-s.cel.z)*math.cos(s.e);return s.px/2+dx*k,s.py/2-dy*k
    def swiat(s,X,Y,z=0): # piksel -> punkt na wysokości z
        k=s.px/s.szer;return (X-s.px/2)/k+s.cel.x,(-(Y-s.py/2)/k-(z-s.cel.z)*math.cos(s.e))/math.sin(s.e)+s.cel.y
    def obrys(s,rys,x0,x1,y0,y1,r=100):
        """rys(d,f) – rysuje białe na czarnym; f zamienia punkt sceny na piksel rastra"""
        W,H=int((x1-x0)*r),int((y1-y0)*r);im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im);rys(d,lambda x,y:((x-x0)*r,(y1-y)*r),r);im=im.filter(ImageFilter.GaussianBlur(r*.10)).point(lambda v:255 if v>127 else 0)
        m=np.asarray(im)>127;s.sd=(ND.distance_transform_edt(m)-ND.distance_transform_edt(~m))/r;s.R=(x0,x1,y0,y1,r)
    def sdf(s,x,y,pole=None):
        x0,x1,y0,y1,r=s.R;return ND.map_coordinates(s.sd if pole is None else pole,[(y1-np.asarray(y,float))*r,(np.asarray(x,float)-x0)*r],order=1,mode='nearest')
    def sciezki(s,linie,szer=.34): # pole odległości od ścieżek
        x0,x1,y0,y1,r=s.R;im=Image.new('L',s.sd.shape[::-1],255);d=ImageDraw.Draw(im)
        for L in linie:d.line([((x-x0)*r,(y1-y)*r) for x,y in gladka(L)],fill=0,width=3)
        s.pd=ND.distance_transform_edt(np.asarray(im)>127)/r-szer
    def teren(s,n,kol,h=.34,plaza=.42,faza=.16,sciezka=None,fal=.05,plamy=None,pl_kol=None,brzeg=None):
        """kol: (ciemny, średni, jasny) trawy; brzeg: kolory plaży; sciezka: (ciemny, jasny); plamy: lista (x,y,rx,ry) piasku"""
        x0,x1,y0,y1,r=s.R;m=int(n*(y1-y0)/(x1-x0));X,Y=np.meshgrid(np.linspace(x0,x1,n),np.linspace(y0,y1,m));sd=s.sdf(X,Y)
        n1=fbm(X,Y,1.2,s.zi);n2=fbm(X,Y,4.5,s.zi+1);n3=fbm(X,Y,16.,s.zi+2,3);e=plaza+.10*n2+.05*n3+.06*n1
        q=(sd-e)/faza;tr=sm(-.15,1.,q);Z=-.16+sm(-.05,plaza,sd)*.26+tr*(h-.10)+tr*fal*(n1*.9+n2*.3)
        pi=LIN('f2d79a') if brzeg is None else brzeg[1];pc=LIN('d9ae67') if brzeg is None else brzeg[0]
        a=np.array;u=np.clip(.5+.55*n2+.35*n3,0,1)[...,None];P=a(pc)*(1-u)+a(pi)*u;mok=sm(.10,-.02,sd)[...,None];P=P*(1-.35*mok)
        v=np.clip(.48+.62*n1+.34*n2+.22*n3,0,1)[...,None];G=np.where(v<.5,a(kol[0])*(1-2*v)+a(kol[1])*2*v,a(kol[1])*(2-2*v)+a(kol[2])*(2*v-1))
        G=G*(1-.28*(1-sm(.6,3.,q))[...,None]*0)+0
        t=sm(.1,.5,q+.25*n3)[...,None];C=P*(1-t)+G*t
        pas=np.exp(-((q-.22)/.30)**2)[...,None];C=C*(1-.30*pas)           # ciemniejszy rąbek pod trawą
        if sciezka is not None:
            pd=s.sdf(X,Y,s.pd)+.07*n2+.05*n3;w=sm(.06,-.05,pd)[...,None]*t;S=a(sciezka[0])*(1-u)+a(sciezka[1])*u;ra=np.exp(-((pd)/.07)**2)[...,None]*t;C=C*(1-w)+S*w;C=C*(1-.22*ra);Z=Z-.055*sm(.10,-.08,pd)*tr
        if plamy:
            for x,y,rx,ry in plamy:
                d=np.hypot((X-x)/rx,(Y-y)/ry)+.06*n2+.03*n3;w=sm(1.04,.94,d)[...,None]*t;S=a(pc)*(1-u)+a(pi)*u if pl_kol is None else a(pl_kol[0])*(1-u)+a(pl_kol[1])*u;C=C*(1-w)+S*w;Z=Z-.05*sm(1.06,.92,d)*tr
        s.Zf=lambda x,y:float(ND.map_coordinates(Z,[[(y-y0)/(y1-y0)*(m-1)],[(x-x0)/(x1-x0)*(n-1)]],order=1)[0])
        K=np.ones((*X.shape,4));K[...,:3]=np.clip(C,0,1);I=np.arange(n*m).reshape(m,n);F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);ok=(sd>-.22)[:-1,:-1].reshape(-1)
        w=Wez('grunt');at=w.n('Attribute');at.attribute_name='kol';b=w.n('BsdfPrincipled');tc=w.n('TexCoord');nn=w.szum(tc.outputs['Object'],22,4,.65);k=w.mix(w.skala(nn,.35,.65),(.0,0,0),(1,1,1));mx=w.mix(.10,at.outputs[0],k,'OVERLAY');w.l(mx,b.inputs['Base Color']);b.inputs['Roughness'].default_value=.62
        bp=w.n('Bump');bp.inputs['Strength'].default_value=.45;bp.inputs['Distance'].default_value=.03;w.l(nn,bp.inputs['Height']);w.l(bp.outputs[0],b.inputs['Normal']);w.l(b.outputs[0],w.out.inputs[0])
        siatka(s.b,'teren',np.stack([X,Y,Z],-1).reshape(-1,3),F[ok],w.m,True,K.reshape(-1,4))
        s.trawki=dict(kol=kol)
    def zdzbla(s,N,kol,dl=(.10,.20),obszar=None,omin=None,przy=None):
        """kępki trawy; przy=(a,b): tylko tam, gdzie odległość od brzegu lądu jest w tym zakresie"""
        x0,x1,y0,y1,_=s.R;K=N//7+1;cx=RG.uniform(x0,x1,K*6);cy=RG.uniform(y0,y1,K*6);sd=s.sdf(cx,cy);ok=sd>.60
        if przy:ok=(sd>przy[0])&(sd<przy[1])
        if hasattr(s,'pd'):ok&=s.sdf(cx,cy,s.pd)>.12
        for o in omin or []:ok&=np.hypot((cx-o[0])/o[2],(cy-o[1])/o[3])>1.05
        cx,cy=cx[ok][:K],cy[ok][:K];V=[];F=[];C=[]
        for x,y in zip(cx,cy):
            z=s.Zf(x,y)-.02
            for i in range(7):
                a=RG.uniform(0,6.28);l=RG.uniform(*dl);o=RG.uniform(.25,.8)*l;px,py=x+RG.normal()*.035,y+RG.normal()*.035;w_=.017;bx,by=-math.sin(a)*w_,math.cos(a)*w_;k=len(V)
                for u,q in((0,1),(0,-1),(.55,.9),(.55,-.9),(1,0)):V.append((px+math.cos(a)*o*u*u+bx*q,py+math.sin(a)*o*u*u+by*q,z+l*u*(1-.3*u)));m=.25+.75*u;C.append((*[kol[0][c]*(1-m)+kol[2][c]*m for c in range(3)],1))
                F+=[(k,k+1,k+3,k+2),(k+2,k+3,k+4)]
        if V:siatka(s.b,'zd',V,F,prosty('zd','wierzch',.55,prze=.3),True,C)
    def sprite(s,plik,x,y,wys,kadr=None,z=None,obr=0,odb=False,cien=True):
        """postać z gry jako obraz ustawiony przodem do kamery; stopy w punkcie (x,y)"""
        im=Image.open(plik if plik[0]=='/' else SITE+plik).convert('RGBA');im=im.crop(kadr) if kadr else im;im=im.crop(im.getbbox())
        if odb:im=im.transpose(Image.FLIP_LEFT_RIGHT)
        p=f'/home/claude/mapa5/s/sp_{s.nazwa}_{len(bpy.data.images)}.png';o=Image.new('RGBA',(im.width+8,im.height+8));o.paste(im,(4,4));o.save(p);z=s.Zf(x,y) if z is None else z
        sz=wys*o.width/o.height;V=[(-sz/2,0,0),(sz/2,0,0),(sz/2,0,wys),(-sz/2,0,wys)];w=Wez('sp');t=w.n('TexImage');t.image=bpy.data.images.load(p);t.interpolation='Cubic';t.extension='CLIP';e=w.n('Emission');w.l(t.outputs[0],e.inputs[0]);e.inputs[1].default_value=1.0
        tr=w.n('BsdfTransparent');mx=w.n('MixShader');w.l(t.outputs[1],mx.inputs[0]);w.l(tr.outputs[0],mx.inputs[1]);w.l(e.outputs[0],mx.inputs[2]);w.l(mx.outputs[0],w.out.inputs[0])
        g=siatka(s.b,'sp',V,[(0,1,2,3)],w.m,False);uv=g.data.uv_layers.new();[setattr(uv.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]
        g.location=(x,y,z);g.rotation_euler=(-s.e,math.radians(obr),0);g.visible_shadow=False;g.visible_diffuse=False;g.visible_glossy=False
        if cien: # własny, miękki cień pod stopami i w stronę od słońca
            c=siatka(s.b,'ci',[(-sz/2,0,0),(sz/2,0,0),(sz/2,0,wys*.9),(-sz/2,0,wys*.9)],[(0,1,2,3)],w.m,False);uv=c.data.uv_layers.new();[setattr(uv.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]
            c.location=(x,y+.02,z);c.rotation_euler=(0,0,0);c.visible_camera=False;c.visible_glossy=False;c.visible_diffuse=False
        return g
    def render(s,plik=None):
        s.b.render.filepath=plik or f'/home/claude/mapa5/s/{s.nazwa}.png';bpy.ops.render.render(write_still=True);np.savez_compressed(f'/home/claude/mapa5/s/{s.nazwa}.npz',sd=s.sd.astype('f4'),R=s.R,k=[s.px,s.py,s.szer,s.el,*s.cel]);return s.b.render.filepath
def gladka(L,n=14): # krzywa Catmulla-Roma przez punkty
    if len(L)<3:return L
    P=[L[0],*L,L[-1]];o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=[np.array(p,float) for p in P[i-1:i+3]]
        for j in range(n):t=j/n;o.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)))
    return o+[tuple(L[-1])]
def organiczny(cx,cy,rx,ry,fale,n=240): # miękki, nieregularny kształt: fale = [(krotność, siła, przesunięcie)]
    return [(cx+rx*q*math.cos(a),cy+ry*q*math.sin(a)) for a in np.linspace(0,6.28318,n,endpoint=False) for q in [1+sum(f*math.cos(k*a+p) for k,f,p in fale)]]
# ---------- rekwizyty ----------
_M={}
def mat(k,kol=None,rough=.38,coat=.5,szum=.06,sk=3.,bump=0.,metal=0.,rozc=(1,1,1)): # plastik w wybranym kolorze
    if k not in _M or _M[k].name not in bpy.data.materials:_M[k]=prosty('m_'+k,LIN(kol or k),rough,metal,szum,sk,coat=coat,bump=bump,rozc=rozc)
    return _M[k]
def czysc():_M.clear()
def swieci(k,kol,moc=1.):
    w=Wez('sw_'+k);e=w.n('Emission');e.inputs[0].default_value=(*LIN(kol),1);e.inputs[1].default_value=moc;w.l(e.outputs[0],w.out.inputs[0]);return w.m
def drzewo(s,x,y,sk=1.,kol=('2f7d17','57a81f','94d03a'),z=None,pien=.55,wys=1.):
    z=s.Zf(x,y)-.03 if z is None else z;b=s.b;walec(b,(x,y,z),(x+.03*sk,y,z+(pien+.25)*sk),.13*sk,.085*sk,mat('pien','8a5526',.7,.1,.25,5,.4))
    for a in(0,2.1,4.2):walec(b,(x+.15*sk*math.cos(a),y+.15*sk*math.sin(a),z-.02),(x,y,z+.25*sk),.06*sk,.07*sk,mat('pien','8a5526',.7,.1,.25,5,.4),10)
    korona(s,x,y,z+(pien+.45)*sk,.56*sk,kol,wys)
def korona(s,x,y,z,r,kol,wys=1.,ile=9,N=None):
    """kula z kępek liści: ciemny środek i błyszczące listki na wierzchu"""
    K=[(0,0,.10*r,r*.78)];g=RG
    for i in range(ile):a=i*2.399+g.uniform(-.2,.2);h=1-2*(i+.5)/ile;q=math.sqrt(max(0,1-h*h));K.append((.52*r*q*math.cos(a),.52*r*q*math.sin(a),(.42*h+.10)*r*wys,r*g.uniform(.44,.56)))
    c,m,j=[np.array(LIN(k)) for k in kol];ci=mat('cien_'+kol[0],kol[0],.8,0,.2)
    for kx,ky,kz,kr in K:kula((x+kx,y+ky,z+kz),kr*.93,ci)
    V=[];F=[];C=[]
    for kx,ky,kz,kr in K:
        n=int((N or 260)*(kr/r)**2*2.2);P=g.normal(size=(n,3));P/=np.linalg.norm(P,axis=1)[:,None];P=P[P[:,2]>-.55];o=np.array([kx,ky,kz])+P*kr
        ok=np.ones(len(P),bool)
        for ax,ay,az,ar in K:
            if (ax,ay,az)!=(kx,ky,kz):ok&=np.linalg.norm(o-np.array([ax,ay,az]),axis=1)>ar*.97
        for p,q in zip(P[ok],o[ok]):
            nor=p+g.normal(size=3)*.28;nor/=np.linalg.norm(nor);d=np.array([0,0,-1.])+g.normal(size=3)*.5;u=d-nor*d.dot(nor);u/=np.linalg.norm(u)+1e-9;v=np.cross(nor,u);L=r*g.uniform(.17,.26);k=len(V);t=np.clip(.45+.42*(q[2]/r)+.25*p[2]+g.uniform(-.18,.18),0,1);co=c*(1-2*t)+m*2*t if t<.5 else m*(2-2*t)+j*(2*t-1)
            for a_,b_,h_ in((-.55,0,.10),(-.1,.40,.13),(.55,.28,.06),(1.,0,-.05),(.55,-.28,.06),(-.1,-.40,.13),(.15,0,.21)):V.append(tuple(np.array([x,y,z])+q+u*a_*L+v*b_*L+nor*h_*L*1.3));C.append((*(co*(1.05 if h_>.2 else .92)),1))
            F+=[(k,k+1,k+6),(k+1,k+2,k+6),(k+2,k+3,k+6),(k+3,k+4,k+6),(k+4,k+5,k+6),(k+5,k,k+6)]
    siatka(s.b,'lis',V,F,mlisc(),True,C)
def mlisc():
    if 'lisc5' in bpy.data.materials:return bpy.data.materials['lisc5']
    m=prosty('lisc5','wierzch',.42,prze=.22,coat=.25);m.name='lisc5';return m
def krzak(s,x,y,r,kol=('256b14','4b9c1c','83c634'),z=None,kw=None):
    z=s.Zf(x,y) if z is None else z;korona(s,x,y,z+r*.42,r*.72,kol,.8,6)
    if kw:
        for i in range(7):
            a=RG.uniform(0,6.28);h=RG.uniform(.25,1.);q=math.sqrt(1-h*h*.8);kwiatek(s,x+r*.86*q*math.cos(a),y+r*.86*q*math.sin(a),z+r*.42+r*.86*h*.8,r*.24,kw)
def kwiatek(s,x,y,z,r,kol,nach=None):
    c=Vector((x,y,z));o=Vector((0,-.55,1)).normalized();u=o.orthogonal().normalized();v=o.cross(u)
    for i in range(5):a=i/5*6.283;p=c+(u*math.cos(a)+v*math.sin(a))*r*.62;k=kula(p,r*.46,mat('kw_'+kol,kol,.5,.2),(1,1,.55));k.rotation_euler=(-.5,0,0)
    kula(c+o*r*.18,r*.34,mat('kw_sr','ffc928',.5,.3),(1,1,.7))
def kwiaty(s,pkt,kolory,r=.085):
    for i,(x,y) in enumerate(pkt):
        z=s.Zf(x,y);walec(s.b,(x,y,z-.02),(x,y,z+.14),.014,.012,mat('lodyga','4c9a22',.6,0),8);kwiatek(s,x,y,z+.16,r,kolory[i%len(kolory)])
def glaz(s,x,y,r,kol='9aa4ad',ziarno=None,z=None):
    z=s.Zf(x,y) if z is None else z;q=int(RG.integers(99)) if ziarno is None else ziarno;V,F,_=bryla(r*1.15,r*.95,r*.95,50+q,.13,n=90,gora=14,bok=22,sch=.05,dol=0,pochyl=.14,faz=6,garb=.08);o=siatka(s.b,'gl',V,F,mat('gl_'+kol,kol,.55,.15,.18,2.5,.35));o.location=(x,y,z-.04);o.rotation_euler=(RG.uniform(-.15,.15),RG.uniform(-.15,.15),RG.uniform(0,6));m=o.modifiers.new('b','BEVEL');m.width=.03*r;m.segments=2
def lapa(s,x,y,kat,sk=.2,kol='8a5628',z=None):
    z=s.Zf(x,y) if z is None else z;c,n=math.cos(kat),math.sin(kat);m=mat('lapa',kol,.6,.1)
    def el(u,v,a,b):o=kula((x+(u*c-v*n)*sk,y+(u*n+v*c)*sk,z+.010),sk,m,(a,b,.16));o.rotation_euler=(0,0,kat)
    el(0,-.18,.44,.34)
    for u,v in((-.52,.24),(-.19,.52),(.19,.52),(.52,.24)):el(u,v,.17,.22)
def belka(s,a,b,r,m,n=16):return walec(s.b,a,b,r,r,m,n)
def torus(p,R,r,m,rot=(0,0,0),sk=(1,1,1)):
    o=obiekt(bpy.ops.mesh.primitive_torus_add,m,major_radius=R,minor_radius=r,location=p,major_segments=96,minor_segments=24);o.rotation_euler=rot;o.scale=sk;return o
def bryla2d(s,pk,gr,m,poz,rot=(0,0,0),sk=1.,faza=.03): # wytłoczony płaski kształt (wielokąt) z miękkimi krawędziami
    import bmesh
    me=bpy.data.meshes.new('b2');bm=bmesh.new();f=bm.faces.new([bm.verts.new((x*sk,y*sk,0)) for x,y in pk]);r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,0,gr),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    o=bpy.data.objects.new('b2',me);s.b.collection.objects.link(o);me.materials.append(m);o.location=poz;o.rotation_euler=rot
    if faza:q=o.modifiers.new('b','BEVEL');q.width=faza;q.segments=4;q.limit_method='ANGLE';me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def puzel(pr=0,le=0,go=0,do=0,n=20): # obrys puzzla 1×1; 1 = wypustka, -1 = wcięcie, 0 = prosto
    def bok(a,b,t):
        a,b=np.array(a,float),np.array(b,float);d=b-a;o=np.array([d[1],-d[0]])
        if not t:return [tuple(a)]
        P=[tuple(a),tuple(a+d*.36)];c=a+d*.5+o*.15*t
        for k in range(n+1):
            an=math.radians(-128+256*k/n);P.append(tuple(c+d*(.155*math.sin(an))+o*t*(.155*math.cos(an))))
        return P+[tuple(a+d*.64)]
    return [(x-.5,y-.5) for x,y in bok((0,0),(1,0),do)+bok((1,0),(1,1),pr)+bok((1,1),(0,1),go)+bok((0,1),(0,0),le)]
# ---------- woda i piana wokół lądu (2D, z tego samego obrysu) ----------
def woda(nazwa,wyj,zasieg=.85,jak=90,skala=1.):
    d=np.load(f'/home/claude/mapa5/s/{nazwa}.npz');sd=d['sd'];x0,x1,y0,y1,r=d['R'];px,py,sz,el,cx,cy,cz=d['k'];px,py=int(px),int(py);im=Image.open(f'/home/claude/mapa5/s/{nazwa}.png').convert('RGBA')
    k=px/sz;X,Y=np.meshgrid(np.arange(px)+.5,np.arange(py)+.5);wx=(X-px/2)/k+cx;wy=(-(Y-py/2)/k+cz*math.cos(math.radians(el)))/math.sin(math.radians(el))+cy
    D=ND.map_coordinates(np.pad(sd,200,mode='reflect',reflect_type='odd'),[(y1-wy)*r+200,(wx-x0)*r+200],order=1,mode='nearest');D=-D # na zewnątrz dodatnie
    n1=fbm(wx,wy,1.1,21);n2=fbm(wx,wy,3.3,22);n3=fbm(wx,wy,9.,23,3);d1=D+.10*n1+.07*n2+.02*n3
    al=sm(zasieg,zasieg*.30,d1+.10*n1);t=np.clip(d1/zasieg,0,1)[...,None];K=np.array([150,238,240.])*(1-t)+np.array([10,178,222.])*t
    pi=np.exp(-((d1-.055)/.045)**2)*1.+np.exp(-((d1-.24-.05*n2)/.030)**2)*sm(-.12,.22,n2+.35*n3)*.9+np.exp(-((d1-.44-.06*n1)/.022)**2)*sm(.10,.40,n2*.8+.5*n3)*.7
    pi=np.clip(pi,0,1);K=K*(1-pi[...,None])+255*pi[...,None];A=np.clip(al*.92+pi*(D<zasieg),0,1);o=np.dstack([K,A*255]).round().clip(0,255).astype('u1');o=Image.fromarray(o,'RGBA');o.alpha_composite(im);o.save(wyj,quality=jak,method=6) if wyj.endswith('webp') else o.save(wyj);return o
