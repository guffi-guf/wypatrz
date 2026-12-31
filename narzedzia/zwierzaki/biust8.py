from kro8 import *
SP=[[.8,-.95,.35],[.55,-.7,.75],[-.8,-.95,.35],[-.55,-.7,.75]]; MA=[[.8,-.95,.35],[.55,-.7,.75],[-1,.25,.35],[-.70,1,.3]]; OBIE=[[1,.25,.35],[.70,1,.3],[-1,.25,.35],[-.70,1,.3]]
if __name__=='__main__':
    for z in('lis','jez','zaba','mis'):
        with Sc(z,strona='pozy8.html') as s:
            Z=dict(w=900,h=800,x0=450,y0=990,skala=900,clip='idle',el=.10)
            for n,r in(('st',SP),('ma',MA),('ob',OBIE)): s.r(**dict(Z,yaw=0,rece=r))[0].save(O+f'b_{z}_{n}.png')
            a=s.r(w=900,h=900,x0=450,y0=520,skala=1100,czesc='glowa',clip='idle',el=.06,yaw=0,nad=1)[0]; a.crop(a.getbbox()).save(O+f'glowa_{z}.png')
    podglad([f'b_{z}_{n}' for n in('st','ma') for z in('lis','jez','zaba','mis')],'/tmp/p4.png',4,.45)
