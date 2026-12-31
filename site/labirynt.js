'use strict';
/* ---------- LABIRYNT JEŻYKA ----------
   Dziecko prowadzi palcem jeżyka do domku. Na rozwidleniu głos zadaje pytanie, a na drogach stoją odpowiedzi; zła droga kończy się u kreta.
   „Przewodnik” (2–4 telefony): jedno dziecko widzi tylko kawałek labiryntu we mgle, inne widzą drogę i pytania i mówią, którędy iść. Reszta labiryntu jest za chmurami, żeby mapa nie zdradzała odpowiedzi.
   Układanie labiryntu i zasady: labirynt-silnik.js, pytania: labirynt-pytania.js, serwer: server/labirynt.js. Otwieranie: Labirynt.wejdz('').
   Korzysta z funkcji z index.html i mapa.js: $, esc, avImg, avSel, wsUrl, lsSet, lsGet, mName, openProf, modal, STATS, commit oraz QR (qr.js). */
window.Labirynt=(()=>{
const D=document,Q=s=>D.querySelector(s),S=window.LabSilnik,P=window.LabPytania,IMG='img/labirynt/',TAU=6.2832;
const ZNAK=['zaba','panda','lis'],ZNK=['#37c23e','#ff4fb0','#ff7a1a']; // zwierzątko przy drodze: przewodnik mówi „idź do żabki”
const ik={glos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/></svg>',
  menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/></svg>',
  ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  jab:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.500C9 4.500 3 6 3 12.500 3 17.500 6.500 22 9.300 22c1.200 0 1.700-.6 2.700-.6s1.500.6 2.700.6C17.500 22 21 17.500 21 12.500 21 6 15 4.500 12 7.500z" fill="#f0323c"/><path d="M12 7.500C12 5 12.500 3.500 14 2" fill="none" stroke="#7a4522" stroke-width="2" stroke-linecap="round"/><path d="M13 5c2-3 5-3 6-2.500C18.500 5 16 6.500 13 5z" fill="#3fae45"/><path d="M6.500 11c.3-1.500 1.300-2.300 2.500-2.500" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round" opacity=".8"/></svg>',
  gw:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.600 7.200.8-5.400 4.800 1.500 7.100L12 17.700 5.700 21.300l1.500-7.100L1.800 9.400 9 8.600z" fill="currentColor" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/></svg>'};
const kal=n=>`<img src="img/kal/${n}.webp" alt="">`,kul=(...k)=>`<i class="laku">${k.map(c=>`<u style="background:${c}"></u>`).join('')}</i>`;
const TIK={mix:'<b class="lagl">?!</b>',kolory:kul('#f0323c','#ffd21f','#2b7fff'),ksztalty:'<svg viewBox="0 0 60 34" aria-hidden="true"><circle cx="12" cy="19" r="10" fill="#2b7fff"/><path d="M34 7l11 21H23z" fill="#ff8a1c"/><rect x="42" y="11" width="16" height="16" rx="2" fill="#34b944"/></svg>',liczenie:`<i class="laku">${ik.jab.repeat(3)}</i>`,litery:'<b class="lagl">A B</b>',gloski:'<b class="lagl">M…</b>',dodawanie:'<b class="lagl">2+3</b>',mnozenie:'<b class="lagl">6×7</b>',ortografia:'<b class="lagl">ó/u</b>',angielski:'<b class="lagl">dog</b>'};
const X_=w=>`<button type="button" class="laz" data-w="${w}" aria-label="Zamknij">×</button>`,wyb=g=>`<div class="lawi" role="group" aria-label="Wiek">${Object.entries(P.WIEK).filter(([,w])=>!w.czyta).map(([k,w])=>`<button type="button" data-wiek="${k}" data-g="${g}">${w.n}</button>`).join('')}</div><div class="late" data-g="${g}" role="group" aria-label="Temat"></div>`;
D.body.insertAdjacentHTML('beforeend',`<section id="lab" aria-label="Labirynt przygód"><canvas id="laC"></canvas>
 <div id="laH"><div id="laKr" aria-label="Postęp pytań"></div><div id="laJ">${ik.jab}<b>0</b></div><button type="button" id="laM" aria-label="Przerwa">${ik.menu}</button></div>
 <button type="button" id="laPy" data-w="powtorz"><i>${ik.glos}</i><b></b></button><div id="laNa" role="status"></div><div id="laOdp" role="group" aria-label="Wybierz odpowiedź" hidden></div>
 <div class="lab" id="laW"><div class="kar">${X_('zamknij')}<h2>Labirynt przygód</h2><div id="laOb"><img id="laAvatar" src="${IMG}jez.webp" alt="Twój awatar"><img src="${IMG}domek.webp" alt=""></div><p>Poprowadź swojego awatara do domku! Odpowiadaj na pytania, aby otwierać kolejne przejścia.</p>${wyb('ja')}<button type="button" class="lag" data-w="graj">Gramy!</button><div class="la2"><button type="button" class="laj" data-w="online">Przewodnik<small>na 2 telefony</small></button><button type="button" class="laj" data-w="zasady">${ik.glos}Zasady</button></div></div></div>
 <div class="lab" id="laO"><div class="kar">${X_('menu')}<h2>Przewodnik</h2><p>Jedno dziecko prowadzi swojego awatara we mgle. Drugie widzi drogę i pytania i mówi, którędy iść. Potem zmiana!</p><button type="button" class="lag" data-w="nowy">Załóż pokój</button><p class="wolub">albo dołącz do znajomych</p><form class="woj"><input id="laKo" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters" spellcheck="false"><button disabled>Dołącz</button></form><p class="woe" id="laE" role="alert"></p></div></div>
 <div class="lab" id="laP"><div class="kar">${X_('wyjdz')}<div id="laKq"><div><p class="wok">Kod pokoju</p><div id="laKod"></div><button type="button" class="laj" data-w="link" id="laLi">Wyślij link</button></div><div id="laQr"></div></div><div id="laPl"></div><div id="laOp">${wyb('pokoj')}</div><p id="laMs"></p><button type="button" class="lag" data-w="start" id="laSt">Start</button></div></div>
 <div class="lab" id="laRo"><div class="kar"><h2></h2><div id="laRi"></div><p></p></div></div>
 <div class="lab" id="laR"><div class="kar"><h2></h2><div id="laGw"></div><div id="laRk"></div><p id="laPk"></p><p id="laRm"></p><button type="button" class="lag" data-w="dalej" id="laDa">Następny labirynt</button><button type="button" class="laj" data-w="zmien" id="laZm">Zmień pytania</button><button type="button" class="laj" data-w="wyjdz">Wyjdź</button></div></div>
 <div class="lab" id="laQ"><div class="kar"><h2>Przerwa</h2><button type="button" class="lag zie" data-w="wroc">${ik.ok}Gram dalej</button><label class="lasw"><b>Dźwięki i głos</b><input type="checkbox" id="laDz"><span></span></label><button type="button" class="laj" data-w="wyjdz">Wyjdź z gry</button></div></div></section>`);
const R=Q('#lab'),C=Q('#laC'),X=C.getContext('2d'),okno=id=>D.querySelectorAll('#lab .lab').forEach(e=>e.classList.toggle('on','#'+e.id===id));
/* ---------- grafika ---------- */
const O={};function obr(n,src){if(!O[n]){O[n]=new Image();O[n].src=src||IMG+n+'.webp'}return O[n]}const jest=i=>i&&i.complete&&i.naturalWidth>0;
const poprawnyAv=a=>Number.isInteger(a)&&a>=0&&a<10;
const profilAv=()=>typeof avSel!=='undefined'&&poprawnyAv(avSel)?avSel:-1;
// Obrazki są dokładnie tymi samymi awatarami, które wybiera się w profilu.
const awatarSrc=a=>poprawnyAv(a)?`img/av${a+1}.webp`:IMG+'jez.webp';
const awatarObr=a=>poprawnyAv(a)?obr('profil_'+a,awatarSrc(a)):null;
const awatarRundy=()=>N.room&&N.room.players.find(p=>p.id===N.room.kto)?.av;
function pokazAwatar(){const a=Q('#laAvatar');if(a)a.src=awatarSrc(profilAv());awatarObr(profilAv())}
function wczytaj(){awatarObr(G?G.av:profilAv());for(const k of['przod','tyl','bok'])for(let i=0;i<4;i++)obr(`j_${k}_${i}`);for(const n of['k_1','k_2','k_3','domek','liscie','o_kwiaty','o_grzyby','o_staw','o_pien','o_drzewo'])obr(n);obr('morze','img/mapa/morze.webp');for(const z of ZNAK)obr('g_'+z,`img/bomba/g_${z}_rad.webp`)}
/* ---------- stan ---------- */
const N={ws:null,on:false,room:null,you:null,key:'',code:'',hb:0,tries:0};
let G=null; // {m, post, rola:'sam'|'idzie'|'mapa', stan:'gra'|'dom'|'wynik', nr, q (numer aktywnego pytania albo -1), kol:[]}
let wiek=lsGet('wypatrz.lab.wiek','')||'maly',temat=lsGet('wypatrz.lab.temat','')||'mix',byly=[],nrLab=0;if(!P.WIEK[wiek]||P.WIEK[wiek].czyta)wiek='maly';if(temat!=='mix'&&!P.WIEK[wiek].t.includes(temat))temat='mix';
let vw=0,vh=0,dpr=1,raf=0,ost=0,U=null,swiat=null,cz=[],naz=[],palec=null,kamY=null,kamX=0,bez=0,ileP=0,H=null,kret=null,scT=0; // H – jeżyk: {a,b,q,x,y,kier,tr:[],fr}
const teraz=()=>performance.now(),wyslij=o=>{try{if(N.ws&&N.ws.readyState===1)N.ws.send(JSON.stringify(o))}catch(e){}},ogr=(x,a,b)=>x<a?a:x>b?b:x;
/* ---------- dźwięk i głos ---------- */
let A=null,bufor={},mowa=null,kolej=0;const cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
function au(){try{A=A||new (window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume()}catch(e){}return A}
function ton(f,d,o,g,ty,f2){const t=A.currentTime,s=A.createOscillator(),q=A.createGain();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t+o);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+o+d);q.gain.setValueAtTime(.0001,t+o);q.gain.exponentialRampToValueAtTime(g,t+o+.01);q.gain.exponentialRampToValueAtTime(.0008,t+o+d);s.connect(q).connect(A.destination);s.start(t+o);s.stop(t+o+d+.05)}
function dz(k,v){if(cicho()||!au())return;try{
  if(k==='tup')ton(210+(v||0)*40,.05,0,.05,'sine',150);else if(k==='jab'){ton(740,.09,0,.12,'sine',1100);ton(1180,.10,.06,.08,'sine')}else if(k==='pyt')[523,659].forEach((f,i)=>ton(f,.14,i*.10,.10));
  else if(k==='dobrze')[659,784,1047,1319].forEach((f,i)=>ton(f,.22,i*.08,.12));else if(k==='kret'){ton(180,.22,0,.16,'triangle',420);ton(520,.10,.24,.10,'square',380);ton(520,.10,.38,.10,'square',340)}
  else if(k==='dom')[523,659,784,1047,784,1047,1319].forEach((f,i)=>ton(f,.30,i*.13,.13));else if(k==='nie')ton(230,.12,0,.08,'triangle',190);else if(k==='klik')ton(440,.07,0,.07,'sine',560)}catch(e){}}
const wibr=v=>{if(navigator.vibrate&&!cicho())try{navigator.vibrate(v)}catch(e){}};
const nagr=n=>bufor[n]||(bufor[n]=fetch('audio/labirynt/'+P.plik(n)+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,zl)=>au().decodeAudioData(b,ok,zl))).catch(e=>{delete bufor[n];throw e}));
function milcz(){kolej++;if(mowa){try{mowa.stop()}catch(e){}mowa=null}R.classList.remove('mowi')}
async function mow(l,sila){milcz();if((cicho()&&!sila)||!au())return;const t=kolej,b=l.map(n=>nagr(n).catch(()=>null));for(const p of b){const x=await p;if(t!==kolej)return;if(!x)continue;await new Promise(ok=>{const s=A.createBufferSource();s.buffer=x;s.connect(A.destination);s.onended=ok;mowa=s;R.classList.add('mowi');s.start();setTimeout(ok,x.duration*1000+600)});if(t!==kolej)return}mowa=null;R.classList.remove('mowi')}
let blok=null;async function czuwaj(on){try{if(!on){if(blok){blok.release().catch(()=>{});blok=null}return}if(navigator.wakeLock&&!blok){blok=await navigator.wakeLock.request('screen');blok.addEventListener('release',()=>{blok=null})}}catch(e){}}
/* ---------- układ: cały labirynt w świecie, kamera jedzie za jeżykiem ---------- */
const kx=c=>c%G.m.W,ky=c=>Math.floor(c/G.m.W),sx=c=>U.x0+(kx(c)+.5)*U.k,sy=c=>U.y0+(ky(c)+.5)*U.k;
function uklad(){
  vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,Math.sqrt(3e6/(vw*vh))));C.width=Math.round(vw*dpr);C.height=Math.round(vh*dpr);if(!G)return;
  const {W,H:Hh}=G.m,hud=Q('#laH').offsetHeight||62,mapa=G.rola==='mapa',gora=hud;let k=Math.min((vw-14)/(W+.84),112);if(vw>vh)k=Math.min(k,Math.max(58,vh/7.2));if(k<54)k=ogr(vw*.165,54,66); // szeroki labirynt nie maleje, tylko wystaje poza ekran, a kamera jedzie za jeżykiem
 
  const sw=W*k,wys=(Hh+2.35)*k,sz=Math.max(vw,sw+k*.96);U={k,sz,x0:(sz-sw)/2,y0:1.45*k,wys,hud,gora,kw:k*.73,mapa};swiat=null;pary=null;kamY=null;kamera(1)}
function kamera(dt){if(!U)return;const min=-U.gora,max=Math.max(min,U.wys+10-vh);let c;if(U.wys<=vh-U.gora)c=-(U.gora+(vh-U.gora-U.wys)/2);else c=ogr((H?H.y:0)-vh*(G.q>=0&&G.rola==='sam'?.47:.60),min,max);const d=ogr((H?H.x:0)-vw/2,0,U.sz-vw),t=1-Math.exp(-dt/.22),raz=kamY==null||dt===1;kamY=raz?c:kamY+(c-kamY)*t;kamX=raz?d:kamX+(d-kamX)*t}
/* świat rysujemy raz: wyspa, żywopłot i wycięte w nim ścieżki; żywopłot ma wysokość, więc od góry widać jego ścianę */
function rysSwiat(){
  const m=G.m,k=U.k,c=D.createElement('canvas'),z=Math.min(dpr,2);c.width=Math.ceil(U.sz*z);c.height=Math.ceil((U.wys+k*.4)*z);const x=c.getContext('2d');x.scale(z,z);const los=S.losy(m.ziarno+5),x0=U.x0-k*.10,y0=U.y0-k*.10,w=m.W*k+k*.20,h=m.H*k+k*.20,r=k*.34,L=O.liscie;
  const lisc=(cx,ciem)=>{const p=jest(L)?cx.createPattern(L,'repeat'):null;if(p){const s=k*2.6/L.naturalWidth;p.setTransform(new DOMMatrix().scale(s*(ciem?.8:1)));cx.fillStyle=p}else cx.fillStyle=ciem?'#2c7a35':'#4bb049'};
  // Skała wyspy, jasna linia piany i przestrzenny taras. Korytarze nadal mają tę samą siatkę kolizji.
  const obrys=(dy,pad=0)=>{x.beginPath();x.roundRect(x0-pad,y0+dy-pad,w+2*pad,h+2*pad,r+pad)};
  x.save();x.shadowColor='#07537770';x.shadowBlur=18;x.shadowOffsetY=9;obrys(k*.43,k*.30);x.fillStyle='#22cfc9';x.fill();x.restore();
  obrys(k*.46,k*.25);x.strokeStyle='#c8ffffcf';x.lineWidth=k*.09;x.stroke();
  const skala=x.createLinearGradient(0,y0,0,y0+h+k*.52);skala.addColorStop(0,'#e1a15b');skala.addColorStop(.7,'#cd8040');skala.addColorStop(1,'#804321');
  obrys(k*.43,k*.14);x.fillStyle=skala;x.fill();
  // Okrągłe, cieniowane fragmenty skały na brzegu wyspy.
  for(let j=0;j<m.W*5;j++){const px=x0+(j+.5)/(m.W*5)*w,py=y0+h+k*(.20+los()*.12),rr=k*(.13+los()*.07),g=x.createRadialGradient(px-rr*.3,py-rr*.5,0,px,py,rr);g.addColorStop(0,'#f8be76');g.addColorStop(.55,'#c87a3d');g.addColorStop(1,'#814721');x.fillStyle=g;x.beginPath();x.ellipse(px,py,rr,rr*1.14,0,0,TAU);x.fill()}
  obrys(k*.13,k*.14);x.fillStyle='#e7ae65';x.fill();
  obrys(k*.02,k*.12);x.fillStyle='#ffe2a1';x.fill();
  lisc(x,1);obrys(k*.19);x.fill();x.fillStyle='rgba(8,50,24,.35)';x.fill();
  lisc(x);obrys(0);x.fill();x.fillStyle='rgba(156,235,65,.19)';x.fill();
  // Górny brzeg krzewów, światło od lewej i piaskowy korytarz w zagłębieniu.
  const sc=(g,dy,kw=U.kw)=>{g.lineWidth=kw;g.lineCap=g.lineJoin='round';g.beginPath();for(const a of m.zyje)for(const b of m.pol[a])if(b>a){g.moveTo(sx(a),sy(a)+dy);g.lineTo(sx(b),sy(b)+dy)}g.stroke()},war=()=>{const q=D.createElement('canvas');q.width=c.width;q.height=c.height;const g=q.getContext('2d');g.scale(z,z);return[q,g]};
  x.strokeStyle='#c1e45780';sc(x,-k*.05,U.kw+k*.065);
  const[A1,a]=war();a.strokeStyle='#000';sc(a,0);a.globalCompositeOperation='source-in';lisc(a,1);a.fillRect(0,0,U.sz,U.wys+k);a.globalCompositeOperation='source-atop';a.fillStyle='rgba(44,43,9,.56)';a.fillRect(0,0,U.sz,U.wys+k);
  const[B1,b]=war();b.strokeStyle='#000';sc(b,k*.19);b.globalCompositeOperation='source-in';const piasek=b.createLinearGradient(0,y0,0,y0+h);piasek.addColorStop(0,'#ffd891');piasek.addColorStop(.55,'#ffe9b5');piasek.addColorStop(1,'#fbc97e');b.fillStyle=piasek;b.fillRect(0,0,U.sz,U.wys+k);b.globalCompositeOperation='source-atop';for(let i=0;i<m.W*m.H*35;i++){b.fillStyle=['#a86b3833','#fff7dbb0','#d4945160','#f3d597'][i%4];const q=k*(.008+los()*.019);b.beginPath();b.ellipse(U.x0+los()*m.W*k,U.y0+los()*m.H*k,q*1.3,q,0,0,7);b.fill()}
  b.globalCompositeOperation='destination-in';b.setTransform(1,0,0,1,0,0);b.drawImage(A1,0,0);
  x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(A1,0,0);x.drawImage(B1,0,0);x.restore();
  // ozdoby tam, gdzie nie ma ścieżek, i kwiatki na żywopłocie
  const kwi=(X0,Y0,s,kk)=>{x.fillStyle='rgba(6,46,22,.35)';x.beginPath();x.arc(X0,Y0+s*.4,s*1.1,0,7);x.fill();x.fillStyle=kk;for(let i=0;i<5;i++){const t=i*1.2566;x.beginPath();x.arc(X0+Math.cos(t)*s*.75,Y0+Math.sin(t)*s*.75,s*.55,0,7);x.fill()}x.fillStyle='#ffb52e';x.beginPath();x.arc(X0,Y0,s*.42,0,7);x.fill()};
  const oz=['o_kwiaty','o_grzyby','o_drzewo','o_staw','o_pien','o_kwiaty'];let i=Math.floor(los()*6);for(let q=0;q<m.W*m.H;q++)if(!m.zyje.has(q)){const o=O[oz[i++%6]],s=k*(1.04+los()*.10);if(jest(o))x.drawImage(o,sx(q)-s/2,sy(q)-s*.54,s,s)}
  for(let y=0;y<=m.H;y++)for(let u=0;u<=m.W;u++)if(los()<.30)kwi(U.x0+u*k+(los()-.5)*k*.12,U.y0+y*k+(los()-.5)*k*.12-k*.02,k*(.045+los()*.02),['#ffffff','#ff8fc2','#ffd93b','#c79bff'][Math.floor(los()*4)]);
  swiat={c,z,ok:jest(L)&&['o_kwiaty','o_grzyby','o_drzewo','o_staw','o_pien','domek'].every(n=>jest(O[n]))}}
/* ---------- chmury ---------- zasłaniają wszystko, czego jeżyk jeszcze nie odkrył, żeby z mapy nie dało się odgadnąć odpowiedzi.
   Widać tylko korytarze do najbliższego pytania; co jest za tabliczkami, okazuje się dopiero po wybraniu drogi. */
let pary=null,klab=null;
function odkryj(od){const m=G.m,n=od||teraz(),zap=new Set();m.pyt.forEach((q,i)=>q.drogi.forEach(d=>{if(!(d.dobra&&G.post.Q[i].zrobione))zap.add(d.c)}));let fala=[G.post.c],t=0;const byl=new Set(fala);while(fala.length){const nast=[];for(const c of fala){if(!G.odk.has(c))G.odk.set(c,n+t*70);for(const q of m.pol[c])if(!byl.has(q)&&!zap.has(q)){byl.add(q);nast.push(q)}}fala=nast;t++}G.odkT=n}
function odkryjDroge(l){const n=teraz();l.forEach((c,i)=>{if(!G.odk.has(c))G.odk.set(c,n+i*90)});G.odkT=n}
function klebek(){const c=D.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),g=x.createLinearGradient(56,6,96,158);g.addColorStop(0,'#ffffff');g.addColorStop(.24,'#f8fcff');g.addColorStop(.52,'#d9eaf8');g.addColorStop(1,'#a8cbe9');x.fillStyle=g;x.beginPath();x.arc(80,80,78,0,7);x.fill();x.globalCompositeOperation='destination-in';const m=x.createRadialGradient(80,80,70,80,80,79);m.addColorStop(0,'#000');m.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=m;x.fillRect(0,0,160,160);return c}
function ukladChmur(){const m=G.m,k=U.k,los=S.losy(m.ziarno+77),kr=.33*k,P_=[],od=(px,py,a,b)=>{const ax=sx(a),ay=sy(a),bx=sx(b),by=sy(b),dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?ogr(((px-ax)*dx+(py-ay)*dy)/l,0,1):0;return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
  for(let y=U.y0-k*1.50;y<U.y0+(m.H+.12)*k;y+=kr)for(let x=U.x0-k*.34;x<U.x0+(m.W+.38)*k;x+=kr){const X0=x+(los()-.5)*kr*.75,Y0=y+(los()-.5)*kr*.75,rr=k*(.38+los()*los()*.25),za=[];for(const a of m.zyje){if(Math.abs(sx(a)-X0)>2*k||Math.abs(sy(a)-Y0)>2*k)continue;if(od(X0,Y0,a,a)<rr*.86+k*.29)za.push([a,a]);for(const b of m.pol[a])if(b>a&&od(X0,Y0,a,b)<rr*.86+k*.29)za.push([a,b])}
    if(Math.abs(X0-sx(m.meta))<k*.72+rr*.7&&Y0<sy(m.meta)&&Y0>sy(m.meta)-k*2.2)za.push([m.meta,m.meta]);P_.push({x:X0,y:Y0,r:rr,za,f:los()*6})}
  // na każdej zakrytej kratce i między nimi leży jeszcze własny obłok, żeby nigdzie nie wystawał kawałek ukrytej ścieżki
  const odp=new Set(m.pyt.flatMap(q=>q.drogi.map(d=>d.c*1e4+q.v)));for(const a of m.zyje){P_.push({x:sx(a),y:sy(a),r:k*.43,za:[[a,a]],f:los()*6});for(const b of m.pol[a])if(b>a&&!odp.has(a*1e4+b)&&!odp.has(b*1e4+a))P_.push({x:(sx(a)+sx(b))/2,y:(sy(a)+sy(b))/2,r:k*.43,za:[[a,a],[b,b]],f:los()*6})}
  P_.sort((a,b)=>a.y+a.r*.5-b.y-b.r*.5);
  const z=Math.min(dpr,2),c=D.createElement('canvas');c.width=Math.ceil(U.sz*z);const nad=k*1.5;c.height=Math.ceil((U.wys+k*.5+nad)*z);pary={l:P_,c,z,nad,rys:false,kon:0}}
// jeden gotowy obrazek: wyspa, domek i na nich obłoki; w spokojnej chwili klatka kosztuje tyle samo co bez chmur
function rysChmury(n,cale){
  if(!pary)ukladChmur();klab=klab||klebek();const k=U.k;if(!pary.rys||n<pary.kon||G.odkT!==pary.odkT){
    // przerysowuje tylko ten kawałek, w którym obłoki właśnie się zmieniają: na słabszym telefonie odsłanianie zostaje płynne
    const dom=G.domT?G.domT+500:Infinity,B=pary.rys?[1e9,1e9,-1e9,-1e9]:[-k,-pary.nad,U.sz+k,U.wys+k],m=k*.2,nowe=!pary.rys||G.odkT!==pary.odkT;pary.odkT=G.odkT;pary.rys=true;pary.kon=0;
    const pierw=!isFinite(B[0])||B[0]<0&&B[2]>U.sz;for(const p of pary.l){if(nowe){p.t=dom+p.f*170;for(const[a,b]of p.za){const u=G.odk.get(a),v=G.odk.get(b);if(u!=null&&v!=null)p.t=Math.min(p.t,Math.max(u,v))}}const t=p.t;let s=1;
      if(t<Infinity){const q=(n-t)/520;if(q<1)pary.kon=Math.max(pary.kon,t+560);s=q<=0?1:q<.25?1+q*.5:Math.max(0,1.125*(1-(q-.25)/.75))}
      if(s!==p.s){const r=p.r*1.13;if(!cale&&!pierw&&(p.x+r<kamX-k||p.x-r>kamX+vw+k||p.y+r<kamY-k||p.y-r>kamY+vh+k)){pary.kon=n+1e4;continue} // poza ekranem: dorysuje się, gdy tam dojedziemy
        B[0]=Math.min(B[0],p.x-r);B[1]=Math.min(B[1],p.y-r);B[2]=Math.max(B[2],p.x+r+m);B[3]=Math.max(B[3],p.y+r+m);p.s=s}}
    if(B[2]>B[0]){const x=pary.c.getContext('2d'),z=pary.z,L=[];for(let i=0;i<4;i++){const o=i%2?pary.nad:0;B[i]=(i<2?Math.floor:Math.ceil)((B[i]+o)*z)/z-o} // pełne piksele, żeby nie było widać brzegu poprawki
      for(const p of pary.l){const r=p.r*p.s;if(p.s>.02&&p.x+r+m>B[0]&&p.x-r<B[2]&&p.y+r+m>B[1]&&p.y-r<B[3])L.push([p,r])}
      x.setTransform(z,0,0,z,0,pary.nad*z);x.save();x.beginPath();x.rect(B[0],B[1],B[2]-B[0],B[3]-B[1]);x.clip();x.clearRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);x.drawImage(swiat.c,0,0,swiat.c.width/swiat.z,swiat.c.height/swiat.z);if(!G.domT)domek(x,1);
      x.fillStyle='rgba(8,48,78,.20)';x.beginPath();for(const[p,q]of L){x.moveTo(p.x+k*.05+q,p.y+k*.15);x.arc(p.x+k*.05,p.y+k*.15,q,0,7)}x.fill();for(const[p,q]of L)x.drawImage(klab,p.x-q,p.y-q,2*q,2*q);x.restore()}}
  const c=pary.c,z=pary.z,g0=Math.max(-pary.nad,kamY),wy=Math.min(vh+20,c.height/z-pary.nad-g0);if(wy>0)X.drawImage(c,kamX*z,(g0+pary.nad)*z,vw*z,wy*z,kamX,g0,vw,wy)}
function domek(x,wd){const m=G.m,k=U.k,d=O.domek,ds=k*1.86;if(jest(d)){const w=ds*d.naturalWidth/d.naturalHeight;x.drawImage(d,sx(m.meta)-w*wd/2,sy(m.meta)-k*.02-ds*wd,w*wd,ds*wd)}}
/* ---------- drobna grafika ---------- */
const kolo=(x,y,r,k)=>{X.fillStyle=k;X.beginPath();X.arc(x,y,r,0,7);X.fill()};
function tekst(t,x,y,fs,k,mw,ob){X.font=`900 ${fs}px Nunito,sans-serif`;const z=Math.min(1,(mw||vw-24)/X.measureText(t).width);X.save();X.translate(x,y);X.scale(z,z);X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';if(ob){X.lineWidth=fs*.26;X.strokeStyle=ob;X.strokeText(t,0,0)}X.fillStyle=k;X.fillText(t,0,0);X.restore()}
function jablko(x,y,s){X.save();X.translate(x,y);X.scale(s/24,s/24);X.fillStyle='rgba(70,40,0,.22)';X.beginPath();X.ellipse(0,11,8,2.6,0,0,7);X.fill();X.fillStyle='#f0323c';X.beginPath();X.moveTo(0,-4);X.bezierCurveTo(-4,-8,-11,-6,-10,2);X.bezierCurveTo(-9,8,-5,11,-2.5,10.500);X.quadraticCurveTo(0,9.700,2.500,10.500);X.bezierCurveTo(5,11,9,8,10,2);X.bezierCurveTo(11,-6,4,-8,0,-4);X.fill();X.fillStyle='rgba(255,255,255,.7)';X.beginPath();X.ellipse(-5,-1.500,1.700,3,.5,0,7);X.fill();X.strokeStyle='#7a4522';X.lineWidth=2;X.lineCap='round';X.beginPath();X.moveTo(0,-4);X.quadraticCurveTo(.5,-8,2,-10);X.stroke();X.fillStyle='#3fae45';X.beginPath();X.moveTo(1,-6.500);X.quadraticCurveTo(5,-12,9,-9.500);X.quadraticCurveTo(6,-5,1,-6.500);X.fill();X.restore()}
function gwiazda(x,y,r,k){X.fillStyle=k;X.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-1.5708,q=i%2?r*.5:r;X.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}X.closePath();X.fill();X.lineJoin='round';X.lineWidth=r*.16;X.strokeStyle=k;X.stroke()}
const KS={kolo:(r)=>{X.arc(0,0,r,0,7)},kwadrat:r=>{X.roundRect(-r*.88,-r*.88,r*1.76,r*1.76,r*.12)},prostokat:r=>{X.roundRect(-r*1.1,-r*.60,r*2.2,r*1.2,r*.12)},trojkat:r=>{X.moveTo(0,-r);X.lineTo(r*1.05,r*.82);X.lineTo(-r*1.05,r*.82);X.closePath()},serce:r=>{X.moveTo(0,r*.95);X.bezierCurveTo(-r*1.7,-r*.15,-r*.85,-r*1.25,0,-r*.45);X.bezierCurveTo(r*.85,-r*1.25,r*1.7,-r*.15,0,r*.95)},ksiezyc:r=>{X.arc(0,0,r,.75,5.0);X.bezierCurveTo(-r*.35,-r*.55,-r*.35,r*.35,Math.cos(.75)*r,Math.sin(.75)*r);X.closePath()}},KSK={kolo:'#2b7fff',kwadrat:'#34b944',prostokat:'#8f4df0',trojkat:'#ff8a1c',serce:'#f0323c',ksiezyc:'#f5b400',gwiazda:'#ffc31f',kwiatek:'#ff6fb5'};
/* odpowiedź na tabliczce o boku s */
function odpowiedz(o,s){
  if(o.r==='kol'){kolo(0,0,s*.34,o.v);X.fillStyle='rgba(255,255,255,.45)';X.beginPath();X.ellipse(-s*.12,-s*.14,s*.10,s*.06,-.6,0,7);X.fill()}
  else if(o.r==='ks'){if(o.v==='gwiazda')gwiazda(0,s*.02,s*.33,KSK.gwiazda);else if(o.v==='kwiatek'){for(let i=0;i<6;i++)kolo(Math.cos(i*1.0472)*s*.20,Math.sin(i*1.0472)*s*.20,s*.135,KSK.kwiatek);kolo(0,0,s*.125,'#ffd21f')}else{X.fillStyle=KSK[o.v];X.beginPath();KS[o.v](s*.31);X.fill()}}
  else if(o.r==='jab'){const n=o.v,M=[[],[[0,0]],[[-.2,0],[.2,0]],[[0,-.17],[-.2,.17],[.2,.17]],[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]],[[-.22,-.2],[.22,-.2],[0,0],[-.22,.2],[.22,.2]],[[-.25,-.17],[0,-.17],[.25,-.17],[-.25,.17],[0,.17],[.25,.17]]][n],q=s*(n===1?.50:n<4?.38:.31);for(const[a,b]of M)jablko(a*s,b*s,q)}
  else if(o.r==='img'){const i=obr(o.v,o.v);if(jest(i)){const q=s*.86;X.drawImage(i,-q/2,-q/2,q,q)}}
  else tekst(o.v,0,s*.03,s*(o.v.length>2?.42:.58),'#0b1a4a',s*.84)}
/* tabliczki na drogach */
// W trybie solo można również dotknąć dużej odpowiedzi u dołu ekranu.
// Wybór uruchamia dokładnie ten sam ruch po korytarzu i tę samą walidację co przesuwanie palcem.
const kolNaz={'#f0323c':'czerwony','#2b7fff':'niebieski','#ffd21f':'żółty','#34b944':'zielony','#ff8a1c':'pomarańczowy','#8f4df0':'fioletowy','#ff6fb5':'różowy','#9a5b2c':'brązowy'};
const ksNaz={kolo:['●','koło'],kwadrat:['■','kwadrat'],trojkat:['▲','trójkąt'],serce:['♥','serce'],gwiazda:['★','gwiazda'],prostokat:['▬','prostokąt'],ksiezyc:['☾','księżyc'],kwiatek:['✿','kwiatek']};
function trescOdp(o){
  if(o.r==='kol')return [kolNaz[o.v]||'kolor',`<i class="laKol" style="--farba:${o.v}"></i>`];
  if(o.r==='ks'){const a=ksNaz[o.v];return [a[1],`<b class="laSymbol" style="color:${KSK[o.v]}">${a[0]}</b>`]}
  if(o.r==='jab')return [o.v+' jabłek',`<span class="laJablka">${ik.jab.repeat(o.v)}</span>`];
  if(o.r==='img')return [o.n||'obrazek',`<img src="${esc(o.v)}" alt="">`];
  return [o.v,`<b class="laSymbol">${esc(o.v)}</b>`]
}
let kluczOdp='';
function gotowyOdp(q){
  if(!G||!H||G.rola!=='sam'||G.stan!=='gra'||kret||!q)return false;
  const c=H.b==null?H.a:H.b;
  return c===q.v||c===q.przed
}
function wybierzOdp(nr){
  const q=G?.m.pyt[G.q],d=q?.drogi.find(v=>v.nr===nr);
  if(!gotowyOdp(q)||!d||G.post.Q[G.q].zamk.has(nr))return false;
  if(R.querySelector('.lab.on'))return false;
  palec=null;bez=teraz();return idz(d.c)
}
function pasekOdp(){
  const p=Q('#laOdp'),q=G?.m.pyt[G.q],on=!!(q&&G.rola==='sam'&&G.stan==='gra');
  p.hidden=!on;if(!on){kluczOdp='';return}
  const zam=G.post.Q[G.q].zamk,klucz=G.m.ziarno+':'+G.q+':'+[...zam].join(',');
  if(klucz!==kluczOdp){kluczOdp=klucz;p.innerHTML=q.drogi.map(d=>{const [n,t]=trescOdp(d.odp);return `<button type="button" class="laBrama" data-odp="${d.nr}" aria-label="${esc(n)}"${zam.has(d.nr)?' disabled':''}>${t}</button>`}).join('')}
  const got=gotowyOdp(q);for(const b of p.querySelectorAll('button'))b.disabled=!got||zam.has(+b.dataset.odp)
}
function tabliczki(n){
  const m=G.m,k=U.k;m.pyt.forEach((q,i)=>{const s=G.post.Q[i];if(s.zrobione&&!G.znik[i]||!G.odk.has(q.v))return;const zn=G.znik[i]?(n-G.znik[i])/450:0;if(zn>1)return;
    for(const d of q.drogi){const x=sx(d.c),y=sy(d.c),zam=s.zamk.has(d.nr),akt=s.zadane,t=ogr((n-(G.pok[i]||n))/320,0,1),e=akt?1+.35*Math.sin(t*Math.PI)*(1-t):1,b=k*(akt?.86:.50)*e*(zam?.62:1)*(d.dobra&&zn?1+zn*.4:1);if(zn&&!d.dobra)continue;
      X.save();X.translate(x,y-(d.dobra&&zn?zn*k*.9:0)-k*.03+(akt&&!zam?Math.sin(n*.004+d.nr*2)*k*.018:0));if(zn)X.globalAlpha=1-zn;if(zam){X.rotate(.22);X.globalAlpha*=.62}
      // Każda bramka ma identyczną ramę w trybie solo; wygląd nie zdradza odpowiedzi.
       X.fillStyle='rgba(54,37,11,.32)';X.beginPath();X.ellipse(0,b*.43,b*.57,b*.24,0,0,TAU);X.fill();
       X.fillStyle='#8c471b';X.beginPath();X.roundRect(-b*.49,-b*.43+b*.13,b*.98,b*.91,b*.17);X.fill();
       const rama=X.createLinearGradient(0,-b*.5,0,b*.52);rama.addColorStop(0,G.rola==='sam'?'#ffd66f':ZNK[d.kol]);rama.addColorStop(1,G.rola==='sam'?'#c8802e':ZNK[d.kol]);X.fillStyle=rama;X.beginPath();X.roundRect(-b/2,-b/2,b,b,b*.20);X.fill();
       X.strokeStyle='#fff2bda0';X.lineWidth=b*.045;X.stroke();
       X.fillStyle='#fffdf2';X.beginPath();X.roundRect(-b*.41,-b*.41,b*.82,b*.82,b*.14);X.fill();
      if(G.rola==='idzie'){const g=O['g_'+ZNAK[d.kol]],q_=b*.86;if(jest(g))X.drawImage(g,-q_/2,-q_/2,q_,q_)}
      else if(akt){X.save();X.beginPath();X.roundRect(-b/2+b*.06,-b/2+b*.06,b*.88,b*.88,b*.19);X.clip();odpowiedz(d.odp,b*(U.mapa?.80:.91));X.restore();if(U.mapa){const g=O['g_'+ZNAK[d.kol]],q_=b*.62;kolo(b*.40,b*.40,q_*.56,'#fff');if(jest(g))X.drawImage(g,b*.40-q_/2,b*.40-q_/2,q_,q_)}}
      else tekst('?',0,b*.03,b*.66,'#1769d6');
      if(zam){X.strokeStyle='#e0333f';X.lineWidth=b*.12;X.lineCap='round';X.beginPath();X.moveTo(-b*.28,-b*.28);X.lineTo(b*.28,b*.28);X.moveTo(b*.28,-b*.28);X.lineTo(-b*.28,b*.28);X.stroke()}X.restore()}})}
/* ---------- cząstki ---------- */
const KON=['#ff5d5d','#ffd21f','#5fd36a','#3f8fe0','#c06bf0','#ff9a3d'];
function sypnij(x,y,n,v,typ,k){for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.9);cz.push({t:typ,x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-(typ==='k'?v*.5:0),r:Math.random()*6,w:(Math.random()-.5)*14,k:k||KON[i%6],s:typ==='k'?7+Math.random()*8:3+Math.random()*5,z:0,l:typ==='k'?2.4:.6})}}
function czastki(dt){for(const p of cz){p.z+=dt;const o=p.t==='k'?1.6:3;p.vx*=Math.exp(-o*dt);p.vy=p.vy*Math.exp(-o*dt)+(p.t==='k'?600:0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.w*dt}cz=cz.filter(p=>p.z<p.l);for(const p of cz){X.save();X.globalAlpha=Math.min(1,(p.l-p.z)*3);X.translate(p.x,p.y);if(p.t==='k'){X.rotate(p.r);X.scale(1,Math.cos(p.z*7+p.r));X.fillStyle=p.k;X.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6)}else gwiazda(0,0,p.s*(1-p.z/p.l)+.1,p.k);X.restore()}X.globalAlpha=1}
/* ---------- jeżyk chodzi po korytarzach ---------- */
const PRED={maly:4.2,sredni:4.8,duzy:5.4};
const dost=c=>G.odk.has(c)||m_pyt(c); // wejść można na to, co widać, i na tabliczki najbliższego pytania
const m_pyt=c=>G.m.pyt.some((q,i)=>!G.post.Q[i].zrobione&&G.odk.has(q.v)&&q.drogi.some(d=>d.c===c));
function doKratki(e){const r=C.getBoundingClientRect(),x=(e.clientX-r.left+kamX-U.x0)/U.k,y=(e.clientY-r.top+kamY-U.y0)/U.k,m=G.m;let naj=-1,od=.86;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const a=Math.floor(x)+dx,b=Math.floor(y)+dy;if(a<0||b<0||a>=m.W||b>=m.H)continue;const c=b*m.W+a;if(!m.zyje.has(c)||!dost(c))continue;const q=Math.hypot(x-a-.5,y-b-.5);if(q<od){od=q;naj=c}}return naj}
function idz(cel){ // prowadzi tylko drogą po korytarzach, i tylko gdy jest krótka: przez żywopłot przeskoczyć się nie da
  if(!G||G.stan!=='gra'||G.rola==='mapa'||kret||cel<0||!H)return false;const od=H.b!=null?H.b:H.a;if(cel===od&&!H.tr.length)return true;const t=S.trasa(G.m,od,cel,7);if(!t)return false;const dl=t.length-1,m=G.m,pr=Math.abs(cel%m.W-od%m.W)+Math.abs(Math.floor(cel/m.W)-Math.floor(od/m.W));if(dl>Math.max(3,pr+2))return false;
  const tr=[];for(const c of t.slice(1)){if(G.post.zamknieta(c)||!dost(c)){if(!tr.length){dz('nie')}break}tr.push(c);const i=m.pyt.findIndex(q=>q.drogi.some(d=>d.c===c));if(i>=0&&!G.post.Q[i].zrobione)break} // na tabliczce się zatrzymuje, żeby wybór był świadomy
  if(!tr.length)return false;if(H.b!=null&&tr[0]===H.a){const a=H.a;H.a=H.b;H.b=a;H.q=1-H.q;tr.shift()}H.tr=tr;return true}
function ruch(dt){
  if(!H)return;const v=PRED[G.m.wiek]||4.6;if(H.b==null&&H.tr.length)rusz();if(H.b!=null){H.q+=dt*v*(kret?.9:1)*(G.rola==='mapa'?1+H.tr.length*.35:1);H.fr+=dt*11;if(Math.floor(H.fr)%2===0&&H.tp!==Math.floor(H.fr)){H.tp=Math.floor(H.fr);if(G.rola!=='mapa')dz('tup',Math.random())}
    if(H.q>=1){const c=H.b;H.a=c;H.b=null;H.q=0;doszedl(c);if(H.tr.length&&H.b==null)rusz()}}
  const a=H.a,b=H.b==null?a:H.b;H.x=sx(a)+(sx(b)-sx(a))*H.q;H.y=sy(a)+(sy(b)-sy(a))*H.q+U.k*.06}
function rusz(){H.b=H.tr.shift();H.q=0;const m=G.m,dx=H.b%m.W-H.a%m.W,dy=Math.floor(H.b/m.W)-Math.floor(H.a/m.W);H.kier=dx>0?1:dx<0?3:dy>0?2:0}
function doszedl(c){
  if(H.auto){if(G.rola==='idzie'){G.post.krok(c);wyslij({t:'lab:krok',c})}else if(G.rola==='sam')G.post.krok(c);if(!H.tr.length){const f=H.auto;H.auto=null;f()}return}
  const e=G.post.krok(c);if(!e)return;if(G.rola==='idzie')wyslij({t:'lab:krok',c});for(const z of e)zdarz(z)}
/* ---------- co się dzieje po drodze ---------- */
const los1=l=>l[Math.floor(Math.random()*l.length)];
function zdarz(e){
  const n=teraz(),m=G.m,k=U.k;bez=n;
  if(e.z==='jab'){dz('jab');sypnij(sx(e.c),sy(e.c),7,150,'g','#ffe95c');naz.push({t:n,x:sx(e.c),y:sy(e.c)});licznik()}
  else if(e.z==='pyt'){const q=m.pyt[e.q];G.q=e.q;G.pok[e.q]=n;ileP=0;dz('pyt');wibr(20);if(G.rola!=='idzie'){const p=Q('#laPy');Q('#laPy b').textContent=q.znak&&q.temat!=='gloski'?q.znak:q.tekst;p.classList.toggle('dl',!q.znak||q.temat==='gloski');p.classList.add('on');mow(q.mow)}else{Q('#laNa').textContent='Zapytaj, w którą stronę!';mow(['zapytaj'])}}
  else if(e.z==='dobrze'){const q=m.pyt[e.q],d=q.drogi[e.nr];G.q=-1;G.znik[e.q]=n;odkryj();Q('#laPy').classList.remove('on');Q('#laNa').textContent='';dz('dobrze');wibr([20,40,20]);sypnij(sx(d.c),sy(d.c),22,300,'g');for(let i=0;i<e.ile;i++)naz.push({t:n+i*130,x:sx(d.c)+(i-1)*k*.2,y:sy(d.c)});licznik();if(G.rola==='idzie')mow([los1(['dobrze1','dobrze2','dobrze3','dobrze4'])]);else mow([los1(['dobrze1','dobrze2','dobrze3','dobrze4']),...q.po])}
  else if(e.z==='zle'){const q=m.pyt[e.q],d=q.drogi[e.nr],T_=S.trasa(m,d.c,d.kres),stoj=T_.length>1?T_[T_.length-2]:q.v,t=S.trasa(m,d.c,stoj).slice(1),wraca=()=>{const p=S.trasa(m,stoj,q.v).slice(1);kret={...kret,wraca:teraz()};if(G.rola!=='mapa'){H.tr=p;H.auto=()=>{kret=null;bez=teraz();if(G&&G.rola==='sam'&&G.q>=0)setTimeout(()=>{if(G&&G.q>=0&&!mowa)mow(m.pyt[G.q].mow)},500)};if(!p.length){const f=H.auto;H.auto=null;f()}}else kret=null};
    odkryjDroge(T_);H.tr=t;kret={c:d.kres,t:0,r:1+Math.floor(Math.random()*3)};const buch=()=>{if(!G)return;kret.t=teraz();dz('kret');wibr([60,40,60]);sypnij(sx(d.kres),sy(d.kres),14,220,'g','#b5794a');mow([los1(['kret1','kret2','kret3','kret4','kret5'])]);H.skok=teraz();{const dx=kx(d.kres)-kx(stoj),dy=ky(d.kres)-ky(stoj);H.kier=dx>0?1:dx<0?3:dy>0?2:0}setTimeout(()=>{if(G&&kret)wraca()},1900)};
    if(G.rola==='mapa'){setTimeout(()=>{if(G&&kret)buch()},420)}else{H.auto=buch;if(!t.length){H.auto=null;buch()}}}
  else if(e.z==='dom'){G.stan='dom';G.domT=n;G.odkT=n;if(pary)pary.rys=false; /* w domku chmury odpływają i widać cały labirynt */Q('#laPy').classList.remove('on');Q('#laNa').textContent='';H.tr=[];dz('dom');wibr([40,60,40,60,120]);const b=G.post.bledy;setTimeout(()=>{if(G&&G.stan==='dom'){sypnij(sx(m.meta),sy(m.meta)-U.k*.6,90,620,'k');mow(b===0?['dom','super']:['dom'])}},380);if(G.rola==='sam')setTimeout(()=>{if(G&&G.stan==='dom')wynik()},b===0?4300:3000)}
}
function licznik(){Q('#laJ b').textContent=G.post.jab;const e=Q('#laJ');e.classList.remove('w');void e.offsetWidth;e.classList.add('w');Q('#laKr').classList.toggle('du',G.m.pyt.length>6);Q('#laKr').innerHTML=G.m.pyt.map((q,i)=>`<i class="${G.post.Q[i].zrobione?(G.post.Q[i].proby?'tak zl':'tak'):G.q===i?'ak':''}"></i>`).join('')}
/* ---------- rysowanie ---------- */
function rysJez(n){
  const k=U.k,idzie=H.b!=null;if(idzie||kret)H.st=n;if(!idzie&&n-(H.st||0)>380&&G.stan==='gra')H.kier=2;if(H.kier===1)H.lew=false;else if(H.kier===3)H.lew=true;const ka=['tyl','bok','przod','bok'][H.kier],f=idzie?Math.floor(H.fr)%4:0,i=O[`j_${ka}_${f}`],s=k*1.30;let x=H.x,y=H.y,z=1,al=1;
  if(G.stan==='dom'){const q=ogr((n-G.domT)/900,0,1);y-=q*k*.62;z=1-q*.62;al=q>.8?1-(q-.8)*5:1}if(H.skok&&n-H.skok<420){const q=(n-H.skok)/420;y-=Math.sin(q*Math.PI)*k*.34}
  X.save();X.globalAlpha=.26*al;X.fillStyle='#5a3a00';X.beginPath();X.ellipse(H.x,H.y+k*.27,k*.34*z,k*.10*z,0,0,7);X.fill();X.globalAlpha=al;X.translate(x,y-k*.05+(idzie?0:Math.sin(n*.004)*k*.010));const av=awatarObr(G.av);
   if(jest(av)){
     // Pełna sylwetka lub oryginalny okrągły awatar profilu, animowany po tej samej trasie.
     const hop=idzie?Math.abs(Math.sin(H.fr*Math.PI/2))*k*.10:0,sz=k*(G.av<6?.86:.98),ratio=av.naturalWidth/av.naturalHeight,aw=ratio>=1?sz:sz*ratio,ah=ratio>=1?sz/ratio:sz;
     X.scale(z,z);X.translate(0,-hop);if(idzie)X.rotate(Math.sin(H.fr*1.5)*.064);
     if(G.av<6){X.fillStyle='#a96828';X.beginPath();X.ellipse(0,k*.24,sz*.48,sz*.20,0,0,TAU);X.fill();X.fillStyle='#ffd978';X.beginPath();X.ellipse(0,k*.18,sz*.47,sz*.17,0,0,TAU);X.fill()}
     X.drawImage(av,-aw/2,k*.22-ah,aw,ah)
   }else if(!poprawnyAv(G.av)){X.scale((H.kier===3||H.kier===0&&H.lew?-1:1)*z,z);if(jest(i))X.drawImage(i,-s/2,-s*.54,s,s)}else{X.fillStyle='#ffde75';X.beginPath();X.arc(0,-k*.22,k*.30,0,TAU);X.fill();tekst('…',0,-k*.22,k*.28,'#704619')}X.restore()}
function rysuj(dt){
  const n=teraz(),m=G.m,k=U.k;X.setTransform(dpr,0,0,dpr,0,0);const M=O.morze;X.fillStyle='#19b6df';X.fillRect(0,0,vw,vh);if(jest(M)){const z=Math.max(vw/M.naturalWidth,vh/M.naturalHeight);X.drawImage(M,(vw-M.naturalWidth*z)/2,(vh-M.naturalHeight*z)/2,M.naturalWidth*z,M.naturalHeight*z)}
  if(!swiat||!swiat.ok&&n-scT>300){scT=n;rysSwiat();if(pary)pary.rys=false}X.translate(-kamX,-kamY);const przed=G.stan!=='dom';rysChmury(n);
  for(const q of m.jablka){const t=G.odk.get(q);if(!G.post.zeb.has(q)&&t<n){const e=ogr((n-t-180)/260,0,1);if(e>0)jablko(sx(q),sy(q)+Math.sin(n*.003+q)*k*.02,k*.40*e*(1+.3*Math.sin(e*Math.PI)))}} // te pod chmurami pojawiają się dopiero po odsłonięciu
  if(!przed)domek(X,1+.05*Math.sin((n-G.domT)*.012)*Math.exp(-(n-G.domT)/900));
  // ślady łapek podpowiadają, dokąd iść, gdy dziecko długo stoi
  if(G.rola==='sam'&&G.stan==='gra'&&!kret&&G.q<0&&n-bez>(m.wiek==='maly'?4500:11000)){const t=(S.trasa(m,H.a,m.meta)||[]).slice(1,5).filter(q=>G.odk.has(q));t.forEach((q,j)=>{const a=.5+.5*Math.sin(n*.006-j*1.1);X.globalAlpha=.25+.6*a;for(const s of[-1,1]){kolo(sx(q)+s*k*.10,sy(q)+s*k*.07,k*.055,'#a8652f')}});X.globalAlpha=1}
  tabliczki(n);
  const rysKr=()=>{if(kret&&kret.t){const t=(n-kret.t)/1000,u=ogr(t*5,0,1),e=1+.25*Math.sin(u*Math.PI),zn=kret.wraca?ogr((n-kret.wraca-250)/260,0,1):0,i=O['k_'+kret.r],s=k*1.36*u*e*(1-zn);if(jest(i)&&s>1)X.drawImage(i,sx(kret.c)-s/2,sy(kret.c)+k*.30-s*.92+Math.sin(n*.02)*k*.012,s,s)}},krPrzod=!!(H&&kret&&sy(kret.c)>H.y+1);if(!krPrzod)rysKr(); // kret poniżej jeżyka wychodzi przed niego, żeby było widać jego minę
  if(G.rola==='mapa'&&przed&&H){const q=(n*.0011)%1;X.lineWidth=k*.07;X.strokeStyle='#ffd21f';for(const w of[q,(q+.5)%1]){X.globalAlpha=1-w;X.beginPath();X.ellipse(H.x,H.y+k*.06,k*(.34+.42*w),k*(.28+.36*w),0,0,7);X.stroke()}X.globalAlpha=1} // przewodnik od razu widzi, gdzie jest jeżyk
  if(H)rysJez(n);if(krPrzod)rysKr();czastki(dt);
  if(G.rola==='idzie'&&G.stan==='gra')mgla(n);
  // jabłka lecą do licznika
  X.setTransform(dpr,0,0,dpr,0,0);const cj=Q('#laJ').getBoundingClientRect(),cx=cj.left-R.getBoundingClientRect().left+22,cy=cj.top+cj.height/2;naz=naz.filter(o=>{const q=(n-o.t)/620;if(q<0)return true;if(q>=1)return false;const e=q*q*(3-2*q),x=(o.x-kamX)+(cx-(o.x-kamX))*e,y=(o.y-kamY)+(cy-(o.y-kamY))*e-Math.sin(q*Math.PI)*46;jablko(x,y,k*.42*(1-.35*q));return true});}
/* mgła: widać tylko kółko wokół jeżyka */
let mg=null;function mgla(n){const z=.5,w=Math.ceil(vw*z),h=Math.ceil(vh*z);if(!mg||mg.width!==w||mg.height!==h){mg=D.createElement('canvas');mg.width=w;mg.height=h}const x=mg.getContext('2d');x.globalCompositeOperation='source-over';x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.fillStyle='#cfe3f2';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){const a=(i*137.5)%1000/1000,b=(i*61.7)%1000/1000,r=w*(.16+.12*((i*31)%10)/10),X0=((a*w*1.5+n*.006*(i%2?1:-1)*(1+i%3))%(w*1.5)+w*1.5)%(w*1.5)-w*.25,Y0=b*h+Math.sin(n*.0005+i)*12,g=x.createRadialGradient(X0,Y0,0,X0,Y0,r);g.addColorStop(0,i%3?'rgba(255,255,255,.75)':'rgba(178,206,226,.65)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(X0-r,Y0-r,2*r,2*r)}
  x.globalCompositeOperation='destination-out';const hx=(H.x-kamX)*z,hy=(H.y-kamY)*z,r1=U.k*1.95*z*(1+.02*Math.sin(n*.002)),g=x.createRadialGradient(hx,hy,r1*.62,hx,hy,r1);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.6,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(hx,hy,r1,0,7);x.fill();X.setTransform(dpr,0,0,dpr,0,0);X.drawImage(mg,0,0,vw,vh);X.translate(-kamX,-kamY)}
function petla(t0){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t0-ost)/1000||0);ost=t0;if(!G||!U||!G.m)return;const n=teraz();ruch(dt);kamera(dt);rysuj(dt);pasekOdp();
  if(G.stan==='gra'&&!kret&&palec&&n-palec.t>140){palec.t=n;const c=doKratki(palec.e);if(c>=0&&c!==H.a)idz(c)} // palec stoi, a kamera jedzie
  if(G.stan==='gra'&&G.rola!=='idzie'&&G.q>=0&&!kret&&ileP<2&&n-bez>9000&&!mowa){bez=n;ileP++;mow(G.m.pyt[G.q].mow)}}
/* ---------- początek i koniec labiryntu ---------- */
function nowy(o){ // o: {ziarno, wiek, temat, byly, rola, kroki}
  milcz();const m=S.uloz(o);kluczOdp='';Q('#laOdp').hidden=true;G={m,post:S.postep(m),rola:o.rola||'sam',av:o.rola&&o.rola!=='sam'?(awatarRundy()??-1):profilAv(),stan:'gra',q:-1,pok:{},znik:{},domT:0,odk:new Map(),odkT:0};if(o.kroki&&o.kroki.length){G.post.odtworz(o.kroki);G.q=m.pyt.findIndex((q,i)=>G.post.Q[i].zadane&&!G.post.Q[i].zrobione);if(G.q>=0)G.pok[G.q]=teraz()-1000}for(const c of new Set([m.start,...(o.kroki||[])]))G.odk.set(c,1);odkryj(1);
  H={a:G.post.c,b:null,q:0,x:0,y:0,kier:0,tr:[],fr:0,auto:null};kret=null;cz=[];naz=[];palec=null;bez=teraz();wczytaj();for(const q of m.pyt){for(const d of q.drogi)if(d.odp.r==='img')obr(d.odp.v,d.odp.v);if(A)[...q.mow,...q.po].forEach(n=>nagr(n).catch(()=>{}))}
  okno('');R.classList.add('gra');R.classList.toggle('mapa',G.rola==='mapa');R.classList.toggle('idzie',G.rola==='idzie');Q('#laPy').classList.remove('on');Q('#laNa').textContent='';uklad();ruch(0);kamera(1);licznik();if(G.q>=0&&G.rola!=='idzie'){const q=m.pyt[G.q];Q('#laPy b').textContent=q.znak&&q.temat!=='gloski'?q.znak:q.tekst;Q('#laPy').classList.toggle('dl',!q.znak||q.temat==='gloski');Q('#laPy').classList.add('on')}czuwaj(true);if(!raf)raf=requestAnimationFrame(petla)}
function graj(){lsSet('wypatrz.lab.wiek',wiek);lsSet('wypatrz.lab.temat',temat);closeOnline();closeMemo();closeQz();closeKal();rozlacz();au();dz('klik');nowy({ziarno:1+Math.floor(Math.random()*2**31),wiek,temat,byly:byly.slice(-14)});byly.push(...G.m.pyt.map(q=>q.id));if(!nrLab++)mow(['start']);['kret1','kret2','kret3','kret4','kret5','dobrze1','dobrze2','dobrze3','dobrze4','dom','super'].forEach(n=>nagr(n).catch(()=>{}))}
const odmJ=n=>n===1?'jabłko':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'jabłka':'jabłek';
function punkty(j){const p=Math.floor(j/2);if(p&&typeof STATS!=='undefined'&&'labPts' in STATS){STATS.labPts+=p;commit();return `<span>Do rankingu: +${p} pkt</span>`}return ''}
function wynik(){
  G.stan='wynik';const b=G.post.bledy,g=S.gwiazdki(b),j=G.post.jab;R.classList.remove('gra');Q('#laR h2').textContent=g===3?'Bez pomyłki!':'Cel osiągnięty!';Q('#laGw').innerHTML=[0,1,2].map(i=>`<i class="${i<g?'on':''}" style="--d:${.15+i*.22}s">${ik.gw}</i>`).join('');Q('#laRk').innerHTML=`<div class="lajb"><img src="${awatarSrc(G.av)}" alt=""><b>${j}</b><span>${odmJ(j)}</span></div>`;
  Q('#laPk').innerHTML=punkty(j);Q('#laRm').textContent='';Q('#laDa').style.display=Q('#laZm').style.display='';Q('#laDa').textContent='Następny labirynt';Q('#laZm').textContent='Zmień pytania';okno('#laR')}
/* ---------- Przewodnik: połączenie ---------- */
function wejdz(kod){if(!R.classList.contains('on'))otworz();if(kod){const d=()=>pokojOkno(kod);if(mName())d();else openProf(d)}}
function pokojOkno(kod){okno('#laO');Q('#laKo').value=kod||'';Q('#laO .woj button').disabled=(kod||'').length!==4;Q('#laE').textContent=''}
function wPokoju(kod){lsSet('wypatrz.name',mName());closeOnline();closeMemo();closeQz();closeKal();rozlacz();G=null;au();dz('klik');['przewodnik','mgla','zapytaj','zamiana','koniec','dom','kret1','kret2','kret3'].forEach(n=>nagr(n).catch(()=>{}));wczytaj();N.on=true;N.code=kod;N.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');Q('#laE').textContent='Łączę…';polacz()}
function polacz(){let w;try{w=new WebSocket(wsUrl())}catch(e){zgubiony();return}N.ws=w;
  w.onopen=()=>{clearInterval(N.hb);N.hb=setInterval(()=>wyslij({t:'ping'}),25000);const ja={name:mName(),av:avSel,key:N.key,wiek,temat};wyslij(N.code?{t:'lab:join',code:N.code,...ja}:{t:'lab:create',...ja})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(N.ws===w)wiad(m)};w.onerror=()=>{};w.onclose=()=>{if(N.ws===w)zgubiony()}}
function zgubiony(){clearInterval(N.hb);N.ws=null;if(!N.on)return;if(N.room&&N.tries<14){N.tries++;Q('#laNa').textContent='Wracam do gry…';setTimeout(()=>{if(N.on&&!N.ws)polacz()},Math.min(3000,250*N.tries));return}const byl=N.room;rozlacz();G=null;R.classList.remove('gra');okno('#laO');Q('#laE').textContent=byl?'Połączenie z grą zostało przerwane.':'Nie udało się połączyć. Spróbuj za chwilę.'}
function rozlacz(){const w=N.ws;clearInterval(N.hb);milcz();Object.assign(N,{ws:null,on:false,room:null,you:null,tries:0,code:''});if(w){try{w.send(JSON.stringify({t:'lab:leave'}))}catch(e){}try{w.close()}catch(e){}}}
D.addEventListener('visibilitychange',()=>{if(D.visibilityState==='visible'&&R.classList.contains('on')&&G)czuwaj(true);if(D.visibilityState==='visible'&&N.on&&!N.ws){N.tries=0;polacz()}});
let ziar=0;function wiad(m){
  switch(m.t){
    case 'lab:err':if(N.room&&!m.brak){Q('#laMs').textContent=Q('#laRm').textContent=m.msg}else{rozlacz();G=null;R.classList.remove('gra');okno('#laO');Q('#laE').textContent=m.msg}break;
    case 'lab:krok':if(G&&G.rola==='mapa'&&H){const e=G.post.krok(m.c);H.tr.push(m.c);if(e)for(const z of e){if(z.z==='zle'||z.z==='dom'||z.z==='dobrze'||z.z==='jab')setTimeout(()=>{if(G){if(z.z==='zle'){const tr=H.tr;zdarz(z);H.tr=tr}else zdarz(z)}},240);else zdarz(z)}}break;
    case 'lab:room':{const st=N.room&&N.room.state,wr=N.tries>0;N.room=m;N.you=m.you;N.code=m.code;N.tries=0;const ja=m.kto===m.you,r=ja?'idzie':'mapa';if(m.state==='lobby'){G=null;R.classList.remove('gra');if(st!=='lobby')okno('#laP');pokoj();break}
      if(m.state==='rola'||m.state==='gra'){const nw=m.ziarno!==ziar||!G||G.rola!==r;if(nw||wr||(m.state==='gra'&&G.rola==='idzie'&&m.kroki.length&&m.kroki[m.kroki.length-1]!==G.post.c&&!H.auto&&!H.b)){ziar=m.ziarno;nowy({ziarno:m.ziarno,wiek:m.wiek,temat:m.temat,byly:m.byly,rola:r,kroki:m.kroki})}
        if(m.state==='rola'){if(nw){const k=m.players.find(p=>p.id===m.kto);Q('#laRo h2').textContent=ja?'Prowadzisz awatara!':'Jesteś przewodnikiem!';Q('#laRi').className=ja?'mg':'';Q('#laRi').innerHTML=ja?`<img src="${awatarSrc(G.av)}" alt="">`:`<img src="${IMG}domek.webp" alt=""><img src="${awatarSrc(G.av)}" alt="">`;Q('#laRo p').textContent=ja?'Jesteś we mgle. Pytaj i słuchaj, którędy iść.':`Ty widzisz pytania. Mów, którędy ma iść ${k?k.name:'kolega'}.`;okno('#laRo');mow([...(m.runda?['zamiana']:[]),ja?'mgla':'przewodnik'])}}else{okno('');bez=teraz()}
        const pr=m.players.find(p=>p.id===m.kto);Q('#laNa').textContent=pr&&!pr.on?'Czekamy na: '+pr.name:G.rola==='idzie'&&G.q>=0?'Zapytaj, w którą stronę!':'';break}
      if(m.state==='dom'){if(!G||G.stan==='gra'&&G.rola==='idzie'&&!G.post.dom)nowy({ziarno:m.ziarno,wiek:m.wiek,temat:m.temat,byly:m.byly,rola:r,kroki:m.kroki});break}
      if(m.state==='wynik'){if(st!=='wynik')wynikO(m);else gospUi(m)}break}
  }}
function pokoj(){const r=N.room,g=r.host===N.you,on=r.players.filter(p=>p.on).length;Q('#laKod').textContent=r.code;const u=adres();if(Q('#laQr').dataset.u!==u){Q('#laQr').dataset.u=u;try{Q('#laQr').innerHTML=QR.svg(u)}catch(e){}}
  Q('#laPl').innerHTML=r.players.map(p=>`<div class="wop${p.on?'':' off'}${p.id===N.you?' ja':''}">${avImg(p.av)}<span>${esc(p.name)}</span></div>`).join('');Q('#laOp').classList.toggle('patrz',!g);tematy('pokoj',r.wiek,r.temat,!g);Q('#laSt').style.display=g?'':'none';Q('#laSt').disabled=on<2;Q('#laMs').textContent=on<2?'Zaproś kogoś kodem, linkiem albo kodem QR. Usiądźcie obok siebie!':g?'Usiądźcie obok siebie i naciśnij Start.':'Usiądźcie obok siebie. Gospodarz zaraz zacznie.'}
function wynikO(m){G=null;R.classList.remove('gra');czuwaj(false);const ile=m.wyn.length;Q('#laR h2').textContent=ile?'Wszyscy w domu!':'Koniec gry';Q('#laGw').innerHTML='';Q('#laRk').innerHTML=(ile?`<div class="lajb"><img src="${IMG}jez.webp" alt=""><b>${m.suma}</b><span>${odmJ(m.suma)} razem</span></div>`:'')+m.wyn.map(w=>`<div class="wor${w.kto===m.you?' ja':''}">${avImg(w.av)}<span>${esc(w.name)}</span><em>${[0,1,2].map(i=>`<i class="${i<w.gw?'on':''}">${ik.gw}</i>`).join('')}</em><b>${w.jab}</b></div>`).join('');Q('#laPk').innerHTML=ile?punkty(m.suma):'';if(ile){dz('dom');mow(['koniec'])}Q('#laDa').textContent='Jeszcze raz';Q('#laZm').textContent='Wróć do pokoju';gospUi(m);okno('#laR')}
function gospUi(m){const g=m.host===m.you;Q('#laDa').style.display=Q('#laZm').style.display=g?'':'none';Q('#laRm').textContent=m.players.length<2?'Nie ma już drugiego gracza w pokoju.':g?'':'Gospodarz może zacząć jeszcze raz.'}
const adres=()=>location.origin+location.pathname+'?room='+N.room.code+'&g=lab';
function link(){const u=adres(),ok=()=>{Q('#laLi').textContent='Link skopiowany ✓';setTimeout(()=>{Q('#laLi').textContent='Wyślij link'},1800)},recznie=()=>modal('Link do pokoju',`<p>Skopiuj i wyślij znajomym:</p><textarea rows="2" readonly onfocus="this.select()">${u}</textarea>`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Labirynt przygód',text:'Pomóż mi znaleźć drogę do domku! Kod pokoju: '+N.room.code,url:u}).catch(e=>{if(e.name!=='AbortError')recznie()});return}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,recznie);else recznie()}
/* ---------- sterowanie ---------- */
C.addEventListener('pointerdown',e=>{e.preventDefault();if(!G||!U||G.stan!=='gra')return;try{C.setPointerCapture(e.pointerId)}catch(_){}palec={id:e.pointerId,e,t:teraz()};bez=teraz();const c=doKratki(e);if(c>=0)idz(c)});
C.addEventListener('pointermove',e=>{if(!palec||palec.id!==e.pointerId||!G||G.stan!=='gra')return;palec.e=e;palec.t=teraz();const c=doKratki(e);if(c>=0&&c!==(H.b!=null?H.b:H.a))idz(c);else if(c>=0&&H.b===c)H.tr=[]});
for(const k of['pointerup','pointercancel'])C.addEventListener(k,e=>{if(palec&&palec.id===e.pointerId)palec=null});
C.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});R.addEventListener('contextmenu',e=>e.preventDefault());
D.addEventListener('keydown',e=>{if(!R.classList.contains('gra')||!G||!H)return;const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(i>=0){e.preventDefault();const c=H.b!=null?H.b:H.a,m=G.m,x=c%m.W+S.KIER[i][0],y=Math.floor(c/m.W)+S.KIER[i][1],q=y*m.W+x;bez=teraz();if(x>=0&&x<m.W&&m.pol[c].includes(q))idz(q)}else if(e.key==='Escape')okno('#laQ')});
/* ---------- okna i przyciski ---------- */
function tematy(g,w,t,blok_){R.querySelectorAll(`[data-wiek][data-g=${g}]`).forEach(b=>{b.classList.toggle('on',b.dataset.wiek===w);b.disabled=!!blok_});Q(`.late[data-g=${g}]`).innerHTML=['mix',...P.WIEK[w].t].map(k=>`<button type="button" data-temat="${k}" class="${k===t?'on':''}"${blok_?' disabled':''}>${TIK[k]}<span>${k==='mix'?'Wszystko':P.TEMAT[k]}</span></button>`).join('')}
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.odp!=null){wybierzOdp(+d.odp);return}
  if(d.wiek||d.temat){const g=b.closest('#laOp');dz('klik');if(g){const r=N.room;if(!r)return;wyslij({t:'lab:opcje',wiek:d.wiek||r.wiek,temat:d.temat||'mix'})}else{if(d.wiek){if(d.wiek!==wiek){wiek=d.wiek;temat='mix'}}else temat=d.temat;tematy('ja',wiek,temat)}return}
  switch(d.w){
    case 'zamknij':zamknij();break;case 'menu':milcz();okno('#laW');break;case 'graj':graj();break;case 'zasady':mow(['zasady'],true);break;case 'powtorz':if(G&&G.q>=0){bez=teraz();mow(G.m.pyt[G.q].mow,true)}break;
    case 'online':if(mName())pokojOkno('');else openProf(()=>pokojOkno(''));break;case 'nowy':wPokoju('');break;case 'link':link();break;case 'start':wyslij({t:'lab:start'});break;
    case 'dalej':if(N.on)wyslij({t:'lab:start'});else graj();break;case 'zmien':if(N.on)wyslij({t:'lab:lobby'});else{G=null;okno('#laW')}break;case 'wroc':okno('');bez=teraz();break;
    case 'wyjdz':{Q('#laOdp').hidden=true;const on=N.on;rozlacz();G=null;R.classList.remove('gra');czuwaj(false);okno(on?'#laO':'#laW');Q('#laE').textContent='';break}}});
Q('#laM').onclick=()=>{Q('#laDz').checked=!cicho();okno('#laQ')};Q('#laDz').onchange=e=>{try{if(muted===e.target.checked)$('#mSnd').click()}catch(_){}if(!e.target.checked)milcz()};
Q('#laO .woj').addEventListener('submit',e=>{e.preventDefault();const k=Q('#laKo').value.trim().toUpperCase();if(k.length===4)wPokoju(k)});
Q('#laKo').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');Q('#laO .woj button').disabled=e.target.value.length!==4});
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on'))uklad()},80)});
function zamknij(){Q('#laOdp').hidden=true;rozlacz();G=null;cancelAnimationFrame(raf);raf=0;czuwaj(false);R.classList.remove('on','gra');okno('')}
document.addEventListener('wiek',e=>{const d=e.detail,k=d.t==='lat'&&grupaWieku(d.lat);if(k){wiek=k==='dorosly'?'duzy':k;temat='mix';tematy('ja',wiek,temat)}});
function otworz(){R.classList.add('on');pokazAwatar();tematy('ja',wiek,temat);okno('#laW');wczytaj()}
return{otworz,wejdz,zamknij,idz,wybierzOdp,get N(){return N},get G(){return G},get U(){return U},get H(){return H},get kret(){return kret},get kamera(){return kamY},get kameraX(){return kamX},sx:c=>sx(c),sy:c=>sy(c),nowy,odkryj,maluj:()=>{rysSwiat();rysChmury(1e12,1)},get pary(){return pary}};
})();
if(window.__lab!=null){mapa(true);Labirynt.wejdz(window.__lab)} // link z zaproszeniem
