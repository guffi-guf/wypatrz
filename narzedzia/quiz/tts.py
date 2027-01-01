from piper import PiperVoice,SynthesisConfig
import numpy as np,soundfile as sf
def silnik(m):d=f'/home/claude/glos/v_{m}/pl_PL-{m}-medium.onnx';return PiperVoice.load(d)
def mow(v,t,wolno=1.05,ns=.6,nw=.7):
    c=list(v.synthesize(t,syn_config=SynthesisConfig(length_scale=wolno,noise_scale=ns,noise_w_scale=nw)));return np.concatenate([x.audio_float_array for x in c]),c[0].sample_rate
if __name__=='__main__':
    for m in('gosia','darkman','mc_speech'):
        v=silnik(m)
        for i,z in enumerate(('Zaszczekaj głośno jak pies!','Udawaj, że lody kapią ci na brzuch!','Idź na palcach jak złodziej ciasteczek!')):x,sr=mow(v,z);sf.write(f'p_{m}_{i}.wav',x,sr);print(m,i,round(len(x)/sr,2),'s szczyt',round(float(np.abs(x).max()),2),'rms',round(float(np.sqrt((x**2).mean())),3))
