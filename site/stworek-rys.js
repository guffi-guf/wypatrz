'use strict';
/* ---------- RYSOWANIE do „Śmiesznego stworka” ----------
   Kartka jest przezroczysta i ma 900 × 720 jednostek. Rysunek to lista ruchów (kreska z rodzajem pędzla b, gumka, wiaderko ze wzorem u, naklejka z kolorem c, s – stempel nr n w rozmiarze g, x – czysta kartka), więc „cofnij” po prostu rysuje wszystko bez ostatniego.
   zloz() wycina gotowego stworka z kartki: to, co zamknięte w konturze, robi się białe, a dookoła zostaje biała ramka jak w naklejce. */
/* ten sam silnik rysuje też w Kalamburach, tylko na kwadratowej kartce (kalambury.js), więc wymiary i grubości kresek są do wyboru */
window.zrobRys=(W,H,GR)=>{
const D=document,N=window.StwNaklejki,KOL=['#0b1a4a','#ff3b46','#ff9a2e','#ffd21f','#3cc15a','#35a4ff','#a45cf0','#ff8fc4','#a8683a','#ffffff','#ffcf9e','#b6e53a','#12b5a8','#8fdcff','#d6b3ff','#a3193a','#1f7c3a','#9aa7bf','#ffd9ea','#5a3418'],SZYJA=[[360,540],[330,570]]; // SZYJA – gdzie są kropki na złożeniach kartki: pod głową i pod brzuchem
const plotno=(w,h)=>{const c=D.createElement('canvas');c.width=w;c.height=h;return c};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
/* losowość z numeru kreski i miejsca na niej: po „cofnij” ta sama kreska wygląda tak samo */
const los=(a,b,c)=>{let h=Math.imul(a+11,374761393)^Math.imul(b+7,668265263)^Math.imul(c+3,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
const mix=(h,g,u)=>{const A=rgb(h),B=rgb(g);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*u))})`},jasny=h=>{const[r,g,b]=rgb(h);return r*.3+g*.59+b*.11};
const jasniej=(h,u)=>mix(h,'#ffffff',u),ciemniej=(k,u)=>{ // ciemniejszy, ale wciąż żywy odcień; żółty idzie w pomarańcz, a nie w oliwkę
  const[r,g,b]=rgb(k).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;if(d<.12)return mix(k,'#6f80b8',u*1.4);let h=(M===r?(g-b)/d+6:M===g?(b-r)/d+2:(r-g)/d+4)*60%360;const l=(M+m)/2,s=d/(1-Math.abs(2*l-1));if(h>34&&h<72)h-=u*48;return`hsl(${h} ${Math.min(100,s*104)}% ${l*(1-u*.85)*100}%)`};
/* rodzaje pędzli; numer jest zapisany w ruchu jako b */
const PEDZLE=['Pisak','Kredka','Futro','Tęcza','Brokat','Koraliki','Pasiak','Spray','Serduszka','Gwiazdki','Kwiatki','Sznurek','Neon','Bąbelki','Fala','Łapki'];
function linia(x,o,od,w,kol){ // gładka linia przez punkty od nr „od”
  const p=o.p,n=p.length/2;x.strokeStyle=x.fillStyle=kol;x.lineWidth=w;
  if(n===1){x.beginPath();x.arc(p[0],p[1],w/2,0,7);x.fill();return}
  const i0=Math.max(0,(od||0)-2);x.beginPath();let px=p[i0*2],py=p[i0*2+1];if(i0>0){px=(p[i0*2-2]+px)/2;py=(p[i0*2-1]+py)/2}x.moveTo(px,py);
  for(let i=i0;i<n-1;i++)x.quadraticCurveTo(p[i*2],p[i*2+1],(p[i*2]+p[i*2+2])/2,(p[i*2+1]+p[i*2+3])/2);x.lineTo(p[n*2-2],p[n*2-1]);x.stroke()}
function kreska(x,o,od){ // rysuje kreskę od punktu nr „od”
  x.save();x.lineCap=x.lineJoin='round';const gu=o.t==='g',w=GR[o.g]*(gu?1.5:1),K=KOL[o.c],b=gu?0:o.b||0;if(gu)x.globalCompositeOperation='destination-out';
  if(!b){linia(x,o,od,w,gu?'#000':K);x.restore();return}
  if(b===1)linia(x,o,od,w*.94,K);else if(b===2)linia(x,o,od,w*.72,ciemniej(K,.16));else if(b===4||b===6)linia(x,o,od,w,K);else if(b===11)linia(x,o,od,w*.9,ciemniej(K,.3));
  const p=o.p,n=p.length/2,z=o.z||0;let L=0,i0=Math.max(1,od||0);if(b===12){ // neon: jasna poświata, kolor i biały środek; każda następna warstwa zaczyna się trochę wcześniej, żeby poświata nie przykryła końca poprzedniego kawałka
    const cof=(q,m)=>{let i=Math.max(0,q-2);for(let s=0;i>0&&s<m;i--)s+=Math.hypot(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]);return i+2},q1=od?cof(od,w*.62):0,q2=od?cof(q1,w*.42):0;linia(x,o,od,w*1.16,jasniej(K,.62));linia(x,o,q1,w*.72,K);linia(x,o,q2,w*.26,'#ffffff');x.restore();return}
  if(od&&(b===1||b===2||b===4||b===6||b===11)){i0=Math.max(1,od-2);for(let s=0;i0>1&&s<w*1.15+12;i0--)s+=Math.hypot(p[i0*2-2]-p[i0*2-4],p[i0*2-1]-p[i0*2-3])} // nowa linia przykrywa koniec starej, więc ozdoby rysujemy tam jeszcze raz
  for(let i=1;i<i0;i++)L+=Math.hypot(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]);
  const biale=jasny(K)>200,A=jasniej(K,.42),C=ciemniej(K,.24),A1=jasniej(K,.25),C1=ciemniej(K,.11),kulka=(a,c,nr)=>{const r=Math.max(7,w*.5);x.beginPath();x.arc(a,c,r,0,7);x.fillStyle=nr%2?(biale?ciemniej(K,.14):jasniej(K,.45)):K;x.fill();x.strokeStyle='#0b1a4a';x.lineWidth=w>20?5:3.5;x.stroke();x.beginPath();x.arc(a-r*.32,c-r*.34,r*.22,0,7);x.fillStyle='rgba(255,255,255,.85)';x.fill()};
  /* znaczki, które pędzel stawia jeden za drugim; nr – który z kolei */
  const S2=b===8?Math.max(26,w*1.5):b===9?Math.max(28,w*1.6):b===10?Math.max(28,w*1.6):b===15?Math.max(20,w*1.1):0,zl=jasny(K)>150&&K==='#ffd21f';
  const znak=(a,c,nr,ux,uy)=>{const q=S2;if(b===15){const s=nr%2?1:-1,A=a-uy*s*q*.42,Cc=c+ux*s*q*.42,an=Math.atan2(uy,ux)+1.5708;x.save();x.translate(A,Cc);x.rotate(an);x.fillStyle=K;x.beginPath();x.ellipse(0,q*.14,q*.27,q*.23,0,0,7);x.fill();for(const[i,j]of[[-.31,-.1],[-.11,-.31],[.11,-.31],[.31,-.1]]){x.beginPath();x.ellipse(i*q,j*q,q*.09,q*.12,i*.8,0,7);x.fill()}x.restore();return}
    x.save();x.translate(a,c);x.rotate((nr%2?1:-1)*.16);x.lineWidth=w>20?4.5:3.5;x.strokeStyle='#0b1a4a';x.fillStyle=nr%2?(biale?ciemniej(K,.14):jasniej(K,.4)):K;const r=q*.44;x.beginPath();
    if(b===8){x.moveTo(0,r*.95);x.bezierCurveTo(-r*.7,r*.45,-r*1.06,r*.05,-r,-r*.36);x.bezierCurveTo(-r*.98,-r*.95,-r*.2,-r*1.06,0,-r*.4);x.bezierCurveTo(r*.2,-r*1.06,r*.98,-r*.95,r,-r*.36);x.bezierCurveTo(r*1.06,r*.05,r*.7,r*.45,0,r*.95);x.closePath();x.fill();x.stroke()}
    else if(b===9){for(let i=0;i<10;i++){const g=i*.62832-1.5708,d=i%2?r*.52:r*1.05;x[i?'lineTo':'moveTo'](Math.cos(g)*d,Math.sin(g)*d)}x.closePath();x.fill();x.stroke()}
    else{for(let i=0;i<5;i++){const g=i*1.2566-1.5708;x.moveTo(Math.cos(g)*r*.58+r*.42,Math.sin(g)*r*.58);x.arc(Math.cos(g)*r*.58,Math.sin(g)*r*.58,r*.42,0,7)}x.stroke();x.fill();x.beginPath();x.arc(0,0,r*.5,0,7);x.fill();x.beginPath();x.arc(0,0,r*.34,0,7);x.fillStyle=zl?'#ffffff':'#ffd21f';x.fill();x.lineWidth*=.7;x.stroke()}x.restore()};
  const fala=l=>Math.sin(l/(w*.22+4))*w*.58;let fx=null; // fx – gdzie skończył się poprzedni kawałek fali
  const odc=(x0,y0,x1,y1,i)=>{const d=Math.hypot(x1-x0,y1-y0),ux=d?(x1-x0)/d:1,uy=d?(y1-y0)/d:0,nx=-uy,ny=ux,R=j=>los(z,i,j);
    if(b===1){ // kredka: nierówny brzeg i jaśniejsze grudki
      for(let j=0;j<Math.ceil(d*.42)+2;j++){const t=R(j*5)*d,s=(R(j*5+1)<.5?-1:1)*(w*.46+R(j*5+2)*w*.11);x.beginPath();x.arc(x0+ux*t+nx*s,y0+uy*t+ny*s,1.5+R(j*5+3)*3,0,7);x.fillStyle=K;x.fill()}
      for(let j=0;j<Math.ceil(d*w*.020)+2;j++){const q=900+j*6,t=R(q)*d,s=(R(q+1)-.5)*w*.86,l=3+R(q+2)*9,jj=R(q+3)<.62;x.strokeStyle=jj?A1:C1;x.lineWidth=1.5+R(q+4)*2.6;const a=x0+ux*t+nx*s,c=y0+uy*t+ny*s;x.beginPath();x.moveTo(a,c);x.lineTo(a+l*.8,c-l*.5);x.stroke()}}
    else if(b===2){for(let j=0;j<Math.ceil(d*(.34+w*.007))+3;j++){const q=j*7,t=R(q)*d,s=(R(q+1)-.5)*w*.72,zn=s<0?-1:1,f=zn*(.25+R(q+2)*.9),l=w*.30+7+R(q+3)*w*.30,a=x0+ux*t+nx*s,c=y0+uy*t+ny*s,kx=nx*f+ux*(R(q+4)-.3)*.9,ky=ny*f+uy*(R(q+4)-.3)*.9+.25,m=Math.hypot(kx,ky)||1,v=R(q+5);x.strokeStyle=v<.34?C:v<.7?K:A;x.lineWidth=Math.max(2.6,w*.075);x.beginPath();x.moveTo(a,c);x.quadraticCurveTo(a+kx/m*l*.6,c+ky/m*l*.6,a+kx/m*l+ux*3,c+ky/m*l+4);x.stroke()}}
    else if(b===3){const k=Math.max(1,Math.ceil(d/7));for(let j=0;j<k;j++){x.strokeStyle=`hsl(${((L+d*j/k)*360/(w*5+190)+z%360)%360} 95% 58%)`;x.lineWidth=w;x.beginPath();x.moveTo(x0+ux*d*j/k,y0+uy*d*j/k);x.lineTo(x0+ux*d*(j+1)/k+.01,y0+uy*d*(j+1)/k);x.stroke()}}
    else if(b===4){for(let j=0;j<Math.ceil(d*w*.011)+1;j++){const q=j*6,t=R(q)*d,s=(R(q+1)-.5)*w*.82,a=x0+ux*t+nx*s,c=y0+uy*t+ny*s,v=R(q+2),r=2+R(q+3)*w*.10;x.fillStyle=v<.5?'#ffffff':v<.75?A:C;if(v<.28){const g=r*2.1+2;x.beginPath();x.moveTo(a,c-g);x.quadraticCurveTo(a,c,a+g,c);x.quadraticCurveTo(a,c,a,c+g);x.quadraticCurveTo(a,c,a-g,c);x.quadraticCurveTo(a,c,a,c-g);x.fill()}else{x.beginPath();x.arc(a,c,Math.min(5,r*.7),0,7);x.fill()}}}
    else if(b===5){const s=Math.max(15,w*1.08);for(let k=Math.floor(L/s)+1;k*s<=L+d;k++){const t=k*s-L;kulka(x0+ux*t,y0+uy*t,k)}}
    else if(b===6){const s=w*.5+9;let zal=0;if(i>1){const a=Math.abs(Math.atan2(uy*(p[i*2-2]-p[i*2-4])-ux*(p[i*2-1]-p[i*2-3]),ux*(p[i*2-2]-p[i*2-4])+uy*(p[i*2-1]-p[i*2-3])));zal=Math.min(w*.6,w*.5*Math.tan(Math.min(1.1,a)))} // na zakręcie pasek zachodzi na poprzedni
      x.lineCap='butt';x.strokeStyle=biale?'#ff3b46':'#ffffff';x.lineWidth=w*.98;for(let k=Math.floor(L/s);k*s<L+d;k++)if(k%2){const t0=Math.max(0,k*s-L),t1=Math.min(d,(k+1)*s-L);if(t1>t0){const e=t0?.6:.6+zal;x.beginPath();x.moveTo(x0+ux*(t0-e),y0+uy*(t0-e));x.lineTo(x0+ux*(t1+.6),y0+uy*(t1+.6));x.stroke()}}}
    else if(b===7){for(let j=0;j<Math.ceil(d*(.30+w*.012))+6;j++){const q=j*5,t=R(q)*d,an=R(q+1)*6.283,r=Math.pow(R(q+2),.72)*w*.95;x.fillStyle=R(q+4)<.2?A:K;x.beginPath();x.arc(x0+ux*t+Math.cos(an)*r,y0+uy*t+Math.sin(an)*r,1.8+R(q+3)*(2+w*.05),0,7);x.fill()}}
    else if(S2){const s=b===15?S2*.92:S2*1.02;for(let k=Math.floor(L/s)+1;k*s<=L+d;k++){const t=k*s-L;znak(x0+ux*t,y0+uy*t,k,ux,uy)}}
    else if(b===11){const s=Math.max(8,w*.46);for(let k=Math.floor(L/s)+(L>0?1:0);k*s<=L+d;k++){const t=k*s-L;x.save();x.translate(x0+ux*t,y0+uy*t);x.rotate(Math.atan2(uy,ux)+1.05);x.beginPath();x.ellipse(0,0,w*.56,Math.max(3.5,w*.2),0,0,7);x.fillStyle=K;x.fill();x.strokeStyle=C;x.lineWidth=Math.max(2,w*.06);x.stroke();x.beginPath();x.ellipse(-w*.1,-Math.max(1,w*.06),w*.26,Math.max(1,w*.045),0,0,7);x.fillStyle=A;x.fill();x.restore()}}
    else if(b===13){const s=w*.62+7;for(let k=Math.floor(L/s)+1;k*s<=L+d;k++){const t=k*s-L;for(let j=0;j<2;j++){const r=w*(.16+los(z,k,j*3)*.34)+3,q=(los(z,k,j*3+1)-.5)*w*1.5,m=(los(z,k,j*3+2)-.5)*s,a=x0+ux*(t+m)+nx*q,c=y0+uy*(t+m)+ny*q;x.beginPath();x.arc(a,c,r,0,7);x.fillStyle=biale?'rgba(190,215,240,.35)':jasniej(K,.72);x.globalAlpha=.75;x.fill();x.globalAlpha=1;x.strokeStyle=biale?'#9aa7bf':K;x.lineWidth=Math.max(2.5,w*.07);x.stroke();x.beginPath();x.arc(a-r*.35,c-r*.38,r*.22,0,7);x.fillStyle='#ffffff';x.fill()}}}
    else if(b===14){const k=Math.max(1,Math.ceil(d/3.5)),g=Math.max(5,w*.38);x.strokeStyle=K;x.lineWidth=g;x.beginPath();let st=fx;if(!st){const f=fala(L);st=[x0+nx*f,y0+ny*f]}x.moveTo(st[0],st[1]);for(let j=1;j<=k;j++){const t=d*j/k,f=fala(L+t);st=[x0+ux*t+nx*f,y0+uy*t+ny*f];x.lineTo(st[0],st[1])}x.stroke();fx=st}
    L+=d};
  if(b===14&&i0>1){const a=p[i0*2-4],c=p[i0*2-3],e=p[i0*2-2],g=p[i0*2-1],d=Math.hypot(e-a,g-c)||1,f=fala(L);fx=[e-(g-c)/d*f,g+(e-a)/d*f]} // dalszy ciąg fali zaczyna się tam, gdzie skończył się poprzedni
  if(!(od>0)){if(b===5)kulka(p[0],p[1],0);else if(S2)znak(p[0],p[1],0,0,-1);else if(n===1)for(let j=0;j<(b===2?14:b===7?5:3);j++){const q=b===2?j*.449:0;odc(p[0]-Math.cos(q)*.5,p[1]-Math.sin(q)*.5,p[0]+Math.cos(q)*.5,p[1]+Math.sin(q)*.5,-1-j)}}
  for(let i=i0;i<n;i++)odc(p[i*2-2],p[i*2-1],p[i*2],p[i*2+1],i);x.restore()}
const CIENKIE=[5,7,8,9,10,11,12,13,14,15]; // pędzle, których próbka na guziku wygląda lepiej cienka
const odcien=c=>jasniej(KOL[c],jasny(KOL[c])>200?.7:.45);
/* wzory do wiaderka; numer jest zapisany w ruchu jako u */
const WZORY=['Gładki','Kropki','Paski','Kratka','Zygzak','Łatki','Łuski','Gwiazdki'];
function wzor(x,u,c,w,h){const K=KOL[c],j=jasny(K)>185,Q=j?ciemniej(K,K==='#ffffff'?.16:.26):jasniej(K,c===0?.38:.55);x.save();x.fillStyle=K;x.fillRect(0,0,w,h);x.fillStyle=x.strokeStyle=Q;x.lineJoin='miter';
  if(u===1){for(let r=0,y=18;y<h+30;y+=46,r++)for(let a=r%2?50:18;a<w+30;a+=64){x.beginPath();x.arc(a,y,13,0,7);x.fill()}}
  else if(u===2){for(let y=10;y<h;y+=60)x.fillRect(0,y,w,29)}
  else if(u===3){for(let r=0,y=0;y<h;y+=40,r++)for(let a=r%2?0:40;a<w;a+=80)x.fillRect(a,y,40,40)}
  else if(u===4){x.lineWidth=15;for(let y=0;y<h+50;y+=52){x.beginPath();for(let a=-30,k=0;a<w+40;a+=30,k++)x[k?'lineTo':'moveTo'](a,y+(k%2?24:0));x.stroke()}}
  else if(u===5){x.fillStyle=j&&K!=='#ffffff'?ciemniej(K,.34):K==='#ffffff'?'#2d3a6e':Q;for(let r=0,y=20;y<h+60;y+=92,r++)for(let a=(r%2?80:10),k=0;a<w+80;a+=138,k++){x.beginPath();for(let i=0;i<=10;i++){const q=i/10*6.283,d=30*(1+.34*Math.sin(q*2+los(r,k,1)*6)+.2*Math.sin(q*3+los(r,k,2)*6));x[i?'lineTo':'moveTo'](a+los(r,k,3)*30+Math.cos(q)*d*1.15,y+los(r,k,4)*24+Math.sin(q)*d)}x.lineJoin='round';x.closePath();x.fill()}}
  else if(u===6){x.lineWidth=7;for(let r=Math.ceil(h/28)+1;r>=-1;r--)for(let a=r%2?0:30;a<w+40;a+=60){x.beginPath();x.arc(a,r*28,31,0,Math.PI);x.fillStyle=K;x.fill();x.stroke()}}
  else if(u===7){x.fillStyle=c===3?'#ffffff':'#ffe14a';for(let r=0,y=30;y<h+40;y+=70,r++)for(let a=r%2?78:30;a<w+40;a+=96){x.beginPath();for(let i=0;i<10;i++){const q=i*.6283-1.571+.2*(r%3),d=i%2?9:21;x[i?'lineTo':'moveTo'](a+Math.cos(q)*d,y+Math.sin(q)*d)}x.closePath();x.fill()}}
  x.restore()}
const WZ=new Map();function wzorDane(u,c){const k=u+'_'+c;if(!WZ.has(k)){if(WZ.size>5)WZ.delete(WZ.keys().next().value);const q=plotno(W,H),x=q.getContext('2d',{willReadFrequently:true});wzor(x,u,c,W,H);WZ.set(k,x.getImageData(0,0,W,H).data)}return WZ.get(k)}
function nakl(x,o){const n=N.jaka(o.n);if(!n)return;x.save();x.translate(o.x,o.y);x.rotate(o.r||0);x.scale(o.s*(o.m?-1:1),o.s);x.translate(-n.w/2,-n.h/2);N.rysuj(x,n,o.c!=null?KOL[o.c]:null);x.restore()}
/* stempel: n – który, g – rozmiar, c – kolor, r – przechylenie */
const ROZ=[W*.10,W*.17,W*.28],KSZ=[W*.16,W*.32,W*.58],stempel=(x,o)=>{const s=N.ST[o.n];if(!s)return;x.save();x.translate(o.x,o.y);x.rotate(o.r||0);N.stempel(x,o.n,(s.kon?KSZ:ROZ)[o.g],KOL[o.c],odcien(o.c),GR[0]*1.25);x.restore()};
/* wiaderko: zwraca false, gdy farba wylałaby się na kartkę. Kawałek może być otwarty tylko na złożeniu, tam gdzie szyja albo pas */
function wylej(x,o,cz){
  const im=x.getImageData(0,0,W,H),q=im.data,M=new Uint8Array(W*H),X=Math.round(Math.max(0,Math.min(W-1,o.x))),Y=Math.round(Math.max(0,Math.min(H-1,o.y))),s=(Y*W+X)*4,pusto=q[s+3]<160,S=[q[s],q[s+1],q[s+2]],F0=rgb(KOL[o.c]),WD=o.u?wzorDane(o.u,o.c):null;
  const ten=i=>{const k=i*4;return pusto?q[k+3]<160:q[k+3]>=160&&Math.abs(q[k]-S[0])+Math.abs(q[k+1]-S[1])+Math.abs(q[k+2]-S[2])<70};
  const st=[Y*W+X];let L=W,P=0,g0=W,g1=-1,d0=W,d1=-1,ile=0;M[st[0]]=1;
  while(st.length){const i=st.pop(),y=(i/W)|0;let a=i-y*W,b=a;while(a>0&&!M[y*W+a-1]&&ten(y*W+a-1))M[y*W+--a]=1;while(b<W-1&&!M[y*W+b+1]&&ten(y*W+b+1))M[y*W+ ++b]=1;ile+=b-a+1;if(a<L)L=a;if(b>P)P=b;if(!y){g0=Math.min(g0,a);g1=Math.max(g1,b)}if(y===H-1){d0=Math.min(d0,a);d1=Math.max(d1,b)}
    for(const z of[y-1,y+1]){if(z<0||z>=H)continue;let w=false;for(let c=a;c<=b;c++){const j=z*W+c;if(!M[j]&&ten(j)){if(!w){st.push(j);M[j]=1;w=true}}else if(!M[j])w=false;else w=w&&true}}}
  if(cz!==-1&&pusto&&(L===0||P===W-1||(g1>=0&&(cz===0||g1-g0>W*.62))||(d1>=0&&(cz===2||d1-d0>W*.62))))return false;
  const zm=(i,k)=>{const F=WD?[WD[k],WD[k+1],WD[k+2]]:F0;if(pusto){const a=q[k+3]/255;for(let c=0;c<3;c++)q[k+c]=q[k+c]*a+F[c]*(1-a);q[k+3]=255}else{const t=M[i]===1?1:Math.max(0,1-(Math.abs(q[k]-S[0])+Math.abs(q[k+1]-S[1])+Math.abs(q[k+2]-S[2]))/330);for(let c=0;c<3;c++)q[k+c]+=(F[c]-S[c])*t}};
  let brz=[];for(let i=0;i<M.length;i++)if(M[i]===1){const x0=i%W;if(x0&&!M[i-1])brz.push(i-1);if(x0<W-1&&!M[i+1])brz.push(i+1);if(i>=W&&!M[i-W])brz.push(i-W);if(i<M.length-W&&!M[i+W])brz.push(i+W)}
  for(let r=0;r<2;r++){const d=[];for(const i of brz)if(!M[i]){M[i]=2;const x0=i%W;if(!r)for(const j of[x0?i-1:i,x0<W-1?i+1:i,i>=W?i-W:i,i<M.length-W?i+W:i])if(!M[j])d.push(j)}brz=d} // dwa piksele pod kreskę, żeby nie było jasnej obwódki
  for(let i=0;i<M.length;i++)if(M[i])zm(i,i*4);x.putImageData(im,0,0);return true}
const ruch=(x,o,cz)=>o.t==='x'?(x.clearRect(0,0,W,H),true):o.t==='w'?wylej(x,o,cz):o.t==='n'?(nakl(x,o),true):o.t==='s'?(stempel(x,o),true):(kreska(x,o),true);
function narysuj(ops,cz){const c=plotno(W,H),x=c.getContext('2d',{willReadFrequently:true});for(const o of ops)ruch(x,o,cz);return c}
/* ---------- wycinanie gotowego stworka ---------- */
function zloz(K){ // K – trzy obrazki 900 × 720 (głowa, brzuch, nogi); zwraca trzy wycięte kawałki z zapasem po bokach
  const q=3,w=W/q,h=H*3/q,M=8,c=plotno(w+2*M,h+2*M),x=c.getContext('2d',{willReadFrequently:true});K.forEach((k,i)=>{if(k)x.drawImage(k,M,M+i*H/q,w,H/q+.5)});
  const cw=c.width,ch=c.height,A=x.getImageData(0,0,cw,ch).data,Z=new Uint8Array(cw*ch),st=[0];Z[0]=1;
  while(st.length){const i=st.pop(),X=i%cw;for(const j of[X?i-1:-1,X<cw-1?i+1:-1,i-cw,i+cw])if(j>=0&&j<Z.length&&!Z[j]&&A[j*4+3]<90){Z[j]=1;st.push(j)}}
  let g0=ch,d0=0;for(let i=0;i<Z.length;i++)if(!Z[i]){const r=(i/cw)|0;if(r<g0)g0=r;if(r>d0)d0=r}if(d0<=g0){g0=0;d0=ch-1} // gdzie stworek naprawdę się zaczyna i kończy
  const m=plotno(cw,ch),y=m.getContext('2d'),im=y.createImageData(cw,ch);for(let i=0;i<Z.length;i++)if(!Z[i]){im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=255;im.data[i*4+3]=255}y.putImageData(im,0,0);
  const t=plotno((W+2*M*q)*.6,(H*3+2*M*q)*.6),z=t.getContext('2d');z.imageSmoothingQuality='high';const k=.6*q;for(let a=0;a<16;a++)z.drawImage(m,Math.cos(a*Math.PI/8)*9,Math.sin(a*Math.PI/8)*9,cw*k,ch*k);z.drawImage(m,0,0,cw*k,ch*k); // biała ramka
  const Zk=14,gr=[0,(M*q+H)*.6,(M*q+2*H)*.6,t.height].map(Math.round); // gr – granice kawałków, Zk – zakładka przy szyi i w pasie, żeby w tańcu nie było szpar
  const wy=[0,1,2].map(i=>{const g=i?gr[i]-Zk:0,d=i<2?gr[i+1]+Zk:gr[3],o=plotno(t.width,d-g),u=o.getContext('2d');u.drawImage(t,0,-g);u.imageSmoothingQuality='high';K.forEach((k,n)=>{if(k&&Math.abs(n-i)<2)u.drawImage(k,M*q*.6,(M*q+n*H)*.6-g,W*.6,H*.6+.5)});return o});
  return{cz:wy,w:t.width,h:t.height,gr,Zk,gora:Math.max(0,g0*k-8),dol:Math.max(0,(ch-1-d0)*k-8)}}
/* rysuje stworka tak, żeby stał na (x, y) i miał wysokość h; o – ile najwyżej może mieć wysokości na szerokość, żeby zmieścił się w ramce. t – sekundy, e – siła tańca 0–1, p – przesunięcia kawałków [dy, dx] przy składaniu */
function stwor(c,Z,X,Y,h,t,e,p,o){
  const s=h/Math.max(Z.h-Z.gora-Z.dol,Z.h*.6,Z.w*(o||0)),[,a,b]=Z.gr;Y+=Z.dol*s;const T=t*Math.PI*2*1.05,h2=(Z.h-b)*s,h1=(b-a)*s,sk=Math.sin(T/2)*.11*e,sy=1-.05*e*Math.abs(Math.sin(T)),rb=Math.sin(T/2+.5)*.075*e,rh=rb+Math.sin(T/2+1)*.14*e,y=Y-Math.abs(Math.sin(T/2))*h*.03*e,wx=X-sk*h2*sy,wy=y-h2*sy,nx=wx+Math.sin(rb)*h1,ny=wy-Math.cos(rb)*h1,d=p||[[0,0],[0,0],[0,0]],w=Z.w*s,zk=Z.Zk*s;
  if(d[2]){c.save();c.translate(X+d[2][1],y+d[2][0]);c.transform(1,0,sk,sy,0,0);c.drawImage(Z.cz[2],-w/2,-h2-zk,w,h2+zk);c.restore()}
  if(d[1]){c.save();c.translate(wx+d[1][1],wy+d[1][0]);c.rotate(rb);c.drawImage(Z.cz[1],-w/2,-h1-zk,w,h1+2*zk);c.restore()}
  if(d[0]){c.save();c.translate(nx+d[0][1],ny+d[0][0]);c.rotate(rh);c.drawImage(Z.cz[0],-w/2,-a*s,w,(a+Z.Zk)*s);c.restore()}}
/* gdzie kreski dochodzą do dolnego brzegu: tam następne dziecko zaczyna rysować */
function styk(k,i){const q=k.getContext('2d').getImageData(0,H-10,W,10).data,P=[];for(let x=0;x<W;x++){let m=0;for(let y=0;y<10;y++)m=Math.max(m,q[(y*W+x)*4+3]);if(m>120)P.push(x)}const s=P.filter(x=>x>W*.12&&x<W*.88);if(s.length<4)return SZYJA[i].slice();const a=s[0],b=s[s.length-1];return b-a<70?SZYJA[i].slice():[a,b]}
/* ---------- przykładowe rysunki: okładka, kartka dziecka, któremu zabrakło sieci, i testy ---------- */
const luk=(cx,cy,rx,ry,a0,a1,f)=>{const p=[],n=34;for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180,d=f?1+.03*Math.sin(a*f+1):1;p.push(Math.round(cx+Math.cos(a)*rx*d),Math.round(cy+Math.sin(a)*ry*d))}return p};
const k_=(c,g,p)=>({t:'k',c,g,p}),w_=(c,x,y,u)=>({t:'w',c,x,y,u:u||0}),n_=(n,x,y,s,r,m)=>({t:'n',n,x,y,s:s||1,r:r||0,m:!!m});
const PRZ=[[
 [k_(0,0,luk(450,390,250,235,110,-290+0,3).concat([364,612,362,720])),k_(0,0,[536,610,540,720]),k_(0,0,[364,612,420,626,480,626,536,610]),w_(2,450,400),w_(2,450,690),n_('rogi',450,170,1.15),n_('oczyzle',450,330,1.05),n_('usmiech',450,505,1),k_(7,1,[285,450,290,452]),k_(7,1,[612,450,617,452])],
 [k_(0,0,[250,250,262,190,300,150,370,140,530,140,600,150,640,190,652,260,650,440,640,540,590,590,540,600,540,720]),k_(0,0,[250,250,250,440,258,540,310,590,360,600,360,720]),w_(7,450,420,1),n_('uszykota',450,120,1.15),n_('okulary',450,330,1.2),n_('wasy',450,500,1.1),n_('ryjek',450,440,.6)],
 [k_(0,0,luk(450,380,210,250,0,360,5)),k_(0,0,[370,600,362,720]),k_(0,0,[530,600,540,720]),w_(5,450,380),w_(5,450,690),n_('czapka',450,130,.95),n_('oczy',450,330,1),n_('jezyk',450,510,1),n_('nos',450,420,.55)],
 [k_(0,0,luk(450,390,290,200,60,-240,7).concat([370,570,360,720])),k_(0,0,[590,566,540,600,540,720]),w_(3,450,420),w_(3,450,680),n_('szypulki',450,200,1.1),n_('kly',450,430,1.2),n_('korona',450,90,.9)]
],[
 [k_(0,0,[360,0,350,60,250,130,210,290,230,470,300,600,330,720]),k_(0,0,[540,0,550,60,650,130,690,290,670,470,600,600,570,720]),w_(5,450,300,4),n_('reka',160,250,1,0,1),n_('reka',740,250,1),n_('guziki',450,330,1.1),k_(3,0,[280,520,340,500,400,530,460,505,520,535,580,508,625,525])],
 [k_(0,0,[360,0,356,80,300,150,300,560,330,640,330,720]),k_(0,0,[540,0,544,80,600,150,600,560,570,640,570,720]),w_(2,450,300,2),n_('macka',170,300,1,0,1),n_('macka',730,300,1),n_('muszka',450,110,1),n_('kieszen',450,410,.9)],
 [k_(0,0,[360,0,340,70,230,170,160,340,190,520,290,620,330,720]),k_(0,0,[540,0,560,70,670,170,740,340,710,520,610,620,570,720]),w_(6,450,360,7),n_('skrzydlo',110,240,.95,0,1),n_('skrzydlo',790,240,.95),n_('pepek',450,420,1),n_('szalik',450,90,1.05)],
 [k_(0,0,[360,0,350,120,330,300,330,720]),k_(0,0,[540,0,550,120,570,300,570,720]),w_(3,450,300),n_('szczypce',200,260,1,-.2,1),n_('szczypce',700,260,1,.2),k_(0,1,[350,200,550,200]),k_(0,1,[345,340,555,340]),k_(0,1,[340,480,560,480]),n_('serce',450,600,.7)]
],[
 [k_(0,0,[330,0,330,120,300,220,300,470]),k_(0,0,[570,0,570,120,600,220,600,470]),k_(0,0,[430,470,430,260,450,230,470,260,470,470]),k_(0,0,[300,470,430,470]),k_(0,0,[470,470,600,470]),w_(4,380,200,6),n_('but',300,560,1.05,0,1),n_('but',600,560,1.05)],
 [k_(0,0,[330,0,340,130,390,170,390,250]),k_(0,0,[570,0,560,130,510,170,510,250]),k_(0,0,[390,250,510,250]),w_(2,450,90),n_('sprezyna',450,390,1.25)],
 [k_(0,0,[330,0,300,160,300,330]),k_(0,0,[570,0,600,160,600,330]),k_(0,0,[300,330,600,330]),w_(7,450,160,3),n_('kolo',300,440,1),n_('kolo',600,440,1),k_(0,0,[390,440,510,440])],
 [k_(0,0,[330,0,340,160,290,260,290,420]),k_(0,0,[570,0,560,160,610,260,610,420]),k_(0,0,[400,420,410,300,450,260,490,300,500,420]),k_(0,0,[290,420,400,420]),k_(0,0,[500,420,610,420]),w_(3,450,150),n_('stopazaby',285,520,1,0,1),n_('stopazaby',615,520,1)]
]];
return{W,H,KOL,GR,PEDZLE,CIENKIE,odcien,WZORY,wzor,SZYJA,plotno,kreska,nakl,stempel,ruch,narysuj,zloz,stwor,styk,PRZ};
};
window.StwRys=window.zrobRys(900,720,[14,30,62]);
