'use strict';
/* ---------- DREWNIANE KLOCKI do gry „Połącz w pary” ----------
   Wygląd z projektu w Canva: malowana rama, jasna deska w środku, wypukłe cyfry i litery. Kawałki mają różne wymiary na różnych ekranach,
   więc nie są gotowymi obrazkami: z kształtu liczymy odległość od brzegu, z niej wysokość, a z wysokości światło. Deska to img/polacz/drewno.webp.
   Użycie: wstaw <canvas class="kl" data-k="…"> albo <canvas class="nap" data-t="…"> i zawołaj LaczKlocki.maluj(element). */
window.LaczKlocki=(()=>{
const D=document,BARWA={zolty:{r:[252,196,10],b:[176,112,6]},nieb:{r:[52,160,236],b:[16,92,164]},ziel:{r:[54,186,86],b:[16,112,50]}},GRANAT=[14,84,170],SWX=-.38,SWY=-.66,SWZ=.65; // światło pada z góry, z lewej
let S=2,DES=null,PAM=new Map();const DB=640;
/* odległość w głąb kształtu (w pikselach) policzona z krycia, z dokładnością do ułamka piksela */
function pasmo(f,p,k,n,d,v,z){let q=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(let i=0;i<n;i++)d[i]=f[p+i*k];for(let i=1;i<n;i++){let s;do{const r=v[q];s=(d[i]-d[r]+i*i-r*r)/(i-r)/2}while(s<=z[q]&&--q>-1);q++;v[q]=i;z[q]=s;z[q+1]=1e20}for(let i=0,q2=0;i<n;i++){while(z[q2+1]<i)q2++;const r=v[q2],t=i-r;f[p+i*k]=d[r]+t*t}}
function glab(px,w,h){const n=w*h,f=new Float64Array(n),m=Math.max(w,h),d=new Float64Array(m),v=new Uint16Array(m),z=new Float64Array(m+1);for(let i=0;i<n;i++){const a=px[i*4+3]/255;if(a>=1)f[i]=1e9;else if(a>0){const e=.5-a;f[i]=e<0?e*e:0}}
  for(let x=0;x<w;x++)pasmo(f,x,w,h,d,v,z);for(let y=0;y<h;y++)pasmo(f,y*w,1,w,d,v,z);for(let i=0;i<n;i++)f[i]=Math.sqrt(f[i]);return f}
const gl=(a,b,x)=>{x=x<a?0:x>b?1:(x-a)/(b-a);return x*x*(3-2*x)};
const plotno=(w,h)=>{const c=D.createElement('canvas');c.width=w;c.height=h;return c};
function wygladz(H,w,h){const T=new Float32Array(H.length);for(let y=0;y<h;y++)for(let x=0,i=y*w;x<w;x++,i++)T[i]=(H[x?i-1:i]+2*H[i]+H[x<w-1?i+1:i])/4;for(let y=0;y<h;y++)for(let x=0,i=y*w;x<w;x++,i++)H[i]=(T[y?i-w:i]+2*T[i]+T[y<h-1?i+w:i])/4}
/* światło: [jasność, błysk] z nachylenia */
function swiatlo(H,w,h,k){const J=new Float32Array(w*h),B=new Float32Array(w*h),hx=SWX,hy=SWY,hz=SWZ+1,hl=Math.hypot(hx,hy,hz);for(let y=0;y<h;y++)for(let x=0,i=y*w;x<w;x++,i++){const nx=((x?H[i-1]:0)-(x<w-1?H[i+1]:0))*k/2,ny=((y?H[i-w]:0)-(y<h-1?H[i+w]:0))*k/2,l=Math.sqrt(nx*nx+ny*ny+1);J[i]=Math.max(0,nx*SWX+ny*SWY+SWZ)/l/SWZ;const s=Math.max(0,nx*hx+ny*hy+hz)/l/hl;B[i]=Math.pow(s,26)}return{J,B}}
/* kawałek puzzli: d – obrys, g – wymiary z obrys(), cale – obrazek wypełnia cały kawałek; zwraca geometrię, którą potem tylko kolorujemy */
function bryla(o){const k=[o.w,o.h,o.s,o.szer,o.cale,S].join();if(PAM.has(k))return PAM.get(k);
  const{w,h,s,szer,cale,g}=o,m=Math.min(w,h),P=3,bo=Math.max(4,m*.062),W=Math.ceil((w+(s||szer?0:g.wyp)+2*P)*S),Hh=Math.ceil((h+(s||!szer?0:g.wyp)+bo+2*P)*S),c=plotno(W,Hh),x=c.getContext('2d',{willReadFrequently:true});x.setTransform(S,0,0,S,P*S,P*S);x.fill(new Path2D(o.d));
  const px=x.getImageData(0,0,W,Hh).data,G=glab(px,W,Hh),b=(cale?Math.max(2.6,m*.036):m*.082)*S,e=b*.36,f=b*.24,hr=b*.36,n=W*Hh,H=new Float32Array(n),R=new Float32Array(n),L=(szer?h:w)-b/S*.98; // L – dokąd sięga deska; dalej jest pełna, malowana wypustka
  for(let y=0,i=0;y<Hh;y++)for(let X=0;X<W;X++,i++){const q=G[i];if(!q){R[i]=1;continue}const ux=X/S-P,uy=y/S-P,a=szer?uy:ux,t=szer?ux:uy;let r=1-gl(b-f*.5,b+f*.5,q),z=hr*Math.sin(Math.PI/2*Math.min(1,q/e));
    if(!s&&!cale){r=Math.max(r,gl(L-f/S*.5,L+f/S*.5,a));const u=Math.hypot(a-g.sx,t-g.sy);z+=hr*.55*(1-gl(g.R*.70,g.R*.88,u))} // guzik na wypustce
    R[i]=r;H[i]=z*r+hr*.18*(1-r)}
  for(let k=0;k<2*S;k++)wygladz(H,W,Hh);const{J,B}=swiatlo(H,W,Hh,1.25),C=new Float32Array(n),sx=Math.round(b*.16),sy=Math.round(b*.34); // C – cień ramy na desce
  for(let y=0,i=0;y<Hh;y++)for(let X=0;X<W;X++,i++){if(R[i]>.98)continue;const j=(y<sy?0:y-sy)*W+Math.max(0,X-sx),j2=(y<2*sy?0:y-2*sy)*W+Math.max(0,X-2*sx);C[i]=(R[j]*.62+R[j2]*.38)*(1-R[i])+.35*Math.max(0,1-(G[i]-b)/(b*.5))*(1-R[i])}
  const r={W,H:Hh,P,px,J,B,R,C,bo,o};if(PAM.size>40)PAM.clear();PAM.set(k,r);return r}
const odb=v=>{v=(v|0)%(2*DB);return v<DB?v:2*DB-1-v},ziarno=(x,y)=>{if(!DES)return 0;return(DES[(odb(y)*DB+odb(x))*4+2]-196)/60}; // odbicie na brzegu, żeby nie było szwu; słoje jako ciemniej/jaśniej
function pokoloruj(c,G,barwa,nr,gora){ // gora – sama rama z dziurą na obrazek
  const{W,H,P,px,J,B,R,C,bo,o}=G,K=BARWA[barwa];c.width=W;c.height=H;c.style.cssText=`left:${-P}px;top:${-P}px;width:${W/S}px;height:${H/S}px`;const x=c.getContext('2d');
  if(!gora){x.save();if(barwa==='ziel'&&!o.s){x.beginPath();o.szer?x.rect(0,0,W,(o.h+P-1)*S):x.rect(0,0,(o.w+P-1)*S,H);x.clip()} // po złączeniu bok wypustki chowa się we wcięciu
    const p=new Path2D(o.d),ile=Math.ceil(bo*S);for(let t=ile;t>0;t--){const u=t/ile,z=.9+.1*Math.sin(t*1.9+Math.sin(t*.7)*2);let q;if(u<.34)q=K.b;else{const v=(u-.34)/.66;q=[178-62*v,122-50*v,62-32*v].map(a=>a*z)}x.fillStyle=`rgb(${q.map(Math.round)})`;x.setTransform(S,0,0,S,P*S,P*S+t);x.fill(p)}x.restore()}
  const im=new ImageData(W,H),q=im.data,ox=(nr*211+(o.s?330:40))%DB,oy=(nr*157+(o.s?90:250))%DB,sk=DB/(Math.max(o.w,o.h)*S*1.45);
  for(let y=0,i=0;y<H;y++)for(let X=0;X<W;X++,i++){const a=px[i*4+3];if(!a)continue;const r=R[i],tx=X*sk+ox,ty=y*sk+oy,j=J[i],b=B[i],l=j<1?.52+.48*j:1+(j-1)*.62,zi=1+ziarno(tx,ty)*.045;let A=K.r[0]*l*zi+b*34,E=K.r[1]*l*zi+b*36,F=K.r[2]*l*zi+b*40,aa=a;
    if(j>1){const v=Math.min(.5,(j-1)*.95);A+=(255-A)*v;E+=(255-E)*v;F+=(255-F)*v}
    if(r<1){if(gora)aa=a*r;else{const d=(odb(ty)*DB+odb(tx))*4,c=1.02-.30*C[i];let dr=250,dg=235,db=205;if(DES){dr=DES[d];dg=DES[d+1];db=DES[d+2]}A=A*r+dr*c*(1-r);E=E*r+dg*c*(1-r);F=F*r+db*(c*.96)*(1-r)}}
    const k=i*4;q[k]=A;q[k+1]=E;q[k+2]=F;q[k+3]=aa}
  const t=plotno(W,H);t.getContext('2d').putImageData(im,0,0);x.setTransform(1,0,0,1,0,0);x.drawImage(t,0,0)}
/* wypukły napis z malowanego drewna; fs – wielkość liter w pikselach ekranu */
function napis(c,t,fs){const f=`900 ${fs}px Nunito,system-ui,sans-serif`,bo=Math.max(1.5,fs*.05),P=3+bo*2.4,m=plotno(1,1).getContext('2d');m.font=f;const r=m.measureText(t),l=r.actualBoundingBoxLeft,w=l+r.actualBoundingBoxRight,g=r.actualBoundingBoxAscent,h=g+r.actualBoundingBoxDescent,W=Math.ceil((w+2*P)*S),H=Math.ceil((h+bo+2*P)*S),a=plotno(W,H),x=a.getContext('2d',{willReadFrequently:true});
  x.setTransform(S,0,0,S,0,0);x.font=f;x.fillText(t,P+l,P+g);const px=x.getImageData(0,0,W,H).data,G=glab(px,W,H),e=Math.max(1.6,fs*.045)*S,Z=new Float32Array(W*H);for(let i=0;i<Z.length;i++)if(G[i])Z[i]=e*.75*Math.sin(Math.PI/2*Math.min(1,G[i]/e));for(let k=0;k<1.5*S;k++)wygladz(Z,W,H);const{J,B}=swiatlo(Z,W,H,1.15),im=new ImageData(W,H),q=im.data,K=GRANAT;
  for(let y=0,i=0;y<H;y++)for(let X=0;X<W;X++,i++){const k=i*4;if(!px[k+3])continue;const j=J[i],l=(j<1?.42+.58*j:1+(j-1)*.5)*(1+ziarno(X*1.3+t.charCodeAt(0)*37,y*1.3+90)*.10),v=j>1?Math.min(.42,(j-1)*.8):0,b=B[i]*16;for(let n=0;n<3;n++){const u=K[n]*l+b;q[k+n]=u+(255-u)*v}q[k+3]=px[k+3]}
  c.width=W;c.height=H;c.style.width=W/S+'px';c.style.height=H/S+'px';const o=c.getContext('2d'),s=plotno(W,H),z=s.getContext('2d');z.drawImage(a,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#06264f';z.fillRect(0,0,W,H);
  o.save();o.shadowColor='rgba(70,40,10,.5)';o.shadowBlur=bo*1.5*S;o.shadowOffsetX=bo*.5*S;o.shadowOffsetY=bo*1.3*S;o.drawImage(s,0,bo*S);o.restore();for(let n=Math.ceil(bo*S);n>0;n--)o.drawImage(s,0,n);z.putImageData(im,0,0);o.drawImage(s,0,0)}
/* ---------- */
const OB=new Map();function opisz(o){const k=[o.w.toFixed(2),o.h.toFixed(2),o.s,+!!o.szer,+!!o.cale].join('_');if(!OB.has(k))OB.set(k,o);return k} // opis kawałka trzymany obok, w HTML jest tylko klucz
function maluj(e,barwa){e.querySelectorAll('canvas.kl').forEach(c=>{const o=OB.get(c.dataset.k);if(o)pokoloruj(c,bryla(o),barwa||(o.s?'nieb':'zolty'),+c.dataset.n||0,c.classList.contains('gora'))});if(!barwa)e.querySelectorAll('canvas.nap').forEach(c=>napis(c,c.dataset.t,+c.dataset.f))}
let gotowe=null;const wczytaj=()=>gotowe=gotowe||Promise.all([new Promise(ok=>{const i=new Image();i.onload=()=>{const c=plotno(DB,DB),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,DB,DB);DES=x.getImageData(0,0,DB,DB).data;ok()};i.onerror=ok;i.src='img/polacz/drewno.webp'}),D.fonts?D.fonts.load('900 60px Nunito','0123456789AaŻżół').catch(()=>{}):0]);
return{opisz,maluj,wczytaj,skala:s=>{s=Math.max(1,Math.min(2,s));if(s!==S){S=s;PAM.clear()}}};
})();
