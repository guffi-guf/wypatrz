'use strict';
/* ---------- LABIRYNT JEŻYKA – UKŁADANIE LABIRYNTU ----------
   uloz({ziarno, wiek, temat}) zwraca ten sam labirynt na każdym telefonie. Labirynt jest drzewem: między dwoma miejscami jest zawsze jedna droga.
   Pytanie stoi na rozwidleniu: jedna odnoga prowadzi dalej do domku, pozostałe kończą się ślepo u kreta. */
(function(G,F){if(typeof module==='object'&&module.exports)module.exports=F(require('./labirynt-pytania.js'));else G.LabSilnik=F(G.LabPytania)})(typeof self!=='undefined'?self:this,P=>{
// W, H – kratki; pyt – ile pytań; dl – długość drogi do domku; opc – ile dróg do wyboru; trzy – ile pytań musi mieć trzy drogi
// boki – jak duża bywa ślepa odnoga bez pytania (może się sama rozwidlać), gest – jak często z drogi wychodzi odnoga, bm – ile odnóg co najmniej
const POZ={maly:{W:6,H:12,pyt:5,dl:[24,38],opc:[2,3],trzy:1,boki:3,gest:.5,bm:3,mix:.1,dol:3},sredni:{W:8,H:16,pyt:7,dl:[44,68],opc:[3,3],trzy:5,boki:6,gest:.85,bm:7,mix:.12,dol:3},duzy:{W:9,H:20,pyt:9,dl:[64,98],opc:[3,3],trzy:6,boki:9,gest:.95,bm:10,mix:.12,dol:2}};
const losy=z=>{let a=z>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const KIER=[[0,-1],[1,0],[0,1],[-1,0]]; // góra, prawo, dół, lewo
function uloz(o){
  const K=POZ[o.wiek]||POZ.maly,{W,H}=K,los=losy(o.ziarno),N=W*H,L=n=>Math.floor(los()*n),sas=(c,d)=>{const x=c%W+KIER[d][0],y=Math.floor(c/W)+KIER[d][1];return x<0||y<0||x>=W||y>=H?-1:y*W+x};
  const tasuj=a=>{for(let i=a.length-1;i>0;i--){const j=L(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  const sasP=Array.from({length:N},(_,c)=>[0,1,2,3].map(d=>sas(c,d)).filter(n=>n>=0)),wol=[0,0,0,0];
  for(let proba=0;;proba++){
    /* 1. losowy labirynt: spacer w głąb, a czasem powrót w środek drogi (mix) – wtedy jest więcej odnóg */
    const start=(H-1)*W+L(W),meta=L(W),rod=Array(N).fill(-2),st=[start];rod[start]=-1;
    while(st.length){const u=los()<K.mix?L(st.length):st.length-1,c=st[u];let ile=0;for(const n of sasP[c])if(rod[n]===-2)wol[ile++]=n;if(!ile)st.splice(u,1);else{const d=wol[ile>1?L(ile):0];rod[d]=c;st.push(d)}}
    const sc=[];for(let c=meta;c>=0;c=rod[c])sc.unshift(c);if(sc.length<K.dl[0]||sc.length>K.dl[1])continue;
    const na=new Set(sc),dz=Array.from({length:N},()=>[]);for(let c=0;c<N;c++)if(rod[c]>=0)dz[rod[c]].push(c);
    /* 2. rozwidlenia z pytaniami: sąsiednie kratki spoza drogi przepinamy tak, żeby wychodziły właśnie stąd */
    const uz=new Set(),pyt=[],mozliwe=[];for(let i=2;i<sc.length-2;i++){const v=sc[i],w=sasP[v].filter(n=>!na.has(n));if(w.length)mozliwe.push({i,v,w})}
    let ost=-9,trz=0;const co=(sc.length-4)/K.pyt;for(let q=0;q<K.pyt;q++){let chce=K.opc[0]===K.opc[1]?K.opc[0]:q<1?2:K.opc[L(2)];const od=Math.max(ost+4,2+q*co-1),kand=ile=>mozliwe.filter(m=>m.i>=od&&m.i<=2+(q+1)*co&&m.w.filter(n=>!uz.has(n)).length>=ile-1);let kan=kand(chce);if(!kan.length&&chce>2)kan=kand(chce=2);if(!kan.length)break;if(chce>2)trz++;
      // sam kierunek nie może podpowiadać: domek jest na górze, więc częściej wybieramy miejsca, gdzie dobra droga idzie w dół, a rzadziej te, gdzie w dół idzie zła
      const war=kan.map(m=>{const w=tasuj(m.w.filter(n=>!uz.has(n))).sort((a,b)=>(a===m.v+W)-(b===m.v+W)).slice(0,chce-1),d=sc[m.i+1]-m.v;return{m,w,s:d===W?K.dol:(w.includes(m.v+W)?.08:1)*(d===-W?.45:1)}});let u=los()*war.reduce((a,x)=>a+x.s,0),x=war[0];for(const y of war){x=y;u-=y.s;if(u<=0)break}const m=x.m,w=x.w;w.forEach(n=>uz.add(n));pyt.push({i:m.i,v:m.v,zle:w});ost=m.i}
    if(pyt.length<K.pyt||trz<K.trzy)continue;
    const zakaz=new Set(pyt.map(p=>p.v));
    const pod=(c,s)=>{for(const n of dz[c])if(!uz.has(n)&&!na.has(n)&&!s.has(n)){s.add(n);pod(n,s)}return s};
    for(const p of pyt)for(const n of p.zle){dz[rod[n]]=dz[rod[n]].filter(x=>x!==n);rod[n]=p.v;dz[p.v].push(n)}
    /* 3. zostaje droga, odnogi z pytań (najwyżej 3 kratki) i – u starszych – krótkie ślepe uliczki */
    const pol=Array.from({length:N},()=>[]),lacz=(a,b)=>{pol[a].push(b);pol[b].push(a)},zyje=new Set(sc);for(let i=1;i<sc.length;i++)lacz(sc[i-1],sc[i]);
    const wejdz=(c,ile)=>{const t=[c];zyje.add(c);while(t.length<ile){const n=tasuj(dz[t[t.length-1]].filter(x=>!uz.has(x)&&!na.has(x)&&!zyje.has(x)))[0];if(n==null)break;zyje.add(n);lacz(t[t.length-1],n);t.push(n)}return t};
    for(const p of pyt)p.odn=p.zle.map(n=>{lacz(p.v,n);return wejdz(n,2+L(2))});
    // ślepe odnogi bez pytania: same się rozwidlają, więc drogi do następnego pytania trzeba poszukać; na każdym końcu czeka jabłko
    const pierwsze=new Set(pyt.map(p=>sc[p.i+1])),slepe=[];let odnog=0;
    const odnoga=(v,n)=>{let ile=1+L(K.boki);const t=[n];zyje.add(n);lacz(v,n);while(--ile>0){const br=[];t.forEach((c,i)=>dz[c].forEach(x=>{if(!uz.has(x)&&!na.has(x)&&!zyje.has(x))br.push([c,x,i])}));if(!br.length)break;const[c,x]=los()<.65?br[br.length-1]:br[L(br.length)];zyje.add(x);lacz(c,x);t.push(x)}for(const c of t)if(pol[c].length===1)slepe.push(c)};
    for(let i=1;i<sc.length-1;i++){const v=sc[i];if(zakaz.has(v)||pierwsze.has(v)||zakaz.has(sc[i+1]))continue;for(const n of tasuj([...dz[v]]))if(!na.has(n)&&!uz.has(n)&&!zyje.has(n)&&los()<K.gest){odnoga(v,n);odnog++}}
    if(odnog<K.bm)continue;
    /* 4. pytania i jabłka */
    const byly=[...(o.byly||[])],T=P.WIEK[o.wiek]?P.WIEK[o.wiek].t:P.WIEK.maly.t,tem=T.includes(o.temat)?null:tasuj([...T]);let ok=true;
    const Q=pyt.map((p,q)=>{const temat=tem?tem[q%tem.length]:o.temat,n=p.zle.length+1,z=P.pytanie(temat,n,los,byly);byly.push(z.id);const drogi=[{c:sc[p.i+1],kres:-1,dobra:true},...p.odn.map(t=>({c:t[0],kres:t[t.length-1],dl:t.length,dobra:false}))],zl=z.opcje.filter((x,i)=>i!==z.dobra);
      drogi[0].odp=z.opcje[z.dobra];for(let i=1;i<drogi.length;i++){drogi[i].odp=zl[i-1]||null}
      return{v:p.v,przed:sc[p.i-1],i:p.i,id:z.id,temat,tekst:z.tekst,znak:z.znak,mow:z.mow,po:z.po,drogi:drogi.map((d,i)=>({...d,nr:i}))}});
    // przy pytaniach z dwiema odpowiedziami (ortografia) trzecia droga znika
    for(const q of Q){const zb=q.drogi.filter(d=>!d.odp);q.drogi=q.drogi.filter(d=>d.odp);for(const d of zb){let c=d.c,pop=q.v;while(c!=null){pol[pop]=pol[pop].filter(x=>x!==c);const n=pol[c].find(x=>x!==pop);pol[c]=[];zyje.delete(c);pop=c;c=n}}if(q.drogi.length<2)ok=false}
    if(!ok)continue;
    /* 5. chmury nie mogą zdradzać odpowiedzi także układem: zła odnoga nie może być z każdej strony zamknięta tym, co już widać */
    const zap=new Set(Q.flatMap(q=>q.drogi.map(d=>d.c))),odk=new Set(),odkryj=c=>{const s=[c];odk.add(c);while(s.length)for(const b of pol[s.pop()])if(!odk.has(b)&&!zap.has(b)){odk.add(b);s.push(b)}},miejsce=c=>{const b=new Set([c]),s=[c];while(s.length&&b.size<=8)for(const n of sasP[s.pop()])if(!b.has(n)&&!odk.has(n)){b.add(n);s.push(n)}return b.size};
    odkryj(start);for(const q of Q){if(q.drogi.some(d=>!d.dobra&&miejsce(d.c)<=8)){ok=false;break}const d=q.drogi.find(d=>d.dobra);zap.delete(d.c);odkryj(d.c)}
    if(!ok)continue;
    // kolor drogi jest znakiem dla przewodnika: „idź do żółtej”
    for(const q of Q){const k=tasuj([0,1,2]);q.drogi.sort((a,b)=>a.c-b.c);q.drogi.forEach((d,i)=>{d.kol=k[i];d.nr=i})}
    const bez=new Set([start,meta,...zakaz,...Q.flatMap(q=>q.drogi.map(d=>d.c))]),jab=sc.filter((c,i)=>!bez.has(c)&&i%3===1).concat(slepe.filter(c=>zyje.has(c)));
    return{W,H,start,meta,droga:sc,pol,zyje,pyt:Q,jablka:jab,slepe,wiek:o.wiek,temat:o.temat,ziarno:o.ziarno,proba};
  }
}
/* jedyna droga między dwiema kratkami */
function trasa(m,a,b,max){const s=[[a]],b_=new Set([a]);for(let i=0;i<s.length;i++){const t=s[i],c=t[t.length-1];if(c===b)return t;if(max&&t.length>max)continue;for(const n of m.pol[c])if(!b_.has(n)){b_.add(n);s.push([...t,n])}}return null}
/* przebieg: co się dzieje, gdy jeżyk wejdzie na kratkę. Ta sama reguła liczy grę w telefonie, na serwerze i u przewodnika */
function postep(m){
  const zeb=new Set(),Q=m.pyt.map(()=>({proby:0,zrobione:false,zadane:false,zamk:new Set()}));let c=m.start,jab=0,dom=false,bledy=0;
  return{get c(){return c},get jab(){return jab},get dom(){return dom},get bledy(){return bledy},zeb,Q,
    zamknieta:n=>m.pyt.some((q,i)=>q.drogi.some(d=>d.c===n&&Q[i].zamk.has(d.nr))),
    krok(n){if(dom||!m.pol[c].includes(n))return null;c=n;const e=[];
      if(m.jablka.includes(n)&&!zeb.has(n)){zeb.add(n);jab++;e.push({z:'jab',c:n})}
      m.pyt.forEach((q,i)=>{const s=Q[i];if(s.zrobione)return;if(!s.zadane&&(n===q.przed||n===q.v)){s.zadane=true;e.push({z:'pyt',q:i})}const d=q.drogi.find(d=>d.c===n);if(!d)return;
        if(d.dobra){const ile=JAB[Math.min(s.proby,2)];s.zrobione=true;jab+=ile;e.push({z:'dobrze',q:i,nr:d.nr,ile})}else if(!s.zamk.has(d.nr)){s.zamk.add(d.nr);s.proby++;bledy++;e.push({z:'zle',q:i,nr:d.nr})}});
      if(n===m.meta){dom=true;e.push({z:'dom'})}return e},
    odtworz(l){for(const n of l)this.krok(n)}}
}
const gwiazdki=b=>b===0?3:b<3?2:1;
const JAB=[3,2,1]; // jabłka za pytanie: od razu, za drugim i za trzecim razem
return{uloz,trasa,postep,gwiazdki,losy,POZ,JAB,KIER};
});
