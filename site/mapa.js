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
/* królik wita dzieci: 24 klatki stania, 30 machania i 26 podskoku w jednym arkuszu 10×8; rysuje się tylko wtedy, gdy go widać */
{const b=$('#mKrol'),x=b.querySelector('canvas').getContext('2d'),spokoj=matchMedia('(prefers-reduced-motion:reduce)').matches,RUCH={stoi:[0,24,10],macha:[24,30,12],hop:[54,26,17]},GLOS=['kr1','kr2','kr3'];
 let ark=null,co='stoi',nr=0,ile=0,ost=-1,widac=false,t=0,g=0,au=null;
 const rys=k=>{if(k===ost)return;ost=k;x.clearRect(0,0,250,330);x.drawImage(ark,k%10*250,(k/10|0)*330,250,330,0,0,250,330)};
 const krok=()=>{t=0;if(!widac||document.hidden||!ark)return;const[od,n,fps]=RUCH[co];rys(od+nr);
  if(++nr>=n){nr=0;co=co==='stoi'&&++ile%3===1?'macha':'stoi'} // co trzeci oddech pomacha
  if(!spokoj)t=setTimeout(krok,1000/fps)};
 const rusz=()=>{if(!t)krok()};
 const p=new Image();p.onload=()=>{if(!ark)x.drawImage(p,0,0)};p.src='img/mapa/krolik.webp';
 const wez=()=>{const a=new Image();a.src='img/mapa/krolik_ruch.webp';a.decode().then(()=>{ark=a;ost=-1;rusz()}).catch(()=>{})};
 document.readyState==='complete'?wez():addEventListener('load',()=>setTimeout(wez,300));
 new IntersectionObserver(e=>{widac=e[e.length-1].isIntersecting;if(widac)rusz()}).observe(b);document.addEventListener('visibilitychange',rusz);
 b.onclick=()=>{if(ark&&co!=='hop'){co='hop';nr=0;clearTimeout(t);krok()}if(muted)return;if(au)au.pause();au=new Audio('audio/mapa/'+GLOS[g++%3]+'.mp3');au.play().catch(()=>{})};}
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
  $('#mCzesc').textContent=(mName()?'Cześć, '+mName()+'!':'Cześć!')+' W co dziś gramy?';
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
const RTAB={razem:'Razem',szukaj:'Szukaj',pary:'Pary',quiz:'Quiz',kal:'Kalambury',puz:'Puzzle',wie:'Wieża',tra:'Tratwa',kro:'Króliki',mis:'Misiek',bom:'Odbij bombę!',lab:'Labirynt',wys:'Wyścig',law:'Lawa'};
const rRow=r=>`<div class="rrow m${r.m}${r.ja?' ja':''}"><i>${r.m}</i>${avImg(r.av)}<span>${esc(r.n)}${r.ja?' (Ty)':''}</span><b>${r.p} pkt</b></div>`;
let rTok=0;
async function openRank(g){
  const tok=++rTok;
  if(!$('#modal').classList.contains('on')||!$('#rLst'))modal('Ranking',`<div class="rtab">${Object.entries(RTAB).map(([k,n])=>`<button type="button" data-g="${k}">${n}</button>`).join('')}</div><div id="rLst"></div>
   ${ACC?'':'<button type="button" class="rkon" id="rKon">Załóż konto i dołącz do rankingu</button>'}
   <details class="rza"><summary>Za co są punkty?</summary><ul><li>Szukaj: 1 za znalezioną rzecz, 2 za wygraną rundę Online</li><li>Pary: 2 za każdą parę</li><li>Quiz: 3 za dobrą odpowiedź, a Online 6 dla najszybszego</li><li>Kalambury: 5 za każdy punkt, liczone na koniec gry</li><li>Puzzle: 1 za każdy kawałek, gdy ułożysz cały obrazek</li><li>Wieża: 1 za każde 2 piętra i 1 za idealne trafienie, a Online jeszcze 5 za wygraną</li><li>Tratwa: za gwiazdkę 1 na Łatwym, 2 na Średnim, 3 na Trudnym, a Online tyle, ile punktów w rejsie, i jeszcze 5 za wygraną</li><li>Króliki: 1 za każde 5 punktów w grze, a Online jeszcze 5 za wygraną</li><li>Misiek: 2, gdy wybuchnie u kogoś innego, i 1 za zrobione zadanie</li><li>Odbij bombę!: 1 za każde 2 odbicia w grze z innymi, 10 za wygraną i 5 za drugie miejsce</li><li>Labirynt: 1 za każde 2 jabłka</li><li>Wyścig: 1 za dobrą odpowiedź (najwyżej 15) i jeszcze 6, 4 albo 2 za miejsce na podium</li><li>Lawa: 1 za każdą gwiazdkę, a na kilku telefonach jeszcze 6, 4 albo 2 za pierwsze trzy miejsca</li></ul></details>`);
  document.querySelectorAll('.rtab button').forEach(b=>{b.classList.toggle('on',b.dataset.g===g);b.onclick=()=>openRank(b.dataset.g)});
  if($('#rKon'))$('#rKon').onclick=()=>{$('#modal').classList.remove('on');openAcc(null,'nowe')};
  const L=$('#rLst');L.innerHTML='<p>Wczytuję…</p>';
  try{
    clearTimeout(syncT);await doSync(); // najświeższe punkty tego gracza
    const j=await apiCall('ranking?g='+g,undefined,ACC&&ACC.token);if(tok!==rTok)return;
    L.innerHTML=j.top.map(rRow).join('')+(j.ja&&!j.top.some(r=>r.ja)?`<div class="rkrop">…</div>${rRow(j.ja)}`:'')
      ||'<p>Nikt jeszcze nie ma tu punktów. Zagraj i bądź pierwszy!</p>';
  }catch(e){if(tok===rTok)L.innerHTML='<p>Nie udało się wczytać rankingu. Spróbuj za chwilę.</p>'}
}
