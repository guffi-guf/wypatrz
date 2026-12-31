import http.server,threading,base64,io,sys,json,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/higgs/podglad',**k)
    def log_message(s,*a): pass
def ob(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
def zm(im,w,h):
    a=np.asarray(im).astype('f4')/255; a[...,:3]*=a[...,3:]; ch=[Image.fromarray(a[...,i]).resize((w,h),Image.LANCZOS) for i in range(4)]
    a=np.stack([np.asarray(c) for c in ch],-1).clip(0,1); al=a[...,3:]; a[...,:3]=np.where(al>1e-4,a[...,:3]/np.maximum(al,1e-4),0).clip(0,1); return Image.fromarray((a*255+.5).astype('u1'),'RGBA')
class Sc:
    def __enter__(s):
        s.s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=s.s.serve_forever,daemon=True).start(); s.p=sync_playwright().start()
        s.b=s.p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); g=s.g=s.b.new_page(); g.on('pageerror',lambda e:print('BLAD',e)); g.on('console',lambda m:print('K',m.text[:400]) if m.type=='error' else None)
        g.route('**/three@0.147.0/**',lambda r:r.fulfill(path='/tmp/tri/node_modules/three/'+r.request.url.split('three@0.147.0/')[1],content_type='text/javascript'))
        g.goto(f'http://127.0.0.1:{s.s.server_port}/pozy.html'); print(g.evaluate('gotowe')); return s
    def __exit__(s,*a): s.b.close(); s.p.stop()
    def r(s,**o): d=s.g.evaluate('o=>poza(o)',o); return zm(ob(d['png']),o['w'],o['h']),d['g']
S=312; UP=[[.75,1,.1],[.5,1,.15],[-.75,1,.1],[-.5,1,.15]]; PRZOD=[[.7,.15,.9],[.3,.1,1],[-.7,.15,.9],[-.3,.1,1]]
W=dict(w=288,h=256,x0=144,y0=208.6,skala=S,czesc='cialo',yaw=1.05,el=.13)
BIEG=[dict(W,clip='run',u=k/8) for k in range(8)]
POZY=BIEG+[dict(W,clip='run',u=.0,air=.09,rece=[[.7,.55,.6],[.5,.8,.6],[-.7,.55,.6],[-.5,.8,.6]]),
 dict(W,clip='run',u=.12,pitch=.62,rece=PRZOD,air=.03),
 dict(W,clip='idle',pitch=1.42,rece=PRZOD,nogi=[[.15,.12,-1],[.1,.55,-1],[-.15,.02,-1],[-.1,.3,-1],[.0,.9,-.3],[0,.6,-.6]]),
 dict(W,clip='idle',pitch=-.12,yaw=.85,nogi=[[.38,.0,1],[.3,-.12,1],[-.38,.0,1],[-.3,-.12,1],[.2,1,.35],[-.2,1,.35]],rece=[[.6,-.8,-.2],[.4,-1,.1],[-.6,-.8,-.2],[-.4,-1,.1]]),
 dict(W,clip='run',u=.3,pitch=.22),
 dict(W,clip='idle',yaw=0,rece=UP),
 dict(W,clip='jump',u=.38,yaw=0,rece=[[.8,1,.1],[.7,1,.15],[-.8,1,.1],[-.7,1,.15]],air=.05,nogi=[[.45,-.8,.45],[.35,-1,-.2],[-.45,-.8,.45],[-.35,-1,-.2]])]
GL=dict(w=240,h=288,x0=120,y0=183.5,skala=S/.8,czesc='glowa',clip='idle',el=.10)
if __name__=='__main__':
    with Sc() as s:
        A=Image.new('RGBA',(1440,1056)); gl=[]
        for k,o in enumerate(POZY): im,g=s.r(**o); gl.append([round(x,1) for x in g]); A.paste(im,(k%5*288,k//5*256))
        for i,o in enumerate((dict(GL,yaw=.62),dict(GL,yaw=.62,mina='oj'),dict(GL,yaw=0))): im,g=s.r(**o); A.paste(im,(i*240,768))
        A.save('poz_wys.png'); json.dump(gl,open('poz_gl.json','w')); print(gl)
        L=Image.new('RGBA',(1200,440)); Z=dict(w=300,h=440,x0=150,y0=384,skala=S,el=.10,yaw=0)
        for i,o in enumerate((dict(Z,clip='idle'),dict(Z,clip='jump',u=.38,air=.06,rece=[[1,.25,.2],[1,.35,.2],[-1,.25,.2],[-1,.35,.2]],nogi=[[.45,-.8,.45],[.35,-1,-.2],[-.45,-.8,.45],[-.35,-1,-.2]]),
            dict(Z,clip='idle',mina='oj',air=.03,roll=-.10,rece=[[1,.45,.2],[.8,.9,.2],[-1,.45,.2],[-.8,.9,.2]],nogi=[None,None,[-.5,-.5,.7],[-.3,-1,-.1]]),dict(Z,clip='idle',rece=UP))): im,g=s.r(**o); L.paste(im,(i*300,0))
        L.save('poz_law.png')
        B=dict(w=300,h=300,x0=150,y0=205,skala=455,czesc='glowa',clip='idle',el=.06); s.r(**dict(B,yaw=0))[0].save('g_rad.png'); s.r(**dict(B,yaw=0,mina='oj'))[0].save('g_oj.png'); s.r(**dict(B,yaw=0,mina='mrug'))[0].save('g_mrug.png')
    W_=Image.new('RGB',(1440,1056+440+300),(120,190,120)); W_.paste(A,(0,0),A); W_.paste(L,(0,1056),L)
    for i,n in enumerate(('rad','oj','mrug')): m=Image.open(f'g_{n}.png'); W_.paste(m,(i*320,1496),m)
    W_.save('nowy.png')
    # podglad zlozony jak w grze: cialo i glowa w miejscu z GL
    P=Image.new('RGB',(1440,3*330),(222,190,140)); H=[A.crop((i*240,768,i*240+240,1056)).resize((192,230),Image.LANCZOS) for i in range(3)]
    for k in range(15):
        x,y=k%5*288,k//5*330+70; c=A.crop((k%5*288,k//5*256,k%5*288+288,k//5*256+256)); P.paste(c,(x,y),c); m=2 if k>12 else 1 if k in(9,10,11) else 0; h=H[m]
        if k==10: h=h.rotate(-38,expand=True,resample=Image.BICUBIC)
        q=(int(x+gl[k][0]-96-(h.width-192)/2),int(y+gl[k][1]-183.5*.8-(h.height-230)/2)); P.paste(h,q,h)
    P.save('zloz.png')
