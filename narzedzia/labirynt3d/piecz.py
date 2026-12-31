# wtapia namalowaną buzię jeżyka w teksturę modelu (bez osobnego shadera w grze)
import sys,io,json,struct,numpy as np
from PIL import Image,ImageFilter
s=open('/home/claude/higgs/z7/ogony.py').read(); exec(s[:s.index('# tryb')])
b,n,j=glb('/home/claude/higgs/z7/jez_p.glb'); p=j['meshes'][0]['primitives'][0]; A=p['attributes']; P,_=acc(b,n,j,A['POSITION']); U,_=acc(b,n,j,A['TEXCOORD_0']); N,_=acc(b,n,j,A['NORMAL']); I,_=acc(b,n,j,p['indices']); I=I.reshape(-1,3)
mt=j['materials'][p['material']]; ti=mt['pbrMetallicRoughness']['baseColorTexture']['index']; im=j['images'][j['textures'][ti]['source']]; v=j['bufferViews'][im['bufferView']]; o=28+n+v.get('byteOffset',0); T=Image.open(io.BytesIO(bytes(b[o:o+v['byteLength']]))).convert('RGB'); print('tekstura',T.size,'trojkaty',len(I),mt.get('normalTexture'))
F=np.asarray(Image.open('/home/claude/higgs/z7/rad_jez.png').convert('RGB')).astype('f4'); M=1024; tx=np.asarray(T.resize((M,M),Image.LANCZOS)).astype('f4').copy(); wag=np.zeros((M,M),'f4'); kol=tx.copy()
cy,hs=.23,.42; fc=np.array((775,896.)); fr=np.array((400,310.)); C0=.0067; R0=.332
def ss(a,b_,x): t=np.clip((x-a)/(b_-a),0,1); return t*t*(3-2*t)
for t in I:
    q=P[t]; 
    if q[:,0].max()<C0 or N[t][:,0].mean()<-.2: continue
    uv=U[t]*M; lo=np.floor(uv.min(0)-2).astype(int); hi=np.ceil(uv.max(0)+2).astype(int)
    if (hi-lo).max()>400: continue
    x,y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1)); a,c,d=uv; D=(c[1]-d[1])*(a[0]-d[0])+(d[0]-c[0])*(a[1]-d[1])
    if abs(D)<1e-6: continue
    X,Y=x+.5,y+.5; l1=((c[1]-d[1])*(X-d[0])+(d[0]-c[0])*(Y-d[1]))/D; l2=((d[1]-a[1])*(X-d[0])+(a[0]-d[0])*(Y-d[1]))/D; l3=1-l1-l2; e=-1.6/np.sqrt(abs(D)); m=(l1>e)&(l2>e)&(l3>e)
    if not m.any(): continue
    pt=l1[m][:,None]*q[0]+l2[m][:,None]*q[1]+l3[m][:,None]*q[2]; w0=np.stack([(-pt[:,2]+hs)/(2*hs),1-(pt[:,1]-(cy-hs))/(2*hs)],1)*1536
    dd=np.hypot(*((w0-fc)/fr).T); w=(1-ss(.80,1.,dd))*ss(C0,C0+.27*R0,pt[:,0]); xi=x[m]%M; yi=y[m]%M
    g=w>wag[yi,xi]; 
    if not g.any(): continue
    f0=np.clip(w0[g],0,1534); ix=f0.astype(int); fx=(f0-ix); c_=(F[ix[:,1],ix[:,0]]*((1-fx[:,0])*(1-fx[:,1]))[:,None]+F[ix[:,1],ix[:,0]+1]*(fx[:,0]*(1-fx[:,1]))[:,None]+F[ix[:,1]+1,ix[:,0]]*((1-fx[:,0])*fx[:,1])[:,None]+F[ix[:,1]+1,ix[:,0]+1]*(fx[:,0]*fx[:,1])[:,None])
    kol[yi[g],xi[g]]=c_; wag[yi[g],xi[g]]=w[g]
out=tx*(1-wag[...,None])+kol*wag[...,None]
# jasne podeszwy zamiast czarnych
lum=out@np.array((.3,.6,.1)); 
niskie=np.zeros((M,M),bool)
for t in I:
    if P[t][:,1].max()>-.44: continue
    uv=U[t]*M; lo=np.floor(uv.min(0)-1).astype(int); hi=np.ceil(uv.max(0)+1).astype(int); niskie[max(0,lo[1]):hi[1]+1,max(0,lo[0]):hi[0]+1]=1
cz=niskie&(lum<92); out[cz]=np.array((199,154,108))*(.8+.2*lum[cz][:,None]/92)
Image.fromarray(out.clip(0,255).astype('u1')).save('jez_tex.png'); print('buzia pikseli',int((wag>.5).sum()),'podeszwy',int(cz.sum()))
# gładkie normalne na twarzy, żeby nierówności siatki nie robiły cieni jak brud
_,no=acc(b,n,j,A['NORMAL']); w0=np.stack([(-P[:,2]+hs)/(2*hs),1-(P[:,1]-(cy-hs))/(2*hs)],1)*1536; dd=np.hypot(*((w0-fc)/fr).T); w=((1-ss(.80,1.,dd))*ss(C0,C0+.27*R0,P[:,0])*.92)[:,None]
e=(P-np.array((C0,.18,-.0015)))/np.array((1.,.80,1.)); e/=np.linalg.norm(e,axis=1,keepdims=True); N2=N*(1-w)+e*w; N2/=np.linalg.norm(N2,axis=1,keepdims=True); N2=N2.astype('<f4'); b[no:no+N2.nbytes]=N2.astype('<f4').tobytes(); open('jez_n.glb','wb').write(b); print('normalne',int((w>.5).sum()))
