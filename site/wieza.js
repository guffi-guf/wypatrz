'use strict';
/* ---------- WIEŻA ----------
   Cegła huśta się na sznurze pod latającym czajnikiem. Stuknięcie ją upuszcza i zostaje tam, gdzie spadła.
   Gdy środek ciężkości wyjdzie poza podparcie, wieża zaczyna się pochylać i po chwili runie,
   chyba że następna cegła wyrówna ciężar. Otwieranie: Wieza.otworz(). Jednostka świata = pół szerokości cegły. */
window.Wieza=(()=>{
const D=document,Q=s=>D.querySelector(s),BASE='img/wieza/';
const BH=1.3584,PXU=208,ILE=8;              // wysokość cegły na ekranie, skala rysunków, liczba wzorów
const G0=27,IDEAL=.13,ZACZEP=1.72,MAXK=.165;  // grawitacja, próg „idealnie”, najdalsze położenie, które się jeszcze trzyma, kąt runięcia
const zap=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},odcz=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
D.body.insertAdjacentHTML('beforeend',`<section id="wie" aria-label="Wieża"><canvas id="wiC"></canvas>
 <div id="wiH"><button type="button" id="wiDom"></button><div id="wiS" aria-label="Serca"></div></div>
 <div id="wiL"><b>0</b><small>pięter</small></div>
 <div id="wiR" aria-hidden="true"><i></i></div><div id="wiU" role="status"></div>
 <div class="wio" id="wiStart"><div class="kar"><button type="button" class="wiz" id="wiZ" aria-label="Zamknij">×</button><h2>Wieża</h2><div class="wip"><img src="${BASE}b_2_1.webp" alt=""><img src="${BASE}b_0_1.webp" alt=""><img src="${BASE}parter.webp" alt=""></div><p>Stuknij, żeby upuścić cegłę. Układaj równo, bo krzywa wieża się przewróci!</p><p id="wiRek"></p><button type="button" class="wig" id="wiGo">Budujemy!</button></div></div>
 <div class="wio" id="wiKon"><div class="kar"><h2></h2><div id="wiN"></div><p id="wiO"></p><button type="button" class="wig" id="wiJ">Jeszcze raz</button><button type="button" class="wij" id="wiW">Wyjdź</button></div></div></section>`);
const R=Q('#wie'),C=Q('#wiC'),X=C.getContext('2d'),pietra=n=>n+(n===1?' piętro':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?' piętra':' pięter');

/* ---------- obrazki ---------- */
const ZR={},SP={};let gotowe=false;
const NAZ=['parter',...[...Array(ILE).keys()].flatMap(i=>[`b_${i}_0`,`b_${i}_1`]),'wyspa','statek','hak','chmura1','chmura2','chmura3','ptak1','ptak2','ksiezyc','planeta','rakieta','gwiazda'];
function wczytaj(){if(wczytaj.p)return wczytaj.p;return wczytaj.p=Promise.all(NAZ.map(n=>new Promise((ok,zle)=>{const i=new Image();i.onload=()=>{ZR[n]=i;ok()};i.onerror=zle;i.src=BASE+n+'.webp'}))).then(()=>{gotowe=true;skaluj()},e=>{wczytaj.p=null;throw e})}
let vw=0,vh=0,dpr=1,U=60,PIV=0;
function skaluj(){ // cegły i statek przygotowane w docelowym rozmiarze, żeby rysowanie było szybkie
  if(!gotowe)return;const k=U*dpr/PXU;for(const n of NAZ){if(!/^(b_|parter|hak)/.test(n))continue;const i=ZR[n],c=D.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);SP[n]=c}
}
function rozmiar(){
  vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,Math.sqrt(2.4e6/(vw*vh))));C.width=vw*dpr;C.height=vh*dpr;U=Math.max(34,Math.min(vw*.165,vh*.092,100));PIV=Math.max(U*2.35,Math.min(vh*.23,U*2.9));skaluj();
}

/* ---------- stan gry ---------- */
/* poziomy do gry online według wieku: tempo i rozmach wahadła, ile z krzywego trafienia zostaje, próg „idealnie”, zaczepienie i wyrozumiałość */
const LV={'':{t:1,r:1,z:1,i:1,k:1,p:1},maly:{t:1.4,r:.7,z:.45,i:2.1,k:1.13,p:.45},sredni:{t:1.18,r:.86,z:.75,i:1.4,k:1.06,p:.75},duzy:{t:1,r:1,z:1,i:1,k:1,p:1},dorosly:{t:.76,r:1.12,z:1,i:.78,k:.9,p:1.2}};let lv=LV[''];
let S=null,raf=0,ost=0,reszta=0,czas=0;
function nowa(net){
  if(!net)lv=LV[''];
  S={b:[{x:0,t:-1,on:1,sk:0}],h:null,f:null,g:[],p:[],n:[],serca:3,pkt:0,ideal:0,idl:0,kam:0,kx:0,faza:0,lean:null,k:0,wst:0,stan:'gra',cz:0,ost:-1,cel:0,nap:0,net:!!net,best:0,wiatr:0};S.kam=S.cel=kamCel();haczyk();hud();
}
const szczyt=()=>S.b.length*BH;
const kamCel=()=>Math.max(0,szczyt()-vh*.20/U); // czubek wieży trzyma się na 2/3 ekranu
function haczyk(){let t;do{t=Math.floor(Math.random()*ILE)}while(t===S.ost);S.ost=t;S.h={t,s:0}}
const okres=()=>lv.t*Math.max(1.75,3.1-.034*S.b.length)/(1+.55*Math.min(1,S.wiatr)),wych=()=>lv.r*Math.min(1.95,1.5+.022*S.b.length)*(1+.10*Math.min(1,S.wiatr));
/* świat -> ekran; ziemia (y=0) na starcie jest na 86 % wysokości */
const ey=y=>vh*.86-(y-S.kam)*U,ex=x=>vw/2+(x-S.kx)*U;
const yE=e=>S.kam+(vh*.86-e)/U; // ekran -> świat
function wahadlo(){ // położenie zawieszonej cegły
  const L=Math.max(2.6,(yE(PIV)-szczyt()-BH*.5-1.05)),a=Math.asin(Math.min(.8,wych()/L))*Math.sin(S.faza),px=S.kx;return{px,py:yE(PIV),x:px+Math.sin(a)*L,y:yE(PIV)-Math.cos(a)*L,a:-a*.55,L,al:a};
}
/* ---------- równowaga ---------- */
const PROG=()=>lv.p*Math.min(.42,.20+.008*S.b.length); // im wyższa wieża, tym mniej wybacza
function rownowaga(){ // najgorsze złącze: m = zapas (1 = idealnie, 0 = na krawędzi)
  const b=S.b,n=b.length;let s=0,naj={m:1,j:-1,d:0,piv:0};
  for(let j=n-2;j>=0;j--){s+=b[j+1].x;const c=s/(n-1-j),l=Math.max(b[j].x,b[j+1].x)-1,p=Math.min(b[j].x,b[j+1].x)+1,ml=c-l,mp=p-c,m=Math.min(ml,mp);if(m<naj.m-1e-6)naj={m,j,d:mp<ml?1:-1,piv:mp<ml?p:l}}
  return naj;
}
function zlacze(j){const b=S.b,n=b.length;let s=0;for(let i=j+1;i<n;i++)s+=b[i].x;const c=s/(n-1-j),l=Math.max(b[j].x,b[j+1].x)-1,p=Math.min(b[j].x,b[j+1].x)+1;return Math.min(c-l,p-c)}
function kolys(i){const n=S.b.length;return S.k*Math.pow(i/Math.max(1,n),1.6)*Math.sin(czas*1.5)}
function poz(i){ // środek cegły i, z kołysaniem i pochyleniem; a > 0 = w prawo
  let x=S.b[i].x+kolys(i),y=(i+.5)*BH,a=S.k*.10*Math.cos(czas*1.5+.6)*(i/Math.max(1,S.b.length));const l=S.lean;
  if(l&&i>l.j){const yp=(l.j+1)*BH,c=Math.cos(l.a),s=Math.sin(l.a),dx=x-l.piv,dy=y-yp;x=l.piv+dx*c+dy*s;y=yp+dy*c-dx*s;a+=l.a}
  return{x,y,a};
}

/* ---------- krok fizyki ---------- */
function upusc(){
  if(!S||S.stan!=='gra'||!S.h||S.h.s<.75||S.f)return;const w=wahadlo();S.f={x:w.x,y:w.y,a:w.a,v:0,t:S.h.t};S.h=null;S.wst=.45;dz('hop');schowajReke();
}
function krok(dt){
  czas+=dt;if(S.wiatr>0)S.wiatr=Math.max(0,S.wiatr-dt);S.faza+=dt*2*Math.PI/okres();const n=S.b.length;
  if(S.h)S.h.s=Math.min(1,S.h.s+dt*4.5);else if(S.stan==='gra'&&!S.f&&(S.wst-=dt)<=0&&S.serca>0)haczyk();
  if(S.f)spadanie(dt);
  // kołysanie wysokiej wieży
  const r=rownowaga(),kc=S.stan==='gra'?Math.min(.30,Math.max(0,n-7)*.011)+Math.max(0,.40-Math.max(0,r.m))*.12*(n>2?1:0):0;S.k+=(kc-S.k)*Math.min(1,dt*1.2);
  if(S.stan==='gra'){
    const pr=PROG();if(!S.lean&&r.m<pr&&r.j>=0)S.lean={j:r.j,d:r.d,piv:r.piv,a:0,t:0};
    const l=S.lean;
    if(l){const m=zlacze(l.j);l.t+=dt;
      if(m<pr){l.a+=l.d*(.013+.05*(pr-m))*(1+Math.abs(l.a)*14)*dt;if(Math.random()<dt*9)kurz(l.piv,(l.j+1)*BH,1,.35);if((l.trz=(l.trz||0)-dt)<=0){l.trz=.75;dz('trzask')}if(Math.abs(l.a)>MAXK)runiecie()}
      else{l.a-=l.a*Math.min(1,dt*3.2)+Math.sign(l.a)*.02*dt;if(Math.abs(l.a)<.004)S.lean=null}
    }
  }
  S.cel=S.stan==='gra'?kamCel():S.cel;S.kam+=(S.cel-S.kam)*Math.min(1,dt*(S.stan==='gra'?3.2:2.4));
  const kx=S.stan==='gra'?S.b[S.b.length-1].x*.75:0;S.kx+=(kx-S.kx)*Math.min(1,dt*1.8);
  for(const g of S.g)gruz(g,dt);S.g=S.g.filter(g=>g.z<9);
  for(const p of S.p){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=(p.g||0)*dt;p.r+=(p.vr||0)*dt}S.p=S.p.filter(p=>p.t<p.T);
  for(const q of S.n)q.t+=dt;S.n=S.n.filter(q=>q.t<1.3);
  for(const b of S.b){if(b.sk>0)b.sk=Math.max(0,b.sk-dt*3.5);if(b.pop<1)b.pop=Math.min(1,b.pop+dt*3)}
  S.trz=Math.max(0,(S.trz||0)-dt*1.6);
  if(S.stan==='koniec'&&(S.cz+=dt)>S.ile){S.stan='karta';karta()}
}
function spadanie(dt){
  const f=S.f,n=S.b.length,p=poz(n-1);f.v+=G0*dt;f.y-=f.v*dt;f.a+=(p.a-f.a)*Math.min(1,dt*9);
  const dx=f.x-p.x,dy=f.y-BH/2-p.y,c=Math.cos(p.a),s=Math.sin(p.a),lx=dx*c-dy*s,ly=dy*c+dx*s; // układ górnej cegły
  if(ly<=BH/2&&ly>BH/2-.9&&Math.abs(lx)<2){
    if(Math.abs(lx)<ZACZEP*lv.k){ladowanie(lx,f);return}
    // tylko zahaczyła o brzeg: koziołkuje na bok
    const d=Math.sign(lx);S.f=null;S.g.push({x:f.x+d*.15,y:f.y,a:f.a,vx:d*3.2,vy:3.4,w:d*3.6,t:f.t,on:0,z:0});dz('pud');strata('Ojej, spadła!');return;
  }
  if(f.y<Math.max(S.kam-3.5,-1.2)||f.y<BH*.5&&Math.abs(f.x)<5){S.f=null;S.g.push({x:f.x,y:f.y,a:f.a,vx:0,vy:-f.v*.6,w:f.x>0?.8:-.8,t:f.t,on:0,z:0});dz('pud');strata('Obok wieży!')}
}
function ladowanie(lx,f){
  const n=S.b.length,ide=Math.abs(lx)<IDEAL*lv.i,x=S.b[n-1].x+(ide?0:lx*lv.z);S.f=null;S.b.push({x,t:f.t,on:ide?1:0,sk:1,pop:ide?0:1});const p=poz(n);
  kurz(p.x-.8,n*BH,3,.5);kurz(p.x+.8,n*BH,3,.5);S.trz=Math.max(S.trz,ide?.12:.22);wibr(ide?18:12);
  if(ide){S.ideal++;S.idl++;const w=S.ideal>=3?5:3;S.pkt+=w;napis(S.ideal>=3?`Idealnie ×${S.ideal}!`:'Idealnie!',p.x,p.y+1.2,'#ffd21f');gwiazdki(p.x,n*BH,14);dz('ideal',S.ideal);if(S.net){if(S.ideal%3===0){napis('Wiatr dla rywali!',p.x,p.y+2.1,'#9ff0ff');if(Wieza.naWiatr)Wieza.naWiatr()}}else if(S.ideal%3===0&&S.serca<3){S.serca++;napis('+1 serce',p.x,p.y+2.1,'#ff6b8a')}}
  else{S.ideal=0;S.pkt++;dz('stuk')}
  const m=rownowaga();if(m.m<PROG())ostrzez(m.d);else if(S.lean)ostrzez(0);
  if(n===10||n===25||n===50||n===75||n===100){napis(pietra(n)+'!',p.x,p.y+2.3,'#ffffff');konfetti(40)}
  hud();
}
function strata(tx){S.ideal=0;if(!S.net)S.serca--;S.trz=.25;wibr(40);napis(tx,S.kx,szczyt()+1.4,'#ffffff');hud();if(S.serca<=0)koniec(false)}
function runiecie(){
  const l=S.lean,n=S.b.length,ile=n-1-l.j;const nowe=[];for(let i=l.j+1;i<n;i++){const p=poz(i),w=l.d*(.55+.10*Math.min(8,ile)),dx=p.x-l.piv,dy=p.y-(l.j+1)*BH,b=S.b[i];nowe.push({x:p.x,y:p.y,a:p.a,vx:w*dy*.55+(Math.random()-.5)*.8,vy:-w*dx*.5+(Math.random()-.3)*.8,w:w*(.7+Math.random()*.9),t:b.t,on:b.on,z:0})}
  S.g.push(...nowe);S.b.length=l.j+1;S.lean=null;S.f=null;kurz(l.piv,(l.j+1)*BH,14,.9);ostrzez(0);
  if(S.net){dz(ile>2?'runiecie':'pud');S.ideal=0;S.trz=Math.min(1,.2+ile*.12);wibr(ile>2?[60,40,120]:40);napis(ile>2?'Runęło! Budujesz dalej':'Ojej, spadło!',S.kx,szczyt()+1.4,'#ffffff');S.wst=.8;hud()}
  else if(ile<=2){dz('pud');strata(ile>1?'Ojej, dwa piętra spadły!':'Ojej, spadła!')}
  else{S.max=n-1;dz('runiecie');S.trz=1;wibr([60,40,120]);koniec(true)}
}
function koniec(runela){
  S.stan='koniec';S.runela=runela;S.max=S.max||S.b.length-1;S.h=null;S.cz=0;S.ile=runela?2.9:1.5;ostrzez(0);if(runela)S.cel=Math.max(0,Math.min(S.kam,S.b.length*BH-3));if(runela)setTimeout(()=>{if(S&&S.stan==='koniec')S.cel=0},650);
}
function gruz(g,dt){ // spadające cegły: odbicie od wyspy albo plusk do morza
  if(g.st){g.z+=dt*(g.st===2?2.2:0);return}
  g.vy-=G0*.62*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.a+=g.w*dt;const wy=Math.abs(g.x)<4.3,z=wy?.62:-1.0;
  if(g.y<z){
    if(!wy){g.st=2;for(let i=0;i<9;i++)S.p.push({k:'k',x:g.x+(Math.random()-.5)*1.4,y:-1.,vx:(Math.random()-.5)*3,vy:3+Math.random()*4,g:14,r:0,t:0,T:.9,s:.10+Math.random()*.12,c:'#e8fbff'});dz('plusk');return}
    g.y=z;if(g.vy<-3){kurz(g.x,.05,4,.8);dz('stuk',Math.min(1,-g.vy/14));S.trz=Math.max(S.trz,.3)}
    g.vy=-g.vy*.28;g.vx*=.6;g.w*=.5;const cw=Math.round(g.a/Math.PI*2)*Math.PI/2;g.a+=(cw-g.a)*.35;if(Math.abs(g.vy)<.9){g.vy=0;g.w=0;g.a=cw;if(Math.abs(g.vx)<.15)g.st=1}
  }
}
/* ---------- iskierki, napisy ---------- */
function kurz(x,y,n,s){for(let i=0;i<n;i++)S.p.push({k:'k',x:x+(Math.random()-.5)*.7*s,y:y+Math.random()*.1,vx:(Math.random()-.5)*2.2*s,vy:.3+Math.random()*.9,g:.4,r:0,t:0,T:.5+Math.random()*.4,s:(.10+Math.random()*.14)*s*1.3,c:'#fff4dc'})}
function gwiazdki(x,y,n){for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n;S.p.push({k:'g',x:x+Math.cos(a)*1.0,y,vx:Math.cos(a)*(3+Math.random()*2),vy:1.4+Math.sin(a)*(2.5+Math.random()*2.4),g:7,r:Math.random()*6,vr:(Math.random()-.5)*8,t:0,T:.9,s:.17+Math.random()*.12})}}
function konfetti(n){const K=['#ffd21f','#e8475f','#38a9dd','#6dbb4a','#8e5cc0','#ff9a3d'];for(let i=0;i<n;i++)S.p.push({k:'p',x:S.kx+(Math.random()-.5)*vw/U,y:yE(-20)+Math.random()*2,vx:(Math.random()-.5)*1.5,vy:-1-Math.random()*2,g:1.2,r:Math.random()*6,vr:(Math.random()-.5)*9,t:0,T:3.2,s:.13,c:K[i%6]})}
function napis(tx,x,y,c){S.n.push({tx,x,y,c,t:0})}
function wibr(v){if(navigator.vibrate&&!cicho())try{navigator.vibrate(v)}catch(e){}}

/* ---------- dźwięki ---------- */
let A=null;const cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
function dz(k,v){
  if(cicho())return;try{A=A||new (window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume();const t=A.currentTime;
    const ton=(f,d,o,typ='triangle',gl=.13,f2)=>{const s=A.createOscillator(),g=A.createGain();s.type=typ;s.frequency.setValueAtTime(f,t+o);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+o+d);g.gain.setValueAtTime(.0001,t+o);g.gain.exponentialRampToValueAtTime(gl,t+o+.012);g.gain.exponentialRampToValueAtTime(.0008,t+o+d);s.connect(g).connect(A.destination);s.start(t+o);s.stop(t+o+d+.05)};
    const szum=(d,o,f,gl)=>{const n=A.sampleRate*d|0,b=A.createBuffer(1,n,A.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();q.type='lowpass';q.frequency.value=f;g.gain.value=gl;s.buffer=b;s.connect(q).connect(g).connect(A.destination);s.start(t+o)};
    if(k==='hop')ton(520,.12,0,'sine',.07,300);else if(k==='stuk'){szum(.12,0,900,.30*(v||1));ton(150,.13,0,'sine',.20*(v||1),80)}
    else if(k==='ideal'){szum(.10,0,900,.22);[659,784,988,1175].forEach((f,i)=>ton(f*(1+Math.min(5,(v||1)-1)*.06),.22,i*.06,'triangle',.11))}
    else if(k==='trzask'){szum(.05,0,2400,.10);ton(95,.10,.01,'sawtooth',.03,70)}else if(k==='pud')[392,311,247].forEach((f,i)=>ton(f,.18,i*.10,'triangle',.11));
    else if(k==='runiecie'){szum(1.6,0,420,.55);szum(.5,.25,1400,.22);ton(120,1.1,0,'sawtooth',.06,38)}else if(k==='plusk')szum(.35,0,3200,.10);else if(k==='rekord')[523,659,784,1047,1319].forEach((f,i)=>ton(f,.26,i*.11,'triangle',.12));
  }catch(e){}
}

/* ---------- rysowanie ---------- */
const NIEBO=[[0,'#56bdf5','#d9f5ff'],[14,'#3b9ae8','#b5e3fd'],[30,'#5a5bd0','#ffb79c'],[48,'#1d2768','#7a5cc0'],[72,'#0a0e2c','#232a6a']].map(([h,a,b])=>[h*BH,hex(a),hex(b)]);
function hex(h){return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
function mie(a,b,t){return'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join()+')'}
const los=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const DEK=[];for(let i=0;i<34;i++)DEK.push({o:'chmura'+(1+i%3),y:4.8+i*1.75+los(i)*1.3,x:(los(i+50)*2-1),p:.45+los(i+90)*.4,s:.55+los(i+120)*.55,v:.05+los(i+150)*.12});
for(let i=0;i<9;i++)DEK.push({o:'ptak'+(1+i%2),y:7+i*3.1,x:los(i+200)*2-1,p:.9,s:.55,v:i%2?-.5:.45,fl:1});
DEK.push({o:'ksiezyc',y:58,x:.55,p:.35,s:1.25,v:0},{o:'rakieta',y:74,x:-.5,p:.6,s:.8,v:.12,fl:1},{o:'planeta',y:84,x:-.42,p:.35,s:1.2,v:0},{o:'planeta',y:128,x:.5,p:.4,s:.9,v:0},{o:'rakieta',y:118,x:.4,p:.7,s:.7,v:-.1,fl:1});
function obr(n,x,y,sk,a){const i=ZR[n],w=i.width*sk,h=i.height*sk;X.save();X.translate(x,y);if(a)X.rotate(a);X.drawImage(i,-w/2,-h/2,w,h);X.restore()}
function cegla(b,x,y,a,sk,al){ // sk = zgniecenie po lądowaniu
  const c=SP[b.t<0?'parter':`b_${b.t}_0`],w=c.width/dpr,h=c.height/dpr;X.save();X.translate(ex(x),ey(y));if(a)X.rotate(a);if(sk){const q=Math.sin(sk*Math.PI)*.07;X.translate(0,BH/2*U);X.scale(1+q,1-q);X.translate(0,-BH/2*U)}if(al!=null)X.globalAlpha=al;X.drawImage(c,-w/2,-h/2,w,h);
  if(b.on&&b.t>=0){const z=SP[`b_${b.t}_1`];X.globalAlpha=(al==null?1:al)*(b.pop==null?1:Math.min(1,b.pop*2.2));X.drawImage(z,-w/2,-h/2,w,h)}X.restore();
}
function rysuj(){
  const s=S;X.setTransform(dpr,0,0,dpr,0,0);X.imageSmoothingQuality='high';
  // niebo zależne od wysokości
  const h=s.kam+3;let i=0;while(i<NIEBO.length-2&&h>NIEBO[i+1][0])i++;const t=Math.max(0,Math.min(1,(h-NIEBO[i][0])/(NIEBO[i+1][0]-NIEBO[i][0]))),gr=X.createLinearGradient(0,0,0,vh);gr.addColorStop(0,mie(NIEBO[i][1],NIEBO[i+1][1],t));gr.addColorStop(1,mie(NIEBO[i][2],NIEBO[i+1][2],t));X.fillStyle=gr;X.fillRect(0,0,vw,vh);
  if(s.trz>0){const q=s.trz*s.trz*9;X.translate((Math.random()-.5)*q,(Math.random()-.5)*q)}
  const noc=Math.max(0,Math.min(1,(h-46)/30));if(noc>0){X.fillStyle='#fff';for(let k=0;k<90;k++){const yy=((los(k)*1.3+s.kam*.012*(1+los(k+9)))%1.3)*vh-.15*vh,m=(.4+.6*Math.abs(Math.sin(czas*(.6+los(k+3))+k)))*noc;X.globalAlpha=m;const r=.7+los(k+7)*1.6;X.fillRect(los(k+20)*vw,yy,r,r)}X.globalAlpha=1}
  // słońce
  const sl=1-Math.min(1,Math.max(0,(h-18)/22));if(sl>0){const sx=vw*.82,sy=vh*.30+s.kam*U*.10,rr=Math.max(26,U*.62),g=X.createRadialGradient(sx,sy,rr*.4,sx,sy,rr*4);g.addColorStop(0,`rgba(255,246,200,${.75*sl})`);g.addColorStop(1,'rgba(255,246,200,0)');X.fillStyle=g;X.fillRect(sx-rr*4,sy-rr*4,rr*8,rr*8);X.globalAlpha=sl;const q=X.createRadialGradient(sx-rr*.35,sy-rr*.4,rr*.1,sx,sy,rr);q.addColorStop(0,'#fff7c2');q.addColorStop(.55,'#ffe05e');q.addColorStop(1,'#ffc53a');X.fillStyle=q;X.beginPath();X.arc(sx,sy,rr,0,7);X.fill();X.globalAlpha=1}
  for(const d of DEK){const y=vh*.86-(d.y-s.kam*1)*U*d.p-(1-d.p)*vh*.30;if(y<-160||y>vh+160)continue;const sz=vw+320,x=(((d.x+1)/2*vw+czas*d.v*U+1e4*sz)%sz)-160-s.kx*U*d.p*.4;const k=U/(/ksi|pla|rak/.test(d.o)?150:105)*d.s*(d.o[0]==='c'?1.0:1);if(d.o[0]==='c')X.globalAlpha=.93-noc*.6;obr(d.o,x,y+(d.fl?Math.sin(czas*2+d.y)*6:0),k,d.fl?Math.sin(czas*1.6+d.x)*.08:0);X.globalAlpha=1}
  // morze i wyspa
  const hy=ey(-.35);if(hy<vh+10){const g=X.createLinearGradient(0,hy,0,hy+vh*.35);g.addColorStop(0,'#5fd4ee');g.addColorStop(.25,'#1fb2e0');g.addColorStop(1,'#0a86c6');X.fillStyle=g;X.fillRect(-20,hy,vw+40,vh-hy+40);X.strokeStyle='rgba(255,255,255,.55)';X.lineWidth=2;X.lineCap='round';for(let k=0;k<16;k++){const wy=hy+8+Math.pow(los(k+300),1.6)*vh*.30,wx=((los(k+330)*1.3*vw+czas*(6+k%4*3))%(vw*1.3))-.15*vw,l=8+los(k+360)*18;X.globalAlpha=.3+.5*los(k+390);X.beginPath();X.moveTo(wx-l,wy);X.quadraticCurveTo(wx-l/2,wy-4,wx,wy);X.quadraticCurveTo(wx+l/2,wy+4,wx+l,wy);X.stroke()}X.globalAlpha=1}
  const w=ZR.wyspa,kw=U/130,wy=ey(0)-(WYS*U);if(wy-w.height*kw/2<vh)X.drawImage(w,ex(0)-w.width*kw/2,wy-w.height*kw/2,w.width*kw,w.height*kw);
  // wieża: od dołu, z cieniem na wystających brzegach
  const n=s.b.length,od=Math.max(0,Math.floor((s.kam-3)/BH)-1);
  for(let k=od;k<n;k++){const p=poz(k),b=s.b[k];if(ey(p.y)<-U*2)break;cegla(b,p.x,p.y,p.a,b.sk);
    if(k+1<n){const u=s.b[k+1].x-b.x,a=Math.max(-1.03,u-1.0),z=Math.min(1.03,u+1.16);X.save();X.translate(ex(p.x),ey(p.y));X.rotate(p.a);X.fillStyle='rgba(60,30,80,.20)';X.fillRect(a*U,-(BH/2+.34)*U,(z-a)*U,.35*U);X.restore()}}
  for(const g of s.g){const q=g.st===2?Math.max(0,1-g.z*.5):null;if(g.st===2)g.y-=.012;cegla(g,g.x,g.y,g.a,0,q)}
  if(s.net)rywale();
  // statek, sznur, hak i cegła
  const W=wahadlo(),bx=vw/2,by=PIV,ks=U*.44/108;
  const st=ZR.statek,ss=Math.sin(czas*1.1)*3;X.strokeStyle='#8a5a2c';const hx=ex(W.x),hy2=ey(W.y),c=Math.cos(W.a),sn=Math.sin(W.a),ry=-(BH/2+.84)*U,rx0=hx-ry*sn*1,ry0=hy2+ry*c,odl=s.stan==='gra'||s.f?1:0;
  s.zw=(s.zw==null?1:s.zw)+((s.stan==='gra'||s.stan==='czeka'?1:0)-(s.zw==null?1:s.zw))*.06;const pod=(1-s.zw)*-vh*.5;
  X.save();X.translate(0,pod);
  X.lineCap='round';X.lineWidth=Math.max(4,U*.085);X.beginPath();X.moveTo(bx,by+ss-4);X.lineTo(rx0,ry0);X.stroke();X.strokeStyle='#e2b26a';X.lineWidth=Math.max(2,U*.045);X.setLineDash([U*.10,U*.09]);X.stroke();X.setLineDash([]);
  X.drawImage(st,bx-st.width*ks/2,by+ss-(st.height/2+363)*ks,st.width*ks,st.height*ks);
  X.save();X.translate(hx,hy2);X.rotate(W.a);const hk=SP.hak,hw=hk.width/dpr,hh=hk.height/dpr;
  if(s.h){const q=s.h.s,e=q<1?1-Math.pow(1-q,3):1;X.save();X.translate(0,-BH/2*U);X.scale(e,e);X.translate(0,BH/2*U);const b=SP[`b_${s.h.t}_0`];X.drawImage(b,-b.width/dpr/2,-b.height/dpr/2,b.width/dpr,b.height/dpr);X.restore()}
  X.drawImage(hk,-hw/2,-(BH/2+.24)*U-hh/2,hw,hh);X.restore();X.restore();
  if(s.f)cegla({t:s.f.t,on:0},s.f.x,s.f.y,s.f.a,0);
  if(s.wiatr>0)smugi();
  for(const p of s.p){const q=1-p.t/p.T,x=ex(p.x),y=ey(p.y);X.globalAlpha=Math.min(1,q*1.6);if(p.k==='g'){const i=ZR.gwiazda,r=p.s*U*2.2;X.save();X.translate(x,y);X.rotate(p.r);X.drawImage(i,-r/2,-r/2,r,r);X.restore()}else if(p.k==='p'){X.save();X.translate(x,y);X.rotate(p.r);X.fillStyle=p.c;X.fillRect(-p.s*U*.5,-p.s*U*.7,p.s*U,p.s*U*1.4);X.restore()}else{X.fillStyle=p.c;X.globalAlpha*=.85;X.beginPath();X.arc(x,y,p.s*U*(1.6-q*.7),0,7);X.fill()}}X.globalAlpha=1;
  X.textAlign='center';X.lineJoin='round';for(const q of s.n){const k=Math.min(1,q.t*6),r=k*(1+.18*Math.sin(Math.min(1,q.t*4)*Math.PI)),fs=Math.round(Math.max(22,U*.52));X.globalAlpha=q.t>.95?Math.max(0,(1.3-q.t)/.35):1;X.save();X.font=`900 ${fs}px Nunito,sans-serif`;const mw=X.measureText(q.tx).width/2+12;X.translate(Math.max(mw,Math.min(vw-mw,ex(q.x))),ey(q.y+q.t*.8));X.scale(r,r);X.lineWidth=fs*.28;X.strokeStyle='#0b1a4a';X.strokeText(q.tx,0,0);X.fillStyle=q.c;X.fillText(q.tx,0,0);X.restore()}X.globalAlpha=1;
}
const TWA={};function rywale(){ // przerywana linia z buźką na wysokości, do której doszedł rywal
  const l=(Wieza.rywale||[]).filter(r=>r.h>0).map(r=>({r,y:ey((r.h+1)*BH)})).filter(q=>q.y>vh*.24&&q.y<vh-60).sort((a,b)=>a.y-b.y);let pop=-99;
  for(const {r,y} of l){const yy=Math.max(y,pop+30);pop=yy;X.globalAlpha=r.on?.95:.45;X.strokeStyle='#fff';X.lineWidth=2.5;X.setLineDash([9,8]);X.beginPath();X.moveTo(0,y);X.lineTo(vw,y);X.stroke();X.setLineDash([]);
    X.font='900 15px Nunito,sans-serif';X.textAlign='left';const w=Math.min(110,X.measureText(r.name).width),W=w+46,x0=vw-W-6;X.fillStyle='#fff';X.beginPath();X.roundRect(x0,yy-14,W,28,14);X.fill();
    if(r.av){let i=TWA[r.av];if(!i){i=TWA[r.av]=new Image();i.src=r.av}if(i.complete&&i.naturalWidth){X.save();X.beginPath();X.arc(x0+15,yy,12,0,7);X.clip();X.drawImage(i,x0+3,yy-12,24,24);X.restore()}}else{X.fillStyle='#b9c6e4';X.beginPath();X.arc(x0+15,yy,12,0,7);X.fill()}
    X.fillStyle='#0b1a4a';X.fillText(r.name,x0+32,yy+5,w)}X.globalAlpha=1}
function smugi(){const m=Math.min(1,S.wiatr);X.strokeStyle='#fff';X.lineCap='round';for(let k=0;k<14;k++){const y=vh*(.16+.5*los(k+500)),v=(czas*(520+los(k+520)*420)+los(k+540)*vw*2)%(vw*1.6)-vw*.3,l=50+los(k+560)*90;X.globalAlpha=m*(.35+.45*los(k+580));X.lineWidth=2+los(k+590)*2;X.beginPath();X.moveTo(v,y);X.quadraticCurveTo(v+l*.5,y-9,v+l,y);X.stroke()}X.globalAlpha=1}
const WYS=1.15*Math.cos(14*Math.PI/180)-(-.75+1.2)*Math.sin(14*Math.PI/180); // środek rysunku wyspy nad linią postawienia cegły
function petla(t){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t-ost)/1000||0);ost=t;if(!S||!gotowe||Przerwa.on&&!S.net)return;reszta+=dt;while(reszta>1/120){krok(1/120);reszta-=1/120}rysuj();waga()}

/* ---------- ekran ---------- */
function hud(){const n=S.b.length-1;if(n>S.best)S.best=n;if(S.net&&Wieza.naWysokosc&&S.zgl!==n){S.zgl=n;Wieza.naWysokosc(n,S.best)}Q('#wiL b').textContent=n;Q('#wiL small').textContent=pietra(n).split(' ')[1];R.classList.toggle('net',S.net);Q('#wiS').innerHTML=S.net?'':[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<S.serca?'':'pus'}"><path d="M12 21C5 15.500 2.500 12 2.500 8.300A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2.300C21.500 12 19 15.500 12 21z"/></svg>`).join('')}
let wq=0;function waga(){ // wskaźnik równowagi: kropka ucieka w stronę, w którą wieża się przechyla
  const r=rownowaga(),v=S.stan==='gra'?r.d*Math.min(1,(1-Math.min(1,r.m))/(1-PROG())*.90):0;wq+=(v-wq)*.12;const e=Q('#wiR');e.firstChild.style.transform=`translateX(${(wq*78).toFixed(1)}px)`;const k=Math.abs(v)>=.90?'zle':Math.abs(v)>.62?'uwa':'';if(e.dataset.k!==k){e.dataset.k=k;e.className=k}
}
function ostrzez(d){const u=Q('#wiU');u.className=d?'on':'';if(d)u.innerHTML=d>0?'<b>←</b> Dołóż z lewej!':'Dołóż z prawej! <b>→</b>'}
function reka(){if(!odcz('wypatrz.wieza.umie',false)){const u=Q('#wiU');u.innerHTML='Stuknij, gdy cegła jest nad wieżą';u.className='on info'}}
function schowajReke(){if(!odcz('wypatrz.wieza.umie',false)&&S.b.length>=3)zap('wypatrz.wieza.umie',true);const u=Q('#wiU');if(u.classList.contains('info')&&S.b.length>=3)u.className=''}
function start(){Q('#wiKon').classList.remove('on');const r=odcz('wypatrz.wieza.rekord',0);Q('#wiRek').textContent=r?'Twój rekord: '+pietra(r):'';Q('#wiStart').classList.add('on')}
function graj(){Q('#wiStart').classList.remove('on');Q('#wiKon').classList.remove('on');wczytaj().then(()=>{nowa();ostrzez(0);reka()},()=>{Q('#wiRek').textContent='Nie udało się wczytać obrazków. Sprawdź internet i spróbuj jeszcze raz.';Q('#wiStart').classList.add('on')})}
function karta(){
  const n=S.max,r=odcz('wypatrz.wieza.rekord',0),nr=n>r;if(nr)zap('wypatrz.wieza.rekord',n);const pkt=Wieza.naKoniec&&Wieza.naKoniec(S.pkt,n,S.idl);
  Q('#wiKon h2').textContent=nr&&n>2?'Nowy rekord!':S.runela?'Runęła!':n>4?'Brawo!':n?'Koniec cegieł':'Spróbuj jeszcze raz!';Q('#wiN').innerHTML=`<b>${n}</b> ${pietra(n).split(' ')[1]}`;
  Q('#wiO').innerHTML=(nr?r?`Poprzedni rekord: ${pietra(r)}`:'To Twój pierwszy rekord':r?`Twój rekord: ${pietra(r)}`:'Celuj w środek górnej cegły')+`<span>${pkt||S.pkt+' pkt'}</span>`;Q('#wiKon').classList.add('on');if(nr&&n>2){dz('rekord');konfetti(70)}
}
function zamknij(){cancelAnimationFrame(raf);raf=0;S=null;R.classList.remove('on');Q('#wiKon').classList.remove('on');Q('#wiStart').classList.remove('on');ostrzez0();if(Wieza.poWyjsciu)Wieza.poWyjsciu()}
const ostrzez0=()=>{Q('#wiU').className=''};
C.addEventListener('pointerdown',e=>{e.preventDefault();upusc()});R.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!R.classList.contains('on'))return;if(/^( |Enter|ArrowDown)$/.test(e.key)&&S&&S.stan==='gra'&&!e.repeat){e.preventDefault();upusc()}});
Q('#wiGo').onclick=graj;Q('#wiJ').onclick=graj;Q('#wiW').onclick=zamknij;Q('#wiZ').onclick=zamknij;
// przerwanie gry liczy to, co już stoi: rekord i punkty nie przepadają
const zlicz=()=>{if(S&&S.stan==='gra'&&S.b.length>3){S.max=S.b.length-1;karta()}};
Przerwa.guzik(Q('#wiDom'),()=>{if(!S)return zamknij();const net=S.net;Przerwa.otworz({net,nowa:net?null:()=>{zlicz();graj()},wyjdz:net?()=>Wieza.wyjscieNet():()=>{zlicz();zamknij()}})});
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(!R.classList.contains('on'))return;rozmiar();if(S)S.cel=kamCel()},100)});
function otworz(){R.classList.add('on');rozmiar();S=null;start();wczytaj().then(()=>{if(!S&&R.classList.contains('on')){nowa();S.stan='pokaz'}},()=>{});ost=performance.now();if(!raf)raf=requestAnimationFrame(petla)}
// gra w sieci: przygotuj wieżę i czekaj na sygnał, potem buduj do sygnału końca
const sieciowa=()=>wczytaj().then(()=>{Q('#wiStart').classList.remove('on');Q('#wiKon').classList.remove('on');nowa(true);S.stan='czeka';ostrzez(0)}),rusz=()=>{if(S&&S.net){S.stan='gra';reka()}},stoj=()=>{if(S&&S.net){S.stan='stop';S.h=S.f=null;ostrzez(0)}},wieje=s=>{if(S)S.wiatr=Math.max(S.wiatr,s)};
return{poziom:k=>{lv=LV[k]||LV['']},otworz,start,sieciowa,rusz,stoj,wieje,dz:(k,v)=>dz(k,v),konfetti:n=>S&&konfetti(n),napis:(tx,k)=>S&&napis(tx,S.kx,szczyt()+2,k||'#ffffff'),zamknij,rywale:[],naWysokosc:null,naWiatr:null,wyjscieNet:null,upusc,get S(){return S},wahadlo,rownowaga,poz,krok,naKoniec:null,poWyjsciu:null};
})();
