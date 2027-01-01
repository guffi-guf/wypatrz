'use strict';
/* ---------- RYSOWANIE do „Śmiesznego stworka” ----------
   Kartka jest przezroczysta i ma 900 × 720 jednostek. Rysunek to lista ruchów (kreska, gumka, wiaderko, naklejka), więc „cofnij” po prostu rysuje wszystko bez ostatniego.
   zloz() wycina gotowego stworka z kartki: to, co zamknięte w konturze, robi się białe, a dookoła zostaje biała ramka jak w naklejce. */
window.StwRys=(()=>{
const D=document,N=window.StwNaklejki,W=900,H=720,KOL=['#0b1a4a','#ff3b46','#ff9a2e','#ffd21f','#3cc15a','#35a4ff','#a45cf0','#ff8fc4','#a8683a','#ffffff'],GR=[14,30,62],SZYJA=[[360,540],[330,570]]; // SZYJA – gdzie są kropki na złożeniach kartki: pod głową i pod brzuchem
const plotno=(w,h)=>{const c=D.createElement('canvas');c.width=w;c.height=h;return c};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function kreska(x,o,od){ // rysuje kreskę od punktu nr „od”
  const p=o.p,n=p.length/2;x.save();x.globalCompositeOperation=o.t==='g'?'destination-out':'source-over';x.strokeStyle=x.fillStyle=o.t==='g'?'#000':KOL[o.c];x.lineWidth=GR[o.g]*(o.t==='g'?1.5:1);x.lineCap=x.lineJoin='round';
  if(n===1){x.beginPath();x.arc(p[0],p[1],x.lineWidth/2,0,7);x.fill();x.restore();return}
  const i0=Math.max(0,(od||0)-2);x.beginPath();let px=p[i0*2],py=p[i0*2+1];if(i0>0){px=(p[i0*2-2]+px)/2;py=(p[i0*2-1]+py)/2}x.moveTo(px,py);
  for(let i=i0;i<n-1;i++)x.quadraticCurveTo(p[i*2],p[i*2+1],(p[i*2]+p[i*2+2])/2,(p[i*2+1]+p[i*2+3])/2);x.lineTo(p[n*2-2],p[n*2-1]);x.stroke();x.restore()}
function nakl(x,o){const n=N.jaka(o.n);if(!n)return;x.save();x.translate(o.x,o.y);x.rotate(o.r||0);x.scale(o.s*(o.m?-1:1),o.s);x.translate(-n.w/2,-n.h/2);N.rysuj(x,n);x.restore()}
/* wiaderko: zwraca false, gdy farba wylałaby się na kartkę. Kawałek może być otwarty tylko na złożeniu, tam gdzie szyja albo pas */
function wylej(x,o,cz){
  const im=x.getImageData(0,0,W,H),q=im.data,M=new Uint8Array(W*H),X=Math.round(Math.max(0,Math.min(W-1,o.x))),Y=Math.round(Math.max(0,Math.min(H-1,o.y))),s=(Y*W+X)*4,pusto=q[s+3]<160,S=[q[s],q[s+1],q[s+2]],F=rgb(KOL[o.c]);
  const ten=i=>{const k=i*4;return pusto?q[k+3]<160:q[k+3]>=160&&Math.abs(q[k]-S[0])+Math.abs(q[k+1]-S[1])+Math.abs(q[k+2]-S[2])<70};
  const st=[Y*W+X];let L=W,P=0,g0=W,g1=-1,d0=W,d1=-1,ile=0;M[st[0]]=1;
  while(st.length){const i=st.pop(),y=(i/W)|0;let a=i-y*W,b=a;while(a>0&&!M[y*W+a-1]&&ten(y*W+a-1))M[y*W+--a]=1;while(b<W-1&&!M[y*W+b+1]&&ten(y*W+b+1))M[y*W+ ++b]=1;ile+=b-a+1;if(a<L)L=a;if(b>P)P=b;if(!y){g0=Math.min(g0,a);g1=Math.max(g1,b)}if(y===H-1){d0=Math.min(d0,a);d1=Math.max(d1,b)}
    for(const z of[y-1,y+1]){if(z<0||z>=H)continue;let w=false;for(let c=a;c<=b;c++){const j=z*W+c;if(!M[j]&&ten(j)){if(!w){st.push(j);M[j]=1;w=true}}else if(!M[j])w=false;else w=w&&true}}}
  if(pusto&&(L===0||P===W-1||(g1>=0&&(cz===0||g1-g0>W*.62))||(d1>=0&&(cz===2||d1-d0>W*.62))))return false;
  const zm=(i,k)=>{if(pusto){const a=q[k+3]/255;for(let c=0;c<3;c++)q[k+c]=q[k+c]*a+F[c]*(1-a);q[k+3]=255}else{const t=M[i]===1?1:Math.max(0,1-(Math.abs(q[k]-S[0])+Math.abs(q[k+1]-S[1])+Math.abs(q[k+2]-S[2]))/330);for(let c=0;c<3;c++)q[k+c]+=(F[c]-S[c])*t}};
  let brz=[];for(let i=0;i<M.length;i++)if(M[i]===1){const x0=i%W;if(x0&&!M[i-1])brz.push(i-1);if(x0<W-1&&!M[i+1])brz.push(i+1);if(i>=W&&!M[i-W])brz.push(i-W);if(i<M.length-W&&!M[i+W])brz.push(i+W)}
  for(let r=0;r<2;r++){const d=[];for(const i of brz)if(!M[i]){M[i]=2;const x0=i%W;if(!r)for(const j of[x0?i-1:i,x0<W-1?i+1:i,i>=W?i-W:i,i<M.length-W?i+W:i])if(!M[j])d.push(j)}brz=d} // dwa piksele pod kreskę, żeby nie było jasnej obwódki
  for(let i=0;i<M.length;i++)if(M[i])zm(i,i*4);x.putImageData(im,0,0);return true}
const ruch=(x,o,cz)=>o.t==='w'?wylej(x,o,cz):o.t==='n'?(nakl(x,o),true):(kreska(x,o),true);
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
const k_=(c,g,p)=>({t:'k',c,g,p}),w_=(c,x,y)=>({t:'w',c,x,y}),n_=(n,x,y,s,r,m)=>({t:'n',n,x,y,s:s||1,r:r||0,m:!!m});
const PRZ=[[
 [k_(0,0,luk(450,390,250,235,110,-290+0,3).concat([364,612,362,720])),k_(0,0,[536,610,540,720]),k_(0,0,[364,612,420,626,480,626,536,610]),w_(2,450,400),w_(2,450,690),n_('rogi',450,170,1.15),n_('oczyzle',450,330,1.05),n_('usmiech',450,505,1),k_(7,1,[285,450,290,452]),k_(7,1,[612,450,617,452])],
 [k_(0,0,[250,250,262,190,300,150,370,140,530,140,600,150,640,190,652,260,650,440,640,540,590,590,540,600,540,720]),k_(0,0,[250,250,250,440,258,540,310,590,360,600,360,720]),w_(7,450,420),n_('uszykota',450,120,1.15),n_('okulary',450,330,1.2),n_('wasy',450,500,1.1),n_('ryjek',450,440,.6)],
 [k_(0,0,luk(450,380,210,250,0,360,5)),k_(0,0,[370,600,362,720]),k_(0,0,[530,600,540,720]),w_(5,450,380),w_(5,450,690),n_('czapka',450,130,.95),n_('oczy',450,330,1),n_('jezyk',450,510,1),n_('nos',450,420,.55)],
 [k_(0,0,luk(450,390,290,200,60,-240,7).concat([370,570,360,720])),k_(0,0,[590,566,540,600,540,720]),w_(3,450,420),w_(3,450,680),n_('szypulki',450,200,1.1),n_('kly',450,430,1.2),n_('korona',450,90,.9)]
],[
 [k_(0,0,[360,0,350,60,250,130,210,290,230,470,300,600,330,720]),k_(0,0,[540,0,550,60,650,130,690,290,670,470,600,600,570,720]),w_(5,450,300),n_('reka',160,250,1,0,1),n_('reka',740,250,1),n_('guziki',450,330,1.1),k_(3,0,[280,520,340,500,400,530,460,505,520,535,580,508,625,525])],
 [k_(0,0,[360,0,356,80,300,150,300,560,330,640,330,720]),k_(0,0,[540,0,544,80,600,150,600,560,570,640,570,720]),w_(2,450,300),n_('macka',170,300,1,0,1),n_('macka',730,300,1),n_('muszka',450,110,1),n_('kieszen',450,410,.9)],
 [k_(0,0,[360,0,340,70,230,170,160,340,190,520,290,620,330,720]),k_(0,0,[540,0,560,70,670,170,740,340,710,520,610,620,570,720]),w_(6,450,360),n_('skrzydlo',110,240,.95,0,1),n_('skrzydlo',790,240,.95),n_('pepek',450,420,1),n_('szalik',450,90,1.05)],
 [k_(0,0,[360,0,350,120,330,300,330,720]),k_(0,0,[540,0,550,120,570,300,570,720]),w_(3,450,300),n_('szczypce',200,260,1,-.2,1),n_('szczypce',700,260,1,.2),k_(0,1,[350,200,550,200]),k_(0,1,[345,340,555,340]),k_(0,1,[340,480,560,480]),n_('serce',450,600,.7)]
],[
 [k_(0,0,[330,0,330,120,300,220,300,470]),k_(0,0,[570,0,570,120,600,220,600,470]),k_(0,0,[430,470,430,260,450,230,470,260,470,470]),k_(0,0,[300,470,430,470]),k_(0,0,[470,470,600,470]),w_(4,380,200),n_('but',300,560,1.05,0,1),n_('but',600,560,1.05)],
 [k_(0,0,[330,0,340,130,390,170,390,250]),k_(0,0,[570,0,560,130,510,170,510,250]),k_(0,0,[390,250,510,250]),w_(2,450,90),n_('sprezyna',450,390,1.25)],
 [k_(0,0,[330,0,300,160,300,330]),k_(0,0,[570,0,600,160,600,330]),k_(0,0,[300,330,600,330]),w_(7,450,160),n_('kolo',300,440,1),n_('kolo',600,440,1),k_(0,0,[390,440,510,440])],
 [k_(0,0,[330,0,340,160,290,260,290,420]),k_(0,0,[570,0,560,160,610,260,610,420]),k_(0,0,[400,420,410,300,450,260,490,300,500,420]),k_(0,0,[290,420,400,420]),k_(0,0,[500,420,610,420]),w_(3,450,150),n_('stopazaby',285,520,1,0,1),n_('stopazaby',615,520,1)]
]];
return{W,H,KOL,GR,SZYJA,plotno,kreska,nakl,ruch,narysuj,zloz,stwor,styk,PRZ};
})();
