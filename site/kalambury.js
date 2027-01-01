'use strict';
/* ---------- KALAMBURY online ----------
   Serwer (server/kalambury.js) pilnuje hasła, czasu i punktów. Tu są tylko ekrany i rysowanie.
   Korzysta z funkcji z index.html: $, esc, modal, avImg, wsUrl, dźwięki, confetti. */
const KS={ws:null,on:false,room:null,you:null,key:'',code:'',hb:0,ph:null,ended:false,tries:0,end:0,ops:[],gal:[],tool:{n:'k',c:0,w:1,b:0,u:0,s:24},lockT:0};
const KASK='Co to jest? Stuknij obrazek!';
const KNAMES=['Granatowy','Czerwony','Pomarańczowy','Żółty','Zielony','Niebieski','Fioletowy','Różowy','Brązowy','Biały','Cielisty','Limonkowy','Turkusowy','Błękitny','Liliowy','Bordowy','Ciemnozielony','Szary','Jasnoróżowy','Ciemnobrązowy'],KRZAD=[0,5,1,6,2,7,3,8,4,9,10,15,11,16,12,17,13,18,14,19];
/* silnik rysowania jest wspólny ze „Śmiesznym stworkiem” (stworek-rys.js), tylko kartka jest kwadratowa: 1000 × 1000 */
let kRy=null;const kR=()=>kRy||(kRy=window.zrobRys(1000,1000,[11,25,54]));
/* głos: nagrania z audio/kal. Hasła mają numer obrazka i czytamy je dopiero po turze, żeby nikt w pokoju nie usłyszał odpowiedzi */
const kBu={};let kKo=0,kZr=null;
const kNagr=n=>kBu[n]||(kBu[n]=fetch('audio/kal/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,zl)=>new AudioContext().decodeAudioData(b,ok,zl))).catch(e=>{delete kBu[n];throw e}));
const kCicho=()=>{kKo++;if(kZr)try{kZr.stop()}catch(e){}kZr=null};
async function kMow(...l){kCicho();if(muted)return;const ja=kKo,A=new AudioContext();if(A.state!=='running')try{A.resume().catch(()=>{})}catch(e){}
  for(const b of l.map(n=>kNagr(n).catch(()=>null))){const d=await b;if(ja!==kKo||muted)return;if(!d)continue;const s=A.createBufferSource();s.buffer=d;s.connect(A.destination);kZr=s;await new Promise(ok=>{s.onended=ok;s.start();setTimeout(ok,d.duration*1000+400)});if(ja!==kKo)return}}
const kNr=w=>(/(\d+)\.webp/.exec(w.p)||[])[1];
const ksend=o=>{try{if(KS.ws&&KS.ws.readyState===1)KS.ws.send(JSON.stringify(o))}catch(e){}};

document.body.insertAdjacentHTML('beforeend',`<section id="kal" class="screen">
 <div class="kh"><button type="button" id="kHome"></button><div id="kTitle"></div><span id="kRound"></span><span id="kTime"></span></div>
 <div class="kbar"><i id="kBar"></i></div>
 <div class="mpl" id="kPl"></div>
 <div id="kArea"><div id="kBoard"><canvas id="kCv" width="1000" height="1000"></canvas><div id="kNote" role="status"></div></div><div id="kSide"><div id="kMask"></div><div id="kDock"></div></div></div>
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
  Object.assign(KS,{ws:null,on:false,room:null,you:null,ph:null,ended:false,tries:0,ops:[],gal:[]});kCicho();
  if(w){try{w.send(JSON.stringify({t:'kal:leave'}))}catch(e){}try{w.close()}catch(e){}}
  if(KS.wake){try{KS.wake.release()}catch(e){}KS.wake=null}
  if(was){$('#lobby').classList.remove('on','kalL');$('#kal').classList.remove('on');$('#kOver').classList.remove('on');$('#menu').classList.add('on')}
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
  const n=r.players.length;$('#kPl').classList.toggle('duzo',n>3);$('#kPl').classList.toggle('tlok',n>4);$('#kPl').style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
  $('#kPl').innerHTML=r.players.map(p=>`<span class="mp${p.id===KS.you?' ja':''}${ph&&p.id===ph.drawer?' turn':''}${done.includes(p.id)?' done':''}${p.on?'':' off'}">${avImg(p.av)}<span>${done.includes(p.id)?'✓ ':''}${p.id===KS.you?'Ty':esc(p.name)}</span><b>${p.score}</b></span>`).join('');
}
/* długie słowo na wąskim telefonie: zmniejszamy litery, aż się zmieści */
function kTyt(){const e=$('#kTitle'),s=e.lastElementChild;e.style.fontSize='';if(!s)return;let f=parseFloat(getComputedStyle(e).fontSize);while(f>10&&s.scrollWidth>s.clientWidth+1)e.style.fontSize=--f+'px'}
function kScores(sc){if(KS.room&&sc)KS.room.players.forEach(p=>{if(sc[p.id]!=null)p.score=sc[p.id]})}
function renderKalLobby(){
  const r=KS.room;if(!r)return;const host=r.host===KS.you;$('#lobby').classList.add('kalL');
  $('#lMaps').style.display='none';$('#lCode').textContent=r.code;
  $('#lSub').textContent=`Kalambury. Zgadujecie ${r.guess==='obrazki'?'obrazkami':'pisaniem'}, każdy rysuje ${r.laps===1?'raz':r.laps+' razy'}.`;
  $('#lPl').innerHTML=r.players.map(p=>`<div class="lp">${avImg(p.av)}<span>${esc(p.name)}${p.id===KS.you?' (Ty)':''}</span>${wiekEt(p,p.id===KS.you)}${p.id===r.host?'<i>gospodarz</i>':''}</div>`).join('')+wiekPrz(r,r.host===KS.you,'Maluchy wybierają z 4 obrazków, dorośli z 12');
  $('#lStart').style.display=host?'':'none';$('#lStart').disabled=r.players.length<2;
  $('#lMsg').textContent=host?(r.players.length<2?'Czekasz na znajomych… (2–6 graczy)':'Wszyscy gotowi? Kliknij Start.'):'Czekamy, aż gospodarz rozpocznie grę…';
}

/* ---------- tablica ---------- */
const kCv=$('#kCv'),kCtx=kCv.getContext('2d',{willReadFrequently:true});let kSn=[]; // kSn – stan kartki po ostatnich wiaderkach, żeby „cofnij” nie wylewało wszystkiego od nowa
function kFit(){
  if(!$('#kal').classList.contains('on'))return;
  const b=$('#kBoard'),s=Math.floor(Math.min(b.clientWidth,b.clientHeight)-8);if(s>40)kCv.style.width=kCv.style.height=s+'px';
}
function kRuch(o){kR().ruch(kCtx,o,-1);if(o.t==='w'){const c=kR().plotno(1000,1000);c.getContext('2d').drawImage(kCv,0,0);kSn.push({n:KS.ops.indexOf(o)+1,c});if(kSn.length>4)kSn.shift()}}
function kDraw(){ // cała kartka od nowa, od najbliższego zapamiętanego stanu
  kSn=kSn.filter(s=>s.n<=KS.ops.length);const s=kSn[kSn.length-1];kCtx.clearRect(0,0,1000,1000);if(s)kCtx.drawImage(s.c,0,0);KS.ops.slice(s?s.n:0).forEach(kRuch);
}
const kZacznij=ops=>{kSn=[];KS.ops=ops;kDraw()};
function kPaint(ctx,size){ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,size,size);ctx.imageSmoothingQuality='high';ctx.drawImage(kCv,0,0,size,size)}
const kAdd=pts=>{const o=KS.ops[KS.ops.length-1];if(!o||!o.p)return;const n=o.p.length/2;o.p.push(...pts);kR().kreska(kCtx,o,n)};
let kPid=null,kBuf=[],kTm=0,kSt=null; // kSt – kształt, który dziecko właśnie ustawia, i kartka pod nim
const kStRys=()=>{kCtx.clearRect(0,0,1000,1000);kCtx.drawImage(kSt.q,0,0);kR().stempel(kCtx,kSt.o)},kStZdejmij=()=>{if(kSt){kCtx.clearRect(0,0,1000,1000);kCtx.drawImage(kSt.q,0,0);kSt=null}};
const kFlush=()=>{clearTimeout(kTm);kTm=0;if(kBuf.length){ksend({t:'kal:p',p:kBuf});kBuf=[]}};
const kXY=e=>{const r=kCv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top].map(v=>Math.max(0,Math.min(1000,Math.round(v/r.width*1000))))};
kCv.addEventListener('pointerdown',e=>{
  if(kPid!==null||!kMine()||KS.ph.phase!=='draw'||e.button>0)return;e.preventDefault();
  kPid=e.pointerId;try{kCv.setPointerCapture(kPid)}catch(_){}
  const [x,y]=kXY(e),T=KS.tool;
  if(T.n==='w'){kPid=null;const o={t:'w',c:T.c,u:T.u,x,y};KS.ops.push(o);kRuch(o);snd([392,523],.05);ksend({t:'kal:w',c:o.c,u:o.u,x,y});return}
  if(T.n==='s'){ // kształt jedzie pod palcem i zostaje, gdy dziecko podniesie palec
    const q=kR().plotno(1000,1000);q.getContext('2d').drawImage(kCv,0,0);kSt={o:{t:'s',n:T.s,c:T.c,g:T.w,x,y,r:0},q};kStRys();return}
  const o=T.n==='g'?{t:'g',g:T.w,p:[x,y]}:{t:'k',c:T.c,b:T.b,g:T.w,z:Math.floor(Math.random()*9999),p:[x,y]};
  KS.ops.push(o);kRuch(o);ksend(T.n==='g'?{t:'kal:s',e:1,w:o.g,x,y}:{t:'kal:s',c:o.c,b:o.b,w:o.g,z:o.z,x,y});
});
kCv.addEventListener('pointermove',e=>{
  if(e.pointerId!==kPid)return;if(kSt){const [x,y]=kXY(e);kSt.o.x=x;kSt.o.y=y;kStRys();return}const o=KS.ops[KS.ops.length-1];if(!o)return;
  const pts=[];let lx=o.p[o.p.length-2],ly=o.p[o.p.length-1];
  const ev=e.getCoalescedEvents?e.getCoalescedEvents():[];
  (ev.length?ev:[e]).forEach(q=>{const [x,y]=kXY(q);if(Math.hypot(x-lx,y-ly)>=4){pts.push(x,y);lx=x;ly=y}});
  if(!pts.length)return;kAdd(pts);kBuf.push(...pts);
  if(kBuf.length>=300)kFlush();else if(!kTm)kTm=setTimeout(kFlush,45);
});
const kUp=e=>{if(e.pointerId!==kPid)return;kPid=null;if(!kSt)return kFlush();const o=kSt.o;if(e.type!=='pointerup')return kStZdejmij();kSt=null;KS.ops.push(o);snd([523,784],.05);ksend({t:'kal:z',n:o.n,c:o.c,g:o.g,x:o.x,y:o.y})};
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
const kSvg=(w,d)=>`<svg viewBox="0 0 ${w} ${w}" fill="none" stroke="#0b1a4a" stroke-width="${w/18}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const KI={s:kSvg(24,'<circle cx="8" cy="7.500" r="5" fill="#ff8fc4"/><path d="M13 12.500h8.500V21H13z" fill="#35a4ff"/><path d="M6.500 14l4.500 7.500H2z" fill="#ffd21f"/>'),
 k:kSvg(36,'<path d="M8 28l2-8L24 6l6 6-14 14z" fill="#ffd21f"/><path d="M21 9l6 6M10 20l6 6"/><path d="M8 28l3.500-1L9 24.500z" fill="#0b1a4a"/>'),
 w:kSvg(36,'<path d="M7 17L18 6l11 11-10 10c-1.500 1.500-3.500 1.500-5 0l-7-7c-1-1-1-2 0-3z" fill="#35a4ff"/><path d="M7.500 17h20M14 10L10 5"/><path d="M31 21c2 3 3 4.500 3 6a3 3 0 0 1-6 0c0-1.500 1-3 3-6z" fill="#35a4ff"/>'),
 g:kSvg(36,'<path d="M6 22L20 7l10 9-13 14h-6l-5-5c-1-1-1-2 0-3z" fill="#ff8fc4"/><path d="M13 14.500l10 9.500M17 30h13"/>'),
 u:kSvg(36,'<path d="M13 8L6 15l7 7" /><path d="M7 15h14a8 8 0 0 1 0 16h-5"/>').replace('stroke-width="2"','stroke-width="3.600"'),
 x:kSvg(36,'<path d="M9 11h18l-1.600 18a3 3 0 0 1-3 2.700h-8.800a3 3 0 0 1-3-2.700z" fill="#ffd9dd"/><path d="M6 11h24M14 11V7h8v4M15 17v9M21 17v9"/>')};
const KNZ={k:'Pisak',w:'Wiaderko',s:'Kształty',g:'Gumka',u:'Cofnij',x:'Czysta kartka'};
function kTools(){const d=$('#kDock');
  if(!d.querySelector('.ktn'))d.innerHTML=`<div class="ktn">${Object.keys(KNZ).map(n=>`<button type="button" data-n="${n}" aria-label="${KNZ[n]}">${KI[n]}</button>`).join('')}</div><div class="kto"></div>
   <div class="ktk"><div class="kcol">${KRZAD.map(i=>`<button type="button" data-c="${i}" style="--c:${kR().KOL[i]}" aria-label="${KNAMES[i]}"></button>`).join('')}</div><button type="button" class="kgr" data-gr="1" aria-label="Grubość kreski"><i></i></button></div>`;
  const T=KS.tool,o=d.querySelector('.kto'),R=kR(),n=T.n==='g'?3:T.n==='k'?R.PEDZLE.length:8,nowy=o.dataset.n!==T.n;
  d.querySelectorAll('.ktn button').forEach(b=>b.classList.toggle('on',b.dataset.n===T.n));d.querySelectorAll('.kcol button').forEach(b=>b.classList.toggle('on',+b.dataset.c===T.c));
  d.classList.toggle('bezgr',T.n!=='k'&&T.n!=='s');const gi=d.querySelector('.kgr i'),gs=[9,18,32][T.w];gi.style.cssText=`width:${gs}px;height:${gs}px;background:${R.KOL[T.c]}`;
  if(o.dataset.n!==T.n){o.dataset.n=T.n;o.className='kto o'+T.n;o.innerHTML=Array.from({length:n},(_,i)=>`<button type="button" data-o="${i}" aria-label="${T.n==='w'?R.WZORY[i]:T.n==='g'?['Mała','Średnia','Duża'][i]+' gumka':T.n==='s'?window.StwNaklejki.ST[24+i].n:R.PEDZLE[i]}"><canvas width="96" height="84"></canvas></button>`).join('')}
  const ak=T.n==='w'?T.u:T.n==='g'?T.w:T.n==='s'?T.s-24:T.b;
  o.querySelectorAll('canvas').forEach((c,i)=>{const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,96,84);c.parentNode.classList.toggle('on',i===ak);c.parentNode.setAttribute('aria-pressed',i===ak);
    if(T.n==='k'){x.scale(.62,.62);const p=[];for(let j=0;j<=16;j++)p.push(Math.round(30+j*6),Math.round(68+Math.cos(j/16*9.4)*26));R.kreska(x,{t:'k',b:i,c:T.c,g:R.CIENKIE.includes(i)?0:1,z:5,p:i===5?p.slice(0,34):p})}
    else if(T.n==='s'){x.translate(48,42);window.StwNaklejki.stempel(x,24+i,66,R.KOL[T.c],'#fff',9)}
    else if(T.n==='w'){x.save();x.beginPath();x.roundRect(10,9,76,66,18);x.clip();x.translate(8,8);x.scale(.55,.55);R.wzor(x,i,T.c,150,130);x.restore();x.strokeStyle='#0b1a4a';x.lineWidth=5;x.beginPath();x.roundRect(10,9,76,66,18);x.stroke()}
    else{x.fillStyle='#ff8fc4';x.strokeStyle='#0b1a4a';x.lineWidth=5;x.beginPath();x.arc(48,42,[10,18,30][i],0,7);x.fill();x.stroke()}});
  if(nowy){const b=o.querySelector('.on');o.scrollLeft=b?b.offsetLeft-o.clientWidth/2+b.offsetWidth/2:0}
}
/* małe dzieci długo przytrzymują guzik i wtedy telefon nie wysyła zwykłego kliknięcia, dlatego liczy się samo podniesienie palca */
let kDot=null,kOst=-9999;
$('#kDock').addEventListener('pointerdown',e=>{const b=e.target.closest('button');kDot=b?{b,x:e.clientX,y:e.clientY}:null});
$('#kDock').addEventListener('pointercancel',()=>{kDot=null});
$('#kDock').addEventListener('pointerup',e=>{const q=kDot;kDot=null;if(!q||q.b.type==='submit'||!q.b.isConnected||Math.hypot(e.clientX-q.x,e.clientY-q.y)>16)return;kOst=performance.now();kGuzik(q.b)});
$('#kDock').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.type!=='submit'&&performance.now()-kOst>700)kGuzik(b)});
$('#kDock').addEventListener('contextmenu',e=>{if(!e.target.closest('input'))e.preventDefault()});
function kGuzik(b){
  if(!KS.ph)return;const d=b.dataset,T=KS.tool;
  if(d.k!=null){ksend({t:'kal:guess',k:+d.k});return}
  if(!kMine()||KS.ph.phase!=='draw')return;
  if(d.n==='u'){if(kPid===null&&KS.ops.length){KS.ops.pop();kDraw();ksend({t:'kal:u'});snd([440,349],.05)}return}
  if(d.n==='x'){const l=KS.ops[KS.ops.length-1];if(kPid===null&&l&&l.t!=='x'){const o={t:'x'};KS.ops.push(o);kRuch(o);ksend({t:'kal:x'});snd([523,392,262],.05)}return}
  if(d.n)T.n=d.n;else if(d.o!=null){if(T.n==='s')T.s=24+ +d.o;else T[T.n==='w'?'u':T.n==='g'?'w':'b']=+d.o}else if(d.c!=null){T.c=+d.c;if(T.n==='g')T.n='k'}else if(d.gr)T.w=(T.w+1)%3;else return;
  snd([660],.03);kTools();
}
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
    if(m.phase==='draw'&&s===10&&m.left>12000)kMow('dziesiec');if(m.phase==='draw'&&s<=5&&s>0)sTick();if($('#kSec'))$('#kSec').textContent=s};
  tick();KS.iv=setInterval(tick,200);
}
function kPhase(m){
  const fresh=!KS.ph||KS.ph.i!==m.i||KS.ph.phase!==m.phase;
  if(kSt){kStZdejmij();kPid=null} // czas minął, zanim dziecko puściło kształt
  KS.ph=m;KS.ended=false;m.done=m.done||[];kScores(m.scores);clearInterval(KS.lockT);
  ['#menu','#lobby','#game'].forEach(s=>$(s).classList.remove('on'));$('#modal').classList.remove('on');
  if(!$('#kal').classList.contains('on')){$('#kal').classList.add('on');kAwake()}
  const mine=kMine(),who=kP(m.drawer);
  $('#kRound').textContent=m.i+'/'+m.n;
  $('#kal').classList.toggle('mine',mine);$('#kal').dataset.f=m.phase;
  $('#kTitle').innerHTML=mine&&m.word?`${kPic(m.word)}<span>${esc(m.word.w)}</span>`:`${who?avImg(who.av):''}<span>${mine?'Twoja kolej':esc(kName(m.drawer))+' rysuje'}</span>`;
  $('#kTitle').classList.toggle('dl',$('#kTitle').textContent.length>15);kPlayers();kTyt();
  if(m.phase==='pick'){
    kPid=null;kBuf=[];kZacznij([]);KS.tool={n:'k',c:0,w:1,b:0,u:0,s:24};kMask();$('#kDock').innerHTML='';if(document.activeElement)document.activeElement.blur();
    if(mine){kOver(`<h2>Teraz rysujesz Ty!</h2><p>Stuknij obrazek, który narysujesz. <span class="ksec"><b id="kSec"></b> s</span></p><div class="kpick">${m.choices.map((c,k)=>`<button type="button" data-p="${k}">${kPic(c)}<span>${esc(c.w)}</span></button>`).join('')}</div>`);if(fresh){snd([523,659,784],.1);kMow('rysujesz')}}
    else kOver(`<div class="kwho">${avImg(who?who.av:-1)}</div><h2>${esc(kName(m.drawer))} wybiera obrazek</h2><p>Za chwilę zgadujesz!</p>`);
  }else if(m.phase==='draw'){
    kOver('');kCv.classList.toggle('me',mine);kZacznij(m.ops||[]);
    if(mine)kTools();else kGuessUi();
    if(m.lock>400)kLock(m.lock);
    kMask(!mine&&!m.word?m.mask:null);kView();
    if(fresh){snd([440,660],.08);if(!mine&&!m.word)kMow('zgaduj');kNote(!mine?'Zgaduj!':KS.room.guess==='obrazki'?'Rysuj jak najdokładniej!':'Rysuj! Bez liter i cyfr',2400)}
  }else{
    kPid=null;kBuf=[];if(m.ops&&(KS.ops.length!==m.ops.length||!KS.ops.length))kZacznij(m.ops);if(document.activeElement)document.activeElement.blur();
    const g=m.gains||{},lost=m.lost||{},rows=KS.room.players.slice().sort((a,b)=>(g[b.id]||0)-(g[a.id]||0));
    const why=p=>p.id===m.drawer?'za rysunek':m.done.includes(p.id)?['pierwsza odpowiedź','druga odpowiedź'][m.done.indexOf(p.id)]||'dobra odpowiedź':lost[p.id]?'nie udało się zgadnąć':'tym razem bez punktów';
    const pud=p=>lost[p.id]?`, za pudła −${lost[p.id]}`:'';
    const du=esc(m.word.w);kOver(`<h2>${du[0].toUpperCase()+du.slice(1)}</h2><div class="kduo"><figure><canvas id="kCopy" width="480" height="480"></canvas><figcaption>${mine?'Twój rysunek':'Rysunek: '+esc(kName(m.drawer))}</figcaption></figure><figure>${kPic(m.word)}<figcaption>Obrazek</figcaption></figure></div>
     <div class="krows">${rows.map(p=>`<div class="krow${p.id===KS.you?' me':''}">${avImg(p.av)}<span>${esc(p.name)}<small>${why(p)}${pud(p)}</small></span><b>${g[p.id]>0?'+'+g[p.id]:g[p.id]<0?'−'+-g[p.id]:'0'}</b></div>`).join('')}</div>
     <p>${m.next?(m.next===KS.you?'Zaraz rysujesz Ty!':'Teraz rysuje: '+esc(kName(m.next))):'To już koniec. Liczymy punkty!'}</p>`);
    kPaint($('#kCopy').getContext('2d'),480);
    if(!KS.gal.some(x=>x.i===m.i)&&KS.ops.length){const c=kR().plotno(480,480);kPaint(c.getContext('2d'),480);KS.gal.push({i:m.i,w:m.word.w,kto:kName(m.drawer),c})} // do galerii na koniec; rysunki zostają tylko w tym telefonie
    if(fresh){if(g[KS.you]>0)sDing();else sBonk();setTimeout(()=>{if(KS.ph===m)kMow('haslo',kNr(m.word))},500)}
  }
  kClock(m);
}
$('#kOver').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.p!=null)ksend({t:'kal:pick',k:+b.dataset.p});
  else if(b.dataset.g!=null){const x=KS.gal[+b.dataset.g],o=document.createElement('div');o.className='kduz';o.innerHTML=`<div><h2>${esc(x.w)}</h2><p>Rysunek: ${esc(x.kto)}</p><button type="button" aria-label="Zamknij">×</button></div>`;o.firstChild.insertBefore(x.c,o.querySelector('h2'));x.c.className='';o.onclick=()=>{kOver.gal&&kOver.gal();o.remove()};$('#kal').append(o)}
  else if(b.id==='kAgain'){KS.ended=false;KS.gal=[];kOver('');$('#kal').classList.remove('on');if(KS.room){$('#lobby').classList.add('on');renderKalLobby()}}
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
   ${KS.gal.length?`<h3>Wasze rysunki</h3><div class="kgal">${KS.gal.map((x,i)=>`<button type="button" data-g="${i}" aria-label="${esc(x.w)}, rysunek: ${esc(x.kto)}"><span>${esc(x.w)}</span><small>${esc(x.kto)}</small></button>`).join('')}</div>`:''}
   <div class="kbtn"><button type="button" class="kgo" id="kAgain">Gramy jeszcze raz</button><button type="button" class="g" id="kMenu">Menu</button></div>`);
  kOver.gal=()=>document.querySelectorAll('#kOver .kgal button').forEach((b,i)=>{if(KS.gal[i]&&!b.contains(KS.gal[i].c))b.prepend(KS.gal[i].c)});kOver.gal();
  if(!m.aborted){sWin();if(mine)confetti(36);kMow(mine?'wygrana':'koniec')}
}
function kalMsg(m){
  const ph=KS.ph;
  switch(m.t){
    case 'kal:room':
      if(KS.tries)$('#kNote').classList.remove('on');KS.room=m;KS.you=m.you;KS.code=m.code;KS.tries=0;
      if(m.state==='play')kPlayers();
      else if(!KS.ended){$('#kal').classList.remove('on');$('#lobby').classList.add('on');KS.gal=[];renderKalLobby()}
      break;
    case 'err':modal('Kalambury',`<p>${esc(m.msg)}</p>`);if(!KS.room||m.gone)closeKal();break;
    case 'kal:phase':kPhase(m);break;
    case 'kal:hint':if(ph&&!ph.word){ph.mask=m.mask;kMask(m.mask);kNote('Podpowiedź: pierwsza litera',2200);snd([784],.1)}break;
    case 'kal:got':
      if(!ph)break;ph.done.push(m.id);kScores(m.scores);
      if(m.id===KS.you){ph.word=m.word;kMask();kGuessUi();if(document.activeElement)document.activeElement.blur();sDing();confetti(14);kMow('brawo');kNote(`Brawo! ${kPts(m.gain)}`,2000)}
      else{kNote(`${kName(m.id)} już wie!`);snd([660,880],.08)}
      kPlayers();break;
    case 'kal:miss':{
      sBonk();const d=$('#kDock');d.classList.remove('kshake');void d.offsetWidth;d.classList.add('kshake');
      if(m.near){kNote('Blisko! Próbuj dalej',1400);kMow('blisko');break}kMow('zle');
      const b=d.querySelector(`.kopt [data-k="${m.k}"]`),i=$('#kIn');if(b)b.classList.add('no');if(i)i.value='';
      kNote(m.loss?'To nie to! Minus 1 punkt':'To nie to!',2200);kLock(m.lock);break}
    case 'kal:pts':kScores(m.scores);kPlayers();break;
    case 'kal:o':KS.ops.push(m.o);kRuch(m.o);break;
    case 'kal:p':kAdd(m.p);break;
    case 'kal:u':KS.ops.pop();kDraw();break;
    case 'kal:end':kEnd(m);break;
  }
}
Przerwa.guzik($('#kHome'),()=>{if(KS.ended||!KS.room)closeKal();else Przerwa.otworz({net:true,wyjdz:closeKal})});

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
