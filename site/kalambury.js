'use strict';
/* ---------- KALAMBURY online ----------
   Serwer (server/kalambury.js) pilnuje hasła, czasu i punktów. Tu są tylko ekrany i rysowanie.
   Korzysta z funkcji z index.html: $, esc, modal, avImg, wsUrl, dźwięki, confetti. */
const KS={ws:null,on:false,room:null,you:null,key:'',code:'',hb:0,ph:null,ended:false,tries:0,end:0,ops:[],tool:{c:0,w:1},lockT:0};
const KCOL=['#1f2937','#dc2626','#f97316','#facc15','#22c55e','#2563eb','#a855f7','#f472b6','#92400e','#ffffff'],KW=[9,20,44],KERASER=9;
const KASK='Co to jest? Stuknij obrazek';
const KNAMES=['Czarny','Czerwony','Pomarańczowy','Żółty','Zielony','Niebieski','Fioletowy','Różowy','Brązowy'];
const ksend=o=>{try{if(KS.ws&&KS.ws.readyState===1)KS.ws.send(JSON.stringify(o))}catch(e){}};

document.body.insertAdjacentHTML('beforeend',`<section id="kal" class="screen">
 <div class="kh"><button type="button" id="kHome" aria-label="Wyjdź z gry">⌂</button><div id="kTitle"></div><span id="kRound"></span><span id="kTime"></span></div>
 <div class="kbar"><i id="kBar"></i></div>
 <div class="mpl" id="kPl"></div>
 <div id="kArea"><div id="kBoard"><canvas id="kCv" width="10" height="10"></canvas><div id="kNote" role="status"></div></div><div id="kSide"><div id="kMask"></div><div id="kDock"></div></div></div>
 <div id="kOver"></div>
</section>`);

/* ---------- połączenie ---------- */
function kalStart(code){
  const name=$('#n1').value.trim();lsSet('wypatrz.name',name);
  code=(code||'').trim().toUpperCase();
  if(code&&code.length!==4){modal('Kalambury','<p>Kod pokoju ma 4 litery. Zostaw pole puste, żeby utworzyć nowy pokój.</p>');return}
  closeOnline();closeMemo();closeQz();closeKal();
  KS.on=true;KS.code=code;KS.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
  kalConnect();
}
function kalConnect(){
  let w;try{w=new WebSocket(wsUrl())}catch(e){kalLost();return}
  KS.ws=w;
  w.onopen=()=>{clearInterval(KS.hb);KS.hb=setInterval(()=>ksend({t:'ping'}),25000);
    const me={lat:mLat(),name:$('#n1').value.trim(),av:avSel,key:KS.key};
    ksend(KS.code?{t:'kal:join',code:KS.code,...me}:{t:'kal:create',guess:KO.g,laps:KO.n,...me})};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(KS.ws===w)kalMsg(m)};
  w.onerror=()=>{};
  w.onclose=()=>{if(KS.ws===w)kalLost()};
}
// Telefon zgubił sieć albo wygasił ekran: wracamy do tego samego pokoju z tymi samymi punktami
function kalLost(){
  clearInterval(KS.hb);KS.ws=null;if(!KS.on)return;
  if(KS.room&&KS.tries<10){KS.tries++;if($('#kal').classList.contains('on'))kNote('Łączę ponownie…',4000);setTimeout(()=>{if(KS.on&&!KS.ws)kalConnect()},Math.min(4000,400*KS.tries));return}
  const was=KS.room;closeKal();modal('Kalambury',was?'<p>Połączenie z grą zostało przerwane.</p>':'<p>Nie udało się połączyć z serwerem gry. Spróbuj za chwilę.</p>');
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!KS.on)return;kAwake();if(!KS.ws){KS.tries=0;kalConnect()}});
function closeKal(){
  const was=KS.on,w=KS.ws;clearInterval(KS.hb);clearInterval(KS.iv);clearInterval(KS.lockT);
  Object.assign(KS,{ws:null,on:false,room:null,you:null,ph:null,ended:false,tries:0,ops:[]});
  if(w){try{w.send(JSON.stringify({t:'kal:leave'}))}catch(e){}try{w.close()}catch(e){}}
  if(KS.wake){try{KS.wake.release()}catch(e){}KS.wake=null}
  if(was){$('#lobby').classList.remove('on');$('#kal').classList.remove('on');$('#kOver').classList.remove('on');$('#menu').classList.add('on')}
}
// ekran nie może zgasnąć, gdy dziecko tylko patrzy na rysunek
async function kAwake(){try{if(navigator.wakeLock&&$('#kal').classList.contains('on'))KS.wake=await navigator.wakeLock.request('screen')}catch(e){}}

/* ---------- pomocnicze ---------- */
const kPic=x=>`<img src="${esc(x.p)}" alt="">`;
const kP=id=>KS.room&&KS.room.players.find(p=>p.id===id);
const kName=id=>{const p=kP(id);return p?p.name:'Ktoś'};
const kMine=()=>KS.ph&&KS.ph.drawer===KS.you;
const kPts=n=>n+(n===1?' punkt':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?' punkty':' punktów');
function kNote(t,ms){const e=$('#kNote');e.textContent=t;e.classList.add('on');clearTimeout(kNote.t);kNote.t=setTimeout(()=>e.classList.remove('on'),ms||1500)}
function kOver(html){const o=$('#kOver');o.innerHTML=html?`<div class="kbox">${html}</div>`:'';o.classList.toggle('on',!!html);o.scrollTop=0}
function kPlayers(){
  const r=KS.room,ph=KS.ph;if(!r)return;const done=ph&&ph.phase!=='pick'?ph.done:[];
  const n=r.players.length;$('#kPl').style.gridTemplateColumns=`repeat(${n>4?3:n},minmax(0,1fr))`;
  $('#kPl').innerHTML=r.players.map(p=>`<span class="mp${ph&&p.id===ph.drawer?' turn':''}${done.includes(p.id)?' done':''}${p.on?'':' off'}">${avImg(p.av)}<span>${done.includes(p.id)?'✓ ':''}${p.id===KS.you?'Ty':esc(p.name)}</span><b>${p.score}</b></span>`).join('');
}
function kScores(sc){if(KS.room&&sc)KS.room.players.forEach(p=>{if(sc[p.id]!=null)p.score=sc[p.id]})}
function renderKalLobby(){
  const r=KS.room;if(!r)return;const host=r.host===KS.you;
  $('#lMaps').style.display='none';$('#lCode').textContent=r.code;
  $('#lSub').textContent=`Kalambury · zgadywanie ${r.guess==='obrazki'?'obrazkami':'pisaniem'} · każdy rysuje ${r.laps===1?'raz':r.laps+' razy'} · podaj znajomym kod albo link`;
  $('#lPl').innerHTML=r.players.map(p=>`<div class="lp">${avImg(p.av)}<span>${esc(p.name)}${p.id===KS.you?' (Ty)':''}</span>${wiekEt(p,p.id===KS.you)}${p.id===r.host?'<i>gospodarz</i>':''}</div>`).join('')+wiekPrz(r,r.host===KS.you,'Maluchy wybierają z 4 obrazków, dorośli z 12');
  $('#lStart').style.display=host?'':'none';$('#lStart').disabled=r.players.length<2;
  $('#lMsg').textContent=host?(r.players.length<2?'Czekasz na znajomych… (2–6 graczy)':'Wszyscy gotowi? Kliknij Start.'):'Czekamy, aż gospodarz rozpocznie grę…';
}

/* ---------- tablica ---------- */
const kCv=$('#kCv'),kCtx=kCv.getContext('2d');let kS=1;
function kFit(){
  if(!$('#kal').classList.contains('on'))return;
  const b=$('#kBoard'),s=Math.floor(Math.min(b.clientWidth-6,b.clientHeight-6));if(s<40)return;
  const d=Math.min(3,window.devicePixelRatio||1);kCv.style.width=kCv.style.height=s+'px';
  if(kCv.width!==Math.round(s*d)){kCv.width=kCv.height=Math.round(s*d);kS=kCv.width/1000;kDraw()}
}
function kLine(ctx,op,from,sc){ // rysuje kreskę od punktu nr "from"
  const p=op.p;ctx.strokeStyle=ctx.fillStyle=KCOL[op.c];ctx.lineWidth=KW[op.w]*(op.c===KERASER?1.9:1)*sc;ctx.lineCap=ctx.lineJoin='round';
  if(p.length===2){ctx.beginPath();ctx.arc(p[0]*sc,p[1]*sc,ctx.lineWidth/2,0,7);ctx.fill();return}
  const i=Math.max(0,from-1)*2;ctx.beginPath();ctx.moveTo(p[i]*sc,p[i+1]*sc);
  for(let k=i+2;k<p.length;k+=2)ctx.lineTo(p[k]*sc,p[k+1]*sc);
  ctx.stroke();
}
function kPaint(ctx,size){ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);KS.ops.forEach(o=>kLine(ctx,o,0,size/1000))}
const kDraw=()=>kPaint(kCtx,kCv.width);
const kAdd=pts=>{const o=KS.ops[KS.ops.length-1];if(!o)return;const n=o.p.length/2;o.p.push(...pts);kLine(kCtx,o,n,kS)};
let kPid=null,kBuf=[],kTm=0;
const kFlush=()=>{clearTimeout(kTm);kTm=0;if(kBuf.length){ksend({t:'kal:p',p:kBuf});kBuf=[]}};
const kXY=e=>{const r=kCv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top].map(v=>Math.max(0,Math.min(1000,Math.round(v/r.width*1000))))};
kCv.addEventListener('pointerdown',e=>{
  if(kPid!==null||!kMine()||KS.ph.phase!=='draw'||e.button>0)return;e.preventDefault();
  kPid=e.pointerId;try{kCv.setPointerCapture(kPid)}catch(_){}
  const [x,y]=kXY(e),o={...KS.tool,p:[x,y]};KS.ops.push(o);kLine(kCtx,o,0,kS);ksend({t:'kal:s',c:o.c,w:o.w,x,y});
});
kCv.addEventListener('pointermove',e=>{
  if(e.pointerId!==kPid)return;const o=KS.ops[KS.ops.length-1];if(!o)return;
  const pts=[];let lx=o.p[o.p.length-2],ly=o.p[o.p.length-1];
  const ev=e.getCoalescedEvents?e.getCoalescedEvents():[];
  (ev.length?ev:[e]).forEach(q=>{const [x,y]=kXY(q);if(Math.hypot(x-lx,y-ly)>=4){pts.push(x,y);lx=x;ly=y}});
  if(!pts.length)return;kAdd(pts);kBuf.push(...pts);
  if(kBuf.length>=300)kFlush();else if(!kTm)kTm=setTimeout(kFlush,45);
});
const kUp=e=>{if(e.pointerId===kPid){kPid=null;kFlush()}};
kCv.addEventListener('pointerup',kUp);kCv.addEventListener('pointercancel',kUp);
kCv.addEventListener('contextmenu',e=>e.preventDefault());
// klawiatura telefonu zabiera pół ekranu, więc dopasowujemy tablicę do reszty
function kView(){
  const el=$('#kal'),v=window.visualViewport;if(!el.classList.contains('on'))return;
  if(v){el.style.height=v.height+'px';el.style.top=v.offsetTop+'px';el.style.bottom='auto'}
  el.classList.toggle('low',(v?v.height:innerHeight)<480&&innerWidth<innerHeight*1.6);requestAnimationFrame(kFit);
}
addEventListener('resize',kView);if(window.visualViewport){visualViewport.addEventListener('resize',kView);visualViewport.addEventListener('scroll',kView)}
if(window.ResizeObserver)new ResizeObserver(kFit).observe($('#kBoard'));

/* ---------- dolny panel ---------- */
const KI={g:'<path d="M8 20l-5-5L14 4l7 7-9 9zM9 9l7 7M8 20h12"/>',u:'<path d="M8 5L4 9l4 4M4 9h10a6 6 0 010 12h-3"/>',x:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'};
const kIco=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KI[k]}</svg>`;
function kTools(){
  const t=KS.tool,er=t.c===KERASER;
  $('#kDock').innerHTML=`<div class="kcol">${KNAMES.map((n,i)=>`<button type="button" data-c="${i}" class="${i===t.c?'on':''}" aria-label="${n}"><i style="background:${KCOL[i]}"></i></button>`).join('')}</div>
  <div class="ktool">${[['Cienka kreska',8],['Średnia kreska',16],['Gruba kreska',27]].map(([n,s],i)=>`<button type="button" data-w="${i}" class="${i===t.w?'on':''}" aria-label="${n}"><u style="width:${s}px;height:${s}px"></u></button>`).join('')}
  <button type="button" data-a="g" class="${er?'on':''}">${kIco('g')}Gumka</button><button type="button" data-a="u">${kIco('u')}Cofnij</button><button type="button" data-a="x">${kIco("x")}Czyść</button></div>`;
}
let kLast=0;
$('#kDock').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!KS.ph)return;const d=b.dataset;
  if(d.k!=null){ksend({t:'kal:guess',k:+d.k});return}
  if(d.c!=null){KS.tool.c=kLast=+d.c;kTools()}
  else if(d.w!=null){KS.tool.w=+d.w;kTools()}
  else if(d.a==='g'){KS.tool.c=KS.tool.c===KERASER?kLast:KERASER;kTools()}
  else if(d.a==='u'){KS.ops.pop();kDraw();ksend({t:'kal:u'})}
  else if(d.a==='x'){KS.ops=[];kDraw();ksend({t:'kal:x'})}
});
$('#kDock').addEventListener('submit',e=>{e.preventDefault();const i=$('#kIn');const g=i.value.trim();if(g)ksend({t:'kal:guess',g});i.focus()});
function kMask(mask){$('#kMask').innerHTML=(mask||[]).map(w=>`<div>${[...w].map(c=>c==='_'?'<b></b>':`<b class="is">${esc(c)}</b>`).join('')}</div>`).join('');requestAnimationFrame(kFit)}
function kGuessUi(){
  const ph=KS.ph,d=$('#kDock');
  if(ph.word)d.innerHTML=`<div class="kwin">${kPic(ph.word)}<span>Brawo! To ${esc(ph.word.w)}</span></div>`;
  else if(ph.opts)d.innerHTML=`<p class="kask">${KASK}</p><div class="kopt n${ph.opts.length}">${ph.opts.map((o,k)=>`<button type="button" data-k="${k}" aria-label="${esc(o.w)}">${kPic(o)}</button>`).join('')}</div>`;
  else d.innerHTML='<form class="kform"><input id="kIn" maxlength="40" placeholder="Co to jest?" aria-label="Twoja odpowiedź" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"><button class="kgo">Zgaduję</button></form>';
}

// kara za złą odpowiedź: do końca odliczania nie da się zgadywać
function kLock(ms){
  clearInterval(KS.lockT);const end=performance.now()+ms;
  const tick=()=>{
    const s=Math.ceil((end-performance.now())/1000),o=$('#kDock .kopt'),f=$('#kDock .kform'),on=s>0;
    if(o){o.classList.toggle('lock',on);$('#kDock .kask').innerHTML=on?`Odblokuje się za <b>${s} s</b>`:KASK}
    if(f){f.classList.toggle('lock',on);$('#kIn').readOnly=on;$('#kIn').placeholder=on?'Chwila przerwy…':'Co to jest?';const b=f.querySelector('.kgo');b.disabled=on;b.textContent=on?s+' s':'Zgaduję'}
    if(!on||(!o&&!f))clearInterval(KS.lockT);
  };
  KS.lockT=setInterval(tick,200);tick();
}

/* ---------- przebieg gry ---------- */
function kClock(m){
  KS.end=performance.now()+m.left;clearInterval(KS.iv);let was=-1;
  const bar=$('#kBar');bar.style.transition='none';bar.style.width=100*m.left/m.total+'%';void bar.offsetWidth;bar.style.transition=`width ${m.left}ms linear`;bar.style.width='0';
  const tick=()=>{const s=Math.max(0,Math.ceil((KS.end-performance.now())/1000));if(s===was)return;was=s;
    $('#kTime').textContent=m.phase==='show'?'':fmt(s);$('#kTime').classList.toggle('hot',m.phase==='draw'&&s<=10);
    if(m.phase==='draw'&&s<=5&&s>0)sTick();if($('#kSec'))$('#kSec').textContent=s};
  tick();KS.iv=setInterval(tick,200);
}
function kPhase(m){
  const fresh=!KS.ph||KS.ph.i!==m.i||KS.ph.phase!==m.phase;
  KS.ph=m;KS.ended=false;m.done=m.done||[];kScores(m.scores);clearInterval(KS.lockT);
  ['#menu','#lobby','#game'].forEach(s=>$(s).classList.remove('on'));$('#modal').classList.remove('on');
  if(!$('#kal').classList.contains('on')){$('#kal').classList.add('on');kAwake()}
  const mine=kMine(),who=kP(m.drawer);
  $('#kRound').textContent=m.i+'/'+m.n;
  $('#kTitle').innerHTML=mine&&m.word?`${kPic(m.word)}<span>${esc(m.word.w)}</span>`:`<span>${mine?'Twoja kolej':esc(kName(m.drawer))+' rysuje'}</span>`;
  kPlayers();
  if(m.phase==='pick'){
    KS.ops=[];kPid=null;kBuf=[];KS.tool={c:0,w:1};kLast=0;kMask();$('#kDock').innerHTML='';if(document.activeElement)document.activeElement.blur();
    if(mine){kOver(`<h2>Teraz rysujesz Ty!</h2><p>Stuknij, co narysujesz. Za <b id="kSec"></b> s wylosuję za Ciebie.</p><div class="kpick">${m.choices.map((c,k)=>`<button type="button" data-p="${k}">${kPic(c)}<span>${esc(c.w)}</span></button>`).join('')}</div>`);if(fresh)snd([523,659,784],.1)}
    else kOver(`<div class="kwho">${avImg(who?who.av:-1)}</div><h2>${esc(kName(m.drawer))} wybiera hasło</h2><p>Za chwilę zaczniesz zgadywać!</p>`);
  }else if(m.phase==='draw'){
    KS.ops=m.ops||[];kOver('');kCv.classList.toggle('me',mine);
    if(mine)kTools();else kGuessUi();
    if(m.lock>400)kLock(m.lock);
    kMask(!mine&&!m.word?m.mask:null);kView();kDraw();
    if(fresh){snd([440,660],.08);kNote(!mine?'Zgaduj!':KS.room.guess==='obrazki'?'Rysuj jak najdokładniej!':'Rysuj! Bez liter i cyfr',2400)}
  }else{
    KS.ops=m.ops||KS.ops;kPid=null;kBuf=[];if(document.activeElement)document.activeElement.blur();
    const g=m.gains||{},lost=m.lost||{},rows=KS.room.players.slice().sort((a,b)=>(g[b.id]||0)-(g[a.id]||0));
    const why=p=>p.id===m.drawer?'za rysunek':m.done.includes(p.id)?['pierwsza odpowiedź','druga odpowiedź'][m.done.indexOf(p.id)]||'dobra odpowiedź':lost[p.id]?'nie udało się zgadnąć':'tym razem bez punktów';
    const pud=p=>lost[p.id]?`, za pudła −${lost[p.id]}`:'';
    kOver(`<p>Hasło</p><h2>${esc(m.word.w)}</h2><div class="kduo"><canvas id="kCopy" width="480" height="480"></canvas>${kPic(m.word)}</div>
     <div class="krows">${rows.map(p=>`<div class="krow${p.id===KS.you?' me':''}">${avImg(p.av)}<span>${esc(p.name)}<small>${why(p)}${pud(p)}</small></span><b>${g[p.id]>0?'+'+g[p.id]:g[p.id]<0?'−'+-g[p.id]:'0'}</b></div>`).join('')}</div>
     <p>${m.next?(m.next===KS.you?'Zaraz rysujesz Ty!':'Teraz rysuje: '+esc(kName(m.next))):'To już koniec. Liczymy punkty!'}</p>`);
    kPaint($('#kCopy').getContext('2d'),480);
    if(fresh){if(g[KS.you]>0)sDing();else sBonk()}
  }
  kClock(m);
}
$('#kOver').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.p!=null)ksend({t:'kal:pick',k:+b.dataset.p});
  else if(b.id==='kAgain'){KS.ended=false;kOver('');$('#kal').classList.remove('on');if(KS.room){$('#lobby').classList.add('on');renderKalLobby()}}
  else if(b.id==='kMenu')closeKal();
});
function kEnd(m){
  KS.ended=true;KS.ph=null;clearInterval(KS.iv);$('#kBar').style.transition='none';$('#kBar').style.width='0';$('#kTime').textContent='';
  const ja=(m.rank||[]).find(p=>p.id===KS.you);if(ja&&ja.score){STATS.kalPts+=ja.score;commit()} // do rankingu idzie wynik całej gry
  const rk=m.rank||[],top=rk.length?rk[0].score:0,win=rk.filter(p=>p.score===top),mine=win.some(p=>p.id===KS.you);
  const pod=[1,0,2].filter(i=>rk[i]&&!m.aborted).map(i=>`<div class="p${i+1}">${avImg(rk[i].av)}<span>${esc(rk[i].name)}</span><i>${i+1}<small>${kPts(rk[i].score)}</small></i></div>`).join('');
  const rest=rk.slice(m.aborted?0:3).map((p,i)=>`<div class="krow${p.id===KS.you?' me':''}">${avImg(p.av)}<span>${m.aborted?'':i+4+'. '}${esc(p.name)}</span><b>${p.score}</b></div>`).join('');
  kOver(`<h2>${m.aborted?'Gra przerwana':win.length>1?'Remis!':'Wygrywa '+esc(win[0].name)+'!'}</h2>${m.aborted?'<p>Zostało za mało graczy.</p>':''}
   ${pod?`<div class="kpod">${pod}</div>`:''}${rest?`<div class="krows">${rest}</div>`:''}
   <div class="kbtn"><button type="button" class="kgo" id="kAgain">Gramy jeszcze raz</button><button type="button" class="g" id="kMenu">Menu</button></div>`);
  if(!m.aborted){sWin();if(mine)confetti(36)}
}
function kalMsg(m){
  const ph=KS.ph;
  switch(m.t){
    case 'kal:room':
      KS.room=m;KS.you=m.you;KS.code=m.code;KS.tries=0;
      if(m.state==='play')kPlayers();
      else if(!KS.ended){$('#kal').classList.remove('on');$('#lobby').classList.add('on');renderKalLobby()}
      break;
    case 'err':modal('Kalambury',`<p>${esc(m.msg)}</p>`);if(!KS.room||m.gone)closeKal();break;
    case 'kal:phase':kPhase(m);break;
    case 'kal:hint':if(ph&&!ph.word){ph.mask=m.mask;kMask(m.mask);kNote('Podpowiedź: pierwsza litera',2200);snd([784],.1)}break;
    case 'kal:got':
      if(!ph)break;ph.done.push(m.id);kScores(m.scores);
      if(m.id===KS.you){ph.word=m.word;kMask();kGuessUi();if(document.activeElement)document.activeElement.blur();sDing();confetti(14);kNote(`Brawo! ${kPts(m.gain)}`,2000)}
      else{kNote(`${kName(m.id)} już wie!`);snd([660,880],.08)}
      kPlayers();break;
    case 'kal:miss':{
      sBonk();const d=$('#kDock');d.classList.remove('kshake');void d.offsetWidth;d.classList.add('kshake');
      if(m.near){kNote('Blisko! Próbuj dalej',1400);break}
      const b=d.querySelector(`.kopt [data-k="${m.k}"]`),i=$('#kIn');if(b)b.classList.add('no');if(i)i.value='';
      kNote(m.loss?'To nie to! Minus 1 punkt':'To nie to!',2200);kLock(m.lock);break}
    case 'kal:pts':kScores(m.scores);kPlayers();break;
    case 'kal:s':{const o={c:m.c,w:m.w,p:[m.x,m.y]};KS.ops.push(o);kLine(kCtx,o,0,kS);break}
    case 'kal:p':kAdd(m.p);break;
    case 'kal:u':KS.ops.pop();kDraw();break;
    case 'kal:x':KS.ops=[];kDraw();break;
    case 'kal:end':kEnd(m);break;
  }
}
$('#kHome').onclick=()=>{if(KS.ended||!KS.room||confirm('Wyjść z gry? Stracisz punkty.'))closeKal()};

/* okno startowe: ikona palety w górnym pasku albo link z zaproszeniem */
document.body.insertAdjacentHTML('beforeend',`<div id="kw"><div class="kcard" role="dialog" aria-labelledby="kwT"><button type="button" class="kx" id="kwX" aria-label="Zamknij">×</button>
 <h2 class="ku" id="kwT">Kalambury</h2><p>Jedna osoba rysuje, reszta zgaduje. 2–6 graczy, 60 sekund na rysunek. Zła odpowiedź: minus punkt i 5 sekund przerwy.</p>
 <input id="kwName" maxlength="14" placeholder="Twoje imię" aria-label="Twoje imię" autocomplete="off">
 <div id="kwMake"><div class="kl">Jak zgadujecie?</div><div class="kset" data-o="g"><button type="button" data-v="obrazki">Obrazkami</button><button type="button" data-v="pisanie">Pisaniem</button></div>
 <div class="kl">Ile razy każdy rysuje?</div><div class="kset" data-o="n"><button type="button" data-v="1">1</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button></div>
 <button type="button" class="kgo" id="kwNew">Utwórz pokój</button><div class="kor">albo dołącz do znajomych</div></div>
 <div class="kj"><input id="kwCode" maxlength="4" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" autocapitalize="characters"><button type="button" id="kwJoin" disabled>Dołącz</button></div>
</div></div>`);
const KO=Object.assign({g:'obrazki',n:2},lsGet('wypatrz.kal',{}));
function kwUi(){document.querySelectorAll('#kw .kset').forEach(b=>[...b.children].forEach(x=>x.classList.toggle('on',x.dataset.v===String(KO[b.dataset.o]))))}
function openKw(code){
  const n=$('#n1');$('#kwName').value=n.value;$('#kwName').readOnly=n.readOnly;$('#kwCode').value=code||'';$('#kwJoin').disabled=!code;
  $('#kwMake').style.display=code?'none':'';kwUi();$('#kw').classList.add('on');
}
const kwClose=()=>$('#kw').classList.remove('on');
document.querySelectorAll('#kw .kset button').forEach(b=>b.onclick=()=>{const o=b.parentNode.dataset.o;KO[o]=o==='n'?+b.dataset.v:b.dataset.v;lsSet('wypatrz.kal',KO);kwUi()});
$('#nKal').onclick=()=>openKw('');
$('#kwX').onclick=kwClose;$('#kw').addEventListener('click',e=>{if(e.target.id==='kw')kwClose()});
$('#kwName').oninput=()=>{if(!$('#n1').readOnly){$('#n1').value=$('#kwName').value;syncAva()}};
$('#kwCode').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');$('#kwJoin').disabled=e.target.value.length!==4};
$('#kwNew').onclick=()=>{kwClose();kalStart('')};
$('#kwJoin').onclick=()=>{const c=$('#kwCode').value;if(c.length===4){kwClose();kalStart(c)}};
if(window.__kal)openKw(window.__kal);

document.addEventListener('wiek',e=>ksend(e.detail));
