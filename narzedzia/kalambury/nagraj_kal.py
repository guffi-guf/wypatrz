"""Nagrania do Kalambur (gosia): 324 hasła (nazwa pliku = numer obrazka z img/kal) i zdania. Sprawdzone rozpoznawaniem mowy."""
import os,sys;os.chdir('/home/claude/glos');sys.path.insert(0,'.')
q=open('nagraj_quiz.py').read();exec(compile(q[:q.index("if __name__==")],'q','exec'))
OK='/home/claude/wypatrz/site/audio/kal/';os.makedirs(OK,exist_ok=True)
H=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('/home/claude/wypatrz/server/kalambury-hasla.js').map(w=>[w[0],w[1]])))"]))
Z.update({'taco':'tako','rugby':'ragbi'})
T={re.search(r'(\d+)\.webp',p)[1]:w[0].upper()+w[1:]+'.' for w,p in H};assert len(T)==len(H)
Zd=dict(rysujesz='Teraz rysujesz Ty! Wybierz obrazek.',zgaduj='Co to jest? Zgaduj!',rysuj='Rysuj!',zle='To nie to!',blisko='Blisko! Próbuj dalej!',brawo='Brawo! Zgadłeś!',haslo='Rysunek przedstawia:',koniec='Koniec gry!',wygrana='Koniec gry! Wygrana jest Twoja! Brawo!',dziesiec='Jeszcze dziesięć sekund!')
Zd['brawo']='Brawo! To jest to!';Zd['haslo']='To był ten obrazek:'
# ciche początki (ś, ch, h, sz, r) są słabsze od progu, więc zostawiamy więcej miejsca przed słowem
def po_pauzie(x,sr):
    n=int(.01*sr);e=np.sqrt(np.convolve(x.astype(float)**2,np.ones(n)/n,'same'))[::n];c=e<.012;k=np.where(~c)[0];i,b=k[0],k[-1];naj=(0,0)
    while i<b:
        if c[i]:
            j=i
            while c[j]:j+=1
            naj=max(naj,(j-i,j));i=j
        else:i+=1
    return x[max(0,(naj[1]-min(12,naj[0]-3))*n):] if naj[0]>=7 else None
def obrob(x,sr):
    i=np.where(np.abs(x)>.012)[0];x=x[max(0,i[0]-int(.1*sr)):i[-1]+int(.12*sr)].astype(float);n=int(.02*sr);r=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same'));g=.15/np.sqrt((x[r>.02]**2).mean());y=x*g;y=np.where(np.abs(y)>.7,np.sign(y)*(.7+.25*np.tanh((np.abs(y)-.7)/.25)),y);k=int(.012*sr);y[:k]*=np.linspace(0,1,k);y[-k*2:]*=np.linspace(1,0,k*2);return y
v=silnik('gosia');S=[]
for k,t0 in [*Zd.items(),*T.items()]:
    if os.path.exists(OK+k+'.mp3'):continue
    t=wym(t0);t=t[0].upper()+t[1:];ORY[t]=t0;naj=None
    for nos,w,ns in(KR if k in T and len(t.split())<4 else DL):
        x,sr=mow(v,nos+t,w,ns,.6)
        if nos:x=po_pauzie(x,sr)
        if x is None:continue
        y=obrob(x,sr)
        if not np.isfinite(y).all():continue
        h=slysz(y,sr);z=ocen(t,h)
        if naj is None or z>naj[0]:naj=(z,y,h)
        if z>=.92:break
    z,y,h=naj;sf.write('/tmp/kn.wav',y,sr);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/kn.wav','-ar','22050','-ac','1','-c:a','libmp3lame','-b:a','40k','-map_metadata','-1',OK+k+'.mp3'],check=True)
    print(k,round(z,2),round(len(y)/sr,1),t,'|',h,flush=True)
    if z<.75:S.append((k,t,h))
print('SŁABE',S)
