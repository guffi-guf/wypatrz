'use strict';
/* ---------- KRÓLIKI ----------
   Z dwunastu norek wyskakują króliki z marchewkami. Trzeba je pacnąć piszczącym młotkiem, zanim się schowają. Jeża nie wolno.
   Kto, kiedy i z której norki wyskoczy, ustala plan(ziarno, poziom), więc to samo ziarno daje wszystkim to samo.
   Otwieranie: Kroliki.otworz(). */
window.Kroliki=(()=>{
const D=document,Q=s=>D.querySelector(s),BASE='img/kroliki/',CZAS=60,SZAL=10,NOR=12;
const NAZ={latwy:'Łatwy',sredni:'Średni',trudny:'Trudny'},OPIS={latwy:'same króliki, powoli',sredni:'szybciej, uważaj na jeża',trudny:'bardzo szybko i dużo naraz'};
/* dur – jak długo królik stoi, gap – co ile wyskakuje następny, max – ile naraz (na początku i na końcu); szansa na jeża, garnek i złotego */
const POZ={maluch:{dur:[2.6,2.1],gap:[1.05,.80],max:[2,3],jez:0,gar:0,zloty:.07},latwy:{dur:[1.7,1.15],gap:[.95,.58],max:[2,3],jez:0,gar:0,zloty:.05},sredni:{dur:[1.25,.85],gap:[.70,.42],max:[2,4],jez:.12,gar:.12,zloty:.05},trudny:{dur:[.98,.62],gap:[.50,.30],max:[3,5],jez:.16,gar:.17,zloty:.06},mistrz:{dur:[.90,.58],gap:[.45,.27],max:[3,5],jez:.18,gar:.18,zloty:.06}}; // maluch i mistrz: tylko w grze według wieku
const PKT={szary:1,bialy:1,braz:1,gar:3,zloty:5,jez:-3};
const zap=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},odcz=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
D.body.insertAdjacentHTML('beforeend',`<section id="kro" aria-label="Króliki"><canvas id="krC"></canvas>
 <div id="krH"><button type="button" id="krDom" aria-label="Wyjdź z gry"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div id="krT" role="timer"></div><div id="krS"><i></i><b>0</b></div></div>
 <div class="kro" id="krStart"><div class="kar"><button type="button" class="krz" id="krZ" aria-label="Zamknij">×</button><h2>Króliki</h2><canvas id="krOb" width="640" height="300" aria-hidden="true"></canvas><p>Pacnij królika, zanim schowa się z marchewką!</p>
  <ul id="krLeg"><li><img src="${BASE}szary_norm.webp" alt="Królik"><b>1</b></li><li><img src="${BASE}gar_norm.webp" alt="Królik w garnku"><b>3</b><small>pacnij 2 razy</small></li><li><img src="${BASE}zloty_norm.webp" alt="Złoty królik"><b>5</b></li><li class="nie"><img src="${BASE}jez.webp" alt="Jeż"><b>−3</b><small>nie pacaj!</small></li></ul>
  <div id="krPo">${Object.keys(NAZ).map(k=>`<button type="button" data-p="${k}"><b>${NAZ[k]}</b><small>${OPIS[k]}</small><i></i></button>`).join('')}</div></div></div>
 <div class="kro" id="krKon"><div class="kar"><h2></h2><p id="krN"></p><p id="krO"></p><button type="button" class="krg" id="krJ">Jeszcze raz</button><button type="button" class="krj" id="krI">Zmień poziom</button><button type="button" class="krj" id="krW">Wyjdź</button></div></div></section>`);
const R=Q('#kro'),C=Q('#krC'),X=C.getContext('2d');
/* ---------- obrazki ---------- */
const Z={},NAZWY=['szary_norm','szary_bum','bialy_norm','bialy_bum','braz_norm','braz_bum','zloty_norm','zloty_bum','gar_norm','gar_bum','jez','garnek','marchewka','mlotek','norka','kapusta','trawa','plot','gwiazda'];let gotowe=false;
function wczytaj(){if(wczytaj.p)return wczytaj.p;return wczytaj.p=Promise.all(NAZWY.map(n=>new Promise((ok,zle)=>{const i=new Image();i.onload=()=>{Z[n]=i;ok()};i.onerror=zle;i.src=BASE+n+'.webp'}))).then(()=>{gotowe=true;if(vw)tlo();okladka()},e=>{wczytaj.p=null;throw e})}
/* ---------- plan gry ---------- */
const los=z=>{let a=z>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
function plan(ziarno,poz){
  const P=POZ[poz],r=los(ziarno),L=[],wolna=Array(NOR).fill(0);let t=.6,ost=-1,bezJ=0;
  while(t<CZAS-.7){
    const q=Math.min(1,t/(CZAS-SZAL)),sz=t>CZAS-SZAL,mi=a=>a[0]+(a[1]-a[0])*q,dur=mi(P.dur)*(.9+.25*r())*(sz?.95:1),ile=wolna.filter(w=>w>t).length,max=Math.round(mi(P.max))+(sz?1:0);
    if(ile<max){
      const w=[];for(let i=0;i<NOR;i++)if(wolna[i]<=t&&i!==ost)w.push(i);const n=w[Math.floor(r()*w.length)],u=r();let typ=['szary','bialy','braz'][Math.floor(r()*3)],d=dur;
      if(u<P.zloty*(sz?2:1)){typ='zloty';d*=.78}else if(u<P.zloty*2+P.gar&&P.gar){typ='gar';d*=1.35}else if(!sz&&t>5&&bezJ>1&&u>1-P.jez){typ='jez';d*=1.1}
      bezJ=typ==='jez'?0:bezJ+1;L.push({t,n,typ,dur:d});wolna[n]=t+d+.75;ost=n}
    t+=mi(P.gap)*(.7+.6*r())*(sz?.62:1)}
  return L}
/* ---------- układ ekranu ---------- */
let vw=0,vh=0,dpr=1,E={},T=null,S=null;
const plot=(w,h)=>{const c=D.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
function rozmiar(){vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,Math.sqrt(2.6e6/(vw*vh))));C.width=vw*dpr;C.height=vh*dpr;
  const [ko,rz]=vw<vh*1.02?[3,4]:vh<520?[6,2]:[4,3],hor=ko===3?Math.max(112,vh*.175):ko===6?vh*.27:vh*.20,szer=Math.min(vw,ko===4?vh*1.35:vw),cw=szer/ko,rh=(vh-hor)/rz,U=Math.min(cw/3.85,rh/3.05);
  E={ko,rz,hor,cw,rh,U,nory:[]};const x0=(vw-szer)/2;for(let i=0;i<NOR;i++){const r=Math.floor(i/ko),k=i%ko,j=Math.sin(i*12.9)*.5;E.nory.push({x:x0+cw*(k+.5)+j*cw*.07,y:hor+rh*(r+1)-Math.max(U*1.02,(rh-U*3.05)*.45+U*.9)+(ko===3?6:4)})}
  tlo()}
function tlo(){
  T=plot(vw*dpr,vh*dpr);const x=T.getContext('2d');x.scale(dpr,dpr);x.imageSmoothingQuality='high';const g=x.createLinearGradient(0,0,0,E.hor);g.addColorStop(0,'#59bdf2');g.addColorStop(1,'#c9efff');x.fillStyle=g;x.fillRect(0,0,vw,vh);if(!gotowe){x.fillStyle='#79c243';x.fillRect(0,E.hor,vw,vh);return}
  const h=vh-E.hor+24,s=Math.max(vw/Z.trawa.width,h/Z.trawa.height);x.fillStyle='#80cb49';x.fillRect(0,E.hor-24,vw,h);x.globalAlpha=.62;x.drawImage(Z.trawa,(vw-Z.trawa.width*s)/2,E.hor-24,Z.trawa.width*s,Z.trawa.height*s);x.globalAlpha=1;
  const c=x.createLinearGradient(0,E.hor,0,vh);c.addColorStop(0,'rgba(20,80,10,.28)');c.addColorStop(.25,'rgba(20,80,10,0)');c.addColorStop(1,'rgba(10,60,0,.16)');x.fillStyle=c;x.fillRect(0,E.hor,vw,h);
  const ps=Math.max(E.hor*1.02/Z.plot.height,vw/Z.plot.width);x.drawImage(Z.plot,(vw-Z.plot.width*ps)/2,E.hor+3-Z.plot.height*ps,Z.plot.width*ps,Z.plot.height*ps);
  const U=E.U;for(let i=0;i<NOR;i++){const n=E.nory[i];x.fillStyle='rgba(20,60,0,.22)';x.beginPath();x.ellipse(n.x,n.y+U*.36,U*2.05,U*.72,0,0,7);x.fill();x.drawImage(Z.norka,n.x-U*2.167,n.y-U*1.25,U*4.333,U*2.5)}
  // kapusty między norkami
  for(let i=0;i<NOR;i++){const n=E.nory[i],k=i%E.ko;if(k===E.ko-1||(i*7)%3===1)continue;const m=E.nory[i+1],w=U*1.05;x.drawImage(Z.kapusta,(n.x+m.x)/2-w/2,n.y+U*.62,w,w*Z.kapusta.height/Z.kapusta.width)}
}
/* ---------- gra ---------- */
let raf=0,ost=0,czas=0;
function nowa(poz,ziarno,net){S={poz,ziarno:ziarno==null?Math.floor(Math.random()*2e9):ziarno,net:!!net,t:-3,pkt:0,seria:0,naj:0,traf:0,pud:0,stan:'licz',nory:Array(NOR).fill(null),mlo:[],isk:[],nap:[],lec:[],blok:0,wst:0,zs:-1};S.L=plan(S.ziarno,poz);S.i=0;hud()}
const mnoz=()=>S.seria>=20?3:S.seria>=8?2:1;
function hud(){if(!S)return;const s=Math.max(0,Math.ceil(CZAS-Math.max(0,S.t)));Q('#krT').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');Q('#krT').classList.toggle('hot',s<=SZAL&&S.stan==='gra');Q('#krS b').textContent=S.pkt;const m=mnoz();Q('#krS i').textContent=m>1?'×'+m:'';Q('#krS').className=m>1?'m'+m:''}
/* ile królika wystaje z norki: 0 schowany, 1 cały */
function wys(k){if(k.f==='gora'){const q=Math.min(1,k.a/.17);return 1+1.9*Math.pow(q-1,3)+.9*Math.pow(q-1,2)}if(k.f==='stoi')return 1;if(k.f==='bum')return k.a<.42?1:Math.max(0,1-(k.a-.42)/.15);return Math.max(0,1-k.a/.17)}
function traf(px,py){let n=null;for(let i=0;i<NOR;i++){const k=S.nory[i];if(!k||k.f==='bum'&&k.a>.30||wys(k)<.22)continue;const q=E.nory[i],U=E.U,x=Math.abs(px-q.x)/(E.cw*.5),gora=q.y-U*3.5,dol=q.y+U*1.0;if(x>1||py<gora||py>dol)continue;const d=Math.hypot(px-q.x,py-(q.y-U*1.3));if(!n||d<n.d)n={i,k,d}}return n}
function uderz(px,py){
  if(!S||S.stan!=='gra'||S.blok>0)return;const n=traf(px,py),U=E.U;let tx=px,ty=py;if(n){const q=E.nory[n.i];tx=q.x+(px-q.x)*.25;ty=q.y-U*(n.k.typ==='gar'&&n.k.hp>1?2.15:2.0)}S.mlo.push({x:tx,y:ty,a:0,lewo:px>vw*.62});
  if(!n){S.pud++;S.seria=0;dz('pud');for(let i=0;i<5;i++)pyl(px,py);hud();return}
  const k=n.k,q=E.nory[n.i];if(k.f==='bum')return; // drugi palec w tego samego królika
  if(k.typ==='jez'){k.f='bum';k.a=0;S.seria=0;S.pkt=Math.max(0,S.pkt-3);S.blok=.55;S.wst=.35;dz('auc');wibr([60,40,60]);napis('Auć! −3',q.x,q.y-U*3,'#ff8f9c');hud();zmiana();return}
  if(k.typ==='gar'&&k.hp>1){k.hp--;k.a=Math.max(0,k.a-.35);k.f='stoi';k.zg=1;S.lec.push({n:'garnek',x:q.x,y:q.y-U*2.6,vx:(px>q.x?-1:1)*(90+60*Math.random()),vy:-430,r:0,vr:(px>q.x?-1:1)*9,s:U*1.9/Z.garnek.width*1.45,t:0});dz('garnek');wibr(20);iskry(q.x,q.y-U*2.4,4);return}
  const m=mnoz(),p=PKT[k.typ]*m;k.f='bum';k.a=0;S.traf++;S.seria++;S.naj=Math.max(S.naj,S.seria);S.pkt+=p;S.lec.push({n:'marchewka',x:q.x+U*1.1,y:q.y-U*1.2,vx:60+80*Math.random(),vy:-380-90*Math.random(),r:.3,vr:7,s:U*1.5/Z.marchewka.width,t:0});
  iskry(q.x,q.y-U*2.2,k.typ==='zloty'?16:7);napis('+'+p,q.x,q.y-U*3.1,k.typ==='zloty'?'#ffe14a':m>1?'#ffd21f':'#fff',k.typ==='zloty'?1.35:1);dz(k.typ==='zloty'?'zloty':'pisk',S.seria);wibr(k.typ==='zloty'?[20,30,40]:16);
  if(S.seria===8||S.seria===20)napis('Seria! ×'+mnoz(),vw/2,E.hor+E.rh*.9,'#7dffb0',1.5);hud();zmiana()}
const zmiana=()=>{if(Kroliki.naPunkty)Kroliki.naPunkty(S.pkt)};
C.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button>0)return;const r=C.getBoundingClientRect();uderz(e.clientX-r.left,e.clientY-r.top)});
C.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});R.addEventListener('contextmenu',e=>e.preventDefault());
function krok(dt){
  czas+=dt;if(S.net&&S.c0!=null)S.t=(performance.now()-S.c0)/1000;else S.t+=dt; // online czas idzie z zegara, żeby u wszystkich kończył się naraz
  S.blok=Math.max(0,S.blok-dt);S.wst=Math.max(0,S.wst-dt);
  if(S.stan==='licz'){const z=Math.ceil(-S.t);if(z!==S.zs){S.zs=z;if(z>0&&z<=3)dz('tik')}if(S.t>=0){S.stan='gra';S.zs=-1;dz('start');hud()}}
  else if(S.stan==='gra'){
    while(S.i<S.L.length&&S.L[S.i].t<=S.t){const e=S.L[S.i++];if(S.t-e.t>e.dur)continue; // po powrocie z innej aplikacji nie wyskakują wszystkie spóźnione naraz
      S.nory[e.n]={typ:e.typ,f:'gora',a:0,dur:e.dur,hp:e.typ==='gar'?2:1,od:Math.random()*6};if(e.typ==='zloty')dz('blysk');else dz('hop')}
    const z=Math.ceil(CZAS-S.t);if(z!==S.zs){S.zs=z;hud();if(z===SZAL){napis('Królicza gorączka!',vw/2,vh*.42,'#ffd21f',1.5);dz('szal')}else if(z<=5&&z>0)dz('tik')}
    if(S.t>=CZAS){S.stan='koniec';S.a=0;for(const k of S.nory)if(k&&k.f!=='bum'){k.f='dol';k.a=0}dz('gong');napis('Koniec czasu!',vw/2,vh*.45,'#ffd21f',1.6);hud()}}
  else if(S.stan==='koniec'){S.a+=dt;if(S.a>1.5){S.stan='karta';if(!S.net)karta()}}
  S.nory.forEach((k,i)=>{if(!k)return;k.a+=dt;if(k.zg)k.zg=Math.max(0,k.zg-dt*4);if(k.f==='gora'&&k.a>=.17){k.f='stoi';k.a=0}else if(k.f==='stoi'&&k.a>=k.dur){k.f='dol';k.a=0}else if(k.f==='dol'&&k.a>=.17||k.f==='bum'&&k.a>=.57)S.nory[i]=null});
  for(const m of S.mlo)m.a+=dt;S.mlo=S.mlo.filter(m=>m.a<.30);
  for(const p of S.isk){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt;p.r+=p.vr*dt}S.isk=S.isk.filter(p=>p.t<p.T);
  for(const l of S.lec){l.t+=dt;l.x+=l.vx*dt;l.y+=l.vy*dt;l.vy+=1250*dt;l.r+=l.vr*dt}S.lec=S.lec.filter(l=>l.t<1.1&&l.y<vh+90);for(const n of S.nap)n.t+=dt;S.nap=S.nap.filter(n=>n.t<n.T)}
/* ---------- efekty i dźwięki ---------- */
function iskry(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=90+Math.random()*210;S.isk.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-110,t:0,T:.45+Math.random()*.4,r:Math.random()*6,vr:(Math.random()-.5)*9,s:13+Math.random()*13})}}
function pyl(x,y){const a=Math.random()*6.283,v=40+Math.random()*90;S.isk.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5-90,t:0,T:.4,r:0,vr:0,s:4+Math.random()*5,k:'#8a5a30'})}
function napis(tx,x,y,k,d){S.nap.push({tx,x,y,k,d:d||1,t:0,T:d>1.4?1.3:.8})}
function wibr(v){if(navigator.vibrate&&!cicho())try{navigator.vibrate(v)}catch(e){}}
let A=null;const cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
function dz(k,v){if(cicho())return;try{A=A||new (window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume();const t=A.currentTime,ton=(f,d,o,g,ty,f2,f3)=>{const s=A.createOscillator(),q=A.createGain();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t+o);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+o+d*(f3?.45:1));if(f3)s.frequency.exponentialRampToValueAtTime(f3,t+o+d);q.gain.setValueAtTime(.0001,t+o);q.gain.exponentialRampToValueAtTime(g,t+o+.008);q.gain.exponentialRampToValueAtTime(.0008,t+o+d);s.connect(q).connect(A.destination);s.start(t+o);s.stop(t+o+d+.05)};
  if(k==='pisk'){const b=Math.min(1.6,1+(v||0)*.025);ton(170,.10,0,.24,'sine',70);ton(780*b,.15,.01,.09,'square',1500*b,620*b)}else if(k==='garnek'){ton(150,.09,0,.18,'sine',80);[880,1330,2110].forEach((f,i)=>ton(f,.35-.07*i,0,.07-.015*i,'triangle'))}else if(k==='zloty'){ton(170,.1,0,.2,'sine',70);[784,988,1175,1568,1976].forEach((f,i)=>ton(f,.22,i*.055,.10))}
  else if(k==='auc')[392,311,233].forEach((f,i)=>ton(f,.20,i*.11,.12,'sawtooth'));else if(k==='pud')ton(130,.09,0,.14,'sine',70);else if(k==='hop')ton(300,.07,0,.035,'sine',520);else if(k==='blysk')[1568,2093].forEach((f,i)=>ton(f,.12,i*.06,.05));else if(k==='tik')ton(880,.05,0,.05,'square');else if(k==='start')ton(1175,.22,0,.10,'square');
  else if(k==='szal')[523,659,784,1047,784,1047].forEach((f,i)=>ton(f,.12,i*.08,.09));else if(k==='gong')[523,392].forEach((f,i)=>ton(f,.4,i*.18,.13));else if(k==='rekord')[523,659,784,1047,1319,1568].forEach((f,i)=>ton(f,.26,i*.10,.12));else if(k==='brawo')[523,659,784,1047].forEach((f,i)=>ton(f,.24,i*.10,.12))}catch(e){}}
/* ---------- rysowanie ---------- */
function rysKr(i){
  const k=S.nory[i];if(!k)return;const n=E.nory[i],U=E.U,h=wys(k),im=Z[k.typ==='jez'?'jez':k.typ+(k.f==='bum'||k.typ==='gar'&&k.hp<2&&k.f==='dol'?'_bum':k.typ==='gar'&&k.hp<2?'_bum':'_norm')],w=U*3.75,hh=w*im.height/im.width,dol=n.y+U*.50;
  X.save();X.beginPath();X.rect(n.x-U*2.4,0,U*4.8,n.y-U*.183);X.ellipse(n.x,n.y-U*.183,U*.94,U*.435,0,0,Math.PI);X.clip(); // przednia krawędź norki zasłania królika
  let sx=1,sy=1,ob=0,dx=0;if(k.f==='bum'){if(k.typ==='jez')dx=Math.sin(k.a*60)*U*.10*Math.max(0,1-k.a*2);else{const q=Math.min(1,k.a/.42),z=Math.sin(q*Math.PI*2.5)*Math.exp(-q*3.2);sy=.80+.0*q-.16*z+.12*q;sx=1.14+.12*z-.08*q}}else if(k.f==='stoi'){sy=1+.018*Math.sin(czas*7+k.od);ob=.03*Math.sin(czas*3.4+k.od)}if(k.zg){sy*=1-.16*k.zg;sx*=1+.12*k.zg}
  X.translate(n.x+dx,dol+(1-h)*hh*.93);X.rotate(ob);X.scale(sx,sy);X.drawImage(im,-w/2,-hh,w,hh);X.restore();
  if(k.f==='bum'&&k.typ!=='jez'&&h>.3)for(let j=0;j<3;j++){const a=k.a*9+j*2.094,s=U*.52;X.drawImage(Z.gwiazda,n.x+Math.cos(a)*U*1.15-s/2,n.y-U*2.75+Math.sin(a)*U*.30-s/2,s,s)}
  if(k.typ==='zloty'&&k.f==='stoi')for(let j=0;j<3;j++){const q=(czas*1.4+j/3)%1,s=U*.45*Math.sin(q*Math.PI);X.drawImage(Z.gwiazda,n.x+Math.sin(j*2.4+1)*U*1.35-s/2,n.y-U*(1.0+2.0*((j*.37+.2)%1))-s/2,s,s)}}
function rysMl(m){const s=E.U*2.35/360,q=Math.min(1,m.a/.065),kat=(-62+66*(1-q*q))*Math.PI/180+(m.a>.065?.12*Math.sin((m.a-.065)*34)*Math.exp(-(m.a-.065)*14):0),zn=m.lewo?-1:1;X.save();X.globalAlpha=m.a>.20?Math.max(0,(.30-m.a)/.10):1;X.translate(m.x,m.y);X.scale(zn,1);X.translate(452*s,38*s);X.rotate(kat);X.drawImage(Z.mlotek,-210*s,-545*s,420*s,560*s);X.restore()}
function rysuj(){
  X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;const w=S.wst?Math.sin(czas*70)*5*S.wst*dpr:0;X.drawImage(T,w,0);X.setTransform(dpr,0,0,dpr,w,0);X.imageSmoothingQuality='high';
  for(let i=0;i<NOR;i++)rysKr(i);
  for(const l of S.lec){const im=Z[l.n],a=im.width*l.s,b=im.height*l.s;X.save();X.globalAlpha=Math.min(1,(1.1-l.t)*4);X.translate(l.x,l.y);X.rotate(l.r);X.drawImage(im,-a/2,-b/2,a,b);X.restore()}
  for(const p of S.isk){const f=1-p.t/p.T;X.save();X.translate(p.x,p.y);X.rotate(p.r);X.globalAlpha=Math.min(1,f*2);if(p.k){X.fillStyle=p.k;X.beginPath();X.arc(0,0,p.s*f,0,7);X.fill()}else X.drawImage(Z.gwiazda,-p.s/2,-p.s/2,p.s,p.s);X.restore()}
  for(const m of S.mlo)rysMl(m);
  if(S.blok>0){X.fillStyle='rgba(216,35,47,'+.22*Math.min(1,S.blok*3)+')';X.fillRect(-10,0,vw+20,vh)}
  X.textAlign='center';X.lineJoin='round';const tekst=(tx,x,y,fs,k,al,sk)=>{X.save();X.globalAlpha=al;X.font=`900 ${fs}px Nunito,sans-serif`;const mw=X.measureText(tx).width,z=Math.min(1,(2*Math.min(x,vw-x)-10)/(mw+fs*.3)),zz=Math.max(z,.6);X.translate(Math.max(mw*zz/2+8,Math.min(vw-mw*zz/2-8,x)),y);X.scale(sk*zz,sk*zz);X.lineWidth=fs*.26;X.strokeStyle='#0b1a4a';X.strokeText(tx,0,0);X.fillStyle=k;X.fillText(tx,0,0);X.restore()};
  for(const n of S.nap){const k=Math.min(1,n.t*8),r=k*(1+.25*Math.sin(Math.min(1,n.t*5)*Math.PI));tekst(n.tx,n.x,n.y-n.t*30,Math.max(24,E.U*.95)*n.d,n.k,n.t>n.T-.25?Math.max(0,(n.T-n.t)/.25):1,r)}
  if(S.stan==='licz'){const z=Math.ceil(-S.t),q=1-(-S.t-(z-1));if(z>0&&z<=3)tekst(String(z),vw/2,vh*.5,Math.min(vw,vh)*.36,'#ffd21f',Math.min(1,(1-q)*4),1+.35*Math.exp(-q*9))}}
function petla(t){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t-ost)/1000||0);ost=t;if(!S||!gotowe||S.stan==='karta')return;krok(dt);if(S&&S.stan!=='karta')rysuj()}
/* ---------- ekrany ---------- */
function okladka(){const c=Q('#krOb'),x=c.getContext('2d');x.imageSmoothingQuality='high';const g=x.createLinearGradient(0,0,0,120);g.addColorStop(0,'#59bdf2');g.addColorStop(1,'#c9efff');x.fillStyle=g;x.fillRect(0,0,640,300);x.drawImage(Z.trawa,0,110,640,640);x.drawImage(Z.plot,-130,-80,900,196);
  const U=50;[[130,250,'bialy_norm',.86],[330,262,'szary_bum',1],[528,250,'jez',.80]].forEach(([X0,Y0,n,h])=>{x.drawImage(Z.norka,X0-U*2.167,Y0-U*1.25,U*4.333,U*2.5);const im=Z[n],w=U*3.75,hh=w*im.height/im.width;x.save();x.beginPath();x.rect(X0-150,-60,300,Y0-U*.183+60);x.ellipse(X0,Y0-U*.183,U*.94,U*.435,0,0,Math.PI);x.clip();x.translate(X0,Y0+U*.5+(1-h)*hh);if(n==='szary_bum')x.scale(1.08,.88);x.drawImage(im,-w/2,-hh,w,hh);x.restore()});
  const s=.29;x.save();x.translate(330,150);x.translate(452*s,38*s);x.rotate(-62*Math.PI/180);x.drawImage(Z.mlotek,-210*s,-545*s,420*s,560*s);x.restore()}
function start(){if(S)S.stan='karta';Q('#krKon').classList.remove('on');const b=odcz('wypatrz.kroliki.rekord',{});Q('#krPo').querySelectorAll('button').forEach(e=>{const r=b[e.dataset.p];e.querySelector('i').textContent=r?'Rekord: '+r:''});Q('#krStart').classList.add('on')}
let ostPoz='latwy';function graj(poz){ostPoz=poz;Q('#krStart').classList.remove('on');Q('#krKon').classList.remove('on');wczytaj().then(()=>nowa(poz),()=>{Q('#krStart').classList.add('on');Q('#krStart p').textContent='Nie udało się wczytać obrazków. Sprawdź internet i spróbuj jeszcze raz.'})}
const kro=n=>n+(n===1?' królik':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?' króliki':' królików');
function karta(){const b=odcz('wypatrz.kroliki.rekord',{}),r=b[S.poz]||0,nr=S.pkt>r;if(nr){b[S.poz]=S.pkt;zap('wypatrz.kroliki.rekord',b)}const d=Kroliki.naKoniec&&Kroliki.naKoniec(S.pkt,S.poz);
  Q('#krKon h2').textContent=nr&&r?'Nowy rekord!':S.traf>=25?'Brawo!':S.traf?'Koniec gry!':'Króliki górą!';Q('#krN').innerHTML=`<b>${S.pkt}</b> ${S.pkt===1?'punkt':S.pkt%10>=2&&S.pkt%10<=4&&(S.pkt%100<12||S.pkt%100>14)?'punkty':'punktów'}`;Q('#krO').innerHTML=(d?`<span>${d}</span>`:'')+`<small>Pacnięte: ${kro(S.traf)} · najdłuższa seria: ${S.naj}</small>`+(r&&!nr?`<small>Twój rekord: ${r}</small>`:'');Q('#krKon').classList.add('on');dz(nr?'rekord':'brawo')}
function zamknij(){cancelAnimationFrame(raf);raf=0;S=null;R.classList.remove('on');['#krStart','#krKon'].forEach(q=>Q(q).classList.remove('on'));if(Kroliki.poWyjsciu)Kroliki.poWyjsciu()}
Q('#krPo').onclick=e=>{const b=e.target.closest('button');if(b)graj(b.dataset.p)};Q('#krJ').onclick=()=>graj(ostPoz);Q('#krI').onclick=start;Q('#krW').onclick=zamknij;Q('#krZ').onclick=zamknij;
Q('#krDom').onclick=()=>{if(S&&S.net){if(Kroliki.wyjscieNet)Kroliki.wyjscieNet();return}start()};
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on')){rozmiar();if(!S||S.stan==='karta'){X.setTransform(1,0,0,1,0,0);X.drawImage(T,0,0)}}},80)});
document.addEventListener('visibilitychange',()=>{ost=performance.now()});
function otworz(){R.classList.add('on');S=null;rozmiar();Q('#krT').textContent='1:00';Q('#krS b').textContent='0';Q('#krS i').textContent='';Q('#krS').className='';start();const p=()=>{if(!S&&R.classList.contains('on')){X.setTransform(1,0,0,1,0,0);X.drawImage(T,0,0)}};p();wczytaj().then(p,()=>{});ost=performance.now();if(!raf)raf=requestAnimationFrame(petla)}
/* --- online: zegar(ms) – ile zostało do startu (ujemne: ile już trwa gra) --- */
function zegar(ms){if(S)S.c0=performance.now()+ms}
function sieciowa(poz,ziarno,ms){return wczytaj().then(()=>{Q('#krStart').classList.remove('on');Q('#krKon').classList.remove('on');nowa(poz,ziarno,true);zegar(ms)})}
return{otworz,start,plan,nowa,uderz,dz,wys,sieciowa,zegar,napis:(t,k)=>{if(S)napis(t,vw/2,E.hor+E.rh*.75,k,1.45)},get S(){return S},get E(){return E},naKoniec:null,naPunkty:null,wyjscieNet:null,poWyjsciu:null};
})();
