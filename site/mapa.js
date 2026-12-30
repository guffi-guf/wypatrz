'use strict';
/* ---------- MAPA WYSP: ekran startowy ----------
   Leży nad ekranem Szukaj (#menu). Po wyjściu z gry wracamy tam, skąd gra ruszyła: na mapę albo do Szukaj. */
const mapa=on=>{document.body.classList.toggle('mapa',on);if(!on)$('#menu').scrollTop=0};
$('#mSzukaj').onclick=()=>mapa(false);
$('#mPary').onclick=()=>openPw('');
$('#mQuiz').onclick=()=>qOpen('solo');
$('#mKal').onclick=()=>openKw('');
$('#doMapy').onclick=()=>mapa(true);
const mSndUi=()=>{$('#mSnd').classList.toggle('off',muted);$('#mSnd').setAttribute('aria-pressed',String(!muted))};
$('#mSnd').onclick=()=>{muted=!muted;syncSnd();mSndUi();if(!muted)sTick()};
$('#mRek').onclick=openAch;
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
$('#prK').onclick=()=>{closeProf();openAcc()};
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
