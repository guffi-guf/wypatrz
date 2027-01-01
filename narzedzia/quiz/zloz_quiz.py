"""Składa kawałki w audio/quiz/<nr>.mp3 i site/quiz-glos.js; zdania wspólne jako osobne pliki."""
import sys,warnings;warnings.filterwarnings('ignore')
import numpy as np,soundfile as sf,subprocess,os,re,hashlib,json
src=open('nagraj_quiz.py').read();exec(compile(src[:src.index("def obrob(")].replace('from spr import *',''),'q','exec'))
SR=22050;C=SR/100
def kaw(t):x,sr=sf.read(plik(t)+'.wav');assert sr==SR;n=int(np.ceil(len(x)/C));y=np.zeros(round(n*C));y[:len(x)]=x[:len(y)];return n,y
def zap(k,x):sf.write('/tmp/zq.wav',x,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/zq.wav','-ac','1','-c:a','libmp3lame','-b:a','32k','-map_metadata','-1',O+k+'.mp3'],check=True)
cz=lambda s:np.zeros(round(s*SR))
L=[];brak=0
for i,r in enumerate(Q):
    T=[zdanie(t,0) for t in r]
    if not all(os.path.exists(plik(t)+'.wav') for t in T):brak+=1;L.append([1,1,1,1]);continue
    K=[kaw(t) for t in T];L.append([k[0] for k in K]);x=[cz(.1)]
    for n,y in K:x+=[y,cz(.3)]
    zap(str(i+1),np.concatenate(x))
for k,t in WSP.items():
    if os.path.exists(plik(t)+'.wav'):zap(k,np.r_[cz(.03),kaw(t)[1],cz(.05)])
    else:brak+=1
open('/home/claude/wypatrz/site/quiz-glos.js','w').write('/* długości kawałków w audio/quiz/<numer>.mp3 w setnych sekundy: pytanie i trzy odpowiedzi w kolejności z quiz.js. Plik robi narzedzia/quiz/zloz_quiz.py */\nwindow.QGLOS='+json.dumps(L,separators=(',',':'))+';\n// pytania tylko dla dorosłych: numer nagrania; odpowiedzi są w nim alfabetycznie\nwindow.QGLOSD='+json.dumps({r[0]:301+i for i,r in enumerate(DOR)},ensure_ascii=False,separators=(',',':'))+';\n')
print('pytań',len(Q),'brakuje',brak,'plików',len(os.listdir(O)))
