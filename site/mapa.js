'use strict';
/* ---------- MAPA WYSP: ekran startowy ----------
   Leży nad ekranem Szukaj (#menu). Po wyjściu z gry wracamy tam, skąd gra ruszyła: na mapę albo do Szukaj. */
const mapa=on=>{document.body.classList.toggle('mapa',on);if(!on)$('#menu').scrollTop=0};
$('#mSzukaj').onclick=()=>mapa(false);
$('#mPary').onclick=()=>openPw('');
$('#mQuiz').onclick=()=>qOpen('solo');
$('#mKal').onclick=()=>openKw('');
document.querySelector('.rail button.on').onclick=()=>mapa(true);
const mSndUi=()=>{$('#mSnd').classList.toggle('off',muted);$('#mSnd').setAttribute('aria-pressed',String(!muted))};
$('#mSnd').onclick=()=>{muted=!muted;syncSnd();mSndUi();if(!muted)sTick()};
$('#nSnd').addEventListener('click',mSndUi);
// wybór planszy odświeża listę, więc pilnujemy, żeby pasek plansz nie skakał na początek
const mBuild=buildMenu;buildMenu=function(){const b=$('#boards'),x=b.scrollLeft;mBuild();b.scrollLeft=x};
// link z zaproszeniem do trybu Online otwiera od razu Szukaj z wpisanym kodem
mapa(!(ST.mode==='online'&&RC.value));
