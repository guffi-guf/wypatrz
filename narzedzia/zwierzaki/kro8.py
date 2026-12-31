from pozy7 import *
import os
O='gry/'; os.makedirs(O,exist_ok=True)
M={'bialy':None,'szary':dict(biel='#a9b3c6',lata='#6f7a92',chu='#e8475f',kam='#3f5f9a'),'braz':dict(biel='#a8683a',lata='#7a4524',chu='#4fb03a',kam='#2f7f8f'),'zloty':dict(biel='#ffc83a',lata='#f09a1c',chu='#ffffff',kam='#c9472f'),'gar':dict(biel='#8d7a6a',lata='#5f4d40',chu='#ffb52e',kam='#2f8fd0')}
def kroliki():
    with Sc('krolik',dod={'bum':'bum_krolik.png'},strona='pozy8.html') as s:
        Z=dict(w=420,h=500,x0=203,y0=628,skala=600,clip='idle',el=.10,yaw=0)
        N=dict(Z,rece=[[.75,-.45,.75],[.15,.55,1],[-1,.30,.35],[-.75,.95,.3]]); B=dict(Z,klap=1,mina='bum',rece=[[1,.35,.3],[.8,.9,.3],[-1,.35,.3],[-.8,.9,.3]])
        for k,m in M.items():
            d={'masc':m} if m else {}; rek=[dict(n='marchewka',k=9,x=.035,y=.075,z=.10,w=.20,obr=.12)]
            n=dict(N,**d,rek=rek)
            if k=='gar': n.update(klap=1,rek=rek+[dict(n='garnek',x=.015,y=.795,z=.30,w=.40,obr=-.03)])
            s.r(**n)[0].save(O+k+'_norm.png'); s.r(**dict(B,**d))[0].save(O+k+'_bum.png')
def jez():
    with Sc('jez',strona='pozy8.html',rek=('slonecznik',)) as s:
        Z=dict(w=420,h=500,x0=192,y0=622,skala=585,clip='idle',el=.10,yaw=0)
        s.r(**dict(Z,rece=[[.75,-.35,.75],[.25,.55,1],[-1,.30,.35],[-.75,.95,.3]],rek=[dict(n='slonecznik',k=9,x=.045,y=.05,z=.10,w=.23,obr=-.06)]))[0].save(O+'kr_jez.png')
        T=dict(w=220,h=220,x0=110,y0=197,skala=177,el=.26,clip='walk')
        for k in range(4):
            for n,y in(('bok',1.25),('przod',0),('tyl',3.1416)): s.r(**dict(T,yaw=y,u=k/4))[0].save(O+f'j_{n}_{k}.png')
        s.r(**dict(w=420,h=400,x0=210,y0=388,skala=375,el=.10,clip='idle',yaw=0,rece=[[.8,-.7,.4],[.5,-.7,.6],[-1,.30,.35],[-.75,.95,.3]]))[0].save(O+'lab_jez.png')
def misiek():
    with Sc('mis',strona='pozy8.html',rek=('bomba','bomba_cz')) as s:
        NO=[[.55,.02,1],[.42,-.10,1],[-.55,.02,1],[-.42,-.10,1],[.25,1,.35],[-.25,1,.35]]
        Z=dict(w=580,h=640,x0=290,y0=618,skala=675,clip='idle',el=.10,yaw=0,nogi=NO)
        H=[[.35,-.5,1],[-.55,-.10,.9],[-.35,-.5,1],[.55,-.10,.9]]
        for n,m,b in(('norm','','bomba'),('strach','oj','bomba_cz')):
            o=dict(Z,rece=H,rek=[dict(n=b,x=0,y=.205,z=.36,w=.36)]); o.update({'mina':m} if m else {}); s.r(**o)[0].save(O+f'mis_{n}.png')
        s.r(**dict(Z,sadza=1,rece=[[1,.25,.3],[.8,.9,.3],[-1,.25,.3],[-.8,.9,.3]]))[0].save(O+'mis_bum.png')
def podglad(L,f,kol=6,sk=1.,tlo=(110,190,90)):
    I=[Image.open(O+n+'.png') for n in L]; w=max(i.width for i in I); h=max(i.height for i in I); R=Image.new('RGB',(w*kol,h*(-(-len(I)//kol))),tlo)
    for i,a in enumerate(I): R.paste(a,(i%kol*w,i//kol*h),a)
    R.resize((int(R.width*sk),int(R.height*sk)),Image.LANCZOS).save(f)
if __name__=='__main__':
    for a in sys.argv[1:]: globals()[a]()
