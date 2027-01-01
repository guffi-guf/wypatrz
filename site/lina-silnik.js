'use strict';
/* Przeciąganie liny – wspólne zasady telefonu i serwera. Dwie drużyny: 0 po lewej, 1 po prawej. pos od -1 (wygrywa lewa) do 1 (wygrywa prawa).
   Dobra odpowiedź ciągnie linę, po złej zwierzak się ślizga i chwilę nie ciągnie. Siła dzieli się przez liczbę osób w drużynie, więc trzy na dwie to wciąż równa gra. */
(function(G,F){if(typeof module==='object'&&module.exports)module.exports=F(require('./labirynt-pytania.js'));else G.LinSilnik=F(G.LabPytania)})(typeof self!=='undefined'?self:this,P=>{
const KROK=.225,TURBO=1.35,POSL=2300,PRZERWA=480,CZAS=60000,RUND=3,MAXD=3;
const FORY={maly:1.25,sredni:1.1,duzy:.97,dorosly:.90,'':1}; // gdy każdy ma pytania dla swojego wieku, młodszy ciągnie trochę mocniej
const ZW=['lis','mis','panda','zaba','krolik','kot','pingwin','jez'],GRUPY=['maly','sredni','duzy','dorosly'];
const losy=z=>{let a=z>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const ogr=(x,a,b)=>x<a?a:x>b?b:x;
/* pytania z jednego ziarna: kto ma tę samą grupę wieku, dostaje te same pytania w tej samej kolejności */
function pytania(ziarno){const Z={};return(n,w)=>{const z=Z[w]||(Z[w]={l:[],byly:{},los:losy(ziarno^(GRUPY.indexOf(w)+1)*0x2545f491)}),T=P.WIEK[w].t;
  while(z.l.length<=n){const te=T[(z.l.length+ziarno%T.length)%T.length],bt=z.byly[te]||(z.byly[te]=[]),p=P.pytanie(te,3,z.los,bt.slice(-Math.min(7,P.G[te].l.length-2)));bt.push(p.id);z.l.push(p)}return z.l[n]}}
/* drużyna komputera: poziom 0–4 mówi, jak szybko i jak dobrze odpowiada */
const BC={maly:[8.4,7.2,6.1,5.2,4.4],sredni:[8.6,7.3,6.2,5.2,4.4],duzy:[9.2,7.8,6.6,5.5,4.6],dorosly:[9.7,8.2,7,5.8,4.8]},BP=[.62,.72,.80,.88,.94];
const mies=(T,p)=>{p=ogr(p,0,4);const i=Math.min(3,Math.floor(p));return T[i]+(T[i+1]-T[i])*(p-i)};
/* gracze: [{id, dr, w (grupa wieku, '' – poziom pokoju), bot, poz}] */
function mecz({ziarno,wiek,gracze}){
  const pyt=pytania(ziarno),lb=losy(ziarno^0x5bd1e995),B={},M={pos:0,runda:0,wyg:[0,0],B,gra:false,koniec:null,wiek};
  for(const g of gracze)B[g.id]={id:g.id,dr:g.dr,w:P.WIEK[g.w]?g.w:'',bot:!!g.bot,poz:g.poz||0,n:0,wolny:0,seria:0,ok:0,zle:0,nast:0,jest:true};
  const ile=d=>Math.max(1,Object.values(B).filter(b=>b.dr===d&&b.jest).length),zn=b=>b.dr?1:-1;
  M.pytanie=(n,id)=>pyt(n,id!=null&&B[id]&&B[id].w||wiek);
  M.start=()=>{M.runda++;M.pos=0;M.gra=true;M.t=0;M.ost=null;for(const b of Object.values(B)){b.wolny=0;b.seria=0;if(b.bot)b.nast=1800+czasB(b)}}; // czas rundy liczymy od zera
  function czasB(b){const pr=M.pos*zn(b);return mies(BC[wiek],b.poz)*(.7+.6*lb())*(1+ogr(pr,0,1)*.55-ogr(-pr,0,1)*.15)*1000} // gdy wyraźnie wygrywa, trochę zwalnia
  const sila=(b,t)=>KROK*FORY[b.w]*(b.seria>2?TURBO:1)*(1+ogr(t/60000,0,1)*.7)*Math.pow((ile(0)+ile(1))/2,.3)/ile(b.dr); // większe drużyny trochę żwawiej, żeby runda się nie dłużyła
  function wpisz(b,t,ok,i){const n=b.n++;if(ok){b.seria++;b.ok++;b.wolny=t+PRZERWA;M.pos=ogr(M.pos+zn(b)*sila(b,t),-1,1);if(Math.abs(M.pos)>.985)M.pos=Math.sign(M.pos)}else{b.seria=0;b.zle++;b.wolny=t+POSL}
    const e={z:'odp',id:b.id,n,t:Math.round(t),ok,i,pos:M.pos,turbo:ok&&b.seria>2};M.t=t;sprawdz(t);return e}
  function sprawdz(t){if(!M.gra)return;if(Math.abs(M.pos)>=1||(t>=CZAS&&Math.abs(M.pos)>1e-6)){const d=M.pos>0?1:0;M.gra=false;M.wyg[d]++;M.ost=d;if(M.wyg[d]>RUND/2)M.koniec=d}}
  M.odpowiedz=(id,n,i,t)=>{const b=B[id];if(!M.gra||!b||!b.jest||b.bot||n!==b.n||t<b.wolny-60||t<0||!Number.isInteger(i))return null;const p=M.pytanie(n,id);if(i<0||i>=p.opcje.length)return null;return wpisz(b,t,i===p.dobra,i)};
  /* wszystko, co stało się samo do chwili t: odpowiedzi komputera i koniec czasu */
  M.tik=t=>{const e=[];for(let k=0;k<50&&M.gra;k++){const b=Object.values(B).filter(b=>b.bot&&b.nast<=Math.min(t,CZAS)).sort((a,c)=>a.nast-c.nast)[0];if(!b)break;const q=b.nast,ok=lb()<mies(BP,b.poz);b.nast=q+(ok?PRZERWA:POSL)+czasB(b);e.push(wpisz(b,q,ok,-1))}if(M.gra)sprawdz(t);return e};
  M.wyszedl=id=>{if(B[id])B[id].jest=false};
  M.zostali=d=>Object.values(B).some(b=>b.dr===d&&b.jest);
  M.punkty=id=>{const b=B[id];return b?Math.min(15,b.ok)+(M.koniec===b.dr?5:0):0};
  return M}
return{KROK,TURBO,POSL,PRZERWA,CZAS,RUND,MAXD,FORY,ZW,GRUPY,losy,pytania,mecz};
});
