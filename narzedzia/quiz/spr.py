"""Nagrywa wszystkie zadania i sprawdza je rozpoznawaniem mowy: czy z nagrania da się odczytać to samo zdanie."""
import json,re,sys,subprocess,os,difflib,warnings;warnings.filterwarnings('ignore')
import numpy as np,soundfile as sf,sherpa_onnx
from tts import silnik,mow
from scipy.signal import resample_poly
import scipy.ndimage as N
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder='w/small-encoder.int8.onnx',decoder='w/small-decoder.int8.onnx',tokens='w/small-tokens.txt',language='pl',task='transcribe',num_threads=4)
nor=lambda s:re.sub(r'[^a-ząćęłńóśźż0-9 ]','',s.lower().replace('-',' ')).split()
def slysz(x,sr):
    y=resample_poly(x,320,441) if sr==22050 else x;y=np.r_[np.zeros(4800),y,np.zeros(8000)].astype('float32');s=R.create_stream();s.accept_waveform(16000,y);R.decode_stream(s);return s.result.text.strip()
def zgod(a,b):a,b=''.join(nor(a)),''.join(nor(b));return difflib.SequenceMatcher(None,a,b).ratio()
if __name__=='__main__':
    Z=json.load(open('zadania.json'));m=sys.argv[1];v=silnik(m);W=[]
    for i in(range(len(Z)) if len(sys.argv)<3 else range(0,len(Z),int(sys.argv[2]))):x,sr=mow(v,Z[i]);t=slysz(x,sr);W.append((zgod(Z[i],t),i,Z[i],t))
    print(m,'średnio',round(np.mean([w[0] for w in W]),3),'poniżej 0.9:',sum(w[0]<.9 for w in W),'z',len(W))
    for w in sorted(W)[:14]:print(round(w[0],2),w[1],w[2],'→',w[3])
