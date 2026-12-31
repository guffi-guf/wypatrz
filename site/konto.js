'use strict';
/* ---------- LOGOWANIE I KONTO ----------
   Pełny ekran z logo: „Mam konto”, „Nowe konto”, a po zalogowaniu widok konta. Otwieranie: openAcc(potem, 'nowe').
   Korzysta z index.html i mapa.js: $, esc, ACC, ACH, ACHS, STATS, BEST, avImg, avSel, apiCall, adopt, checkAch, lockName, scheduleSync, logout, openProf, mProfUi. */
document.body.insertAdjacentHTML('beforeend',`<section id="konto" aria-label="Konto Wypatrz!"><div class="ksr"><div class="kgl"><img class="kkro" src="img/kroliki/bialy_norm.webp" alt=""><img class="klogo" src="img/logo.webp" alt="Wypatrz!" width="720" height="256"></div><div class="kkar"><button type="button" class="kx" id="kX" aria-label="Zamknij">×</button><div id="kT"></div></div></div></section>`);
let kPotem=null,kNowe=false;
const kOko=o=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>${o?'':'<path d="M4 20L20 4"/>'}</svg>`;
function kZamknij(){$('#konto').classList.remove('on');mProfUi()}
function kRysuj(blad,nick){
  const t=$('#kT');
  if(ACC){const n=ACHS.filter(a=>ACH[a.id]).length;t.innerHTML=`<div class="kav">${avSel>=0?avImg(avSel):'<img src="img/ikona-192.png" alt="">'}</div><h2>Cześć, ${esc(ACC.name)}!</h2><p>Jesteś na swoim koncie. Punkty, rekordy i osiągnięcia zapisują się same.</p><p class="kos">Osiągnięcia: <b>${n}</b> z ${ACHS.length}</p><button type="button" class="kg" id="kGraj">Gramy!</button><div class="k2"><button type="button" class="kj" id="kStw">Zmień stworka</button><button type="button" class="kj" id="kOut">Wyloguj</button></div>`;
    $('#kGraj').onclick=()=>{const f=kPotem;kPotem=null;kZamknij();if(f)f()};$('#kStw').onclick=()=>{kZamknij();openProf(kPotem)};$('#kOut').onclick=logout;return}
  t.innerHTML=`<h2>${kNowe?'Załóż konto':'Zaloguj się'}</h2><div class="kza" role="tablist"><button type="button" role="tab" data-k="" aria-selected="${!kNowe}">Mam konto</button><button type="button" role="tab" data-k="1" aria-selected="${kNowe}">Nowe konto</button></div>
   <form id="aF" novalidate><label for="aN">${kNowe?'Wymyśl nick':'Twój nick'}</label><input id="aN" maxlength="14" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="np. SuperZosia">
   <label for="aP">${kNowe?'Wymyśl hasło':'Hasło'}</label><div class="kha"><input id="aP" type="password" autocomplete="${kNowe?'new-password':'current-password'}" placeholder="${kNowe?'Co najmniej 4 znaki':'Twoje hasło'}"><button type="button" id="kO" aria-label="Pokaż hasło" aria-pressed="false">${kOko(false)}</button></div>
   <p class="kbl" id="aErr" role="alert"></p><button type="submit" class="kg">${kNowe?'Załóż konto':'Zaloguj się'}</button></form>
   <p class="kin">${kNowe?'Nick widać w rankingu, więc nie wpisuj nazwiska. Hasło zapisz z rodzicem, bo nie da się go odzyskać.':'Twoje punkty i rekordy będą na każdym telefonie.'}</p><button type="button" class="kbez" id="kBez">Gram bez konta</button>`;
  if(nick)$('#aN').value=nick;if(blad)$('#aErr').textContent=blad;
  t.querySelectorAll('.kza button').forEach(b=>b.onclick=()=>{const v=$('#aN').value;kNowe=!!b.dataset.k;kRysuj('',v)});
  $('#kO').onclick=e=>{const p=$('#aP'),w=p.type==='password';p.type=w?'text':'password';$('#kO').innerHTML=kOko(w);$('#kO').setAttribute('aria-pressed',String(w));$('#kO').setAttribute('aria-label',w?'Ukryj hasło':'Pokaż hasło')};
  $('#kBez').onclick=()=>{const f=kPotem;kPotem=null;kZamknij();if(f)openProf(f)};$('#aF').onsubmit=e=>{e.preventDefault();authDo(kNowe?'register':'login')};
}
async function authDo(kind){
  const name=$('#aN').value.trim(),pass=$('#aP').value,er=$('#aErr');er.textContent='';
  if(!name){er.textContent='Wpisz nick.';$('#aN').focus();return}if(!pass){er.textContent='Wpisz hasło.';$('#aP').focus();return}
  const bt=[...$('#kT').querySelectorAll('button')],g=$('#aF .kg'),nap=g.textContent;bt.forEach(b=>b.disabled=true);g.textContent='Chwileczkę…';
  try{const j=await apiCall(kind,{name,pass,data:{stats:STATS,ach:ACH,best:BEST}});ACC={name:j.name,token:j.token};lsSet('wypatrz.acc',ACC);adopt(j.data);checkAch();lockName();scheduleSync();mProfUi();kRysuj()}
  catch(e){er.textContent=e.message||'Nie udało się połączyć.';g.textContent=nap;bt.forEach(b=>b.disabled=false)}}
function openAcc(potem,tryb){if(potem!==undefined)kPotem=typeof potem==='function'?potem:null;kNowe=tryb==='nowe';kRysuj();$('#konto').classList.add('on');$('#konto').scrollTop=0}
$('#kX').onclick=()=>{kPotem=null;kZamknij()};
