# dodatkowe podejścia do haseł, które wyszły najmniej wyraźnie
import sys
t=open('/home/claude/glos/nagraj_kal.py').read();i=t.index("for k,t0 in [*Zd");exec(compile(t[:i],'k','exec'))
NOS=['To jest, ','Odpowiedź, ','No więc tak. ','Obrazek, ','A teraz, ']
for k in '038 046 052 085 091 130 153 156 227 254 276 280'.split():
    w0=T[k];naj=None
    for a in range(18):
        x,sr=mow(v,NOS[a%5]+w0,1.1+.06*(a%6),[.3,.45,.6][a%3],.6);x=po_pauzie(x,sr)
        if x is None:continue
        y=obrob(x,sr)
        if not np.isfinite(y).all():continue
        h=slysz(y,sr);z=ocen(w0,h)
        if naj is None or z>naj[0]:naj=(z,y,h)
        if z>=.95:break
    z,y,h=naj;print(k,w0,round(z,2),h,a,flush=True)
    if z>=.75:sf.write('/tmp/kn.wav',y,sr);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/kn.wav','-ar','22050','-ac','1','-c:a','libmp3lame','-b:a','40k','-map_metadata','-1',OK+k+'.mp3'],check=True)
