# „Przeciąganie liny”: łąka z udeptaną ścieżką i kałużą błota pośrodku. python3 boisko.py [próbki] [px szerokości]
import sys;ARG=sys.argv[1:];sys.path.insert(0,'.');from wsp import *
import bmesh
src=open('/home/claude/wypatrz/narzedzia/lawa/wyspy.py').read();exec(src[src.index('K=1.5'):src.index('def skrzynia')]) # trawa, krzaki, kwiaty z gry „Lawa”
RG=np.random.default_rng(21);SZ,WY=9.0,4.0;EL=24;PX=int(ARG[1]) if len(ARG)>1 else 1980
def wsp_trawa(s,N,y0,y1,x0,x1,omin,wk=1.,mat=None):
    x=RG.uniform(x0,x1,N);y=y0+(y1-y0)*RG.uniform(0,1,N);k=szumy(x,y,.8,3.);k2=szumy(x,y,2.8,9.);ok=~omin(x,y)
    x,y,k,k2=[q[ok] for q in(x,y,k,k2)];n=len(x);wys=(.11+.05*np.clip(k+.5,0,1.3)+.04*np.clip(k2,0,1))*RG.uniform(.6,1.25,n)*wk;b=RG.uniform(0,2*np.pi,n);sz=RG.uniform(.008,.015,n);po=RG.uniform(.2,1.,n)*wys;kie=RG.uniform(0,2*np.pi,n);V=np.zeros((n,5,3));C=np.ones((n,5,4));dx=np.cos(b)*sz;dy=np.sin(b)*sz
    for i,(u,q) in enumerate(((0,1),(0,-1),(.55,.8),(.55,-.8),(1,0))):
        V[:,i,0]=x+dx*q+np.cos(kie)*po*u*u;V[:,i,1]=y+dy*q+np.sin(kie)*po*u*u;V[:,i,2]=-.01+wys*u*(1-.25*u*(po/wys));c1=np.array([.060,.20,.022]);c2=np.array([.30,.56,.050]);m=np.clip(.25+.55*u+.30*k2+RG.uniform(-.15,.15,n),0,1)[:,None];C[:,i,:3]=(c1*(1-m)+c2*m)*(.50+.55*u)
    I=np.arange(n)[:,None]*5;F=np.concatenate([I+np.array([0,1,3]),I+np.array([0,3,2]),I+np.array([2,3,4])]);siatka(s,'trawa',V.reshape(-1,3),F,mat or prosty('trawa','wierzch',.55,prze=.35),True,C.reshape(-1,4))
KA=(.70,.66) # kałuża: promienie
def kal(x,y):a=np.arctan2(y/KA[1],x/KA[0]);return np.hypot(x/KA[0],y/KA[1])/(1+.08*np.sin(3*a+.7)+.05*np.sin(5*a+2)+.035*np.sin(9*a))
def sciezka(x,y):return np.abs(y+.02+.05*np.sin(x*1.7)+.03*np.sin(x*4.1+1))/.72
s=czysto(PX,round(PX*WY/SZ),SZ,EL,(0,0,0),int(ARG[0]) if ARG else 24);e=math.radians(EL);s.camera.location+=Vector((0,math.sin(e),math.cos(e)))*1.12
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.62,.78,1.,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.75;swiatlo(s,(48,-26,0),3.6,6,(1,.95,.86));swiatlo(s,(-40,30,0),.4,40,(.7,.82,1))
# ziemia: pod trawą, ścieżka, niecka kałuży
X,Y=np.meshgrid(np.linspace(-6,6,900),np.linspace(-3.8,4.75,620));n_=np.array([noise.fractal((a*2.2,b*2.2,1.),1.,2.,4) for a,b in zip(X.ravel(),Y.ravel())]).reshape(X.shape);q=kal(X,Y);sc=sciezka(X,Y);Z=.012*n_;t=np.clip((1.16-q)/.30,0,1);Z=Z-.16*t*t*(3-2*t)+.040*np.exp(-((q-1.10)/.085)**2)*(1+.6*n_)
I=np.arange(X.size).reshape(X.shape);F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);m=np.clip((1.12-sc+.35*n_)/.35,0,1)[...,None];mo=np.clip((1.42-q+.25*n_)/.30,0,1)[...,None];C=np.ones((*X.shape,4));C[...,:3]=(np.array([.075,.18,.030])*(1-m)+np.array([.46,.28,.13])*(1+.35*n_[...,None])*m)*(1-mo)+np.array([.165,.082,.032])*(1+.3*n_[...,None])*mo;siatka(s,'ziemia',np.stack([X,Y,Z],-1).reshape(-1,3),F,prosty('ziemia','wierzch',.85),True,C.reshape(-1,4))
# błoto: gęste, błyszczące, z bąblami
w=Wez('bloto');b=w.n('BsdfPrincipled');tc=w.n('TexCoord');n=w.szum(tc.outputs['Object'],3.2,5,.55,1.4);w.l(w.ramp(n,[(.30,(.120,.050,.016)),(.55,(.215,.100,.034)),(.75,(.31,.160,.060))]),b.inputs['Base Color']);b.inputs['Roughness'].default_value=.24;b.inputs['Specular IOR Level'].default_value=.35;b.inputs['Coat Weight'].default_value=.25;b.inputs['Coat Roughness'].default_value=.08;bp=w.n('Bump');bp.inputs['Strength'].default_value=.5;bp.inputs['Distance'].default_value=.05;w.l(n,bp.inputs['Height']);w.l(bp.outputs[0],b.inputs['Normal']);w.l(b.outputs[0],w.out.inputs[0])
siatka(s,'bl',[(-1.4,-1,-.052),(1.4,-1,-.052),(1.4,1,-.052),(-1.4,1,-.052)],[(0,1,2,3)],w.m,False)
for i,(x,y,r) in enumerate(((-.32,-.18,.065),(.24,.18,.055),(.36,-.22,.045),(-.10,.27,.040),(.04,-.32,.050),(-.44,.10,.036),(.46,.05,.034))):bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=16,radius=r,location=(x,y,-.055));o=bpy.context.object;o.scale=(1,1,.72);o.data.materials.append(w.m);bpy.ops.object.shade_smooth()
mt=prosty('trawa','wierzch',.55,prze=.35)
wsp_trawa(s,150000,-3.3,4.7,-5.4,5.4,lambda x,y:(kal(x,y)<1.34)|((sciezka(x,y)<1.05)&(RG.uniform(0,1,len(x))<np.clip((1.12-sciezka(x,y))*3.2,0,.97))),1.,mt);wsp_trawa(s,20000,-3.3,-1.5,-5.4,5.4,lambda x,y:np.zeros(len(x),bool),1.5,mt)
# płotek, krzaki i kwiaty
dr=prosty('plot',(.80,.72,.60),.7,0,.18,6,rozc=(5,5,1.2),bump=.3)
for i in range(-9,10):
    x=i*.62;yy=3.1+.05*math.sin(i*2.1);h=.86+.05*math.sin(i*1.3);klocek(s,(x,yy,h/2),(.20,.07,h),dr,(0,.03*math.sin(i*3.),0),.02);V=[(x-.10,yy-.035,h),(x+.10,yy-.035,h),(x,yy-.035,h+.14),(x-.10,yy+.035,h),(x+.10,yy+.035,h),(x,yy+.035,h+.14)];siatka(s,'sz',V,[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2)],dr,False)
for z in(.28,.62):klocek(s,(0,3.16,z),(12.,.05,.11),dr,(0,0,0),.01)
lis=prosty('lis','wierzch',.5,prze=.3)
for x,y,r in((-4.2,2.5,.78),(-3.3,2.7,.50),(4.1,2.4,.82),(3.2,2.7,.48),(-4.9,1.8,.48),(4.9,1.7,.50),(1.5,4.2,.85),(-1.3,4.3,.72),(0.15,4.5,.80),(-2.6,4.3,.85),(2.8,4.3,.80),(-3.9,4.4,.8),(4.0,4.4,.85)):krzak(s,x,y,-.05,r,lis,5200,1.7)
mats={'lod':prosty('lod',(.05,.16,.02),.6),'sro':prosty('sro',(.85,.45,.02),.8,0,.3,30)};kol=[prosty('p1',(.86,.84,.78),.6,prze=.25),prosty('p2',(.78,.08,.06),.6,prze=.25),prosty('p3',(.85,.55,.03),.6,prze=.25),prosty('p4',(.42,.22,.70),.6,prze=.25),prosty('p5',(.86,.26,.46),.6,prze=.25)]
for i in range(58):
    x=RG.uniform(-4.4,4.4);y=RG.choice([RG.uniform(-2.3,-1.15),RG.uniform(1.25,2.8),RG.uniform(1.25,2.8)])
    if abs(x)<1.0 and y<0:continue
    kwiat(s,x,y,0,None,kol[i%5],mats,1.15)
s.render.filepath='/home/claude/lina/render/boisko.png';bpy.ops.render.render(write_still=True)
