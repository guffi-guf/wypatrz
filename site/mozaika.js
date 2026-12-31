'use strict';
/* ---------- MOZAIKA ----------
   2–6 telefonów na stole układa się w jeden obrazek. Telefon nie wie, gdzie leży, więc boki łączy się palcami:
   dotyka się naraz kropek na dwóch sąsiednich telefonach, a serwer (server/mozaika.js) sprawdza, czy pasują.
   Otwieranie: Mozaika.otworz(). Korzysta z funkcji z index.html i mapa.js: $, esc, avImg, avSel, wsUrl, lsSet, mName, openProf, modal, STATS, commit, BOARDS, Puzzle. */
const mozPkt=gw=>2*gw.reduce((a,b)=>a+b,0); // 2 punkty za gwiazdkę dla każdego w drużynie
window.Mozaika=(()=>{
const D=document,Q=s=>D.querySelector(s),GX=22,GY=44,BRZEG=46; // GX, GY – ile obrazka chowa się pod ramkami telefonów; BRZEG – jak daleko od krawędzi jest kropka
const LISTA=[...BOARDS.map(b=>({t:b.title,src:b.img})),...Puzzle.OBR];
const oko='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/></svg>';
D.body.insertAdjacentHTML('beforeend',`<section id="moz" aria-label="Mozaika"><canvas id="mzC"></canvas>
 <div id="mzH"><button type="button" id="mzDom" aria-label="Wyjdź z gry">×</button><div id="mzT" role="timer"></div><i></i><button type="button" id="mzOko" aria-label="Pokaż cały obrazek, plus 10 sekund">${oko}</button></div><div id="mzI" role="status"></div>
 <div id="mzObr"><b>Obróć telefon pionowo</b></div>
 <div class="moz" id="mzW"><div class="kar"><button type="button" class="mzz" data-w="zamknij" aria-label="Zamknij">×</button><h2>Mozaika</h2><img id="mzJak" src="img/mozaika/jak.webp" alt="Dwa telefony obok siebie i dwa palce na sąsiednich kropkach" width="640" height="330"><p>Każdy telefon dostaje kawałek obrazka. Ułóżcie je na stole i połączcie palcami!</p><button type="button" class="mzg" data-w="nowy">Załóż pokój</button><p class="wolub">albo dołącz do znajomych</p><form class="woj"><input id="mzK" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters" spellcheck="false"><button disabled>Dołącz</button></form><p class="woe" id="mzE" role="alert"></p></div></div>
 <div class="moz" id="mzP"><div class="kar"><button type="button" class="mzz" data-w="wyjdz" aria-label="Wyjdź z pokoju">×</button><p class="wok">Kod pokoju</p><div id="mzKod"></div><button type="button" class="mzj" data-w="link" id="mzL">Wyślij link</button><div id="mzPl"></div><p id="mzM"></p><button type="button" class="mzg" data-w="start" id="mzS">Start</button></div></div>
 <div class="moz" id="mzR"><div class="kar"><h2></h2><div id="mzG"></div><p id="mzCz"></p><p id="mzPk"></p><button type="button" class="mzg" data-w="pokoj">Jeszcze raz</button><button type="button" class="mzj" data-w="wyjdz">Wyjdź</button></div></div>
 <div class="moz" id="mzQ"><div class="kar"><h2>Wyjść z gry?</h2><p>Bez Twojego telefonu inni układają od nowa.</p><button type="button" class="mzg" data-w="zostan">Gramy dalej</button><button type="button" class="mzj" data-w="pomin" id="mzPom">Pomiń ten obrazek</button><button type="button" class="mzj" data-w="wyjdz">Wyjdź</button></div></div></section>`);
const R=Q('#moz'),C=Q('#mzC'),X=C.getContext('2d'),okno=id=>['#mzW','#mzP','#mzR','#mzQ'].forEach(s=>Q(s).classList.toggle('on',s===id));
const N={ws:null,on:false,room:null,you:null,key:'',code:'',hb:0,tries:0,ph:'',off:0,rtt:1e9};
let vw=0,vh=0,dpr=1,raf=0,ob=null,K=null,Z={},moje={},pal={},zle=0,zleB='',podp=0,iskry=[],zs='',odL=0,klucz=''; // K – mój kawałek narysowany z góry, moje – połączone boki, pal – palce na kropkach
const srv=()=>performance.now()+N.off,wyslij=o=>{try{if(N.ws&&N.ws.readyState===1)N.ws.send(JSON.stringify(o))}catch(e){}};
const obrocony=()=>matchMedia('(pointer:coarse)').matches&&vw>vh*1.05;
const ekran=()=>obrocony()?{w:Math.round(vh),h:Math.round(vw)}:{w:Math.round(vw),h:Math.round(vh)};
/* ---------- dźwięk, ekran ---------- */
let A=null;const cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
function dz(k){if(cicho())return;try{A=A||new (window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume();const t=A.currentTime,ton=(f,d,o,g,ty,f2)=>{const s=A.createOscillator(),q=A.createGain();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t+o);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+o+d);q.gain.setValueAtTime(.0001,t+o);q.gain.exponentialRampToValueAtTime(g,t+o+.012);q.gain.exponentialRampToValueAtTime(.0008,t+o+d);s.connect(q).connect(A.destination);s.start(t+o);s.stop(t+o+d+.05)};
  if(k==='dot')ton(440,.07,0,.07,'sine',560);else if(k==='lacz')[659,988].forEach((f,i)=>ton(f,.24,i*.09,.14));else if(k==='zle')[233,185].forEach((f,i)=>ton(f,.18,i*.12,.12,'sawtooth'));else if(k==='brawo')[523,659,784,1047,1319,1568].forEach((f,i)=>ton(f,.3,i*.11,.13));else if(k==='tik')ton(880,.05,0,.05,'square');else if(k==='hop')ton(300,.09,0,.05,'sine',540)}catch(e){}}
const wibr=v=>{if(navigator.vibrate&&!cicho())try{navigator.vibrate(v)}catch(e){}};
let blok=null;async function czuwaj(){try{if(navigator.wakeLock&&N.on&&!blok){blok=await navigator.wakeLock.request('screen');blok.addEventListener('release',()=>{blok=null})}}catch(e){}} // telefon na stole nie może sam zgasnąć
function pelny(on){try{if(on){if(matchMedia('(pointer:coarse)').matches&&!D.fullscreenElement&&D.documentElement.requestFullscreen)D.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}else if(D.fullscreenElement)D.exitFullscreen().catch(()=>{})}catch(e){}}
/* ---------- połączenie ---------- */
function wejdz(kod){
  const dalej=()=>{Q('#mzE').textContent='';Q('#mzK').value=kod||'';Q('#mzW .woj button').disabled=(kod||'').length!==4;okno('#mzW')};
  if(!R.classList.contains('on'))otworz();if(mName())dalej();else{dalej();openProf(dalej)}
}
function graj(kod){
  lsSet('wypatrz.name',mName());closeOnline();closeMemo();closeQz();closeKal();zamknijPol();dz('dot');pelny(true);
  N.on=true;N.code=kod;N.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');N.rtt=1e9;Q('#mzE').textContent='Łączę…';czuwaj();polacz();
}
function polacz(){
  let w;try{w=new WebSocket(wsUrl())}catch(e){zgubiony();return}N.ws=w;
  w.onopen=()=>{clearInterval(N.hb);let i=0;const ping=()=>wyslij({t:'moz:czas',c:performance.now()});N.hb=setInterval(()=>{if(i++<6||i%40===0)ping()},250);ping();const ja={name:mName(),av:avSel,key:N.key,...ekran()};wyslij(N.code?{t:'moz:join',code:N.code,...ja}:{t:'moz:create',...ja})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(N.ws===w)wiad(m)};w.onerror=()=>{};w.onclose=()=>{if(N.ws===w)zgubiony()};
}
function zgubiony(){clearInterval(N.hb);N.ws=null;if(!N.on)return;if(N.room&&N.tries<12){N.tries++;setTimeout(()=>{if(N.on&&!N.ws)polacz()},Math.min(4000,350*N.tries));return}
  const byl=N.room;zamknijPol();okno('#mzW');Q('#mzE').textContent=byl?'Połączenie z grą zostało przerwane.':'Nie udało się połączyć. Spróbuj za chwilę.'}
function zamknijPol(){const w=N.ws;clearInterval(N.hb);Object.assign(N,{ws:null,on:false,room:null,you:null,tries:0,ph:'',code:''});ob=K=null;pal={};klucz='';if(blok){blok.release().catch(()=>{});blok=null}R.classList.remove('gra');if(w){try{w.send(JSON.stringify({t:'moz:leave'}))}catch(e){}try{w.close()}catch(e){}}}
D.addEventListener('visibilitychange',()=>{if(D.visibilityState==='visible'&&N.on){czuwaj();N.rtt=1e8;for(let i=0;i<4;i++)setTimeout(()=>wyslij({t:'moz:czas',c:performance.now()}),i*200);if(!N.ws){N.tries=0;polacz()}}});
/* ---------- wiadomości ---------- */
function info(t,ms){const e=Q('#mzI');e.textContent=t;e.className='on';clearTimeout(info.t);info.t=setTimeout(()=>{e.className=''},ms||2600)}
function wiad(m){
  switch(m.t){
    case 'moz:czas':{const n=performance.now(),rtt=n-m.c;N.rtt+=2;if(rtt<=N.rtt){N.rtt=rtt;N.off=m.s-(m.c+rtt/2)}break}
    case 'moz:err':if(N.room){if(m.brak){zamknijPol();okno('#mzW')}Q('#mzM').textContent=Q('#mzE').textContent=m.msg}else{zamknijPol();Q('#mzE').textContent=m.msg}break;
    case 'moz:info':info(m.msg,3500);break;
    case 'moz:room':{
      const st=N.room&&N.room.state;N.room=m;N.you=m.you;N.code=m.code;N.tries=0;if(N.rtt>=1e8)N.off=m.teraz-performance.now();
      if(m.state==='lobby'){R.classList.remove('gra','uklada');if(N.ph!=='wynik'){N.ph='lobby';okno('#mzP')}pokoj();break}
      const ja=m.players.find(p=>p.id===m.you),kl=[m.nr,m.obr[m.nr],m.siatka,ja.poz,m.W,m.H].join();N.ph='gra';R.classList.add('gra');
      if(kl!==klucz||(m.state==='laduje'&&m.od!==odL)){okno('');moje={};pal={};iskry=[];podp=0;zs='';klucz=kl;odL=m.od;K=null;wczytaj(m)}
      for(const b of m.moje)if(!moje[b])moje[b]=performance.now()-2000;
      if(m.state==='gra'&&st!=='gra')dz('lacz');if(m.state==='brawo'&&st!=='brawo'){okno('');swieto(m)}hud();break}
    case 'moz:lacz':{const b=m.a===N.you?m.ab:m.b===N.you?m.bb:'';if(b){moje[b]=performance.now();delete pal[b];wibr(30)}dz(b?'lacz':'dot');break}
    case 'moz:zle':zle=performance.now();zleB=m.bok;delete pal[m.bok];dz('zle');wibr([50,40,50]);break;
    case 'moz:pomoc':podp=performance.now()+3000;if(N.room)N.room.kara=m.kara;break;
    case 'moz:end':wynik(m);break;
  }
}
function pokoj(){
  const r=N.room,gosp=r.host===N.you,n=r.players.length;Q('#mzKod').textContent=r.code;
  Q('#mzPl').innerHTML=r.players.map(p=>`<div class="wop${p.on?'':' off'}">${avImg(p.av)}<span>${esc(p.name)}${p.id===N.you?' (Ty)':''}</span>${p.id===r.host?'<i>gospodarz</i>':''}</div>`).join('');
  Q('#mzS').style.display=gosp?'':'none';Q('#mzS').disabled=n<2;Q('#mzM').textContent=n<2?'Czekasz na telefony. Może grać 2–6.':gosp?'Usiądźcie przy jednym stole i naciśnij Start.':'Usiądźcie przy jednym stole. Gospodarz zaraz zacznie.';
}
/* ---------- obrazek ---------- */
const poj=(n,src)=>new Promise((ok,zl)=>{if(Z[n])return ok(Z[n]);const i=new Image();i.onload=()=>{Z[n]=i;ok(i)};i.onerror=zl;i.src=src});
function wczytaj(m){
  const nr=m.nr,o=LISTA[m.obr[nr]%LISTA.length];ob=null;poj('krolik','img/kroliki/bialy_norm.webp').catch(()=>{});poj('gw','img/kroliki/gwiazda.webp').catch(()=>{});
  const i=new Image();i.onload=()=>{if(!N.room||N.room.nr!==nr)return;ob=i;kawalek();wyslij({t:'moz:mam',nr});const n=N.room.obr[nr+1];if(n!=null)new Image().src=LISTA[n%LISTA.length].src};i.onerror=()=>setTimeout(()=>{if(N.room&&N.room.nr===nr&&!ob)wczytaj(N.room)},900);i.src=o.src;
}
/* cały stół w pikselach ekranu: kawałki W×H i paski schowane pod ramkami */
function stol(){const r=N.room,[k,w]=r.siatka,CW=k*r.W+(k-1)*GX,CH=w*r.H+(w-1)*GY,s=Math.max(CW/ob.width,CH/ob.height);return{k,w,CW,CH,s,sx:(ob.width-CW/s)/2,sy:(ob.height-CH/s)/2}}
function gdzie(){const r=N.room,ja=r.players.find(p=>p.id===N.you),k=r.siatka[0],x=ja.poz%k,y=Math.floor(ja.poz/k);return{x,y,ox:x*(r.W+GX),oy:y*(r.H+GY),dx:(vw-r.W)/2,dy:(vh-r.H)/2}}
function kawalek(){if(!ob||!N.room||!N.room.W)return;const r=N.room,t=stol(),g=gdzie();K=D.createElement('canvas');K.width=Math.round(r.W*dpr);K.height=Math.round(r.H*dpr);const x=K.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(ob,t.sx+g.ox/t.s,t.sy+g.oy/t.s,r.W/t.s,r.H/t.s,0,0,K.width,K.height)}
/* ---------- kropki ---------- */
const kropki=()=>({l:[BRZEG,vh/2],p:[vw-BRZEG,vh/2],g:[vw/2,BRZEG],d:[vw/2,vh-BRZEG]});
C.addEventListener('pointerdown',e=>{e.preventDefault();if(!N.room||N.room.state!=='gra'||podp>performance.now())return;const r=C.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=kropki();let n=null;for(const b in k){if(moje[b])continue;const d=Math.hypot(x-k[b][0],y-k[b][1]);if(d<62&&(!n||d<n.d))n={b,d}}if(!n)return;try{C.setPointerCapture(e.pointerId)}catch(_){}pal[n.b]={id:e.pointerId,t:performance.now()};wyslij({t:'moz:dot',bok:n.b});dz('dot');wibr(12)});
const pusc=e=>{for(const b in pal)if(pal[b].id===e.pointerId){delete pal[b];wyslij({t:'moz:pusc',bok:b})}};
C.addEventListener('pointerup',pusc);C.addEventListener('pointercancel',pusc);C.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});R.addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- rysowanie ---------- */
function rozmiar(){vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,Math.sqrt(3e6/(vw*vh))));C.width=vw*dpr;C.height=vh*dpr;R.classList.toggle('bok',obrocony());kawalek()}
const czcionka=(n,w)=>`${w||900} ${n}px Nunito,sans-serif`;
function tekst(t,x,y,fs,k,maxw){X.font=czcionka(fs);const mw=X.measureText(t).width,z=Math.min(1,(maxw||vw-28)/mw);X.save();X.translate(x,y);X.scale(z,z);X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';X.lineWidth=fs*.22;X.strokeStyle='#0b1a4a';X.strokeText(t,0,0);X.fillStyle=k;X.fillText(t,0,0);X.restore()}
function calyObrazek(tyt,pod){ // cały obrazek na jednym ekranie: tytuł, obrazek i miejsce na podpis (pod – jego wysokość); zwraca dolny brzeg obrazka
  const s=stol(),z=Math.min((vw-24)/s.CW,(vh-90-pod)/s.CH),w=s.CW*z,h=s.CH*z,x=(vw-w)/2,y=Math.max(66,(vh-h-pod-56)/2+56);X.fillStyle='#fff';X.beginPath();X.roundRect(x-5,y-5,w+10,h+10,14);X.fill();X.save();X.beginPath();X.roundRect(x,y,w,h,10);X.clip();X.drawImage(ob,s.sx,s.sy,s.CW/s.s,s.CH/s.s,x,y,w,h);X.restore();tekst(tyt,vw/2,y-34,30,'#ffd21f');return y+h}
function lamany(t,x,y,fs,lh,maxw){X.font=czcionka(fs,800);X.textAlign='center';X.fillStyle='#fff';let l='',o=[];for(const w of t.split(' ')){const p=l?l+' '+w:w;if(X.measureText(p).width>maxw&&l){o.push(l);l=w}else l=p}o.push(l);o.forEach((q,i)=>X.fillText(q,x,y+i*lh))}
function rysuj(){
  const n=performance.now(),r=N.room;X.setTransform(dpr,0,0,dpr,0,0);X.fillStyle='#0b1a4a';X.fillRect(0,0,vw,vh);if(!r||r.state==='lobby')return;X.textBaseline='middle';
  if(!ob||r.state==='laduje'){tekst('Szykuję obrazek…',vw/2,vh/2,30,'#fff');return}
  const s=srv();
  if(r.state==='podglad'){const y=calyObrazek('Zapamiętajcie obrazek!',170),z=Math.min(5,Math.max(1,Math.ceil(5-(s-r.od)/1000)));lamany('Potem dotykajcie naraz dwóch kropek na sąsiednich telefonach.',vw/2,y+36,18,24,vw-36);tekst(String(z),vw/2,y+130,64,'#ffd21f');if(zs!=='p'+z){zs='p'+z;dz('tik')}return}
  if(r.state==='brawo'&&!r.gw[r.nr]){tekst('Następny będzie Wasz!',vw/2,calyObrazek('Tak miało być',60)+36,24,'#fff');return} // pominięty albo za długo: samo rozwiązanie
  if(!K)return;const g=gdzie(),wst=n-zle<500?Math.sin((n-zle)*.06)*9*(1-(n-zle)/500):0;X.save();X.translate(wst,0);
  const sw=r.state==='brawo',tz=sw?(s-r.od)/1000:0;X.save();X.beginPath();X.roundRect(g.dx,g.dy,r.W,r.H,0);X.clip();X.drawImage(K,g.dx,g.dy,r.W,r.H);
  if(sw)rysSwieto(r,g,tz,n);X.restore();
  // zielona poświata na połączonych bokach
  for(const b in moje){const q=Math.min(1,(n-moje[b])/350),a=sw?Math.max(0,1-tz):1,gr=b==='l'?X.createLinearGradient(0,0,26,0):b==='p'?X.createLinearGradient(vw,0,vw-26,0):b==='g'?X.createLinearGradient(0,0,0,26):X.createLinearGradient(0,vh,0,vh-26);gr.addColorStop(0,`rgba(70,220,100,${.95*q*a})`);gr.addColorStop(1,'rgba(70,220,100,0)');X.fillStyle=gr;if(b==='l')X.fillRect(0,0,26,vh);else if(b==='p')X.fillRect(vw-26,0,26,vh);else if(b==='g')X.fillRect(0,0,vw,26);else X.fillRect(0,vh-26,vw,26)}
  if(r.state==='gra'){const k=kropki();for(const b in k){const[x,y]=k[b],t=moje[b]?n-moje[b]:-1;if(t>1100)continue;const p=pal[b],zl=n-zle<600&&zleB===b,R0=p?27+3*Math.sin(n*.02):21+2.5*Math.sin(n*.005+x);X.save();X.translate(x,y);if(t>=0)X.globalAlpha=Math.min(1,(1100-t)/300);
      if(p){for(let i=0;i<2;i++){const f=((n-p.t)/900+i*.5)%1;X.strokeStyle=`rgba(255,210,31,${1-f})`;X.lineWidth=5;X.beginPath();X.arc(0,0,R0+f*30,0,7);X.stroke()}}
      const z=t>=0?1+.6*Math.exp(-t/90):1;X.scale(z,z);X.shadowColor='rgba(0,10,40,.55)';X.shadowBlur=10*dpr;X.fillStyle=t>=0?'#35b04c':zl?'#e23b46':'#ffd21f';X.beginPath();X.arc(0,0,R0,0,7);X.fill();X.shadowBlur=0;X.lineWidth=4;X.strokeStyle='#fff';X.stroke();
      if(t>=0||zl){X.lineWidth=5;X.lineCap='round';X.lineJoin='round';X.beginPath();if(t>=0){X.moveTo(-9,1);X.lineTo(-2,8);X.lineTo(10,-7)}else{X.moveTo(-8,-8);X.lineTo(8,8);X.moveTo(8,-8);X.lineTo(-8,8)}X.stroke()}X.restore()}}
  X.restore();
  if(podp>n){X.fillStyle='rgba(11,26,74,.86)';X.fillRect(0,0,vw,vh);tekst('+10 sekund',vw/2,calyObrazek('Tak ma wyglądać',60)+36,24,'#fff')}
  const sek=Math.floor(((r.state==='gra'?s:r.od)-r.t0+r.kara)/1000),zn=sek+'|'+r.state;if(zn!==zs){zs=zn;hud(sek)}
}
function hud(sek){const r=N.room;if(!r)return;if(sek==null)sek=0;Q('#mzT').textContent=r.state==='gra'?Math.floor(Math.max(0,sek)/60)+':'+String(Math.max(0,sek)%60).padStart(2,'0'):'';R.classList.toggle('uklada',r.state==='gra');R.classList.toggle('cicho',r.state==='podglad'||r.state==='brawo');Q('#mzPom').hidden=!(r.host===N.you&&r.state==='gra')}
/* „obrazek ożywa”: napis, konfetti i królik biegną przez cały stół, więc każdy telefon rysuje tylko swój fragment */
function swieto(m){iskry=[];if(!m.gw[m.nr]){dz('dot');return}dz('brawo');wibr([40,60,40,60,120]);const los=(z=>()=>{z=(z*16807)%2147483647;return z/2147483647})((m.od%2147483646)+1);iskry=[];const CW=m.siatka[0]*(m.W+GX),CH=m.siatka[1]*(m.H+GY);for(let i=0;i<46*m.players.length;i++)iskry.push({x:los()*CW,y:-los()*CH*.9-20,v:260+los()*260,f:los()*6,r:los()*6,k:['#ff5d5d','#ffd21f','#5fd36a','#3f8fe0','#c06bf0','#ff9a3d'][i%6],s:8+los()*8})}
function rysSwieto(r,g,t,n){
  const T=stol(),m=r.gw[r.nr];X.save();X.translate(g.dx-g.ox,g.dy-g.oy);if(t<.5){X.fillStyle=`rgba(255,255,255,${.7*(1-t/.5)})`;X.fillRect(g.ox,g.oy,r.W,r.H)}
  {const w=(t*.9-.15)*(T.CW+T.CH);const q=X.createLinearGradient(w-260,0,w,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.38)');q.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=q;X.fillRect(g.ox,g.oy,r.W,r.H)}
  for(const p of iskry){const y=p.y+p.v*t,x=p.x+Math.sin(t*2.4+p.f)*26;if(y<g.oy-20||y>g.oy+r.H+20||x<g.ox-20||x>g.ox+r.W+20)continue;X.save();X.translate(x,y);X.rotate(p.r+t*4);X.scale(1,Math.cos(t*6+p.f));X.fillStyle=p.k;X.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6);X.restore()}
  if(Z.krolik){const na=2.3,h=Math.min(r.H*.42,r.W*.75),w=h*Z.krolik.width/Z.krolik.height;for(let i=0;i<T.w;i++){const q=(t-.9-i*na*.92)/na;if(q<0||q>1)continue;const wst=i%2,x=-w+(T.CW+2*w)*(wst?1-q:q),sk=Math.abs(Math.sin(q*Math.PI*(3+T.k*1.5))),y=(i+1)*r.H+i*GY-h*.96-sk*h*.55+h*.12;X.save();X.translate(x,y+h);X.scale(wst?-1:1,1);X.rotate(.12*Math.cos(q*Math.PI*(3+T.k*1.5)*2));X.scale(1+.08*(1-sk),1-.10*(1-sk));X.drawImage(Z.krolik,-w/2,-h,w,h);X.restore()}}
  const fs=Math.min(T.CW*.24,r.H*.42),a=Math.min(1,Math.max(0,(t-.25)*4));if(a>0){const z=a*(1+.22*Math.sin(Math.min(1,(t-.25)*2.2)*Math.PI));X.save();X.translate(T.CW/2,r.H*.4);X.scale(z,z);tekst('Brawo!',0,0,fs,'#ffd21f',T.CW*.92);X.restore()}
  X.restore();
  if(t>2.6&&Z.gw){const z=Math.min(1,(t-2.6)*3),b=Math.min(r.W*.24,86);for(let i=0;i<3;i++){X.save();X.translate(g.dx+r.W/2+(i-1)*b*1.12,g.dy+r.H*.14);X.globalAlpha=z;if(i>=m){X.globalAlpha=.35*z;X.filter='grayscale(1)'}const q=z*(1+.06*Math.sin(n*.005+i));X.scale(q,q);X.drawImage(Z.gw,-b/2,-b/2,b,b);X.restore()}}
}
function petla(){raf=requestAnimationFrame(petla);if(N.ph==='gra')rysuj()}
/* ---------- wynik i okna ---------- */
const mmss=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function wynik(m){
  N.ph='wynik';R.classList.remove('gra','uklada');X.setTransform(dpr,0,0,dpr,0,0);X.fillStyle='#0b1a4a';X.fillRect(0,0,vw,vh);const s=m.gw.reduce((a,b)=>a+b,0);Q('#mzR h2').textContent=m.aborted?'Został jeden telefon':s===9?'Komplet gwiazdek!':s?'Świetna drużyna!':'Koniec gry';
  Q('#mzG').innerHTML=m.gw.map((g,i)=>`<div><small>${mmss(m.czasy[i])}</small>${[1,2,3].map(k=>`<img src="img/kroliki/gwiazda.webp" alt="" class="${k<=g?'':'nie'}">`).join('')}</div>`).join('');Q('#mzCz').textContent=m.gw.length?`Razem ${mmss(m.czasy.reduce((a,b)=>a+b,0))}`:'';const pkt=mozPkt(m.gw);if(pkt){STATS.mozPts+=pkt;commit()}Q('#mzPk').innerHTML=pkt?`<span>Do rankingu: +${pkt} pkt</span>`:'';okno('#mzR');dz(s?'brawo':'dot');
}
function link(){const u=location.origin+location.pathname+'?room='+N.room.code+'&g=moz',ok=()=>{Q('#mzL').textContent='Link skopiowany ✓';setTimeout(()=>{Q('#mzL').textContent='Wyślij link'},1800)},recznie=()=>modal('Link do pokoju',`<p>Skopiuj i wyślij znajomym:</p><textarea rows="2" readonly onfocus="this.select()">${u}</textarea>`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Mozaika',text:'Ułóżmy obrazek z telefonów! Kod pokoju: '+N.room.code,url:u}).catch(e=>{if(e.name!=='AbortError')recznie()});return}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,recznie);else recznie()}
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;switch(b.dataset.w){
  case 'zamknij':zamknij();break;case 'nowy':graj('');break;case 'link':link();break;case 'start':wyslij({t:'moz:start',ile:LISTA.length});break;
  case 'pokoj':if(N.room){N.ph='lobby';if(N.room.state==='lobby'){okno('#mzP');pokoj()}}else okno('#mzW');break;case 'zostan':okno('');break;case 'pomin':okno('');wyslij({t:'moz:pomin'});break;case 'wyjdz':zamknijPol();pelny(false);okno('#mzW');Q('#mzE').textContent='';break}});
Q('#mzW .woj').addEventListener('submit',e=>{e.preventDefault();const k=Q('#mzK').value.trim().toUpperCase();if(k.length===4)graj(k)});
Q('#mzK').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');Q('#mzW .woj button').disabled=e.target.value.length!==4});
Q('#mzDom').onclick=()=>okno('#mzQ');Q('#mzOko').onclick=()=>wyslij({t:'moz:pomoc'});
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on')){rozmiar();if(N.on)wyslij({t:'moz:ekran',...ekran()})}},80)});
function zamknij(){zamknijPol();pelny(false);cancelAnimationFrame(raf);raf=0;R.classList.remove('on');okno('')}
function otworz(){R.classList.add('on');rozmiar();X.setTransform(dpr,0,0,dpr,0,0);X.fillStyle='#0b1a4a';X.fillRect(0,0,vw,vh);okno('#mzW');if(!raf)raf=requestAnimationFrame(petla)}
return{otworz,wejdz,zamknij,LISTA,kropki,get N(){return N},get moje(){return moje},gdzie,stol};
})();
if($('#mMoz'))$('#mMoz').onclick=()=>Mozaika.wejdz('');
if(window.__moz!=null){mapa(true);if(window.__moz)Mozaika.wejdz(window.__moz);else Mozaika.wejdz('')} // link z zaproszeniem
