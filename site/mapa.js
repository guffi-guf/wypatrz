'use strict';
/* ---------- MAPA WYSP: ekran startowy ----------
   Leży nad ekranem Szukaj (#menu). Po wyjściu z gry wracamy tam, skąd gra ruszyła: na mapę albo do Szukaj. */
const mapa=on=>{document.body.classList.toggle('mapa',on);if(!on)$('#menu').scrollTop=0};
// strzałka na dole mapy znika, gdy widać już ostatnią wyspę
const mDolUi=()=>{const m=$('#map');$('#mDol').classList.toggle('nie',m.scrollHeight-m.clientHeight-m.scrollTop<m.clientWidth*.12)};
$('#map').addEventListener('scroll',mDolUi,{passive:true});new ResizeObserver(mDolUi).observe($('#map'));
$('#mDol').onclick=()=>$('#map').scrollBy({top:$('#map').clientHeight*.7,behavior:'smooth'});
$('#mSzukaj').onclick=()=>mapa(false);
$('#mPary').onclick=()=>openPw('');
$('#mQuiz').onclick=()=>qOpen('solo');
$('#mKal').onclick=()=>openKw('');
$('#mPuz').onclick=()=>Puzzle.otworz();
Puzzle.naKoniec=n=>{STATS.puzPts+=n;commit();return '+'+n+' pkt'}; // 1 punkt za kawałek, dopiero po ułożeniu całości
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
$('#mPol').onclick=()=>Lacz.otworz();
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
// link z zaproszeniem do trybu Online otwiera od razu Szukaj z wpisanym kodem
mapa(!(ST.mode==='online'&&RC.value));

/* ranking graczy: wszystkie gry razem albo każda osobno */
const RTAB={razem:'Razem',szukaj:'Szukaj',pary:'Pary',quiz:'Quiz',kal:'Kalambury',puz:'Puzzle',wie:'Wieża',tra:'Tratwa',kro:'Króliki',mis:'Misiek',bom:'Odbij bombę!',lab:'Labirynt',wys:'Wyścig',law:'Lawa',lac:'Połącz',stw:'Stworek',ska:'Skarb',lin:'Lina'};
// miniatury do wyboru gry w rankingu: te same wyspy co na mapie, więc dziecko wybiera po obrazku
const RMIN={szukaj:'szukaj',pary:'pary',quiz:'quiz',kal:'kalambury',puz:'puzzle',wie:'wieza',tra:'tratwa',kro:'kroliki',mis:'misiek',bom:'bomba',lab:'labirynt',wys:'wyscig',law:'lawa',lac:'polacz',stw:'stworek',ska:'skarb',lin:'lina'};
const rMin=k=>`<span class="rmin">${RMIN[k]?`<img src="img/mapa/${RMIN[k]}.webp" alt="">`:$('#mRan svg').outerHTML}</span>`;
const rRow=r=>`<div class="rrow m${r.m}${r.ja?' ja':''}"><i>${r.m}</i>${avImg(r.av)}<span>${esc(r.n)}${r.ja?' (Ty)':''}</span><b>${r.p} pkt</b></div>`;
let rTok=0;
async function openRank(g){
  const tok=++rTok;
  if(!$('#modal').classList.contains('on')||!$('#rLst'))modal('Ranking',`<button type="button" class="rwyb" id="rWyb" aria-expanded="false" aria-controls="rPol"></button><div class="rpol" id="rPol"><div class="rtab">${Object.entries(RTAB).map(([k,n])=>`<button type="button" data-g="${k}">${rMin(k)}<b>${n}</b></button>`).join('')}</div></div><div id="rLst"></div>
   ${ACC?'':'<button type="button" class="rkon" id="rKon">Załóż konto i dołącz do rankingu</button>'}
   <details class="rza"><summary>Za co są punkty?</summary><ul><li>Szukaj: 1 za znalezioną rzecz, 2 za wygraną rundę Online</li><li>Pary: 2 za każdą parę</li><li>Quiz: 3 za dobrą odpowiedź, a Online 6 dla najszybszego</li><li>Kalambury: 5 za każdy punkt, liczone na koniec gry</li><li>Puzzle: 1 za każdy kawałek, gdy ułożysz cały obrazek</li><li>Wieża: 1 za każde 2 piętra i 1 za idealne trafienie, a Online jeszcze 5 za wygraną</li><li>Tratwa: za gwiazdkę 1 na Łatwym, 2 na Średnim, 3 na Trudnym, a Online tyle, ile punktów w rejsie, i jeszcze 5 za wygraną</li><li>Króliki: 1 za każde 5 punktów w grze, a Online jeszcze 5 za wygraną</li><li>Misiek: 2, gdy wybuchnie u kogoś innego, i 1 za zrobione zadanie</li><li>Odbij bombę!: 1 za każde 2 odbicia w grze z innymi, 10 za wygraną i 5 za drugie miejsce</li><li>Labirynt: 1 za każde 2 jabłka</li><li>Wyścig: 1 za dobrą odpowiedź (najwyżej 15) i jeszcze 6, 4 albo 2 za miejsce na podium</li><li>Lawa: 1 za każdą gwiazdkę, a na kilku telefonach jeszcze 6, 4 albo 2 za pierwsze trzy miejsca</li><li>Połącz: 1 za każdą gwiazdkę</li><li>Stworek: na kilku telefonach 5 za grę i 3 za każde serduszko dla stworka, którego rysujesz</li><li>Skarb: 1 za każdy znaleziony skarb, a na kilku telefonach 2 za każdy skarb w Twojej skrzyni</li><li>Lina: 1 za dobrą odpowiedź (najwyżej 15) i 5 za wygraną drużyny</li></ul></details>`);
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
