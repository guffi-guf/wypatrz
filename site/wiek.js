'use strict';
/* ---------- WIEK GRACZA ----------
   Wiek wpisuje się w profilu. W grach online każdy dostaje zadania na swoim poziomie, więc czterolatek i rodzic mogą grać przeciwko sobie.
   Do pokoju idzie tylko liczba lat (dorośli jako 18), a inni widzą samą grupę. Zmiana wieku i przełącznik gospodarza lecą zdarzeniem „wiek” do otwartej gry.
   Korzysta z index.html i mapa.js: $, lsGet, lsSet, scheduleSync, openProf. */
const GRUPY={maly:'3–5 lat',sredni:'6–7 lat',duzy:'8–12 lat',dorosly:'dorosły'};
const grupaWieku=l=>!(l>0)?'':l<6?'maly':l<8?'sredni':l<13?'duzy':'dorosly';
let latGracza=+lsGet('wypatrz.lat',0)||0;
const mLat=()=>Math.min(18,latGracza);
const wiekZdarz=o=>document.dispatchEvent(new CustomEvent('wiek',{detail:o}));
function wiekUi(){const g=grupaWieku(latGracza);if(document.activeElement!==$('#prLat'))$('#prLat').value=latGracza||'';
  $('#prLo').textContent=g?(g==='dorosly'?'W grach online dostajesz najtrudniejsze zadania, a młodsi łatwiejsze.':'W grach online dostajesz zadania dla wieku '+GRUPY[g]+', a dorośli trudniejsze.'):'Wpisz wiek, a w grach online każdy zagra na swoim poziomie.'}
function ustawWiek(l,cicho){l=Number.isInteger(l)&&l>=2&&l<=99?l:0;if(l!==latGracza){latGracza=l;lsSet('wypatrz.lat',l);wiekZdarz({t:'lat',lat:mLat()});if(!cicho)scheduleSync()}wiekUi()}
$('#prLat').addEventListener('input',e=>{const v=e.target.value=e.target.value.replace(/\D/g,'').slice(0,2);ustawWiek(+v)});
$('#prLat').addEventListener('blur',wiekUi);
document.querySelectorAll('#prof [data-l]').forEach(b=>b.onclick=()=>ustawWiek(latGracza?Math.max(2,Math.min(99,latGracza+ +b.dataset.l)):+b.dataset.l>0?4:0));
/* poczekalnia: grupa przy imieniu i przełącznik dla gospodarza */
const wiekEt=(p,ja)=>p.gr?`<em class="wiet g-${p.gr}"${ja?' data-podajwiek role="button" tabindex="0"':''}>${GRUPY[p.gr]}</em>`:ja?'<em class="wiet pyt" data-podajwiek role="button" tabindex="0">+ wiek</em>':'';
const wiekPrz=(r,gosp,opis)=>r.players.some(p=>p.gr)?`<button type="button" class="wiprz${r.rowno?' on':''}" data-rowno="${r.rowno?'':1}" aria-pressed="${!!r.rowno}"${gosp?'':' disabled'}><i></i><span><b>Każdy na swoim poziomie</b><small>${r.rowno?opis:'Wyłączone: wszyscy mają to samo'}</small></span></button>`:'';
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-podajwiek],[data-rowno]');if(!t)return;e.stopPropagation();e.preventDefault();
  if('rowno' in t.dataset)wiekZdarz({t:'rowno',on:!!t.dataset.rowno});else{openProf(()=>{});$('#prT').textContent='Ile masz lat?';$('#prOk').textContent='Gotowe';$('#prLat').focus()}},true);
wiekUi();
