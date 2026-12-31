'use strict';
/* ---------- WYŚCIG ZWIERZAKÓW – BIEG ----------
   Każdy zwierzak biegnie sam, ale powoli. Dobra odpowiedź go rozpędza (rozpęd z czasem słabnie), trzy dobre pod rząd to turbo.
   Po złej odpowiedzi potyka się o kłodę, leży i wstaje bez rozpędu. Czas jest w milisekundach od „Start!”, droga w metrach.
   Ten sam kod liczy bieg na telefonie i na serwerze, a położenie wynika tylko z odpowiedzi, więc wszyscy widzą to samo. */
(function(G,F){if(typeof module==='object'&&module.exports)module.exports=F(require('./labirynt-pytania.js'));else G.WysSilnik=F(G.LabPytania)})(typeof self!=='undefined'?self:this,P=>{
const DL={maly:150,sredni:180,duzy:190,dorosly:190};
/* gdy każdy odpowiada na pytania dla swojego wieku, dobra odpowiedź młodszego daje trochę mocniejszy rozpęd */
const FORY={maly:1.28,sredni:1.1,duzy:.97,dorosly:.92};
const V0=1.1,KOP=1.35,TURBO=1.32,TAU=5.5,VMAX=6.2,PAD=2700,SLIZG=520,OK_PRZERWA=420,PO_META=2.3; // m/s, dodatek za dobrą odpowiedź, mnożnik turbo, czas słabnięcia (s), leżenie (ms)
const ZW=['lis','mis','panda','zaba','krolik','kot','pingwin','jez'];
const losy=z=>{let a=z>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const ogr=(x,a,b)=>x<a?a:x>b?b:x;
/* jeden biegacz: b.x0, b.t0, b.s – miejsce, chwila i rozpęd od ostatniej zmiany; b.lez – do kiedy leży */
function biegacz(o){return{id:o.id,zw:o.zw,name:o.name,bot:!!o.bot,poz:o.poz||0,w:o.wiek||'',kop:FORY[o.wiek]||1,x0:0,t0:0,s:.9,lez:0,seria:0,ok:0,zle:0,n:0,wolny:0,meta:null,nast:0,zd:null,pop:null}}
function gdzie(b,t){
  if(b.meta!=null&&t>=b.meta){const v=Math.max(1.4,b.vm);return b.L+PO_META*(1-Math.exp(-(t-b.meta)/1000*v/PO_META))}
  if(t<b.lez){const u=ogr((t-(b.lez-PAD))/SLIZG,0,1);return b.x0-b.sl*(1-u)*(1-u)} // x0 to już miejsce, w którym upadł
  const d=Math.max(0,t-b.t0)/1000;return b.x0+V0*d+b.s*TAU*(1-Math.exp(-d/TAU))}
function predkosc(b,t){if(b.meta!=null&&t>=b.meta)return Math.max(1.4,b.vm)*Math.exp(-(t-b.meta)/1000*Math.max(1.4,b.vm)/PO_META);if(t<0)return 0;if(t<b.lez)return 0;return V0+b.s*Math.exp(-Math.max(0,t-b.t0)/1000/TAU)}
/* odpowiedź w chwili t zmienia bieg od tej chwili */
function ruszaj(b,t,ok){
  const x=gdzie(b,t),v=predkosc(b,t);b.pop={x0:b.x0,t0:b.t0,s:b.s,lez:b.lez,sl:b.sl};
  if(ok){b.seria++;b.ok++;b.x0=x;b.t0=t;b.s=Math.min(VMAX-V0,v-V0+KOP*b.kop*(b.seria>2?TURBO:1));b.wolny=t+OK_PRZERWA}
  else{b.seria=0;b.zle++;b.sl=Math.min(ogr(v*.42,.7,2.1),Math.max(0,b.L-.4-x)); // nie wpada na metę na brzuchu
    b.x0=x+b.sl;b.lez=b.t0=t+PAD;b.s=0;b.wolny=b.lez-350}
  b.zd={t,ok,x:ok?gdzie(b,t+390):x+b.sl*.34+.1,turbo:ok&&b.seria>2}}
/* kiedy wbiegnie na metę, jeśli nic już nie odpowie; liczone raz po każdej zmianie biegu */
function czasMety(b,L){if(b.cmT===b.t0&&b.cmS===b.s)return b.cm;b.cmT=b.t0;b.cmS=b.s;if(b.x0>=L)return b.cm=b.t0;let a=0,z=(L-b.x0)/V0+.001;for(let i=0;i<44;i++){const d=(a+z)/2;b.x0+V0*d+b.s*TAU*(1-Math.exp(-d/TAU))<L?a=d:z=d}return b.cm=b.t0+z*1000}
/* komputerowe zwierzaki: poziom 0–4 (może być ułamkiem) mówi, jak szybko i jak dobrze odpowiadają */
const BC={maly:[8.2,7,5.9,5,4.2],sredni:[8.4,7.1,6,5,4.2],duzy:[9,7.6,6.4,5.3,4.4],dorosly:[9.5,8,6.8,5.6,4.6]},BP=[.66,.75,.83,.90,.95];
const mies=(T,p)=>{p=ogr(p,0,4);const i=Math.min(3,Math.floor(p));return T[i]+(T[i+1]-T[i])*(p-i)};
function mecz({ziarno,wiek,temat,gracze,obce}){
  const L=DL[wiek]||DL.maly,los=losy(ziarno),lb=losy(ziarno^0x5bd1e995),B={},kol=[],ZP={};
  for(const g of gracze){const b=biegacz(g);b.L=L;b.vm=V0;b.sl=0;B[b.id]=b;kol.push(b.id);if(b.bot)b.nast=1500+czasB(b,0)}
  let t_=0,miejsc=0;const wyn=[];
  function czasB(b,t){let c=mies(BC[wiek],b.poz)*(.68+.64*lb());const lu=kol.map(i=>B[i]).filter(q=>!q.bot);if(lu.length&&t>0){const dx=gdzie(b,t)-Math.max(...lu.map(q=>gdzie(q,t)));if(dx>9)c*=1+ogr((dx-9)/22,0,.85);else if(dx<-13)c*=1-ogr((-dx-13)/60,0,.34)}return c*1000} // kto za daleko uciekł, zwalnia, kto został, trochę goni
  /* pytania są te same dla wszystkich, ale każdy idzie własnym tempem */
  /* gracz z własną grupą wieku ma osobny zestaw, losowany z tego samego ziarna */
  const zest=g=>ZP[g]||(ZP[g]={T:P.WIEK[g].t,pyt:[],byly:{},los:g===wiek?los:losy(ziarno^(['maly','sredni','duzy','dorosly'].indexOf(g)+1)*0x2545f491)});
  function pytanie(n,id){const {T,pyt,byly,los}=zest(id!=null&&B[id]&&P.WIEK[B[id].w]?B[id].w:wiek);while(pyt.length<=n){const te=temat==='mix'||!T.includes(temat)?T[(pyt.length+ziarno)%T.length]:temat,bt=byly[te]||(byly[te]=[]),p=P.pytanie(te,3,los,bt.slice(-Math.min(7,P.G[te].l.length-2)));bt.push(p.id);pyt.push(p)}return pyt[n]}
  function wpisz(b,t,ok,i){const n=b.n++;ruszaj(b,t,ok);b.vm=Math.max(V0,predkosc(b,t));return{z:'odp',id:b.id,n,t,ok,i}}
  /* własna albo sieciowa odpowiedź gracza; i – numer kafelka */
  function odpowiedz(id,n,i,t){const b=B[id];if(!b||b.meta!=null||t<0||n!==b.n||t<b.wolny||!Number.isInteger(i))return null;const p=pytanie(n,id);if(i<0||i>=p.opcje.length)return null;t=Math.max(t,b.t0>b.lez?b.t0:0);if(czasMety(b,L)<=t)return null;return wpisz(b,t,i===p.dobra,i)}
  /* zdarzenie policzone gdzie indziej (serwer): wpisujemy bez sprawdzania */
  function przyjmij(e){const b=B[e.id];if(!b)return false;if(e.z==='meta'){if(b.meta==null){b.vm=Math.max(V0,predkosc(b,e.t));b.meta=e.t;b.miejsce=e.m;wyn.push(b.id);wyn.sort((a,c)=>B[a].meta-B[c].meta);miejsc=wyn.length}return true}
    if(e.n<b.n){if(e.n===b.n-1&&b.zd&&b.zd.t!==e.t&&b.pop&&b.meta==null){const{ok,zle,seria}=b;Object.assign(b,b.pop);b.ok-=e.ok?1:0;b.zle-=e.ok?0:1;b.seria=e.ok?seria-1:0;ruszaj(b,e.t,e.ok);b.ok=ok;b.zle=zle;b.seria=seria}return false}
    b.n=e.n;wpisz(b,e.t,e.ok,e.i);return true}
  /* wszystko, co miało się stać do chwili t: odpowiedzi komputera i wbiegnięcia na metę, po kolei */
  function nastepny(){let c=Infinity,q=null;for(const id of kol){const b=B[id];if(b.meta!=null)continue;const m=czasMety(b,L);if(m<c){c=m;q={b,m:1}}if(b.bot&&b.nast<c){c=b.nast;q={b}}}return q?{...q,t:c}:null}
  function tik(t){const e=[];if(obce)return e;for(let k=0;k<200;k++){const q=nastepny();if(!q||q.t>t)break;const b=q.b;if(q.m){b.vm=Math.max(V0,predkosc(b,q.t));b.meta=q.t;b.miejsce=++miejsc;wyn.push(b.id);e.push({z:'meta',id:b.id,t:q.t,m:b.miejsce})}
      else{const ok=lb()<mies(BP,b.poz)-(b.seria>3?.10:0);e.push(wpisz(b,q.t,ok,-1));b.nast=(ok?q.t+OK_PRZERWA:b.lez-350)+czasB(b,q.t)}}t_=t;return e}
  /* kolejność w tej chwili: kto na mecie, ten wyżej; reszta według drogi */
  function kolejnosc(t){return[...kol].sort((a,c)=>{const x=B[a],y=B[c];if(x.meta!=null||y.meta!=null)return x.meta==null?1:y.meta==null?-1:x.meta-y.meta;return gdzie(y,t)-gdzie(x,t)})}
  const punkty=id=>{const b=B[id],m=kolejnosc(1e9).indexOf(id);return Math.min(15,b.ok)+([6,4,2][m]||0)};
  return{L,B,kol,wyn,pytanie,odpowiedz,przyjmij,tik,nastepny,kolejnosc,punkty,gdzie:(id,t)=>gdzie(B[id],t),predkosc:(id,t)=>predkosc(B[id],t),wiek,temat,ziarno}
}
return{DL,PAD,SLIZG,OK_PRZERWA,V0,ZW,losy,mecz,gdzie,predkosc,czasMety,ruszaj,biegacz};
});
