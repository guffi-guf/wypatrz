import base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
f=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']);g=b.new_page();g.on('pageerror',lambda e:print('BLAD',e));g.goto('file:///home/claude/labirynt/trojd/zas/tex.html')
    z=f(g.evaluate("rob('zywoplot',1024,1024)")).convert('RGB').resize((512,512),Image.LANCZOS);z.save('zywoplot.webp',quality=82,method=6)
    k=f(g.evaluate("rob('kepka',512,512)")).convert('RGBA').resize((256,256),Image.LANCZOS);k.save('kepka.webp',quality=86,method=6)
    f(g.evaluate("piasek()")).convert('RGB').save('piasek.webp',quality=80,method=6);f(g.evaluate("deska()")).convert('RGB').save('deska.webp',quality=82,method=6);b.close()
R=Image.new('RGB',(1500,760),(200,220,240))
for i in range(2):
    for j in range(2): R.paste(z.resize((360,360)),(i*360,j*360))
R.paste(k.resize((360,360)),(740,0),k.resize((360,360)));R.paste(Image.open('piasek.webp').resize((360,360)),(1120,0));R.paste(Image.open('deska.webp').resize((360,360)),(740,380));R.save('/tmp/tex.png')
