# pip install bpy pillow; mkdir render; python3 kamienie.py; python3 wyspy.py n f s; python3 arkusze.py
import sys;sys.path.insert(0,'.');from wsp import *
K=1.5;tylko=sys.argv[1:] # np. 0_zwykly
lapka('lapka.png')
KSZ=[dict(ziarno=3,nier=.085),dict(ziarno=11,nier=.10),dict(ziarno=24,nier=.09),dict(ziarno=37,nier=.10)]
for tr in('zwykly','swieci','gorace'):
    for i,k in enumerate(KSZ):
        if tylko and f'{i}_{tr}' not in tylko:continue
        h=.62;el=48;s=czysto(int(340*K),int(280*K),3.4,el,(0,0,0),44)
        # punkt (170,112) arkusza to środek wierzchu
        e=math.radians(el);dy=(140-112)/100;cam=s.camera;up=Vector((0,math.sin(e),math.cos(e)));cam.location=Vector((0,0,h))+Vector((0,-math.cos(e),math.sin(e)))*30-up*dy
        swiatlo(s,(38,-28,0),3.1,9,(1,.95,.88));swiatlo(s,(-50,30,0),.6,30,(.6,.75,1))
        V,F,(t,R)=bryla(1.23,1.23,h,k['ziarno'],k['nier']);siatka(s,'k',V,F,skala_mat(tr,'lapka.png' if tr=='swieci' else None,h,ziarno=k['ziarno']))
        lawa_swiatlo(s,2.4);pierscien(s,t,R,1.30,1.30,.93,1.15,moc=1.,ziarno=i)
        s.render.filepath=f'render/k_{i}_{tr}.png';bpy.ops.render.render(write_still=True)
