'use strict';
/* Plansze do gry Tratwa: kształt z kwadratów i klocki, które wypełniają go bez reszty.
   To samo ziarno daje zawsze te same plansze, więc online wszyscy układają to samo. */
(function(R){
const F={I2:'##',I3:'###',V3:'##/#.',I4:'####',O4:'##/##',T4:'###/.#.',L4:'###/#..',S4:'.##/##.',F5:'.##/##./.#.',L5:'####/#...',N5:'.###/##..',P5:'###/##.',T5:'###/.#./.#.',U5:'#.#/###',V5:'###/#../#..',W5:'.##/##./#..',Y5:'####/.#..',Z5:'##./.#./.##'};
const norm=c=>{const x=Math.min(...c.map(p=>p[0])),y=Math.min(...c.map(p=>p[1]));return c.map(p=>[p[0]-x,p[1]-y]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])};
const KS={};for(const k in F)KS[k]=norm(F[k].split('/').flatMap((r,y)=>[...r].flatMap((z,x)=>z==='#'?[[x,y]]:[])));
const obrot=c=>norm(c.map(([x,y])=>[-y,x])),lustro=c=>norm(c.map(([x,y])=>[-x,y])),kl=c=>c.join(';');
function polozenia(c,flip){const o=[],w=new Set();for(let f=0;f<(flip?2:1);f++){for(let i=0;i<4;i++){const k=kl(c);if(!w.has(k)){w.add(k);o.push(c)}c=obrot(c)}c=lustro(c)}return o}
const los=z=>{let a=z>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const wym=c=>[Math.max(...c.map(p=>p[0]))+1,Math.max(...c.map(p=>p[1]))+1];
const POZ={ // n – ile klocków, z – z jakich, box – największy rozmiar kształtu, obr/odw – czy trzeba obracać i odwracać, sek – czas na tratwę
  latwy:{n:[3,3],z:['I2','I3','I3','V3','V3','I4','O4','T4','L4','S4'],box:5,pol:[9,12],obr:false,odw:false,sek:60},
  sredni:{n:[4,4],z:['I2','I3','V3','I4','O4','T4','L4','S4','P5','U5','L5','V5'],box:6,pol:[13,17],obr:false,odw:false,sek:80},
  trudny:{n:[5,5],z:['V3','I4','T4','L4','S4','F5','L5','N5','P5','T5','U5','V5','W5','Y5','Z5'],box:6,pol:[19,24],obr:true,odw:false,sek:180},
  mistrz:{n:[6,6],z:['L4','S4','T4','F5','L5','N5','P5','T5','U5','V5','W5','Y5','Z5'],box:7,pol:[25,30],obr:true,odw:false,sek:220}}; // tylko dla dorosłych w grze według wieku
function dziury(S,w,h){ // czy w środku kształtu jest puste pole
  const p=[[-1,-1]],b=new Set(['-1,-1']);while(p.length){const[x,y]=p.pop();for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+c,k=X+','+Y;if(X<-1||Y<-1||X>w||Y>h||b.has(k)||S.has(k))continue;b.add(k);p.push([X,Y])}}return(w+2)*(h+2)-b.size-S.size>0}
function proba(P,r){
  const n=P.n[0]+Math.floor(r()*(P.n[1]-P.n[0]+1)),z=P.z.slice(),ty=[];while(ty.length<n){const t=z.splice(Math.floor(r()*z.length),1)[0];if(ty.includes(t))continue;ty.push(t)}
  const pole=ty.reduce((s,t)=>s+KS[t].length,0);if(pole<P.pol[0]||pole>P.pol[1])return null;
  let S=new Map();const wy=[];
  for(let i=0;i<n;i++){const o=polozenia(KS[ty[i]],true),op=[];
    if(!i){const c=o[Math.floor(r()*o.length)];c.forEach(p=>S.set(p+'',i));wy.push(c);continue}
    const zaj=[...S.keys()].map(k=>k.split(',').map(Number)),x0=Math.min(...zaj.map(p=>p[0])),x1=Math.max(...zaj.map(p=>p[0])),y0=Math.min(...zaj.map(p=>p[1])),y1=Math.max(...zaj.map(p=>p[1]));
    for(const c of o)for(let X=x0-5;X<=x1+5;X++)for(let Y=y0-5;Y<=y1+5;Y++){const q=c.map(([a,b])=>[a+X,b+Y]);if(q.some(p=>S.has(p+'')))continue;let st=0;for(const[a,b]of q)for(const[d,e]of[[1,0],[-1,0],[0,1],[0,-1]])if(S.has((a+d)+','+(b+e)))st++;if(!st)continue;
      const w=Math.max(x1,...q.map(p=>p[0]))-Math.min(x0,...q.map(p=>p[0]))+1,h=Math.max(y1,...q.map(p=>p[1]))-Math.min(y0,...q.map(p=>p[1]))+1;if(w>P.box||h>P.box)continue;op.push([st*1.6-(w*h)*.32-Math.abs(w-h)*.3+r()*2.6,q])}
    if(!op.length)return null;op.sort((a,b)=>b[0]-a[0]);const q=op[0][1];q.forEach(p=>S.set(p+'',i));wy.push(q)}
  const w0=[...S.keys()].map(k=>k.split(',').map(Number)),mx=Math.min(...w0.map(p=>p[0])),my=Math.min(...w0.map(p=>p[1])),cel=norm(w0),[w,h]=wym(cel);if(dziury(new Set(cel.map(String)),w,h))return null;
  return{w,h,cel,klocki:ty.map((t,i)=>{const roz=wy[i].map(([x,y])=>[x-mx,y-my]),c=norm(roz);let s=c;if(P.obr){const o=polozenia(c,P.odw).filter(q=>kl(q)!==kl(c));if(o.length)s=o[Math.floor(r()*o.length)]}return{t,c:s,x:Math.min(...roz.map(p=>p[0])),y:Math.min(...roz.map(p=>p[1])),roz:c}})};
}
function plansza(ziarno,poziom){const r=los(ziarno),P=POZ[poziom];for(let i=0;i<4000;i++){const p=proba(P,r);if(p){for(let j=p.klocki.length-1;j>0;j--){const k=Math.floor(r()*(j+1));[p.klocki[j],p.klocki[k]]=[p.klocki[k],p.klocki[j]]}return p}}throw Error('brak planszy')}
function rozwiaz(p,flip,max=1e9){ // liczba rozwiązań (do testów)
  const cel=new Set(p.cel.map(String)),naz=p.klocki.map(k=>polozenia(k.c,flip));let n=0,kr=0;const uz=new Set(),wol=new Set(cel);
  const idz=()=>{if(n>=max||++kr>4e6)return;if(!wol.size){n++;return}let m=null;for(const k of wol){const[x,y]=k.split(',').map(Number);if(!m||y<m[1]||y===m[1]&&x<m[0])m=[x,y]}
    for(let i=0;i<naz.length;i++){if(uz.has(i))continue;for(const c of naz[i]){const[ax,ay]=c[0],q=c.map(([x,y])=>(x-ax+m[0])+','+(y-ay+m[1]));if(q.some(k=>!wol.has(k)))continue;q.forEach(k=>wol.delete(k));uz.add(i);idz();uz.delete(i);q.forEach(k=>wol.add(k))}}};idz();return n}
const U={KS,POZ,obrot,lustro,wym,polozenia,plansza,rozwiaz,kl};if(typeof module!=='undefined')module.exports=U;else R.TrUklad=U;
})(typeof window!=='undefined'?window:null);
