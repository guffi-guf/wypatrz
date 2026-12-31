'use strict';
/* ---------- KRÓLIKI online ----------
   Pokój na 2–6 osób: wszyscy przez minutę pacają te same króliki, każdy na swoim telefonie. Wygrywa, kto ma więcej punktów.
   Serwer: server/kroliki.js. Gra jest w site/kroliki.js, tu są połączenie, poczekalnia, lista graczy i wyniki.
   Korzysta z funkcji z index.html i mapa.js: $, esc, avImg, avSel, wsUrl, lsSet, mName, openProf, STATS, commit, kroPkt. */
const HO={ws:null,on:false,room:null,you:null,key:'',code:'',poz:'latwy',hb:0,tries:0,ph:'',krzyk:0};
document.querySelector('#krStart .kar').insertAdjacentHTML('beforeend','<button type="button" class="krj krn" id="krOnl">Zagraj online ze znajomymi</button>');
document.querySelector('#kro').insertAdjacentHTML('beforeend',`<div id="hoG"></div>
<div class="kro" id="hoW"><div class="kar"><button type="button" class="krz" data-w="x" aria-label="Zamknij">×</button><h2>Króliki online</h2><p>Wszyscy macie te same króliki i minutę. Kto zdobędzie więcej punktów?</p><button type="button" class="krg" data-w="nowy">Załóż pokój</button><p class="wolub">albo dołącz do znajomych</p><form class="woj"><input id="hoK" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters" spellcheck="false"><button disabled>Dołącz</button></form><p class="woe" id="hoE" role="alert"></p></div></div>
<div class="kro" id="hoP"><div class="kar"><button type="button" class="krz" data-w="wyjdz" aria-label="Wyjdź z pokoju">×</button><p class="wok">Kod pokoju</p><div id="hoKod"></div><button type="button" class="krj" data-w="link" id="hoL">Wyślij link</button><div id="hoPl"></div><div id="hoCz"></div><p id="hoM"></p><button type="button" class="krg" data-w="start" id="hoS">Start</button></div></div>
<div class="kro" id="hoR"><div class="kar"><h2></h2><div id="hoRk"></div><p id="hoPk"></p><button type="button" class="krg" data-w="pokoj">Jeszcze raz</button><button type="button" class="krj" data-w="wyjdz">Wyjdź</button></div></div>
<div class="kro" id="hoQ"><div class="kar"><h2>Wyjść z gry?</h2><p>Inni grają dalej, a Twoje punkty przepadną.</p><button type="button" class="krg" data-w="zostan">Gram dalej</button><button type="button" class="krj" data-w="wyjdz">Wyjdź</button></div></div>`);
const ho=s=>document.querySelector(s),hokna=id=>['#krStart','#krKon','#hoW','#hoP','#hoR','#hoQ'].forEach(s=>ho(s).classList.toggle('on',s===id));
const hsend=o=>{try{if(HO.ws&&HO.ws.readyState===1)HO.ws.send(JSON.stringify(o))}catch(e){}};
const HPOZ={latwy:'Łatwy',sredni:'Średni',trudny:'Trudny'};

/* ---------- połączenie ---------- */
function hoOtworz(kod){
  const dalej=()=>{ho('#hoE').textContent='';ho('#hoK').value=kod||'';ho('#hoW .woj button').disabled=(kod||'').length!==4;hokna('#hoW')};
  if(!ho('#kro').classList.contains('on'))Kroliki.otworz();if(mName())dalej();else{dalej();openProf(dalej)} // rywale widzą imię, więc bez niego najpierw pytamy
}
function hoGraj(kod){
  lsSet('wypatrz.name',mName());closeOnline();closeMemo();closeQz();closeKal();if(WO.on)woZamknij();if(TO.on)toZamknij();hoZamknij();
  HO.on=true;HO.code=kod;HO.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');ho('#hoE').textContent='Łączę…';hoLacz();
}
function hoLacz(){
  let w;try{w=new WebSocket(wsUrl())}catch(e){hoZgubiony();return}HO.ws=w;
  w.onopen=()=>{clearInterval(HO.hb);HO.hb=setInterval(()=>hsend({t:'ping'}),25000);const ja={name:mName(),av:avSel,lat:mLat(),key:HO.key};hsend(HO.code?{t:'kro:join',code:HO.code,...ja}:{t:'kro:create',poz:HO.poz,...ja})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(HO.ws===w)hoMsg(m)};w.onerror=()=>{};w.onclose=()=>{if(HO.ws===w)hoZgubiony()};
}
function hoZgubiony(){ // telefon zgubił sieć: wracamy na swoje miejsce, a króliki cały czas wyskakują
  clearInterval(HO.hb);HO.ws=null;if(!HO.on)return;if(HO.room&&HO.tries<12){HO.tries++;setTimeout(()=>{if(HO.on&&!HO.ws)hoLacz()},Math.min(4000,350*HO.tries));return}
  const byl=HO.room;hoZamknij();Kroliki.start();hokna('#hoW');ho('#hoE').textContent=byl?'Połączenie z grą zostało przerwane.':'Nie udało się połączyć. Spróbuj za chwilę.';
}
function hoZamknij(){const w=HO.ws;clearInterval(HO.hb);Object.assign(HO,{ws:null,on:false,room:null,you:null,tries:0,ph:'',code:''});ho('#hoG').innerHTML='';if(w){try{w.send(JSON.stringify({t:'kro:leave'}))}catch(e){}try{w.close()}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&HO.on&&!HO.ws){HO.tries=0;hoLacz()}});

/* ---------- poczekalnia ---------- */
function hoPokoj(){
  const r=HO.room,gosp=r.host===HO.you,n=r.players.length;ho('#hoKod').textContent=r.code;
  ho('#hoPl').innerHTML=r.players.map(p=>`<div class="wop${p.on?'':' off'}">${avImg(p.av)}<span>${esc(p.name)}${p.id===HO.you?' (Ty)':''}</span>${wiekEt(p,p.id===HO.you)}${p.id===r.host?'<i>gospodarz</i>':''}</div>`).join('')+wiekPrz(r,gosp,'Młodsi mają wolniejsze króliki, dorośli najszybsze');
  ho('#hoCz').innerHTML=Object.entries(HPOZ).map(([k,v])=>`<button type="button" data-t="${k}" class="${k===r.poz?'on':''}" ${gosp?'':'disabled'}>${v}</button>`).join('');
  ho('#hoCz').style.display=r.rowno&&r.players.every(p=>p.gr)?'none':''; // wszyscy podali wiek, więc wspólny poziom nic nie zmienia
  ho('#hoS').style.display=gosp?'':'none';ho('#hoS').disabled=n<2;ho('#hoM').textContent=gosp?(n<2?'Czekasz na znajomych. Może grać 2–6 osób.':'Wszyscy są? Naciśnij Start.'):'Czekamy, aż gospodarz rozpocznie grę.';
}
/* ---------- gra ---------- */
const hw=p=>Math.round(p.pkt*(p.mn||1)); // punkty po wyrównaniu
function hoLista(){ // punkty wszystkich na żywo, od najlepszego
  const r=HO.room;if(!r)return;ho('#hoG').innerHTML=r.players.slice().sort((a,b)=>hw(b)-hw(a)).map(p=>`<div class="${p.id===HO.you?'ja':''}${p.on?'':' off'}">${avImg(p.av)}<b>${hw(p)}</b></div>`).join('');
}
function hoKrzycz(t,k){const n=performance.now();if(n-HO.krzyk<3500)return;HO.krzyk=n;Kroliki.napis(t,k)}
/* ms – ile do pierwszego królika; ujemne, gdy gra już trwa. Zegar każdego telefonu ustawiamy według serwera. */
function hoRuszaj(ms){
  const r=HO.room,S=Kroliki.S,kiedy=performance.now()+ms;if(S&&S.net&&S.ziarno===r.ziarno){Kroliki.zegar(ms);return}
  Kroliki.sieciowa((r.players.find(p=>p.id===HO.you)||r).poz,r.ziarno,ms).then(()=>{if(HO.room&&HO.room.ziarno===r.ziarno)Kroliki.zegar(kiedy-performance.now())},()=>{});
}
/* ---------- wiadomości z serwera ---------- */
function hoMsg(m){
  switch(m.t){
    case 'kro:err':if(HO.room){if(m.brak){hoZamknij();Kroliki.start();hokna('#hoW')}ho('#hoM').textContent=ho('#hoE').textContent=m.msg}else{hoZamknij();ho('#hoE').textContent=m.msg}break;
    case 'kro:room':{
      const przed=HO.ph;HO.room=m;HO.you=m.you;HO.code=m.code;HO.tries=0;
      if(m.state==='lobby'){if(przed!=='wynik'){HO.ph='lobby';hokna('#hoP')}hoPokoj();break}
      const nowa=przed!=='gra';HO.ph='gra';if(nowa)hokna('');hoRuszaj(m.state==='count'?m.wait:m.left-60000);
      const S=Kroliki.S,ja=m.players.find(p=>p.id===m.you);if(m.state==='play'&&S&&S.net&&S.ziarno===m.ziarno&&ja&&S.pkt!==ja.pkt){hsend({t:'kro:pkt',pkt:S.pkt});ja.pkt=S.pkt} // po powrocie do sieci
      hoLista();break}
    case 'kro:pkt':{
      const r=HO.room;if(!r)break;const p=r.players.find(p=>p.id===m.id),ja=r.players.find(p=>p.id===HO.you);if(!p||!ja)break;const lider=Math.max(...r.players.filter(q=>q!==p).map(hw)),nowe=hw({...p,pkt:m.pkt});
      if(p!==ja&&ja.pkt>0&&hw(p)<=hw(ja)&&nowe>hw(ja))hoKrzycz(p.name+' Cię wyprzedza!','#ffb3bf');if(p===ja&&lider>0&&hw(p)<=lider&&nowe>lider)hoKrzycz('Prowadzisz!','#7dffb0');p.pkt=m.pkt;hoLista();break}
    case 'kro:end':hoWynik(m);break;
  }
}
function hoWynik(m){
  HO.ph='wynik';ho('#hoG').innerHTML='';const ja=m.rank.find(p=>p.id===HO.you)||{pkt:0,m:9},wyg=!m.aborted&&ja.m===1&&ja.pkt>0;Kroliki.start();
  ho('#hoR h2').textContent=m.aborted?'Zostało za mało graczy':wyg?(m.rank.filter(p=>p.m===1).length>1?'Remis!':'Wygrywasz!'):ja.pkt&&ja.m===2?'Drugie miejsce!':ja.pkt&&ja.m===3?'Trzecie miejsce!':'Koniec gry';
  ho('#hoRk').innerHTML=m.rank.map(p=>`<div class="wor m${p.m}${p.id===HO.you?' ja':''}"><i>${p.m}</i>${avImg(p.av)}<span>${esc(p.name)}</span><b>${p.w} pkt</b></div>`).join('');
  const pkt=ja.pkt?kroPkt(ja.pkt)+(wyg?5:0):0;if(pkt){STATS.kroPts+=pkt;commit()}ho('#hoPk').innerHTML=pkt?`<span>Do rankingu: +${pkt} pkt</span>`:'';hokna('#hoR');Kroliki.dz(wyg?'rekord':'brawo');
}
/* ---------- przyciski ---------- */
function hoLink(){
  const u=location.origin+location.pathname+'?room='+HO.room.code+'&g=kro',ok=()=>{ho('#hoL').textContent='Link skopiowany ✓';setTimeout(()=>{ho('#hoL').textContent='Wyślij link'},1800)},recznie=()=>modal('Link do pokoju',`<p>Skopiuj i wyślij znajomym:</p><textarea rows="2" readonly onfocus="this.select()">${u}</textarea>`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Króliki',text:'Kto pacnie więcej królików? Kod pokoju: '+HO.room.code,url:u}).catch(e=>{if(e.name!=='AbortError')recznie()});return}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,recznie);else recznie();
}
ho('#kro').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;if(b.dataset.t){HO.poz=b.dataset.t;hsend({t:'kro:poz',poz:HO.poz});return}
  switch(b.dataset.w){
    case 'x':hokna('#krStart');break;case 'nowy':hoGraj('');break;case 'link':hoLink();break;case 'start':hsend({t:'kro:start'});break;
    case 'pokoj':if(HO.room){HO.ph='lobby';if(HO.room.state==='lobby'){hokna('#hoP');hoPokoj()}}else hokna('#hoW');break;
    case 'zostan':hokna('');break;case 'wyjdz':hoZamknij();hokna('');Kroliki.otworz();break;
  }
});
ho('#hoW .woj').addEventListener('submit',e=>{e.preventDefault();const k=ho('#hoK').value.trim().toUpperCase();if(k.length===4)hoGraj(k)});
ho('#hoK').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');ho('#hoW .woj button').disabled=e.target.value.length!==4});
ho('#krOnl').onclick=()=>hoOtworz('');
Kroliki.naPunkty=pkt=>{if(Kroliki.S&&Kroliki.S.net)hsend({t:'kro:pkt',pkt})};Kroliki.wyjscieNet=()=>hokna('#hoQ');
document.addEventListener('wiek',e=>hsend(e.detail));
if(window.__kro){mapa(true);hoOtworz(window.__kro)} // link z zaproszeniem
