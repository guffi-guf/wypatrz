import sys;sys.path.insert(0,'/home/claude/wypatrz/narzedzia/mapa5')
import bez;from PIL import Image
bez.F['druga']='/home/claude/mapa/lustro/druga_duza.png';n='druga';a=bez.zrob(n);x,y,w,h=map(int,bez.tabl(bez.zrob('labirynt')));C,TX,TY,TW=720,360,548,470;k=TW/w
g=a.resize((round(a.width*k),round(a.height*k)),Image.LANCZOS);p=Image.new('RGBA',(C,C));p.paste(g,(round(TX-(x+w/2)*k),round(TY-(y+h/2)*k)));p.save('druga_bez.png');p.save('/home/claude/wypatrz/site/img/mapa/bez/druga.webp',quality=88,method=6);print(p.getbbox())
q=Image.open('/home/claude/wypatrz/site/img/mapa/bez/polacz.webp').convert('RGBA');o=Image.new('RGB',(2180,730),(236,205,140));o.paste(p,(0,0),p);o.paste(q,(730,0),q);d=Image.open('druga_duza.png');d.thumbnail((720,720));o.paste(d,(1460,0),d);o.save('/tmp/w.png')
