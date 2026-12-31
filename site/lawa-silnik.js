'use strict';
/* ---------- PODŁOGA TO LAWA: zasady ----------
   Wspólne dla telefonu i serwera: droga po kamieniach powstaje z ziarna, więc na każdym telefonie jest taka sama.
   Gra to pięć plansz. Rząd 0 leży przy wyspie, z której się skacze; za ostatnim rzędem czeka następna wyspa. */
(function(g){
const ZW=['lis','mis','panda','zaba','krolik','kot','pingwin','jez'],ILE=5;
/* Każda pomyłka (zły kamień albo złapanie przez lawę) zabiera życie i rozpędza lawę. Sam: trzy życia na całą grę. Na kilku telefonach: trzy na każdą planszę, żeby nikt nie wypadł na dobre.
   TEMPO – ile razy szybciej płynie lawa po stracie 0, 1, 2 i 3 żyć */
const ZYCIA=3,TEMPO=[1,1.45,2,2];
/* k – kolumny, r – rzędy; krok i trzymaj – jak długo świecą kamienie (ms); lawa – rzędy na sekundę; lapie – czy lawa dogania; podp – po ilu pomyłkach pod rząd podpowiedź */
const WIEK={maly:{n:'3–5 lat',p:[[2,3],[2,4],[3,4],[3,4],[3,5]],krok:950,trzymaj:1500,znika:0,lawa:.24,lapie:false,podp:1},
 sredni:{n:'5–7 lat',p:[[3,4],[3,5],[3,5],[4,5],[4,6]],krok:720,trzymaj:1100,znika:0,lawa:.30,lapie:true,podp:3},
 duzy:{n:'7–9 lat',p:[[3,5],[4,5],[4,6],[4,7],[5,7]],krok:540,trzymaj:350,znika:2,lawa:.44,lapie:true,podp:99},
 dorosly:{n:'Dorośli',p:[[4,6],[4,7],[5,7],[5,8],[5,8]],krok:400,trzymaj:150,znika:1,lawa:.56,lapie:true,podp:99}};
const losy=s=>{s=s>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* trud 0–3: po bardzo udanej grze plansze robią się dłuższe i szersze */
function plansze(ziarno,wiek,trud){
  const l=losy(ziarno),W=WIEK[wiek],t=trud||0;
  return W.p.map(([k,r],i)=>{r=Math.min(8,r+(t>0&&i>2?1:0)+(t>1&&i>0?1:0));k=Math.min(5,k+(t>2&&i>1?1:0));
    for(;;){const d=[Math.floor(l()*k)];while(d.length<r){const c=d[d.length-1],m=[c-1,c,c+1].filter(x=>x>=0&&x<k&&!(x===c&&d[d.length-2]===c&&k>2)),w=m.map(x=>x===c?.55:1);let q=l()*w.reduce((a,b)=>a+b,0),j=0;while(q>w[j]&&j<m.length-1)q-=w[j++];d.push(m[j])}
      if(new Set(d).size>1)return{k,r,d,typ:Array.from({length:r},()=>Array.from({length:k},()=>Math.floor(l()*4)))}}})}
const WST=1500; // chwila na „Popatrz i zapamiętaj!”
const czasPokazu=(p,wiek)=>{const W=WIEK[wiek];return WST+p.r*W.krok+W.trzymaj}; // od początku pokazu do „Teraz skacz!”
const moze=(p,w,z,c)=>c>=0&&c<p.k&&(w<0||Math.abs(c-z)<=1); // z wyspy można skoczyć na każdy kamień pierwszego rzędu, dalej na sąsiednie
/* brzeg lawy (w rzędach) po kolejnych dt sekundach; w – rząd, na którym stoi zwierzak. Na wyspie jest bezpiecznie: lawa czeka przy brzegu, a u najmłodszych nigdy nie dogania */
const LAWA0=-2.3,LAPIE=.35;
function lawa(x,dt,w,wiek,strata){const W=WIEK[wiek],gr=w<0?-1.5:W.lapie?99:w-.95;return x>=gr?x:Math.min(gr,x+dt*(x<-1.5?.5:W.lawa)*TEMPO[Math.min(ZYCIA,strata||0)])}
const gwiazdki=b=>b<1?3:b<3?2:1;
/* stan jednego gracza na jednej planszy */
class Bieg{
  constructor(p,zy){this.p=p;this.zy=zy==null?ZYCIA:zy;this.w=-1;this.bl=0;this.ost=0;this.zle=new Set();this.meta=false}
  get odpadl(){return this.zy<=0}
  get strata(){return ZYCIA-this.zy}
  get kol(){return this.w<0?null:this.p.d[this.w]}
  skok(c){ // null – nie można, inaczej {ok, w, c, meta}
    const w=this.w+1;if(this.meta||this.odpadl||w>=this.p.r||!Number.isInteger(c)||!moze(this.p,this.w,this.kol,c)||this.zle.has(w*8+c))return null;
    if(this.p.d[w]!==c){this.bl++;this.zy--;this.ost++;this.zle.add(w*8+c);return{ok:false,w,c}}
    this.w=w;this.ost=0;return{ok:true,w,c,meta:w===this.p.r-1}}
  dom(){if(this.meta||this.odpadl||this.w!==this.p.r-1)return false;return this.meta=true} // ostatni skok, na wyspę
  zlapany(){if(this.meta||this.odpadl)return false;this.bl++;this.zy--;this.ost=0;this.w=-1;this.zle.clear();return true}
  get gw(){return gwiazdki(this.bl)}
}
const E={ZW,ILE,ZYCIA,TEMPO,WIEK,losy,plansze,czasPokazu,moze,lawa,LAWA0,LAPIE,WST,gwiazdki,Bieg};
if(typeof module!=='undefined'&&module.exports)module.exports=E;else g.LawSilnik=E;
})(typeof window!=='undefined'?window:globalThis);
