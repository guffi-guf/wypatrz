import http.server,threading,base64,io,sys,json,urllib.parse,numpy as np
sys.path.insert(0,'/home/claude/higgs')
from PIL import Image
from pozy import ob,zm,UP,PRZOD
from playwright.sync_api import sync_playwright
D='/home/claude/higgs/z7'
X=dict(cy=.23,hs=.42)
CFG={
'lis':dict(X,szyja=['#c9b79c',.10,.09],f=[768,860,420,330],u=[772,1060,155,88],gy=.19,uszy=.36),
'mis':dict(X,szyja=['#a8713a',.11,.09],f=[786,786,420,365],u=[794,998,155,95],gy=.21,uszy=.42),
'panda':dict(X,szyja=['#c9c6cf',.11,.09],f=[805,750,440,365],u=[830,980,175,102],gy=.21,uszy=.42),
'zaba':dict(X,szyja=['#6fa838',.12,.09],f=[775,640,620,440],u=[779,797,307,154],gy=.19,uszy=.5),
'kot':dict(X,szyja=['#a9a4c4',.10,.09],stopy=['#d98f9f',.22,-.44],f=[724,823,440,350],u=[735,1042,154,92],gy=.19,uszy=.37),
'pingwin':dict(X,szyja=['#c4c4cc',.11,.09],stopy=['#e8801c',.10,-.44],f=[775,786,420,330],gy=.20,uszy=.45),
'krolik':dict(cy=.17,hs=.33,szyja=['#d9c3a5',.10,.09],f=[775,935,445,365],u=[808,1165,175,120],gy=.055,uszy=.14,klap=[[.21,-.12,.94,-.34,1.80]],rek={k:f'rek_{k}.png' for k in('marchewka','garnek','slonecznik','bomba','bomba_cz')}),
'jez':dict(X,szyja=['#b89468',.12,.10],kolce=[.16,.02],stopy=['#c79a6c',.10,-.44],f=[775,896,400,310],u=[775,1068,154,92],gy=.18,uszy=.40,zawsze='rad',S=258)}
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=D,**k)
    def log_message(s,*a): pass
class Sc:
    def __init__(s,z,dod={},rek={},strona='pozy.html',**kw): s.z=z; s.dod=dod; s.rek=rek; s.str=strona; s.kw=kw
    def __enter__(s):
        s.s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=s.s.serve_forever,daemon=True).start(); s.p=sync_playwright().start()
        s.b=s.p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); g=s.g=s.b.new_page(); g.on('pageerror',lambda e:print('BLAD',e)); g.on('console',lambda m:print('K',m.text[:600]) if m.type=='error' else None)
        g.route('**/three@0.147.0/**',lambda r:r.fulfill(path='/tmp/tri/node_modules/three/'+r.request.url.split('three@0.147.0/')[1],content_type='text/javascript'))
        m={'oj':f'oj_{s.z}.png'}; m.update({'rad':'rad_jez.png'} if s.z=='jez' else {}); m.update(s.dod); c=dict(CFG[s.z],glb=s.z+'_p.glb',miny=m,**s.kw); c.setdefault('rek',{k:f'rek_{k}.png' for k in s.rek})
        g.goto(f'http://127.0.0.1:{s.s.server_port}/'+s.str+'#'+urllib.parse.quote(json.dumps(c))); print(s.z,g.evaluate('gotowe')); return s
    def __exit__(s,*a): s.b.close(); s.p.stop()
    def r(s,**o): d=s.g.evaluate('o=>poza(o)',o); return zm(ob(d['png']),o['w'],o['h']),d['g']
def rob(z):
    S=CFG[z].get('S',268); W=dict(w=288,h=256,x0=144,y0=208.6,skala=S,czesc='cialo',yaw=1.05,el=.13)
    P=[dict(W,clip='run',u=k/8) for k in range(8)]+[dict(W,clip='run',u=.0,air=.09,rece=[[.7,.55,.6],[.5,.8,.6],[-.7,.55,.6],[-.5,.8,.6]]),dict(W,clip='run',u=.12,pitch=.62,rece=PRZOD,air=.03),
     dict(W,clip='idle',pitch=1.42,rece=PRZOD,nogi=[[.15,.12,-1],[.1,.55,-1],[-.15,.02,-1],[-.1,.3,-1],[.0,.9,-.3],[0,.6,-.6]]),
     dict(W,clip='idle',pitch=-.12,yaw=.85,nogi=[[.38,.0,1],[.3,-.12,1],[-.38,.0,1],[-.3,-.12,1],[.2,1,.35],[-.2,1,.35]],rece=[[.6,-.8,-.2],[.4,-1,.1],[-.6,-.8,-.2],[-.4,-1,.1]]),
     dict(W,clip='run',u=.3,pitch=.22),dict(W,clip='idle',yaw=0,rece=UP),
     dict(W,clip='jump',u=.38,yaw=0,rece=[[.8,1,.1],[.7,1,.15],[-.8,1,.1],[-.7,1,.15]],air=.05,nogi=[[.45,-.8,.45],[.35,-1,-.2],[-.45,-.8,.45],[-.35,-1,-.2]])]
    G=dict(w=240,h=288,x0=120,y0=183.5,skala=S/.8,czesc='glowa',clip='idle',el=.10)
    with Sc(z) as s:
        A=Image.new('RGBA',(1440,1056)); gl=[]
        for k,o in enumerate(P): im,g=s.r(**o); gl.append([round(x,1) for x in g]); A.paste(im,(k%5*288,k//5*256))
        for i,o in enumerate((dict(G,yaw=.62),dict(G,yaw=.62,mina='oj'),dict(G,yaw=0))): im,g=s.r(**o); A.paste(im,(i*240,768))
        L=Image.new('RGBA',(1200,440)); Z=dict(w=300,h=440,x0=150,y0=384,skala=S,el=.10,yaw=0)
        for i,o in enumerate((dict(Z,clip='idle'),dict(Z,clip='jump',u=.38,air=.06,rece=[[1,.25,.2],[1,.35,.2],[-1,.25,.2],[-1,.35,.2]],nogi=[[.45,-.8,.45],[.35,-1,-.2],[-.45,-.8,.45],[-.35,-1,-.2]]),
            dict(Z,clip='idle',mina='oj',air=.03,roll=-.10,rece=[[1,.45,.2],[.8,.9,.2],[-1,.45,.2],[-.8,.9,.2]],nogi=[None,None,[-.5,-.5,.7],[-.3,-1,-.1]]),dict(Z,clip='idle',rece=UP))): im,g=s.r(**o); L.paste(im,(i*300,0))
        a=s.r(w=900,h=900,x0=450,y0=520,skala=1100,czesc='glowa',clip='idle',el=.06,yaw=0,nad=1)[0]; bb=a.getbbox(); k=min(284/(bb[2]-bb[0]),270/(bb[3]-bb[1])); T=[]
        for m in ('','oj'):
            h=s.r(**dict(w=300,h=300,skala=1100*k,x0=150-((bb[0]+bb[2])/2-450)*k,y0=283-(bb[3]-520)*k,czesc='glowa',clip='idle',el=.06,yaw=0,**({'mina':m} if m else {})))[0]; T.append(h)
    A.save(f'{D}/{z}_wys.png'); L.save(f'{D}/{z}_law.png'); T[0].save(f'{D}/{z}_g_rad.png'); T[1].save(f'{D}/{z}_g_oj.png'); json.dump(gl,open(f'{D}/{z}_gl.json','w'))
    # podgląd jak w grze
    R=Image.new('RGB',(1440+300,3*320),(222,190,140)); H=[A.crop((i*240,768,i*240+240,1056)).resize((192,230),Image.LANCZOS) for i in range(3)]
    for k in range(15):
        x,y=k%5*288,k//5*320+62; c=A.crop((k%5*288,k//5*256,k%5*288+288,k//5*256+256)); R.paste(c,(x,y),c); h=H[2 if k>12 else 1 if k in(9,10,11) else 0]
        if k==10: h=h.rotate(-22,expand=True,resample=Image.BICUBIC)
        q=(int(x+gl[k][0]-96-(h.width-192)/2-(8 if k==10 else 0)),int(y+gl[k][1]-183.5*.8-(h.height-230)/2-(33 if k==10 else 0))); R.paste(h,q,h)
    for i in range(4): m=L.crop((i*300,0,i*300+300,440)).resize((150,220),Image.LANCZOS); R.paste(m,(1440+i%2*150,i//2*220),m)
    for i in range(2): m=T[i].resize((150,150),Image.LANCZOS); R.paste(m,(1440+i*150,520),m)
    R.save(f'{D}/{z}_pod.png')
if __name__=='__main__':
    for z in sys.argv[1:]: rob(z)
