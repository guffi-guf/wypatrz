import sys;sys.path[:0]=['/home/claude/wieza','/home/claude/puzzle','/home/claude/kroliki','/home/claude/tratwa','/home/claude/mapa/tratwa']
import tr,bl,math
from bil import *
nic=lambda *a,**k:None
for n in('lis','zaba','mis'):setattr(tr,n,nic)
tr.tratwa();E2=math.radians(27)
bil('b_mis_ma.png',(0,2.55,.52),2.05,el=0,roz=1.12);bil('b_lis_ma.png',(-1.64,2.45,.52),2.15,el=0,rz=-.05,roz=1.12);bil('b_zaba_ma.png',(1.64,2.45,.50),2.05,el=0,rz=.05,lustro=True,roz=1.12)
k=float(sys.argv[1]);bl.ujecie('../../mapa/tratwa/'+('tr_p.png' if k<1 else 'tratwa3d.png'),(0,.0,2.20),int(1240*k),int(1560*k),200*k,40,E2)
