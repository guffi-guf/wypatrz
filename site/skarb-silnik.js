/* Ukryty skarb – wspólne zasady dla telefonu i serwera: wyspa 5 × 6 kopczyków, cztery skarby, dwa kraby i podpowiedzi „ciepło – zimno”. */
(function(o,f){if(typeof module==='object'&&module.exports)module.exports=f();else o.SkSilnik=f()})(typeof self!=='undefined'?self:this,function(){
const KX=5,KY=6,N=KX*KY,SK=4,KR=2;
/* łopatki na jedną wyspę według wieku: im starszy, tym mniej */
const LOP={maly:15,sredni:13,duzy:11,dorosly:9,'':12};
/* ile kopczyków dzieli dwa miejsca, liczone krokami w bok i w górę */
const ile=(a,b)=>Math.abs(a%KX-b%KX)+Math.abs((a/KX|0)-(b/KX|0));
const calk=(x,n)=>Array.isArray(x)&&x.length<=n&&x.every(i=>Number.isInteger(i)&&i>=0&&i<N);
/* losowe schowki; los(n) daje liczbę 0…n-1; zostawia to, co gracz już schował (braki są równe -1) */
function dopelnij(s,los){const t=Array.from({length:SK},(_,i)=>s&&s.t&&s.t[i]>=0?s.t[i]:-1),k=Array.from({length:KR},(_,i)=>s&&s.k&&s.k[i]>=0?s.k[i]:-1),z=new Set([...t,...k].filter(i=>i>=0));
  const wolne=()=>{let i;do i=los(N);while(z.has(i));z.add(i);return i};
  for(let i=0;i<SK;i++)if(t[i]<0){ // skarby nie kleją się do siebie, żeby podpowiedzi coś znaczyły
    let q=wolne();for(let p=0;p<12&&t.some(x=>x>=0&&ile(x,q)<2);p++){z.delete(q);q=wolne()}t[i]=q}
  for(let i=0;i<KR;i++)if(k[i]<0)k[i]=wolne();return{t,k}}
/* sprawdza schowki przysłane przez telefon: powtórki i śmieci zamienia na braki */
function czyste(m){const z=new Set(),w=(l,n)=>Array.from({length:n},(_,i)=>{const x=Array.isArray(l)?l[i]:-1;if(!Number.isInteger(x)||x<0||x>=N||z.has(x))return-1;z.add(x);return x});return{t:w(m&&m.t,SK),k:w(m&&m.k,KR)}}
/* stan kopania na jednej wyspie */
const nowe=lop=>({lop,wyk:[],zn:[]}); // wyk – [miejsce, wynik], zn – numery znalezionych skarbów
/* wynik kopnięcia: {s: numer skarbu} | {x:1} krab | {c: 2 gorąco, 1 ciepło, 0 zimno}; null – nie wolno */
function kop(g,s,i){if(!Number.isInteger(i)||i<0||i>=N||g.lop<=0||g.zn.length>=SK||g.wyk.some(w=>w[0]===i))return null;
  let w;const n=s.t.indexOf(i);g.lop--;if(n>=0){g.zn.push(n);w={s:n}}else if(s.k.includes(i)){g.lop=Math.max(0,g.lop-1);w={x:1}}
  else{const d=Math.min(...s.t.filter((_,k)=>!g.zn.includes(k)).map(t=>ile(t,i)));w={c:d<=1?2:d===2?1:0}}
  g.wyk.push([i,w]);return w}
const koniec=g=>g.lop<=0||g.zn.length>=SK;
/* kto na czyjej wyspie kopie: w rundzie r gracz i jedzie na wyspę gracza (i+r)%n; najwyżej trzy rundy */
const rund=n=>Math.min(3,n-1),cel=(i,r,n)=>(i+r)%n;
return{KX,KY,N,SK,KR,LOP,ile,dopelnij,czyste,nowe,kop,koniec,rund,cel,calk}});
