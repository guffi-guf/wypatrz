'use strict';
/* ---------- PODŁOGA TO LAWA ----------
   Kamienie zapalają się po kolei i gasną. Dziecko z pamięci skacze po tych samych kamieniach na wyspę, a z tyłu goni lawa.
   Każda pomyłka zabiera jedno z trzech żyć i rozpędza lawę. Płynącą lawę rysuje lawa-ogien.js.
   Zasady i drogi są w lawa-silnik.js. Sam: pięć wysp, za każdą do trzech gwiazdek. Na kilku telefonach (2–6): ta sama droga u wszystkich, serwer w server/lawa.js. */
window.Lawa=(()=>{
const D=document,Q=s=>D.querySelector(s),S=window.LawSilnik,IMG='img/lawa/',TAU=6.2832;
const ZW={lis:['Lisek','#12b5ad'],mis:['Miś','#f0343c'],panda:['Panda','#ff5fb0'],zaba:['Żabka','#8f4df0'],krolik:['Królik','#2b86ff'],kot:['Kotek','#f0a800'],pingwin:['Pingwin','#ff8a1c'],jez:['Jeżyk','#35b04c']},ZWK=S.ZW;
const glw=z=>`img/bomba/g_${z}_rad.webp`;
const GW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.600.9-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.9z" fill="currentColor" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/></svg>';
const ik={glos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/></svg>',
  zycie:'<svg viewBox="0 0 32 30" aria-hidden="true"><path class="s1" d="M16 28C7 21 1.500 16 1.500 9.500 1.500 5 5 1.800 9 1.800c3 0 5.500 1.600 7 4.200 1.500-2.600 4-4.200 7-4.200 4 0 7.500 3.200 7.500 7.700C30.500 16 25 21 16 28z"/><path class="s2" d="M5.300 9.800c0-2.700 1.700-4.300 3.800-4.300" fill="none" stroke-width="2.600" stroke-linecap="round"/><path class="s3" d="M17 6.500l-3.200 5.200 4.800 3.300-3.600 5.500 1.300 5" fill="none" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/></svg>',
  ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  oko:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.500 12S5.500 5 12 5s10.500 7 10.500 7-4 7-10.500 7S1.500 12 1.500 12z" fill="#fff" stroke="#0b1a4a" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#0b1a4a"/><circle cx="13.500" cy="10.500" r="1.300" fill="#fff"/></svg>',
  wys:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="17" rx="10" ry="4.500" fill="#5fb233"/><path d="M13 16V4" stroke="#0b1a4a" stroke-width="2" stroke-linecap="round"/><path d="M13.500 4l7 2.700-7 2.700z" fill="#ff3b4e"/></svg>'};
const X_=w=>`<button type="button" class="lwz" data-w="${w}" aria-label="Zamknij">×</button>`,wyb=g=>`<div class="lwwi" role="group" aria-label="Wiek">${Object.entries(S.WIEK).map(([k,w])=>`<button type="button" class="w-${k}" data-wiek="${k}" data-g="${g}">${w.n}</button>`).join('')}</div>`;
const siatka=(kl,w)=>`<div class="lwzw ${kl}" role="group" aria-label="Twój zwierzak">${ZWK.map(z=>`<button type="button" data-zw="${z}" data-gdzie="${w}" aria-label="${ZW[z][0]}" style="--k:${ZW[z][1]}"><img src="${glw(z)}" alt=""></button>`).join('')}</div>`;
D.body.insertAdjacentHTML('beforeend',`<section id="law" aria-label="Podłoga to lawa"><canvas id="lwC"></canvas>
 <div id="lwH"><div id="lwT"></div><div id="lwZy" role="status"></div><button type="button" id="lwS" aria-label="Przerwa">${ik.menu}</button></div>
 <div id="lwN" role="status"></div><div id="lwM" role="status"></div><div id="lwNa" role="status"></div><div id="lwTa"></div>
 <div class="lws" id="lwW"><div class="kar">${X_('zamknij')}<div class="lwtyt"><h2>Podłoga to lawa!</h2></div><p>Zapamiętaj, które kamienie świecą, i skacz po nich na wyspę. Masz <b>3 życia</b>. Każdy błąd zabiera jedno, a lawa przyspiesza!</p>${siatka('','ja')}${wyb('ja')}<p id="lwRe"></p><button type="button" class="lwg" data-w="graj">Skaczemy!</button><div class="lw2"><button type="button" class="lwj" data-w="online">Z innymi<small>na kilku telefonach</small></button><button type="button" class="lwj" data-w="zasady">${ik.glos}Zasady</button></div></div></div>
 <div class="lws" id="lwK"><div class="kar">${X_('menu')}<h2>Skaczemy razem</h2><p>Każde dziecko na swoim telefonie, od 2 do 6. Wszyscy widzą tę samą drogę. Kto pierwszy na wyspie?</p><button type="button" class="lwg" data-w="nowy">Załóż pokój</button><p class="wolub">albo dołącz do znajomych</p><form class="woj"><input id="lwKo" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters" spellcheck="false"><button disabled>Dołącz</button></form><p class="woe" id="lwE" role="alert"></p></div></div>
 <div class="lws" id="lwP"><div class="kar">${X_('wyjdz')}<div id="lwKq"><div><p class="wok">Kod pokoju</p><div id="lwKod"></div><button type="button" class="lwj" data-w="link" id="lwLi">Wyślij link</button></div><div id="lwQr"></div></div><div id="lwPl"></div>${siatka('ma','pokoj')}<div id="lwOp">${wyb('pokoj')}</div><p id="lwPm"></p><button type="button" class="lwg" data-w="start" id="lwSt">Start</button></div></div>
 <div class="lws" id="lwR"><div class="kar"><h2></h2><div id="lwPd"></div><div id="lwRk"></div><p id="lwPk"></p><p id="lwRm"></p><button type="button" class="lwg" data-w="dalej" id="lwDa">Jeszcze raz</button><button type="button" class="lwj" data-w="zmien" id="lwZm">Zmień ustawienia</button><button type="button" class="lwj" data-w="wyjdz">Wyjdź</button></div></div>
 <div class="lws" id="lwQ"><div class="kar"><h2>Przerwa</h2><button type="button" class="lwg zie" data-w="wroc">${ik.ok}Gram dalej</button><label class="lwsw"><b>Dźwięki i głos</b><input type="checkbox" id="lwDz"><span></span></label><button type="button" class="lwj" data-w="wyjdz">Wyjdź z gry</button></div></div></section>`);
const R=Q('#law'),C=Q('#lwC'),X=C.getContext('2d'),okno=id=>D.querySelectorAll('#law .lws').forEach(e=>e.classList.toggle('on','#'+e.id===id)),okna=()=>!!Q('#law .lws.on');
/* ---------- grafika ---------- */
const O={};function obr(n,src){if(!O[n]){O[n]=new Image();O[n].src=src||IMG+n+'.webp'}return O[n]}const jest=i=>i&&i.complete&&i.naturalWidth>0;
function wczytaj(){for(const n of['kamienie','wyspa_n','wyspa_f','lawa1','lawa2'])obr(n)}
const wczytajZw=l=>{for(const z of ZWK)obr('g_'+z,glw(z));for(const z of l)obr('z_'+z)};
/* ---------- stan ---------- */
const N={ws:null,on:false,room:null,you:null,key:'',code:'',hb:0,tries:0,off:0,rtt:1e9};
let G=null,zw=lsGet('wypatrz.law.zw','')||'lis',wiek=lsGet('wypatrz.law.wiek','')||'maly';if(!ZW[zw])zw='lis';if(!S.WIEK[wiek])wiek='maly';
let vw=0,vh=0,dpr=1,raf=0,ost=0,cz=[],bab=[],drz=0,OG,dokl=1.25,wolno=0,klatka=0;
const ogien=()=>{if(OG===undefined)OG=window.LawaOgien?LawaOgien.start():null;return OG&&!OG.zly?OG:null}; // płynąca lawa; bez WebGL zostają obrazki
const ogr=(x,a,b)=>x<a?a:x>b?b:x,los1=l=>l[Math.floor(Math.random()*l.length)],perf=()=>performance.now(),lerp=(a,b,u)=>a+(b-a)*u,plyn=u=>u*u*(3-2*u),wyslij=o=>{try{if(N.ws&&N.ws.readyState===1)N.ws.send(JSON.stringify(o))}catch(e){}};
const teraz=()=>!G?0:(G.net?perf()+N.off:G.zeg)-G.od; // ms od początku planszy; ujemne: jeszcze przejście z poprzedniej wyspy
/* ---------- dźwięk ---------- */
let A=null,bufor={},mowa=null,kolej=0,szum=null;const cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
function au(){try{A=A||new (window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume()}catch(e){}return A}
function ton(f,d,o,g,ty,f2){const t=A.currentTime+(o||0),s=A.createOscillator(),q=A.createGain();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(g||.12,t+.012);q.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(A.destination);s.start(t);s.stop(t+d+.03)}
function dmuch(d,g,f1,f2,o,ty){if(!szum){szum=A.createBuffer(1,A.sampleRate,A.sampleRate);const b=szum.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}const t=A.currentTime+(o||0),s=A.createBufferSource(),q=A.createGain(),f=A.createBiquadFilter();s.buffer=szum;s.loop=true;f.type=ty||'bandpass';f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(g,t+d*.2);q.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(q);q.connect(A.destination);s.start(t);s.stop(t+d+.03)}
const SKALA=[392,440,523,587,659,784,880,1047],nuta=(w,c)=>SKALA[Math.min(7,w+(c%2))]; // droga brzmi jak wznosząca się melodyjka i tak samo gra przy skokach
function dz(k,v){if(cicho()||!au())return;try{
  if(k==='klik')ton(440,.07,0,.07,'sine',560);else if(k==='nuta'){ton(v,.42,0,.13);ton(v*2,.30,0,.05,'sine')}
  else if(k==='hop')dmuch(.22,.05,420,1500);else if(k==='tup'){dmuch(.07,.09,600,240,0,'lowpass')}
  else if(k==='zle'){dmuch(.75,.16,2600,500,.02);ton(330,.30,.05,.13,'square',150);[620,760,560].forEach((f,i)=>ton(f,.12,.36+i*.12,.06,'sine',f*1.25))}
  else if(k==='nie')ton(196,.12,0,.06,'sine',170);else if(k==='bab')ton(120+Math.random()*90,.16,0,.045,'sine',300+Math.random()*160);
  else if(k==='serce'){ton(70,.16,0,.20,'sine',46);ton(64,.18,.20,.15,'sine',42)}
  else if(k==='zlap'){dmuch(1.2,.20,300,2600);ton(520,.7,0,.10,'sawtooth',110);dmuch(.5,.18,900,200,.5,'lowpass')}
  else if(k==='skacz'){ton(659,.14,0,.13);ton(988,.30,.13,.14)}else if(k==='gw')ton([784,988,1319][v],.34,0,.15);
  else if(k==='wyspa')[523,659,784,1047].forEach((f,i)=>ton(f,.24,i*.09,.12));else if(k==='koniec')[523,659,784,1047,784,1047,1319].forEach((f,i)=>ton(f,.28,i*.12,.13));
  else if(k==='grzmot'){dmuch(1.6,.34,150,60,0,'lowpass');dmuch(.9,.16,500,120,.05,'lowpass');ton(58,1.1,0,.20,'sine',34)}
  else if(k==='zycie'){ton(392,.16,0,.12,'triangle',330);ton(294,.34,.13,.12,'triangle',185)}
  else if(k==='przegrana')[392,349,311,262].forEach((f,i)=>ton(f,i===3?.7:.26,.25+i*.24,.13));
  else if(k==='brawa')for(let i=0;i<26;i++)dmuch(.045,.05+Math.random()*.05,900+Math.random()*1500,700,Math.random()*1.7)}catch(e){}}
const wibr=v=>{if(navigator.vibrate&&!cicho())try{navigator.vibrate(v)}catch(e){}};
const nagr=n=>bufor[n]||(bufor[n]=fetch(`audio/lawa/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,zl)=>au().decodeAudioData(b,ok,zl))).catch(e=>{delete bufor[n];throw e}));
function milcz(){kolej++;if(mowa){try{mowa.stop()}catch(e){}mowa=null}R.classList.remove('mowi')}
async function mow(l,sila){milcz();if((cicho()&&!sila)||!au())return;const t=kolej,b=l.map(n=>nagr(n).catch(()=>null));for(const p of b){const x=await p;if(t!==kolej)return;if(!x)continue;await new Promise(ok=>{const s=A.createBufferSource();s.buffer=x;s.connect(A.destination);s.onended=ok;mowa=s;R.classList.add('mowi');s.start()});if(t!==kolej)return}mowa=null;R.classList.remove('mowi')}
let blok=null;async function czuwaj(on){try{if(!on){if(blok){blok.release().catch(()=>{});blok=null}return}if(navigator.wakeLock&&!blok){blok=await navigator.wakeLock.request('screen');blok.addEventListener('release',()=>{blok=null})}}catch(e){}}
/* ---------- układ ----------
   Droga biegnie w pionie z dołu do góry, a na szerokim ekranie z lewej do prawej. Wyspy leżą zawsze w tych samych miejscach, więc po planszy ekran tylko się przesuwa. */
function ulozPl(p){
  const poz=vw>vh*1.15,g=vw<600?98:66,U={poz,p},rm=Math.max(...G.pl.map(q=>q.r)),wm=rm>7?.40:rm>6?.46:rm>5?.54:.60; // długie drogi: mniejsze wyspy, żeby kamienie były większe
  if(!poz){U.wi=Math.min(vw*.94,430,vh*wm);U.st=[vw/2,vh-U.wi*.155-6];U.me=[vw/2,g+U.wi*.25];const L=U.st[1]-U.me[1];let s=80;for(let i=0;i<12;i++){U.a=U.wi*.155+s*.44;U.kr=(L-2*U.a)/(p.r-1);s=Math.min(U.kr*1.22,(vw-14)/p.k,150)}U.s=s;U.dc=Math.min((vw-10)/p.k,s*1.32);U.zh=Math.min(U.kr*1.12,s*1.25,U.wi*.27)}
  else{U.wi=Math.min(vh*.74,vw*(rm>6?.25:.30),420);U.st=[U.wi*.34,g+(vh-g)*.54];U.me=[vw-U.wi*.40,g+(vh-g)*.54];const L=U.me[0]-U.st[0];let s=80;for(let i=0;i<12;i++){U.a=U.wi*.46+s*.50;U.kr=(L-2*U.a)/(p.r-1);s=Math.min(U.kr*1.02,(vh-g-22)/p.k*1.22,160)}U.s=s;U.dc=Math.min((vh-g-14)/p.k,s*1.05);U.zh=Math.min(U.dc*1.12,s*1.3,U.wi*.36)}
  return U}
/* punkt na ekranie: rząd p (−1 to wyspa startowa, r – następna) i kolumna c */
const wzdl=(U,p)=>{const z=U.poz?1:-1,A0=U.poz?U.st[0]:U.st[1],r=U.p.r;if(p<=-1)return A0+z*(p+1)*Math.max(U.kr,U.wi*.32);if(p<0)return A0+z*(p+1)*U.a;if(p<=r-1)return A0+z*(U.a+p*U.kr);return A0+z*(U.a+(r-1)*U.kr+(p-r+1)*U.a)};
function pkt(U,p,c){const w=wzdl(U,p),na=p>=0&&p<=U.p.r-1&&c!=null;if(!na)return U.poz?[w,U.st[1]]:[U.st[0],w];const t=U.p.typ[Math.round(p)][Math.round(c)],j=(t-1.5)*.045*U.s,q=(c-(U.p.k-1)/2)*U.dc;return U.poz?[w+j,g_(U)+q+j*.6]:[U.st[0]+q+j,w-j*.8]}
const g_=U=>66+(vh-66)*.52;
function uklad(){vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,Math.sqrt(3e6/(vw*vh))));C.width=Math.round(vw*dpr);C.height=Math.round(vh*dpr);wzory=null;if(G){G.U=ulozPl(G.pl[G.nr]);if(G.st0)G.st0.U=ulozPl(G.st0.p)}}
/* ---------- drobna grafika ---------- */
const kolo=(x,y,r,k)=>{X.fillStyle=k;X.beginPath();X.arc(x,y,Math.max(0,r),0,7);X.fill()};
function tekst(t,x,y,fs,k,mw,ob){X.font=`900 ${fs}px Nunito,sans-serif`;const z=Math.min(1,(mw||vw-24)/X.measureText(t).width);X.save();X.translate(x,y);X.scale(z,z);X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';if(ob){X.lineWidth=fs*.26;X.strokeStyle=ob;X.strokeText(t,0,0)}X.fillStyle=k;X.fillText(t,0,0);X.restore()}
function gwiazda(x,y,r,k,a,ob){X.beginPath();for(let i=0;i<10;i++){const u=i*Math.PI/5-1.5708+(a||0),q=i%2?r*.52:r;X.lineTo(x+Math.cos(u)*q,y+Math.sin(u)*q)}X.closePath();X.lineJoin='round';if(ob){X.lineWidth=r*.42;X.strokeStyle=ob;X.stroke()}let f=k;if(k==='#ffd21f'){f=X.createLinearGradient(x,y-r,x,y+r);f.addColorStop(0,'#fff0a0');f.addColorStop(.45,'#ffc928');f.addColorStop(1,'#e07a06')}X.fillStyle=f;X.fill();X.lineWidth=r*.16;X.strokeStyle=f;X.stroke()}
let wzory=null;function wzor(){if(wzory)return wzory;if(!jest(O.lawa1)||!jest(O.lawa2))return null;return wzory=[O.lawa1,O.lawa2].map(o=>X.createPattern(o,'repeat'))}
function lawaTlo(i,q,dx,dy){const w=wzor();if(!w){X.fillStyle=i?'#ff9a1c':'#c93a10';return}w[i].setTransform(new DOMMatrix([q,0,0,q,dx,dy]));X.fillStyle=w[i]}
/* kamienie w jednym arkuszu: góra zwykłe, środek z wyrytą świecącą łapką, dół rozgrzane; komórka 510×420 (to 1,5 × 340×280), środek wierzchu w (170,112) */
function kamien(typ,st,x,y,s,al){const o=O.kamienie;if(!jest(o))return;const q=s/307;if(al!=null)X.globalAlpha=al;X.drawImage(o,typ*510,st*420,510,420,x-170*q,y-112*q,340*q,280*q);X.globalAlpha=1}
const wyspa=(x,y,wi,f)=>{const o=O[f?'wyspa_f':'wyspa_n'];if(!jest(o))return;const q=wi/820;X.drawImage(o,x-410*q,y-285*q,820*q,560*q)};
/* zwierzak stoi nad lawą: od dołu pada na niego pomarańczowe światło, u góry lekki cień */
function oswietl(i){const w=1200,h=440,nowe=()=>{const c=D.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},[c,x]=nowe(),[r,y]=nowe();
  x.drawImage(i,0,0);x.globalCompositeOperation='multiply';let g=x.createLinearGradient(0,60,0,380);g.addColorStop(0,'#cfc3c8');g.addColorStop(.55,'#efdccb');g.addColorStop(1,'#ffc489');x.fillStyle=g;x.fillRect(0,0,w,h);
  y.drawImage(i,0,0);y.globalCompositeOperation='destination-out';y.filter='blur(3px)';y.drawImage(i,0,-9);y.filter='none';y.globalCompositeOperation='source-in';y.fillStyle='#ff7a1e';y.fillRect(0,0,w,h);
  x.globalCompositeOperation='lighter';x.globalAlpha=.75;x.drawImage(r,0,0);x.globalAlpha=1;g=x.createLinearGradient(0,230,0,390);g.addColorStop(0,'rgba(255,90,10,0)');g.addColorStop(1,'rgba(255,90,10,.30)');x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';x.drawImage(i,0,0);return c}
const POZY={stoi:0,hop:1,gorace:2,hurra:3},ARK={};
function zwierz(z,poza,x,y,h,kat,sx){const i=O['z_'+z];if(!jest(i))return;if(!ARK[z])ARK[z]=oswietl(i);const q=h/285;X.save();X.translate(x,y);X.rotate(kat||0);X.scale(1+(sx||0),1-(sx||0));X.drawImage(ARK[z],POZY[poza]*300,0,300,440,-150*q,-368*q,300*q,440*q);X.restore()}
/* ---------- cząstki ---------- */
const KON=['#ff5d5d','#ffd21f','#5fd36a','#3f8fe0','#c06bf0','#ff9a3d'];
function sypnij(x,y,n,v,t,k){for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.9);cz.push({t,x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-(t==='k'?v*.7:v*.35),z:0,d:t==='k'?2.2+Math.random():.45+Math.random()*.35,r:t==='k'?4+Math.random()*4:4+Math.random()*6,a:Math.random()*6,va:(Math.random()-.5)*9,k:k||los1(KON)})}}
function dym(x,y,s,n){for(let i=0;i<(n||1);i++)cz.push({t:'d',x:x+(Math.random()-.5)*s*.4,y,vx:(Math.random()-.5)*40,vy:-30-Math.random()*50,z:0,d:.5+Math.random()*.4,r:s*(.10+Math.random()*.12),a:0,va:0,k:''})}
/* miękkie plamy: światło (dodawane) i dym */
const PLA={};function plama(k){if(PLA[k])return PLA[k];const c=D.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32),[r,z,b]=k.split(',');for(const[p,a]of[[0,1],[.25,.62],[.55,.20],[1,0]])g.addColorStop(p,`rgba(${r},${z},${b},${a})`);x.fillStyle=g;x.fillRect(0,0,64,64);return PLA[k]=c}
const poswiata=(x,y,r,k,a,sp)=>{X.globalAlpha=a;const o=X.globalCompositeOperation;X.globalCompositeOperation='lighter';X.drawImage(plama(k),x-r,y-r*(sp||1),r*2,r*2*(sp||1));X.globalCompositeOperation=o;X.globalAlpha=1};
/* t: g – iskry przy skoku, k – konfetti, d – dym, i – żar w powietrzu, l – krople lawy */
function czastki(dt){for(const p of cz){p.z+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.t==='k'?420:p.t==='d'?-26:p.t==='i'?-10:p.t==='l'?620:380)*dt;if(p.t==='k'){p.vx*=Math.exp(-1.5*dt);p.vy=Math.min(p.vy,190)}if(p.t==='i')p.vx+=Math.sin(p.z*5+p.x*.05)*40*dt;p.a+=p.va*dt;const u=p.z/p.d;if(u>=1)continue;
    if(p.t==='k'){X.globalAlpha=u>.7?(1-u)/.3:1;X.save();X.translate(p.x,p.y);X.rotate(p.a);X.fillStyle=p.k;const h=Math.abs(Math.cos(p.a*1.7));X.fillRect(-p.r*.7,-p.r*.4*h,p.r*1.4,p.r*.8*h+.6);X.restore()}
    else if(p.t==='d'){const r=p.r*(1+u*2.6);X.globalAlpha=(p.g||.34)*(1-u)*Math.min(1,u*8);X.drawImage(plama('62,50,50'),p.x-r*1.6,p.y-r*1.6,r*3.2,r*3.2)}
    else if(p.t==='l'){const v=Math.hypot(p.vx,p.vy),k=ogr(v/300,0,1.3),r=p.r*(1-u*.35);poswiata(p.x,p.y,r*3.4,'255,110,20',.55*(1-u));X.save();X.translate(p.x,p.y);X.rotate(Math.atan2(p.vy,p.vx));X.fillStyle=u<.3?'#ffd06a':u<.65?'#ff9422':'#d8430c';X.beginPath();X.ellipse(0,0,r*(1+k*1.3),r*(1-k*.3),0,0,7);X.fill();X.restore()}
    else if(p.t==='i'){const a=Math.sin(u*Math.PI)*(.72+.28*Math.sin(p.z*17+p.a));poswiata(p.x,p.y,p.r*4.2,'255,120,30',a*.7);X.globalAlpha=a;X.fillStyle='#ffe2a0';X.beginPath();X.arc(p.x,p.y,p.r*.62,0,7);X.fill()}
    else{const a=1-u;poswiata(p.x,p.y,p.r*3,p.k,a);X.globalAlpha=a;X.fillStyle='#fff';X.beginPath();X.arc(p.x,p.y,p.r*.42*a,0,7);X.fill()}}X.globalAlpha=1;cz=cz.filter(p=>p.z<p.d);if(cz.length>260)cz.splice(0,cz.length-260)}
const krople=(x,y,n,v)=>{for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*1.7,q=v*(.45+Math.random()*.75);cz.push({t:'l',x:x+(Math.random()-.5)*20,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,z:0,d:.5+Math.random()*.5,r:.9+Math.random()**2*2.8,a:0,va:0})}};
/* ---------- rysowanie ---------- */
const swieci=(t,i)=>{const W=S.WIEK[G.wiek],a=S.WST+i*W.krok,b=W.znika?a+W.znika*W.krok+(i>=G.p.r-W.znika?W.trzymaj:0):S.WST+G.p.r*W.krok+W.trzymaj;return t<a?0:t<b?Math.min(1,(t-a)/130):Math.max(0,1-(t-b)/220)};
const TUR='60,255,225',ZLOTO='255,226,120',obw=(x,y,s,k,a)=>poswiata(x,y,s*1.35,k,a,.74);
function plansza(U,n,o,B,ta){ // kamienie jednej planszy; o – przesunięcie ekranu, ta – czas pokazu (null: stara plansza)
  const p=U.p,L=[];for(let w=0;w<p.r;w++)for(let c=0;c<p.k;c++){const[x,y]=pkt(U,w,c);L.push([y+o[1],x+o[0],w,c])}L.sort((a,b)=>a[0]-b[0]);
  const pokaz=ta!=null&&ta<S.czasPokazu(p,G.wiek)+250,gra=ta!=null&&G.st==='gra',nast=gra?B.w+1:-9,W=S.WIEK[G.wiek],pom=gra&&!G.an&&(B.ost>=W.podp||G.ucz&&B.w<1&&n-G.ruch>2600||G.wiek==='maly'&&n-G.ruch>9000);
  for(const[y,x]of L)poswiata(x,y+U.s*.17,U.s*.86,'255,96,14',.34+.06*Math.sin(n*.002+x),.66); // skały stoją w najgorętszej lawie
  for(const[y,x,w,c]of L){const nr=w*8+c,t=p.typ[w][c],dob=p.d[w]===c;let dy=Math.sin(n*.0016+w*1.7+c*2.3)*U.s*.012,dx=0;
    if(B&&B.zle.has(nr)){const a=G.ton_&&G.ton_.nr===nr?(n-G.ton_.od)/700:9;if(a<1){const q=ogr(a,0,1);kamien(t,2,x+Math.sin(n*.05)*U.s*.03*(1-q),y+q*q*U.s*.34,U.s*(1-q*.35),1-q*q)}continue}
    if(G.drg&&G.drg.nr===nr&&n-G.drg.od<420)dx=Math.sin((n-G.drg.od)*.045)*U.s*.06*(1-(n-G.drg.od)/420);
    let j=pokaz&&dob?swieci(ta,w):0;if(B&&dob&&w<=B.w&&!(G.an&&G.an.typ==='hop'&&G.an.w===w))j=1;if(!B)j=dob?1:0;
    if(w===nast&&!G.an&&S.moze(p,B.w,B.kol,c))dy-=Math.abs(Math.sin(n*.0042+c*.5))*U.s*.045;
    if(pom&&w===nast&&dob){const q=.5+.5*Math.sin(n*.007);obw(x,y,U.s*(.72+q*.10),ZLOTO,.55+q*.4)}
    if(j<1)kamien(t,0,x+dx,y+dy,U.s);if(pom&&w===nast&&dob)kamien(t,1,x+dx,y+dy,U.s,.10+.32*(.5+.5*Math.sin(n*.007)));if(j>0){const e=j<1?1+Math.sin(j*Math.PI)*.12:1;obw(x,y+dy,U.s*.80*e,TUR,j*.8);kamien(t,1,x+dx,y+dy-(pokaz?j*U.s*.03:0),U.s*e,j)}
  }}
const STRATA=()=>G.meta?0:ogr(G.B.strata/2,0,1)*(.6+.4*Math.exp(-(perf()-(G.szarp||-1e9))/1600))+Math.exp(-(perf()-(G.szarp||-1e9))/700)*.5;
function fala(U,n,dt){ // goniąca lawa: rozlewa się jęzorami, przed nią bije żar, z czoła pryskają krople
  const e=wzdl(U,G.lx),mc=ogr(STRATA(),0,1.3),og=ogien(),zas=Math.min(vw,vh)*(.20+.08*mc),d=n*.001,P=U.poz;
  const z=P?X.createLinearGradient(e,0,e+zas*2.1,0):X.createLinearGradient(0,e,0,e-zas*2.1);z.addColorStop(0,`rgba(255,120,20,${.50+.25*mc})`);z.addColorStop(.4,`rgba(255,70,8,${.20+.14*mc})`);z.addColorStop(1,'rgba(255,50,0,0)');X.globalCompositeOperation='lighter';X.fillStyle=z;if(P)X.fillRect(e-zas*.4,-20,zas*2.5,vh+40);else X.fillRect(-20,e-zas*2.1,vw+40,zas*2.5);X.globalCompositeOperation='source-over';
  if(og){const r=og.fala({t:d,q:Math.min(vw,vh)*1.05+40,e,poz:P,moc:mc});if(r)X.drawImage(og.c,r[0]/vw*og.c.width,r[1]/vh*og.c.height,r[2]/vw*og.c.width,r[3]/vh*og.c.height,...(P?[-14,-14,r[2]+14,vh+28]:[-14,r[1],vw+28,r[3]+14]))}
  else{const k=30,g=[];for(let i=0;i<=k;i++){const a=(P?vh:vw)*i/k,w=-Math.abs(Math.sin(a*.021+d*.5))*20-Math.sin(a*.05-d*2)*5;g.push(P?[e-w,a]:[a,e+w])}X.beginPath();g.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));const c=()=>{X.beginPath();g.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]))};if(P){X.lineTo(-90,vh);X.lineTo(-90,0)}else{X.lineTo(vw,vh+90);X.lineTo(0,vh+90)}X.closePath();lawaTlo(1,.62,P?e+Math.sin(n*.0007)*14:n*.012,P?n*.012:e+Math.sin(n*.0007)*14);X.fill();c();X.lineJoin='round';X.strokeStyle='#ff8a1c';X.lineWidth=10;X.stroke();X.strokeStyle='#ffeaa0';X.lineWidth=4;X.stroke()}
  if((P?e>4:e<vh-4)&&Math.random()<dt*(3.2+mc*13)){const a=Math.random()*(P?vh:vw),x=P?e+4:a,y=P?a:e+2;krople(x,y,2+Math.floor(Math.random()*3+mc*3),150+mc*130);if(Math.random()<.5)cz.push({t:'d',x,y:y-6,vx:(Math.random()-.5)*20,vy:-34-Math.random()*36,z:0,d:1.3+Math.random(),r:zas*.20,g:.20,a:0,va:0})}
}
function gdzieZw(U,n){ // {x, y, poza, h, kat, sx, cx, cy – punkt na ziemi}
  const a=G.an,spocz=(w,c)=>pkt(U,w,c),B=G.B,h=U.zh;
  if(!a){const[x,y]=spocz(B.meta?U.p.r:B.w,B.kol),r=B.meta||G.st==='koniec';if(r){const q=Math.abs(Math.sin(n*.0062));return{x,y:y-q*h*.22,poza:q>.45?'hop':'hurra',h,kat:Math.sin(n*.0062)*.06,cx:x,cy:y}}return{x,y,poza:'stoi',h,kat:Math.sin(n*.003)*.03,sx:Math.sin(n*.0055)*.018,cx:x,cy:y}}
  const u=ogr((n-a.od)/a.dl,0,1),[x0,y0]=spocz(a.z[0],a.z[1]),[x1,y1]=spocz(a.na[0],a.na[1]);
  if(a.typ==='zle'){const v=ogr((n-a.od-140)/(a.dl-140),0,1),k=n-a.od<140;if(k)return{x:x0+Math.sin(n*.09)*2,y:y0+h*.03,poza:'gorace',h,kat:0,sx:.12,cx:x0,cy:y0};const cx=lerp(x0,x1,plyn(v)),cy=lerp(y0,y1,plyn(v));return{x:cx,y:cy-Math.sin(v*Math.PI)*h*1.05,poza:'gorace',h,kat:Math.sin(v*18)*.12*(1-v),cx,cy,dym:1}}
  if(a.typ==='koniec'){const w=Math.min(1,(n-a.od)/a.dl),q=w<.16?0:(w-.16)/.84,H=y0+h*1.6;return{x:x0+Math.sin(q*3)*h*.35,y:w<.16?y0+Math.sin(n*.09)*2:y0-H*Math.sin(Math.min(1,q*1.05)*Math.PI/2),poza:'gorace',h,kat:q*TAU*1.5,cx:x0,cy:y0,dym:1,lot:q}}
  if(a.typ==='zlap'){const cx=lerp(x0,x1,plyn(u)),cy=lerp(y0,y1,plyn(u));return{x:cx,y:cy-Math.sin(u*Math.PI)*Math.max(h*1.5,vh*.18),poza:'gorace',h,kat:(U.poz?-1:1)*u*TAU*(1-0),cx,cy,dym:1}}
  const cx=lerp(x0,x1,u),cy=lerp(y0,y1,u);return{x:cx,y:cy-Math.sin(u*Math.PI)*h*(a.typ==='dom'?.95:.62),poza:'hop',h,kat:Math.sin(u*Math.PI)*((x1-x0)>4?.12:(x1-x0)<-4?-.12:0),cx,cy}}
function rysuj(dt,n){
  const tw=ogr(G.trz||0,0,1.4)*7;G.trz=Math.max(0,(G.trz||0)-dt*1.5);X.setTransform(dpr,0,0,dpr,Math.sin(n*.071)*tw*dpr,Math.cos(n*.093)*tw*.7*dpr);const t=teraz(),U=G.U,pz=G.st0?ogr(1+t/G.prz,0,1):1,u=plyn(pz),DX=G.st0?[U.st[0]-U.me[0],U.st[1]-U.me[1]]:[0,0],o=[-DX[0]*(1-u),-DX[1]*(1-u)],os=[DX[0]*u,DX[1]*u];
  G.suw=[(G.baz[0]+os[0]),(G.baz[1]+os[1])];jezioro(dt,n,G.suw,ogr(STRATA(),0,1)*.10);
  const ta=t<0?null:teraz()-G.pok,f=G.nr===S.ILE-1;if(G.st0)plansza(G.st0.U,n,os,null,null);
  wyspa(U.me[0]+o[0],U.me[1]+o[1],U.wi,f);plansza(U,n,o,G.B,ta==null?-1:ta);
  if(G.st0)wyspa(U.me[0]+os[0],U.me[1]+os[1],U.wi,0);else wyspa(U.st[0],U.st[1],U.wi,0);
  if(G.st==='pokaz'&&ta!=null&&ta>-50){const D_=S.czasPokazu(G.p,G.wiek),a=ogr((ta+50)/350,0,1)*ogr((D_-ta)/260,0,1)*.60;if(a>0){X.fillStyle=`rgba(14,3,6,${a})`;X.fillRect(-20,-20,vw+40,vh+40);for(let w=0;w<G.p.r;w++){const j=swieci(ta,w);if(j>0){const[x,y]=pkt(U,w,G.p.d[w]);obw(x,y,U.s*.85,TUR,j*.9);kamien(G.p.typ[w][G.p.d[w]],1,x,y-j*U.s*.03,U.s*(j<1?1+Math.sin(j*Math.PI)*.12:1),j)}}}}
  fala(U,n,dt);
  // zwierzak
  const Z=gdzieZw(U,n),px=G.st0&&pz<1?U.me[0]+os[0]:null;if(px!=null){const q=Math.abs(Math.sin(n*.0062));X.drawImage(plama('6,2,4'),px-U.zh*.40,U.me[1]+os[1]-U.zh*.13+2,U.zh*.80,U.zh*.30);zwierz(G.zw,q>.45?'hop':'hurra',px,U.me[1]+os[1]-q*U.zh*.2,lerp(G.st0.U.zh,U.zh,u),0)}
  else{const wz=ogr((Z.cy-Z.y)/Z.h,0,1.2);if(!(Z.lot>0)){X.globalAlpha=1-wz*.45;X.drawImage(plama('6,2,4'),Z.cx-Z.h*.40,Z.cy-Z.h*.13+2,Z.h*.80,Z.h*.30);X.globalAlpha=1}if(Z.dym&&Math.random()<dt*46)dym(Z.x,Z.y-Z.h*.18,Z.h);zwierz(G.zw,Z.poza,Z.x,Z.y,Z.h,Z.kat,Z.sx);
    if(G.st==='pokaz'||G.st==='gra'&&n-G.start<1500){const y=Z.y-Z.h*1.24-Math.abs(Math.sin(n*.0045))*Z.h*.08;if(G.net&&t<3000)ty(Z.x,y,Z.h*.30)}}
  if(G.ucz&&G.st==='gra'&&!G.an&&G.B.w<1&&n-G.ruch>2600){const w=G.B.w+1,[x,y]=pkt(U,w,G.p.d[w]);X.font=`${Math.round(U.s*.50)}px sans-serif`;X.textAlign='center';X.textBaseline='top';X.fillStyle='#0b1a4a';X.fillText('👆',x+U.s*.08,y+Math.abs(Math.sin(n*.006))*U.s*.16)}
  const bl=G.st==='gra'&&!G.an&&G.B.w>=0?ogr(1.5-(G.B.w-G.lx),0,1):0;if(bl>0){const a=bl*(.30+.16*Math.sin(n*.009)),g=U.poz?X.createLinearGradient(0,0,vw*.42,0):X.createLinearGradient(0,vh,0,vh*.55);g.addColorStop(0,`rgba(255,30,0,${a})`);g.addColorStop(1,'rgba(255,30,0,0)');X.fillStyle=g;X.fillRect(-20,-20,vw+40,vh+40)}
  czastki(dt);winieta();
  if(G.meta&&!G.st0G){const a=n-G.meta,ile=G.B.gw,r=Math.min(vw,vh)*.115,cx=vw/2,cy=U.poz?vh*.40:Math.min(vh*.50,U.me[1]+U.wi*.30+r*2.0);for(let i=0;i<3;i++){const q=ogr((a-350-i*300)/260,0,1);if(a<250)break;const x=cx+(i-1)*r*2.25,y=cy-(i===1?r*.35:0);gwiazda(x,y,r*.86,'rgba(20,6,4,.62)',0,'rgba(20,6,4,.62)');if(i<ile&&q>0){const e=q<1?1.5-.5*q:1+Math.sin(ogr((a-610-i*300)/300,0,1)*Math.PI)*.10;poswiata(x,y,r*2.1,'255,170,40',.55*q);gwiazda(x,y,r*e,'#ffd21f',(1-q)*2,'#2a0d06')}}}}
function ty(x,y,s){const w=s*1.5,h=s*.9;X.save();X.translate(x,y);X.lineJoin='round';X.beginPath();X.roundRect(-w/2,-h,w,h,h*.36);X.moveTo(-s*.26,-2);X.lineTo(0,s*.32);X.lineTo(s*.26,-2);X.strokeStyle='#0b1a4a';X.lineWidth=s*.2;X.stroke();X.fillStyle='#ffd21f';X.fill();tekst('TY',0,-h*.47,s*.70,'#0b1a4a',w);X.restore()}
/* tło: jezioro lawy, bąble, żar w powietrzu; suw – o ile przesunął się ekran od początku gry */
function jezioro(dt,n,suw,je){const og=ogien();
  if(bab.length<Math.min(5,vw*vh/60000)&&Math.random()<dt*2.2)bab.push({x:Math.random()*vw-suw[0],y:80+Math.random()*(vh-90)-suw[1],r:9+Math.random()*17,od:n,d:1700+Math.random()*1500,s:Math.random()<.2,b:0});
  if(og){og.rozmiar(vw,vh,dokl);og.tlo({t:n*.001,q:Math.min(vw,vh)*1.05+40,x:suw[0],y:suw[1],je,bab:bab.map(b=>{const u=(n-b.od)/b.d;return[b.x+suw[0],b.y+suw[1],b.r*(.35+.65*plyn(ogr(u/.7,0,1))),ogr(u,0,1)]})});X.drawImage(og.c,-12,-12,vw+24,vh+24)}
  else{const kq=ogr(Math.min(vw,vh)/520,.62,1.05);lawaTlo(0,kq,suw[0]+Math.sin(n*.00021)*22,suw[1]+n*.004);X.fillRect(-20,-20,vw+40,vh+40)}
  for(const b of bab)if(!b.b&&n-b.od>b.d*.8){b.b=1;krople(b.x+suw[0],b.y+suw[1],3,110+b.r*3);if(b.s&&(!G||G.st!=='pokaz'||teraz()-G.pok<900))dz('bab')}bab=bab.filter(b=>n-b.od<b.d);
  if(Math.random()<dt*vw*vh/26000)cz.push({t:'i',x:Math.random()*vw,y:vh*(.15+Math.random()*.9),vx:(Math.random()-.5)*22,vy:-22-Math.random()*46,z:0,d:1.8+Math.random()*2.2,r:.9+Math.random()*1.5,a:Math.random()*6,va:0})}
let win=null;function winieta(){if(!win||win.w!==vw||win.h!==vh){const c=D.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,60,48,64,64,96);g.addColorStop(0,'rgba(10,2,4,0)');g.addColorStop(1,'rgba(10,2,4,.50)');x.fillStyle=g;x.fillRect(0,0,128,128);win={c,w:vw,h:vh}}X.drawImage(win.c,-14,-14,vw+28,vh+28)}
/* słabszy telefon: gdy klatki się wloką, lawa rysuje się z mniejszą dokładnością */
function plynnosc(dt){if(dt<=0||dt>.2)return;wolno=wolno*.95+dt*.05;if(++klatka>70&&wolno>.026&&dokl>.45){dokl=Math.max(.45,dokl*.72);klatka=0;wolno=.016}}
/* pod oknem startowym i wynikiem też płynie lawa */
let co2=0;function samaLawa(dt,n){if((co2^=1)||!vw)return;dt*=2;X.setTransform(dpr,0,0,dpr,0,0);jezioro(dt,n,[0,n*.006],0);czastki(dt);winieta()}
/* ---------- przebieg ---------- */
const nap=(t,kl)=>{const e=Q('#lwM');e.className=kl||'';e.innerHTML=t};
function duzy(t){const e=Q('#lwN');e.textContent=t;e.classList.remove('w');void e.offsetWidth;e.classList.add('w');clearTimeout(duzy.t);duzy.t=setTimeout(()=>{e.textContent=''},1000)}
function pokaz(znowu){G.st='pokaz';G.nut=-1;G.lx=S.LAWA0;G.an=null;G.kolejka=null;G.ton_=null;G.ost5=0;G.meta=0;nap(ik.oko+'<b>Zapamiętaj!</b>','pat');R.classList.add('patrzy');mow([znowu?'znowu':G.nr===0?'patrz1':G.nr===S.ILE-1?'patrz4':los1(['patrz2','patrz3'])])}
function skacz(){G.st='gra';G.start=G.ruch=perf();G.lx=S.LAWA0;R.classList.remove('patrzy');nap('');duzy('Skacz!');dz('skacz');wibr(40);mow([los1(['skacz1','skacz2'])])}
function traf(x,y){ // który kamień następnego rzędu? pole dotyku jest większe niż kamień
  const U=G.U,B=G.B,w=B.w+1;let naj=null,nd=1e9;for(let i=0;i<U.p.r;i++)for(let c=0;c<U.p.k;c++){if(B.zle.has(i*8+c))continue;const[a,b]=pkt(U,i,c),d=Math.hypot(x-a,(y-b-U.s*.06)*1.25)*(i===w?.72:1);if(d<nd){nd=d;naj=[i,c]}}return naj&&nd<U.s*(naj[0]===w?.62:.58)?naj:null}
function stuk(x,y){if(!G||okna()||G.st!=='gra')return;const k=traf(x,y);if(!k)return;ruch(k[0],k[1])}
function ruch(w,c){
  if(!G||G.st!=='gra')return;const n=perf(),B=G.B;
  if(G.an){if(G.an.typ==='hop'&&G.an.ok)G.kolejka=[w,c];return}
  const e=w===B.w+1?B.skok(c):null;G.ruch=n;
  if(!e){if(w>B.w||B.kol!==c){G.drg={nr:w*8+c,od:n};dz('nie')}return}
  if(G.net)wyslij({t:'law:skok',nr:G.nr,w,c});const z=e.ok?[w-1,w?G.p.d[w-1]:null]:[B.w,B.kol];
  G.an={typ:'hop',od:n,dl:G.U.poz?330:350,z,na:[w,c],w,c,ok:e.ok,meta:e.meta};dz('hop')}
function krok(n){ // koniec bieżącego ruchu
  const a=G.an;if(!a||n-a.od<a.dl)return;const U=G.U;
  if(a.typ==='hop'){const[x,y]=pkt(U,a.w,a.c);
    if(a.ok){dz('nuta',nuta(a.w,a.c));dz('tup');wibr(18);sypnij(x,y,8,U.s*1.7,'g','90,255,228');if(a.meta){G.an={typ:'dom',od:n+90,dl:460,z:[a.w,a.c],na:[U.p.r,null]};setTimeout(()=>{if(G&&G.an&&G.an.typ==='dom')dz('hop')},90)}else{G.an=null;const k=G.kolejka;G.kolejka=null;if(k&&k[0]===a.w+1)ruch(k[0],k[1])}}
    else{dz('zle');wibr([0,120,50,60]);G.ton_={nr:a.w*8+a.c,od:n+60};krople(x,y+U.s*.2,16,U.s*3.2);dym(x,y,U.zh,5);strata(n);if(G.B.odpadl)return przegrana(n,[a.w,a.c]);G.an={typ:'zle',od:n,dl:1050,z:[a.w,a.c],na:[G.B.w,G.B.kol]};if(!mowa||G.B.bl<3)mow([los1(['oj1','oj2','oj3'])])}}
  else if(a.typ==='zle'){G.an=null;G.ruch=n-(G.B.ost>=S.WIEK[G.wiek].podp?0:0);dz('tup')}
  else if(a.typ==='zlap'){G.an=null;dz('tup')}
  else{G.an=null;naWyspie(n)}}
function naWyspie(n){const U=G.U;G.B.meta||G.B.dom();G.st='meta';G.meta=n;G.gw[G.nr]=G.B.gw;const[x,y]=U.me;sypnij(x,y-U.zh*.7,46,380,'k');dz('wyspa');wibr([30,50,30,50,90]);nap('');R.classList.remove('patrzy');
  for(let i=0;i<G.B.gw;i++)setTimeout(()=>{if(G&&G.meta===n)dz('gw',i)},380+i*300);const nr=G.nr,ost_=nr===S.ILE-1;setTimeout(()=>{if(!G||G.meta!==n)return;if(ost_&&!G.net){dz('koniec');dz('brawa');mow(['koniec2'])}else mow([G.B.bl?los1(['wyspa1','wyspa2']):'wyspa3'])},700);pasek();if(G.net)setTimeout(()=>{if(G&&G.meta===n&&N.room&&N.room.state==='gra')nap('<b>Czekamy na innych…</b>','cz')},2400)}
/* pomyłka kosztuje życie: pęka serce, ziemia drży, lawa przyspiesza */
function strata(n){G.szarp=n;G.trz=1;dz('zycie');dz('grzmot');wibr([0,160,50,220]);pasek();const e=Q('#lwZy').children[G.B.zy];if(e){e.classList.remove('peka');void e.offsetWidth;e.classList.add('peka')}
  if(!G.B.odpadl){nap(`<b>${G.B.zy===1?'Ostatnie życie!':'Lawa przyspiesza!'}</b>`,'zle');clearTimeout(strata.t);const g=G;strata.t=setTimeout(()=>{if(G===g&&Q('#lwM').className==='zle')nap('')},1700)}}
/* nie ma już żyć: zwierzak odskakuje w górę, a lawa zalewa planszę */
function przegrana(n,z){G.kolejka=null;G.st='przegrana';G.pr=n;G.an={typ:'koniec',od:n,dl:1500,z,na:z};nap('');R.classList.remove('patrzy');dz('przegrana');mow([los1(['oj1','oj2','oj3'])]);pasek()}
function zlapany(n){const w=G.B.w,c=G.B.kol;if(!G.B.zlapany())return;if(G.net)wyslij({t:'law:zlap',nr:G.nr});G.kolejka=null;dz('zlap');wibr([0,200,60,120]);const[x,y]=pkt(G.U,w,c);dym(x,y,G.U.zh,8);krople(x,y,16,G.U.s*3.4);strata(n);if(G.B.odpadl)return przegrana(n,[w,c]);G.an={typ:'zlap',od:n,dl:1150,z:[w,c],na:[-1,null]};G.st='zlap';G.pok=teraz()+1700;G.cof=n;mow(['lawa1']);pasek()}
/* ile rzędów ma ta plansza u kogoś z innym poziomem */
const rzedy=w=>(S.WIEK[w]||S.WIEK[G.wiek]).p[G.nr][1];
let kiedyP=0,poprz=0;function pasek(){if(!G)return;const T=Q('#lwT'),Z=Q('#lwZy');if(Z.children.length!==S.ZYCIA)Z.innerHTML=(`<i>${ik.zycie}</i>`).repeat(S.ZYCIA);const zy=Math.max(0,G.B.zy);if(Z.dataset.z!==''+zy){Z.dataset.z=zy;Z.setAttribute('aria-label','Życia: '+zy);[...Z.children].forEach((e,i)=>{e.classList.toggle('brak',i>=zy);if(i<zy)e.classList.remove('peka')});Z.classList.toggle('malo',zy===1)}
  if(G.net){const r=N.room,k=G.nr+1+' z '+S.ILE;if(T.dataset.m!=='net'+r.players.map(p=>p.id).join()){T.dataset.m='net'+r.players.map(p=>p.id).join();T.className='net';T.innerHTML=`<b></b><span>${r.players.map(p=>`<img data-id="${p.id}" src="${glw(p.zw)}" alt="${esc(p.name)}" class="${p.id===N.you?'ja':''}" style="--k:${ZW[p.zw][1]}">`).join('')}</span>${ik.wys}`}T.firstChild.textContent=k;
    r.players.forEach((p,i)=>{const e=T.querySelector(`[data-id="${p.id}"]`),ja=p.id===N.you,w=ja?(G.B.meta&&G.st==='meta'?G.p.r:G.B.w):p.meta!=null?G.p.r:p.w;if(e){const dl=ja?G.p.r:rzedy(p.wiek);e.style.left=(p.meta!=null&&!ja?1:(w+1)/(dl+1))*100+'%';e.style.opacity=p.on&&!(ja?G.B.odpadl:p.zy===0)?1:.4}})}
  else{T.dataset.m='sam';T.className='';T.innerHTML=G.pl.map((_,i)=>`<i class="${i<G.nr||G.gw[i]?'byl':''}${i===G.nr?' ja':''}">${[1,2,3].map(k=>`<u class="${G.gw[i]>=k?'on':''}">${GW}</u>`).join('')}</i>`).join('')}}
function petla(t0){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t0-ost)/1000||0);ost=t0;if(!G){if(R.classList.contains('on'))samaLawa(dt,perf());return}if(!G.U||okna()&&!G.net)return;const n=perf();plynnosc((t0-poprz)/1000);poprz=t0;G.zeg+=dt*1000;const t=teraz();
  if(G.st0&&t>=0){G.baz=[G.baz[0]+G.U.st[0]-G.U.me[0],G.baz[1]+G.U.st[1]-G.U.me[1]];G.st0=null}
  if(t>=0){if(G.st==='czeka')pokaz();const ta=t-G.pok;
    if(G.st==='zlap'){G.lx+=(S.LAWA0-G.lx)*(1-Math.exp(-dt*2.6));if(ta>=-350&&!G.an)pokaz(1)}
    if(G.st==='pokaz'){const W=S.WIEK[G.wiek],i=Math.floor((ta-S.WST)/W.krok);if(i>G.nut&&i<G.p.r&&ta>=S.WST){G.nut=i;dz('nuta',nuta(i,G.p.d[i]))}if(ta>=S.czasPokazu(G.p,G.wiek))skacz()}
    if(G.st==='gra'){krok(n);if(G&&G.st==='gra'){const B=G.B,poza=G.an&&(G.an.typ==='zle'||G.an.typ==='dom');if(!(G.an&&G.an.typ==='dom')&&!B.w_)G.lx=S.lawa(G.lx,dt,G.an&&G.an.typ==='hop'&&G.an.ok?B.w-1:B.w,G.wiek,B.strata);const L=B.w-G.lx;
      if(S.WIEK[G.wiek].lapie&&B.w>=0&&L<1.25&&!poza){if(n-drz>620){drz=n;dz('serce')}if(!G.ost5&&L<1.05&&!mowa){G.ost5=1;mow(['blisko'])}}
      if(S.WIEK[G.wiek].lapie&&!poza&&B.w>=0&&L<=S.LAPIE&&!(G.an&&G.an.typ==='hop'))zlapany(n)}}
    else if(G.st==='przegrana'){G.lx=Math.min(G.lx+dt*(1.5+(n-G.pr)*.0085),G.p.r+6);G.trz=Math.max(G.trz,.55);if(n-G.pr>1900){if(!G.net)return koniecZyc();G.st='odpadl';G.an={...G.an,od:-1e9};nap('<b>Czekamy na innych…</b>','cz')}}
    else if(G.an&&G.st!=='odpadl')krok(n)}
  if(G.meta)G.lx+=((-2.6)-G.lx)*(1-Math.exp(-dt*1.1))*.8;
  if(G.st==='meta'&&!G.net&&n-G.meta>(G.nr===S.ILE-1?4200:2900)){if(G.nr===S.ILE-1)return koniecS();dalej(G.nr+1,G.zeg+1000)}
  rysuj(dt,n);if(G.net&&n-kiedyP>120){kiedyP=n;pasek()}}
function dalej(nr,od){const st={p:G.p,U:G.U};Object.assign(G,{nr,p:G.pl[nr],od,pok:0,prz:1000,st0:st,st:'czeka',meta:0,an:null,ton_:null,drg:null,lx:-3.4});G.B=new S.Bieg(G.p,G.net?S.ZYCIA:G.B.zy);G.szarp=0;G.U=ulozPl(G.p);nap('');Q('#lwTa').classList.remove('on');pasek()}
/* ---------- początek i koniec ---------- */
function nowa(o){ // {ziarno, wiek, trud, net, od, nr}
  milcz();const pl=S.plansze(o.ziarno,o.wiek,o.trud||0),nr=o.nr||0;G={net:!!o.net,wiek:o.wiek,ziarno:o.ziarno,trud:o.trud||0,pl,nr,p:pl[nr],zw,B:new S.Bieg(pl[nr]),st:'czeka',zeg:0,od:o.net?o.od:900,pok:0,prz:1000,st0:null,lx:S.LAWA0,gw:[],meta:0,an:null,baz:[0,0],mx:vw/2,my:vh/2,ax:vw/2,ay:vh/2,ruch:perf(),start:0,ucz:!o.net&&!lsGet('wypatrz.law.umie',0),kolejka:null};
  wczytaj();wczytajZw([zw]);cz=[];bab=[];okno('');R.classList.add('gra');Q('#lwT').dataset.m='';Q('#lwTa').classList.remove('on');nap('');uklad();G.mx=vw/2;G.my=vh/2;czuwaj(true);pasek();if(!raf){ost=perf();raf=requestAnimationFrame(petla)}
  if(A)['patrz1','patrz2','patrz3','patrz4','znowu','skacz1','skacz2','oj1','oj2','oj3','lawa1','blisko','wyspa1','wyspa2','wyspa3','koniec2'].forEach(n=>nagr(n).catch(()=>{}))}
const trudn=w=>ogr(Math.round(+lsGet('wypatrz.law.trud.'+w,0))||0,0,3);
function graj(){lsSet('wypatrz.law.wiek',wiek);lsSet('wypatrz.law.zw',zw);closeOnline();closeMemo();closeQz();closeKal();rozlacz();au();dz('klik');nowa({ziarno:1+Math.floor(Math.random()*2**31),wiek,trud:trudn(wiek)})}
const gwz=k=>[1,2,3].map(i=>`<u class="${i<=k?'on':''}">${GW}</u>`).join('');
function koniecS(){const g=G.gw,s=g.reduce((a,b)=>a+b,0),w=G.wiek,rek=+lsGet('wypatrz.law.rek.'+w,0)||0,nowy=s>rek;lsSet('wypatrz.law.umie',1);if(nowy)lsSet('wypatrz.law.rek.'+w,s);lsSet('wypatrz.law.trud.'+w,ogr(G.trud+(s>=13?1:s<=7?-1:0),0,3));
  zGry();Q('#lwR h2').textContent=s>=14?'Mistrz kamieni!':s>=10?'Wspaniale!':'Mamy skarb!';Q('#lwPd').className='sam';Q('#lwPd').innerHTML=`<div class="sk"><img src="${IMG}skarb.webp" alt=""></div><strong>${s}<small> z 15 gwiazdek</small></strong>`;
  Q('#lwPd').classList.remove('zal');Q('#lwRk').innerHTML=`<div class="lwet">${g.map((k,i)=>`<i><b>${i+1}</b>${gwz(k)}</i>`).join('')}</div>`;Q('#lwPk').innerHTML=(nowy?'<em>Nowy rekord!</em> ':'')+punkty(s);Q('#lwRm').textContent='';Q('#lwDa').style.display=Q('#lwZm').style.display='';Q('#lwZm').textContent='Zmień ustawienia';okno('#lwR')}
/* skończyły się życia: gwiazdki z przebytych wysp zostają */
function koniecZyc(){const g=G.gw,s=g.reduce((a,b)=>a+b,0),w=G.wiek,ile=g.length,rek=+lsGet('wypatrz.law.rek.'+w,0)||0;if(s>rek)lsSet('wypatrz.law.rek.'+w,s);lsSet('wypatrz.law.trud.'+w,ogr(G.trud-1,0,3));
  zGry();Q('#lwR h2').textContent='Ojej, lawa wygrała!';Q('#lwPd').className='sam zal';Q('#lwPd').innerHTML=`<div class="pz" style="background-image:url('${O['z_'+zw].src}')"></div><strong>${ile}<small> z ${S.ILE} wysp</small></strong>`;
  Q('#lwRk').innerHTML=`<div class="lwet">${Array.from({length:S.ILE},(_,i)=>`<i class="${i<ile?'':'nie'}"><b>${i+1}</b>${gwz(g[i]||0)}</i>`).join('')}</div>`;Q('#lwPk').innerHTML=(s>rek?'<em>Nowy rekord!</em> ':'')+punkty(s);Q('#lwRm').textContent='';Q('#lwDa').style.display=Q('#lwZm').style.display='';Q('#lwZm').textContent='Zmień ustawienia';okno('#lwR')}
function zGry(){if(G)G.st='koniec';G=null;czuwaj(false);R.classList.remove('gra','patrzy');nap('');Q('#lwTa').classList.remove('on')}
function punkty(p){if(p&&typeof STATS!=='undefined'&&'lawPts' in STATS){STATS.lawPts+=p;commit();return `<span>Do rankingu: +${p} pkt</span>`}return ''}
const TYT=['Wygrywasz!','Drugie miejsce!','Trzecie miejsce!','Świetna zabawa!'];
function pokazWynik(w,ja){zGry();const j=w.find(q=>q.id===ja),g=q=>`<img src="${glw(q.zw)}" alt="">`;Q('#lwR h2').textContent=j?TYT[Math.min(3,j.m-1)]:'Koniec gry';dz('koniec');if(j)mow(['m'+Math.min(4,j.m)]);Q('#lwPd').className='';
  Q('#lwPd').innerHTML=[1,0,2].map(i=>w[i]?`<div class="p${i+1}${w[i].id===ja?' ja':''}">${g(w[i])}<i>${i+1}</i></div>`:'').join('');Q('#lwRk').innerHTML=w.map(q=>`<div class="wor${q.id===ja?' ja':''}"><b>${q.m}.</b>${g(q)}<span>${esc(q.name)}${q.id===ja?' (Ty)':''}</span><em>${q.pkt} pkt</em></div>`).join('');
  Q('#lwPk').innerHTML=j?punkty(j.rank):'';okno('#lwR')}
/* ---------- kilka telefonów ---------- */
function wejdz(kod){if(!R.classList.contains('on'))otworz();if(kod){const d=()=>pokojOkno(kod);if(mName())d();else openProf(d)}}
function pokojOkno(kod){okno('#lwK');Q('#lwKo').value=kod||'';Q('#lwK .woj button').disabled=(kod||'').length!==4;Q('#lwE').textContent=''}
function wPokoju(kod){lsSet('wypatrz.name',mName());closeOnline();closeMemo();closeQz();closeKal();rozlacz();G=null;au();dz('klik');wczytaj();N.on=true;N.code=kod;N.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');Q('#lwE').textContent='Łączę…';polacz()}
const zegar=()=>wyslij({t:'law:czas',c:perf()});
function polacz(){let w;try{w=new WebSocket(wsUrl())}catch(e){zgubiony();return}N.ws=w;N.rtt=1e9;
  w.onopen=()=>{clearInterval(N.hb);let i=0;N.hb=setInterval(()=>{if(i++<8||i%20===0)zegar()},300);zegar();const ja={name:mName(),av:avSel,lat:mLat(),zw,key:N.key,wiek};wyslij(N.code?{t:'law:join',code:N.code,...ja}:{t:'law:create',...ja})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(N.ws===w)wiad(m)};w.onerror=()=>{};w.onclose=()=>{if(N.ws===w)zgubiony()}}
function zgubiony(){clearInterval(N.hb);N.ws=null;if(!N.on)return;if(N.room&&N.tries<14){N.tries++;Q('#lwNa').textContent='Wracam do gry…';setTimeout(()=>{if(N.on&&!N.ws)polacz()},Math.min(3000,250*N.tries));return}const byl=N.room;rozlacz();zGry();okno('#lwK');Q('#lwE').textContent=byl?'Połączenie z grą zostało przerwane.':'Nie udało się połączyć. Spróbuj za chwilę.'}
function rozlacz(){const w=N.ws;clearInterval(N.hb);milcz();Q('#lwNa').textContent='';Object.assign(N,{ws:null,on:false,room:null,you:null,tries:0,code:'',off:0,rtt:1e9});if(w){try{w.send(JSON.stringify({t:'law:leave'}))}catch(e){}try{w.close()}catch(e){}}}
D.addEventListener('visibilitychange',()=>{if(!R.classList.contains('on'))return;const w=D.visibilityState==='visible';if(w&&G)czuwaj(true);if(w&&N.on){N.rtt=1e8;for(let i=0;i<4;i++)setTimeout(zegar,i*150);if(!N.ws){N.tries=0;polacz()}}if(!w&&G&&!G.net)przerwa()});
/* serwer ma rację: po powrocie do gry albo odrzuconym skoku ustawiamy zwierzaka tam, gdzie widzi go serwer */
function zSerwera(q,zle){const B=G.B;B.w=q.w;B.bl=q.bl;if(q.zy!=null)B.zy=q.zy;if(B.odpadl&&G.st!=='przegrana'){G.st='odpadl';nap('<b>Czekamy na innych…</b>','cz')}B.zle=new Set(zle||[]);G.an=null;G.kolejka=null;if(q.meta!=null&&!B.meta){B.dom();G.st='meta';G.meta=perf()-3000;G.gw[G.nr]=B.gw}G.lx=Math.min(G.lx,B.w-1.6)}
function wiad(m){
  switch(m.t){
    case 'law:czas':{const n=perf(),r=n-m.c;N.rtt+=2;if(r<=N.rtt){N.rtt=r;N.off=m.s-(m.c+r/2)}break}
    case 'law:err':if(N.room&&!m.brak){Q('#lwPm').textContent=Q('#lwRm').textContent=m.msg}else{rozlacz();zGry();okno('#lwK');Q('#lwE').textContent=m.msg}break;
    case 'law:st':{const p=N.room&&N.room.players.find(p=>p.id===m.id);if(p&&m.nr===N.room.nr){Object.assign(p,{w:m.w,bl:m.bl,zy:m.zy,meta:m.meta});if(G&&m.meta!=null&&m.id!==N.you&&G.st!=='meta')dz('nie')}break}
    case 'law:nie':if(G&&G.net&&m.nr===G.nr&&G.st!=='meta')zSerwera(m,m.zle);break;
    case 'law:room':{const st=N.room&&N.room.state,wr=N.tries>0;N.room=m;N.you=m.you;N.code=m.code;N.tries=0;if(N.rtt>=1e8)N.off=m.teraz-perf();Q('#lwNa').textContent='';const ja=m.players.find(p=>p.id===m.you);if(ja)zw=ja.zw;
      if(m.state==='lobby'){if(G)zGry();if(st!=='lobby')okno('#lwP');pokoj();break}
      if(m.state==='gra'){if(!G||!G.net||G.ziarno!==m.ziarno){nowa({ziarno:m.ziarno,wiek:ja.wiek,net:true,od:m.od,nr:m.nr});if(ja.w>=0||ja.bl||ja.zy===0||ja.meta!=null){zSerwera(ja,m.zle);if(teraz()>S.czasPokazu(G.p,G.wiek)&&ja.meta==null&&!G.B.odpadl){G.st='gra';G.start=perf()}}}else if(G.nr!==m.nr)dalej(m.nr,m.od);else if(wr)zSerwera(ja,m.zle);pasek();break}
      if(m.state==='tablica'){if(G)tablica(m);break}
      if(m.state==='wynik'){if(st!=='wynik')pokazWynik(m.wyn,m.you);gospUi(m)}break}}}
function tablica(m){nap('');if(G.st!=='meta'){G.st='stop';G.an=null;R.classList.remove('patrzy')}const T=Q('#lwTa');T.innerHTML='<div>'+m.players.slice().sort((a,b)=>b.pkt-a.pkt).map(p=>`<p class="${p.id===m.you?'ja':''}"><img src="${glw(p.zw)}" alt=""><span>${esc(p.name)}</span><i>${p.zysk?'+'+p.zysk:'–'}</i><b>${p.pkt}</b></p>`).join('')+'</div>';T.classList.add('on')}
const wlasny=()=>N.room.rowno&&N.room.players.every(p=>p.gr);
function pokoj(){const r=N.room,g=r.host===N.you,on=r.players.filter(p=>p.on).length,ja=r.players.find(p=>p.id===N.you);Q('#lwKod').textContent=r.code;const u=adres();if(Q('#lwQr').dataset.u!==u){Q('#lwQr').dataset.u=u;try{Q('#lwQr').innerHTML=QR.svg(u)}catch(e){}}
  Q('#lwPl').innerHTML=r.players.map(p=>`<div class="wop${p.on?'':' off'}${p.id===N.you?' ja':''}"><img src="${glw(p.zw)}" alt=""><span>${esc(p.name)}</span>${wiekEt(p,p.id===N.you)}</div>`).join('')+wiekPrz(r,g,'Młodsi mają krótszą drogę i dłużej ją widzą');Q('#lwP .lwzw').querySelectorAll('button').forEach(b=>{const z=b.dataset.zw,kto=r.players.find(p=>p.zw===z);b.classList.toggle('on',!!ja&&ja.zw===z);b.disabled=!!kto&&kto.id!==N.you});
  Q('#lwOp').classList.toggle('patrz',!g);Q('#lwOp').style.display=wlasny()?'none':'';wieki('pokoj',r.wiek,!g);Q('#lwSt').style.display=g?'':'none';Q('#lwSt').disabled=on<2;Q('#lwPm').textContent=on<2?'Zaproś kogoś kodem, linkiem albo kodem QR.':g?wlasny()?'Naciśnij Start.':'Wybierz wiek i naciśnij Start.':'Gospodarz zaraz zacznie.'}
function gospUi(m){const g=m.host===m.you;Q('#lwDa').style.display=Q('#lwZm').style.display=g?'':'none';Q('#lwZm').textContent='Wróć do pokoju';Q('#lwRm').textContent=m.players.length<2?'Nie ma już drugiego gracza w pokoju.':g?'':'Gospodarz może zacząć jeszcze raz.'}
const adres=()=>location.origin+location.pathname+'?room='+N.room.code+'&g=law';
function link(){const u=adres(),ok=()=>{Q('#lwLi').textContent='Link skopiowany ✓';setTimeout(()=>{Q('#lwLi').textContent='Wyślij link'},1800)},recznie=()=>modal('Link do pokoju',`<p>Skopiuj i wyślij znajomym:</p><textarea rows="2" readonly onfocus="this.select()">${u}</textarea>`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Podłoga to lawa',text:'Podłoga to lawa! Skacz ze mną! Kod pokoju: '+N.room.code,url:u}).catch(e=>{if(e.name!=='AbortError')recznie()});return}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,recznie);else recznie()}
/* ---------- okna i przyciski ---------- */
function wieki(g,w,blok_){R.querySelectorAll(`[data-wiek][data-g=${g}]`).forEach(b=>{b.classList.toggle('on',b.dataset.wiek===w);b.disabled=!!blok_});if(g==='ja'){const r=+lsGet('wypatrz.law.rek.'+w,0)||0;Q('#lwRe').innerHTML=r?`Twój rekord: <b>${r}</b> z 15 ${GW}`:''}}
const mojZw=()=>Q('#lwW .lwzw').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.zw===zw));
document.addEventListener('wiek',e=>{const d=e.detail,k=d.t==='lat'&&grupaWieku(d.lat);if(k&&k!==wiek){wiek=k;lsSet('wypatrz.law.wiek',wiek);wieki('ja',wiek)}wyslij(d)});
function menu(){mojZw();wieki('ja',wiek);okno('#lwW')}
function przerwa(){if(!G)return;Q('#lwDz').checked=!cicho();milcz();okno('#lwQ')}
C.addEventListener('pointerdown',e=>{e.preventDefault();const r=C.getBoundingClientRect();stuk(e.clientX-r.left,e.clientY-r.top)});
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.zw){dz('klik');if(d.gdzie==='pokoj')wyslij({t:'law:zw',zw:d.zw});else{zw=d.zw;lsSet('wypatrz.law.zw',zw);wczytajZw([zw]);mojZw()}return}
  if(d.wiek){dz('klik');if(b.closest('#lwOp'))wyslij({t:'law:opcje',wiek:d.wiek});else{wiek=d.wiek;lsSet('wypatrz.law.wiek',wiek);wieki('ja',wiek)}return}
  switch(d.w){
    case 'zamknij':zamknij();break;case 'menu':milcz();menu();break;case 'graj':graj();break;case 'zasady':mow(['zasady'],true);break;
    case 'online':if(mName())pokojOkno('');else openProf(()=>pokojOkno(''));break;case 'nowy':wPokoju('');break;case 'link':link();break;case 'start':wyslij({t:'law:start'});break;
    case 'dalej':if(N.on)wyslij({t:'law:start'});else graj();break;case 'zmien':if(N.on)wyslij({t:'law:lobby'});else menu();break;case 'wroc':okno('');if(G){ost=perf();G.ruch=perf();if(!G.net&&(G.st==='pokaz'||G.st==='gra'&&G.B.w<0&&!G.an)){G.pok=teraz()+300;pokaz(1)}}break;
    case 'wyjdz':{const on=N.on;rozlacz();zGry();if(on){okno('#lwK');Q('#lwE').textContent=''}else menu();break}}});
Q('#lwS').onclick=przerwa;Q('#lwDz').onchange=e=>{try{if(muted===e.target.checked)$('#mSnd').click()}catch(_){}if(!e.target.checked)milcz()};
Q('#lwK .woj').addEventListener('submit',e=>{e.preventDefault();const k=Q('#lwKo').value.trim().toUpperCase();if(k.length===4)wPokoju(k)});
Q('#lwKo').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');Q('#lwK .woj button').disabled=e.target.value.length!==4});
C.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});R.addEventListener('contextmenu',e=>e.preventDefault());
D.addEventListener('keydown',e=>{if(!R.classList.contains('gra')||!G||okna())return;const B=G.B,k={ArrowLeft:-1,ArrowUp:G.U.poz?-1:0,ArrowRight:G.U.poz?0:1,ArrowDown:G.U.poz?1:null}[e.key];if(e.key==='Escape')przerwa();else if(/^[1-5]$/.test(e.key))ruch(B.w+1,+e.key-1);else if(k!=null&&B.w>=0){e.preventDefault();ruch(B.w+1,B.kol+k)}});
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on'))uklad()},80)});
function zamknij(){rozlacz();zGry();cancelAnimationFrame(raf);raf=0;R.classList.remove('on');okno('')}
function otworz(){R.classList.add('on');menu();wczytaj();wczytajZw([zw]);uklad();if(!raf){ost=perf();raf=requestAnimationFrame(petla)}}
return{otworz,wejdz,zamknij,nowa,ruch,pkt,get N(){return N},get G(){return G},teraz};
})();
if(window.__law!=null){mapa(true);Lawa.wejdz(window.__law)} // link z zaproszeniem
