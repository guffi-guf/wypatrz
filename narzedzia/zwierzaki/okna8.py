import sys;sys.path[:0]=['/home/claude/wieza','/home/claude/puzzle','/home/claude/kroliki']
import bl
from bil import *
nic=lambda *a,**k:None
for n in('lis','jez','glowa','zaba','ryba','krab','mis','gogle'):setattr(bl,n,nic)
def okno(i):
    bl.pietro(i,True);y=-bl.DP/2
    if i==0:bil('b_lis_st.png',(0,y-.13,.29),.98,el=0)
    if i==1:bil('b_jez_st.png',(0,y-.13,.29),1.0,el=0)
    if i==2:bil('n_osmio.png',(0,y-.14,.72),.80,kot=(.5,.52))
    if i==3:bil('b_zaba_st.png',(0,y-.13,.29),1.0,el=0)
    if i==4:bil('n_ryba.png',(.0,y-.16,.72),.74,kot=(.5,.5))
    if i==5:bil('n_krab.png',(0,y-.20,.33),.92)
    if i==6:bil('b_mis_ma.png',(0,y-.13,.29),1.0,el=0)
    if i==7:bil('b_lis_gogle.png',(0,y-.13,.29),.98,el=0)
if __name__=='__main__':
    for a in sys.argv[1:]:i=int(a);okno(i);bl.ujecie(f'b_{i}_1.png',(0,-bl.DP/2,bl.H/2),520,520,208)
