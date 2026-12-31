'use strict';
/* ---------- MISIEK ----------
   Pluszowy miś z tykającą bombą jest zawsze na jednym telefonie. Kto go ma, stuka w ekran i miś skacze losowo do kogoś innego.
   Aż do wybuchu nikt poza posiadaczem nie wie, gdzie jest miś: serwer nie podaje tego innym, a tykanie i skok słychać na wszystkich telefonach naraz, żeby dźwięk też nie zdradzał.
   U kogo wybuchnie, temu telefon czyta na głos śmieszne zadanie (misiek-zadania.js, nagrania w audio/misiek/). Serwer: server/misiek.js.
   Otwieranie: Misiek.wejdz(''). Korzysta z funkcji z index.html i mapa.js: $, esc, avImg, avSel, wsUrl, lsSet, mName, openProf, modal, STATS, commit. */
window.Misiek=(()=>{
const D=document,Q=s=>D.querySelector(s),ZAD=window.MISIEK_ZADANIA,IMG='img/misiek/',LONT=26,MW=580,MH=640,LX=342/580,LY=408/640; // LX, LY – koniec lontu na obrazku
const ik={glos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/></svg>',
  ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  inne:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3v4.500H15" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
D.body.insertAdjacentHTML('beforeend',`<section id="mis" aria-label="Misiek"><div id="miK"><div id="miS"></div><div id="miL"></div><img id="miM" src="${IMG}norm.webp" alt="" draggable="false"></div><canvas id="miC"></canvas>
 <div id="miH"><button type="button" id="miDom" aria-label="Wyjdź z gry">×</button><div id="miRu"></div><div id="miP"></div></div>
 <div class="mis" id="miZ"><div class="kar"><img id="miZi" src="${IMG}bum.webp" alt="" width="580" height="640"><div id="miZk"></div><p id="miZt" role="status"></p><button type="button" class="miglos" data-w="czytaj" aria-label="Przeczytaj zadanie na głos">${ik.glos}</button><button type="button" class="mig zie" data-w="zrobione" id="miZo">${ik.ok}Zrobione!</button><button type="button" class="mij" data-w="pomin" id="miZp">Pomiń</button><button type="button" class="mij" data-w="inne" id="miZn">${ik.inne}Inne zadanie</button></div></div>
 <div class="mis" id="miW"><div class="kar"><button type="button" class="miz" data-w="zamknij" aria-label="Zamknij">×</button><h2>Misiek</h2><img id="miOb" src="${IMG}norm.webp" alt="Pluszowy misiek z bombą" width="580" height="640"><p>Stukaj, żeby oddać miśka, zanim wybuchnie! U kogo zrobi BUM, ten robi śmieszne zadanie.</p><button type="button" class="mij" data-w="zasady">${ik.glos}Posłuchaj zasad</button><button type="button" class="mig" data-w="nowy">Załóż pokój</button><p class="wolub">albo dołącz do znajomych</p><form class="woj"><input id="miKo" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters" spellcheck="false"><button disabled>Dołącz</button></form><p class="woe" id="miE" role="alert"></p></div></div>
 <div class="mis" id="miPo"><div class="kar"><button type="button" class="miz" data-w="wyjdz" aria-label="Wyjdź z pokoju">×</button><p class="wok">Kod pokoju</p><div id="miKod"></div><button type="button" class="mij" data-w="link" id="miLi">Wyślij link</button><div id="miPl"></div><p class="wok">Ile wybuchów?</p><div id="miCz"></div><p id="miMs"></p><button type="button" class="mig" data-w="start" id="miSt">Start</button></div></div>
 <div class="mis" id="miR"><div class="kar"><h2></h2><div id="miRk"></div><p id="miPk"></p><button type="button" class="mig" data-w="pokoj">Jeszcze raz</button><button type="button" class="mij" data-w="wyjdz">Wyjdź</button></div></div>
 <div class="mis" id="miQ"><div class="kar"><h2>Wyjść z gry?</h2><p>Inni grają dalej bez Ciebie.</p><button type="button" class="mig" data-w="zostan">Gram dalej</button><button type="button" class="mij" data-w="wyjdz">Wyjdź</button></div></div></section>`);
const R=Q('#mis'),C=Q('#miC'),X=C.getContext('2d'),okno=id=>['#miW','#miPo','#miR','#miQ','#miZ'].forEach(s=>Q(s).classList.toggle('on',s===id)),O={};
for(const n of['norm','strach','bum']){O[n]=new Image();O[n].src=IMG+n+'.webp'}
const N={ws:null,on:false,room:null,you:null,key:'',code:'',hb:0,tries:0,ph:'',off:0};
let vw=0,vh=0,dpr=1,raf=0,zlap=0,rzut=0,rzNr=-1,bumT=0,brT=0,tik=0,tyk=-1,cz=[],ost=0,odlicz=-1,czyt=''; // zlap – kiedy miś do mnie wpadł, rzut – kiedy go oddałem, cz – cząstki
const teraz=()=>performance.now(),srv=()=>teraz()+N.off,wyslij=o=>{try{if(N.ws&&N.ws.readyState===1)N.ws.send(JSON.stringify(o))}catch(e){}};
const mam=()=>N.room&&N.room.kto===N.you&&rzNr!==N.room.nr,gracz=id=>N.room&&N.room.players.find(p=>p.id===id),ciepl=()=>Math.min(1,Math.max(0,(srv()-N.room.od)/1000/LONT));
/* ---------- dźwięk i głos ---------- */
let A=null,mowa=null,bufor={},szum=null;const cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
function au(){try{A=A||new (window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume()}catch(e){}return A}
function ton(f,d,o,g,ty,f2){const t=A.currentTime,s=A.createOscillator(),q=A.createGain();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t+o);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+o+d);q.gain.setValueAtTime(.0001,t+o);q.gain.exponentialRampToValueAtTime(g,t+o+.01);q.gain.exponentialRampToValueAtTime(.0008,t+o+d);s.connect(q).connect(A.destination);s.start(t+o);s.stop(t+o+d+.05)}
function wybuch(g){if(!szum){szum=A.createBuffer(1,A.sampleRate*1.2,A.sampleRate);const d=szum.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.5)}const s=A.createBufferSource(),f=A.createBiquadFilter(),q=A.createGain(),t=A.currentTime;s.buffer=szum;f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(180,t+.8);q.gain.value=g;s.connect(f).connect(q).connect(A.destination);s.start();ton(150,.5,0,g*.8,'sine',38)}
function dz(k){if(cicho()||!au())return;try{
  if(k==='tik'||k==='tak'){ton(k==='tik'?1500:1050,.045,0,.16,'square',k==='tik'?900:640)}
  else if(k==='lap'){ton(640,.10,0,.16,'triangle',300);ton(300,.16,.09,.15,'sine',520)}
  else if(k==='bum'){wybuch(.55);[392,392,523].forEach((f,i)=>ton(f,i===2?.5:.11,.62+i*.14,.10,'sawtooth'))}else if(k==='bumcik')wybuch(.13);
  else if(k==='brawo')[523,659,784,1047,1319].forEach((f,i)=>ton(f,.28,i*.10,.13));else if(k==='licz')ton(660,.10,0,.10);else if(k==='klik')ton(440,.07,0,.07,'sine',560)}catch(e){}}
const wibr=v=>{if(navigator.vibrate&&!cicho())try{navigator.vibrate(v)}catch(e){}};
const nagr=n=>bufor[n]||(bufor[n]=fetch('audio/misiek/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,zl)=>au().decodeAudioData(b,ok,zl))).catch(e=>{delete bufor[n];throw e}));
let kol=0;function milcz(){kol++;if(mowa){try{mowa.stop()}catch(e){}mowa=null}Q('#mis').classList.remove('mowi')}
async function mow(l,sila){ // czyta nagrania po kolei; sila – na prośbę dziecka, więc nawet przy wyłączonych dźwiękach
  milcz();if((cicho()&&!sila)||!au())return;const ja=kol,b=l.map(n=>nagr(n).catch(()=>null));
  for(const p of b){const x=await p;if(ja!==kol)return;if(!x)continue;await new Promise(ok=>{const s=A.createBufferSource();s.buffer=x;s.connect(A.destination);s.onended=ok;mowa=s;R.classList.add('mowi');s.start();setTimeout(ok,x.duration*1000+900)});if(ja!==kol)return}
  mowa=null;R.classList.remove('mowi')}
let blok=null;async function czuwaj(){try{if(navigator.wakeLock&&N.on&&!blok){blok=await navigator.wakeLock.request('screen');blok.addEventListener('release',()=>{blok=null})}}catch(e){}}
/* ---------- połączenie ---------- */
function wejdz(kod){const dalej=()=>{Q('#miE').textContent='';Q('#miKo').value=kod||'';Q('#miW .woj button').disabled=(kod||'').length!==4;okno('#miW')};if(!R.classList.contains('on'))otworz();if(mName())dalej();else{dalej();openProf(dalej)}}
function graj(kod){
  lsSet('wypatrz.name',mName());closeOnline();closeMemo();closeQz();closeKal();zamknijPol();au();dz('klik');['s_start','s_intro','s_brawo'].forEach(n=>nagr(n).catch(()=>{}));
  N.on=true;N.code=kod;N.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');Q('#miE').textContent='Łączę…';czuwaj();polacz();
}
function polacz(){
  let w;try{w=new WebSocket(wsUrl())}catch(e){zgubiony();return}N.ws=w;
  w.onopen=()=>{clearInterval(N.hb);N.hb=setInterval(()=>wyslij({t:'ping'}),25000);const ja={name:mName(),av:avSel,key:N.key};wyslij(N.code?{t:'mis:join',code:N.code,...ja}:{t:'mis:create',...ja})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(N.ws===w)wiad(m)};w.onerror=()=>{};w.onclose=()=>{if(N.ws===w)zgubiony()};
}
function zgubiony(){clearInterval(N.hb);N.ws=null;if(!N.on)return;if(N.room&&N.tries<12){N.tries++;setTimeout(()=>{if(N.on&&!N.ws)polacz()},Math.min(4000,350*N.tries));return}
  const byl=N.room;zamknijPol();okno('#miW');Q('#miE').textContent=byl?'Połączenie z grą zostało przerwane.':'Nie udało się połączyć. Spróbuj za chwilę.'}
function zamknijPol(){const w=N.ws;clearInterval(N.hb);milcz();Object.assign(N,{ws:null,on:false,room:null,you:null,tries:0,ph:'',code:''});cz=[];zlap=rzut=bumT=brT=0;rzNr=-1;if(blok){blok.release().catch(()=>{});blok=null}R.classList.remove('gra','ja','licz','bach');if(w){try{w.send(JSON.stringify({t:'mis:leave'}))}catch(e){}try{w.close()}catch(e){}}}
D.addEventListener('visibilitychange',()=>{if(D.visibilityState==='visible'&&N.on){czuwaj();if(!N.ws){N.tries=0;polacz()}}});
/* ---------- wiadomości ---------- */
function wiad(m){
  switch(m.t){
    case 'mis:err':if(N.room){if(m.brak){zamknijPol();okno('#miW')}Q('#miMs').textContent=Q('#miE').textContent=m.msg}else{zamknijPol();Q('#miE').textContent=m.msg}break;
    case 'mis:room':{
      const st=N.room&&N.room.state,ru=N.room&&N.room.runda,kt=N.room&&N.room.kto,zd=N.room&&N.room.zad;N.room=m;N.you=m.you;N.code=m.code;N.tries=0;N.off=m.teraz-teraz();
      if(m.state==='lobby'){R.classList.remove('gra','ja','licz');if(N.ph!=='wynik'){N.ph='lobby';okno('#miPo')}pokoj();break}
      N.ph='gra';R.classList.add('gra');const nowy=st!==m.state||ru!==m.runda,ja=m.kto===m.you;
      if(m.state==='start'&&nowy){okno('');cz=[];bumT=brT=0;rzNr=-1;zlap=rzut=0;odlicz=-1;czyt=''}
      if(m.state==='gra'){if(nowy){okno('');rzNr=-1;tik=0;zlap=ja?teraz():0}else if(ja&&kt!==m.kto)zlap=teraz()}
      if(m.state==='bum'&&nowy){okno('');bumT=teraz();if(ja){rzNr=-1;if(!zlap)zlap=bumT-400;boom(vw>vh*1.15?vw*.36:vw/2,vh*.52,1);dz('bum');wibr([200,60,120,60,60])}else dz('bumcik')}
      if(m.state==='zad'&&(nowy||zd!==m.zad))zadanie(m,ja,zd>=0&&!nowy);
      if(m.state==='brawo'&&nowy){okno('');milcz();brT=teraz();boom(vw/2,vh*.4,.6,1);dz('brawo');if(ja)mow(['s_brawo'])}
      if(st==='zad'&&m.state!=='zad'&&m.state!=='brawo')milcz();
      krag();break}
    case 'mis:u':{const r=N.room;if(!r)break;r.kto=m.kto;r.nr=m.nr;dz('lap');if(m.kto===N.you){zlap=teraz();rzut=0;tik=0;wibr(45)}else if(m.od===N.you&&!rzut)rzut=teraz();krag();break}
    case 'mis:end':wynik(m);break;
  }
}
function pokoj(){
  const r=N.room,gosp=r.host===N.you,n=r.players.length;Q('#miKod').textContent=r.code;
  Q('#miPl').innerHTML=r.players.map(p=>`<div class="wop${p.on?'':' off'}">${avImg(p.av)}<span>${esc(p.name)}${p.id===N.you?' (Ty)':''}</span>${p.id===r.host?'<i>gospodarz</i>':''}</div>`).join('');
  Q('#miCz').innerHTML=[5,10,15].map(k=>`<button type="button" data-n="${k}" class="${k===r.rundy?'on':''}"${gosp?'':' disabled'}>${k}</button>`).join('');
  Q('#miSt').style.display=gosp?'':'none';Q('#miSt').disabled=n<2;Q('#miMs').textContent=n<2?'Czekasz na dzieci. Może grać 2–8, każde na swoim telefonie.':gosp?'Usiądźcie razem i naciśnij Start.':'Usiądźcie razem. Gospodarz zaraz zacznie.';
}
/* ---------- krąg graczy: widzą go wszyscy, którzy nie mają misia ---------- */
let kl='';function krag(){
  const r=N.room;if(!r||r.state==='lobby')return;const n=r.players.length,k=r.players.map(p=>p.id+p.name+p.av).join()+vw+'x'+vh+N.you,ja=r.players.findIndex(p=>p.id===N.you),sz=vw>vh,b=Math.min(n>6?74:n>4?84:96,vh*.17,vw*.25),rx=Math.min(vw/2-b/2-14,sz?vh*.95:250,420),ry=Math.min((vh-(sz?100:190))/2-b*(sz?.5:.6),rx*1.35,300),cy=vh*.5+(sz?24:16);
  if(k!==kl){kl=k;Q('#miS').innerHTML=r.players.map((p,i)=>{const a=Math.PI/2+(i-ja)*2*Math.PI/n;p._=0;return `<div class="mig1" data-id="${p.id}" style="left:${vw/2+rx*Math.cos(a)}px;top:${cy+ry*Math.sin(a)}px;--b:${b}px">${avImg(p.av)}<span>${p.id===N.you?'Ty':esc(p.name)}</span></div>`}).join('')}
  const tajne=r.state==='start'||r.state==='gra',Mi=Q('#miM');R.classList.toggle('tajne',tajne);
  for(const e of Q('#miS').children){const p=gracz(e.dataset.id);e.classList.toggle('ma',!tajne&&p.id===r.kto);e.classList.toggle('off',!p.on);e.classList.toggle('bum',p.id===r.kto&&r.state==='bum')}
  const e=[...Q('#miS').children].find(e=>e.dataset.id===r.kto),M=Mi;if(tajne){M.style.left='50%';M.style.top=cy-b*.55+'px';M.style.width=b*1.15+'px'}else if(e){M.style.left=e.style.left;M.style.top=`calc(${e.style.top} - ${b*.72}px)`;M.style.width=b*.95+'px'}M.src=IMG+(r.state==='bum'||r.state==='brawo'?'bum':'norm')+'.webp';
  Q('#miRu').textContent=`${Math.min(r.runda+1,r.rundy)} z ${r.rundy}`;const p=gracz(N.you);Q('#miP').textContent=p?'★ '+p.pkt:'';
  if(r.state==='gra')Q('#miL').innerHTML='<b>Kto ma miśka?</b>';else if(r.state==='bum')Q('#miL').innerHTML='<em>BUM!</em>';else if(r.state==='brawo')Q('#miL').innerHTML='<em>Brawo!</em>';
  widok();
}
function widok(){const r=N.room,ja=!!r&&((r.state==='gra'&&mam())||(r.state==='bum'&&r.kto===N.you));R.classList.toggle('ja',ja);R.classList.toggle('bach',ja&&r.state==='bum');R.classList.toggle('licz',!!r&&r.state==='start')}
/* ---------- zadanie ---------- */
function zadanie(m,ja,zmiana){
  const p=gracz(m.kto),t=ZAD[m.zad]||'Zrób śmieszną minę!';Q('#miZk').innerHTML=ja?'<b>Twoje zadanie</b>':`${avImg(p.av)}<b>${esc(p.name)}</b>`;Q('#miZt').textContent=t;R.classList.toggle('moje',ja);
  Q('#miZo').style.display=Q('#miZp').style.display=ja?'none':'';Q('#miZn').style.display=ja&&!m.inne?'':'none';okno('#miZ');nagr(String(m.zad)).catch(()=>{});
  if(ja)mow([...(zmiana?[]:['s_intro']),String(m.zad),...(m.runda===0&&!zmiana?['s_zielony']:[])]);
}
/* ---------- rysowanie ---------- */
function rozmiar(){vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2.5,window.devicePixelRatio||1,Math.max(1,Math.sqrt(3e6/(vw*vh))));C.width=vw*dpr;C.height=vh*dpr;kl='';krag()}
function boom(x,y,s,tylko){const K=['#ff5d5d','#ffd21f','#5fd36a','#3f8fe0','#c06bf0','#ff9a3d'];
  for(let i=0;i<110*s;i++){const a=Math.random()*6.283,v=(180+Math.random()*760)*s;cz.push({t:'k',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-260*s,r:Math.random()*6,w:(Math.random()-.5)*14,k:K[i%6],s:8+Math.random()*9,z:0,l:3.2})}
  for(let i=0;i<26*s;i++){const a=Math.random()*6.283,v=(120+Math.random()*420)*s;cz.push({t:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120*s,r:Math.random()*6,w:(Math.random()-.5)*4,k:i%3?'#fffaf0':'#ffe2b0',s:20+Math.random()*16,z:0,l:4,f:Math.random()*6})}
  if(!tylko)for(let i=0;i<22;i++){const a=i/22*6.283,v=220+Math.random()*320;cz.push({t:'d',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:50+Math.random()*60,z:0,l:1.0,k:['#fff3cf','#ffd89a','#ffffff'][i%3]})}}
function czastki(dt){
  for(const p of cz){p.z+=dt;const o=p.t==='p'?2.6:p.t==='d'?3.4:1.5;p.vx*=Math.exp(-o*dt);p.vy=p.vy*Math.exp(-o*dt)+(p.t==='k'?620:p.t==='p'?150:0)*dt;p.x+=p.vx*dt+(p.t==='p'?Math.sin(p.z*3+p.f)*40*dt:0);p.y+=p.vy*dt;p.r=(p.r||0)+(p.w||0)*dt}
  cz=cz.filter(p=>p.z<p.l&&p.y<vh+60);
  for(const p of cz){const a=Math.min(1,(p.l-p.z)*2);X.save();X.globalAlpha=a;X.translate(p.x,p.y);
    if(p.t==='d'){X.globalAlpha=a*.55*(1-p.z/p.l);X.fillStyle=p.k;X.beginPath();X.arc(0,0,p.s*(.5+p.z),0,7);X.fill()}
    else if(p.t==='k'){X.rotate(p.r);X.scale(1,Math.cos(p.z*7+p.r));X.fillStyle=p.k;X.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6)}
    else if(p.t==='p'){X.rotate(p.r);X.fillStyle=p.k;X.beginPath();X.moveTo(-p.s*.6,0);X.quadraticCurveTo(0,-p.s*.42,p.s*.6,0);X.quadraticCurveTo(0,p.s*.42,-p.s*.6,0);X.fill();X.strokeStyle='rgba(150,120,80,.5)';X.lineWidth=1.2;X.beginPath();X.moveTo(-p.s*.75,0);X.lineTo(p.s*.5,0);X.stroke()}
    else{X.globalAlpha=a;X.fillStyle=p.k;X.beginPath();X.arc(0,0,p.s*(1-p.z/p.l),0,7);X.fill()}X.restore()}
  X.globalAlpha=1}
function tekst(t,x,y,fs,k,mw){X.font=`900 ${fs}px Nunito,sans-serif`;const z=Math.min(1,(mw||vw-28)/X.measureText(t).width);X.save();X.translate(x,y);X.scale(z,z);X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';X.lineWidth=fs*.24;X.strokeStyle='#0b1a4a';X.strokeText(t,0,0);X.fillStyle=k;X.fillText(t,0,0);X.restore()}
function tlo(h,n,a){ // promienie; im dłużej tyka, tym bardziej czerwono
  const c=(u,v)=>Math.round(u+(v-u)*h),k1=`rgb(${c(255,255)},${c(206,92)},${c(74,52)})`,k2=`rgb(${c(255,240)},${c(222,64)},${c(120,44)})`;X.globalAlpha=a;X.fillStyle=k1;X.fillRect(0,0,vw,vh);X.fillStyle=k2;const r=Math.hypot(vw,vh);X.save();X.translate(vw/2,vh*.52);X.rotate(n*.00025*(1+3*h));X.beginPath();for(let i=0;i<12;i++){const u=i/12*6.283;X.moveTo(0,0);X.arc(0,0,r,u,u+.2618)}X.fill();X.restore();X.globalAlpha=1}
function palec(x,y,s){X.save();X.translate(x,y);X.rotate(-.35);X.scale(s,s);X.shadowColor='rgba(60,20,0,.35)';X.shadowBlur=10*dpr;X.shadowOffsetY=5*dpr;const g=X.createLinearGradient(-20,0,20,0);g.addColorStop(0,'#ffd9b5');g.addColorStop(1,'#efa574');X.fillStyle=g;X.beginPath();X.roundRect(-19,0,38,130,19);X.fill();X.shadowColor='transparent';X.fillStyle='#fff0e4';X.beginPath();X.roundRect(-11,5,22,22,10);X.fill();X.restore()}
function rysuj(dt){
  const n=teraz(),r=N.room;X.setTransform(dpr,0,0,dpr,0,0);X.clearRect(0,0,vw,vh);if(!r||r.state==='lobby')return;
  const sz=vw>vh*1.15,h=Math.min(vh*(sz?.86:.62),vw*1.12*MH/MW,560),w=h*MW/MH,cx=sz?vw*.36:vw/2,cy=vh*(sz?.54:.50),lec=rzut?(n-rzut)/340:9;
  if(r.state==='gra'&&(mam()||lec<1)){
    const c=ciepl(),u=Math.min(1,(n-zlap)/330),o=mam()?1:0;tlo(c,n,o?Math.min(1,.55+u):1-lec);
    let x=cx,y=cy,k=1,ob=Math.sin(n*.004)*.03,sx=1,sy=1;
    if(o){const s=1.7,q=u-1,e=1+(s+1)*q*q*q+s*q*q;y=cy-(1-e)*(vh*.75);const tr=c*c*7+1.2;x+=Math.sin(n*.061)*tr;y+=Math.cos(n*.053)*tr*.6;if(u>=.6){const f=Math.exp(-(n-zlap-200)/130)*.12;sx+=f;sy-=f}const pt=Math.max(0,1-(n-tik)/140);sx+=pt*.035;sy+=pt*.035}
    else{k=1-.35*lec;y=cy-lec*lec*vh*.95;ob=lec*5}
    X.save();X.translate(x,y);X.rotate(ob);X.scale(k*sx,k*sy);const im=O[c>.42?'strach':'norm'];if(im.complete&&im.naturalWidth)X.drawImage(im,-w/2,-h/2,w,h);
    const ix=(LX-.5)*w,iy=(LY-.5)*h,f=.8+.35*Math.random(),R0=h*.075*f*(1+c*.6),g=X.createRadialGradient(ix,iy,0,ix,iy,R0*2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,232,120,.95)');g.addColorStop(.6,'rgba(255,140,30,.45)');g.addColorStop(1,'rgba(255,90,0,0)');X.fillStyle=g;X.beginPath();X.arc(ix,iy,R0*2,0,7);X.fill();
    X.fillStyle='#fff';X.beginPath();for(let i=0;i<16;i++){const a=i/16*6.283+n*.01,rr=i%2?R0*.28:R0*(.8+Math.random()*.5);X.lineTo(ix+Math.cos(a)*rr,iy+Math.sin(a)*rr)}X.closePath();X.fill();X.restore();
    if(o){if(Math.random()<.5)cz.push({t:'i',x:x+ix,y:y+iy,vx:(Math.random()-.5)*220,vy:-60-Math.random()*200,s:3+Math.random()*4,z:0,l:.5,k:Math.random()<.5?'#fff2a0':'#ff9a2e'});
      const pu=1+.06*Math.sin(n*.014);tekst('Stukaj!',sz?vw*.75:cx,sz?vh*.55:vh-Math.max(74,vh*.10),Math.min(sz?90:64,vw*(sz?.09:.17))*pu,'#ffffff',vw*(sz?.42:.92));const st=(n%520)/520,dd=Math.abs(Math.sin(st*Math.PI));palec(cx+w*.30,cy+h*.12+dd*26,Math.min(1.25,h/420));
}
  }
  if(r.state==='gra'){const t=Math.min(LONT*1000,Math.max(0,srv()-r.od)),k=Math.floor(-LONT*2.5*Math.log(1-t/(LONT*1400)));if(k!==tyk){tyk=k;dz(k%2?'tik':'tak');if(mam()){tik=n;if(ciepl()>.5)wibr(18)}}Q('#miM').style.setProperty('--t',(.5-.38*ciepl()).toFixed(2)+'s')} // tyka na wszystkich telefonach w tym samym rytmie, coraz szybciej
  if(r.state==='bum'&&r.kto===N.you){const t=(n-bumT)/1000;tlo(.15,n,1);const z=t<.12?t/.12*1.35:1+.35*Math.exp(-(t-.12)*7)*Math.cos((t-.12)*22);X.save();X.translate(cx+Math.sin(n*.05)*9*Math.exp(-t*3),cy+vh*(sz?0:.05));X.scale(z,z);if(O.bum.complete)X.drawImage(O.bum,-w/2,-h/2,w,h);X.restore();if(t<.28){X.fillStyle=`rgba(255,255,255,${1-t/.28})`;X.fillRect(0,0,vw,vh)}}
  czastki(dt);
  if(r.state==='bum'&&r.kto===N.you){const t=(n-bumT)/1000,z=Math.min(1,t*6)*(1+.12*Math.sin(t*16)*Math.exp(-t*2));X.save();X.translate(sz?vw*.74:cx,vh*(sz?.42:.13));X.rotate(-.06);X.scale(z,z);tekst('BUM!',0,0,Math.min(130,vw*(sz?.16:.29)),'#ff4b3e',vw*(sz?.44:.9));X.restore()}
  if(r.state==='start'){const s=Math.ceil((3200-(srv()-r.od))/1000),k=Math.min(3,Math.max(1,s));if(k!==odlicz){odlicz=k;dz('licz');Q('#miL').innerHTML=`<em class="cy">${k}</em>`+(r.kto===N.you?'<small>Zaczynasz!</small>':'<small>Gdzie wskoczy misiek?</small>')}}
}
function petla(t){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t-ost)/1000||0);ost=t;if(N.ph==='gra')rysuj(dt)}
C.addEventListener('pointerdown',e=>{e.preventDefault();const r=N.room,n=teraz();if(!r||r.state!=='gra'||!mam()||n-zlap<180)return;wyslij({t:'mis:daj',nr:r.nr});rzNr=r.nr;rzut=n;wibr(15);widok()});
C.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});R.addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- wyniki i okna ---------- */
function wynik(m){
  N.ph='wynik';R.classList.remove('gra','ja','licz');X.setTransform(dpr,0,0,dpr,0,0);X.clearRect(0,0,vw,vh);cz=[];const ja=m.rank.find(p=>p.id===N.you)||{pkt:0,m:9},naj=Math.max(...m.rank.map(p=>p.wyb));
  Q('#miR h2').textContent=m.aborted?'Koniec gry':ja.m===1?'Wygrywasz!':'Super zabawa!';
  Q('#miRk').innerHTML=m.rank.map(p=>`<div class="wor m${p.m}${p.id===N.you?' ja':''}"><i>${p.m}</i>${avImg(p.av)}<span>${esc(p.name)}${p.wyb?`<small>${p.wyb===naj&&naj>1?'Mistrz wybuchów: ':'Wybuchy: '}${p.wyb}</small>`:''}</span><b>${p.pkt} pkt</b></div>`).join('');
  if(ja.pkt){STATS.misPts+=ja.pkt;commit()}Q('#miPk').innerHTML=ja.pkt?`<span>Do rankingu: +${ja.pkt} pkt</span>`:'';okno('#miR');dz('brawo');if(N.room&&N.room.host===N.you&&!m.aborted)mow(['s_koniec']);
}
function link(){const u=location.origin+location.pathname+'?room='+N.room.code+'&g=mis',ok=()=>{Q('#miLi').textContent='Link skopiowany ✓';setTimeout(()=>{Q('#miLi').textContent='Wyślij link'},1800)},recznie=()=>modal('Link do pokoju',`<p>Skopiuj i wyślij znajomym:</p><textarea rows="2" readonly onfocus="this.select()">${u}</textarea>`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Misiek',text:'Uwaga, misiek zaraz wybuchnie! Kod pokoju: '+N.room.code,url:u}).catch(e=>{if(e.name!=='AbortError')recznie()});return}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,recznie);else recznie()}
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n){wyslij({t:'mis:rundy',n:+b.dataset.n});return}const r=N.room;switch(b.dataset.w){
  case 'zamknij':zamknij();break;case 'nowy':graj('');break;case 'link':link();break;case 'zasady':mow(['s_zasady'],true);break;case 'start':wyslij({t:'mis:start',ile:ZAD.length});break;
  case 'czytaj':if(r&&r.zad>=0)mow([String(r.zad)],true);break;case 'zrobione':wyslij({t:'mis:zrobione'});break;case 'pomin':wyslij({t:'mis:pomin'});break;case 'inne':wyslij({t:'mis:inne'});break;
  case 'pokoj':milcz();if(N.room){N.ph='lobby';if(N.room.state==='lobby'){okno('#miPo');pokoj()}}else okno('#miW');break;case 'zostan':okno(r&&r.state==='zad'?'#miZ':'');break;case 'wyjdz':zamknijPol();okno('#miW');Q('#miE').textContent='';break}});
Q('#miW .woj').addEventListener('submit',e=>{e.preventDefault();const k=Q('#miKo').value.trim().toUpperCase();if(k.length===4)graj(k)});
Q('#miKo').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');Q('#miW .woj button').disabled=e.target.value.length!==4});
Q('#miDom').onclick=()=>okno('#miQ');
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on'))rozmiar()},80)});
function zamknij(){zamknijPol();cancelAnimationFrame(raf);raf=0;R.classList.remove('on');okno('')}
function otworz(){R.classList.add('on');rozmiar();okno('#miW');if(!raf)raf=requestAnimationFrame(petla)}
return{otworz,wejdz,zamknij,mam,get N(){return N}};
})();
if(window.__mis!=null){mapa(true);Misiek.wejdz(window.__mis)} // link z zaproszeniem
