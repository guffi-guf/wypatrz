# trzy gotowe stworki na okno startowe i do wyspy
from playwright.sync_api import sync_playwright
import base64
S='/home/claude/wypatrz/site/';J=''.join(open(S+f).read() for f in('stworek-naklejki.js','stworek-rys.js'))
with sync_playwright() as q:
    b=q.chromium.launch(args=['--no-sandbox']);g=b.new_page();g.set_content('<body><script>'+J+'</script>')
    for i,u in enumerate(([1,2,0],[0,0,3],[2,1,2])):
        d=g.evaluate("""u=>{const K=u.map((n,c)=>StwRys.narysuj(StwRys.PRZ[c][n],c)),Z=StwRys.zloz(K),c=StwRys.plotno(380,760),x=c.getContext('2d');x.imageSmoothingQuality='high';StwRys.stwor(x,Z,190,752,Math.min(744,376*Z.h/Z.w),0,0);
          const q=x.getImageData(0,0,380,760).data;let a=380,b=0,t=760,d=0;for(let y=0;y<760;y++)for(let X=0;X<380;X++)if(q[(y*380+X)*4+3]>8){a=Math.min(a,X);b=Math.max(b,X);t=Math.min(t,y);d=Math.max(d,y)}const o=StwRys.plotno(b-a+5,d-t+5);o.getContext('2d').drawImage(c,2-a,2-t);return o.toDataURL('image/webp',.88)}""",u)
        open(S+f'img/stworek/s{i}.webp','wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
