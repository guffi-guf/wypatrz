import json,struct,numpy as np
def glb(f):
    b=bytearray(open(f,'rb').read()); n=struct.unpack('<I',b[12:16])[0]; return b,n,json.loads(b[20:20+n])
def acc(b,n,j,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
    off=28+n+v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(bytes(b[off:off+a['count']*k*np.dtype(dt).itemsize]),dt).reshape(-1,k).copy(),off
# tryb: 'skala' (skala, obrot w gore w stopniach), 'kula' (promien, wysuniecie), 'usun'
CFG={'lis':('skala',.07,(.62,28)),'kot':('skala',.03,(.74,0)),'pingwin':('skala',-.12,(.42,12)),'mis':('kula',-.075,(.062,.030)),'panda':('kula',-.045,(.064,.030)),'zaba':('usun',.0,())}
for z,(t,x0,par) in CFG.items():
    b,n,j=glb(z+'.glb'); p=j['meshes'][0]['primitives'][0]; A=p['attributes']; P,po=acc(b,n,j,A['POSITION']); N,no=acc(b,n,j,A['NORMAL']); U,uo=acc(b,n,j,A['TEXCOORD_0']); J,_=acc(b,n,j,A['JOINTS_0']); W,_=acc(b,n,j,A['WEIGHTS_0']); I,_=acc(b,n,j,p['indices']); I=I.reshape(-1,3)
    # ogon = kawalek siatki za x0 polaczony z czubkiem ogona
    zak={'lis':(-.45,-.20,.16),'kot':(-.42,.16,.26),'pingwin':(-.47,-.29,.15),'mis':(-.40,-.20,.12),'panda':(-.40,-.22,.12),'zaba':(-.42,-.28,.026)}[z]
    m=(P[:,0]<x0)&(P[:,1]>zak[0])&(P[:,1]<zak[1])&(abs(P[:,2])<zak[2])
    key=np.unique(np.round(P*1e5).astype(int),axis=0,return_inverse=True)[1].ravel(); K=key.max()+1; mk=np.zeros(K,bool); mk[key[m]]=1; par_=np.arange(K)
    def f(x):
        while par_[x]!=x: par_[x]=par_[par_[x]]; x=par_[x]
        return x
    for a,c,d in key[I]:
        if mk[a] and mk[c] and mk[d]: par_[f(a)]=f(c); par_[f(c)]=f(d)
    ty=np.where(m)[0][np.argmin(P[m][:,0])]; r=f(key[ty]); m&=np.array([f(k)==r for k in key]); print(z,'ogon',m.sum(),np.round(P[m].min(0),2),np.round(P[m].max(0),2))
    br=m&(P[:,0]>x0-.03); B=P[br].mean(0); B[0]=x0; Q=P.copy()
    if t=='skala':
        s,k=par; k=np.radians(-k); d=P[m]-B; L=(x0-P[m][:,0]); w=np.clip(L/.07,0,1)[:,None]; w=w*w*(3-2*w); R=np.array([[np.cos(k),-np.sin(k),0],[np.sin(k),np.cos(k),0],[0,0,1]])
        Q[m]=B+d*(1-w)+(d@R.T*s)*w; N[m]=N[m]*(1-w)+(N[m]@R.T)*w; N[m]/=np.linalg.norm(N[m],axis=1,keepdims=True)
    else:
        L=np.clip((x0-P[m][:,0])/(x0-P[m][:,0].min()),0,1); xs=np.linspace(0,1,25); srod=np.array([[np.median(P[m][abs(L-q)<.07][:,1]),np.median(P[m][abs(L-q)<.07][:,2])] if (abs(L-q)<.07).any() else [B[1],B[2]] for q in xs]); cy=np.interp(L,xs,srod[:,0]); cz=np.interp(L,xs,srod[:,1]); fi=np.arctan2(P[m][:,2]-cz,P[m][:,1]-cy)
        if t=='kula':
            R,wys=par; th=np.pi*(.22+.78*L); C=np.array([x0-wys,B[1],B[2]]); bump=1+.05*np.sin(fi*5+th*4)*np.sin(th*7); Q[m]=np.stack([C[0]+R*np.cos(th)*bump,C[1]+R*np.sin(th)*np.cos(fi)*bump,C[2]+R*np.sin(th)*np.sin(fi)*bump],1); v=Q[m]-C; N[m]=v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-6)
            tl=m&(P[:,0]<x0-.05)&(P[:,0]>x0-.16) if z=='panda' else m&(P[:,0]<x0-.03); c0=np.where(tl)[0]; U[m]=U[c0[len(c0)//2]]   # jeden kolor futra
        else:
            g=np.where((abs(P[:,2])>.05)&(abs(P[:,2])<.09)&(P[:,1]>-.36)&(P[:,1]<-.26))[0]; g=g[np.argsort(P[g,0])]; print('plecy x',P[g[:3],0]); ob=m|((P[:,0]<x0+.06)&(abs(P[:,2])<.06)&(P[:,1]>-.38)&(P[:,1]<-.27)); U[ob]=U[g[10]]
            Q[m]=np.array([x0+.06,B[1],B[2]])+(P[m]-B)*[0,.02,.02]
    # ogon trzyma się tylko bioder – inaczej ciągną go ręce albo nogi
    _,jo=acc(b,n,j,A['JOINTS_0']); W0,wo=acc(b,n,j,A['WEIGHTS_0']); mx={'uint8':255.,'uint16':65535.}.get(W0.dtype.name,1.); w4=W0/mx; J2=J.copy(); T_=np.clip((x0-P[:,0])/.05,0,1)*m
    for i in np.where(T_>0)[0]:
        k=np.where((J2[i]==0)&(w4[i]>0))[0]; k=k[0] if len(k) else np.argmin(w4[i]); t0=T_[i]; o0=w4[i,k] if J2[i,k]==0 else 0; w4[i]*=(1-t0); w4[i,k]=o0*(1-t0)+t0; J2[i,k]=0; w4[i]/=w4[i].sum()
    b[jo:jo+J2.nbytes]=J2.tobytes(); W1=(np.round(w4*mx) if mx>1 else w4).astype(W0.dtype); b[wo:wo+W1.nbytes]=W1.tobytes()
    b[po:po+Q.nbytes]=Q.astype('<f4').tobytes(); b[no:no+N.nbytes]=N.astype('<f4').tobytes(); b[uo:uo+U.nbytes]=U.astype('<f4').tobytes(); open(z+'_p.glb','wb').write(b)
import shutil; shutil.copy('jez.glb','jez_p.glb'); shutil.copy('../model/krolik-popr.glb','krolik_p.glb')
