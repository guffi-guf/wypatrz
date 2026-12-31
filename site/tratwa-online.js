'use strict';
/* ---------- TRATWA online ----------
   Pokój na 2–6 osób: wszyscy łatają naraz tę samą tratwę, kto szybszy, ten dostaje więcej punktów. Rejs to pięć tratw.
   Serwer: server/tratwa.js. Układanie jest w site/tratwa.js, tu są połączenie, poczekalnia, lista graczy i wyniki.
   Korzysta z funkcji z index.html i mapa.js: $, esc, avImg, avSel, wsUrl, lsSet, mName, openProf, STATS, commit. */
const TO={ws:null,on:false,room:null,you:null,key:'',code:'',poz:'latwy',hb:0,tries:0,end:0,iv:0,ph:''};
document.querySelector('#trStart .kar').insertAdjacentHTML('beforeend','<button type="button" class="trj trn" id="trOnl">Zagraj online ze znajomymi</button>');
document.querySelector('#tra').insertAdjacentHTML('beforeend',`<div id="toG"></div><div id="toC" role="status"></div>
<div class="tro" id="toW"><div class="kar"><button type="button" class="trz" data-w="x" aria-label="Zamknij">×</button><h2>Tratwa online</h2><p>Wszyscy łatacie tę samą tratwę. Kto pierwszy?</p><button type="button" class="trg" data-w="nowy">Załóż pokój</button><p class="wolub">albo dołącz do znajomych</p><form class="woj"><input id="toK" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters" spellcheck="false"><button disabled>Dołącz</button></form><p class="woe" id="toE" role="alert"></p></div></div>
<div class="tro" id="toP"><div class="kar"><button type="button" class="trz" data-w="wyjdz" aria-label="Wyjdź z pokoju">×</button><p class="wok">Kod pokoju</p><div id="toKod"></div><button type="button" class="trj" data-w="link" id="toL">Wyślij link</button><div id="toPl"></div><div id="toCz"></div><p id="toM"></p><button type="button" class="trg" data-w="start" id="toS">Start</button></div></div>
<div class="tro" id="toR"><div class="kar"><h2></h2><div id="toRk"></div><p id="toPk"></p><button type="button" class="trg" data-w="pokoj">Jeszcze raz</button><button type="button" class="trj" data-w="wyjdz">Wyjdź</button></div></div>
<div class="tro" id="toQ"><div class="kar"><h2>Wyjść z gry?</h2><p>Inni płyną dalej, a Twoje punkty przepadną.</p><button type="button" class="trg" data-w="zostan">Gram dalej</button><button type="button" class="trj" data-w="wyjdz">Wyjdź</button></div></div>`);
const to=s=>document.querySelector(s),tokna=id=>['#trStart','#trKon','#toW','#toP','#toR','#toQ'].forEach(s=>to(s).classList.toggle('on',s===id));
const tsend=o=>{try{if(TO.ws&&TO.ws.readyState===1)TO.ws.send(JSON.stringify(o))}catch(e){}};
const TPOZ={latwy:'Łatwy',sredni:'Średni',trudny:'Trudny'};

/* ---------- połączenie ---------- */
function toOtworz(kod){
  const dalej=()=>{to('#toE').textContent='';to('#toK').value=kod||'';to('#toW .woj button').disabled=(kod||'').length!==4;tokna('#toW')};
  if(!to('#tra').classList.contains('on'))Tratwa.otworz();if(mName())dalej();else{dalej();openProf(dalej)} // rywale widzą imię, więc bez niego najpierw pytamy
}
function toGraj(kod){
  lsSet('wypatrz.name',mName());closeOnline();closeMemo();closeQz();closeKal();if(WO.on)woZamknij();toZamknij();
  TO.on=true;TO.code=kod;TO.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');to('#toE').textContent='Łączę…';toLacz();
}
function toLacz(){
  let w;try{w=new WebSocket(wsUrl())}catch(e){toZgubiony();return}TO.ws=w;
  w.onopen=()=>{clearInterval(TO.hb);TO.hb=setInterval(()=>tsend({t:'ping'}),25000);const ja={name:mName(),av:avSel,lat:mLat(),key:TO.key};tsend(TO.code?{t:'tra:join',code:TO.code,...ja}:{t:'tra:create',poz:TO.poz,...ja})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(TO.ws===w)toMsg(m)};w.onerror=()=>{};w.onclose=()=>{if(TO.ws===w)toZgubiony()};
}
function toZgubiony(){ // telefon zgubił sieć: wracamy na swoje miejsce, a klocki leżą tam, gdzie leżały
  clearInterval(TO.hb);TO.ws=null;if(!TO.on)return;if(TO.room&&TO.tries<12){TO.tries++;setTimeout(()=>{if(TO.on&&!TO.ws)toLacz()},Math.min(4000,350*TO.tries));return}
  const byl=TO.room;toZamknij();Tratwa.start();tokna('#toW');to('#toE').textContent=byl?'Połączenie z grą zostało przerwane.':'Nie udało się połączyć. Spróbuj za chwilę.';
}
function toZamknij(){const w=TO.ws;clearInterval(TO.hb);clearInterval(TO.iv);Object.assign(TO,{ws:null,on:false,room:null,you:null,tries:0,ph:'',code:''});to('#toG').innerHTML='';to('#toC').className='';if(w){try{w.send(JSON.stringify({t:'tra:leave'}))}catch(e){}try{w.close()}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&TO.on&&!TO.ws){TO.tries=0;toLacz()}});

/* ---------- poczekalnia ---------- */
function toPokoj(){
  const r=TO.room,gosp=r.host===TO.you,n=r.players.length;to('#toKod').textContent=r.code;
  to('#toPl').innerHTML=r.players.map(p=>`<div class="wop${p.on?'':' off'}">${avImg(p.av)}<span>${esc(p.name)}${p.id===TO.you?' (Ty)':''}</span>${wiekEt(p,p.id===TO.you)}${p.id===r.host?'<i>gospodarz</i>':''}</div>`).join('')+wiekPrz(r,gosp,'Młodsi mają mniej klocków, dorośli najwięcej');
  to('#toCz').innerHTML=Object.entries(TPOZ).map(([k,v])=>`<button type="button" data-t="${k}" class="${k===r.poz?'on':''}" ${gosp?'':'disabled'}>${v}</button>`).join('');
  to('#toCz').style.display=r.rowno&&r.players.every(p=>p.gr)?'none':'';
  to('#toS').style.display=gosp?'':'none';to('#toS').disabled=n<2;to('#toM').textContent=gosp?(n<2?'Czekasz na znajomych. Może grać 2–6 osób.':'Wszyscy są? Naciśnij Start.'):'Czekamy, aż gospodarz rozpocznie grę.';
}
/* ---------- gra ---------- */
function toLista(){ // punkty każdego, a przy tych, którzy już załatali tratwę, ile za nią dostali
  const r=TO.room;if(!r)return;const l=r.players.slice().sort((a,b)=>b.pkt-a.pkt);
  to('#toG').innerHTML=l.map(p=>`<div class="${p.id===TO.you?'ja':''}${p.on?'':' off'}${p.m?' ma':''}">${avImg(p.av)}<b>${p.pkt}</b>${p.m?`<i>+${p.zysk}</i>`:''}</div>`).join('');
}
function toLicz(){ // 3, 2, 1
  clearInterval(TO.iv);let b=-1;const tik=()=>{const s=Math.max(0,Math.ceil((TO.end-performance.now())/1000));if(s===b)return;b=s;const e=to('#toC');e.textContent=s>0?s:'';e.className='';void e.offsetWidth;e.className=s>0?'on':'';if(s>0&&s<=3)Tratwa.dz('hop')};tik();TO.iv=setInterval(tik,100);
}
const tPoz=r=>(r.players.find(p=>p.id===TO.you)||r).poz; // mój poziom
const toMs=()=>TO.end-performance.now();
function toRuszaj(){ // dopasowuje ekran do tego, co mówi serwer, także po powrocie do sieci
  const r=TO.room;if(!r||TO.ph!=='play')return;const S=Tratwa.S;
  if(!S||!S.net||S.ziarna[0]!==r.ziarna[0]){Tratwa.sieciowa(tPoz(r),r.ziarna,r.nr).then(()=>{const Q=Tratwa.S;if(Q&&Q.net&&TO.room&&Q.ziarna[0]===TO.room.ziarna[0])toRuszaj()},()=>{});return}
  if(S.stan==='czeka')Tratwa.rusz();else if(S.nr!==r.nr&&S.nast!==r.nr)Tratwa.nastepna(r.nr,toMs());
  if(r.state==='przerwa'){if(S.nr===r.nr)Tratwa.koniecRundy();return}
  Tratwa.zegar(toMs());const ja=r.players.find(p=>p.id===TO.you);if(S.nr===r.nr&&S.stan==='gotowe'&&S.nast==null&&ja&&!ja.m)tsend({t:'tra:gotowe',nr:S.nr});
}
/* ---------- wiadomości z serwera ---------- */
function toMsg(m){
  switch(m.t){
    case 'tra:err':if(TO.room){if(m.brak){toZamknij();Tratwa.start();tokna('#toW')}to('#toM').textContent=to('#toE').textContent=m.msg}else{toZamknij();to('#toE').textContent=m.msg}break;
    case 'tra:room':{
      const przed=TO.ph;TO.room=m;TO.you=m.you;TO.code=m.code;TO.tries=0;
      if(m.state==='lobby'){if(przed!=='wynik'){TO.ph='lobby';tokna('#toP')}toPokoj();break}
      if(m.state==='count'){TO.ph='count';TO.end=performance.now()+m.wait;if(przed!=='count'){tokna('');Tratwa.sieciowa(tPoz(m),m.ziarna,0).then(toRuszaj,()=>{})}toLicz()}
      else{clearInterval(TO.iv);TO.ph='play';TO.end=performance.now()+m.left;to('#toC').className='';if(przed!=='play')tokna('');toRuszaj()}
      toLista();break}
    case 'tra:gotowe':{
      const r=TO.room;if(!r)break;const p=r.players.find(p=>p.id===m.id),ja=r.players.find(p=>p.id===TO.you);if(!p)break;p.m=m.m;p.zysk=m.zysk;p.pkt=m.pkt;TO.end=performance.now()+m.left;Tratwa.zegar(m.left);toLista();
      if(p===ja){Tratwa.napis(m.m===1?'Pierwsze miejsce!':m.m===2?'Drugie miejsce!':m.m===3?'Trzecie miejsce!':'Gotowe!',m.m===1?'#ffd21f':'#fff')}
      else if(ja&&!ja.m&&m.m===1){Tratwa.dymek(p.name+' już płynie. Rekin przyspiesza!');Tratwa.dz('hop')}break}
    case 'tra:runda':if(TO.room)TO.room.state='przerwa';Tratwa.koniecRundy();break;
    case 'tra:end':toWynik(m);break;
  }
}
function toWynik(m){
  clearInterval(TO.iv);TO.ph='wynik';to('#toC').className='';to('#toG').innerHTML='';const ja=m.rank.find(p=>p.id===TO.you)||{pkt:0,m:9},wyg=!m.aborted&&ja.m===1&&ja.pkt>0;Tratwa.start();
  to('#toR h2').textContent=m.aborted?'Zostało za mało graczy':wyg?(m.rank.filter(p=>p.m===1).length>1?'Remis!':'Wygrywasz!'):ja.pkt&&ja.m===2?'Drugie miejsce!':ja.pkt&&ja.m===3?'Trzecie miejsce!':'Koniec rejsu';
  to('#toRk').innerHTML=m.rank.map(p=>`<div class="wor m${p.m}${p.id===TO.you?' ja':''}"><i>${p.m}</i>${avImg(p.av)}<span>${esc(p.name)}</span><b>${p.pkt} pkt</b></div>`).join('');
  const pkt=ja.pkt?ja.pkt+(wyg?5:0):0;if(pkt){STATS.traPts+=pkt;commit()}to('#toPk').innerHTML=pkt?`<span>+${pkt} pkt</span>`:'';tokna('#toR');Tratwa.dz(wyg?'rekord':'hura',1);
}
/* ---------- przyciski ---------- */
function toLink(){
  const u=location.origin+location.pathname+'?room='+TO.room.code+'&g=tra',ok=()=>{to('#toL').textContent='Link skopiowany ✓';setTimeout(()=>{to('#toL').textContent='Wyślij link'},1800)},recznie=()=>modal('Link do pokoju',`<p>Skopiuj i wyślij znajomym:</p><textarea rows="2" readonly onfocus="this.select()">${u}</textarea>`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Tratwa',text:'Kto szybciej załata tratwę? Kod pokoju: '+TO.room.code,url:u}).catch(e=>{if(e.name!=='AbortError')recznie()});return}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,recznie);else recznie();
}
to('#tra').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;if(b.dataset.t){TO.poz=b.dataset.t;tsend({t:'tra:poz',poz:TO.poz});return}
  switch(b.dataset.w){
    case 'x':tokna('#trStart');break;case 'nowy':toGraj('');break;case 'link':toLink();break;case 'start':tsend({t:'tra:start'});break;
    case 'pokoj':if(TO.room){TO.ph='lobby';if(TO.room.state==='lobby'){tokna('#toP');toPokoj()}}else tokna('#toW');break;
    case 'zostan':tokna('');break;case 'wyjdz':toZamknij();tokna('');Tratwa.otworz();break;
  }
});
to('#toW .woj').addEventListener('submit',e=>{e.preventDefault();const k=to('#toK').value.trim().toUpperCase();if(k.length===4)toGraj(k)});
to('#toK').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');to('#toW .woj button').disabled=e.target.value.length!==4});
to('#trOnl').onclick=()=>toOtworz('');
Tratwa.naTratwe=(nr,g)=>{if(Tratwa.S&&Tratwa.S.net&&Tratwa.S.stan==='gotowe')tsend({t:'tra:gotowe',nr})};Tratwa.wyjscieNet=()=>tokna('#toQ');
document.addEventListener('wiek',e=>tsend(e.detail));
if(window.__tra){mapa(true);toOtworz(window.__tra)} // link z zaproszeniem
