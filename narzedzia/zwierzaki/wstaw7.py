import json,os,re
from PIL import Image
R='/home/claude/wypatrz/site/'; B=R+'img/'; f=R+'wyscig.js'; j=open(f).read(); m=re.search(r'const GLZ=\{(krolik:\[\[.*?\]\]).*?\};[^\n]*\n',j); GL=[m.group(1)]
for z in('lis','mis','panda','zaba','kot','pingwin','jez'):
    s0=sum(os.path.getsize(B+p) for p in(f'wyscig/z_{z}.webp',f'lawa/z_{z}.webp',f'bomba/g_{z}_rad.webp',f'bomba/g_{z}_oj.webp'))
    Image.open(z+'_wys.png').save(B+f'wyscig/z_{z}.webp',quality=84,alpha_quality=88,method=6); Image.open(z+'_law.png').save(B+f'lawa/z_{z}.webp',quality=86,alpha_quality=90,method=6)
    for n in('rad','oj'): Image.open(f'{z}_g_{n}.png').save(B+f'bomba/g_{z}_{n}.webp',quality=88,alpha_quality=92,method=6)
    print(z,s0//1024,'->',sum(os.path.getsize(B+p) for p in(f'wyscig/z_{z}.webp',f'lawa/z_{z}.webp',f'bomba/g_{z}_rad.webp',f'bomba/g_{z}_oj.webp'))//1024,'KB')
    GL.append(z+':'+json.dumps(json.load(open(z+'_gl.json')),separators=(',',':')))
j=j[:m.start()]+'const GLZ={'+',\n '.join(GL)+'}; // każdy zwierzak z modelu 3D ma głowę w trochę innych miejscach\n'+j[m.end():]; open(f,'w').write(j)
