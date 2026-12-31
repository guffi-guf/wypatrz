'use strict';
/* ---------- WIEŻA online ----------
   Pokój na 2–6 osób: wszyscy startują razem i budują własne wieże, wygrywa najwyższa w czasie gry.
   Serwer: server/wieza.js. Fizykę liczy site/wieza.js, tu są połączenie, poczekalnia, lista graczy i wyniki.
   Korzysta z funkcji z index.html i mapa.js: $, esc, avImg, AV, avSel, wsUrl, lsSet, mName, openProf, STATS, commit. */
const WO={ws:null,on:false,room:null,you:null,key:'',code:'',secs:120,hb:0,tries:0,end:0,iv:0,ph:''};
document.querySelector('#wiStart .kar').insertAdjacentHTML('beforeend','<button type="button" class="wij wion" id="wiOnl">Zagraj online ze znajomymi</button>');
document.querySelector('#wie').insertAdjacentHTML('beforeend',`<div id="woT"></div><div id="woG"></div><div id="woC" role="status"></div>
<div class="wio" id="woW"><div class="kar"><button type="button" class="wiz" data-w="x" aria-label="Zamknij">×</button><h2>Wieża online</h2><p>Budujecie w tym samym czasie. Kto zbuduje najwyższą wieżę?</p><button type="button" class="wig" data-w="nowy">Załóż pokój</button><p class="wolub">albo dołącz do znajomych</p><form class="woj"><input id="woK" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters" spellcheck="false"><button disabled>Dołącz</button></form><p class="woe" id="woE" role="alert"></p></div></div>
<div class="wio" id="woP"><div class="kar"><button type="button" class="wiz" data-w="wyjdz" aria-label="Wyjdź z pokoju">×</button><p class="wok">Kod pokoju</p><div id="woKod"></div><button type="button" class="wij" data-w="link" id="woL">Wyślij link</button><div id="woPl"></div><div id="woCz"></div><p id="woM"></p><button type="button" class="wig" data-w="start" id="woS">Start</button></div></div>
<div class="wio" id="woR"><div class="kar"><h2></h2><div id="woRk"></div><p id="woPk"></p><button type="button" class="wig" data-w="pokoj">Jeszcze raz</button><button type="button" class="wij" data-w="wyjdz">Wyjdź</button></div></div>
<div class="wio" id="woQ"><div class="kar"><h2>Wyjść z gry?</h2><p>Inni budują dalej, a Twoja wieża przepadnie.</p><button type="button" class="wig" data-w="zostan">Buduję dalej</button><button type="button" class="wij" data-w="wyjdz">Wyjdź</button></div></div>`);
const wo=s=>document.querySelector(s),wokna=id=>['#wiStart','#wiKon','#woW','#woP','#woR','#woQ'].forEach(s=>wo(s).classList.toggle('on',s===id));
const wsend=o=>{try{if(WO.ws&&WO.ws.readyState===1)WO.ws.send(JSON.stringify(o))}catch(e){}};
const wpi=n=>n+(n===1?' piętro':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?' piętra':' pięter');

/* ---------- połączenie ---------- */
function woOtworz(kod){
  const dalej=()=>{wo('#woE').textContent='';wo('#woK').value=kod||'';wo('.woj button').disabled=(kod||'').length!==4;wokna('#woW')};
  if(!wo('#wie').classList.contains('on'))Wieza.otworz();if(mName())dalej();else{dalej();openProf(dalej)} // rywale widzą imię, więc bez niego najpierw pytamy
}
function woGraj(kod){
  lsSet('wypatrz.name',mName());closeOnline();closeMemo();closeQz();closeKal();woZamknij();
  WO.on=true;WO.code=kod;WO.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');wo('#woE').textContent='Łączę…';woLacz();
}
function woLacz(){
  let w;try{w=new WebSocket(wsUrl())}catch(e){woZgubiony();return}WO.ws=w;
  w.onopen=()=>{clearInterval(WO.hb);WO.hb=setInterval(()=>wsend({t:'ping'}),25000);const ja={name:mName(),av:avSel,lat:mLat(),key:WO.key};wsend(WO.code?{t:'wie:join',code:WO.code,...ja}:{t:'wie:create',secs:WO.secs,...ja})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(WO.ws===w)woMsg(m)};w.onerror=()=>{};w.onclose=()=>{if(WO.ws===w)woZgubiony()};
}
function woZgubiony(){ // telefon zgubił sieć: wracamy na swoje miejsce, a wieża cały czas stoi
  clearInterval(WO.hb);WO.ws=null;if(!WO.on)return;if(WO.room&&WO.tries<12){WO.tries++;setTimeout(()=>{if(WO.on&&!WO.ws)woLacz()},Math.min(4000,350*WO.tries));return}
  const byl=WO.room;woZamknij();wokna('#woW');wo('#woE').textContent=byl?'Połączenie z grą zostało przerwane.':'Nie udało się połączyć. Spróbuj za chwilę.';
}
function woZamknij(){const w=WO.ws;clearInterval(WO.hb);clearInterval(WO.iv);Object.assign(WO,{ws:null,on:false,room:null,you:null,tries:0,ph:'',code:''});Wieza.rywale=[];wo('#woT').textContent='';wo('#woG').innerHTML='';wo('#woC').className='';if(w){try{w.send(JSON.stringify({t:'wie:leave'}))}catch(e){}try{w.close()}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&WO.on&&!WO.ws){WO.tries=0;woLacz()}});

/* ---------- poczekalnia ---------- */
function woPokoj(){
  const r=WO.room,gosp=r.host===WO.you,n=r.players.length;wo('#woKod').textContent=r.code;
  wo('#woPl').innerHTML=r.players.map(p=>`<div class="wop${p.on?'':' off'}">${avImg(p.av)}<span>${esc(p.name)}${p.id===WO.you?' (Ty)':''}</span>${wiekEt(p,p.id===WO.you)}${p.id===r.host?'<i>gospodarz</i>':''}</div>`).join('')+wiekPrz(r,gosp,'Młodszym cegły bujają się wolniej i trafiają łatwiej');
  wo('#woCz').innerHTML=[60,120,180].map(s=>`<button type="button" data-s="${s}" class="${s===r.secs?'on':''}" ${gosp?'':'disabled'}>${s/60} min</button>`).join('');
  wo('#woS').style.display=gosp?'':'none';wo('#woS').disabled=n<2;wo('#woM').textContent=gosp?(n<2?'Czekasz na znajomych. Może grać 2–6 osób.':'Wszyscy są? Naciśnij Start.'):'Czekamy, aż gospodarz rozpocznie grę.';
}
/* ---------- lista graczy w trakcie gry ---------- */
const ww=p=>Math.round(p.b*(p.mn||1)); // piętra po wyrównaniu
function woLista(){
  const r=WO.room;if(!r)return;const l=r.players.slice().sort((a,b)=>ww(b)-ww(a)||b.h-a.h);Wieza.poziom((l.find(p=>p.id===WO.you)||{}).poz);
  wo('#woG').innerHTML=l.map(p=>`<div class="${p.id===WO.you?'ja':''}${p.on?'':' off'}">${avImg(p.av)}<b>${ww(p)}</b></div>`).join('');
  Wieza.rywale=r.players.filter(p=>p.id!==WO.you).map(p=>({name:p.name,h:p.h,on:p.on,av:p.av>=0&&p.av<AV.length?AV[p.av]:''}));
}
function woZegar(){
  clearInterval(WO.iv);let b=-1;const tik=()=>{const s=Math.max(0,Math.ceil((WO.end-performance.now())/1000));if(s===b)return;b=s;
    if(WO.ph==='count'){const e=wo('#woC');e.textContent=s>0?s:'';e.className='';void e.offsetWidth;e.className=s>0?'on':'';if(s>0&&s<=3)Wieza.dz('hop')}
    else if(WO.ph==='play'){wo('#woT').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');wo('#woT').classList.toggle('hot',s<=10);if(s<=10&&s>0)Wieza.dz('hop')}};
  tik();WO.iv=setInterval(tik,100);
}
/* ---------- wiadomości z serwera ---------- */
function woMsg(m){
  switch(m.t){
    case 'wie:err':if(WO.room){if(m.brak){woZamknij();wokna('#woW')}wo('#woM').textContent=wo('#woE').textContent=m.msg}else{woZamknij();wo('#woE').textContent=m.msg}break;
    case 'wie:room':{
      const przed=WO.ph;WO.room=m;WO.you=m.you;WO.code=m.code;WO.tries=0;
      if(m.state==='lobby'){if(przed!=='wynik'){WO.ph='lobby';wokna('#woP')}woPokoj();break}
      if(m.state==='count'){WO.ph='count';WO.end=performance.now()+m.wait;wo('#woT').textContent='';if(przed!=='count'){WO.wiatry=0;Wieza.sieciowa().then(()=>{if(WO.ph==='play')Wieza.rusz()});wokna('')}}
      else{WO.ph='play';WO.end=performance.now()+m.left;if(przed!=='play'){wokna('');wo('#woC').textContent='Budujemy!';wo('#woC').className='on napis';setTimeout(()=>{wo('#woC').className=''},900);if(Wieza.S&&Wieza.S.net)Wieza.rusz();else Wieza.sieciowa().then(Wieza.rusz);Wieza.dz('ideal',1)}
        else{const S=Wieza.S,ja=m.players.find(p=>p.id===m.you);if(S&&S.net&&ja&&S.best>ja.b){wsend({t:'wie:h',h:S.best});wsend({t:'wie:h',h:S.b.length-1})}}} // po powrocie do sieci
      woZegar();woLista();break}
    case 'wie:h':{const r=WO.room;if(!r)break;const p=r.players.find(p=>p.id===m.id),ja=r.players.find(p=>p.id===WO.you);if(!p)break;const lider=Math.max(...r.players.map(ww)),nowe=ww({...p,b:m.b});
      if(p!==ja&&ja&&ww(p)<=ww(ja)&&nowe>ww(ja)&&ja.b>0)Wieza.napis(p.name+' Cię wyprzedza!','#ffb3bf');if(p===ja&&nowe>lider&&ww(p)<=lider&&lider>0&&r.players.some(q=>q!==ja&&ww(q)===lider))Wieza.napis('Prowadzisz!','#ffd21f');p.h=m.h;p.b=m.b;woLista();break}
    case 'wie:wiatr':{const p=WO.room&&WO.room.players.find(p=>p.id===m.id);Wieza.wieje(5);Wieza.napis((p?p.name+' ':'')+'dmucha!','#9ff0ff');break}
    case 'wie:stop':clearInterval(WO.iv);wo('#woT').textContent='0:00';wo('#woC').textContent='Koniec czasu!';wo('#woC').className='on napis';Wieza.stoj();break;
    case 'wie:end':woWynik(m);break;
  }
}
function woWynik(m){
  clearInterval(WO.iv);WO.ph='wynik';Wieza.stoj();wo('#woC').className='';wo('#woT').textContent='';wo('#woG').innerHTML='';const S=Wieza.S,ja=m.rank.find(p=>p.id===WO.you)||{b:0,m:9},sam=m.rank.length<2,wyg=!m.aborted&&ja.m===1&&ja.b>0;
  wo('#woR h2').textContent=m.aborted?'Zostało za mało graczy':wyg?(m.rank.filter(p=>p.m===1).length>1?'Remis!':'Wygrywasz!'):ja.m===2?'Drugie miejsce!':ja.m===3?'Trzecie miejsce!':'Koniec gry';
  wo('#woRk').innerHTML=m.rank.map(p=>`<div class="wor m${p.m}${p.id===WO.you?' ja':''}"><i>${p.m}</i>${avImg(p.av)}<span>${esc(p.name)}</span><b>${p.mn>1?`${p.b} × ${String(p.mn).replace('.',',')} = ${p.w}`:wpi(p.b)}</b></div>`).join('');
  const pkt=ja.b||(S&&S.idl)?Math.floor(ja.b/2)+(S?S.idl:0)+(wyg?5:0):0;if(pkt){STATS.wiePts+=pkt;commit()}wo('#woPk').innerHTML=pkt?`<span>+${pkt} pkt</span>`:'';
  if(ja.b>lsGet('wypatrz.wieza.rekord',0))lsSet('wypatrz.wieza.rekord',ja.b);wokna('#woR');if(wyg){Wieza.dz('rekord');Wieza.konfetti(80)}else Wieza.dz('ideal',1);
}
/* ---------- przyciski ---------- */
function woLink(){
  const u=location.origin+location.pathname+'?room='+WO.room.code+'&g=wie',ok=()=>{wo('#woL').textContent='Link skopiowany ✓';setTimeout(()=>{wo('#woL').textContent='Wyślij link'},1800)},recznie=()=>modal('Link do pokoju',`<p>Skopiuj i wyślij znajomym:</p><textarea rows="2" readonly onfocus="this.select()">${u}</textarea>`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Wieża',text:'Zbudujesz wyższą wieżę? Kod pokoju: '+WO.room.code,url:u}).catch(e=>{if(e.name!=='AbortError')recznie()});return}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,recznie);else recznie();
}
wo('#wie').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;if(b.dataset.s){WO.secs=+b.dataset.s;wsend({t:'wie:time',secs:WO.secs});return}
  switch(b.dataset.w){
    case 'x':wokna('#wiStart');break;case 'nowy':woGraj('');break;case 'link':woLink();break;case 'start':wsend({t:'wie:start'});break;
    case 'pokoj':if(WO.room){WO.ph='lobby';if(WO.room.state==='lobby'){wokna('#woP');woPokoj()}}else wokna('#woW');break;
    case 'zostan':wokna('');break;case 'wyjdz':woZamknij();wokna('');Wieza.otworz();break;
  }
});
wo('.woj').addEventListener('submit',e=>{e.preventDefault();const k=wo('#woK').value.trim().toUpperCase();if(k.length===4)woGraj(k)});
wo('#woK').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');wo('.woj button').disabled=e.target.value.length!==4});
wo('#wiOnl').onclick=()=>woOtworz('');
Wieza.naWysokosc=h=>wsend({t:'wie:h',h});Wieza.naWiatr=()=>wsend({t:'wie:wiatr'});Wieza.wyjscieNet=()=>wokna('#woQ');
document.addEventListener('wiek',e=>wsend(e.detail));
if(window.__wie){mapa(true);woOtworz(window.__wie)} // link z zaproszeniem
