'use strict';
/* ---------- WYŚCIG ZWIERZAKÓW ----------
   Odpowiedzi rozpędzają zwierzaka: po dobrej przeskakuje kłodę i przyspiesza, po złej potyka się o nią i traci czas.
   Bieg liczy wyscig-silnik.js, pytania i nagrania są wspólne z Labiryntem (labirynt-pytania.js, audio/labirynt).
   Sam: trzy zwierzaki komputera. Na kilku telefonach: 2–6 dzieci, serwer rozsyła odpowiedzi (server/wyscig.js). */
window.Wyscig=(()=>{
const D=document,Q=s=>D.querySelector(s),S=window.WysSilnik,P=window.LabPytania,IMG='img/wyscig/',TAU=6.2832;
const ZW={lis:['Lisek','#12b5ad'],mis:['Miś','#f0343c'],panda:['Panda','#ff5fb0'],zaba:['Żabka','#8f4df0'],krolik:['Królik','#2b86ff'],kot:['Kotek','#f0a800'],pingwin:['Pingwin','#ff8a1c'],jez:['Jeżyk','#35b04c']},ZWK=S.ZW,KIM={lis:'liskiem',mis:'misiem',panda:'pandą',zaba:'żabką',krolik:'królikiem',kot:'kotkiem',pingwin:'pingwinem',jez:'jeżykiem'};
const glw=z=>`img/bomba/g_${z}_rad.webp`;
const ik={glos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/></svg>',
  menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/></svg>',
  ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  jab:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.500C9 4.500 3 6 3 12.500 3 17.500 6.500 22 9.300 22c1.200 0 1.700-.6 2.700-.6s1.500.6 2.700.6C17.500 22 21 17.500 21 12.500 21 6 15 4.500 12 7.500z" fill="#f0323c"/><path d="M12 7.500C12 5 12.500 3.500 14 2" fill="none" stroke="#7a4522" stroke-width="2" stroke-linecap="round"/><path d="M13 5c2-3 5-3 6-2.500C18.500 5 16 6.500 13 5z" fill="#3fae45"/></svg>',
  flaga:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2v20" stroke="#0b1a4a" stroke-width="2.600" stroke-linecap="round"/><path d="M6 3h15v11H6z" fill="#fff" stroke="#0b1a4a" stroke-width="1.600"/><path d="M6 3h5v3.700H6zM16 3h5v3.700h-5zM11 6.700h5v3.700h-5zM6 10.400h5V14H6zM16 10.400h5V14h-5z" fill="#0b1a4a"/></svg>'};
const kul=(...k)=>`<i class="wyku">${k.map(c=>`<u style="background:${c}"></u>`).join('')}</i>`;
const TIK={mix:'<b class="wygl">?!</b>',kolory:kul('#f0323c','#ffd21f','#2b7fff'),ksztalty:'<svg viewBox="0 0 60 34" aria-hidden="true"><circle cx="12" cy="19" r="10" fill="#2b7fff"/><path d="M34 7l11 21H23z" fill="#ff8a1c"/><rect x="42" y="11" width="16" height="16" rx="2" fill="#34b944"/></svg>',liczenie:`<i class="wyku">${ik.jab.repeat(3)}</i>`,litery:'<b class="wygl">A B</b>',gloski:'<b class="wygl">M…</b>',dodawanie:'<b class="wygl">2+3</b>',mnozenie:'<b class="wygl">6×7</b>',ortografia:'<b class="wygl">ó/u</b>',angielski:'<b class="wygl">dog</b>',dzialania:'<b class="wygl">17×6</b>',stolice:'<b class="wygl">Oslo</b>',pisownia:'<b class="wygl">rz/ż</b>',wiedza:'<b class="wygl">1410</b>'};
const X_=w=>`<button type="button" class="wyz" data-w="${w}" aria-label="Zamknij">×</button>`,wyb=g=>`<div class="wywi" role="group" aria-label="Wiek">${Object.entries(P.WIEK).map(([k,w])=>`<button type="button" class="w-${k}" data-wiek="${k}" data-g="${g}">${w.n}</button>`).join('')}</div><div class="wyte" data-g="${g}" role="group" aria-label="Temat"></div>`;
const siatka=(kl,w)=>`<div class="wyzw ${kl}" role="group" aria-label="Twój zwierzak">${ZWK.map(z=>`<button type="button" data-zw="${z}" data-gdzie="${w}" aria-label="${ZW[z][0]}" style="--k:${ZW[z][1]}"><img src="${glw(z)}" alt=""></button>`).join('')}</div>`;
D.body.insertAdjacentHTML('beforeend',`<section id="wys" aria-label="Wyścig zwierzaków"><canvas id="wyC"></canvas>
 <div id="wyH"><div id="wyM" aria-label="Miejsce"><b>1</b></div><div id="wyT"><span></span>${ik.flaga}</div><button type="button" id="wyS" aria-label="Przerwa">${ik.menu}</button></div>
 <div id="wyN" role="status"></div><div id="wyNa" role="status"></div>
 <div id="wyD"><button type="button" id="wyPy" data-w="powtorz"><i>${ik.glos}</i><b></b></button><div id="wyO">${[0,1,2].map(i=>`<button type="button" data-i="${i}"><canvas></canvas></button>`).join('')}</div></div>
 <div class="wys" id="wyW"><div class="kar">${X_('zamknij')}<h2>Wyścig zwierzaków</h2><p>Dobra odpowiedź: zwierzak przyspiesza. Zła: potyka się i traci czas!</p>${siatka('','ja')}${wyb('ja')}<button type="button" class="wyg" data-w="graj">Ścigamy się!</button><div class="wy2"><button type="button" class="wyj" data-w="online">Z innymi<small>na kilku telefonach</small></button><button type="button" class="wyj" data-w="zasady">${ik.glos}Zasady</button></div></div></div>
 <div class="wys" id="wyK"><div class="kar">${X_('menu')}<h2>Wyścig z innymi</h2><p>Każde dziecko na swoim telefonie, od 2 do 6. Wolne tory zajmą zwierzaki komputera.</p><button type="button" class="wyg" data-w="nowy">Załóż pokój</button><p class="wolub">albo dołącz do znajomych</p><form class="woj"><input id="wyKo" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters" spellcheck="false"><button disabled>Dołącz</button></form><p class="woe" id="wyE" role="alert"></p></div></div>
 <div class="wys" id="wyP"><div class="kar">${X_('wyjdz')}<div id="wyKq"><div><p class="wok">Kod pokoju</p><div id="wyKod"></div><button type="button" class="wyj" data-w="link" id="wyLi">Wyślij link</button></div><div id="wyQr"></div></div><div id="wyPl"></div>${siatka('ma','pokoj')}<div id="wyOp">${wyb('pokoj')}</div><p id="wyMs"></p><button type="button" class="wyg" data-w="start" id="wySt">Start</button></div></div>
 <div class="wys" id="wyR"><div class="kar"><h2></h2><div id="wyPd"></div><div id="wyRk"></div><p id="wyPk"></p><p id="wyRm"></p><button type="button" class="wyg" data-w="dalej" id="wyDa">Jeszcze raz</button><button type="button" class="wyj" data-w="zmien" id="wyZm">Zmień pytania</button><button type="button" class="wyj" data-w="wyjdz">Wyjdź</button></div></div>
 <div class="wys" id="wyQ"><div class="kar"><h2>Przerwa</h2><button type="button" class="wyg zie" data-w="wroc">${ik.ok}Biegnę dalej</button><label class="wysw"><b>Dźwięki i głos</b><input type="checkbox" id="wyDz"><span></span></label><button type="button" class="wyj" data-w="wyjdz">Wyjdź z wyścigu</button></div></div></section>`);
const R=Q('#wys'),C=Q('#wyC'),X=C.getContext('2d'),okno=id=>D.querySelectorAll('#wys .wys').forEach(e=>e.classList.toggle('on','#'+e.id===id)),okna=()=>!!Q('#wys .wys.on');
/* ---------- grafika ---------- */
const O={};function obr(n,src){if(!O[n]){O[n]=new Image();O[n].src=src||IMG+n+'.webp'}return O[n]}const jest=i=>i&&i.complete&&i.naturalWidth>0;
function wczytaj(){for(const n of['kloda','meta'])obr(n);obr('plot','img/kroliki/plot.webp');for(const i of[1,2,3])obr('ch'+i,`img/wieza/chmura${i}.webp`);for(const n of['kwiaty','grzyby','pien'])obr('o_'+n,`img/labirynt/o_${n}.webp`)}
const wczytajZw=l=>{for(const z of ZWK)obr('g_'+z,glw(z));for(const z of l)obr('z_'+z)};
/* ---------- stan ---------- */
const N={ws:null,on:false,room:null,you:null,key:'',code:'',hb:0,tries:0,off:0,rtt:1e9};
let G=null,zw=lsGet('wypatrz.wys.zw','')||'lis',wiek=lsGet('wypatrz.wys.wiek','')||'maly',temat=lsGet('wypatrz.wys.temat','')||'mix';if(!ZW[zw])zw='lis';if(!P.WIEK[wiek])wiek='maly';if(temat!=='mix'&&!P.WIEK[wiek].t.includes(temat))temat='mix';
let vw=0,vh=0,dpr=1,raf=0,ost=0,U=null,tor=null,plot=null,cz=[],nap=[],trz=0;
const ogr=(x,a,b)=>x<a?a:x>b?b:x,los1=l=>l[Math.floor(Math.random()*l.length)],perf=()=>performance.now(),wyslij=o=>{try{if(N.ws&&N.ws.readyState===1)N.ws.send(JSON.stringify(o))}catch(e){}};
const teraz=()=>!G?0:G.net?perf()+N.off-G.od:G.t;
/* ---------- dźwięk ---------- */
let A=null,bufor={},mowa=null,kolej=0,szum=null;const cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
function au(){try{A=A||new (window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume()}catch(e){}return A}
function ton(f,d,o,g,ty,f2){const t=A.currentTime+(o||0),s=A.createOscillator(),q=A.createGain();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(g||.12,t+.012);q.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(A.destination);s.start(t);s.stop(t+d+.03)}
function dmuch(d,g,f1,f2,o,ty){if(!szum){szum=A.createBuffer(1,A.sampleRate,A.sampleRate);const b=szum.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}const t=A.currentTime+(o||0),s=A.createBufferSource(),q=A.createGain(),f=A.createBiquadFilter();s.buffer=szum;s.loop=true;f.type=ty||'bandpass';f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(g,t+d*.2);q.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(q);q.connect(A.destination);s.start(t);s.stop(t+d+.03)}
function dz(k,v){if(cicho()||!au())return;try{
  if(k==='tup')dmuch(.05,.035,v?700:520,300,0,'lowpass');else if(k==='klik')ton(440,.07,0,.07,'sine',560);
  else if(k==='dobrze'){ton(523+(v||0)*60,.10,0,.10);ton(784+(v||0)*60,.16,.08,.11);dmuch(.32,.06,500,2400)}
  else if(k==='turbo'){[523,659,784,1047].forEach((f,i)=>ton(f,.14,i*.06,.10));dmuch(.7,.10,400,3800,.05)}
  else if(k==='bec'){ton(300,.16,.08,.12,'square',120);dmuch(.18,.20,500,120,.34,'lowpass');ton(150,.22,.34,.20,'sine',60);[880,740,620].forEach((f,i)=>ton(f,.12,.62+i*.13,.05,'sine'))}
  else if(k==='pik')ton(440,.16,0,.14,'square');else if(k==='start')ton(880,.42,0,.15,'square');
  else if(k==='meta')[523,659,784,1047,784,1047,1319].forEach((f,i)=>ton(f,.28,i*.12,.13));
  else if(k==='brawa')for(let i=0;i<26;i++)dmuch(.045,.05+Math.random()*.05,900+Math.random()*1500,700,Math.random()*1.7)}catch(e){}}
const wibr=v=>{if(navigator.vibrate&&!cicho())try{navigator.vibrate(v)}catch(e){}};
const WLASNE=['zasady','gotowi','start','ups1','ups2','ups3','m1','m2','m3','m4','turbo',...ZWK.map(z=>'ty_'+z)];
const nagr=n=>bufor[n]||(bufor[n]=fetch(WLASNE.includes(n)?`audio/wyscig/${n}.mp3`:`audio/labirynt/${P.plik(n)}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,zl)=>au().decodeAudioData(b,ok,zl))).catch(e=>{delete bufor[n];throw e}));
function milcz(){kolej++;if(mowa){try{mowa.stop()}catch(e){}mowa=null}R.classList.remove('mowi')}
async function mow(l,sila){milcz();if((cicho()&&!sila)||!au())return;const t=kolej,b=l.map(n=>nagr(n).catch(()=>null));for(const p of b){const x=await p;if(t!==kolej)return;if(!x)continue;await new Promise(ok=>{const s=A.createBufferSource();s.buffer=x;s.connect(A.destination);s.onended=ok;mowa=s;R.classList.add('mowi');s.start()});if(t!==kolej)return}mowa=null;R.classList.remove('mowi')}
let blok=null;async function czuwaj(on){try{if(!on){if(blok){blok.release().catch(()=>{});blok=null}return}if(navigator.wakeLock&&!blok){blok=await navigator.wakeLock.request('screen');blok.addEventListener('release',()=>{blok=null})}}catch(e){}}
/* ---------- układ ---------- */
function uklad(){
  vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,Math.sqrt(3e6/(vw*vh))));C.width=Math.round(vw*dpr);C.height=Math.round(vh*dpr);if(!G)return;
  const poz=vw>vh&&vh<560,b=poz?Math.min(92,vh*.25):Math.min((vw-44)/3,150,vh*.20);R.style.setProperty('--b',Math.round(b)+'px');R.classList.toggle('poz',poz);
  const pan=Q('#wyD').offsetHeight||b+86,sh=vh-pan+14,n=G.tory.length,th=ogr(sh*(poz?.56:.50),110,380),h=th/n,s=Math.min(h*(n>4?.72:.60),sh*.088,vw*.125,52);
  U={b,sh,n,h,s,yt:sh-th-Math.min(24,sh*.05),th,m:s*1.52,poz};U.fh=ogr(sh*.30,70,210);tor=plot=null;kafelki()}
/* tor: jeden kawałek rysowany raz i powtarzany */
function rysTor(){
  const w=Math.round(U.m*8),z=Math.min(dpr,2),c=D.createElement('canvas'),H=U.sh-U.yt+U.h*.5+30;c.width=Math.round(w*z);c.height=Math.ceil(H*z);const x=c.getContext('2d'),l=S.losy(5);x.scale(c.width/w,z);const g0=U.h*.42;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#58bd3c');g.addColorStop(1,'#7ed851');x.fillStyle=g;x.fillRect(0,0,w,H);const kepka=(X0,Y0,r,k)=>{x.fillStyle=k;x.beginPath();x.moveTo(X0-r,Y0);x.quadraticCurveTo(X0-r*.3,Y0-r*2.4,X0+r*.2,Y0-r*2.9);x.quadraticCurveTo(X0+r*.5,Y0-r,X0+r,Y0);x.fill()};
  const trawa=(y0,y1,n)=>{for(let i=0;i<n;i++){const y=y0+(y1-y0)*Math.sqrt(l());kepka(6+l()*(w-12),y,1.8+l()*2.2,['#4aa62f','#8fe05c','#3d9a2a','#a4ec70'][i%4])}};trawa(4,g0+6,w*.5);
  const y=g0,h=U.th;x.fillStyle='rgba(60,40,0,.25)';x.fillRect(0,y-3,w,h+9);x.fillStyle='#f3d594';x.fillRect(0,y,w,h);
  for(let i=0;i<U.n;i++)if(i%2){x.fillStyle='rgba(214,160,84,.20)';x.fillRect(0,y+i*U.h,w,U.h)}
  for(let i=0;i<w*h/70;i++){x.fillStyle=['#e3bd77','#fff0c9','#d6a85f','#fbe6b4'][i%4];const r=.7+l()*1.7;x.beginPath();x.ellipse(l()*w,y+l()*h,r*1.4,r,0,0,7);x.fill()}
  x.fillStyle='#fff';x.fillRect(0,y,w,4);x.fillRect(0,y+h-4,w,5);for(let i=1;i<U.n;i++)for(let k=0;k<4;k++)x.fillRect(w*(k+.1)/4,y+i*U.h-1.5,w*.15,3);
  trawa(y+h+7,H,w*.42);tor={c,w,g0,H}}
/* płot w docelowej wielkości: obrazek i jego lustrzane odbicie, więc powtarza się bez szwu; osobno same sztachety, żeby kibice stali za nimi */
function rysPlot(){const o=O.plot,z=Math.min(dpr,2),h=U.fh,w=Math.round(h*o.naturalWidth/o.naturalHeight),c=D.createElement('canvas');c.width=Math.round(2*w*z);c.height=Math.round(h*z);const x=c.getContext('2d');x.scale(z,z);x.drawImage(o,0,0,w,h);x.translate(2*w,0);x.scale(-1,1);x.drawImage(o,0,0,w,h);plot={c,w:2*w,h,z}}
/* ---------- drobna grafika ---------- */
const kolo=(x,y,r,k,c)=>{c=c||X;c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
function tekst(c,t,x,y,fs,k,mw,ob){c.font=`900 ${fs}px Nunito,sans-serif`;const z=Math.min(1,(mw||vw-24)/c.measureText(t).width);c.save();c.translate(x,y);c.scale(z,z);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(ob){c.lineWidth=fs*.26;c.strokeStyle=ob;c.strokeText(t,0,0)}c.fillStyle=k;c.fillText(t,0,0);c.restore()}
function jablko(c,x,y,s){c.save();c.translate(x,y);c.scale(s/24,s/24);c.fillStyle='#f0323c';c.beginPath();c.moveTo(0,-4);c.bezierCurveTo(-4,-8,-11,-6,-10,2);c.bezierCurveTo(-9,8,-5,11,-2.5,10.500);c.quadraticCurveTo(0,9.700,2.500,10.500);c.bezierCurveTo(5,11,9,8,10,2);c.bezierCurveTo(11,-6,4,-8,0,-4);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(-5,-1.500,1.700,3,.5,0,7);c.fill();c.strokeStyle='#7a4522';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(.5,-8,2,-10);c.stroke();c.fillStyle='#3fae45';c.beginPath();c.moveTo(1,-6.500);c.quadraticCurveTo(5,-12,9,-9.500);c.quadraticCurveTo(6,-5,1,-6.500);c.fill();c.restore()}
function gwiazda(c,x,y,r,k,a){c.fillStyle=k;c.beginPath();for(let i=0;i<10;i++){const u=i*Math.PI/5-1.5708+(a||0),q=i%2?r*.5:r;c.lineTo(x+Math.cos(u)*q,y+Math.sin(u)*q)}c.closePath();c.fill();c.lineJoin='round';c.lineWidth=r*.16;c.strokeStyle=k;c.stroke()}
const KS={kwadrat:(c,r)=>c.roundRect(-r*.88,-r*.88,r*1.76,r*1.76,r*.12),prostokat:(c,r)=>c.roundRect(-r*1.1,-r*.60,r*2.2,r*1.2,r*.12),kolo:(c,r)=>c.arc(0,0,r,0,7),trojkat:(c,r)=>{c.moveTo(0,-r);c.lineTo(r*1.05,r*.82);c.lineTo(-r*1.05,r*.82);c.closePath()},serce:(c,r)=>{c.moveTo(0,r*.95);c.bezierCurveTo(-r*1.7,-r*.15,-r*.85,-r*1.25,0,-r*.45);c.bezierCurveTo(r*.85,-r*1.25,r*1.7,-r*.15,0,r*.95)},ksiezyc:(c,r)=>{c.arc(0,0,r,.75,5.0);c.bezierCurveTo(-r*.35,-r*.55,-r*.35,r*.35,Math.cos(.75)*r,Math.sin(.75)*r);c.closePath()}},KSK={kolo:'#2b7fff',kwadrat:'#34b944',prostokat:'#8f4df0',trojkat:'#ff8a1c',serce:'#f0323c',ksiezyc:'#f5b400',gwiazda:'#ffc31f',kwiatek:'#ff6fb5'};
/* odpowiedź na kafelku o boku s */
function odpowiedz(c,o,s){
  if(o.r==='kol'){kolo(0,0,s*.34,o.v,c);c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.ellipse(-s*.12,-s*.14,s*.10,s*.06,-.6,0,7);c.fill()}
  else if(o.r==='ks'){if(o.v==='gwiazda')gwiazda(c,0,s*.02,s*.33,KSK.gwiazda);else if(o.v==='kwiatek'){for(let i=0;i<6;i++)kolo(Math.cos(i*1.0472)*s*.20,Math.sin(i*1.0472)*s*.20,s*.135,KSK.kwiatek,c);kolo(0,0,s*.125,'#ffd21f',c)}else{c.fillStyle=KSK[o.v];c.beginPath();KS[o.v](c,s*.31);c.fill()}}
  else if(o.r==='jab'){const n=o.v,M=[[],[[0,0]],[[-.2,0],[.2,0]],[[0,-.17],[-.2,.17],[.2,.17]],[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]],[[-.22,-.2],[.22,-.2],[0,0],[-.22,.2],[.22,.2]],[[-.25,-.17],[0,-.17],[.25,-.17],[-.25,.17],[0,.17],[.25,.17]]][n],q=s*(n===1?.50:n<4?.38:.31);for(const[a,b]of M)jablko(c,a*s,b*s,q)}
  else if(o.r==='img'){const i=obr(o.v,o.v),q=s*.80;if(jest(i))c.drawImage(i,-q/2,-q/2,q,q);else i.addEventListener('load',()=>{if(G)kafelki()},{once:true})}
  else if(o.r==='sl'){ // słowa i nazwy: każdy wyraz w osobnym wierszu, wszystkie tej samej wielkości
    const w=o.v.split(' ').reduce((l,q)=>{const z=l.length-1;if(z>=0&&(l[z].length<4||q.length<3))l[z]+=' '+q;else l.push(q);return l},[]),F=q=>`900 ${q}px Nunito,sans-serif`;c.font=F(100);const r=Math.min(s*.36,s*.88/w.length/1.02,...w.map(q=>s*.83*100/c.measureText(q).width));
    c.font=F(r);c.fillStyle='#0b1a4a';c.textAlign='center';c.textBaseline='middle';w.forEach((q,i)=>c.fillText(q,0,s*.02+(i-(w.length-1)/2)*r*1.02))}
  else tekst(c,o.v,0,s*.03,s*(o.v.length>2?.40:.56),'#0b1a4a',s*.84)}
function kafelki(){if(!G||!U)return;const p=G.pyt;R.classList.toggle('dwa',!!p&&p.p.opcje.length===2);Q('#wyO').querySelectorAll('button').forEach((b,i)=>{const o=p&&p.p.opcje[i];b.hidden=!!p&&!o;b.className=!p?'pusty':p.wyb==null?'':i===p.p.dobra?'tak':i===p.wyb?'nie':'cien';b.disabled=!p||p.wyb!=null;const c=b.firstChild,z=Math.min(3,window.devicePixelRatio||1),s=U.b;c.width=c.height=Math.round(s*z);const x=c.getContext('2d');if(o){x.scale(z,z);x.translate(s/2,s/2);odpowiedz(x,o,s*.96)}})}
/* ---------- zwierzak ---------- arkusz: 15 klatek ciała 288×256 (ziemia w y=208.6) i trzy głowy 240×288 */
const KL={start:12,skok:8,potk:9,lezy:10,siedzi:11,hura0:13,hura1:14},GL=/*GLOWY*/[[168.4,27.4],[168.4,32.7],[168.4,35.8],[168.4,30.5],[168.4,27.4],[168.4,32.7],[168.4,35.8],[168.4,30.5],[174.3,11.1],[218.2,71.1],[224.1,180.7],[125.4,66.9],[190.7,61.0],[144.0,31.6],[144.0,12.6]];
const ARK={}; // rozkodowany raz arkusz, żeby telefon nie robił tego w trakcie biegu
function arkusz(z){const i=O['z_'+z];if(ARK[z])return ARK[z];if(!jest(i))return null;const c=D.createElement('canvas');c.width=1440;c.height=1056;c.getContext('2d').drawImage(i,0,0);return ARK[z]=c}
const GLZ={krolik:[[149.6,24.3],[148.3,21.1],[158.1,19.9],[156.7,19.2],[153.2,23.9],[145.9,23.7],[147.3,19.1],[149.4,18.4],[149.6,-3.6],[208.0,41.3],[250.0,157.8],[139.4,58.7],[180.4,33.1],[145.0,36.9],[145.2,5.8]],
 lis:[[142.9,18.5],[142.0,15.2],[153.0,13.4],[151.3,12.9],[147.0,18.5],[139.4,17.3],[140.5,12.4],[142.5,11.6],[142.9,-5.4],[207.6,37.5],[255.4,158.7],[132.7,49.4],[177.4,27.6],[143.4,24.4],[143.0,-1.8]],
 mis:[[161.4,14.4],[159.8,11.7],[167.4,10.9],[163.8,9.9],[159.7,13.8],[156.2,12.2],[158.9,8.7],[161.1,7.8],[161.4,-9.5],[224.3,42.7],[261.1,169.9],[147.4,43.3],[190.7,29.0],[143.6,22.0],[142.8,-7.3]],
 panda:[[151.6,12.2],[149.6,9.2],[159.9,8.3],[157.5,7.3],[153.1,11.0],[146.5,11.3],[148.8,7.6],[151.2,6.7],[151.6,-11.7],[218.4,37.3],[264.2,159.7],[138.8,40.6],[185.3,23.4],[144.0,20.6],[143.4,-5.5]],
 zaba:[[146.8,19.1],[144.5,15.1],[154.1,12.2],[152.2,12.3],[148.2,18.9],[141.7,17.1],[144.0,10.9],[146.5,11.1],[146.8,-4.8],[207.7,36.2],[252.4,154.6],[135.2,54.7],[177.5,27.0],[143.6,24.7],[143.4,-4.9]],
 kot:[[137.8,23.5],[137.2,20.2],[147.5,12.6],[145.7,12.1],[142.1,17.7],[134.0,16.5],[135.3,17.5],[137.5,16.5],[137.8,-0.4],[203.7,34.2],[252.8,150.0],[126.6,49.7],[172.0,25.0],[136.9,24.7],[137.9,-1.9]],
 pingwin:[[150.5,3.8],[147.5,1.2],[157.6,-3.4],[154.9,-4.9],[150.1,-2.9],[144.1,-1.4],[147.3,1.2],[150.1,0.1],[150.5,-20.1],[220.5,27.8],[270.1,152.7],[136.1,28.0],[184.4,10.1],[143.0,22.9],[142.0,-8.7]],
 jez:[[125.9,25.3],[125.0,22.2],[146.0,14.4],[147.4,14.4],[142.0,20.7],[122.7,22.5],[122.0,19.8],[125.4,19.7],[125.9,2.3],[201.4,33.1],[267.6,136.7],[118.7,42.3],[176.1,23.6],[144.4,31.8],[145.3,8.1]]}; // każdy zwierzak z modelu 3D ma głowę w trochę innych miejscach
function rysZw(z,k,mina,x,y,s,kat,odG,c){const i=arkusz(z);if(!i)return;c=c||X;const q=s/80,g=(GLZ[z]||GL)[k],m=mina==='przod'?2:mina==='oj'?1:0;c.drawImage(i,k%5*288,Math.floor(k/5)*256,288,256,x-144*q,y-208.6*q,288*q,256*q);
  c.save();c.translate(x+(g[0]-144)*q+(odG?odG[0]*s:0),y+(g[1]-208.6)*q+(odG?odG[1]*s:0));c.rotate(kat||0);const h=q*.8;c.drawImage(i,m*240,768,240,288,-120*h,-183.5*h,240*h,288*h);c.restore()}
/* ---------- cząstki ---------- */
const KON=['#ff5d5d','#ffd21f','#5fd36a','#3f8fe0','#c06bf0','#ff9a3d'];
function sypnij(x,y,n,v,t,k){for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.9);cz.push({t,x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-(t==='k'?v*.7:v*.35),z:0,d:t==='k'?2.2+Math.random():.45+Math.random()*.35,r:t==='k'?4+Math.random()*4:5+Math.random()*7,a:Math.random()*6,va:(Math.random()-.5)*9,k:k||los1(KON)})}}
function kurz(x,y,s,n){for(let i=0;i<(n||1);i++)cz.push({t:'d',x:x+(Math.random()-.5)*s*.4,y:y-Math.random()*4,vx:-30-Math.random()*50,vy:-14-Math.random()*22,z:0,d:.4+Math.random()*.25,r:s*(.10+Math.random()*.10),a:0,va:0,k:'#fff3d2'})}
function czastki(dt,prz){for(const p of cz){p.z+=dt;p.x+=p.vx*dt-(p.t==='k'?0:prz);p.y+=p.vy*dt;p.vy+=(p.t==='k'?420:p.t==='d'?-10:300)*dt;if(p.t==='k'){p.vx*=Math.exp(-1.5*dt);p.vy=Math.min(p.vy,190)}p.a+=p.va*dt;const u=p.z/p.d;if(u>=1)continue;X.globalAlpha=p.t==='d'?.75*(1-u):u>.7?(1-u)/.3:1;
    if(p.t==='g')gwiazda(X,p.x,p.y,p.r*(1-u*.4),p.k,p.a);else if(p.t==='d')kolo(p.x,p.y,p.r*(.6+u),p.k);else{X.save();X.translate(p.x,p.y);X.rotate(p.a);X.fillStyle=p.k;X.fillRect(-p.r*.7,-p.r*.4*Math.abs(Math.cos(p.a*1.7)),p.r*1.4,p.r*.8*Math.abs(Math.cos(p.a*1.7))+.6);X.restore()}}X.globalAlpha=1;cz=cz.filter(p=>p.z<p.d)}
function napis(id,t,k){nap=nap.filter(q=>q.id!==id);nap.push({id,t,k,od:perf()})}
/* ---------- bieg na ekranie ---------- */
const xs=()=>vw*((U.poz?.30:.29)+(G.px||0)*.30); // tu na ekranie jest mój zwierzak; na mecie kamera zwalnia i odsłania tablicę
/* odległość od innych na ekranie jest trochę skrócona; kto zostanie daleko w tyle albo ucieknie do przodu, znika z planszy i widać go tylko na pasku u góry */
const skos=i=>(G.tory.indexOf(G.ja)-i)*U.s*.62; // tory są lekko pod skosem, żeby zwierzaki się nie zasłaniały
const scisk=d=>d*.62;
function klatka(v,b,t,p){ // {k, mina, kat, dy, odG, y}
  const zd=b.zd,od=zd?t-zd.t:1e9;
  if(b.meta!=null&&t>b.meta+1500){const q=(t+v.nr*230)%760/760;return{k:q<.5?KL.hura0:KL.hura1,mina:'przod',kat:Math.sin(t*.012+v.nr)*.07,dy:-Math.abs(Math.sin(q*Math.PI*2))*.28}}
  if(t<0)return{k:KL.start,mina:'rad',kat:.06+Math.sin(perf()*.006+v.nr)*.03,dy:0};
  if(zd&&!zd.ok&&od<S.PAD){
    if(od<170)return{k:Math.floor(v.f*8)%8,mina:'rad',kat:.05,dy:0};
    if(od<470){const u=(od-170)/300;return{k:KL.potk,mina:'oj',kat:.20+u*.35,dy:-Math.sin(u*Math.PI)*.42,odG:[.05,.05]}}
    if(od<1080){const u=(od-470)/610,w=Math.exp(-u*5)*Math.sin(u*16)*.10;return{k:KL.lezy,mina:'oj',kat:.34+w,dy:-Math.abs(w)*1.2,odG:[-.10,-.42]}}
    if(od<S.PAD-330)return{k:KL.siedzi,mina:'oj',kat:Math.sin(od*.007)*.20,dy:0,gw:1};
    return{k:KL.start,mina:'rad',kat:-.05,dy:0}}
  if(zd&&zd.ok&&od>90&&od<760){const u=(od-90)/670;return{k:KL.skok,mina:'rad',kat:-.12+.24*u,dy:-Math.sin(u*Math.PI)*1.15}}
  const f=Math.floor(v.f*8)%8;return{k:f,mina:'rad',kat:.03+Math.sin(v.f*TAU*2)*.045+ogr((p-2)*.02,0,.08),dy:0}}
function rysuj(dt){
  const t=teraz(),m=G.m,n=perf(),{s,yt,th,sh}=U;X.setTransform(dpr,0,0,dpr,0,0);
  const ja=m.B[G.ja],xj=S.gdzie(ja,t),vj=S.predkosc(ja,t);G.x+=(xj-G.x)*(1-Math.exp(-dt/.09));if(Math.abs(xj-G.x)>6)G.x=xj;G.px=(G.px||0)+((ja.meta!=null?1:0)-(G.px||0))*(1-Math.exp(-dt/.55));const cam=G.x*U.m-xs(),prz=cam-(G.cam==null?cam:G.cam);G.cam=cam;
  // niebo, chmury, płot ze słonecznikami i kibice
  const g=X.createLinearGradient(0,0,0,yt);g.addColorStop(0,'#5cc4f5');g.addColorStop(1,'#c9efff');X.fillStyle=g;X.fillRect(0,0,vw,yt+2);
  for(let i=0;i<4;i++){const o=O['ch'+(i%3+1)];if(!jest(o))continue;const w=vw*(.34+.10*(i%3)),W=vw*1.9,x=((i*W/4-cam*.07-n*.004)%W+W)%W-w;X.globalAlpha=.95;X.drawImage(o,x,58+(i*37%50)*sh/520,w,w*o.naturalHeight/o.naturalWidth)}X.globalAlpha=1;
  if(!tor)rysTor();const pl=O.plot,py=yt-tor.g0*.55;if(jest(pl)){if(!plot)rysPlot();const{h,w,z}=plot,par=cam*.62,pas=(sy,dy)=>{for(let i=Math.floor(par/w);i*w-par<vw;i++){const x=i*w-par,a=Math.max(0,-x),b=Math.min(w,vw-x);if(b>a)X.drawImage(plot.c,a*z,sy*h*z,(b-a)*z,(1-sy)*h*z,x+a,dy,b-a+.5,h*(1-sy))}};pas(0,py-h);
    const sz=h*.40,co=sz*1.75,k0=Math.floor(par/co);for(let i=k0;i*co-par<vw+sz;i++){const l=S.losy(i*77+5),r=l(),o=O['g_'+G.kib[Math.floor(l()*G.kib.length)]];if(r<.34||!jest(o))continue;const x=i*co-par+l()*sz*.5,rad=Math.max(0,1-Math.abs(x-xs())/vw),sk=Math.abs(Math.sin(n*.006*(1+.3*l())+i*2))*sz*(.10+.16*rad*(vj>2.6||ja.meta!=null?1:.3));X.drawImage(o,x-sz/2,py-h*.62-sz*.42-sk,sz,sz)}pas(.70,py-h*.30)}
  for(let i=Math.floor(cam/tor.w);i*tor.w-cam<vw;i++){const x=i*tor.w-cam,a=Math.max(0,-x),b=Math.min(tor.w,vw-x),q=tor.c.width/tor.w;if(b>a)X.drawImage(tor.c,a*q,0,(b-a)*q,tor.c.height,x+a,yt-tor.g0,b-a+.5,tor.H)}
  kreska(1.5,'START',cam);kreska(m.L,'META',cam);
  // zwierzaki, od najdalszego toru
  G.tory.forEach((id,i)=>{const b=m.B[id],v=G.v[id],x=S.gdzie(b,t),p=S.predkosc(b,t);v.x+=(x-v.x)*(1-Math.exp(-dt/.10));if(Math.abs(x-v.x)>5)v.x=x;const d=(v.x-G.x)*U.m;let q=id===G.ja?0:scisk(d);if(b.meta!=null){const w=ogr((t-b.meta)/900,0,1);q+=(d-q)*w*w}if(t<900)q+=(d-q)*(1-ogr(t/900,0,1));
    const X0=xs()+q+skos(i),sk=s*(.92+.10*i/Math.max(1,U.n-1)),Y0=yt+U.h*(i+.80);v.sx=X0;v.sy=Y0;v.s=sk;const f0=v.f;v.f+=dt*Math.max(p>.2?.95:0,p*U.m/(3.17*s))*1.12;if(X0<-3*s||X0>vw+3*s)return;
    const kl=klatka(v,b,t,p),zd=b.zd,od=zd?t-zd.t:1e9,biegnie=kl.k<8;
    if(id===G.ja){X.fillStyle='rgba(255,210,31,.55)';X.strokeStyle='#fff';X.lineWidth=2.5;X.beginPath();X.ellipse(X0,Y0+2,s*1.02,s*.30,0,0,7);X.fill();X.stroke()}
    X.fillStyle='rgba(70,40,0,.26)';X.beginPath();X.ellipse(X0,Y0+1,s*(.74+(kl.dy||0)*.25),s*.18,0,0,7);X.fill();
    if(b.seria>2&&p>1.6&&biegnie||zd&&zd.turbo&&od<760){const T=['#ff5d5d','#ff9a3d','#ffd21f','#5fd36a','#3f8fe0'],L=s*ogr(p*.62,1.1,3.4);X.lineCap='round';X.lineWidth=s*.13;T.forEach((c,j)=>{X.strokeStyle=c;X.globalAlpha=.85;X.beginPath();for(let a=0;a<=8;a++){const u=a/8,xx=X0-s*.35-L*u,yy=Y0+(kl.dy||0)*s-s*(1.45-j*.13)+Math.sin(u*7-n*.02)*s*.09*u;a?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke()});X.globalAlpha=1}
    // kłoda wyrasta tuż przed zwierzakiem
    if(zd&&od<2600&&jest(O.kloda)){const kx=X0+(zd.x-v.x)*U.m,e=ogr(od/150,0,1)*(1-ogr((od-2200)/400,0,1)),kq=sk/80*e,o=O.kloda;if(e>0&&kx>-s*2){X.save();X.translate(kx+(zd.ok?0:s*.30*ogr((od-170)/160,0,1)),Y0+3);X.rotate(zd.ok?0:.35*ogr((od-170)/160,0,1)*Math.exp(-Math.max(0,od-330)/500));X.drawImage(o,-100*kq*1.12,-104*kq*1.12,200*kq*1.12,150*kq*1.12);X.restore()}}
    if(biegnie&&p>1.5&&Math.floor(v.f*2)!==Math.floor(f0*2)){if(p>2.4)kurz(X0-s*.3,Y0,s);if(id===G.ja)dz('tup',Math.floor(v.f*2)%2)}
    if(p<.05&&od>470&&!v.bec&&zd&&!zd.ok&&od<900){v.bec=1;kurz(X0+s*.5,Y0,s*1.6,9)}
    rysZw(v.zw,kl.k,kl.mina,X0,Y0+(kl.dy||0)*sk,sk,kl.kat,kl.odG);
    if(kl.gw)for(let j=0;j<3;j++){const a=n*.005+j*2.094,gx=X0+Math.cos(a)*sk*.78,gy=Y0-sk*2.78+Math.sin(a)*sk*.20;gwiazda(X,gx,gy,sk*(.15+.04*Math.sin(a)),'#ffd21f',a)}
  });
  const vj_=G.v[G.ja],kim=t<-2900?ogr((-2900-t)/250,0,1):0;if(kim){ // przed startem: reszta przygasa i widać, którym zwierzakiem się biegnie
    X.globalAlpha=kim;X.fillStyle='rgba(6,30,72,.62)';X.fillRect(0,0,vw,sh);for(let k=0;k<2;k++){const q=(n*.0009+k*.5)%1;X.globalAlpha=kim*(1-q);X.strokeStyle='#ffd21f';X.lineWidth=5;X.beginPath();X.ellipse(vj_.sx,vj_.sy+2,s*(1+q*1.1),s*(.30+q*.34),0,0,7);X.stroke()}
    X.globalAlpha=kim;const kl=klatka(vj_,ja,t,0);X.fillStyle='#ffd21f';X.beginPath();X.ellipse(vj_.sx,vj_.sy+2,s*1.02,s*.30,0,0,7);X.fill();rysZw(vj_.zw,kl.k,kl.mina,vj_.sx,vj_.sy,vj_.s,kl.kat);tekst(X,'Jesteś '+KIM[vj_.zw]+'!',vw/2,Math.max(96,vj_.sy-s*5.6),Math.min(46,vw*.105),'#ffd21f',vw-30,'#0b1a4a');X.globalAlpha=1}
  if(vj_.sx!=null&&(ja.meta==null||t<ja.meta+1500))strzalka(vj_.sx+s*.12,vj_.sy-vj_.s*3.62-Math.abs(Math.sin(n*.0045))*s*.22-(ja.zd&&ja.zd.ok&&t-ja.zd.t<760?s*Math.sin(ogr((t-ja.zd.t-90)/670,0,1)*Math.PI)*1.0:0)+(ja.zd&&!ja.zd.ok&&t-ja.zd.t<S.PAD-300&&t-ja.zd.t>300?s*(t-ja.zd.t<1080?1.35:.5):0),s,vj_.zw==='krolik'?s*.34:0);
  // kwiatki przed torem
  const kw=U.m*3.2,cp=cam*1.22;for(let i=Math.floor(cp/kw);i*kw-cp<vw+60;i++){const l=S.losy(i*31+9),o=O['o_'+['kwiaty','kwiaty','grzyby','pien'][Math.floor(l()*4)]],q=s*(1.25+l()*.5);if(l()<.6&&jest(o))X.drawImage(o,i*kw-cp+l()*30-q/2,sh-q*.72,q,q)}
  czastki(dt,prz);
  for(const o of nap){const v=G.v[o.id],u=(n-o.od)/950;if(!v||u>1)continue;const e=u<.18?u/.18*1.2:1+.2*Math.exp(-(u-.18)*12);X.globalAlpha=u>.72?(1-u)/.28:1;tekst(X,o.t,ogr(v.sx+v.s*2.75,90,vw-80),Math.max(84,v.sy-v.s*(3.1+u*.8)),Math.min(38,v.s*.86)*e,o.k,vw*.6,'#fff')}X.globalAlpha=1;nap=nap.filter(o=>n-o.od<950);
  if(ja.seria>2&&vj>2.6&&trz<n){X.strokeStyle='rgba(255,255,255,.7)';X.lineWidth=3;X.lineCap='round';for(let i=0;i<7;i++){const y=66+(i*83%Math.max(60,sh-90)),x=((i*197-n*1.5)%(vw+160)+vw+160)%(vw+160)-80;X.beginPath();X.moveTo(x,y);X.lineTo(x+44+i*7,y);X.stroke()}}}
/* „TY” ze strzałką: dziecko zawsze wie, który zwierzak jest jego */
function strzalka(x,y,s,wyzej){const w=s*1.12,h=s*.64,Y=y-(wyzej||0);X.save();X.translate(x,Y);X.lineJoin='round';X.beginPath();X.roundRect(-w/2,-h,w,h,h*.36);X.moveTo(-s*.20,-2);X.lineTo(0,s*.26);X.lineTo(s*.20,-2);X.strokeStyle='#0b1a4a';X.lineWidth=s*.15;X.stroke();X.fillStyle='#ffd21f';X.fill();tekst(X,'TY',0,-h*.47,s*.50,'#0b1a4a',w);X.restore()}
/* linia startu i mety: szachownica w poprzek toru i tablica za torem */
function kreska(x,t,cam){const X0=x*U.m-cam,o=O.meta,{yt,th,s}=U,w=Math.min(s*6.3,vw*.62);if(X0<-w||X0>vw+w)return;const h=w*.75,by=yt-2;if(jest(o))X.drawImage(o,X0-w/2,by-h*.965,w,h);tekst(X,t,X0,by-h*.655,w*.150,'#0b1a4a',w*.62);
  const k=Math.max(5,s*.17),r=Math.ceil(th/k);for(let i=0;i<r;i++)for(let j=0;j<3;j++){X.fillStyle=(i+j)%2?'#0b1a4a':'#fff';const y=i*k;X.fillRect(X0-k*1.5+j*k+skos(y/U.h-.8),yt+y,k+.6,Math.min(k+.4,th-y))}}
/* ---------- zdarzenia ---------- */
function zdarz(e){
  const b=G.m.B[e.id],v=G.v[e.id],ja=e.id===G.ja;if(!v)return;
  if(e.z==='meta'){if(ja){G.stan='meta';G.koniec=perf();G.pyt=null;R.classList.remove('pyta');kafelki();milcz();dz('meta');dz('brawa');wibr([40,60,40,60,120]);const k=G.m.kolejnosc(e.t).indexOf(e.id);sypnij(v.sx||vw/2,(v.sy||200)-U.s*3,70,430,'k');setTimeout(()=>{if(G&&G.stan==='meta')mow(['m'+Math.min(4,k+1)])},900);R.classList.add('meta')}else if(v.sx<vw)sypnij(v.sx,v.sy-U.s*2.5,16,240,'k');return}
  v.bec=0;if(e.ok){if(v.sx!=null)sypnij(v.sx,v.sy-v.s*1.4,ja?14:6,ja?260:170,'g',b.zd.turbo?null:'#ffd21f');if(ja){const tu=b.seria===3;dz(tu?'turbo':'dobrze',Math.min(6,b.seria));wibr(20);napis(e.id,tu?'Turbo!':b.seria>3?'Turbo ×'+(b.seria-2)+'!':los1(['Super!','Brawo!','Tak!','Hop!']),tu||b.seria>3?'#f0343c':'#1f9a3a');if(tu&&!mowa)mow(['turbo'])}}
  else if(ja){dz('bec');wibr([0,170,60,50,40]);napis(e.id,'Bęc!','#f0343c');const p=G.pyt&&G.pyt.p;setTimeout(()=>{if(G&&G.stan==='bieg'&&p&&G.pyt&&G.pyt.p===p)mow(p.po.length?p.po:[los1(['ups1','ups2','ups3'])])},520)}}
function nastPyt(){const b=G.m.B[G.ja],p=G.m.pytanie(b.n,G.ja);G.pyt={n:b.n,p,od:teraz(),wyb:null,ile:0};const c=Q('#wyPy b');c.textContent=p.znak&&p.temat!=='gloski'?p.znak:p.tekst;Q('#wyPy').classList.toggle('dl',!p.znak||p.temat==='gloski');Q('#wyPy').classList.toggle('bez',!p.mow.length);R.classList.add('pyta');kafelki();mow(p.mow);
  const nx=G.m.pytanie(b.n+1,G.ja);[...nx.mow,...p.po].forEach(n=>nagr(n).catch(()=>{}));for(const o of nx.opcje)if(o.r==='img')obr(o.v,o.v)}
function stuk(i){if(!G||G.stan!=='bieg'||!G.pyt||G.pyt.wyb!=null||okna())return;const t=teraz(),e=G.m.odpowiedz(G.ja,G.pyt.n,i,Math.round(t));if(!e)return;G.pyt.wyb=i;if(G.net)wyslij({t:'wys:odp',n:e.n,i,d:e.t});milcz();kafelki();zdarz(e)}
let kiedyP=0;function pasek(n,sila){if(!sila&&n-kiedyP<110)return;kiedyP=n;const t=teraz(),k=G.m.kolejnosc(t),i=k.indexOf(G.ja),M=Q('#wyM');if(+M.dataset.m!==i+1){M.dataset.m=i+1;M.firstChild.textContent=i+1;M.classList.remove('w');void M.offsetWidth;M.classList.add('w')}
  for(const id of k){const e=G.v[id].el;if(e)e.style.left=ogr(S.gdzie(G.m.B[id],t)/G.m.L*100,0,100)+'%'}}
function petla(t0){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t0-ost)/1000||0);ost=t0;if(!G||!U)return;const n=perf();if(!G.net&&!Q('#wyQ').classList.contains('on')&&G.stan!=='wynik')G.t+=dt*1000;const t=teraz();
  if(G.stan==='odlicz'){const s=Math.ceil(-t/1000);if(s!==G.licz){G.licz=s;const e=Q('#wyN');if(s>0&&s<4){e.textContent=s;dz('pik')}else e.textContent=s<=0?'Start!':'';e.classList.remove('w');void e.offsetWidth;e.classList.add('w')}if(t>=0){G.stan='bieg';dz('start');wibr(60);setTimeout(()=>{Q('#wyN').textContent=''},850)}}
  for(const e of G.m.tik(t))zdarz(e);
  if(G.stan==='bieg'){const b=G.m.B[G.ja];if(t>350&&(!G.pyt||G.pyt.wyb!=null&&t>=b.wolny))nastPyt();else if(G.pyt&&G.pyt.wyb==null&&G.pyt.ile<2&&t-G.pyt.od>9500&&!mowa&&!okna()){G.pyt.od=t;G.pyt.ile++;mow(G.pyt.p.mow)}}
  rysuj(dt);pasek(n);if(G.stan==='meta'&&!G.net&&n-G.koniec>3400)wynikS()}
/* ---------- początek i koniec ---------- */
function nowy(o){ // o: {ziarno, wiek, temat, tor:[{id,name,zw,bot,poz}], ja, net, od, zd}
  milcz();const m=S.mecz({ziarno:o.ziarno,wiek:o.wiek,temat:o.temat,gracze:o.tor,obce:!!o.net}),n=o.tor.length,inni=o.tor.filter(q=>q.id!==o.ja).map(q=>q.id),g=Math.min(n-1,Math.max(1,n-2)),tory=[...inni.slice(0,g),o.ja,...inni.slice(g)];
  const zaj=o.tor.map(q=>q.zw);G={m,ja:o.ja,net:!!o.net,od:o.od||0,t:-6300,tory,v:{},stan:'odlicz',pyt:null,x:0,cam:null,licz:99,kib:ZWK.filter(z=>!zaj.includes(z)),zd:o.zd||[],o};if(G.kib.length<2)G.kib=ZWK;
  o.tor.forEach((q,i)=>{G.v[q.id]={zw:q.zw,name:q.name,bot:q.bot,nr:i,x:0,f:i*.23,sx:null,sy:0,s:1,bec:0}});wczytaj();wczytajZw(zaj);cz=[];nap=[];
  Q('#wyT span').innerHTML=tory.map(id=>`<img src="${glw(G.v[id].zw)}" alt="" class="${id===o.ja?'ja':''}" style="--k:${ZW[G.v[id].zw][1]}">`).join('');tory.forEach((id,i)=>{G.v[id].el=Q('#wyT span').children[i]});
  if(G.zd.length){for(const e of G.zd)m.przyjmij(e);const t=teraz();if(t>0){G.stan=m.B[G.ja]&&m.B[G.ja].meta!=null?'meta':'bieg';G.koniec=perf();for(const id of tory)G.v[id].x=S.gdzie(m.B[id],t);G.x=G.v[G.ja].x}}
  okno('');R.classList.add('gra');R.classList.remove('pyta');R.classList.toggle('meta',G.stan==='meta');Q('#wyNa').textContent='';Q('#wyN').textContent='';Q('#wyM').dataset.m='';uklad();czuwaj(true);if(!raf){ost=perf();raf=requestAnimationFrame(petla)}pasek(perf(),1);
  const p=m.pytanie(0,o.ja);if(A)[...p.mow,...p.po,'gotowi','turbo','ups1','ups2','ups3','m1','m2','m3','m4'].forEach(n=>nagr(n).catch(()=>{}));for(const q of p.opcje)if(q.r==='img')obr(q.v,q.v);if(A)nagr('ty_'+G.v[G.ja].zw).catch(()=>{});if(teraz()<-4200)mow(['ty_'+G.v[G.ja].zw,'gotowi']);else if(teraz()<-1500)mow(['gotowi'])}
const pozi=w=>{const p=+lsGet('wypatrz.wys.poz.'+w,1);return Number.isFinite(p)?ogr(p,0,3.6):1};
function graj(){lsSet('wypatrz.wys.wiek',wiek);lsSet('wypatrz.wys.temat',temat);lsSet('wypatrz.wys.zw',zw);closeOnline();closeMemo();closeQz();closeKal();rozlacz();au();dz('klik');const p=pozi(wiek),w=ZWK.filter(z=>z!==zw).sort(()=>Math.random()-.5).slice(0,3);
  nowy({ziarno:1+Math.floor(Math.random()*2**31),wiek,temat,ja:'ja',tor:[{id:'ja',name:mName()||'Ty',zw},...w.map((z,i)=>({id:'k'+i,name:ZW[z][0],zw:z,bot:true,poz:ogr(p+[-.8,0,.7][i],0,4)}))]})}
const TYT=['Wygrywasz!','Drugie miejsce!','Trzecie miejsce!','Jesteś na mecie!'];
function wynikS(){ // sam przeciw komputerowi: następnym razem rywale trochę szybsi albo wolniejsi
  const m=G.m;m.tik(teraz()+9e5);const w=m.kolejnosc(1e9).map((id,i)=>{const b=m.B[id],v=G.v[id];return{id,name:v.name,zw:v.zw,bot:v.bot,m:i+1,ok:b.ok,ile:b.ok+b.zle,czas:b.meta,pkt:id===G.ja?m.punkty(id):0}}),ja=w.find(q=>q.id===G.ja);lsSet('wypatrz.wys.poz.'+m.wiek,Math.round(ogr(pozi(m.wiek)+[.5,.1,-.25,-.6][ja.m-1],0,3.6)*100)/100);pokazWynik(w,G.ja);Q('#wyRm').textContent='';Q('#wyDa').style.display=Q('#wyZm').style.display='';Q('#wyZm').textContent='Zmień pytania'}
function punkty(p){if(p&&typeof STATS!=='undefined'&&'wysPts' in STATS){STATS.wysPts+=p;commit();return `<span>Do rankingu: +${p} pkt</span>`}return ''}
function pokazWynik(w,ja){if(G)G.stan='wynik';czuwaj(false);R.classList.remove('gra','pyta','meta');const j=w.find(q=>q.id===ja),g=q=>`<img src="${glw(q.zw)}" alt="">`;Q('#wyR h2').textContent=j?TYT[Math.min(3,j.m-1)]:'Koniec wyścigu';
  Q('#wyPd').innerHTML=[1,0,2].map(i=>w[i]?`<div class="p${i+1}${w[i].id===ja?' ja':''}">${g(w[i])}<i>${i+1}</i></div>`:'').join('');Q('#wyRk').innerHTML=w.map(q=>`<div class="wor${q.id===ja?' ja':''}"><b>${q.m}.</b>${g(q)}<span>${esc(q.name)}${q.id===ja&&q.name!=='Ty'?' (Ty)':''}</span><em>${q.ok} z ${q.ile}</em></div>`).join('')+'<small>dobre odpowiedzi</small>';
  Q('#wyPk').innerHTML=j?punkty(j.pkt):'';okno('#wyR')}
/* ---------- kilka telefonów ---------- */
function wejdz(kod){if(!R.classList.contains('on'))otworz();if(kod){const d=()=>pokojOkno(kod);if(mName())d();else openProf(d)}}
function pokojOkno(kod){okno('#wyK');Q('#wyKo').value=kod||'';Q('#wyK .woj button').disabled=(kod||'').length!==4;Q('#wyE').textContent=''}
function wPokoju(kod){lsSet('wypatrz.name',mName());closeOnline();closeMemo();closeQz();closeKal();rozlacz();G=null;au();dz('klik');wczytaj();N.on=true;N.code=kod;N.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');Q('#wyE').textContent='Łączę…';polacz()}
const zegar=()=>wyslij({t:'wys:czas',c:perf()});
function polacz(){let w;try{w=new WebSocket(wsUrl())}catch(e){zgubiony();return}N.ws=w;N.rtt=1e9;
  w.onopen=()=>{clearInterval(N.hb);let i=0;N.hb=setInterval(()=>{if(i++<8||i%20===0)zegar()},300);zegar();const ja={name:mName(),av:avSel,lat:mLat(),zw,key:N.key,wiek,temat};wyslij(N.code?{t:'wys:join',code:N.code,...ja}:{t:'wys:create',...ja})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(N.ws===w)wiad(m)};w.onerror=()=>{};w.onclose=()=>{if(N.ws===w)zgubiony()}}
function zgubiony(){clearInterval(N.hb);N.ws=null;if(!N.on)return;if(N.room&&N.tries<14){N.tries++;Q('#wyNa').textContent='Wracam do wyścigu…';setTimeout(()=>{if(N.on&&!N.ws)polacz()},Math.min(3000,250*N.tries));return}const byl=N.room;rozlacz();G=null;R.classList.remove('gra','pyta','meta');okno('#wyK');Q('#wyE').textContent=byl?'Połączenie z grą zostało przerwane.':'Nie udało się połączyć. Spróbuj za chwilę.'}
function rozlacz(){const w=N.ws;clearInterval(N.hb);milcz();Object.assign(N,{ws:null,on:false,room:null,you:null,tries:0,code:'',off:0,rtt:1e9});if(w){try{w.send(JSON.stringify({t:'wys:leave'}))}catch(e){}try{w.close()}catch(e){}}}
D.addEventListener('visibilitychange',()=>{if(!R.classList.contains('on'))return;const w=D.visibilityState==='visible';if(w&&G)czuwaj(true);if(w&&N.on){N.rtt=1e8;for(let i=0;i<4;i++)setTimeout(zegar,i*150);if(!N.ws){N.tries=0;polacz()}}if(!w&&G&&!G.net&&(G.stan==='bieg'||G.stan==='odlicz'))przerwa()});
const zPokoju=m=>nowy({ziarno:m.ziarno,wiek:m.wiek,temat:m.temat,tor:m.tor,ja:N.you,net:true,od:m.od,zd:m.zd});
function wiad(m){
  switch(m.t){
    case 'wys:czas':{const n=perf(),r=n-m.c;N.rtt+=2;if(r<=N.rtt){N.rtt=r;N.off=m.s-(m.c+r/2)}break}
    case 'wys:err':if(N.room&&!m.brak){Q('#wyMs').textContent=Q('#wyRm').textContent=m.msg}else{rozlacz();G=null;R.classList.remove('gra','pyta','meta');okno('#wyK');Q('#wyE').textContent=m.msg}break;
    case 'wys:zd':if(G&&G.net&&G.stan!=='wynik'){G.zd.push(m.e);if(G.m.przyjmij(m.e)||m.e.z==='meta')zdarz(m.e)}break; // własną odpowiedź telefon pokazał już wcześniej
    case 'wys:nie':if(G&&G.net&&G.m.B[G.ja]&&m.n<G.m.B[G.ja].n){const z=G.zd;nowy({...G.o,zd:z})}break; // serwer nie przyjął odpowiedzi: układamy bieg od nowa z jego zdarzeń
    case 'wys:room':{const st=N.room&&N.room.state,wr=N.tries>0;N.room=m;N.you=m.you;N.code=m.code;N.tries=0;if(N.rtt>=1e8)N.off=m.teraz-perf();Q('#wyNa').textContent='';const ja=m.players.find(p=>p.id===m.you);if(ja&&ja.zw!==zw){zw=ja.zw}
      if(m.state==='lobby'){G=null;R.classList.remove('gra','pyta','meta');if(st!=='lobby')okno('#wyP');pokoj();break}
      if(m.state==='bieg'){if(!G||!G.net||G.m.ziarno!==m.ziarno||wr)zPokoju(m);break}
      if(m.state==='wynik'){if(st!=='wynik'){pokazWynik(m.wyn,m.you);G=null}gospUi(m)}break}}}
const wlasny=()=>N.room.rowno&&N.room.players.every(p=>p.gr); // wszyscy podali wiek, więc wspólny poziom nic nie zmienia
function pokoj(){const r=N.room,g=r.host===N.you,on=r.players.filter(p=>p.on).length,ja=r.players.find(p=>p.id===N.you);Q('#wyKod').textContent=r.code;const u=adres();if(Q('#wyQr').dataset.u!==u){Q('#wyQr').dataset.u=u;try{Q('#wyQr').innerHTML=QR.svg(u)}catch(e){}}
  Q('#wyPl').innerHTML=r.players.map(p=>`<div class="wop${p.on?'':' off'}${p.id===N.you?' ja':''}"><img src="${glw(p.zw)}" alt=""><span>${esc(p.name)}</span>${wiekEt(p,p.id===N.you)}</div>`).join('')+wiekPrz(r,g,'Każdy dostaje pytania dla swojego wieku');Q('#wyP .wyzw').querySelectorAll('button').forEach(b=>{const z=b.dataset.zw,kto=r.players.find(p=>p.zw===z);b.classList.toggle('on',!!ja&&ja.zw===z);b.disabled=!!kto&&kto.id!==N.you});
  Q('#wyOp').classList.toggle('patrz',!g);Q('#wyOp').style.display=wlasny()?'none':'';tematy('pokoj',r.wiek,r.temat,!g);Q('#wySt').style.display=g?'':'none';Q('#wySt').disabled=on<2;Q('#wyMs').textContent=on<2?'Zaproś kogoś kodem, linkiem albo kodem QR.':g?wlasny()?'Naciśnij Start.':'Wybierz pytania i naciśnij Start.':'Gospodarz zaraz zacznie.'}
function gospUi(m){const g=m.host===m.you;Q('#wyDa').style.display=Q('#wyZm').style.display=g?'':'none';Q('#wyZm').textContent='Wróć do pokoju';Q('#wyRm').textContent=m.players.length<2?'Nie ma już drugiego gracza w pokoju.':g?'':'Gospodarz może zacząć jeszcze raz.'}
const adres=()=>location.origin+location.pathname+'?room='+N.room.code+'&g=wys';
function link(){const u=adres(),ok=()=>{Q('#wyLi').textContent='Link skopiowany ✓';setTimeout(()=>{Q('#wyLi').textContent='Wyślij link'},1800)},recznie=()=>modal('Link do pokoju',`<p>Skopiuj i wyślij znajomym:</p><textarea rows="2" readonly onfocus="this.select()">${u}</textarea>`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Wyścig zwierzaków',text:'Ścigaj się ze mną! Kod pokoju: '+N.room.code,url:u}).catch(e=>{if(e.name!=='AbortError')recznie()});return}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,recznie);else recznie()}
/* ---------- okna i przyciski ---------- */
function tematy(g,w,t,blok_){R.querySelectorAll(`[data-wiek][data-g=${g}]`).forEach(b=>{b.classList.toggle('on',b.dataset.wiek===w);b.disabled=!!blok_});Q(`.wyte[data-g=${g}]`).innerHTML=['mix',...P.WIEK[w].t].map(k=>`<button type="button" data-temat="${k}" class="${k===t?'on':''}"${blok_?' disabled':''}>${TIK[k]}<span>${k==='mix'?'Wszystko':P.TEMAT[k]}</span></button>`).join('')}
const mojZw=()=>Q('#wyW .wyzw').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.zw===zw));
function przerwa(){Q('#wyDz').checked=!cicho();milcz();okno('#wyQ')}
Q('#wyO').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&!b.disabled){e.preventDefault();stuk(+b.dataset.i)}});Q('#wyO').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail===0)stuk(+b.dataset.i)}); // detail 0: klawiatura
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.zw){dz('klik');if(d.gdzie==='pokoj')wyslij({t:'wys:zw',zw:d.zw});else{zw=d.zw;lsSet('wypatrz.wys.zw',zw);mojZw()}return}
  if(d.wiek||d.temat){const g=b.closest('#wyOp');dz('klik');if(g){const r=N.room;if(!r)return;wyslij({t:'wys:opcje',wiek:d.wiek||r.wiek,temat:d.temat||'mix'})}else{if(d.wiek){if(d.wiek!==wiek){wiek=d.wiek;temat='mix'}}else temat=d.temat;tematy('ja',wiek,temat)}return}
  switch(d.w){
    case 'zamknij':zamknij();break;case 'menu':milcz();mojZw();okno('#wyW');break;case 'graj':graj();break;case 'zasady':mow(['zasady'],true);break;case 'powtorz':if(G&&G.pyt&&G.pyt.wyb==null){G.pyt.od=teraz();mow(G.pyt.p.mow,true)}break;
    case 'online':if(mName())pokojOkno('');else openProf(()=>pokojOkno(''));break;case 'nowy':wPokoju('');break;case 'link':link();break;case 'start':wyslij({t:'wys:start'});break;
    case 'dalej':if(N.on)wyslij({t:'wys:start'});else graj();break;case 'zmien':if(N.on)wyslij({t:'wys:lobby'});else{G=null;mojZw();okno('#wyW')}break;case 'wroc':okno('');if(G&&G.pyt&&G.pyt.wyb==null)mow(G.pyt.p.mow);break;
    case 'wyjdz':{const on=N.on;rozlacz();G=null;R.classList.remove('gra','pyta','meta');czuwaj(false);mojZw();okno(on?'#wyK':'#wyW');Q('#wyE').textContent='';break}}});
Q('#wyS').onclick=przerwa;Q('#wyDz').onchange=e=>{try{if(muted===e.target.checked)$('#mSnd').click()}catch(_){}if(!e.target.checked)milcz()};
Q('#wyK .woj').addEventListener('submit',e=>{e.preventDefault();const k=Q('#wyKo').value.trim().toUpperCase();if(k.length===4)wPokoju(k)});
Q('#wyKo').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');Q('#wyK .woj button').disabled=e.target.value.length!==4});
C.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});R.addEventListener('contextmenu',e=>e.preventDefault());
D.addEventListener('keydown',e=>{if(!R.classList.contains('gra')||!G)return;if('123'.includes(e.key)&&e.key.length===1)stuk(+e.key-1);else if(e.key==='Escape')przerwa()});
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on'))uklad()},80)});
function zamknij(){rozlacz();G=null;cancelAnimationFrame(raf);raf=0;czuwaj(false);R.classList.remove('on','gra','pyta','meta');okno('')}
document.addEventListener('wiek',e=>{const d=e.detail,k=d.t==='lat'&&grupaWieku(d.lat);if(k&&P.WIEK[k]&&k!==wiek){wiek=k;temat='mix';lsSet('wypatrz.wys.wiek',wiek);tematy('ja',wiek,temat)}wyslij(d)}); // wiek z profilu ustawia też poziom gry solo
function otworz(){R.classList.add('on');tematy('ja',wiek,temat);mojZw();okno('#wyW');wczytaj();wczytajZw([zw])}
return{otworz,wejdz,zamknij,stuk,nowy,get N(){return N},get G(){return G},get U(){return U},teraz};
})();
if(window.__wys!=null){mapa(true);Wyscig.wejdz(window.__wys)} // link z zaproszeniem
