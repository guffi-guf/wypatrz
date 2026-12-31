import sys;sys.path[:0]=['/home/claude/wieza','/home/claude/puzzle','/home/claude/kroliki']
import swiat
from swiat import *
from bil import *
ST_=swiat.ST;nic=lambda *a,**k:None
for n in('lis','jez','gogle','cialo_lis','cialo_jez','szalik'):setattr(ST_,n,nic)
k=float(sys.argv[1]);reset();ST_.statek(.62);E5=math.radians(5)
bil('b_lis_gogma.png',(-.70,.18,.62),3.05,el=E5,rz=.06);bil('b_jez_st.png',(.72,-.40,.55),2.62,el=E5,rz=-.07)
swiatla(.9);swiatlo('AREA',(7,3,4),(0,0,1),700,'#ffb070',4);ujecie('statek_p.png' if k<1 else 'statek.png',(-.05,0,1.75),int(760*k),int(820*k),108*k,40,E5)
