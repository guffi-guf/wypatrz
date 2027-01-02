'use strict';
/* ---------- MAPA: pięć wysp, a na każdej kilka gier ----------
   Leży nad ekranem Szukaj (#menu). Ma dwa poziomy: archipelag (#mapW) i wnętrze jednej wyspy (#wn).
   Po wyjściu z gry wracamy tam, skąd gra ruszyła: na tę samą wyspę albo do Szukaj.
   WYSPY to jedyny spis: z niego bierze się liczba gier na szyldzie i to, która gra leży na której wyspie.
   Nowa gra = przycisk .mgra w index.html i jeden wpis w `gry`.
   x, y, w: miejsce w pionie (ekran projektu 864 × 1500; na wyższym telefonie wyspa zjeżdża o e i rośnie o d wolnej wysokości), X, Y, W: w poziomie (1600 × 900). */
const WYSPY=[
 {id:'tropiciele',n:'Tropiciele',nazwa:'Wyspa Tropicieli',h:'Znajdź i dopasuj',gry:['mSzukaj','mPary','mSka'],x:262,y:490,e:.05,w:452,d:.20,X:318,Y:322,W:500},
 {id:'lamiglowki',n:'Łamigłówki',nazwa:'Wyspa Łamigłówek',h:'Ułóż i dorysuj',gry:['mTra','mLab','mPol','mDru'],x:598,y:668,e:.27,w:462,d:.19,X:1284,Y:318,W:520},
 {id:'mistrzowie',n:'Mistrzowie',nazwa:'Wyspa Mistrzów',h:'Odpowiadaj i wygrywaj',gry:['mQuiz','mWys','mLin'],x:408,y:934,e:.46,w:560,d:.32,X:800,Y:424,W:520},
 {id:'refleks',n:'Refleks',nazwa:'Wyspa Refleksu',h:'Złap dobry moment',gry:['mKro','mWie','mLaw'],x:254,y:1216,e:.60,w:440,d:.19,X:470,Y:690,W:490},
 {id:'wyglupy',n:'Wygłupy',nazwa:'Wyspa Wygłupów',h:'Bawcie się razem',gry:['mKal','mStw','mMis','mBom'],x:602,y:1346,e:.86,w:450,d:.20,X:1142,Y:694,W:500}];
/* miejsca na wyspie w procentach obrazka: [x, y, szerokość]; p: telefon pionowo (środki polan na ilustracji), s: ekran szeroki (rząd z przodu wyspy).
   Ilustracje mają 3 albo 4 polany; układy na 5 i 6 gier działają bez nowej ilustracji, tylko ciaśniej */
const MIEJSCA={
 3:{p:[[30.8,17.9,48],[71,45.3,49],[33.4,72.3,51]],s:[[18,69,31],[50,77,31],[82,69,31]]},
 4:{p:[[29.2,17,45],[69.3,37,45],[30,57.8,46],[68.5,79.6,47]],s:[[12,68,26],[37.500,77,26],[62.500,70,26],[88,77,26]]},
 5:{p:[[28,16,40],[71,31,40],[28,48,40],[71,65,40],[30,82,40]],s:[[10,68,22],[30,77,22],[50,68,22],[70,77,22],[90,68,22]]},
 6:{p:[[28,16,39],[72,26,39],[28,44,39],[72,54,39],[28,73,39],[72,83,39]],s:[[9,68,19],[25,78,19],[41.500,68,19],[58,78,19],[75,68,19],[91,78,19]]}};
const GRA2W=Object.fromEntries(WYSPY.flatMap(w=>w.gry.map(g=>[g,w])));
const mTel=matchMedia('(max-aspect-ratio:9/10)'),mCicho=matchMedia('(prefers-reduced-motion:reduce)');
const ileGier=n=>n+(n===1?' gra':n<5?' gry':' gier');
let wysp=null,mOst=null,mRuch=0; // otwarta wyspa, ostatnio dotknięty przycisk i numer przejścia
// gra bez wpisu w spisie nie znika: trafia na ostatnią wyspę
document.querySelectorAll('.mgra').forEach(b=>{if(!GRA2W[b.id]){const w=WYSPY[WYSPY.length-1];w.gry.push(b.id);GRA2W[b.id]=w}});
for(const w of WYSPY){
  for(const g of w.gry)$('#wnB').append(document.getElementById(g)); // klawisz Tab idzie w kolejności ze spisu
  const b=document.createElement('button');b.type='button';b.className='m wyspa';b.id='w_'+w.id;
  for(const k of'xyewdXYW')b.style.setProperty('--'+k,w[k]);
  b.setAttribute('aria-label',`${w.nazwa}, ${ileGier(w.gry.length)}. ${w.h}`);
  b.innerHTML=`<img src="img/mapa/wyspy/${w.id}.webp" alt=""><span class="dotyk"></span><span class="szyld"><b>${w.n}</b><i>${w.gry.length}</i></span>`;
  b.onclick=()=>naWyspe(w);w.b=b;$('#mapW').append(b);
}
const mLodz=$('#mapW .lodz');
function lodz(w){ // łódka stoi przy ostatnio odwiedzonej wyspie
  mLodz.hidden=!w;if(!w)return;const p=w.x<432?-1:1,P=w.X<800?-1:1,c={x:w.x+p*w.w*.34,y:w.y+w.w*.36,e:w.e,w:118,X:w.X+P*w.W*.46,Y:w.Y+w.W*.24,W:104};
  if(w.id==='mistrzowie')Object.assign(c,{x:w.x+w.w*.56,y:w.y+w.w*.20,X:w.X-w.W*.02,Y:w.Y+w.W*.50});
  if(w.id==='wyglupy')Object.assign(c,{x:w.x-w.w*.66,y:w.y+w.w*.26});for(const k in c)mLodz.style.setProperty('--'+k,c[k]);
}
lodz(WYSPY.find(w=>w.id===lsGet('wypatrz.wyspa','')));
/* kropkowane szlaki wodne od środkowej wyspy do pozostałych, rysowane pod wyspami */
function szlaki(){
  const M=$('#mapW'),W=M.clientWidth,H=M.clientHeight;if(!W||M.hidden)return;
  const s=w=>[w.b.offsetLeft,w.b.offsetTop+w.b.offsetHeight*.04],o=s(WYSPY[2]),u=parseFloat(getComputedStyle(WYSPY[2].b).width)/(mTel.matches?600:520);
  const d=WYSPY.filter((_,i)=>i!==2).map(w=>{const k=s(w),dx=k[0]-o[0],dy=k[1]-o[1],z=dx*dy>0?.22:-.22;return`M${o[0]} ${o[1]}Q${o[0]+dx/2-dy*z} ${o[1]+dy/2+dx*z} ${k[0]} ${k[1]}`}).join('');
  const f=[[.07,.30],[.93,.40],[.05,.58],[.94,.66],[.50,.985],[.06,.93],[.5,.24]].map(([x,y])=>`M${x*W-34*u} ${y*H}q${20*u} ${6*u} ${32*u} ${-6*u} ${12*u} ${11*u} ${34*u} ${5*u}`).join('');
  $('#mSzl').setAttribute('viewBox',`0 0 ${W} ${H}`);$('#mSzl').innerHTML=`<path d="${d}" stroke-width="${8*u}" stroke-dasharray="${.1*u} ${21*u}"/><path class="fala" d="${f}" stroke-width="${3.6*u}"/>`;
}
new ResizeObserver(szlaki).observe($('#mapW'));
/* wnętrze wyspy: tło i miejsca gier; po obrocie ekranu układa się od nowa, wyspa zostaje otwarta */
const tlo=w=>`img/mapa/wyspy/${w.id}${mTel.matches?'-pion':''}.webp`; // na szerokim ekranie z bliska widać tę samą wyspę co na mapie
function ulozWyspe(){
  if(!wysp)return;const k=mTel.matches?'p':'s',n=wysp.gry.length,P=(MIEJSCA[n]||MIEJSCA[6])[k];
  const o=$('#wnO'),t=tlo(wysp);if(o.getAttribute('src')!==t)o.src=t;
  document.querySelectorAll('.mgra').forEach(b=>{const i=wysp.gry.indexOf(b.id);b.hidden=i<0||!P[i];if(!b.hidden){b.style.left=P[i][0]+'%';b.style.top=P[i][1]+'%';b.style.width=P[i][2]+'%'}});
}
mTel.addEventListener('change',ulozWyspe);
const ruch=(el,kl,tok)=>mCicho.matches||!el.animate?Promise.resolve():el.animate(kl,{duration:300,easing:'cubic-bezier(.35,.1,.25,1)'}).finished.catch(()=>{});
const skup=b=>{if(b)b.focus({preventScroll:true})};
function widok(w){ // który z dwóch widoków jest czynny; drugi jest ukryty, więc nie bierze dotyku ani fokusu
  $('#mapW').hidden=!!w;$('#wn').hidden=!w;$('#map').classList.toggle('wnetrze',!!w);$('#map').setAttribute('aria-label',w?w.nazwa:'Wybierz wyspę');
}
function naWyspe(w,cicho){
  if(wysp===w&&!$('#wn').hidden)return;const tok=++mRuch,M=$('#mapW'),S=$('#wn');wysp=w;lsSet('wypatrz.wyspa',w.id);lodz(w);
  S.dataset.w=w.id;$('#wnT b').textContent=w.n;$('#wnT small').textContent=w.h;$('#wnT').setAttribute('aria-label',w.nazwa);ulozWyspe();
  const cel=w.gry.includes(mOst)?mOst:w.gry[0];if(!w.gry.includes(mOst))mOst=null;
  if(cicho){widok(w);return}
  const r=w.b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;S.hidden=false;M.inert=true;
  M.style.transformOrigin=`${cx}px ${cy+$('#map').scrollTop}px`;
  Promise.all([ruch(M,[{transform:'none',opacity:1},{transform:`translate(${innerWidth/2-cx}px,${innerHeight/2-cy}px) scale(2.1)`,opacity:0}]),ruch(S,[{transform:`translate(${cx-innerWidth/2}px,${cy-innerHeight/2}px) scale(.42)`,opacity:0},{transform:'none',opacity:1}])])
   .then(()=>{M.inert=false;if(tok!==mRuch)return;widok(w);$('#map').scrollTop=0;skup(document.getElementById(cel));straz()});
}
function naMape(cicho){
  if(!wysp)return;const tok=++mRuch,w=wysp,M=$('#mapW'),S=$('#wn');wysp=null;mOst=null;$('#map').classList.remove('wnetrze');
  if(cicho){widok(null);return}
  M.hidden=false;S.inert=true;const r=w.b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;M.style.transformOrigin=`${cx}px ${cy}px`;
  Promise.all([ruch(M,[{transform:`translate(${innerWidth/2-cx}px,${innerHeight/2-cy}px) scale(2.1)`,opacity:0},{transform:'none',opacity:1}]),ruch(S,[{transform:'none',opacity:1},{transform:`translate(${cx-innerWidth/2}px,${cy-innerHeight/2}px) scale(.42)`,opacity:0}])])
   .then(()=>{S.inert=false;if(tok!==mRuch)return;widok(null);skup(w.b);straz()});
}
$('#wnX').onclick=()=>naMape();
// mapa(true) pokazuje mapę na tym poziomie, na którym była; mapa(false) odsłania ekran Szukaj
const mapa=on=>{document.body.classList.toggle('mapa',on);$('#menu').inert=on;if(!on)$('#menu').scrollTop=0;else szlaki()};
document.querySelectorAll('.mgra').forEach(b=>b.addEventListener('click',()=>{mOst=b.id}));

/* ---------- Wstecz: telefonu, przeglądarki i klawisz Esc na wyspie ----------
   Zamyka po jednej warstwie: okno, grę (najpierw „Przerwa”), ekran Szukaj, wyspę. Dopiero z samej mapy wychodzi się z aplikacji.
   Naciska te same przyciski, których dotknęłoby dziecko, więc pokoje rozłącza wyłącznie sama gra. */
const warstwa=()=>{let e=document.elementsFromPoint(innerWidth/2,innerHeight/2).find(x=>!x.closest('#toast'))||document.body;while(e.parentElement&&e.parentElement!==document.body)e=e.parentElement;return e};
const naWierzchu=b=>{const r=b.getBoundingClientRect();if(!r.width||getComputedStyle(b).visibility==='hidden')return false;const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!!e&&(b===e||b.contains(e))};
const ZAMYKA='[aria-label="Zamknij"],.pauB,[data-co=dalej],#doMapy,#lLeave';
function cofnij(){ // zwraca true, gdy było co zamknąć
  const t=warstwa();
  if(t.id==='map'||t===document.body){if(!document.body.classList.contains('mapa')||!wysp)return false;naMape();return true}
  const b=[...t.querySelectorAll(ZAMYKA)].find(naWierzchu);if(b)b.click();return true;
}
const poziom0=()=>document.body.classList.contains('mapa')&&!wysp&&warstwa().id==='map';
/* jeden dodatkowy wpis w historii przeglądarki pilnuje, żeby Wstecz najpierw trafiło tutaj */
let mSam=false;
function straz(){
  const jest=history.state&&history.state.wypatrz;
  if(poziom0()){if(jest&&!mSam){mSam=true;history.back()}}
  else if(!jest&&!mSam)history.pushState({wypatrz:1},'');
}
addEventListener('popstate',()=>{if(mSam){mSam=false;straz();return}if(cofnij())setTimeout(straz,60)});
document.addEventListener('click',()=>setTimeout(straz,80));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wysp&&warstwa().id==='map')naMape()});
/* gra zamknięta: fokus wraca na przycisk, który ją otworzył */
let mStr=0;
const poZmianie=()=>{cancelAnimationFrame(mStr);mStr=requestAnimationFrame(()=>{if(mOst&&wysp&&document.body.classList.contains('mapa')&&!$('#map').contains(document.activeElement)&&warstwa().id==='map')skup(document.getElementById(mOst));straz()})};
addEventListener('load',()=>{const o=new MutationObserver(poZmianie);for(const e of document.body.children)if(e.tagName!=='SCRIPT'&&e.id!=='toast')o.observe(e,{attributes:true,attributeFilter:['class','hidden','style']});o.observe(document.body,{attributes:true,attributeFilter:['class']});
  const wcz=()=>{for(const w of WYSPY){const i=new Image;i.src=tlo(w);if(i.decode)i.decode().catch(()=>{})}document.querySelectorAll('.mgra img').forEach(i=>i.loading='eager')};(window.requestIdleCallback||setTimeout)(wcz,{timeout:4000})});

$('#mSzukaj').onclick=()=>mapa(false);
$('#mPary').onclick=()=>openPw('');
$('#mQuiz').onclick=()=>qOpen('solo');
$('#mKal').onclick=()=>openKw('');
$('#mWie').onclick=()=>Wieza.otworz();
Wieza.naKoniec=(pkt,pietra,idealne)=>{const p=Math.floor(pietra/2)+idealne;STATS.wiePts+=p;commit();return '+'+p+' pkt'}; // 1 punkt za 2 piętra i 1 za idealne trafienie
$('#mTra').onclick=()=>Tratwa.otworz();
Tratwa.naKoniec=(gw,poz)=>{const p=gw*{latwy:1,sredni:2,trudny:3}[poz];if(!p)return '';STATS.traPts+=p;commit();return '+'+p+' pkt'}; // gwiazdka to 1, 2 albo 3 punkty, zależnie od poziomu
$('#mKro').onclick=()=>Kroliki.otworz();
const kroPkt=pkt=>pkt>0?Math.max(1,Math.floor(pkt/5)):0; // do rankingu 1 za każde 5 punktów w grze
Kroliki.naKoniec=pkt=>{const p=kroPkt(pkt);if(!p)return '';STATS.kroPts+=p;commit();return 'Do rankingu: +'+p+' pkt'};
$('#mMis').onclick=()=>Misiek.wejdz('');
$('#mBom').onclick=()=>Bomba.wejdz('');
$('#mLab').onclick=()=>Labirynt.wejdz('');
$('#mWys').onclick=()=>Wyscig.wejdz('');
$('#mLaw').onclick=()=>Lawa.wejdz('');
$('#mPol').onclick=()=>Lacz.otworz();$('#mDru').onclick=()=>Lustro.otworz();
$('#mStw').onclick=()=>Stworek.otworz();
$('#mSka').onclick=()=>Skarb.otworz();$('#mLin').onclick=()=>Lina.otworz();
$('#doMapy').onclick=()=>mapa(true);
const mSndUi=()=>{$('#mSnd').classList.toggle('off',muted);$('#mSnd').setAttribute('aria-pressed',String(!muted))};
$('#mSnd').onclick=()=>{muted=!muted;syncSnd();mSndUi();if(!muted)sTick()};
$('#mRek').onclick=openAch;
$('#mRan').onclick=()=>openRank('razem');
$('#mPom').onclick=()=>$('#nHelp').click();

/* profil: imię, stworek i konto w jednym okienku */
$('#prA').after($('#avPop'));
let mPotem=null;
const mName=()=>$('#n1').value.trim();
const M_LUDZIK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4.2" fill="#ffd21f"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/></svg>';
function mProfUi(){
  $('#mProf .kolo').innerHTML=avSel>=0&&avSel<AV.length?`<img src="${AV[avSel]}" alt="">`:M_LUDZIK;
  $('#mProf b').textContent=mName()||'Profil';$('#mProf').setAttribute('aria-label','Profil'+(mName()?': '+mName():''));
  $('#prK').textContent=ACC?'Konto: '+ACC.name:'Zaloguj się albo załóż konto';
}
function openProf(potem){mPotem=potem||null;$('#prT').textContent=potem?'Jak masz na imię?':'Twój profil';$('#prOk').textContent=potem?'Gramy!':'Gotowe';mProfUi();$('#prof').classList.add('on')}
function closeProf(){if(!$('#n1').readOnly)lsSet('wypatrz.name',mName());$('#prof').classList.remove('on');mProfUi()}
$('#mProf').onclick=()=>openProf();
$('#prX').onclick=closeProf;$('#prof').addEventListener('click',e=>{if(e.target.id==='prof')closeProf()});
$('#prOk').onclick=()=>{const f=mPotem;closeProf();if(f)f()};
$('#prK').onclick=()=>{const f=mPotem;closeProf();openAcc(f)}; // po zalogowaniu wracamy do gry, która pytała o imię
$('#n1').addEventListener('input',mProfUi);
$('#n1').addEventListener('keydown',e=>{if(e.key==='Enter')$('#prOk').click()});
const mPaint=paintAv;paintAv=function(){mPaint();mProfUi()};
const mLock=lockName;lockName=function(){mLock();mProfUi()};
mProfUi();
// w grze Online inni widzą imię, więc bez niego najpierw pytamy
$('#go').onclick=()=>{if(ST.mode==='online'&&!mName())openProf(startGame);else startGame()};
// wybór planszy odświeża listę, więc pilnujemy, żeby pasek plansz nie skakał na początek
const mBuild=buildMenu;buildMenu=function(){const b=$('#boards'),x=b.scrollLeft;mBuild();b.scrollLeft=x};
// link otwiera od razu grę (?g=) albo Szukaj z wpisanym kodem pokoju; pod spodem czeka wyspa tej gry
{const q=new URLSearchParams(location.search),g=q.get('g'),b=g?document.querySelector(`.mgra[data-g="${CSS.escape(g)}"]`):q.get('room')?$('#mSzukaj'):null;if(b){mOst=b.id;naWyspe(GRA2W[b.id],true)}else widok(null)}
mapa(!(ST.mode==='online'&&RC.value));

/* ranking graczy: wszystkie gry razem albo każda osobno */
const RTAB={razem:'Razem',szukaj:'Szukaj',pary:'Pary',quiz:'Quiz',kal:'Kalambury',wie:'Wieża',tra:'Tratwa',kro:'Króliki',mis:'Misiek',bom:'Odbij bombę!',lab:'Labirynt',wys:'Wyścig',law:'Lawa',lac:'Połącz',stw:'Stworek',ska:'Skarb',lin:'Lina'};
// miniatury do wyboru gry w rankingu: te same wyspy co na mapie, więc dziecko wybiera po obrazku
const RMIN={szukaj:'szukaj',pary:'pary',quiz:'quiz',kal:'kalambury',wie:'wieza',tra:'tratwa',kro:'kroliki',mis:'misiek',bom:'bomba',lab:'labirynt',wys:'wyscig',law:'lawa',lac:'polacz',stw:'stworek',ska:'skarb',lin:'lina'};
const rMin=k=>`<span class="rmin">${RMIN[k]?`<img src="img/mapa/${RMIN[k]}.webp" alt="">`:$('#mRan svg').outerHTML}</span>`;
const rRow=r=>`<div class="rrow m${r.m}${r.ja?' ja':''}"><i>${r.m}</i>${avImg(r.av)}<span>${esc(r.n)}${r.ja?' (Ty)':''}</span><b>${r.p} pkt</b></div>`;
let rTok=0;
async function openRank(g){
  const tok=++rTok;
  if(!$('#modal').classList.contains('on')||!$('#rLst'))modal('Ranking',`<button type="button" class="rwyb" id="rWyb" aria-expanded="false" aria-controls="rPol"></button><div class="rpol" id="rPol"><div class="rtab">${Object.entries(RTAB).map(([k,n])=>`<button type="button" data-g="${k}">${rMin(k)}<b>${n}</b></button>`).join('')}</div></div><div id="rLst"></div>
   ${ACC?'':'<button type="button" class="rkon" id="rKon">Załóż konto i dołącz do rankingu</button>'}
   <details class="rza"><summary>Za co są punkty?</summary><ul><li>Szukaj: 1 za znalezioną rzecz, 2 za wygraną rundę Online</li><li>Pary: 2 za każdą parę</li><li>Quiz: 3 za dobrą odpowiedź, a Online 6 dla najszybszego</li><li>Kalambury: 5 za każdy punkt, liczone na koniec gry</li><li>Wieża: 1 za każde 2 piętra i 1 za idealne trafienie, a Online jeszcze 5 za wygraną</li><li>Tratwa: za gwiazdkę 1 na Łatwym, 2 na Średnim, 3 na Trudnym, a Online tyle, ile punktów w rejsie, i jeszcze 5 za wygraną</li><li>Króliki: 1 za każde 5 punktów w grze, a Online jeszcze 5 za wygraną</li><li>Misiek: 2, gdy wybuchnie u kogoś innego, i 1 za zrobione zadanie</li><li>Odbij bombę!: 1 za każde 2 odbicia w grze z innymi, 10 za wygraną i 5 za drugie miejsce</li><li>Labirynt: 1 za każde 2 jabłka</li><li>Wyścig: 1 za dobrą odpowiedź (najwyżej 15) i jeszcze 6, 4 albo 2 za miejsce na podium</li><li>Lawa: 1 za każdą gwiazdkę, a na kilku telefonach jeszcze 6, 4 albo 2 za pierwsze trzy miejsca</li><li>Połącz: 1 za każdą gwiazdkę</li><li>Stworek: na kilku telefonach 5 za grę i 3 za każde serduszko dla stworka, którego rysujesz</li><li>Skarb: 1 za każdy znaleziony skarb, a na kilku telefonach 2 za każdy skarb w Twojej skrzyni</li><li>Lina: 1 za dobrą odpowiedź (najwyżej 15) i 5 za wygraną drużyny</li></ul></details>`);
  const W=$('#rWyb'),pol=o=>{$('#rPol').classList.toggle('on',o);W.setAttribute('aria-expanded',o)};
  W.innerHTML=`${rMin(g)}<b>${RTAB[g]}</b><span class="rstr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></span>`;
  W.setAttribute('aria-label',RTAB[g]+', wybierz inną grę');W.onclick=()=>pol(W.getAttribute('aria-expanded')!=='true');
  document.querySelectorAll('.rtab button').forEach(b=>{const t=b.dataset.g===g;b.classList.toggle('on',t);b.setAttribute('aria-pressed',t);b.onclick=()=>{pol(false);openRank(b.dataset.g);$('#modal .mbox').scrollTop=0;W.focus({preventScroll:true})}});
  if($('#rKon'))$('#rKon').onclick=()=>{$('#modal').classList.remove('on');openAcc(null,'nowe')};
  const L=$('#rLst');L.innerHTML='<p>Wczytuję…</p>';
  try{
    clearTimeout(syncT);await doSync(); // najświeższe punkty tego gracza
    const j=await apiCall('ranking?g='+g,undefined,ACC&&ACC.token);if(tok!==rTok)return;
    L.innerHTML=j.top.map(rRow).join('')+(j.ja&&!j.top.some(r=>r.ja)?`<div class="rkrop">…</div>${rRow(j.ja)}`:'')
      ||'<p>Nikt jeszcze nie ma tu punktów. Zagraj i bądź pierwszy!</p>';
  }catch(e){if(tok===rTok)L.innerHTML='<p>Nie udało się wczytać rankingu. Spróbuj za chwilę.</p>'}
}
