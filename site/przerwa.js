'use strict';
/* ---------- PRZERWA: jeden przycisk i jedno okno we wszystkich grach ----------
   Przycisk ‖ jest zawsze w lewym górnym rogu. Okno ma trzy duże przyciski: gram dalej, od nowa, wyjdź, i wyłącznik dźwięku.
   Gra podaje, co ma się stać: Przerwa.otworz({nowa, wyjdz, dalej, net, dzwiek, wibracje}). Zatrzymanie czasu należy do gry (Przerwa.on mówi, że okno jest otwarte).
   Online nie ma „od nowa”, bo jedno dziecko skasowałoby grę wszystkim, a pozostali grają dalej. */
window.Przerwa=(()=>{
const D=document,lin='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const IK={pauza:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.500" width="4.200" height="15" rx="1.600"/><rect x="13.800" y="4.500" width="4.200" height="15" rx="1.600"/></svg>',
 dalej:'<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M8 5.500l10.500 6.500L8 18.500z"/></svg>',
 nowa:`<svg ${lin} stroke-width="2.800"><path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400"/><path d="M19.800 3v4.600h-4.600"/></svg>`,
 wyjdz:`<svg ${lin} stroke-width="2.600"><path d="M3.500 11.500L12 4l8.500 7.500"/><path d="M6 10v9.500h12V10"/><path d="M10 19.500v-5h4v5"/></svg>`};
const przel=(k,n)=>`<label class="przS" id="prz_${k}"><b>${n}</b><input type="checkbox" data-k="${k}"><span></span></label>`;
D.body.insertAdjacentHTML('beforeend',`<div id="prz" role="dialog" aria-modal="true" aria-labelledby="przT"><div class="kar"><h2 id="przT">Przerwa</h2><p>Inni grają dalej, więc wracaj szybko!</p>
 <div class="przB">${[['dalej','Gram dalej'],['nowa','Od nowa'],['wyjdz','Wyjdź']].map(([k,n])=>`<button type="button" data-co="${k}"><i>${IK[k]}</i>${n}</button>`).join('')}</div>${przel('dzwiek','Dźwięki i głos')}${przel('wibracje','Wibracje')}</div></div>`);
const E=D.getElementById('prz'),q=s=>E.querySelector(s);let o=null;
const dzwiek={get:()=>!muted,set:v=>{if(muted===v)D.getElementById('mSnd').click()}};
function otworz(op){if(o)return;o={dzwiek,...op};q('[data-co=nowa]').hidden=!o.nowa;q('p').hidden=!o.net;q('.przB').classList.toggle('dwa',!o.nowa);
  for(const k of['dzwiek','wibracje']){q('#prz_'+k).hidden=!o[k];if(o[k])q(`[data-k=${k}]`).checked=o[k].get()}
  E.classList.add('on');q('[data-co=dalej]').focus({preventScroll:true})}
function wybierz(k){const p=o;if(!p)return;o=null;E.classList.remove('on');if(D.activeElement&&E.contains(D.activeElement))D.activeElement.blur();if(p[k])p[k]()}
E.addEventListener('click',e=>{const b=e.target.closest('button');if(b)wybierz(b.dataset.co)});
E.addEventListener('change',e=>{const k=e.target.dataset.k;if(o&&o[k])o[k].set(e.target.checked)});
D.addEventListener('keydown',e=>{if(!o)return;if(e.key==='Escape'){e.preventDefault();wybierz('dalej')}e.stopImmediatePropagation()},true); // klawisze nie trafiają do gry pod spodem
/* zamienia stary przycisk wyjścia w przycisk przerwy */
function guzik(b,f){b.innerHTML=IK.pauza;b.classList.add('pauB');b.setAttribute('aria-label','Przerwa');b.removeAttribute('title');b.onclick=f}
return{otworz,guzik,IK,get on(){return!!o}};
})();
