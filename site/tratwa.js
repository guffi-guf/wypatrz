'use strict';
/* ---------- TRATWA ----------
   W tratwie jest dziura. Trzeba ją wypełnić klockami, zanim dopłynie rekin. Rejs to pięć tratw.
   Plansze układa tratwa-uklad.js (TrUklad). Otwieranie: Tratwa.otworz().
   Każda tratwa płynie przez inną krainę (KR), a następny rejs zaczyna się od kolejnej. */
window.Tratwa=(()=>{
const D=document,Q=s=>D.querySelector(s),BASE='img/tratwa/',U=TrUklad,ILE=5;
const KOL=[['#ff7b6b','#e23b36','#8f1d1d'],['#ffdf5c','#f7a90f','#a86404'],['#5fc3ff','#1f7fe6','#0d4394'],['#a5e35a','#53ae2c','#2a6b12'],['#c793ff','#8743d8','#4c1c8f'],['#ffa6cf','#ea4f97','#94235a'],['#6fe6d8','#17a79a','#0a625a'],['#ffb56b','#f0751f','#93400a']];
const NAZ={latwy:'Łatwy',sredni:'Średni',trudny:'Trudny'},OPIS={latwy:'3 klocki, tylko przesuwasz',sredni:'4 klocki, tylko przesuwasz',trudny:'5 klocków, stuknięcie obraca'};
const zap=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},odcz=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
D.body.insertAdjacentHTML('beforeend',`<section id="tra" aria-label="Tratwa"><canvas id="trC"></canvas>
 <div id="trH"><button type="button" id="trDom" aria-label="Wyjdź z gry"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div id="trN" role="status"></div><button type="button" id="trPod"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.7.500 1 1.200 1 2.100h5c0-.9.3-1.600 1-2.100A6 6 0 0 0 12 3z"/></svg>Pomóż</button></div>
 <button type="button" id="trOdw" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M8 7L3 12l5 5M16 7l5 5-5 5"/></svg>Odwróć</button>
 <div id="trT" role="status"></div>
 <div class="tro" id="trStart"><div class="kar"><button type="button" class="trz" id="trZ" aria-label="Zamknij">×</button><h2>Tratwa</h2><canvas id="trOb" width="640" height="330" aria-hidden="true"></canvas><p>Załataj dziurę klockami, zanim dopłynie rekin!</p><p class="trs">Zagraj samemu</p><div id="trPo">${Object.keys(NAZ).map(k=>`<button type="button" data-p="${k}"><b>${NAZ[k]}</b><small>${OPIS[k]}</small><i></i></button>`).join('')}</div></div></div>
 <div class="tro" id="trKon"><div class="kar"><h2></h2><div id="trG"></div><p id="trO"></p><button type="button" class="trg" id="trJ">Jeszcze raz</button><button type="button" class="trj" id="trI">Zmień poziom</button><button type="button" class="trj" id="trW">Wyjdź</button></div></div></section>`);
const R=Q('#tra'),C=Q('#trC'),X=C.getContext('2d');
/* ---------- obrazki ---------- */
const Z={},NAZWY=['rekin','gwiazda'];let gotowe=false;
/* kraina: cztery obrazki (morze, pokład, skrzynka, załoga). pole – kwadrat na dziurę w obrazku pokładu, skrz – wnętrze skrzynki, z – wycinki załogi,
   zag – gdzie stoi żagiel, st – wysokość, na której siedzą zwierzaki, du – największy zwierzak, br – jasny i ciemny brzeg dziury, zam – zamek kufra (nie rozciąga się) */
const KR={
laguna:{pole:[196,82,816,702],skrz:[88,67,594,361],zag:[343,-464],st:76,du:230,br:['rgba(255,226,170,.95)','#5b3214'],z:{zagiel:[0,0,323,368],lis:[327,0,195,230],zaba:[526,0,165,160],osmio:[695,0,161,185],mis:[0,372,168,230],jez:[172,372,198,229]}},
piraci:{pole:[160,274,930,1044],skrz:[98,93,704,437],zam:[340,462],zag:[125,-300],st:243,du:196,br:['rgba(255,214,150,.95)','#4d270d'],z:{zagiel:[0,0,347,477],lis:[351,0,157,177],zaba:[512,0,146,143],osmio:[662,0,140,145],mis:[0,481,157,179],jez:[161,481,140,127]}},
dzungla:{pole:[200,82,810,692],skrz:[87,61,593,355],zag:[303,-462],st:76,du:236,br:['rgba(255,244,170,.95)','#39420f'],z:{zagiel:[0,0,409,330],lis:[413,0,207,230],zaba:[624,0,176,215],osmio:[0,334,217,203],mis:[221,334,188,230],jez:[413,334,201,228]}},
lody:{pole:[198,82,810,694],skrz:[93,73,599,367],zag:[343,-464],st:76,du:236,br:['#ffffff','#5f86ad'],z:{zagiel:[0,0,324,320],lis:[328,0,202,230],zaba:[534,0,156,230],osmio:[694,0,151,230],mis:[0,324,196,230],jez:[200,324,199,230]}}};
const KOLEJ=Object.keys(KR),CZ=['morze','poklad','skrzynka','zaloga'],obraz=n=>new Promise((ok,zle)=>{if(Z[n])return ok();const i=new Image();i.onload=()=>{Z[n]=i;ok()};i.onerror=zle;i.src=BASE+n+'.webp'});
const mam=k=>CZ.every(c=>Z[k+'-'+c]),kraina=k=>Promise.all(CZ.map(c=>obraz(k+'-'+c))),pierwsza=()=>(odcz('wypatrz.tratwa.kraina',0)|0)%KOLEJ.length;
function wczytaj(k){ // k – kraina, od której zaczynamy; następna dociąga się w tle
  k=k==null?pierwsza():k;return Promise.all([...NAZWY.map(obraz),kraina(KOLEJ[k])]).then(()=>{gotowe=true;if(!S||S.stan==='koniec'){okladka(KOLEJ[k]);if(!S&&vw){X.setTransform(dpr,0,0,dpr,0,0);morze(X,KOLEJ[k])}}kraina(KOLEJ[(k+1)%KOLEJ.length]).catch(()=>{})})}
const plot=(w,h)=>{const c=D.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
/* klocek z pomalowanych desek: obrys, grubość, światło z lewej góry, słoje i gwoździe; światło nie obraca się razem z klockiem */
const PAM=new Map();
function maska(c,s,pad,luz,r){ // zaokrąglony kształt z kwadratów o boku s
  const[w,h]=U.wym(c),k=plot(w*s+2*pad,h*s+2*pad),x=k.getContext('2d'),m=new Set(c.map(String)),d=luz+r;x.translate(pad,pad);x.lineJoin='round';x.lineWidth=2*r;x.beginPath();
  const ma=(a,b)=>m.has(a+','+b);
  for(const[a,b]of c){const X0=a*s+(ma(a-1,b)?-1:d),X1=(a+1)*s-(ma(a+1,b)?-1:d);x.rect(X0,b*s+d,X1-X0,s-2*d);const Y0=b*s+(ma(a,b-1)?-1:d),Y1=(b+1)*s-(ma(a,b+1)?-1:d);x.rect(a*s+d,Y0,s-2*d,Y1-Y0);if(ma(a+1,b)&&ma(a,b+1)&&ma(a+1,b+1))x.rect((a+1)*s-d-1,(b+1)*s-d-1,2*d+2,2*d+2)}
  x.fill();if(r>0)x.stroke();return k}
function barwa(m,k){const c=plot(m.width,m.height),x=c.getContext('2d');x.drawImage(m,0,0);x.globalCompositeOperation='source-in';x.fillStyle=k;x.fillRect(0,0,c.width,c.height);return c}
function klocek(c,s,kol){
  s=Math.round(s);const id=U.kl(c)+'|'+s+'|'+kol;if(PAM.has(id))return PAM.get(id);
  const[J,B,K]=KOL[kol],[w,h]=U.wym(c),pad=Math.ceil(s*.22),m=maska(c,s,pad,s*.028,s*.13),k=plot(m.width,m.height),x=k.getContext('2d'),gr=s*.085,ob=Math.max(1.2,s*.022);
  const ciem=barwa(m,K),obr=barwa(m,'rgba(20,12,40,.92)');for(let i=0;i<12;i++){const a=i*Math.PI/6;x.drawImage(obr,Math.cos(a)*ob,Math.sin(a)*ob);x.drawImage(obr,Math.cos(a)*ob,Math.sin(a)*ob+gr)}for(let i=0;i<=gr;i+=1)x.drawImage(ciem,0,i);
  // twarz klocka
  const f=plot(m.width,m.height),y=f.getContext('2d');y.drawImage(m,0,0);y.globalCompositeOperation='source-atop';const g=y.createLinearGradient(0,pad,w*s*.35,pad+h*s);g.addColorStop(0,J);g.addColorStop(1,B);y.fillStyle=g;y.fillRect(0,0,f.width,f.height);
  const l=(z=>()=>{z=(z*16807)%2147483647;return z/2147483647})(kol*977+c.length*131+s);
  for(const[a,b]of c){const X0=pad+a*s,Y0=pad+b*s;y.fillStyle=`rgba(${l()<.5?'255,255,255':'60,20,0'},${.03+l()*.05})`;y.fillRect(X0,Y0,s,s);y.strokeStyle='rgba(50,15,0,.13)';y.lineWidth=Math.max(1,s*.016);for(let i=0;i<4;i++){const yy=Y0+s*(.17+.22*i+l()*.05),q=(l()-.5)*s*.09;y.beginPath();y.moveTo(X0,yy);y.bezierCurveTo(X0+s*.3,yy+q,X0+s*.7,yy-q,X0+s,yy);y.stroke()}}
  const ma=new Set(c.map(String));y.lineWidth=Math.max(1,s*.028);for(const[a,b]of c){const X0=pad+a*s,Y0=pad+b*s;if(ma.has((a+1)+','+b)){y.strokeStyle='rgba(40,8,0,.30)';y.beginPath();y.moveTo(X0+s,Y0+s*.06);y.lineTo(X0+s,Y0+s*.94);y.stroke();y.strokeStyle='rgba(255,255,255,.28)';y.beginPath();y.moveTo(X0+s+s*.028,Y0+s*.06);y.lineTo(X0+s+s*.028,Y0+s*.94);y.stroke()}if(ma.has(a+','+(b+1))){y.strokeStyle='rgba(40,8,0,.30)';y.beginPath();y.moveTo(X0+s*.06,Y0+s);y.lineTo(X0+s*.94,Y0+s);y.stroke();y.strokeStyle='rgba(255,255,255,.28)';y.beginPath();y.moveTo(X0+s*.06,Y0+s+s*.028);y.lineTo(X0+s*.94,Y0+s+s*.028);y.stroke()}}
  const brzeg=(kl,sg)=>{for(let i=1;i<=6;i++){const e=plot(m.width,m.height),q=e.getContext('2d');q.drawImage(m,0,0);q.globalCompositeOperation='destination-out';q.drawImage(m,sg*i*s*.017,sg*i*s*.021);q.globalCompositeOperation='source-in';q.fillStyle=kl;q.fillRect(0,0,e.width,e.height);y.drawImage(e,0,0)}};brzeg('rgba(255,255,255,.17)',1);brzeg('rgba(40,0,30,.10)',-1);
  for(const[a,b]of c){const cx=pad+(a+.5)*s,cy=pad+(b+.5)*s,r=s*.058;for(const q of[-1,1]){const xx=cx+q*s*.27;y.fillStyle='rgba(40,10,0,.35)';y.beginPath();y.arc(xx+r*.2,cy+r*.35,r*1.12,0,7);y.fill();const n=y.createRadialGradient(xx-r*.4,cy-r*.4,r*.1,xx,cy,r);n.addColorStop(0,'#fff');n.addColorStop(1,'#b9bfcc');y.fillStyle=n;y.beginPath();y.arc(xx,cy,r,0,7);y.fill()}}
  x.drawImage(f,0,0);k.pad=pad;PAM.set(id,k);if(PAM.size>160)PAM.delete(PAM.keys().next().value);return k}

/* ---------- układ ekranu ---------- */
let vw=0,vh=0,dpr=1,E={};
function rozmiar(){vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,Math.sqrt(2.6e6/(vw*vh))));C.width=vw*dpr;C.height=vh*dpr;uklad()}
function uklad(){ // E.P – bok kwadratu na dziurę; wokół niego tratwa, nad nią załoga, pod nią pas wody z rekinem i skrzynka z klockami
  const szer=vw>vh*1.05,net=!!(S&&S.net),duz=vw>=700&&vh>=600,lista=net?(duz?54:42):0,hd=duz?78:60;R.classList.toggle('szer',szer);let P,px,py,za,sk,tor,dol;
  if(szer){const g=hd-6;za=Math.min(vh*.17,vw*.085,150);P=Math.min(vw*.40,(vh-g-za*.8-10)/1.07);px=Math.max(P*.23+6,(vw*.53-P)/2);py=g+za*.8;dol=Math.min(vh-4,py+P*1.17);const x=Math.max(vw*.545,px+P*1.25);sk={x,y:g+lista+(net?4:2),w:vw-x-8};sk.h=vh-sk.y-5;tor={x0:Math.max(vw>900?330:262,px+P*1.05+za*.45+22),x1:vw-(vw>900?200:160),y:34}}
  else{const g=hd+lista,pas=Math.min(48,vh*.058),tm=Math.max(112,vh*.25);za=Math.min(vw*.235,vh*.118,150);P=Math.min(vw*.775,(vh-g-za-6-pas-tm)/1.19);const luz=Math.max(0,vh-g-za-6-P*1.19-pas-tm),doS=Math.min(luz,Math.max(0,P*.86-tm));px=(vw-P)/2;py=g+za+6+(luz-doS)*.5;dol=py+P*1.19;sk={x:5,y:dol+pas*.78,w:vw-10};sk.h=vh-sk.y-4;tor={x0:38,x1:vw-34,y:dol+pas*.30}}
  const bok=P/.815,fr=Math.max(12,Math.min(28,Math.min(sk.w,sk.h)*.085));E={szer,P,px,py,za,sk,fr,tor,dol,bok,dx:px-(bok-P)/2,dy:py-(bok-P)/2,tac:{x:sk.x+fr,y:sk.y+fr*.9,w:sk.w-2*fr,h:sk.h-fr*1.95}};
  R.style.setProperty('--tx',px+P/2+'px');R.style.setProperty('--lx',sk.x+'px');R.style.setProperty('--ly',(szer?hd-4:duz?76:60)+'px');R.style.setProperty('--lw',sk.w+'px');if(!S||!S.p)return;
  const p=S.p;S.c=Math.min(P*.985/Math.max(p.w,p.h,5),96);S.ox=E.dx+(bok-p.w*S.c)/2;S.oy=E.dy+(bok-p.h*S.c)/2;
  // miejsca na klocki: tyle rzędów, żeby były jak największe
  const n=S.k.length,od=U.POZ[S.poz].odw?48:0,T={...E.tac,h:E.tac.h-od};let naj=null;for(let rz=1;rz<=3;rz++){const ko=Math.ceil(n/rz),b=Math.min(T.w/ko,T.h/rz);if(!naj||b>naj.b)naj={b,rz,ko}}
  S.k.forEach(k=>{const i=k.i,r=Math.floor(i/naj.ko),w=Math.min(naj.ko,n-r*naj.ko),m=Math.max(...U.wym(k.c));k.sx=T.x+T.w*((i%naj.ko)+.5)/w;k.sy=T.y+T.h*(r+.5)/naj.rz;k.st=Math.min(S.c*.86,Math.min(T.w/w,T.h/naj.rz)/(Math.max(m,3)+.35))});
  const o=Q('#trOdw');o.style.left=T.x+T.w/2+'px';o.style.top=T.y+T.h+2+'px';
}
/* ---------- stan ---------- */
let S=null,raf=0,ost=0,czas=0,W=null; // W – trzymany klocek
const HEROSI=['lis','zaba','osmio','mis','jez'];
function plansza(){
  const p=U.plansza(S.ziarna[S.nr],S.poz),kol=KOL.map((_,i)=>i).sort((a,b)=>U_los(S.ziarna[S.nr]+a*37)-U_los(S.ziarna[S.nr]+b*37));
  S.p=p;S.cel=new Set(p.cel.map(String));S.k=p.klocki.map((k,i)=>({i,t:k.t,c:k.c,roz:k,kol:kol[i%8],na:null,x:0,y:0,sk:0,wx:null,drg:0}));S.t=0;S.lim=U.POZ[S.poz].sek;S.nast=null;S.zeg=S.net&&S.kon?{t0:0,c0:performance.now(),c1:S.kon}:null;S.krP=S.kr;S.kr=ktora(S.nr);S.stan='wplywa';S.a=0;S.wyb=null;S.pods=0;W=null;uklad();S.k.forEach(k=>{k.wx=null});hud();
}
/* kolejność krain: sam – po kolei, dalej od miejsca, w którym skończył się poprzedni rejs; online – z ziarna, więc wszyscy widzą to samo */
function ktora(nr){
  const k=(S.kr0+nr)%KOLEJ.length,n=(k+1)%KOLEJ.length;if(!S.net)zap('wypatrz.tratwa.kraina',n);kraina(KOLEJ[n]).catch(()=>{});
  if(mam(KOLEJ[k]))return KOLEJ[k];kraina(KOLEJ[k]).then(()=>{if(S&&S.nr===nr){S.kr=KOLEJ[k]}},()=>{});return S.kr||KOLEJ.find(mam)}
const U_los=z=>{const v=Math.sin(z*12.9898)*43758.5453;return v-Math.floor(v)};
function nowa(poz,ziarna,net,nr){ // net: tratwa czeka za ekranem, aż serwer da znak
  S={poz,ziarna:ziarna||[...Array(ILE)].map(()=>Math.floor(Math.random()*2e9)),nr:nr||0,kr0:net?ziarna[0]%KOLEJ.length:pierwsza(),gw:[],czasy:[],net:!!net,czekaj:!!net,p:null,k:[],isk:[],nap:[]};plansza();if(net)S.stan='czeka';podpowiedzTekst()}
function podpowiedzTekst(){const t={latwy:'Przeciągnij klocki do dziury',sredni:'Przeciągnij klocki do dziury',trudny:'Stuknij klocek, żeby go obrócić',mistrz:'Stuknij klocek, żeby go obrócić'}[S.poz],k='wypatrz.tratwa.umie.'+S.poz;if(!odcz(k,false)&&S.nr===0){Q('#trT').textContent=t;Q('#trT').className='on';Q('#trT').style.top=dymekY()}}
const dymekY=()=>Math.min(vh-8,E.dol)+'px'; // dolny brzeg dymka: na tratwie, nad klockami
let dyT=0;function dymek(t){const e=Q('#trT');clearTimeout(dyT);e.textContent=t;e.className='on';e.style.top=dymekY();dyT=setTimeout(()=>{e.className=''},2600)}
const zajete=bez=>{const m=new Map();for(const k of S.k)if(k!==bez&&k.na)for(const[x,y]of k.c)m.set((x+k.na[0])+','+(y+k.na[1]),k);return m};
function pasuje(k,a,b,z){return k.c.every(([x,y])=>{const q=(x+a)+','+(y+b);return S.cel.has(q)&&!z.has(q)})}
function miejsce(k,px,py){ // najbliższe dobre pole dla klocka trzymanego lewym górnym rogiem w (px,py)
  const fx=(px-S.ox)/S.c,fy=(py-S.oy)/S.c,z=zajete(k);let n=null;for(let a=Math.floor(fx)-1;a<=fx+2;a++)for(let b=Math.floor(fy)-1;b<=fy+2;b++){const d=Math.hypot(a-fx,b-fy);if(d<.82&&(!n||d<n.d)&&pasuje(k,a,b,z))n={a,b,d}}return n}
function poloz(k,a,b){k.na=[a,b];k.sk=1;S.wyb=k;dz('stuk');wibr(12);iskry(S.ox+(a+U.wym(k.c)[0]/2)*S.c,S.oy+(b+U.wym(k.c)[1]/2)*S.c,5,'#fff');Q('#trT').className='';zap('wypatrz.tratwa.umie.'+S.poz,true);if(S.k.reduce((s,q)=>s+(q.na?q.c.length:0),0)===S.cel.size)gotoweT()}
function obroc(k,lus){
  const c=lus?U.lustro(k.c):U.obrot(k.c);k.c=c;k.drg=lus?0:-Math.PI/2;k.lus=lus?1:0;S.wyb=k;dz('klik');uklad()}
function gwiazdy(){const q=S.t/S.lim;return q<1/3?3:q<2/3?2:q<1?1:0}
function gotoweT(){
  const g=gwiazdy();S.stan='gotowe';S.a=0;S.gw.push(g);S.czasy.push(S.t);dz('hura',g);wibr([20,40,30]);if(!S.net)napis(['Uff!','Dobrze!','Świetnie!','Wspaniale!'][g],E.dx+E.bok/2,E.dy+E.bok*.5);for(let i=0;i<3;i++)iskry(E.dx+E.bok*(.2+.3*i),E.dy+E.bok*.3,10);hud();if(Tratwa.naTratwe)Tratwa.naTratwe(S.nr,g,S.t);
}
function koniecCzasu(){
  S.stan='rekin';S.a=0;W=null;S.gw.push(0);S.czasy.push(S.lim);dz('buu');napis('Rekin był szybszy!',E.dx+E.bok/2,E.dy+E.bok*.45);S.k.forEach(k=>{k.c=k.roz.roz;k.na=[k.roz.x,k.roz.y];k.sk=1});uklad();hud();if(Tratwa.naTratwe)Tratwa.naTratwe(S.nr,0,S.lim)}
/* --- online: serwer mówi, ile zostało czasu i kiedy płynie następna tratwa --- */
function zegar(ms){if(!S)return;const n=performance.now();S.kon=n+Math.max(1,ms);if(S.nast==null)S.zeg={t0:S.t,c0:n,c1:S.kon}} // rekin dopłynie dokładnie wtedy, gdy skończy się czas
function koniecRundy(){if(!S||!S.net)return;S.zeg=null;if(S.stan==='gra'||S.stan==='wplywa'){S.t=S.lim;koniecCzasu()}}
function nastepna(nr,ms){if(!S)return;S.nast=nr;S.kon=performance.now()+Math.max(1,ms);S.zeg=null;if(S.stan==='gra'||S.stan==='wplywa'||S.stan==='koniec'){dalej();return}S.czekaj=false;S.a=S.stan==='gotowe'?1.05:2.6}
function rusz(){if(S&&S.stan==='czeka'){S.stan='wplywa';S.a=0}}
function dalej(){S.nr=S.nast!=null?S.nast:S.nr+1;S.czekaj=S.net;if(S.nr>=S.ziarna.length){S.stan='koniec';if(!S.net)karta();return}plansza()}
function pomoz(){ // rozwiązanie pasujące do tego, co już leży; jak go nie ma, zdejmujemy to, co przeszkadza
  if(!S||S.stan!=='gra')return;const kar=S.lim/3;let r=dopelnij();if(!r){S.k.forEach(k=>{if(k.na&&(U.kl(k.c)!==U.kl(k.roz.roz)||k.na[0]!==k.roz.x||k.na[1]!==k.roz.y))k.na=null});r=dopelnij()}
  if(!r)return;const q=r.sort((a,b)=>b.c.length-a.c.length)[0];S.t=Math.max(S.t,Math.min(S.lim*.93,S.t+kar));S.pods++;const k=q.k;k.c=q.c;uklad();poloz(k,q.a,q.b);napis('Rekin bliżej!',E.dx+E.bok/2,E.dy+E.bok*.86,'#ffd21f');hud()}
function dopelnij(){
  const wol=new Set(S.cel);for(const q of zajete().keys())wol.delete(q);const kk=S.k.filter(k=>!k.na),pol=kk.map(k=>U.POZ[S.poz].obr?U.polozenia(k.c,U.POZ[S.poz].odw):[k.c]),uz=new Set(),w=[];
  const idz=()=>{if(!wol.size)return true;let m=null;for(const q of wol){const[x,y]=q.split(',').map(Number);if(!m||y<m[1]||y===m[1]&&x<m[0])m=[x,y]}
    for(let i=0;i<kk.length;i++){if(uz.has(i))continue;for(const c of pol[i]){const a=m[0]-c[0][0],b=m[1]-c[0][1],q=c.map(([x,y])=>(x+a)+','+(y+b));if(q.some(z=>!wol.has(z)))continue;q.forEach(z=>wol.delete(z));uz.add(i);w.push({k:kk[i],c,a,b});if(idz())return true;w.pop();uz.delete(i);q.forEach(z=>wol.add(z))}}return false};return idz()?w:null}

/* ---------- palec ---------- */
function gdzie(k){ // lewy górny róg klocka i rozmiar kwadratu
  if(W&&W.k===k&&W.ru)return{x:W.x,y:W.y,s:S.c};if(k.na)return{x:S.ox+k.na[0]*S.c,y:S.oy+k.na[1]*S.c,s:S.c};const[w,h]=U.wym(k.c);return{x:k.sx-w*k.st/2,y:k.sy-h*k.st/2,s:k.st}}
function traf(px,py){let n=null;for(let i=S.k.length-1;i>=0;i--){const k=S.k[i],g=gdzie(k);for(const[x,y]of k.c){const cx=g.x+(x+.5)*g.s,cy=g.y+(y+.5)*g.s,d=Math.max(Math.abs(px-cx),Math.abs(py-cy))-g.s/2;if(d<=0)return k;if(d<(k.na?0:16)&&(!n||d<n.d))n={k,d}}}return n&&n.k}
C.addEventListener('pointerdown',e=>{
  e.preventDefault();if(!S||S.stan!=='gra'||W||e.button>0)return;const r=C.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,k=traf(px,py);if(!k)return;try{C.setPointerCapture(e.pointerId)}catch(_){}
  const g=gdzie(k);W={k,id:e.pointerId,x0:px,y0:py,u:(px-g.x)/g.s,v:(py-g.y)/g.s,ru:false,my:e.pointerType==='mouse',t:performance.now(),byl:k.na};S.wyb=k;S.k.push(S.k.splice(S.k.indexOf(k),1)[0])});
C.addEventListener('pointermove',e=>{
  if(!W||e.pointerId!==W.id)return;const r=C.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;if(!W.ru){if(Math.hypot(px-W.x0,py-W.y0)<8)return;W.ru=true;W.k.na=null;dz('hop')}
  const[w,h]=U.wym(W.k.c),up=W.my?0:Math.min(70,S.c*1.05);W.x=px-Math.max(0,Math.min(w,W.u))*S.c;W.y=py-Math.max(0,Math.min(h,W.v))*S.c-up;W.m=miejsce(W.k,W.x,W.y)});
function pusc(e){
  if(!W||e.pointerId!==W.id)return;const w=W,k=w.k;W=null;if(!S||S.stan!=='gra')return;
  if(!w.ru){if(k.na){k.na=null;dz('klik')}else if(U.POZ[S.poz].obr)obroc(k);else k.trz=1;return}
  k.wx=w.x;k.wy=w.y;k.ws=S.c;k.lot=0;if(w.m&&e.type!=='pointercancel'){k.wx=null;poloz(k,w.m.a,w.m.b)}else dz('klik')}
C.addEventListener('touchstart',e=>e.preventDefault(),{passive:false}); // bez tego Chrome gubi pierwsze stuknięcie w przycisk zaraz po szybkim przeciągnięciu
C.addEventListener('pointerup',pusc);C.addEventListener('pointercancel',pusc);R.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- efekty i dźwięki ---------- */
function iskry(x,y,n,k){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=60+Math.random()*190;S.isk.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,t:0,T:.6+Math.random()*.5,r:Math.random()*6,vr:(Math.random()-.5)*9,s:k?3+Math.random()*4:15+Math.random()*13,k})}}
function napis(tx,x,y,k){S.nap.push({tx,x,y,k:k||'#ffd21f',t:0})}
function wibr(v){if(navigator.vibrate&&!cicho())try{navigator.vibrate(v)}catch(e){}}
let A=null;const cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
function dz(k,v){if(cicho())return;try{A=A||new (window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume();const t=A.currentTime,ton=(f,d,o,g,ty,f2)=>{const s=A.createOscillator(),q=A.createGain();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t+o);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+o+d);q.gain.setValueAtTime(.0001,t+o);q.gain.exponentialRampToValueAtTime(g,t+o+.012);q.gain.exponentialRampToValueAtTime(.0008,t+o+d);s.connect(q).connect(A.destination);s.start(t+o);s.stop(t+o+d+.05)};
  if(k==='stuk'){ton(190,.10,0,.22,'sine',95);ton(520,.07,.01,.06)}else if(k==='klik')ton(430,.06,0,.08,'triangle',560);else if(k==='hop')ton(330,.08,0,.06,'sine',480);else if(k==='hura')[523,659,784,1047,1319].slice(0,2+v).forEach((f,i)=>ton(f,.24,i*.10,.12));else if(k==='buu')[330,262,196].forEach((f,i)=>ton(f,.26,i*.16,.11));else if(k==='tik')ton(880,.05,0,.05,'square');else if(k==='rekord')[523,659,784,1047,1319,1568].forEach((f,i)=>ton(f,.26,i*.10,.12))}catch(e){}}

/* ---------- krok ---------- */
function krok(dt){
  czas+=dt;S.a+=dt;
  if(S.stan==='wplywa'&&S.a>.75){S.stan='gra';S.a=0}
  else if(S.stan==='gra'&&!S.net){S.t+=dt;const z=Math.ceil(S.lim-S.t);if(z!==S.zs){S.zs=z;if(z<=5&&z>0)dz('tik')}if(S.t>=S.lim)koniecCzasu()}
  if(S.net&&S.zeg&&(S.stan==='gra'||S.stan==='wplywa'||S.stan==='gotowe')){const q=S.zeg,n=performance.now(),z=Math.ceil((q.c1-n)/1000);S.t=q.t0+(S.lim-q.t0)*Math.min(.995,(n-q.c0)/(q.c1-q.c0));if(z!==S.zs){S.zs=z;if(z<=5&&z>0&&S.stan==='gra')dz('tik')}}
  else if(S.stan==='gotowe'&&S.a>1.9&&!S.czekaj)dalej();else if(S.stan==='rekin'&&S.a>3.4&&!S.czekaj)dalej();
  for(const k of S.k){k.sk=Math.max(0,k.sk-dt*4);k.drg*=Math.exp(-dt*16);if(Math.abs(k.drg)<.01)k.drg=0;k.lus=Math.max(0,(k.lus||0)-dt*6);k.trz=Math.max(0,(k.trz||0)-dt*3);if(k.wx!=null&&(k.lot+=dt*6)>=1)k.wx=null}
  for(const p of S.isk){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;p.r+=p.vr*dt}S.isk=S.isk.filter(p=>p.t<p.T);for(const n of S.nap)n.t+=dt;S.nap=S.nap.filter(n=>n.t<1.5)}

/* ---------- rysowanie ---------- */
const wyg=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
const PD=new Map();function pod(id,rob){ // gotowe warstwy w rozdzielczości ekranu, żeby nie skalować dużych obrazków co klatkę
  let c=PD.get(id);if(!c){c=rob();PD.set(id,c);if(PD.size>9)PD.delete(PD.keys().next().value)}return c}
function morze(x,k,al){ // tło na cały ekran; w poziomie widać mniej nieba
  const c=pod(['m',k,vw,vh,dpr]+'',()=>{const i=Z[k+'-morze'],c=plot(vw*dpr,vh*dpr),q=c.getContext('2d'),s=Math.max(c.width/i.width,c.height/i.height),h=i.height*s;q.imageSmoothingQuality='high';q.drawImage(i,(c.width-i.width*s)/2,-Math.min(Math.max(0,h-c.height),E.szer?h*.10:0),i.width*s,h);return c});if(al!=null)x.globalAlpha=al;x.drawImage(c,0,0,vw,vh);x.globalAlpha=1}
function falki(x){ // ruchome grzbiety fal
  const y0=E.szer?vh*.08:vh*.16;x.lineCap='round';x.strokeStyle='#fff';x.lineWidth=2.2;for(let i=0;i<18;i++){const a=U_los(i+3),b=U_los(i+77),l=10+U_los(i+40)*22,X0=((a*1.3*vw+czas*(6+i%5*3))%(vw*1.3))-.15*vw,Y0=y0+b*(vh-y0)+Math.sin(czas*.8+i)*4;x.globalAlpha=(.10+.20*U_los(i+90))*(.6+.4*Math.sin(czas*1.3+i*2));x.beginPath();x.moveTo(X0-l,Y0);x.quadraticCurveTo(X0-l/2,Y0-5,X0,Y0);x.quadraticCurveTo(X0+l/2,Y0+5,X0+l,Y0);x.stroke()}x.globalAlpha=1}
function skrzynka(k,w,h,fr){ // ramka trzyma grubość, rozciąga się tylko środek; przód wystaje pod dolny brzeg ekranu
  return pod(['s',k,w|0,h|0,fr|0,dpr]+'',()=>{const i=Z[k+'-skrzynka'],q=KR[k],[l,t,r,b]=q.skrz,f=fr/l*dpr,W0=i.width,H0=i.height,c=plot(w*dpr,(h-fr)*dpr+(H0-b)*f),x=c.getContext('2d');x.imageSmoothingQuality='high';
    const pas=(st,ce)=>{const sta=st.reduce((a,o)=>a+(o[2]?(o[1]-o[0])*f:0),0),roz=st.reduce((a,o)=>a+(o[2]?0:o[1]-o[0]),0),z=(ce-sta)/roz;let p=0;return st.map(o=>{const d=(o[1]-o[0])*(o[2]?f:z),w=[o[0],o[1]-o[0],p,d];p+=d;return w})};
    const kol=q.zam?[[0,l+40,1],[l+40,q.zam[0],0],[...q.zam,1],[q.zam[1],r-40,0],[r-40,W0,1]]:[[0,l+45,1],[l+45,r-45,0],[r-45,W0,1]],wie=[[0,t+40,1],[t+40,b-40,0],[b-40,H0,1]];
    for(const[a,b1,x0,x1]of pas(kol,c.width))for(const[e,g,y0,y1]of pas(wie,c.height))x.drawImage(i,a,e,b1,g,Math.floor(x0),Math.floor(y0),Math.ceil(x0+x1)-Math.floor(x0),Math.ceil(y0+y1)-Math.floor(y0));return c})}
function dziura(kr){ // otwór w pokładzie: woda krainy, cień burty i jasna krawędź
  const s=S.c*dpr,pad=Math.ceil(s*.2),m=maska(S.p.cel,s,pad,-s*.012,s*.05),k=plot(m.width,m.height),x=k.getContext('2d'),[J,K]=KR[kr].br,mo=Z[kr+'-morze'];
  const jas=barwa(m,J),cie=barwa(m,K);for(let i=0;i<10;i++){const a=i*Math.PI/5;x.drawImage(cie,Math.cos(a)*s*.035,Math.sin(a)*s*.035)}x.drawImage(jas,s*.02,s*.03);
  const w=plot(m.width,m.height),y=w.getContext('2d');y.drawImage(m,0,0);y.globalCompositeOperation='source-atop';const mh=560*m.height/m.width;y.drawImage(mo,170,620,560,Math.min(mh,900),0,0,w.width,w.height);const g=y.createLinearGradient(0,0,0,w.height);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(1,'rgba(0,40,80,.16)');y.fillStyle=g;y.fillRect(0,0,w.width,w.height);
  for(let i=1;i<=9;i++){const e=plot(m.width,m.height),q=e.getContext('2d');q.drawImage(m,0,0);q.globalCompositeOperation='destination-out';q.drawImage(m,i*s*.020,i*s*.026);q.globalCompositeOperation='source-in';q.fillStyle=i<4?'rgba(50,28,12,.40)':'rgba(3,34,70,.13)';q.fillRect(0,0,e.width,e.height);y.drawImage(e,0,0)}
  y.strokeStyle='rgba(255,255,255,.5)';y.lineWidth=Math.max(1.5,s*.024);y.setLineDash([s*.09,s*.10]);for(const[a,b]of S.p.cel){if(S.cel.has((a+1)+','+b)){y.beginPath();y.moveTo(pad+(a+1)*s,pad+b*s+s*.05);y.lineTo(pad+(a+1)*s,pad+(b+1)*s);y.stroke()}if(S.cel.has(a+','+(b+1))){y.beginPath();y.moveTo(pad+a*s+s*.05,pad+(b+1)*s);y.lineTo(pad+(a+1)*s,pad+(b+1)*s);y.stroke()}}
  x.drawImage(w,0,0);k.pad=pad;return k}
function tratwa(kr){ // pokład razem z dziurą; pole na dziurę trafia dokładnie w E.P
  const[a,b,c,d]=KR[kr].pole,i=Z[kr+'-poklad'],kx=E.P/(c-a),ky=E.P/(d-b);return pod(['t',kr,S.ziarna[S.nr],S.nr,S.c,E.P|0,dpr]+'',()=>{const q=plot(i.width*kx*dpr,i.height*ky*dpr),x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,q.width,q.height);const o=dziura(kr);x.drawImage(o,(a*kx+S.ox-E.px)*dpr-o.pad,(b*ky+S.oy-E.py)*dpr-o.pad);q.x0=a*kx;q.y0=b*ky;return q})}
function zwierz(x,kr,n,cx,dolY,h){const o=KR[kr].z[n],s=h/KR[kr].du,w=o[2]*s,hh=o[3]*s;x.drawImage(Z[kr+'-zaloga'],...o,cx-w/2,dolY-hh,w,hh)}
function rysKl(k,x,y,s,al){const o=klocek(k.c,s*dpr,k.kol),q=o.pad/dpr,w=o.width/dpr,h=o.height/dpr,[a,b]=U.wym(k.c);X.save();X.translate(x+a*s/2,y+b*s/2);if(k.drg)X.rotate(k.drg);if(k.lus)X.scale(Math.cos(k.lus*Math.PI)||.01,1);if(k.trz)X.rotate(Math.sin(k.trz*18)*.09*k.trz);if(k.sk){const z=1+Math.sin(k.sk*Math.PI)*.07;X.scale(z,z)}if(al!=null)X.globalAlpha=al;X.drawImage(o,-a*s/2-q,-b*s/2-q,w,h);X.restore()}
function rysuj(){
  X.setTransform(dpr,0,0,dpr,0,0);X.imageSmoothingQuality='medium';const kr=S.kr,zm=S.stan==='wplywa'&&S.krP&&S.krP!==kr&&mam(S.krP)?1-wyg(S.a/.6):0;morze(X,kr);if(zm>0)morze(X,S.krP,zm);falki(X);
  let px=0,py=Math.sin(czas*1.5)*2.5,kat=Math.sin(czas*1.1)*.006;if(S.stan==='czeka')px=-2*vw;if(S.stan==='wplywa')px=-(vw+60)*(1-wyg(S.a/.75));if(S.stan==='gotowe'&&S.a>1.05&&!S.czekaj)px=(vw+90)*Math.pow((S.a-1.05)/.85,2);if(S.stan==='rekin'&&S.a>2.6&&!S.czekaj)px=(vw+90)*Math.pow((S.a-2.6)/.8,2);
  // tratwa: żagiel, pokład z dziurą, załoga
  X.save();X.translate(E.dx+E.bok/2+px,E.dy+E.bok/2+py);X.rotate(kat);X.translate(-E.bok/2,-E.bok/2);
  const t=tratwa(kr),q0=KR[kr],gx=E.px-E.dx,gy=E.py-E.dy,kx=E.P/(q0.pole[2]-q0.pole[0]),ky=E.P/(q0.pole[3]-q0.pole[1]),zg=q0.z.zagiel,zs=Math.min(kx,E.za/130),mx=gx+(q0.zag[0]-q0.pole[0]+zg[2]/2)*kx,my=gy+(q0.st-q0.pole[1])*ky-E.za*.30;
  X.save();X.translate(mx,my);X.transform(1,0,Math.sin(czas*1.2)*.018,1,0,0);X.drawImage(Z[kr+'-zaloga'],...zg,-zg[2]*zs/2,-zg[3]*zs,zg[2]*zs,zg[3]*zs);X.restore();
  X.drawImage(t,gx-t.x0,gy-t.y0,t.width/dpr,t.height/dpr);
  const rad=S.stan==='gotowe',gl=E.za,dolY=gy+(q0.st-q0.pole[1])*ky;HEROSI.forEach((h,i)=>{const sk=rad?-Math.abs(Math.sin(S.a*9+i))*gl*.30:S.stan==='rekin'?gl*.06*Math.sin(czas*30+i):Math.sin(czas*1.7+i*1.3)*1.5;zwierz(X,kr,h,gx+E.P*(-.045+1.09*(i+.5)/5),dolY+sk,gl)});
  if(W&&W.ru&&W.m){X.fillStyle='rgba(255,255,255,.42)';for(const[a,b]of W.k.c){X.beginPath();X.roundRect(S.ox-E.dx+(a+W.m.a)*S.c+2,S.oy-E.dy+(b+W.m.b)*S.c+2,S.c-4,S.c-4,S.c*.12);X.fill()}}
  for(const k of S.k)if(k.na&&!(W&&W.ru&&W.k===k)){const al=S.stan==='rekin'?wyg(S.a*1.5):null;rysKl(k,S.ox-E.dx+k.na[0]*S.c,S.oy-E.dy+k.na[1]*S.c,S.c,al)}
  X.restore();
  // rekin płynie pasem wody przed tratwą i po drodze zjada gwiazdki; gdy zdąży, wyskakuje z wody
  const T=E.tor,q=Math.min(1,S.t/S.lim),L=T.x1-T.x0,rx=T.x0+L*q,krag=(x,y,r,a)=>{X.strokeStyle=`rgba(255,255,255,${a})`;X.lineWidth=2.2;X.beginPath();X.ellipse(x,y,r,r*.28,0,0,7);X.stroke()};
  if(!S.net)for(let i=1;i<=3;i++){const f=i/3;if(q>=f-.012)continue;const x=T.x0+L*f-(i===3?14:0),s=32+(q>f-.10?Math.sin(czas*14)*3:0),y=T.y+Math.sin(czas*2.2+i*2)*2;krag(x,T.y+13,15+Math.sin(czas*2+i)*2,.55);X.save();X.translate(x,y);X.rotate(Math.sin(czas*2+i)*.12);X.drawImage(Z.gwiazda,-s/2,-s/2,s,s);X.restore()}
  const rw=(E.szer?52:62)*(S.stan==='rekin'?1+.45*wyg(S.a*2):1),blis=q>.8?1:0,sk=S.stan==='rekin'?Math.abs(Math.sin(S.a*4.5))*Math.max(0,1-S.a/2.6)*46:0,fz=czas*2.4%1;krag(rx,T.y+15,rw*(.42+.30*fz),.6*(1-fz));krag(rx,T.y+15,rw*.40,.5);X.save();X.translate(rx,T.y-sk+Math.sin(czas*4)*2.5);X.rotate(Math.sin(czas*(5+blis*5))*.05-sk*.006);X.scale(-1,1);X.drawImage(Z.rekin,-rw/2,-rw*.42,rw,rw*Z.rekin.height/Z.rekin.width);X.restore();
  // skrzynka
  {const c=skrzynka(kr,E.sk.w,E.sk.h,E.fr),w=S.stan==='wplywa'?wyg(S.a/.6):S.stan==='czeka'?0:1;X.drawImage(c,E.sk.x,E.sk.y+(1-w)*(vh-E.sk.y+30),c.width/dpr,c.height/dpr)}
  // klocki na dole
  if(S.stan!=='rekin'&&S.stan!=='gotowe'&&S.stan!=='czeka'){const wej=S.stan==='wplywa'?wyg(S.a/.6):1;for(const k of S.k){if(k.na||W&&W.ru&&W.k===k)continue;const g=gdzie(k);let{x,y,s}=g;if(k.wx!=null){const t=wyg(k.lot);x=k.wx+(x-k.wx)*t;y=k.wy+(y-k.wy)*t;s=k.ws+(s-k.ws)*t}
    if(S.wyb===k&&U.POZ[S.poz].odw&&k.wx==null){const[a,b]=U.wym(k.c),m=Math.max(a,b)*s*.5+10;X.fillStyle='rgba(255,255,255,.34)';X.beginPath();X.arc(k.sx,k.sy,m,0,7);X.fill()}
    rysKl(k,x,y+(1-wej)*200,s)}}
  if(W&&W.ru){X.save();X.shadowColor='rgba(0,25,60,.45)';X.shadowBlur=14*dpr;X.shadowOffsetY=12*dpr;rysKl(W.k,W.x,W.y,S.c);X.restore()}
  for(const p of S.isk){const f=1-p.t/p.T;X.save();X.translate(p.x,p.y);X.rotate(p.r);X.globalAlpha=Math.min(1,f*2);if(p.k){X.fillStyle=p.k;X.beginPath();X.arc(0,0,p.s*f,0,7);X.fill()}else X.drawImage(Z.gwiazda,-p.s/2,-p.s/2,p.s,p.s);X.restore()}
  X.textAlign='center';X.lineJoin='round';for(const n of S.nap){const k=Math.min(1,n.t*6),r=k*(1+.2*Math.sin(Math.min(1,n.t*4)*Math.PI)),fs=Math.max(26,Math.min(vw*.115,54));X.save();X.globalAlpha=n.t>1.15?Math.max(0,(1.5-n.t)/.35):1;X.font=`900 ${fs}px Nunito,sans-serif`;const mw=X.measureText(n.tx).width,sk=Math.min(1,(2*Math.min(n.x,vw-n.x)-fs*.3)/mw);X.translate(n.x,n.y-n.t*22);X.scale(r*sk,r*sk);X.lineWidth=fs*.26;X.strokeStyle='#0b1a4a';X.strokeText(n.tx,0,0);X.fillStyle=n.k;X.fillText(n.tx,0,0);X.restore()}X.globalAlpha=1}
function petla(t){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t-ost)/1000||0);ost=t;if(!S||!gotowe||S.stan==='koniec')return;krok(dt);if(S.stan!=='koniec')rysuj()}
/* ---------- ekrany ---------- */
function hud(){Q('#trN').innerHTML=`Tratwa ${Math.min(S.ziarna.length,S.nr+1)} z ${S.ziarna.length}`;Q('#trOdw').hidden=!U.POZ[S.poz].odw;Q('#trPod').style.visibility=S.net?'hidden':'';Q('#trPod').disabled=S.stan!=='gra'&&S.stan!=='wplywa'}
function okladka(k){ // obrazek na karcie startowej: tratwa z krainy, od której zacznie się rejs
  const c=Q('#trOb'),x=c.getContext('2d'),o=KR[k],i=Z[k+'-poklad'],mo=Z[k+'-morze'],[a,b,,]=o.pole,pw=o.pole[2]-a,f=330/pw,X0=155,Y0=150;x.imageSmoothingQuality='high';x.clearRect(0,0,640,330);x.drawImage(mo,0,20,900,464,0,0,640,330);
  const zg=o.z.zagiel,zs=f*.72;x.drawImage(Z[k+'-zaloga'],...zg,(k==='piraci'?X0-10:320-zg[2]*zs/2),Y0-52-zg[3]*zs+(k==='piraci'?20:26),zg[2]*zs,zg[3]*zs);x.drawImage(i,X0-a*f,Y0-b*f,i.width*f,i.height*f);HEROSI.forEach((h,j)=>zwierz(x,k,h,X0+330*(-.05+1.1*(j+.5)/5),Y0+(o.st-b)*f,104));
  const s=52;[[[[0,0],[1,0],[2,0],[1,1]],0,190,196],[[[0,0],[0,1],[1,1]],2,372,190]].forEach(([w,q,x0,y0])=>{const o=klocek(w,s,q);x.drawImage(o,x0-o.pad,y0-o.pad)});x.save();x.translate(70,262);x.scale(-1,1);x.drawImage(Z.rekin,-62,-48,124,97);x.restore()}
function start(){S&&(S.stan='koniec');Q('#trKon').classList.remove('on');Q('#trT').className='';Q('#trOdw').hidden=true;const b=odcz('wypatrz.tratwa.rekord',{});Q('#trPo').querySelectorAll('button').forEach(e=>{const r=b[e.dataset.p];e.querySelector('i').textContent=r?`★ ${r} z ${ILE*3}`:''});Q('#trStart').classList.add('on');wczytaj().catch(()=>{})}
let ostPoz='latwy';function graj(poz){ostPoz=poz;Q('#trStart').classList.remove('on');Q('#trKon').classList.remove('on');wczytaj().then(()=>nowa(poz),()=>{Q('#trStart').classList.add('on');Q('#trStart p').textContent='Nie udało się wczytać obrazków. Sprawdź internet i spróbuj jeszcze raz.'})}
const gwt=n=>n+(n===1?' gwiazdka':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?' gwiazdki':' gwiazdek');
function karta(){
  const s=S.gw.reduce((a,b)=>a+b,0),m=S.gw.length*3,b=odcz('wypatrz.tratwa.rekord',{}),r=b[S.poz]||0,nr=s>r;if(nr){b[S.poz]=s;zap('wypatrz.tratwa.rekord',b)}const pkt=Tratwa.naKoniec&&Tratwa.naKoniec(s,S.poz);
  Q('#trKon h2').textContent=s===m?'Komplet gwiazdek!':nr&&r?'Nowy rekord!':s>=m*.6?'Świetny rejs!':s?'Koniec rejsu!':'Rekin górą!';Q('#trG').innerHTML=S.gw.map((g,i)=>`<div><small>${i+1}</small>${[1,2,3].map(k=>`<img src="${BASE}gwiazda.webp" alt="" class="${k<=g?'':'nie'}">`).join('')}</div>`).join('');
  Q('#trO').innerHTML=`${gwt(s)} z ${m}`+(pkt?`<span>${pkt}</span>`:'')+(r&&!nr?`<small>Twój rekord: ${gwt(r)}</small>`:'');Q('#trKon').classList.add('on');dz(nr||s===m?'rekord':'hura',2)}
function zamknij(){cancelAnimationFrame(raf);raf=0;S=null;W=null;R.classList.remove('on');['#trStart','#trKon'].forEach(q=>Q(q).classList.remove('on'));Q('#trT').className='';if(Tratwa.poWyjsciu)Tratwa.poWyjsciu()}
Q('#trPo').onclick=e=>{const b=e.target.closest('button');if(b)graj(b.dataset.p)};Q('#trJ').onclick=()=>graj(ostPoz);Q('#trI').onclick=start;Q('#trW').onclick=zamknij;Q('#trZ').onclick=zamknij;Q('#trPod').onclick=pomoz;
Q('#trOdw').onclick=()=>{if(!S||S.stan!=='gra')return;const k=S.wyb&&!S.wyb.na?S.wyb:S.k.find(k=>!k.na);if(k)obroc(k,true)};
Q('#trDom').onclick=()=>{if(S&&S.net){if(Tratwa.wyjscieNet)Tratwa.wyjscieNet();return}start()};
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on'))rozmiar()},80)});
function otworz(){R.classList.add('on');S=null;rozmiar();start();ost=performance.now();if(!raf)raf=requestAnimationFrame(petla)}
return{otworz,start,sieciowa:(p,z,nr)=>wczytaj((z[0]+(nr||0))%KOLEJ.length).then(()=>{Q('#trStart').classList.remove('on');Q('#trKon').classList.remove('on');nowa(p,z,true,nr)}),rusz,zegar,koniecRundy,nastepna,dymek,
  napis:(t,k)=>{if(S&&S.p)napis(t,E.dx+E.bok/2,E.dy+E.bok*.5,k)},konfetti:n=>{if(S)for(let i=0;i<n;i++)iskry(vw*Math.random(),vh*.35*Math.random(),1)},zamknij,get S(){return S},get E(){return E},gdzie,pomoz,naKoniec:null,naTratwe:null,wyjscieNet:null,poWyjsciu:null,dz};
})();
