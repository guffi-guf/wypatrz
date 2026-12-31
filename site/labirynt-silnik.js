'use strict';
/* ---------- LABIRYNT JEŻYKA – UKŁADANIE LABIRYNTU ----------
   uloz({ziarno, wiek, temat}) zwraca ten sam ogród na każdym telefonie i na serwerze. Z osob:true (rodzic i dziecko w jednej grze) ogród zależy tylko od ziarna
   i wieku, a pytania są dla wiekP: te same furtki i skrzynie, ta sama dobra furtka i kolory, ale na każdym telefonie pytanie na innym poziomie. Droga biegnie łagodnymi zakrętami od pytania do pytania.
   Pytanie stoi na placyku: z placyku wychodzą dwie albo trzy furtki, jedna prowadzi dalej do domku, za pozostałymi siedzi kret.
   Po drodze są zaułki: w jednych stoi skrzynia z dodatkowym pytaniem, w innych leżą jabłka.
   Miejsca to numery 0, 1, 2…; poz[c] – gdzie leżą (x w prawo, z w dół; droga prowadzi w górę), r[c] – pół szerokości ścieżki, kat[c] – dokąd się tam patrzy.
   Wszystko liczy się na liczbach całkowitych (tysięczne części), żeby różne telefony nie rozjechały się przez zaokrąglenia. */
(function(G,F){if(typeof module==='object'&&module.exports)module.exports=F(require('./labirynt-pytania.js'));else G.LabSilnik=F(G.LabPytania)})(typeof self!=='undefined'?self:this,P=>{
// pyt – ile pytań; dl – ile kroków między pytaniami; opc – ile furtek do wyboru; trzy – ile pytań musi mieć trzy furtki; skrz – skrzynie z pytaniem; zaul – zaułki z jabłkami; gl – jak głębokie bywają zaułki; wij – jak kręta jest droga
const POZ={maly:{pyt:5,dl:[6,8],opc:[2,3],trzy:1,skrz:2,zaul:1,gl:[2,2],wij:1},sredni:{pyt:7,dl:[7,10],opc:[3,3],trzy:7,skrz:3,zaul:3,gl:[2,3],wij:2},duzy:{pyt:9,dl:[8,12],opc:[3,3],trzy:9,skrz:4,zaul:5,gl:[3,4],wij:3}};POZ.dorosly={...POZ.duzy,dl:[9,13],zaul:6};
const losy=z=>{let a=z>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const ST=5,SI=[0,87,174,259,342,423,500,574,643,707,766,819,866,906,940,966,985,996,1000],sinS=k=>{k=((k%72)+72)%72;return k<=18?SI[k]:k<=36?SI[36-k]:k<=54?-SI[k-36]:-SI[72-k]},cosS=k=>sinS(k+18); // kierunki co 5 stopni, 0 = w górę
const PL=1650,FU=600,SC=800,ZA=680,DOF=2400; // pół szerokości: placyk, furtka, ścieżka, zaułek; odległość od środka placyku do furtki
function uloz(o){
  const K=POZ[o.wiek]||POZ.maly,wp=P.WIEK[o.wiekP]?o.wiekP:P.WIEK[o.wiek]?o.wiek:'maly',los=losy(o.ziarno),lp=losy(o.ziarno*7+13+Object.keys(P.WIEK).indexOf(wp)*1009),lk=losy(o.ziarno+4243),L=n=>Math.floor(los()*n),od_=([a,b])=>a+L(b-a+1),tasuj=(a,l)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor((l||los)()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}; // los – układ ogrodu, lk – kolory furtek, lp – pytania; osobne kostki, żeby pytania nie zmieniały ogrodu
  for(let proba=0;;proba++){
    const X=[],Z=[],R=[],KA=[],pol=[],droga=[],slepe=[],zaulki=[],Qs=[];
    const dodaj=(od,kier,dl,r)=>{const c=X.length;X.push(od<0?0:X[od]+Math.round(sinS(kier)*dl/1000));Z.push(od<0?0:Z[od]-Math.round(cosS(kier)*dl/1000));R.push(r);KA.push(kier);pol.push([]);if(od>=0){pol[od].push(c);pol[c].push(od)}return c};
    const cofnij=n=>{while(X.length>n){const c=X.length-1;for(const q of pol[c])pol[q]=pol[q].filter(x=>x!==c);X.pop();Z.pop();R.pop();KA.pop();pol.pop()}};
    // ścieżka nie może podejść za blisko do żadnej innej: między nimi musi zostać żywopłot
    const blisko=c=>{const b=new Set([c]);let f=[c];for(let i=0;i<3;i++){const n=[];for(const a of f)for(const q of pol[a])if(!b.has(q)){b.add(q);n.push(q)}f=n}for(let a=0;a<X.length;a++){if(b.has(a))continue;const dx=X[a]-X[c],dz=Z[a]-Z[c],m=R[a]+R[c]+420;if(dx*dx+dz*dz<m*m)return true}return false};
    /* zaułki: do których odcinków drogi trafią skrzynie, a do których jabłka */
    const gdzie=tasuj(Array.from({length:K.pyt+1},(_,i)=>i)),typ=Array(K.pyt+1).fill('');gdzie.slice(0,K.skrz).forEach(i=>{typ[i]='s'});const reszta=gdzie.slice(K.skrz);for(let i=0;i<K.zaul;i++)typ[reszta[i%reszta.length]]+='j';
    let c=dodaj(-1,0,0,1000),h=0,ok=true,trz=0;droga.push(c);
    for(let q=0;q<=K.pyt&&ok;q++){const ost=q===K.pyt,stan=X.length,dl0=droga.length,c0=c,h0=h;let u=false;
      for(let pr=0;pr<40&&!u;pr++){cofnij(stan);droga.length=dl0;zaulki.length&&(zaulki.splice(0,zaulki.length,...zaulki.filter(z=>z.q<q)));c=c0;h=h0;u=true;
        const n=od_(K.dl);let cel=ost?0:L(13)-6;if(Math.abs(X[c0])>7000&&cel*X[c0]>0)cel=-cel;const skr=Array(n).fill(0),sr=[];for(let i=2;i<n-2;i++)sr.push(i);
        for(let w=L(K.wij+1);w>0;w--){const zn=L(2)?2:-2,p=tasuj([...sr]).slice(0,2).sort((a,b)=>a-b);skr[p[0]]+=zn;skr[p[1]]-=zn}
        for(let r=cel-h,g=0;r&&g<60;g++){const i=sr[L(sr.length)],d=r>0?1:-1;if(Math.abs(skr[i]+d)<=4){skr[i]+=d;r-=d}}
        const od=[];for(let i=0;i<n;i++){h+=skr[i];c=dodaj(c,h,1000,ost?(i===n-1?1000:SC):i===n-1?PL:i===n-2?1250:i===n-3?950:SC);droga.push(c);od.push(c);if(Math.abs(h)>17||blisko(c)){u=false;break}}
        if(!u||h!==cel){u=false;continue}
        /* zaułek odchodzi skosem w bok, żeby jeżyk widział, co w nim jest */
        const zaj=new Set();for(const t of typ[q]){let ma=false;for(const i of tasuj(Array.from({length:n-5},(_,i)=>i+1)))for(const s of L(2)?[1,-1]:[-1,1]){if(ma)break;const v=od[i];if([...zaj].some(z=>Math.abs(z-i)<3))continue;const st=X.length;let a=v,k=KA[od[i+1]]+12*s,l=[],g=od_(K.gl),dob=true;for(let j=0;j<g&&dob;j++){if(j>1)k+=[-3,0,3][L(3)];a=dodaj(a,k,j?1000:1700,j===g-1?860:ZA);l.push(a);if(blisko(a))dob=false}
            if(!dob){cofnij(st);continue}zaulki.push({q,v,t,l});zaj.add(i);ma=true}
          if(!ma){u=false;break}}
        if(!u)continue;
        if(!ost){/* furtki: rozchodzą się wachlarzem przed jeżykiem; która jest dobra, losujemy niezależnie od układu ogrodu */
          const st=X.length,ile=K.opc[0]===K.opc[1]?K.opc[0]:q<1?2:K.opc[L(2)],kt=ile===3?[-8,0,8]:[-6,6],do_=L(ile),fu=kt.map((k,i)=>{const t=[dodaj(c,h+k,DOF,FU)];let a=t[0],g=h+k;if(i!==do_)for(let j=0;j<3;j++){if(j>1)g+=[-4,4][L(2)];a=dodaj(a,g,900,j===2?900:SC);t.push(a)}return t});
          if(fu.flat().some(blisko)){u=false;continue}Qs[q]={v:c,i:droga.length-1,przed:droga[droga.length-2],fu,do_,ile};c=fu[do_][0];h=KA[c];droga.push(c)}}
      if(!u)ok=false;else if(!ost&&Qs[q].ile>2)trz++}
    if(!ok||trz<K.trzy)continue;
    const start=0,meta=c,zyje=new Set(X.map((_,i)=>i));for(const z of zaulki)slepe.push(z.l[z.l.length-1]);
    /* pytania */
    const byly=[...(o.byly||[])],T=P.WIEK[wp].t.filter(t=>!o.osob||!P.G[t].dwie),tem=T.includes(o.temat)?null:tasuj([...T],lp);
    const Q=Qs.map((p,q)=>{const temat=tem?tem[q%tem.length]:o.temat,z=P.pytanie(temat,p.ile,lp,byly);byly.push(z.id);const zl=z.opcje.filter((x,i)=>i!==z.dobra);let u=0;const ko=tasuj([0,1,2],lk);
      return{v:p.v,przed:p.przed,i:p.i,id:z.id,temat,tekst:z.tekst,znak:z.znak,mow:z.mow,po:z.po,drogi:p.fu.map((t,i)=>({c:t[0],kres:i===p.do_?-1:t[t.length-1],dl:i===p.do_?undefined:t.length,dobra:i===p.do_,odp:i===p.do_?z.opcje[z.dobra]:zl[u++]||null,nr:i,kol:ko[i]}))}});
    // pytanie z dwiema odpowiedziami (ortografia): trzecia furtka jest zamurowana żywopłotem
    for(const q of Q){const zb=q.drogi.filter(d=>!d.odp);if(!zb.length)continue;q.drogi=q.drogi.filter(d=>d.odp);for(const d of zb){let a=d.c,pop=q.v;while(a!=null){pol[pop]=pol[pop].filter(x=>x!==a);const n=pol[a].find(x=>x!==pop);pol[a]=[];zyje.delete(a);pop=a;a=n}}q.drogi.forEach((d,i)=>{d.nr=i})}
    if(Q.some(q=>q.drogi.length<2))continue;
    /* skrzynie i jabłka */
    const l2=losy(o.ziarno+991),T2=T.filter(t=>!P.G[t].dwie),ws=zaulki.filter(z=>z.t==='s').map(z=>[z.l[z.l.length-1],z.v]);
    const skrzynie=ws.map(([c,v])=>{const z=P.pytanie(o.temat!=='mix'&&T.includes(o.temat)?o.temat:T2[Math.floor(lp()*T2.length)],3,lp,byly),d=Math.floor(l2()*z.opcje.length),opcje=z.opcje.filter((x,i)=>i!==z.dobra);opcje.splice(d,0,z.opcje[z.dobra]);byly.push(z.id);const k=[0,1,2];for(let j=2;j>0;j--){const u=Math.floor(l2()*(j+1));[k[j],k[u]]=[k[u],k[j]]}return{c,v,id:z.id,temat:z.temat,tekst:z.tekst,znak:z.znak,mow:z.mow,po:z.po,opcje,dobra:d,kol:k.slice(0,opcje.length)}});
    const bez=new Set([start,meta,...Q.flatMap(q=>[q.v,...q.drogi.map(d=>d.c)]),...ws.flat(),...zaulki.map(z=>z.v)]),jab=droga.filter((c,i)=>!bez.has(c)&&i%3===1).concat(zaulki.filter(z=>z.t==='j').flatMap(z=>z.l.slice(-2)));
    return{start,meta,droga,pol,zyje,poz:X.map((x,i)=>[x/1000,Z[i]/1000]),r:R.map(x=>x/1000),kat:KA.map(k=>k*ST),pyt:Q,jablka:jab,skrzynie,slepe,zaulki,wiek:o.wiek,wiekP:wp,temat:o.temat,osob:!!o.osob,ziarno:o.ziarno,proba};
  }
}
/* jedyna droga między dwoma miejscami */
function trasa(m,a,b,max){const s=[[a]],b_=new Set([a]);for(let i=0;i<s.length;i++){const t=s[i],c=t[t.length-1];if(c===b)return t;if(max&&t.length>max)continue;for(const n of m.pol[c])if(!b_.has(n)){b_.add(n);s.push([...t,n])}}return null}
/* przebieg: co się dzieje, gdy jeżyk gdzieś dojdzie. Ta sama reguła liczy grę w telefonie, na serwerze i u przewodnika */
function postep(m){
  const zeb=new Set(),SK=m.skrzynie.map(()=>''),Q=m.pyt.map(()=>({proby:0,zrobione:false,zadane:false,zamk:new Set()}));let c=m.start,jab=0,dom=false,bledy=0;
  return{get c(){return c},get jab(){return jab},get dom(){return dom},get bledy(){return bledy},zeb,Q,SK,
    zamknieta:n=>m.pyt.some((q,i)=>q.drogi.some(d=>d.c===n&&Q[i].zamk.has(d.nr))),
    krok(n){if(dom||!m.pol[c].includes(n))return null;c=n;const e=[];
      if(m.jablka.includes(n)&&!zeb.has(n)){zeb.add(n);jab++;e.push({z:'jab',c:n})}
      m.pyt.forEach((q,i)=>{const s=Q[i];if(s.zrobione)return;if(!s.zadane&&(n===q.przed||n===q.v)){s.zadane=true;e.push({z:'pyt',q:i})}const d=q.drogi.find(d=>d.c===n);if(!d)return;
        if(d.dobra){const ile=JAB[Math.min(s.proby,2)];s.zrobione=true;jab+=ile;e.push({z:'dobrze',q:i,nr:d.nr,ile})}else if(!s.zamk.has(d.nr)){s.zamk.add(d.nr);s.proby++;bledy++;e.push({z:'zle',q:i,nr:d.nr})}});
      const s=m.skrzynie.findIndex(x=>x.c===n);if(s>=0&&!SK[s])e.push({z:'skrz',i:s});
      if(n===m.meta){dom=true;e.push({z:'dom'})}return e},
    // odpowiedź przy skrzyni: tylko gdy jeżyk przy niej stoi i tylko raz
    skrzynia(i,nr){const x=m.skrzynie[i];if(dom||!x||x.c!==c||SK[i]||!x.opcje[nr])return null;if(nr===x.dobra){SK[i]='otw';jab+=ZE_SKRZ;return{z:'skotw',i,nr,ile:ZE_SKRZ}}SK[i]='zam';return{z:'skzam',i,nr}},
    odtworz(l){for(const n of l)n<0?this.skrzynia(...zKodu(n)):this.krok(n)}}
}
const gwiazdki=b=>b===0?3:b<3?2:1;
const JAB=[3,2,1]; // jabłka za pytanie: od razu, za drugim i za trzecim razem
const ZE_SKRZ=5; // jabłka w skrzyni
const kodSkrz=(i,nr)=>-(i*10+nr+1),zKodu=k=>[Math.floor((-k-1)/10),(-k-1)%10]; // odpowiedź przy skrzyni zapisana między krokami jako liczba ujemna
return{uloz,trasa,postep,gwiazdki,losy,POZ,JAB,ZE_SKRZ,kodSkrz,zKodu};
});
