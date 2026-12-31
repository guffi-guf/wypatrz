import http.server,threading,functools,base64,io,sys,time
from PIL import Image
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/higgs/podglad')
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/higgs/podglad',**k)
    def log_message(s,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8124),Q); threading.Thread(target=s.serve_forever,daemon=True).start()
PLAN=[('stoi',24),('macha',30),('hop',26)]; W,Hh=250,330; proba=len(sys.argv)>1
def ob(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
def zm(im,w,h):  # skalowanie z przemnozona alfa
    import numpy as np
    a=np.asarray(im).astype('f4')/255; a[...,:3]*=a[...,3:]; ch=[Image.fromarray(a[...,i]).resize((w,h),Image.LANCZOS) for i in range(4)]
    a=np.stack([np.asarray(c) for c in ch],-1).clip(0,1); al=a[...,3:]; a[...,:3]=np.where(al>1e-4,a[...,:3]/np.maximum(al,1e-4),0).clip(0,1); return Image.fromarray((a*255+.5).astype('u1'),'RGBA')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); g=b.new_page(viewport={'width':1000,'height':1320}); g.on('pageerror',lambda e:print('BLAD',e))
    g.route('**/three@0.147.0/**',lambda r:r.fulfill(path='/tmp/tri/node_modules/three/'+r.request.url.split('three@0.147.0/')[1],content_type='text/javascript'))
    g.goto('http://127.0.0.1:8124/klatki.html'); g.evaluate('gotowe')
    wys=ob(g.evaluate('wysepka()')); wys.save('klatki/wysepka.png'); t=time.time()
    kl=[]
    for n,ile in PLAN:
        for i in (range(0,ile,ile//4) if proba else range(ile)):
            im=ob(g.evaluate('([n,u])=>klatka(n,u)',[n,i/(ile-1) if n=='hop' else i/ile])); kl.append((n,i,zm(im,W,Hh)))
    print(len(kl),round(time.time()-t),'s'); b.close()
if proba:
    A=Image.new('RGB',(W*7,Hh*2),(4,176,216)); d=zm(wys,W,Hh)
    for k,(n,i,im) in enumerate(kl[:14]): x,y=k%7*W,k//7*Hh; A.paste(d,(x,y),d); A.paste(im,(x,y),im)
    A.save('klatki/proba.png')
else:
    import pickle; pickle.dump([(n,i,im.tobytes()) for n,i,im in kl],open('klatki/kl.pkl','wb')); ark=Image.new('RGBA',(W*10,Hh*8))
    for k,(n,i,im) in enumerate(kl): ark.paste(im,(k%10*W,k//10*Hh))
    ark.save('klatki/arkusz.png')
