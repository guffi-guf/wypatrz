# drewniany szyld (600 × 200), rozciągany w CSS przez border-image
import sys;from swiat import *
s=czysto(1200,400,6.0,90,(0,0,0),48);n=s.world.node_tree.nodes['Background'];n.inputs[0].default_value=(.9,.93,1,1);n.inputs[1].default_value=.75;s.view_settings.view_transform='Standard';swiatlo(s,(34,-22,0),2.3,6,(1,.95,.86))
def deska(y,h,w,z,kol,z0):
    r=.17;P=[];L,R=-w/2,w/2;f=lambda x:(.020*math.sin(x*2.3+z0)+.010*math.sin(x*5.3+z0*2))*min(1,(w/2-abs(x))/.5)
    luk=lambda cx,cy,a0:[(cx+r*math.cos(math.radians(a0+90*t)),cy+r*math.sin(math.radians(a0+90*t))) for t in np.linspace(0,1,12)]
    X=np.linspace(L+r,R-r,80)[1:-1];P=luk(L+r,y-h/2+r,180)+[(x,y-h/2+f(x)) for x in X]+luk(R-r,y-h/2+r,270)+luk(R-r,y+h/2-r,0)+[(x,y+h/2+f(x+2)) for x in X[::-1]]+luk(L+r,y+h/2-r,90)
    S=type('S',(),{'b':s});m=prosty('d%d'%z0,LIN(kol),.5,0,.16,2.2,rozc=(.55,5.5,5.5),bump=.35,coat=.35);return bryla2d(S,P,.22,m,(0,0,z),faza=.055)
JEDNA=len(sys.argv)>1
deska(0,1.66,5.62,-.16,'6b3a14',1)
if JEDNA:deska(0,1.42,5.36,.02,'cf8638',2)
else:deska(.36,.70,5.30,.02,'d28a3c',2);deska(-.36,.70,5.36,.02,'c67f33',5)
for x in(-2.42,2.42):
    for y in((0,) if JEDNA else (.36,-.36)):kula((x,y,.25),.085,prosty('gw',(.24,.15,.08),.35,.3,.05,coat=.6),(1,1,.55))
s.render.filepath='/home/claude/mapa5/s/szyld.png';bpy.ops.render.render(write_still=True)
a=Image.open('/home/claude/mapa5/s/szyld.png').convert('RGBA');b=a.getbbox();print(b);a=a.crop(b).resize((600,round(600*(b[3]-b[1])/(b[2]-b[0]))),Image.LANCZOS);print(a.size);a.save('/home/claude/wypatrz/site/img/mapa/wyspy/szyld'+('' if JEDNA else '2')+'.webp',quality=90);o=Image.new('RGB',(640,240),(120,190,40));o.paste(a,(20,20),a);o.save('/tmp/m2.png')
