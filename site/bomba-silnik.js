'use strict';
/* ---------- ODBIJ BOMBĘ! – SILNIK ----------
   Wspólne zasady gry: na serwerze prowadzi mecz online (server/bomba.js), w telefonie mecz z botami (bomba.js), a testy puszczają go z udawanym zegarem.
   Nie rysuje i nie ma własnych zegarów: ktoś co chwilę woła krok(), a silnik oddaje listę zdarzeń przez emit([...]).
   Plansza każdego gracza: x od 0 do 1 (szerokość), y od 0 (bramki) do 1 (paletka). Loty są policzone z góry, więc wszystkie telefony widzą to samo. */
(function(G,F){if(typeof module==='object'&&module.exports)module.exports=F();else G.BombaSilnik=F()})(typeof self!=='undefined'?self:this,()=>{
const PR=.09,SILA=.95,BRZEG=.12,PRZYSP=.92,OCHRONA=2000,WEJSCIE=140,SERCA=3,MAXG=8; // PR – promień bomby, BRZEG – jak blisko bandy dojedzie środek paletki
// dol – czas reakcji (ms) od wyjścia bomby z bramki do paletki; nie zależy od wielkości ekranu. Każde odbicie skraca go o 8% (PRZYSP), aż do min; dziel – co ile odbić bomba sama się rozdwaja (gdy bonusy są włączone)
const TRYBY={latwy:{dol:1800,min:800,szer:.44,odstep:700,bon:2800,dziel:4},szybki:{dol:1350,min:560,szer:.32,odstep:520,bon:2300,dziel:3}};
/* gdy każdy gra według wieku: czas reakcji i paletka zależą od gracza, reszta od trybu pokoju */
const WGR={maly:{dol:2700,min:1500,szer:.56,odstep:1000},sredni:{dol:2000,min:950,szer:.44},duzy:{dol:1550,min:680,szer:.34},dorosly:{dol:1150,min:480,szer:.24}};
const BONUSY=['magnes','tarcza','turbo','sniezynka','rozszerzenie','podwojna'];
/* Bonusy: magnes, turbo, śnieżynka i szeroka paletka działają na ILEB kolejnych bomb gracza (w ef jest, ile zostało), a tarcza i podwójna bomba na jedno użycie.
   Liczymy bomby, nie sekundy, bo przy wielu graczach bomba wraca rzadko i bonus na czas mógłby minąć bez śladu.
   ZYC – po ilu odbiciach znika druga bomba z pary, KOPII – ile takich bomb może latać naraz.
   magnes – każda bomba sama dolatuje do paletki; turbo – moje strzały lecą dużo szybciej; śnieżynka – bomby do mnie zwalniają, także te, które już lecą */
const ILEB=3,ZYC=3,KOPII=2,DLUGIE=['magnes','turbo','sniezynka','rozszerzenie'],TURBO=.55,ZIMNO=1.6,SZEROKA=1.6;
/* magnes: gdzie bomba lecąca do x1 naprawdę dotknie paletki, której środek jest w p */
const przyciagnij=(x1,p,szer)=>p+ogr(x1-p,-polowa(szer)*.95,polowa(szer)*.95);
const ogr=(x,a,b)=>x<a?a:x>b?b:x;
/* odbicie od bocznych band: prosta „złożona” do planszy */
function zloz(x){const a=PR,s=1-2*PR;let u=(x-a)%(2*s);if(u<0)u+=2*s;return a+(u>s?2*s-u:u)}
const paletka=x=>ogr(x,BRZEG,1-BRZEG);
const polowa=szer=>szer/2+PR*.55;
/* co się stanie, gdy bomba dotrze do linii paletki w x1, a środek paletki jest w p */
function odbicie(x1,p,szer){const d=x1-p,h=polowa(szer);return Math.abs(d)>h?null:{rel:ogr(d/h,-1,1),xr:x1+ogr(d/h,-1,1)*SILA}}
const bramkaDla=(x,n)=>ogr(Math.floor(x*n),0,n-1);
/* miejsce bomby w chwili t; lot: {k:'dol'|'gora',x0,xr,t0,t1} */
function gdzie(l,t){const q=(t-l.t0)/(l.t1-l.t0);return{x:zloz(l.x0+(l.xr-l.x0)*q),y:l.k==='dol'?q:1-q,q}}
const ileBomb=n=>n<2?0:n<4?1:n<6?2:3;

function silnik(o){ // o: {gracze:[{id,bot}], tryb, bonusy, teraz(), emit(lista), los(), zapas}
  const T=TRYBY[o.tryb]||TRYBY.latwy,los=o.los||Math.random,ZAPAS=o.zapas==null?380:o.zapas; // ZAPAS – ile czekamy na wiadomość z telefonu, gdzie była paletka
  const g=new Map(),bomby=new Map(),plan=[];let nrB=0,nrL=0,nrBon=0,koniec=false,t0=0,bon=[],ost=[],kolejka=0;
  const teraz=()=>o.teraz();
  const wyslij=e=>{ost.push(e)},oddaj=()=>{if(ost.length){const l=ost;ost=[];o.emit(l)}};
  for(const p of o.gracze)g.set(p.id,{id:p.id,wiek:p.wiek||'',bot:!!p.bot,on:p.on!==false,serca:SERCA,odb:0,bramki:[],x:.5,xt:0,ochr:0,ost:0,lag:0,ef:{},odpadl:0,m:0,wyszedl:false,blad:p.blad==null?.13:p.blad});
  const L=[...g.values()],zywy=p=>p.serca>0&&!p.wyszedl,aktywny=p=>zywy(p)&&p.on,zywi=()=>L.filter(zywy),za=(ms,f)=>{plan.push({t:teraz()+ms,f})};
  const zwykle=()=>[...bomby.values()].filter(b=>!b.kopia).length;
  const TG=p=>WGR[p.wiek]||T;
  const szer=p=>TG(p).szer*(p.ef.rozszerzenie?SZEROKA:1);
  // z biegiem meczu limit prędkości lekko puszcza, żeby dwoje świetnych graczy też kiedyś skończyło
  const limit=p=>TG(p).min*ogr(1-Math.max(0,teraz()-t0-150000)/600000,.68,1);
  const czasDol=(b,p)=>Math.max(limit(p),TG(p).dol*Math.pow(PRZYSP,b.n)),czasGora=d=>ogr(d*.38,300,900),odstep=p=>TG(p).odstep||T.odstep,kopie=()=>[...bomby.values()].filter(q=>q.kopia).length;
  /* najdłużej czekające dzieci mają pierwszeństwo */
  const wgCzekania=l=>l.map(p=>({p,r:los()})).sort((a,b)=>a.p.ost-b.p.ost||a.r-b.r).map(a=>a.p);
  const wybierz=bez=>{const l=L.filter(p=>aktywny(p)&&p!==bez);return wgCzekania(l)[0]||null};
  /* bramki wolno zmienić tylko wtedy, gdy na planszy nic nie leci i nic nie jest zapowiedziane */
  const zajety=p=>[...bomby.values()].some(b=>(b.dol&&b.dol.kto===p.id)||(b.gora&&b.gora.kto===p.id&&b.gora.t1>teraz()));
  function bramki(p){
    if(zajety(p)&&p.bramki.length)return;const i=L.indexOf(p),inni=[...L.slice(i+1),...L.slice(0,i)].filter(aktywny);let n;if(!inni.length)return;
    if(inni.length<=3)n=inni.map(q=>q.id);
    else{const w=wgCzekania(inni).slice(0,3).map(q=>q.id);n=[null,null,null];for(let k=0;k<3;k++)if(p.bramki.length===3&&w.includes(p.bramki[k]))n[k]=p.bramki[k];for(const id of w)if(!n.includes(id))n[n.indexOf(null)]=id} // kto zostaje, ten zostaje na swoim miejscu
    if(n.join()!==p.bramki.join()){p.bramki=n;wyslij({z:'bramki',kto:p.id,b:n})}
  }
  /* zaplanuj wejście bomby na telefon p; od – kto ją posłał (null: wrzuca ją gra), wej – kiedy wpadła do bramki */
  function doGracza(b,p,od,wej,rel,poz){
    b.dol=null;bramki(p);const n=p.bramki.length||1,t=teraz(),we=od?p.bramki.indexOf(od.id):-1;let x0,xr;
    if(we>=0)x0=n===1?ogr(1-(poz==null?.5:poz),.2,.8):(we+.5)/n;else x0=n===3?(los()<.5?1/3:2/3):.5; // nadawca bez swojej bramki wchodzi między bramkami
    xr=x0-(rel||0)*.62+(los()-.5)*(n===1?.62:.46);
    let d=czasDol(b,p);const turbo=b.turbo,zimno=p.ef.sniezynka?1:0;b.turbo=0;if(turbo)d=Math.max(360,d*TURBO);if(zimno)d*=ZIMNO;
    let s=Math.max(wej+WEJSCIE,t+p.lag+90);const inne=[...bomby.values()].filter(q=>q!==b&&q.dol&&q.dol.kto===p.id).map(q=>q.dol.t1).concat(p.ochr>t?[p.ochr-odstep(p)+150]:[]).sort((a,c)=>a-c);
    for(const u of inne)if(Math.abs(s+d-u)<odstep(p))s=u+odstep(p)-d; // kilka bomb do jednego dziecka: rozłożone w czasie
    p.ost=t+1e-3*(++kolejka);b.nr=++nrL;b.dol={k:'dol',id:b.id,nr:b.nr,kto:p.id,od:od?od.id:null,we,x0,xr,t0:s,t1:s+d,wej:Math.max(wej,t),kopia:b.kopia,gt:czasGora(czasDol({n:b.n+1},p)),szyb:ogr((TG(p).dol-d)/(TG(p).dol-TG(p).min),0,1),zimno,turbo,zyc:b.zyc};
    wyslij({z:'dol',...b.dol});if(p.bot)bot(b,p);
  }
  function wpusc(b,bez){const p=wybierz(bez)||wybierz(null);if(!p||L.filter(aktywny).length<2){b.dol=null;b.stoi=true;wyslij({z:'stoi',id:b.id});return}b.stoi=false;doGracza(b,p,null,teraz()+450,0)}
  function nowa(bez,n){if(koniec||zwykle()>=ileBomb(zywi().length))return;const b={id:'b'+(++nrB),n:n||0,kopia:false,dol:null,gora:null,turbo:0,trafil:null,nr:0,stoi:false};bomby.set(b.id,b);wpusc(b,bez)}
  /* bot: czasem się spóźni, poza tym celuje w wybraną bramkę */
  function bot(b,p){const x1=zloz(b.dol.xr),h=polowa(szer(p)),blad=ogr(p.blad+.014*b.n+(b.dol.turbo?.28:0)-(b.dol.zimno?.12:0)-(p.ef.rozszerzenie?.08:0),0,.6);let x;
    if(los()<blad)x=x1+(x1>.5?-1:1)*(h+.06+los()*.12);else{const cel=(Math.floor(los()*p.bramki.length)+.5)/p.bramki.length;x=x1-h*ogr((cel-x1)/SILA+(los()-.5)*.16,-.92,.92)}
    b.plan=paletka(x);za(Math.max(60,b.dol.t0-teraz()+(b.dol.t1-b.dol.t0)*(.25+los()*.3)),()=>{if(b.dol&&b.dol.kto===p.id){p.x=b.plan;wyslij({z:'pal',kto:p.id,x:p.x})}})}
  /* bomba jest przy paletce */
  function rozstrzygnij(b,x){
    const l=b.dol,p=g.get(l.kto),t=l.t1,w=szer(p),turbo=p.ef.turbo;let x1=zloz(l.xr),r=odbicie(x1,x,w),pomoc='';b.trafil=null;
    if(!r&&p.ef.magnes){x1=przyciagnij(x1,x,w);r=odbicie(x1,x,w);pomoc='magnes'}
    for(const k of DLUGIE)if(p.ef[k]&&!--p.ef[k])delete p.ef[k];
    const sam=!r&&(p.ochr>t-60||p.ef.tarcza||!aktywny(p));
    if(sam){if(!(p.ochr>t-60)&&aktywny(p)){delete p.ef.tarcza;pomoc='tarcza'}else pomoc='ochrona';r={rel:0,xr:x1}}
    if(!r)return bum(b,p,x1);
    if(!sam){p.odb++;b.n++}b.dol=null;
    if(b.kopia&&--b.zyc<=0){bomby.delete(b.id);wyslij({z:'pyk',id:b.id,kto:p.id,x:x1,t,sam,odb:p.odb,ef:{...p.ef}});return}
    const n=p.bramki.length||1;if(!sam&&turbo){b.turbo=1;pomoc=pomoc||'turbo'}
    const poslij=(c,rel,xr,nowa)=>{const gt=czasGora(czasDol(c,p))*(c.turbo?TURBO:1),k=zloz(xr),i=bramkaDla(k,n),q=g.get(p.bramki[i]);c.gora={k:'gora',id:c.id,nr:c.nr,kto:p.id,do:q?q.id:null,i,x0:x1,xr,t0:t,t1:t+gt,p:x,odb:p.odb,ef:{...p.ef},pomoc,kopia:c.kopia,turbo:c.turbo,nowa};wyslij({z:'gora',...c.gora});
      const cel=q&&aktywny(q)?q:wybierz(p);c.trasa={od:p.id,rel,poz:n===1?k:null};if(!cel||cel===p){c.stoi=true;wyslij({z:'stoi',id:c.id});return}doGracza(c,cel,p,t+gt,rel,c.trasa.poz)};
    if(!b.kopia&&zwykle()>ileBomb(zywi().length)){bomby.delete(b.id);wyslij({z:'pyk',id:b.id,kto:p.id,x:x1,t,sam,odb:p.odb,ef:{...p.ef}});return} // graczy jest już mniej, więc i bomb mniej
    const zBon=p.ef.podwojna&&kopie()<KOPII,kopia=!sam&&(zBon||o.bonusy&&!b.kopia&&b.n%T.dziel===0&&!kopie());if(kopia&&zBon)delete p.ef.podwojna;b.trb=b.turbo;poslij(b,r.rel,r.xr);
    if(kopia){const c={id:'k'+(++nrB),n:b.n,kopia:true,dol:null,gora:null,turbo:b.trb,zyc:ZYC,trafil:null,nr:++nrL,stoi:false};bomby.set(c.id,c);const i=bramkaDla(zloz(r.xr),n),j=n>1?(i+1+Math.floor(los()*(n-1)))%n:0,xr=(j+.5)/n;poslij(c,ogr((xr-x1)/SILA,-1,1),xr,1)}
  }
  function bum(b,p,x1){
    p.serca--;const t=b.dol.t1,odpadl=p.serca<=0;bomby.delete(b.id);p.ochr=Math.max(t,teraz())+OCHRONA;if(odpadl){p.odpadl=teraz();p.m=zywi().length+1;p.ef={}}
    wyslij({z:'bum',id:b.id,kto:p.id,x:x1,t,serca:p.serca,ochr:p.ochr,odpadl,ef:{...p.ef}});if(odpadl)zwolnij(p);if(spr())return;if(!b.kopia)za(600,()=>nowa(p,Math.floor(b.n/2))) // po wybuchu chwila oddechu: następna bomba ma połowę rozpędu poprzedniej
  }
  function spr(){const z=zywi();if(koniec||z.length>1)return koniec;koniec=true;if(z[0])z[0].m=1;bomby.clear();bon=[];wyslij({z:'koniec',wyg:z[0]?z[0].id:null,rank:ranking()});return true}
  const ranking=()=>[...L].sort((a,b)=>(a.m||1)-(b.m||1)||b.odb-a.odb).map((p,i)=>({id:p.id,odb:p.odb,serca:Math.max(0,p.serca),m:i+1}));
  /* gracz odpadł albo zniknął: jego bomby lecą do kogoś innego */
  function zwolnij(p){
    for(const b of[...bomby.values()])if(b.dol&&b.dol.kto===p.id){const l=b.dol,od=l.od&&l.od!==p.id?g.get(l.od):null,w=Math.max(teraz()+300,l.wej);b.dol=null;const q=wybierz(od)||wybierz(null);if(b.kopia&&!q){bomby.delete(b.id);continue}if(!q||L.filter(aktywny).length<2){b.stoi=true;wyslij({z:'stoi',id:b.id});continue}doGracza(b,q,q===od?null:od,w,0)}
    bon=bon.filter(q=>q.kto!==p.id);
  }
  /* bonusy spadają na planszę jednego dziecka; łapie się je paletką */
  function bonus(){
    if(koniec)return;const a=L.filter(p=>aktywny(p)&&!bon.some(q=>q.kto===p.id));if(a.length&&bon.length<2){
      const p=a[Math.floor(los()*a.length)],moz=BONUSY.concat('podwojna','podwojna').filter(k=>!p.ef[k]),typ=moz[Math.floor(los()*moz.length)]||'tarcza',t=teraz()+200,q={z:'bon',nr:++nrBon,kto:p.id,typ,x:.16+los()*.68,t0:t,t1:t+T.bon,ma:null};bon.push(q);wyslij({...q});if(p.bot)za(T.bon,()=>{if(bon.includes(q))zlap(q,los()<.6?q.x:-9)})}
    za(ogr(13000/Math.max(2,L.filter(aktywny).length),2600,6000)*(.8+los()*.4),bonus)}
  function zlap(q,x){bon=bon.filter(b=>b!==q);const p=g.get(q.kto);if(!p||!aktywny(p)||Math.abs(q.x-x)>szer(p)/2+.06){wyslij({z:'bon0',nr:q.nr,kto:q.kto});return}
    p.ef[q.typ]=DLUGIE.includes(q.typ)?ILEB:1;wyslij({z:'bon1',nr:q.nr,kto:p.id,typ:q.typ,ef:{...p.ef}});if(q.typ==='sniezynka')zamroz(p)}
  /* śnieżynka zwalnia też bomby, które już lecą; zostawia tylko te tuż przed paletką, bo telefon mógł je już odbić */
  function zamroz(p){const t=teraz(),f=u=>t+(u-t)*ZIMNO;for(const b of bomby.values()){const l=b.dol;if(!l||l.kto!==p.id||l.zimno||l.t1-t<300+2*p.lag)continue;b.nr=++nrL;b.dol={...l,nr:b.nr,t0:f(l.t0),t1:f(l.t1),zimno:1,zm:1};wyslij({z:'dol',...b.dol})}}
  /* meldunek z telefonu nie może przeczyć temu, gdzie paletka była przed chwilą */
  const wiarygodny=(p,x)=>{x=paletka(x);return Math.abs(x-p.x)<=.30+Math.max(0,teraz()-p.xt)/1000*7?x:p.x};
  const api={
    start(){t0=teraz();L.forEach(bramki);let i=0;const n=ileBomb(zywi().length);nowa(null);for(i=1;i<n;i++)za(i*4200,()=>nowa(null));if(o.bonusy)za(5200,bonus);oddaj()},
    paletka(id,x){const p=g.get(id);if(p&&Number.isFinite(x)){p.x=paletka(x);p.xt=teraz()}},
    lag(id,ms){const p=g.get(id);if(p&&Number.isFinite(ms))p.lag=ogr(ms,0,500)},
    /* telefon melduje, gdzie była paletka w chwili, gdy bomba do niej doleciała */
    trafienie(id,b,nr,x){const p=g.get(id);b=bomby.get(b);if(koniec||!p||!b||!b.dol||b.dol.kto!==id||b.dol.nr!==nr||!Number.isFinite(x)||teraz()<b.dol.t1-120)return;x=wiarygodny(p,x);p.x=x;p.xt=teraz();rozstrzygnij(b,x);oddaj()},
    zlapal(id,nr,x){const q=bon.find(b=>b.nr===nr&&b.kto===id),p=g.get(id);if(koniec||!q||!p||!Number.isFinite(x)||teraz()<q.t1-120)return;zlap(q,wiarygodny(p,x));oddaj()},
    /* chwilowa utrata połączenia: gracz zachowuje serca, a bomby go omijają */
    polaczony(id,on){const p=g.get(id);if(koniec||!p||p.on===on)return;p.on=on;if(!on)zwolnij(p);else{p.ochr=Math.max(p.ochr,teraz()+OCHRONA)}wyslij({z:'on',kto:id,on,ochr:p.ochr});if(on)for(const b of[...bomby.values()])if(b.stoi)wpusc(b,null);oddaj()},
    wyszedl(id){const p=g.get(id);if(koniec||!p||p.wyszedl)return;const zyl=zywy(p);if(zyl)p.m=zywi().length;p.wyszedl=true;p.on=false;p.serca=0;wyslij({z:'out',kto:id});if(zyl)zwolnij(p);spr();oddaj()},
    krok(){
      if(koniec)return;const t=teraz();for(let i=0;i<plan.length;)if(plan[i].t<=t){const f=plan.splice(i,1)[0].f;f();if(koniec)break;i=0}else i++;
      for(const b of[...bomby.values()]){if(koniec||!bomby.has(b.id)||!b.dol)continue;const p=g.get(b.dol.kto);if(p.bot){if(t>=b.dol.t1)rozstrzygnij(b,b.plan)}else if(t>=b.dol.t1+ZAPAS)rozstrzygnij(b,p.x)}
      if(!koniec)for(const q of[...bon])if(!g.get(q.kto).bot&&t>=q.t1+ZAPAS)zlap(q,g.get(q.kto).x);
      oddaj()},
    /* wszystko, czego potrzebuje telefon, który wraca do gry */
    stan(){return{gracze:L.map(p=>({id:p.id,serca:Math.max(0,p.serca),odb:p.odb,bramki:p.bramki,ef:p.ef,ochr:p.ochr,on:p.on,out:p.wyszedl,x:p.x})),loty:[...bomby.values()].flatMap(b=>[...(b.gora&&b.gora.t1>teraz()?[{z:'gora',...b.gora}]:[]),...(b.dol?[{z:'dol',...b.dol}]:[]),...(b.stoi?[{z:'stoi',id:b.id}]:[])]),bon:bon.map(q=>({...q}))}},
    ranking,get koniec(){return koniec},gracz:id=>g.get(id),bomby,szer
  };
  return api;
}
return{silnik,gdzie,zloz,odbicie,polowa,paletka,bramkaDla,ileBomb,przyciagnij,TRYBY,WGR,BONUSY,DLUGIE,ILEB,TURBO,ZIMNO,SZEROKA,PRZYSP,PR,SILA,BRZEG,SERCA,MAXG};
});
