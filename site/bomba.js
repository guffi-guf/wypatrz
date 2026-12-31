'use strict';
/* ---------- ODBIJ BOMBĘ! ----------
   Bomby przelatują między telefonami: wpadają do bramki na jednym i wylatują z bramki na drugim. Dziecko przesuwa paletkę palcem.
   Zasady i tory lotu: bomba-silnik.js (wspólny z serwerem). Pokój i rozstrzyganie: server/bomba.js. Mecz z botami działa w całości w telefonie.
   Otwieranie: Bomba.wejdz(''). Korzysta z funkcji z index.html i mapa.js: $, esc, avSel, wsUrl, lsSet, lsGet, mName, openProf, modal, STATS, commit oraz QR (qr.js). */
window.Bomba=(()=>{
const D=document,Q=s=>D.querySelector(s),S=window.BombaSilnik,IMG='img/bomba/',PR=S.PR,TAU=6.2832;
/* osiem zwierzątek, każde ze swoim kolorem */
const ZW={lis:['Lisek','#ff7a1a','pomaranczowy'],mis:['Miś','#ffbe0a','zolty'],panda:['Panda','#ff4fb0','rozowy'],zaba:['Żabka','#37c23e','zielony'],krolik:['Królik','#2b86ff','niebieski'],kot:['Kotek','#8f4df0','fioletowy'],pingwin:['Pingwin','#0fbdb6','turkusowy'],jez:['Jeżyk','#f5343f','czerwony']},ZWK=Object.keys(ZW);
const BON={magnes:'Magnes',tarcza:'Tarcza',turbo:'Turbo',sniezynka:'Śnieżynka',rozszerzenie:'Szeroka paletka',podwojna:'Podwójna bomba'},OPIS={magnes:'Bomby same lecą do paletki',tarcza:'Raz obroni Twoje serce',turbo:'Twoje strzały są superszybkie',sniezynka:'Bomby do Ciebie zwalniają',rozszerzenie:'Łatwiej odbijasz bomby',podwojna:'Odbijesz dwie bomby naraz'};
const ik={menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/></svg>',
  glos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/></svg>',
  ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  serce:'<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15.500 1.500 11.800 1.500 7.300 1.500 4 4 1.500 7.100 1.500c2 0 3.800 1 4.900 2.700 1.100-1.700 2.900-2.700 4.900-2.700 3.100 0 5.600 2.500 5.600 5.800 0 4.500-3.500 8.200-10.500 13.700z" fill="#ff3d52" stroke="#b80f28" stroke-width="1.200"/><path d="M5 7.300c0-1.700 1-2.800 2.400-3" fill="none" stroke="#fff" stroke-width="1.900" stroke-linecap="round" opacity=".85"/></svg>'};
const X_=w=>`<button type="button" class="boz" data-w="${w}" aria-label="Zamknij">×</button>`,siatka=(kl,w)=>`<div class="bozw ${kl}" role="group" aria-label="Twoje zwierzątko">${ZWK.map(z=>`<button type="button" data-zw="${z}" data-gdzie="${w}" aria-label="${ZW[z][0]}" style="--k:${ZW[z][1]}"><img src="${IMG}g_${z}_rad.webp" alt=""></button>`).join('')}</div>`;
const opcje=`<div class="boop"><button type="button" data-tryb="latwy"><i style="background-image:url(${IMG}pa_zielony.webp)"></i><b>Łatwy</b><small>szeroka paletka</small></button><button type="button" data-tryb="szybki"><img src="${IMG}bo_turbo.webp" alt=""><b>Szybki</b><small>szybsze bomby</small></button></div><label class="bosw"><img src="${IMG}bo_magnes.webp" alt=""><img src="${IMG}bo_tarcza.webp" alt=""><b>Bonusy</b><input type="checkbox" class="bobo"><span></span></label><button type="button" class="boj" data-w="bonusy">Co robią bonusy?</button>`;
const przel=(id,n)=>`<label class="bosw"><b>${n}</b><input type="checkbox" id="${id}"><span></span></label>`;
D.body.insertAdjacentHTML('beforeend',`<section id="bom" aria-label="Odbij bombę!"><canvas id="boC"></canvas>
 <div id="boH"><div id="boJa"><img alt=""><b></b></div><div id="boS" role="img"></div><button type="button" id="boM" aria-label="Przerwa">${ik.menu}</button></div>
 <div id="boN" role="status"></div><button type="button" class="boj" id="boPo" data-w="pomin">Pomiń</button>
 <div id="boKi"><p>Kibicujesz: <b></b></p><div><button type="button" class="boj" data-w="kto" id="boKt">Zmień</button><button type="button" class="bog" data-w="brawo">Brawo!</button></div></div><div id="boCz" role="status"></div>
 <div class="bom" id="boW"><div class="kar">${X_('zamknij')}<h2>Odbij bombę!</h2><img id="boOb" src="${IMG}b_rad.webp" alt="" width="330" height="382"><p>Odbijaj bomby do bramek innych. Kto ostatni ma serce, ten wygrywa!</p>${siatka('','ja')}<button type="button" class="bog" data-w="online">Zagraj z innymi</button><div class="bo2"><button type="button" class="boj" data-w="boty">Graj z botami</button><button type="button" class="boj" data-w="zasady">${ik.glos}Zasady</button></div></div></div>
 <div class="bom" id="boO"><div class="kar">${X_('menu')}<h2>Gra z innymi</h2><p>Każde dziecko na swoim telefonie, od 2 do 8.</p><button type="button" class="bog" data-w="nowy">Załóż pokój</button><p class="wolub">albo dołącz do znajomych</p><form class="woj"><input id="boKo" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters" spellcheck="false"><button disabled>Dołącz</button></form><p class="woe" id="boE" role="alert"></p></div></div>
 <div class="bom" id="boT"><div class="kar">${X_('menu')}<h2>Graj z botami</h2><p>Ile zwierzątek gra z Tobą?</p><div id="boIl"><button type="button" data-w="mniej" aria-label="Mniej">−</button><b>3</b><button type="button" data-w="wiecej" aria-label="Więcej">+</button></div>${opcje}<button type="button" class="bog" data-w="startb">Gramy!</button></div></div>
 <div class="bom" id="boP"><div class="kar">${X_('wyjdz')}<div id="boKq"><div><p class="wok">Kod pokoju</p><div id="boKod"></div><button type="button" class="boj" data-w="link" id="boLi">Wyślij link</button></div><div id="boQr"></div></div><div id="boPl"></div>${siatka('ma','pokoj')}<div id="boOp">${opcje}</div><p id="boMs"></p><button type="button" class="bog zie" data-w="got" id="boGo">${ik.ok}<span>Gotowe!</span></button><button type="button" class="bog" data-w="start" id="boSt">Start</button></div></div>
 <div class="bom" id="boR"><div class="kar"><h2></h2><div id="boPd"></div><div id="boRk"></div><p id="boPk"></p><p id="boRm"></p><button type="button" class="bog" data-w="rewanz" id="boRe">Rewanż</button><button type="button" class="boj" data-w="pokoj" id="boRp">Wróć do pokoju</button><button type="button" class="boj" data-w="wyjdz" id="boRw">Wyjdź</button></div></div>
 <div class="bom" id="boQ"><div class="kar"><h2>Przerwa</h2><p id="boQm"></p>${przel('boDz','Dźwięki')}${przel('boWi','Wibracje')}<button type="button" class="bog zie" data-w="dalej">${ik.ok}Gram dalej</button><button type="button" class="boj" data-w="wyjdz">Wyjdź z gry</button></div></div>
 <div id="boB"><p>Trzymaj telefon pionowo</p></div></section>`);
const R=Q('#bom'),C=Q('#boC'),X=C.getContext('2d'),okno=id=>D.querySelectorAll('#bom .bom').forEach(e=>e.classList.toggle('on','#'+e.id===id));
/* ---------- grafika ---------- */
const O={};function obr(n,src){if(!O[n]){O[n]=new Image();O[n].src=src||IMG+n+'.webp'}return O[n]}const jest=i=>i&&i.complete&&i.naturalWidth>0;
function wczytaj(){for(const n of['b_oj','b_rad','b_kopia','boisko'])obr(n);for(const n of S.BONUSY)obr('bo_'+n);obr('morze','img/mapa/morze.webp')}
const wczytajZw=l=>{for(const z of l){obr(`g_${z}_rad`);obr(`g_${z}_oj`);obr('br_'+ZW[z][2]);obr('pa_'+ZW[z][2])}};
/* ---------- stan ---------- */
const N={ws:null,on:false,room:null,you:null,key:'',code:'',hb:0,tries:0,off:0,rtt:1e9,ost:300};
let G=null; // mecz: {rodzaj:'online'|'boty', ja, P:{id:gracz}, loty:{id:lot}, bon:[], tryb, bonusy, sil, stan:'pokaz'|'odlicz'|'gra'|'koniec', od}
let zw=lsGet('wypatrz.bomba.zw','')||'lis';if(!ZW[zw])zw='lis';
let ile=ogr(+lsGet('wypatrz.bomba.boty',3)||3,1,7),tryb=lsGet('wypatrz.bomba.tryb','')==='szybki'?'szybki':'latwy',bonusy=lsGet('wypatrz.bomba.bonusy',true)!==false,wibracje=lsGet('wypatrz.bomba.wibracje',true)!==false;
let vw=0,vh=0,dpr=1,raf=0,ost=0,U=null,tlo=null,vt=0,stoi=false,cz=[],trz=0,cel=.5,palX=null,czyja='',ostPal=0,wysX=-1,nLicz=-1,byloPokaz=false,brysk=0,napisy=[];
function ogr(x,a,b){return x<a?a:x>b?b:x}
const perf=()=>performance.now(),teraz=()=>G&&G.rodzaj==='boty'?vt:perf()+N.off,wyslij=o=>{try{if(N.ws&&N.ws.readyState===1)N.ws.send(JSON.stringify(o))}catch(e){}};
const P_=id=>G&&G.P[id],kol=p=>ZW[p.zw][1],zyje=p=>p&&p.serca>0&&!p.out;
/* ---------- dźwięk, głos, wibracje ---------- */
let A=null,szum=null,bufor={},mowa=null,kolej=0;const cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
function au(){try{A=A||new (window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume()}catch(e){}return A}
function ton(f,d,o,g,ty,f2){const t=A.currentTime,s=A.createOscillator(),q=A.createGain();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t+o);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+o+d);q.gain.setValueAtTime(.0001,t+o);q.gain.exponentialRampToValueAtTime(g,t+o+.008);q.gain.exponentialRampToValueAtTime(.0008,t+o+d);s.connect(q).connect(A.destination);s.start(t+o);s.stop(t+o+d+.05)}
function dmuch(d,g,f1,f2,o,ty){if(!szum){szum=A.createBuffer(1,A.sampleRate,A.sampleRate);const b=szum.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}const t=A.currentTime+(o||0),s=A.createBufferSource(),f=A.createBiquadFilter(),q=A.createGain();s.buffer=szum;f.type=ty||'bandpass';f.Q.value=ty?.7:1.4;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(g,t+d*.2);q.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(q).connect(A.destination);s.start(t);s.stop(t+d+.05)}
function dz(k,v){if(cicho()||!au())return;v=v||0;try{
  if(k==='odbij'){ton(300+v*170,.16,0,.22,'sine',620+v*330);ton(900+v*300,.05,0,.07,'triangle')}
  else if(k==='turbo')dmuch(.32,.34,500,3400);
  else if(k==='banda')ton(1250,.05,0,.06,'sine',1500);
  else if(k==='wpada'){dmuch(.26,.20,700,2600);ton(520,.20,0,.10,'sine',1180)}
  else if(k==='wylot'){dmuch(.22,.16,2400,800);ton(980,.18,0,.09,'sine',460)}
  else if(k==='uwaga'){ton(784,.09,0,.08);ton(988,.10,.10,.08)}
  else if(k==='bum'){dmuch(.75,.60,2400,120,0,'lowpass');ton(150,.45,0,.34,'sine',38);[392,330,262].forEach((f,i)=>ton(f,.16,.42+i*.13,.09))}
  else if(k==='bumcik'){dmuch(.4,.10,900,120,0,'lowpass')}
  else if(k==='tarcza'){ton(880,.30,0,.12,'sine',1320);ton(1320,.35,.05,.08,'sine')}
  else if(k==='bonus')[784,988,1319].forEach((f,i)=>ton(f,.16,i*.07,.11));
  else if(k==='pyk')ton(700,.10,0,.10,'sine',1500);
  else if(k==='licz')ton(660,.12,0,.13);else if(k==='start')ton(990,.50,0,.16);else if(k==='klik')ton(440,.07,0,.07,'sine',560);
  else if(k==='brawo')for(let i=0;i<5;i++)dmuch(.05,.16,1500+Math.random()*700,1100,i*.085+Math.random()*.02);
  else if(k==='wygrana')[523,659,784,1047,784,1047,1319].forEach((f,i)=>ton(f,.30,i*.12,.13));else if(k==='koniec')[523,659,784].forEach((f,i)=>ton(f,.26,i*.12,.12))}catch(e){}}
const wibr=v=>{if(wibracje&&navigator.vibrate)try{navigator.vibrate(v)}catch(e){}};
const nagr=n=>bufor[n]||(bufor[n]=fetch('audio/bomba/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,zl)=>au().decodeAudioData(b,ok,zl))).catch(e=>{delete bufor[n];throw e}));
function milcz(){kolej++;if(mowa){try{mowa.stop()}catch(e){}mowa=null}R.classList.remove('mowi')}
async function mow(n,sila){milcz();if((cicho()&&!sila)||!au())return;const t=kolej;let x=null;try{x=await nagr(n)}catch(e){}if(t!==kolej||!x)return;const s=A.createBufferSource();s.buffer=x;s.connect(A.destination);s.onended=()=>{if(t===kolej){mowa=null;R.classList.remove('mowi')}};mowa=s;R.classList.add('mowi');s.start()}
let blok=null;async function czuwaj(on){try{if(!on){if(blok){blok.release().catch(()=>{});blok=null}return}if(navigator.wakeLock&&!blok){blok=await navigator.wakeLock.request('screen');blok.addEventListener('release',()=>{blok=null})}}catch(e){}}
/* ---------- układ ekranu ---------- */
function uklad(){
  vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,Math.sqrt(2.6e6/(vw*vh))));C.width=Math.round(vw*dpr);C.height=Math.round(vh*dpr);
  const gora=Q('#boH').offsetHeight||62,bw=Math.min(vw-16,vh*.60,600),x0=(vw-bw)/2,gh=Math.min(bw*.31,vh*.165),gy=gora+gh*.30,dol=vh-10,pas=ogr(vh*.135,74,130),ph=ogr(bw*.105,34,58),py=dol-pas-ph/2-4,r=PR*bw*1.12;
  U={x0,bw,gh,gy,gm:gy+gh*.735,pt:gy+gh*.80,dol,pas,ph,py,r,y0:gy+gh*.735,y1:py-ph/2-r*.86,sk:bw/372};tlo=null;br_.clear();Q('#boKi').style.bottom=vh-dol+8+'px';Q('#boKi').style.height=pas+'px';
}
const px=x=>U.x0+x*U.bw,py_=y=>U.y0+y*(U.y1-U.y0);
function zaokr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
/* tło rysujemy raz: morze, boisko na wyspie i świecąca banda w kolorze gracza */
function rysTlo(k){
  const c=D.createElement('canvas');c.width=C.width;c.height=C.height;const x=c.getContext('2d');x.scale(dpr,dpr);x.fillStyle='#19b6df';x.fillRect(0,0,vw,vh);const m=O.morze;
  if(jest(m)){const z=Math.max(vw/m.naturalWidth,vh/m.naturalHeight);x.drawImage(m,(vw-m.naturalWidth*z)/2,(vh-m.naturalHeight*z)/2,m.naturalWidth*z,m.naturalHeight*z)}
  const X0=U.x0+3,Y0=U.pt-U.gh*.16,W=U.bw-6,H=U.dol-Y0,r=Math.min(44,W*.11),b=boisko();
  x.save();x.shadowColor='rgba(0,50,90,.45)';x.shadowBlur=18*dpr;x.shadowOffsetY=5*dpr;x.fillStyle='#ffe7ad';zaokr(x,X0-5,Y0-5,W+10,H+10,r+6);x.fill();x.restore();
  x.save();zaokr(x,X0,Y0,W,H,r);x.clip();x.fillStyle='#6fd04a';x.fillRect(X0,Y0,W,H);if(b)x.drawImage(b,X0,Y0,W,H);
  // linie boiska
  const sy=(U.pt+U.py)/2,L='rgba(255,255,255,.78)';x.strokeStyle=L;x.lineWidth=4*U.sk;x.beginPath();x.moveTo(X0,sy);x.lineTo(X0+W,sy);x.stroke();x.beginPath();x.arc(vw/2,sy,W*.135,0,7);x.stroke();x.fillStyle=L;x.beginPath();x.arc(vw/2,sy,6*U.sk,0,7);x.fill();
  // pas do sterowania kciukiem
  const g=x.createLinearGradient(0,U.dol-U.pas,0,U.dol);g.addColorStop(0,'rgba(11,26,74,0)');g.addColorStop(.35,'rgba(11,26,74,.30)');g.addColorStop(1,'rgba(11,26,74,.42)');x.fillStyle=g;x.fillRect(X0,U.dol-U.pas-6,W,U.pas+6);x.restore();
  // banda
  const w=8*U.sk;for(const[s,kk,a]of[[w*3.4,k,.28],[w*2.2,k,.45],[w*1.25,k,1],[w*.55,'#ffffff',.92]]){x.globalAlpha=a;x.strokeStyle=kk;x.lineWidth=s;zaokr(x,X0+w*.5,Y0+w*.5,W-w,H-w,r-w*.3);x.stroke()}x.globalAlpha=1;tlo={c,k,b:!!b,m:jest(m)};
}
const boisko=()=>jest(O.boisko)?O.boisko:null;
/* bramki i paletki: obrazek w trzech albo pięciu kawałkach, środek się rozciąga */
const br_=new Map();function pas3(n,w,h,srodek){const k=n+'|'+Math.round(w)+'|'+Math.round(h);let c=br_.get(k);if(c)return c;const i=obr(n);if(!jest(i))return null;c=D.createElement('canvas');c.width=Math.max(1,Math.round(w*dpr));c.height=Math.max(1,Math.round(h*dpr));const x=c.getContext('2d'),IW=i.naturalWidth,IH=i.naturalHeight,z=c.height/IH;
  if(!srodek){const s=Math.min(IW*.45,c.width/2/z);x.drawImage(i,0,0,s,IH,0,0,s*z,c.height);x.drawImage(i,IW-s,0,s,IH,c.width-s*z,0,s*z,c.height);const m=c.width-2*s*z;if(m>0)x.drawImage(i,s,0,IW-2*s,IH,s*z-.5,0,m+1,c.height)}
  else{const s=IW*.12,q=IW*.17,l=s*z,m=q*2*z,r=(c.width-2*l-m)/2;if(r<0){x.drawImage(i,0,0,c.width,c.height)}else{x.drawImage(i,0,0,s,IH,0,0,l,c.height);x.drawImage(i,s,0,IW/2-q-s,IH,l-.5,0,r+1,c.height);x.drawImage(i,IW/2-q,0,2*q,IH,l+r,0,m,c.height);x.drawImage(i,IW/2+q,0,IW/2-q-s,IH,l+r+m-.5,0,r+1,c.height);x.drawImage(i,IW-s,0,s,IH,c.width-l,0,l,c.height)}}
  if(br_.size>60)br_.clear();br_.set(k,c);return c}
function tekst(t,x,y,fs,k,mw,ob){X.font=`900 ${fs}px Nunito,sans-serif`;const z=Math.min(1,(mw||vw-24)/X.measureText(t).width);X.save();X.translate(x,y);X.scale(z,z);X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';X.lineWidth=fs*.26;X.strokeStyle=ob||'#0b1a4a';X.strokeText(t,0,0);X.fillStyle=k;X.fillText(t,0,0);X.restore()}
const kolo=(x,y,r,k)=>{X.fillStyle=k;X.beginPath();X.arc(x,y,r,0,7);X.fill()};
/* ---------- cząstki ---------- */
const KON=['#ff5d5d','#ffd21f','#5fd36a','#3f8fe0','#c06bf0','#ff9a3d'];
function sypnij(x,y,n,v,typ,k){for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.9);cz.push({t:typ,x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-(typ==='k'?v*.45:0),r:Math.random()*6,w:(Math.random()-.5)*14,k:k||KON[i%6],s:(typ==='k'?7+Math.random()*8:typ==='s'?12+Math.random()*9:3+Math.random()*4)*U.sk,z:0,l:typ==='k'?2.2:typ==='s'?.9:.45+Math.random()*.3})}if(cz.length>420)cz.splice(0,cz.length-420)}
function czastki(dt){for(const p of cz){p.z+=dt;const o=p.t==='k'?1.6:3;p.vx*=Math.exp(-o*dt);p.vy=p.vy*Math.exp(-o*dt)+(p.t==='k'?620:p.t==='s'?-60:0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.w*dt}cz=cz.filter(p=>p.z<p.l&&p.y<vh+40);
  for(const p of cz){X.save();X.globalAlpha=Math.min(1,(p.l-p.z)*3);X.translate(p.x,p.y);if(p.t==='k'){X.rotate(p.r);X.scale(1,Math.cos(p.z*7+p.r));X.fillStyle=p.k;X.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6)}else if(p.t==='s'){X.scale(p.s/11,p.s/11);X.fillStyle='#ff3d52';X.beginPath();X.moveTo(0,9);X.bezierCurveTo(-14,-2,-7,-12,0,-4);X.bezierCurveTo(7,-12,14,-2,0,9);X.fill()}else kolo(0,0,p.s*(1-p.z/p.l),p.k);X.restore()}X.globalAlpha=1}
/* ---------- bomba w locie ---------- */
const skret=q=>{const u=ogr((q-.35)/.65,0,1);return u*u*(3-2*u)}; // magnes ciągnie bombę do paletki w drugiej części lotu
const mig=l=>S.gdzie(l,ogr(teraz(),l.t0,l.t1));
function ogon(l,t,k,dx,gr){ // smuga idzie dokładnie po torze lotu, także po odbiciu od bandy
  const dl=Math.min(t-l.t0,430);if(dl<20)return;const n=13,p=[];for(let i=0;i<=n;i++){const q=S.gdzie(l,t-dl*i/n);p.push([px(q.x+(dx?dx*skret(q.q):0)),py_(q.y)])}
  X.lineCap='round';for(const[kk,w0,a0]of[[k,1.55,.55],['#ffd21f',1.05,.8],['#fff7cf',.5,.9]])for(let i=n;i>0;i--){const u=1-i/n;X.globalAlpha=a0*u;X.strokeStyle=kk;X.lineWidth=Math.max(1,U.r*w0*(gr||1)*(.2+.8*u));X.beginPath();X.moveTo(p[i][0],p[i][1]);X.lineTo(p[i-1][0],p[i-1][1]);X.stroke()}X.globalAlpha=1}
function kropki(l,od,k){ // kropkowana droga do bramki
  const n=9,f=(perf()/420)%1;for(let i=0;i<n;i++){const q=od+(1-od)*(i+f)/n;if(q>.985)continue;const p=S.gdzie({...l,t0:0,t1:1},q);X.globalAlpha=.95*Math.min(1,(1-q)*6);kolo(px(p.x),py_(p.y),4.6*U.sk,'rgba(11,26,74,.55)');kolo(px(p.x),py_(p.y),3.2*U.sk,k||'#ffe95c')}X.globalAlpha=1}
function bombka(x,y,s,rot,im,ob,cien){const i=O[im],h=U.r*2*s*1.62,w=h*380/440;if(!jest(i))return;if(cien!==false){X.globalAlpha=.25;X.fillStyle='#0b3a10';X.beginPath();X.ellipse(x+6*U.sk,y+U.r*1.02*s,U.r*.8*s,U.r*.28*s,0,0,7);X.fill();X.globalAlpha=1}X.save();X.translate(x,y);X.rotate(rot);if(ob){X.shadowColor=ob;X.shadowBlur=22*dpr}
  X.drawImage(i,-w*.462,-h*.607,w,h);X.shadowColor='transparent';const f=.7+.5*Math.random();X.translate(w*.295,-h*.33);kolo(0,0,U.r*.34*f*s,'rgba(255,214,60,.45)');kolo(0,0,U.r*.17*f*s,'#fffbe0');X.restore()} // środek obrotu leży w środku kuli, iskra na końcu lontu
/* ---------- zdarzenia z silnika ---------- */
function zdarz(e){
  const n=perf(),m=G.P[e.kto],tu=e.kto===czyja,ja=e.kto===G.ja;if(e.ef&&m){m.ef=e.ef;m.efT=n}if(e.odb!=null&&m)m.odb=e.odb;
  switch(e.z){
    case 'bramki':if(m){m.bramki=e.b;m.brT=n}break;
    case 'dol':{const l=G.loty[e.id]||(G.loty[e.id]={});l.kopia=e.kopia;l.stoi=false;l.dol=e;l.zgl=false;l.nr=e.nr;if(!e.zm){l.zap=l.wyl=false;l.mg=0}else if(l.gora&&l.gora.pred)l.gora=null;l.seed=l.seed||Math.random()*9;break}
    case 'gora':{const l=G.loty[e.id]||(G.loty[e.id]={seed:Math.random()*9});l.kopia=e.kopia;const st=l.gora;if(st&&st.pred&&st.nr===e.nr&&tu){const a=mig(st),b=mig(e);l.dx=a.x-b.x;l.dy=a.y-b.y;l.blad=n;l.gora={...e,byl:1}}else{l.gora={...e};if(tu)odbicieTu(e.x0,e,m)}if(tu&&e.nowa)napis('podwojna','Dwie bomby!');if(l.dol&&l.dol.nr===e.nr)l.dol=null;if(e.pomoc==='tarcza'||e.pomoc==='ochrona'){if(tu&&!(st&&st.pred)){dz('tarcza');if(e.pomoc==='tarcza')napis('tarcza','Tarcza uratowała!')}if(m)m.tar=n}break}
    case 'bum':{delete G.loty[e.id];if(!m)break;m.serca=e.serca;m.ochr=e.ochr;m.oj=n;if(tu){const x=px(e.x),y=U.py;trz=n;napisy.push({t:n,x:ogr(x,U.x0+U.bw*.28,U.x0+U.bw*.72),y:U.py-U.bw*.30,typ:'bum'});sypnij(x,y-10,70,560*U.sk,'k');sypnij(x,y-10,24,420*U.sk,'i','#ffb52e');dz('bum');if(ja){wibr([90,50,60]);serca()}}else{dz('bumcik');bramkaIskry(e.kto,14,'k')}if(ja){if(e.odpadl)odpadlem();else if(e.serca===1)mow('serce')}else if(e.odpadl&&czyja===e.kto)nastepny();break}
    case 'pyk':{delete G.loty[e.id];if(tu){sypnij(px(e.x),U.py-U.ph,18,300*U.sk,'i','#ff9ad0');dz('pyk');if(m)m.odbT=n}break}
    case 'stoi':{const l=G.loty[e.id]||(G.loty[e.id]={});l.stoi=true;l.dol=null;break}
    case 'pal':if(m&&!ja)m.xc=e.x;break;
    case 'on':if(m){m.on=e.on;m.ochr=e.ochr}break;
    case 'out':if(m){m.out=true;m.serca=0;if(czyja===e.kto)nastepny()}break;
    case 'ef':break;
    case 'bon':G.bon.push({...e});break;
    case 'bon0':G.bon=G.bon.filter(b=>b.nr!==e.nr);break;
    case 'bon1':{const b=G.bon.find(b=>b.nr===e.nr);G.bon=G.bon.filter(b=>b.nr!==e.nr);if(tu){napis(e.typ,BON[e.typ]+'!',OPIS[e.typ]);sypnij(px(b?b.x:.5),U.py-U.ph,20,320*U.sk,'i','#ffe95c');dz('bonus');if(ja){wibr(20);mow('b_'+e.typ)}}break}
    case 'koniec':G.wyg=e.wyg;G.rank=e.rank;if(G.rodzaj==='boty'){const r=e.rank.map(w=>({...w,name:G.P[w.id].name,zw:G.P[w.id].zw}));setTimeout(()=>{if(G&&G.rank===e.rank)wynik(r)},1900)}finisz();break;
  }
}
function finisz(){G.stan='koniec';G.kon=perf();G.loty={};G.bon=[];const w=P_(G.wyg);R.classList.remove('kibic');if(w){dz(G.wyg===G.ja?'wygrana':'koniec');sypnij(vw/2,vh*.4,110,760*U.sk,'k')}}
const napis=(co,tx,op)=>{napisy=napisy.filter(o=>o.typ!=='bonus');napisy.push({t:perf(),x:vw/2,y:(U.pt+U.py)/2,typ:'bonus',co,tx,op})};
/* odbicie na oglądanej planszy */
function odbicieTu(x,g,m){if(g.turbo){dz('turbo');sypnij(px(x),U.py-U.ph/2,26,520*U.sk,'i','#ff7a1a')}m.odbT=perf();brysk=perf();const y=U.py-U.ph/2;sypnij(px(x),y,14,330*U.sk,'i','#fff2a0');dz('odbij',ogr((m.odb||0)/20,0,1));if(m.id===G.ja)wibr(12)}
function bramkaIskry(id,n,t){const q=P_(czyja),i=q?q.bramki.indexOf(id):-1;if(i<0)return;const c=srodekBramki(q,i);sypnij(c,U.gy+U.gh*.3,n,260*U.sk,t)}
const srodekBramki=(p,i)=>U.x0+U.bw*(i+.5)/Math.max(1,p.bramki.length);
/* ---------- moja paletka ---------- */
function moje(dt){
  const p=P_(G.ja);if(!p||!zyje(p))return;p.x+=(cel-p.x)*(1-Math.exp(-dt/.026));const n=perf();
  if(G.rodzaj==='boty')G.sil&&G.sil.paletka(p.id,p.x);else if(n-ostPal>75&&Math.abs(p.x-wysX)>.004){ostPal=n;wysX=p.x;wyslij({t:'bom:pal',x:+p.x.toFixed(4)})}
}
const poziomG=p=>S.WGR[p.wiek]||S.TRYBY[G.tryb],ma=(p,k)=>!!(p.ef&&p.ef[k]),szer=p=>poziomG(p).szer*(ma(p,'rozszerzenie')?S.SZEROKA:1);
/* bomba doleciała do mojej paletki: od razu pokazujemy odbicie, a rozstrzyga silnik albo serwer */
function trafila(l){
  const d=l.dol,p=P_(G.ja),w=szer(p),turbo=ma(p,'turbo')?1:0;l.zgl=true;let x1=S.zloz(d.xr),r=S.odbicie(x1,p.x,w);const tarcza=p.ef.tarcza||p.ochr>d.t1-60;
  if(!r&&ma(p,'magnes')){x1=S.przyciagnij(x1,p.x,w);r=S.odbicie(x1,p.x,w)}const sam=!r&&tarcza;if(sam)r={rel:0,xr:x1};
  if(r&&!(l.kopia&&!(d.zyc>1))){const n=p.bramki.length||1;l.gora={k:'gora',id:l.dol.id,nr:d.nr,kto:p.id,i:S.bramkaDla(S.zloz(r.xr),n),x0:x1,xr:r.xr,t0:d.t1,t1:d.t1+(d.gt||700)*(turbo&&!sam?S.TURBO:1),turbo:sam?0:turbo,pred:1};l.dol=null;if(sam){p.tar=perf();dz('tarcza');if(!(p.ochr>d.t1-60))napis('tarcza','Tarcza uratowała!')}odbicieTu(x1,l.gora,p)}
  const m={id:d.id,nr:d.nr,x:+p.x.toFixed(4)};if(G.rodzaj==='boty')G.sil.trafienie(p.id,m.id,m.nr,m.x);else wyslij({t:'bom:traf',...m});
}
/* ---------- rysowanie ---------- */
function rysBramki(p,n){
  const ids=p.bramki,m=ids.length;if(!m)return;const sl=U.bw/m,w=m===1?Math.min(U.bw*.86,sl):sl-5*U.sk,h=U.gh,obrot=ogr((n-(p.brT||0))/300,0,1),cela=G.cela;
  for(let i=0;i<m;i++){const q=P_(ids[i]);if(!q)continue;const cx=U.x0+sl*(i+.5),gaz=zyje(q)&&q.on!==false,z=pas3('br_'+ZW[q.zw][2],w,h),sk=obrot<1?.25+.75*obrot:1,pul=q.puls&&n-q.puls<260?1-(n-q.puls)/260:0;
    X.save();X.translate(cx,U.gy+h/2);X.scale(sk*(1+pul*.05),1+pul*.05);if(!gaz)X.globalAlpha=.45;const zap=G.zap[i],cel_=cela===i;
    if((zap||cel_)&&gaz){X.shadowColor=zap?'#fff27a':kol(q);X.shadowBlur=(14+10*Math.sin(n*.016))*dpr}if(z)X.drawImage(z,-w/2,-h/2,w,h);X.shadowColor='transparent';
    if(gaz){const g=X.createLinearGradient(0,h*.08,0,h*.44);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,ZW[q.zw][1]);X.globalAlpha=zap||cel_?.95:.5;X.fillStyle=g;zaokr(X,-w/2+h*.17,h*.06,w-h*.34,h*.35,h*.13);X.fill();X.globalAlpha=1}
    const hs=Math.min(h*.84,w*.80),bz=q.oj&&n-q.oj<1500||!gaz?'oj':'rad',im=O[`g_${q.zw}_${bz}`],sk2=1+(zap?.07*Math.abs(Math.sin(n*.012)):0)+pul*.14,hy=-h*.36+(q.oj&&n-q.oj<500?Math.sin(n*.05)*3:0);if(jest(im)){const s=hs*sk2*1.12;X.drawImage(im,-s/2,hy-s*.52,s,s)}
    if((zap||cel_)&&gaz){X.strokeStyle='#ffe95c';X.lineWidth=4.5*U.sk;X.lineCap='round';const R1=hs*.60,R2=R1+(9+3*Math.sin(n*.02))*U.sk;for(const a of[-2.75,-2.4,-2.05,-1.09,-.74,-.39]){X.beginPath();X.moveTo(Math.cos(a)*R1,hy+Math.sin(a)*R1*.9);X.lineTo(Math.cos(a)*R2,hy+Math.sin(a)*R2*.9);X.stroke()}}
    tekst(q.name,0,h*.035,Math.min(20*U.sk+2,h*.21),'#ffffff',w*.86);X.restore();X.globalAlpha=1}
}
function rysPaletka(p,n){
  const w=szer(p),h=U.ph,W=(p.w=(p.w||w)+(w-(p.w||w))*.2)*U.bw,x=px(p.x),od=p.odbT?ogr(1-(n-p.odbT)/170,0,1):0,y=U.py+od*7*U.sk,ochr=p.ochr>teraz(),im=pas3('pa_'+ZW[p.zw][2],Math.round(W/6)*6,h,1);
  if(ochr||p.ef.tarcza||p.tar&&n-p.tar<350){const a=ochr?.55+.3*Math.sin(n*.015):.75,yy=U.py+h*.78,g=X.createLinearGradient(U.x0,0,U.x0+U.bw,0);g.addColorStop(0,'#7fe3ff');g.addColorStop(.5,'#ffffff');g.addColorStop(1,'#7fe3ff');X.globalAlpha=a;X.strokeStyle='#2b86ff';X.lineWidth=11*U.sk;X.lineCap='round';X.beginPath();X.moveTo(U.x0+16,yy);X.lineTo(U.x0+U.bw-16,yy);X.stroke();X.strokeStyle=g;X.lineWidth=5*U.sk;X.stroke();X.globalAlpha=1}
  X.save();X.beginPath();X.rect(U.x0+7,0,U.bw-14,vh);X.clip();if(ochr)X.globalAlpha=.62+.38*Math.sin(n*.022);X.fillStyle='rgba(11,50,20,.30)';X.beginPath();X.ellipse(x,U.py+h*.62,W*.48,h*.22,0,0,7);X.fill();if(ma(p,'turbo')){X.shadowColor='#ff5a00';X.shadowBlur=(20+8*Math.sin(n*.03))*dpr;if(Math.random()<.6)cz.push({t:'i',x:x+(Math.random()-.5)*W,y:y-h*.3,vx:(Math.random()-.5)*60,vy:-120-Math.random()*160,r:0,w:0,k:Math.random()<.5?'#ffd21f':'#ff7a1a',s:(4+Math.random()*4)*U.sk,z:0,l:.5})}if(im)X.drawImage(im,x-W/2,y-h/2,W,h);else{X.fillStyle=kol(p);zaokr(X,x-W/2,y-h/2,W,h,h/2);X.fill()}X.shadowColor='transparent';
  X.strokeStyle='rgba(255,255,255,.9)';X.lineWidth=4*U.sk;X.lineCap=X.lineJoin='round';for(const s of[-1,1]){const a=x+s*W*(W<h*3.6?.39:.345),q=h*.15;X.beginPath();X.moveTo(a-s*q*.55,y-q);X.lineTo(a+s*q*.55,y);X.lineTo(a-s*q*.55,y+q);X.stroke()}X.restore();
  if(ma(p,'magnes')&&jest(O.bo_magnes)){const s=h*(1.35+.10*Math.sin(n*.012));X.drawImage(O.bo_magnes,x-s/2,y-h*.35-s,s,s)}
}
function rysBonusy(p,t){for(const b of G.bon){if(b.kto!==czyja||t<b.t0)continue;const q=(t-b.t0)/(b.t1-b.t0);if(q>1.12)continue;const y=py_(ogr(q,0,1.12)*1.02),x=px(b.x)+Math.sin(t*.004+b.nr)*5,s=U.r*2.3*Math.min(1,q*9),im=O['bo_'+b.typ];
    X.globalAlpha=q>1?ogr(1-(q-1)*9,0,1):1;const g=X.createRadialGradient(x-s*.15,y-s*.18,s*.05,x,y,s*.58);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(214,244,255,.75)');g.addColorStop(1,'rgba(90,190,255,.9)');kolo(x,y,s*.56,g);X.strokeStyle='#fff';X.lineWidth=3;X.stroke();if(jest(im))X.drawImage(im,x-s*.4,y-s*.4,s*.8,s*.8);X.globalAlpha=1;
    if(q>=1&&czyja===G.ja&&!b.zgl){b.zgl=true;const x_=+p.x.toFixed(4);if(G.rodzaj==='boty')G.sil.zlapal(G.ja,b.nr,x_);else wyslij({t:'bom:lap',nr:b.nr,x:x_})}}}
/* ikony działających bonusów i kółko pod kciukiem */
function rysPas(p,n){
  const y=U.dol-U.pas/2+4,x=px(p.x),r=Math.min(27*U.sk,U.pas*.30);X.strokeStyle='rgba(255,255,255,.95)';X.lineWidth=5.5*U.sk;X.lineCap=X.lineJoin='round';const a=palX==null?Math.sin(n*.005)*4:0;
  for(const s of[-1,1]){const q=x+s*(r*1.95+a),z=r*.36;if(q<U.x0+20||q>U.x0+U.bw-20)continue;X.beginPath();X.moveTo(q-s*z*.5,y-z);X.lineTo(q+s*z*.5,y);X.lineTo(q-s*z*.5,y+z);X.stroke()}
  X.globalAlpha=palX==null?.55:.85;kolo(x,y,r,'rgba(255,255,255,.55)');X.strokeStyle='#fff';X.lineWidth=3*U.sk;X.stroke();X.globalAlpha=1;
  let i=0;for(const k of['magnes','turbo','sniezynka','rozszerzenie','tarcza','podwojna']){const v=p.ef[k];if(!ma(p,k))continue;const s=36*U.sk,X1=U.x0+20+s/2+i*(s+9),Y=U.py-U.ph*.5-s*.9;kolo(X1,Y,s*.58,'rgba(255,255,255,.92)');if(jest(O['bo_'+k]))X.drawImage(O['bo_'+k],X1-s*.42,Y-s*.42,s*.84,s*.84);if(S.DLUGIE.includes(k))for(let j=0;j<S.ILEB;j++){const a=TAU/S.ILEB;X.strokeStyle=j<v?'#2fb344':'rgba(11,26,74,.25)';X.lineCap='butt';X.lineWidth=5*U.sk;X.beginPath();X.arc(X1,Y,s*.6,-1.57+a*j+.12,-1.57+a*(j+1)-.12);X.stroke()}i++}
}
function chmura(o,n){const t=Math.max(0,n-o.t)/1000;if(t>1.15)return false;const e=t<.16?t/.16*1.18:1+.18*Math.exp(-(t-.16)*9)*Math.cos((t-.16)*26),a=t>.85?1-(t-.85)/.3:1,s=U.bw*.24*e;X.save();X.globalAlpha=ogr(a,0,1);X.translate(o.x,o.y);
  for(const[k,m]of[['#ff8a1c',1.13],['#ffd21f',1.02],['#ffffff',.88]]){X.fillStyle=k;X.beginPath();for(let i=0;i<11;i++){const b=i/11*TAU+.2,q=s*(i%2?.86:.72);X.moveTo(0,0);X.arc(Math.cos(b)*q*1.05,Math.sin(b)*q*.66,s*.36*m,0,7)}X.fill();X.beginPath();X.ellipse(0,0,s*m,s*.66*m,0,0,7);X.fill()}
  X.rotate(-.07);tekst('BUM!',0,2,s*.62,'#ff3b30',s*1.75,'#0b1a4a');X.restore();return true}
function bonNap(o,n){const t=Math.max(0,n-o.t)/1000,T=o.op?2:1.2;if(t>T)return false;const e=t<.15?t/.15:1;X.save();X.globalAlpha=ogr((T-t)/.3,0,1);X.translate(o.x,o.y-t*12);X.scale(e,e);const i=O['bo_'+o.co],s=U.bw*.20;if(jest(i))X.drawImage(i,-s/2,-s*1.05,s,s);tekst(o.tx,0,s*.18,30*U.sk,'#ffe95c',U.bw*.86);if(o.op)tekst(o.op,0,s*.18+29*U.sk,20*U.sk,'#ffffff',U.bw*.88);X.restore();return true}
function szron(p,n){const z=p.szr,x=U.x0+7,y=U.pt-U.gh*.16+4,w=U.bw-14,h=U.dol-y-4;X.save();zaokr(X,x,y,w,h,36);X.clip();X.globalAlpha=.40*z;X.fillStyle='#bfeaff';X.fillRect(x,y,w,h);X.globalAlpha=.95*z;X.strokeStyle='#fff';X.lineCap='round';
  for(let i=0;i<16;i++){const u=(n*.00006*(1+i%3*.5)+i*.377)%1,a=x+((i*.618)%1)*w+Math.sin(n*.001+i)*9,b=y+u*h,r=(5+i%4*2)*U.sk;X.lineWidth=1.8*U.sk;X.beginPath();for(let k=0;k<3;k++){const c=k*1.047+n*.0006;X.moveTo(a-Math.cos(c)*r,b-Math.sin(c)*r);X.lineTo(a+Math.cos(c)*r,b+Math.sin(c)*r)}X.stroke()}X.restore()} // śnieżynka: oszroniona plansza
function palec(x,y,s){X.save();X.translate(x,y);X.rotate(-.30);X.scale(s,s);X.shadowColor='rgba(0,30,60,.4)';X.shadowBlur=10*dpr;X.shadowOffsetY=4*dpr;const g=X.createLinearGradient(-20,0,20,0);g.addColorStop(0,'#ffd9b5');g.addColorStop(1,'#efa574');X.fillStyle=g;zaokr(X,-19,0,38,130,19);X.fill();X.shadowColor='transparent';X.fillStyle='#fff0e4';zaokr(X,-11,5,22,22,10);X.fill();X.restore()}
function rysuj(dt){
  const n=perf(),t=teraz(),p=P_(czyja);X.setTransform(dpr,0,0,dpr,0,0);if(!p)return;if(!tlo||tlo.k!==kol(p)||tlo.b!==!!boisko()||tlo.m!==jest(O.morze))rysTlo(kol(p));
  const tr=trz&&n-trz<380?(1-(n-trz)/380)*9*U.sk:0;X.setTransform(1,0,0,1,0,0);X.drawImage(tlo.c,0,0);X.setTransform(dpr,0,0,dpr,Math.sin(n*.09)*tr*dpr,Math.cos(n*.11)*tr*dpr);
  if(brysk&&n-brysk<260){const a=1-(n-brysk)/260;X.globalAlpha=a*.7;X.strokeStyle='#fff';X.lineWidth=9*U.sk;zaokr(X,U.x0+7,U.pt-U.gh*.16+4,U.bw-14,U.dol-U.pt+U.gh*.16-8,38);X.stroke();X.globalAlpha=1}
  p.szr=(p.szr||0)+((ma(p,'sniezynka')?1:0)-(p.szr||0))*(1-Math.exp(-dt/.18));if(p.szr>.02)szron(p,n);
  const ja=czyja===G.ja;if(!ja)p.x+=((p.xc==null?.5:p.xc)-p.x)*(1-Math.exp(-dt/.09));
  G.zap={};G.cela=G.cel2=-1;const gora=[],dol=[],obce=[],lista=Object.values(G.loty);
  for(const l of lista){
    if(l.gora&&t>=l.gora.t1){const g=l.gora;l.gora=null;if(g.kto===czyja){const q=P_(p.bramki[g.i]);if(q)q.puls=n;const c=srodekBramki(p,g.i);sypnij(c,U.gm,12,250*U.sk,'i',q?kol(q):'#fff');dz('wpada')}else{const q=P_(g.kto);if(q&&p.bramki.includes(q.id)&&l.dol&&l.dol.kto===czyja){}}}
    if(l.gora&&l.gora.kto===czyja&&t>=l.gora.t0){gora.push(l);G.cela=l.gora.i}
    const d=l.dol;if(d&&d.kto===czyja){
      if(t<d.t0){if(d.t0-t<950){if(!l.zap){l.zap=true;dz('uwaga')}if(d.we>=0)G.zap[d.we]=1;else obce.push(d)}}
      else dol.push(l)}
  }
  const znaczek=d=>{const x=px(d.x0),y=U.gm+U.gh*.34,s=U.r*(1.05+.1*Math.sin(n*.014)),q=d.od&&P_(d.od);kolo(x,y,s*1.12,'#ffe95c');kolo(x,y,s,q?kol(q):'#0b1a4a');const im=q?O[`g_${q.zw}_rad`]:O.b_rad;if(jest(im)){const z=q?s*2.1:s*1.9;X.drawImage(im,x-z/2,y-z*.53,z,q?z:z*1.15)}}; // nadawca, którego nie ma wśród bramek
  const mw=P_(G.ja)&&P_(G.ja).wiek,latwo=mw?mw==='maly'||mw==='sredni':G.tryb==='latwy';
  for(const l of dol){const d=l.dol,xl=S.zloz(d.xr),q=(t-d.t0)/(d.t1-d.t0);l.mg=(l.mg||0)+((ma(p,'magnes')?1:0)-(l.mg||0))*(1-Math.exp(-dt/.08));l.dxm=l.mg>.01?l.mg*(S.przyciagnij(xl,p.x,szer(p))-xl):0;const x1=xl+l.dxm;if(!l.wyl){l.wyl=true;const sr=d.we>=0?P_(d.od):null;if(sr)sr.puls=n;dz('wylot');sypnij(px(d.x0),U.gm,12,240*U.sk,'i',d.od&&P_(d.od)?kol(P_(d.od)):'#ffe95c')}
    if(latwo&&q>.18&&q<1){const a=ogr((q-.18)*3,0,1),r=U.r*(1.5-.45*q);X.globalAlpha=a*.85;X.strokeStyle='#fff';X.lineWidth=4*U.sk;X.setLineDash([9*U.sk,7*U.sk]);X.lineDashOffset=-n*.03;X.beginPath();X.ellipse(px(x1),U.py-U.ph*.5,r,r*.42,0,0,7);X.stroke();X.setLineDash([]);X.globalAlpha=1; // tu spadnie bomba
      const o=ja&&S.odbicie(x1,p.x,szer(p));if(o&&q>.35){const i=S.bramkaDla(S.zloz(o.xr),p.bramki.length||1);X.save();X.globalAlpha=.75;kropki({k:'gora',x0:x1,xr:o.xr},.10);X.restore();G.cel2=i}} // a tędy poleci, jeśli paletka zostanie na miejscu
    if(ja&&t>=d.t1&&!l.zgl)trafila(l)}
  rysBonusy(p,t);
  for(const l of gora){const g=l.gora,q=(t-g.t0)/(g.t1-g.t0);kropki(g,ogr(q+.12,0,.98));g.turbo?ogon(g,t,'#ff3b1f',0,1.7):ogon(g,t,kol(p))}
  for(const l of dol){const d=l.dol;if(!d)continue;ogon(d,Math.min(t,d.t1),d.turbo?'#ff3b1f':d.zimno?'#8fe6ff':d.od&&P_(d.od)?kol(P_(d.od)):'#ff9a3d',l.dxm,d.turbo?1.7:1)}
  if(p.bramki.length)rysBramki(p,n);
  obce.forEach(znaczek);
  for(const l of dol){const d=l.dol;if(!d)continue;let q=(t-d.t0)/(d.t1-d.t0),m=S.gdzie(d,Math.min(t,d.t1)),y=m.y,s=ogr(.45+q*5,.45,1),a=1;if(q>1){y=1+(q-1)*1.0;a=ogr(1-(q-1)*4,0,1)}const zb=pas_(d,t);if(zb!==l.zb){if(l.zb!=null)dz('banda');l.zb=zb}if(l.dxm&&q>.3&&q<1){X.save();X.globalAlpha=.75*l.mg;X.strokeStyle='#ff4b5c';X.lineWidth=4*U.sk;X.lineCap='round';X.setLineDash([3*U.sk,10*U.sk]);X.lineDashOffset=n*.06;X.beginPath();X.moveTo(px(m.x+l.dxm*skret(q)),py_(y));X.lineTo(px(p.x),U.py-U.ph*1.3);X.stroke();X.restore()}X.globalAlpha=a;bombka(px(m.x+(l.dxm||0)*skret(q)),py_(y),s*(1+.03*Math.sin(n*.02+l.seed)),Math.sin(n*.007+l.seed)*.16,l.kopia?'b_kopia':'b_oj',d.turbo?'#ff5a00':d.zimno?'#8fe6ff':null);X.globalAlpha=1}
  if(zyje(p)||G.stan!=='gra')rysPaletka(p,n);
  for(const l of gora){const g=l.gora;if(!g)continue;const q=(t-g.t0)/(g.t1-g.t0),m=S.gdzie(g,t),k=l.blad?Math.exp(-(n-l.blad)/90):0,s=ogr((1-q)*5+.35,.35,1),zb=pas_(g,t);if(zb!==l.zb2){if(l.zb2!=null)dz('banda');l.zb2=zb}bombka(px(m.x+(l.dx||0)*k),py_(ogr(m.y+(l.dy||0)*k,0,1.1)),s,Math.sin(n*.012+l.seed)*.22,l.kopia?'b_kopia':'b_oj',g.turbo?'#ff5a00':null)}
  if(ja&&zyje(p)&&!R.classList.contains('kibic'))rysPas(p,n);
  czastki(dt);napisy=napisy.filter(o=>o.typ==='bum'?chmura(o,n):bonNap(o,n));
  if(G.stan==='koniec'){const w=P_(G.wyg),e=ogr((n-G.kon)/300,0,1),i=w&&O[`g_${w.zw}_rad`],s=U.bw*.52*e;if(w){X.fillStyle='rgba(6,30,70,'+.35*e+')';X.fillRect(-20,-20,vw+40,vh+40);czastki(0);if(jest(i))X.drawImage(i,vw/2-s/2,vh*.44-s/2+Math.sin(n*.006)*6,s,s);tekst(G.wyg===G.ja?'Wygrywasz!':w.name+' wygrywa!',vw/2,vh*.44+U.bw*.36,42*U.sk*e+1,'#ffe95c')}}
  const cze=G.stan==='gra'&&lista.length&&lista.every(l=>l.stoi),b=cze&&Object.values(G.P).find(q=>q.on===false&&zyje(q)),tx=!N.ws&&G.rodzaj==='online'?'Wracam do gry…':b?'Czekamy na: '+b.name:'';if(Q('#boCz').textContent!==tx)Q('#boCz').textContent=tx;
}
const pas_=(l,t)=>Math.floor((l.x0+(l.xr-l.x0)*ogr((t-l.t0)/(l.t1-l.t0),0,1)-PR)/(1-2*PR)); // numer „odbicia” od bandy
/* ---------- przykład przed startem i odliczanie ---------- */
function pokaz(t){ // ręka przesuwa paletkę, bomba odbija się od prawej strony i leci do ostatniej bramki
  const p=P_(czyja),n=p.bramki.length||1,x1=.40,k=poziomG(p).szer,cx=n===1?.70:(n-.5)/n,rel=ogr((cx-x1)/S.SILA,-.9,.9),pp=x1-rel*S.polowa(k),l=G.dem||(G.dem={});const T0=350,T1=2550,T2=3500;
  if(!l.mam){l.mam=1;l.seed=1;l.dol={k:'dol',id:'demo',kto:czyja,od:p.bramki[0],we:n===1?0:0,x0:n===1?.45:.5/n,xr:x1,t0:G.od+T0+300,t1:G.od+T1,nr:0};l.zgl=true;G.loty.demo=l}
  const q=ogr((t-G.od-700)/1300,0,1),e=q*q*(3-2*q);p.x=.72+(pp-.72)*e;cel=p.x;
  if(t>=G.od+T1&&!l.byl){l.byl=1;l.dol=null;l.gora={k:'gora',id:'demo',kto:czyja,i:n-1,x0:x1,xr:x1+rel*S.SILA,t0:G.od+T1,t1:G.od+T2};odbicieTu(x1,l.gora,p)}
  return t-G.od<T2+900}
function rysPokaz(t){const p=P_(czyja),n=perf();palec(px(p.x)+8,U.dol-U.pas*.52,Math.min(1,U.pas/118));if(t>G.od+3500&&t<G.od+5400){const z=ogr((t-G.od-3500)/220,0,1);X.save();X.translate(vw/2,(U.pt+U.py)/2);X.scale(z,z);kolo(0,0,U.bw*.17,'#35b04c');X.strokeStyle='#fff';X.lineWidth=U.bw*.05;X.lineCap=X.lineJoin='round';X.beginPath();X.moveTo(-U.bw*.075,0);X.lineTo(-U.bw*.02,U.bw*.055);X.lineTo(U.bw*.08,-U.bw*.055);X.stroke();X.restore()}}
function odliczaj(t){const s=Math.ceil((3000-(t-G.od))/1000),k=s>3?3:s,e=Q('#boN');if(k!==nLicz){nLicz=k;e.textContent=k>0?k:'Start!';e.className=k>0?'':'st';void e.offsetWidth;e.classList.add('on');dz(k>0?'licz':'start');if(k<=0)setTimeout(()=>{if(e.classList.contains('st'))e.className=''},700)}}
/* ---------- pętla ---------- */
function petla(t0){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t0-ost)/1000||0);ost=t0;if(!G||!U)return;if(G.rodzaj==='boty'&&!stoi)vt+=dt*1000;const t=teraz();
  if(G.stan==='pokaz'){pokaz(t);if(G.rodzaj==='boty'&&t-G.od>5600)doOdliczania()}else if(G.stan==='odlicz'){odliczaj(t);moje(dt);if(G.rodzaj==='boty'&&t-G.od>=3300)graj()}else if(G.stan==='gra'){moje(dt);if(G.sil&&!stoi)G.sil.krok()}
  rysuj(dt);if(G&&G.stan==='pokaz')rysPokaz(t)}
/* ---------- przebieg meczu ---------- */
function nowyMecz(o){ // o: {rodzaj, ja, gracze:[{id,name,zw}], tryb, bonusy}
  milcz();G={rodzaj:o.rodzaj,ja:o.ja,P:{},L:o.gracze.map(p=>p.id),loty:{},bon:[],zap:{},cela:-1,tryb:o.tryb,bonusy:o.bonusy,sil:null,stan:'',od:0,wyg:null,rank:null,dem:null};for(const p of o.gracze)G.P[p.id]={...p,serca:S.SERCA,odb:0,bramki:[],ef:{},szr:0,x:.5,xc:.5,ochr:0,on:true,out:false};
  czyja=o.gracze.some(p=>p.id===o.ja)?o.ja:o.gracze[0].id;cel=.5;palX=null;wysX=-1;cz=[];napisy=[];trz=brysk=0;nLicz=-1;stoi=false;const i=G.L.indexOf(czyja);G.P[czyja].bramki=[...G.L.slice(i+1),...G.L.slice(0,i)].slice(0,3);
  wczytaj();wczytajZw(o.gracze.map(p=>p.zw));okno('');R.classList.add('gra');R.classList.remove('kibic');R.classList.toggle('boty',o.rodzaj==='boty');R.style.setProperty('--k',kol(G.P[czyja]));naglowek();uklad();czuwaj(true);if(!raf)raf=requestAnimationFrame(petla)}
function naglowek(){const p=P_(G.ja)||P_(czyja);Q('#boJa img').src=`${IMG}g_${p.zw}_rad.webp`;Q('#boJa b').textContent=p.name;Q('#boJa').style.setProperty('--k',kol(p));Q('#boS').innerHTML=ik.serce.repeat(3);serca(true)}
function serca(cicho_){const p=P_(G.ja),n=p?p.serca:0;Q('#boS').setAttribute('aria-label','Serca: '+n);[...Q('#boS').children].forEach((e,i)=>{e.classList.toggle('nie',i>=n)})}
function doPokazu(od){G.stan='pokaz';G.od=od;R.classList.add('pokaz');mow('przyklad')}
function doOdliczania(od){R.classList.remove('pokaz');milcz();G.loty={};G.dem=null;G.stan='odlicz';G.od=od==null?teraz():od;nLicz=-1;cel=palX==null?.5:cel}
function graj(){G.stan='gra';G.od=teraz();G.sil=S.silnik({gracze:G.L.map(id=>({id,bot:id!==G.ja,wiek:G.P[id].wiek})),tryb:G.tryb,bonusy:G.bonusy,teraz:()=>vt,zapas:60,emit:l=>l.forEach(zdarz)});G.sil.start()}
const IMI=['Leon','Maja','Kuba','Zosia','Franek','Hania','Antek','Ola'];
function zBotami(){lsSet('wypatrz.bomba.boty',ile);lsSet('wypatrz.bomba.tryb',tryb);lsSet('wypatrz.bomba.bonusy',bonusy);closeOnline();closeMemo();closeQz();closeKal();rozlacz();au();dz('klik');const inne=ZWK.filter(z=>z!==zw),ja=mName()||'Ty',im=IMI.filter(n=>n!==ja);
  nowyMecz({rodzaj:'boty',ja:'ja',gracze:[{id:'ja',name:ja,zw,wiek:tryb==='latwy'&&typeof latGracza!=='undefined'&&grupaWieku(latGracza)==='maly'?'maly':''},...Array.from({length:ile},(_,i)=>({id:'b'+i,name:im[i],zw:['mis','panda','zaba','krolik','kot','pingwin','jez','lis'].filter(z=>z!==zw)[i]}))],tryb,bonusy});vt=1000;['przyklad','serce','odpadl','wygrana','koniec'].forEach(n=>nagr(n).catch(()=>{}));if(byloPokaz)doOdliczania();else{byloPokaz=true;doPokazu(teraz())}}
/* ---------- kibicowanie ---------- */
function odpadlem(){mow('odpadl');setTimeout(()=>{if(!G||G.stan!=='gra')return;R.classList.add('kibic');Q('#boKi').classList.toggle('boty',G.rodzaj==='boty');Q('#boKt').textContent=G.rodzaj==='boty'?'Od nowa':'Zmień';nastepny()},1250)}
function nastepny(){if(!G)return;const z=G.L.filter(id=>zyje(P_(id))&&P_(id).on!==false&&id!==G.ja);if(!z.length)return;const i=G.L.indexOf(czyja),k=[...G.L.slice(i+1),...G.L.slice(0,i+1)].find(id=>z.includes(id));if(P_(G.ja)&&zyje(P_(G.ja)))return;czyja=k;const p=P_(k);p.x=p.xc==null?.5:p.xc;Q('#boKi b').textContent=p.name;for(const l of Object.values(G.loty)){l.wyl=l.zap=true}}
function brawo(id){const p=P_(id);if(!p||!G)return;if(id===czyja){sypnij(vw/2,U.py-U.ph*2,9,230*U.sk,'s')}else{const i=P_(czyja).bramki.indexOf(id);if(i>=0)sypnij(srodekBramki(P_(czyja),i),U.gy,6,150*U.sk,'s')}dz('brawo')}
/* ---------- wyniki ---------- */
function wynik(r){
  if(!G)return;G.stan='wynik';R.classList.remove('gra','kibic','pokaz');Q('#boN').className='';Q('#boCz').textContent='';czuwaj(false);const j=r.find(p=>p.id===G.ja),wy=j&&j.m===1,on=G.rodzaj==='online',gosp=on&&N.room&&N.room.host===N.you,odm=k=>k===1?'odbicie':k%10>1&&k%10<5&&(k%100<12||k%100>14)?'odbicia':'odbić';
  Q('#boR h2').textContent=wy?'Wygrywasz!':r[0]?r[0].name+' wygrywa!':'Koniec meczu';const pod=[r[1],r[0],r[2]],med=['srebro','zloto','braz'];
  Q('#boPd').innerHTML=pod.map((p,i)=>p?`<div class="p${[2,1,3][i]}"><img src="${IMG}g_${p.zw}_${p.m===1?'rad':'rad'}.webp" alt=""><small>${p.id===G.ja?'Ty':esc(p.name)}</small><i class="${med[i]}">${p.m}</i></div>`:'<div></div>').join('');
  Q('#boRk').innerHTML=r.map(p=>`<div class="wor m${p.m}${p.id===G.ja?' ja':''}"><i>${p.m}</i><img src="${IMG}g_${p.zw}_rad.webp" alt=""><span>${esc(p.name)}</span><b>${p.odb} ${odm(p.odb)}</b></div>`).join('');
  let pk=0;if(on&&j&&typeof STATS!=='undefined'&&'bomPts' in STATS){pk=Math.min(20,Math.floor(j.odb/2))+(j.m===1?10:j.m===2&&r.length>2?5:0);if(pk){STATS.bomPts+=pk;commit()}}Q('#boPk').innerHTML=pk?`<span>Do rankingu: +${pk} pkt</span>`:'';
  Q('#boRe').style.display=!on||gosp?'':'none';Q('#boRp').style.display=on&&!gosp?'none':'';Q('#boRp').textContent=on?'Wróć do pokoju':'Zmień ustawienia';Q('#boRm').textContent=on&&!gosp?'Czekamy, aż gospodarz zacznie rewanż.':'';okno('#boR');mow(wy?'wygrana':'koniec')}
/* ---------- połączenie ---------- */
document.addEventListener('wiek',e=>wyslij(e.detail));
function wejdz(kod){if(!R.classList.contains('on'))otworz();if(kod){const dalej=()=>graczem(kod);if(mName())dalej();else openProf(dalej)}}
function graczem(kod){okno('#boO');Q('#boKo').value=kod||'';Q('#boO .woj button').disabled=(kod||'').length!==4;Q('#boE').textContent=''}
function wPokoju(kod){lsSet('wypatrz.name',mName());closeOnline();closeMemo();closeQz();closeKal();rozlacz();G=null;au();dz('klik');['przyklad','serce','odpadl','wygrana','koniec'].forEach(n=>nagr(n).catch(()=>{}));wczytaj();N.on=true;N.code=kod;N.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');N.rtt=1e9;Q('#boE').textContent='Łączę…';czuwaj(true);polacz()}
function polacz(){
  let w;try{w=new WebSocket(wsUrl())}catch(e){zgubiony();return}N.ws=w;
  w.onopen=()=>{clearInterval(N.hb);let i=0;const ping=()=>wyslij({t:'bom:czas',c:perf(),...(N.rtt<1e8&&{r:Math.round(N.ost)})});N.hb=setInterval(()=>{if(i++<6||i%16===0)ping()},250);ping();const ja={name:mName(),av:avSel,lat:mLat(),zw,key:N.key};wyslij(N.code?{t:'bom:join',code:N.code,...ja}:{t:'bom:create',...ja})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(N.ws===w)wiad(m)};w.onerror=()=>{};w.onclose=()=>{if(N.ws===w)zgubiony()}}
function zgubiony(){clearInterval(N.hb);N.ws=null;if(!N.on)return;if(N.room&&N.tries<14){N.tries++;setTimeout(()=>{if(N.on&&!N.ws)polacz()},Math.min(3000,250*N.tries));return}const byl=N.room;rozlacz();G=null;R.classList.remove('gra','kibic','pokaz');okno('#boO');Q('#boE').textContent=byl?'Połączenie z grą zostało przerwane.':'Nie udało się połączyć. Spróbuj za chwilę.'}
function rozlacz(){const w=N.ws;clearInterval(N.hb);milcz();Object.assign(N,{ws:null,on:false,room:null,you:null,tries:0,code:'',off:0});if(w){try{w.send(JSON.stringify({t:'bom:leave'}))}catch(e){}try{w.close()}catch(e){}}}
D.addEventListener('visibilitychange',()=>{if(!R.classList.contains('on'))return;const w=D.visibilityState==='visible';if(N.on){if(w){czuwaj(true);N.rtt=1e8;for(let i=0;i<4;i++)setTimeout(()=>wyslij({t:'bom:czas',c:perf()}),i*150);if(!N.ws){N.tries=0;polacz()}}if(G&&G.stan==='gra')wyslij({t:'bom:ukryty',on:!w})}else if(!w&&G&&G.rodzaj==='boty'&&R.classList.contains('gra')&&G.stan==='gra')przerwa()});
function wiad(m){
  switch(m.t){
    case 'bom:czas':{const n=perf(),r=n-m.c;N.ost=N.ost*.6+r*.4;N.rtt+=2;if(r<=N.rtt){N.rtt=r;N.off=m.s-(m.c+r/2)}break}
    case 'bom:err':if(N.room&&!m.brak){Q('#boMs').textContent=m.msg;Q('#boRm').textContent=m.msg}else{rozlacz();G=null;R.classList.remove('gra','kibic','pokaz');okno('#boO');Q('#boE').textContent=m.msg}break;
    case 'bom:room':{const st=N.room&&N.room.state,mc=N.room&&N.room.mecz;N.room=m;N.you=m.you;N.code=m.code;N.tries=0;if(N.rtt>=1e8)N.off=m.teraz-perf();
      if(m.state==='lobby'){if(G){G=null;R.classList.remove('gra','kibic','pokaz')}if(st!=='lobby')okno('#boP');pokoj();break}
      const gr=m.players.filter(p=>p.gra);
      if((m.state==='pokaz'||m.state==='odlicz'||m.state==='gra')&&(!G||G.rodzaj!=='online'||mc!==m.mecz)){nowyMecz({rodzaj:'online',ja:m.you,gracze:gr.map(p=>({id:p.id,name:p.name,zw:p.zw,wiek:p.wiek})),tryb:m.tryb,bonusy:m.bonusy})}
      if(m.state==='pokaz'&&G.stan!=='pokaz')doPokazu(m.od);if(m.state==='odlicz'&&G.stan!=='odlicz')doOdliczania(m.od);if(m.state==='gra'&&G.stan!=='gra'&&G.stan!=='koniec'){R.classList.remove('pokaz');G.loty={};G.dem=null;G.stan='gra';if(nLicz>0)odliczaj(m.od+3300)}
      if(m.state==='wynik'){if(!G||G.stan!=='wynik'){if(!G)nowyMecz({rodzaj:'online',ja:m.you,gracze:m.wynik.map(p=>({id:p.id,name:p.name,zw:p.zw})),tryb:m.tryb,bonusy:m.bonusy});wynik(m.wynik)}else{const g=m.host===m.you;Q('#boRe').style.display=Q('#boRp').style.display=g?'':'none';Q('#boRm').textContent=m.players.length<2?'Zostałeś sam w pokoju. Zaproś kogoś, żeby zagrać rewanż.':g?'':'Czekamy, aż gospodarz zacznie rewanż.'}}
      break}
    case 'bom:stan':{if(!G)break;G.loty={};G.bon=m.bon.map(b=>({...b}));for(const q of m.gracze){const p=P_(q.id);if(p)Object.assign(p,{serca:q.serca,odb:q.odb,bramki:q.bramki.length?q.bramki:p.bramki,ef:q.ef,ochr:q.ochr,on:q.on,out:q.out,xc:q.x})}m.loty.forEach(zdarz);serca(true);const j=P_(G.ja);if(G.stan==='gra'&&j&&!zyje(j)&&!R.classList.contains('kibic')){R.classList.add('kibic');nastepny()}break}
    case 'bom:z':if(G)m.l.forEach(zdarz);break;
    case 'bom:pal':{const p=P_(m.kto);if(p)p.xc=m.x;break}
    case 'bom:brawo':brawo(m.kto);break;
  }
}
function pokoj(){
  const r=N.room,g=r.host===N.you,ja=r.players.find(p=>p.id===N.you),on=r.players.filter(p=>p.on),got=on.every(p=>p.got);if(!ja)return;Q('#boKod').textContent=r.code;const u=adres();if(Q('#boQr').dataset.u!==u){Q('#boQr').dataset.u=u;try{Q('#boQr').innerHTML=QR.svg(u)}catch(e){Q('#boQr').innerHTML=''}}
  Q('#boPl').innerHTML=r.players.map(p=>`<div class="wop${p.on?'':' off'}${p.got?' got':''}${p.id===N.you?' ja':''}" style="--k:${ZW[p.zw][1]}"><img src="${IMG}g_${p.zw}_rad.webp" alt=""><span>${esc(p.name)}</span>${wiekEt(p,p.id===N.you)}<i>${p.got?ik.ok:''}</i></div>`).join('')+wiekPrz(r,g,'Młodszym bomby lecą wolniej i mają szerszą paletkę');zw=ja.zw;
  R.querySelectorAll('[data-gdzie=pokoj]').forEach(b=>{const z=b.dataset.zw,kto=r.players.find(p=>p.zw===z);b.classList.toggle('on',ja.zw===z);b.disabled=!!kto&&kto!==ja});
  const O_=Q('#boOp');O_.classList.toggle('patrz',!g);O_.querySelectorAll('[data-tryb]').forEach(b=>{b.classList.toggle('on',b.dataset.tryb===r.tryb);b.disabled=!g});O_.querySelector('.boop').style.display=r.rowno&&r.players.every(p=>p.gr)?'none':'';const c=O_.querySelector('.bobo');c.checked=r.bonusy;c.disabled=!g;
  Q('#boGo').classList.toggle('juz',ja.got);Q('#boGo span').textContent=ja.got?'Czekam na innych':'Gotowe!';Q('#boSt').style.display=g&&ja.got?'':'none';Q('#boGo').style.display=g&&ja.got&&on.length>1&&got?'none':'';Q('#boSt').disabled=on.length<2||!got;
  Q('#boMs').textContent=on.length<2?'Zaproś kogoś kodem, linkiem albo kodem QR.':!ja.got?'Wybierz zwierzątko i naciśnij Gotowe!':!got?'Czekamy, aż wszyscy będą gotowi.':g?'Wszyscy gotowi. Naciśnij Start!':'Gospodarz zaraz zacznie.'}
const adres=()=>location.origin+location.pathname+'?room='+N.room.code+'&g=bom';
function link(){const u=adres(),ok=()=>{Q('#boLi').textContent='Link skopiowany ✓';setTimeout(()=>{Q('#boLi').textContent='Wyślij link'},1800)},recznie=()=>modal('Link do pokoju',`<p>Skopiuj i wyślij znajomym:</p><textarea rows="2" readonly onfocus="this.select()">${u}</textarea>`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Odbij bombę!',text:'Zagraj ze mną w „Odbij bombę!”. Kod pokoju: '+N.room.code,url:u}).catch(e=>{if(e.name!=='AbortError')recznie()});return}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,recznie);else recznie()}
/* ---------- sterowanie ---------- */
const doX=e=>{const r=C.getBoundingClientRect(),x=(e.clientX-r.left-U.x0)/U.bw;return S.paletka(.5+(x-.5)*1.12)}; // mały zapas, żeby przy krawędzi nie trzeba było sięgać za ekran
C.addEventListener('pointerdown',e=>{e.preventDefault();if(!U||!G)return;palX=e.pointerId;try{C.setPointerCapture(e.pointerId)}catch(_){}cel=doX(e)});
C.addEventListener('pointermove',e=>{if(!U||!G||!(palX===e.pointerId||e.pointerType==='mouse'))return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];cel=doX(l.length?l[l.length-1]:e)});
for(const k of['pointerup','pointercancel'])C.addEventListener(k,e=>{if(palX===e.pointerId)palX=null});
C.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});R.addEventListener('contextmenu',e=>e.preventDefault());
D.addEventListener('keydown',e=>{if(!R.classList.contains('gra')||!G)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){cel=S.paletka(cel+(e.key==='ArrowLeft'?-.09:.09));e.preventDefault()}else if(e.key==='Escape')przerwa()});
/* ---------- okna i przyciski ---------- */
function ustawienia(){Q('#boIl b').textContent=ile;const t=Q('#boT');t.querySelectorAll('[data-tryb]').forEach(b=>b.classList.toggle('on',b.dataset.tryb===tryb));t.querySelector('.bobo').checked=bonusy;R.querySelectorAll('[data-gdzie=ja]').forEach(b=>b.classList.toggle('on',b.dataset.zw===zw))}
function przerwa(){if(!G||G.stan==='koniec')return;if(G.rodzaj==='boty')stoi=true;Q('#boQm').textContent=G.rodzaj==='boty'?'Gra czeka na Ciebie.':'Inni grają dalej, więc wracaj szybko!';Q('#boDz').checked=!cicho();Q('#boWi').checked=wibracje;okno('#boQ')}
function koniecGry(){const on=N.on;rozlacz();G=null;stoi=false;R.classList.remove('gra','kibic','pokaz');Q('#boN').className='';czuwaj(false);ustawienia();okno(on?'#boO':'#boW');Q('#boE').textContent=''}
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.zw){if(d.gdzie==='pokoj')wyslij({t:'bom:zw',zw:d.zw});else{zw=d.zw;ustawienia()}lsSet('wypatrz.bomba.zw',d.zw);dz('klik');return}
  if(d.tryb){if(b.closest('#boOp'))wyslij({t:'bom:opcje',tryb:d.tryb});else{tryb=d.tryb;ustawienia()}dz('klik');return}
  switch(d.w){
    case 'zamknij':zamknij();break;case 'menu':milcz();okno('#boW');break;case 'zasady':mow('zasady',true);break;case 'bonusy':modal('Co robią bonusy?',`<p>Złap bańkę z bonusem paletką.</p><ul class="bolg">${S.BONUSY.map(k=>`<li><img src="${IMG}bo_${k}.webp" alt=""><span><b>${BON[k]}</b>${OPIS[k]}<small>${S.DLUGIE.includes(k)?`działa na ${S.ILEB} odbicia`:'działa raz'}</small></span></li>`).join('')}</ul>`);break;case 'boty':ustawienia();okno('#boT');break;case 'mniej':ile=Math.max(1,ile-1);ustawienia();dz('klik');break;case 'wiecej':ile=Math.min(7,ile+1);ustawienia();dz('klik');break;case 'startb':zBotami();break;
    case 'online':if(mName())graczem('');else openProf(()=>graczem(''));break;case 'nowy':wPokoju('');break;case 'link':link();break;case 'got':{const j=N.room&&N.room.players.find(p=>p.id===N.you);if(j)wyslij({t:'bom:got',on:!j.got});au();dz('klik');break}case 'start':wyslij({t:'bom:start'});break;
    case 'rewanz':if(G&&G.rodzaj==='boty')zBotami();else wyslij({t:'bom:rewanz'});break;case 'pokoj':if(G&&G.rodzaj==='boty'){G=null;okno('#boT')}else wyslij({t:'bom:lobby'});break;case 'wyjdz':koniecGry();break;
    case 'dalej':okno('');stoi=false;break;case 'kto':if(G&&G.rodzaj==='boty')zBotami();else nastepny();break;case 'brawo':if(G&&G.rodzaj==='boty')brawo(czyja);else wyslij({t:'bom:brawo',kto:czyja});break;case 'pomin':if(G&&G.rodzaj==='boty'&&G.stan==='pokaz')doOdliczania();break}});
R.addEventListener('change',e=>{const t=e.target;if(t.classList.contains('bobo')){if(t.closest('#boOp'))wyslij({t:'bom:opcje',bonusy:t.checked});else bonusy=t.checked}else if(t.id==='boWi'){wibracje=t.checked;lsSet('wypatrz.bomba.wibracje',wibracje);wibr(30)}else if(t.id==='boDz'){try{if(muted===t.checked)$('#mSnd').click()}catch(_){}}});
Q('#boO .woj').addEventListener('submit',e=>{e.preventDefault();const k=Q('#boKo').value.trim().toUpperCase();if(k.length===4)wPokoju(k)});
Q('#boKo').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');Q('#boO .woj button').disabled=e.target.value.length!==4});
Q('#boM').onclick=przerwa;let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on'))uklad()},80)});
function zamknij(){rozlacz();G=null;cancelAnimationFrame(raf);raf=0;R.classList.remove('on','gra','kibic','pokaz');okno('')}
function otworz(){R.classList.add('on');ustawienia();okno('#boW');wczytaj()}
return{otworz,wejdz,zamknij,get N(){return N},get G(){return G},get U(){return U},get zegar(){return teraz()},ustaw:x=>{cel=S.paletka(x)}};
})();
if(window.__bom!=null){mapa(true);Bomba.wejdz(window.__bom)} // link z zaproszeniem
