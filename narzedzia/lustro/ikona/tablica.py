import sys;sys.path.insert(0,'/home/claude/testy')
from lus import *
with sync_playwright() as p:
    b,g=start(p,390,844,5,"localStorage.setItem('wypatrz.lustroW','\"sredni\"');");g.evaluate("document.querySelector('#luA [data-n=\"050\"]').click()");g.wait_for_function("Lustro.faza==='rys'");g.wait_for_timeout(400)
    d=g.evaluate("()=>{const b=document.querySelector('#luC').getBoundingClientRect(),u=Lustro.u;return{pk:Lustro.o.pk,x:b.left+u.W/2,y:b.top+u.y,s:u.s}}");L=[l for l in ciagi(d['pk']) if max(x for x,_ in l)>330 or min(y for _,y in l)<120];L.sort(key=lambda l:min(y for _,y in l))
    for l in L:
        P=[(d['x']+x*d['s'],d['y']+y*d['s']) for x,y in l];g.mouse.move(*P[0]);g.mouse.down()
        for q in P[1:]:g.mouse.move(*q,steps=2)
        g.mouse.up()
    g.wait_for_timeout(2000);g.add_style_tag(content="html,body,#lus,#luG{background:none!important}body>*:not(#lus){display:none!important}#luP{box-shadow:inset 0 0 0 3px #e9b877,inset 0 0 0 9px rgba(90,45,10,.25)!important}#luK,#luR{display:none}");r=g.evaluate("()=>{const r=document.querySelector('#luP').getBoundingClientRect();return[r.left,r.top,r.width,r.height]}")
    g.screenshot(path='tablica.png',omit_background=True,clip={'x':r[0]-10,'y':r[1]-14,'width':r[2]+20,'height':r[3]+28});b.close()
from PIL import Image
a=Image.open('tablica.png');print(a.size,a.mode,a.getbbox())
