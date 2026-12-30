'use strict';
// Mozaika – 2–6 telefonów leży na stole i każdy pokazuje kawałek jednego obrazka. Telefony nie wiedzą, gdzie leżą:
// dziecko dotyka naraz dwóch sąsiednich kropek, a serwer z tych dwóch dotknięć poznaje, które boki się stykają.
const crypto=require('crypto');
const MAXP=6,ILE=3,SIATKA={2:[2,1],3:[3,1],4:[2,2],5:[5,1],6:[3,2]},BOKI={p:[1,0,'l'],l:[-1,0,'p'],d:[0,1,'g'],g:[0,-1,'d']};
module.exports=function(H,cfg){
  const {send,clean}=H,T={lad:6000,podglad:5000,limit:300000,brawo:7000,away:45000,zapas:450,zle:280,razem:3000,razemZle:700,kara:10000,pomocCo:4000,sek:1000,...cfg};
  const rooms=new Map();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const losuj=(n,z)=>{const a=[...Array(z).keys()];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
  const moje=(r,p)=>r.kraw.filter(k=>k.ok&&(k.a===p.poz||k.b===p.poz)).map(k=>k.a===p.poz?k.ba:k.bb);
  const pub=r=>({t:'moz:room',code:r.code,host:r.host,state:r.state,nr:r.nr,ile:ILE,obr:r.obr,siatka:r.siatka,W:r.W,H:r.H,od:r.od,t0:r.t0,kara:r.kara,teraz:Date.now(),gw:r.gw,czasy:r.czasy,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,on:!!p.c,poz:p.poz}))});
  const sync=r=>r.players.forEach(p=>{if(p.c)send(p.c,{...pub(r),you:p.id,moje:moje(r,p)})});
  const find=c=>{const r=c.mozroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  function drop(r,p){ // gracz wychodzi na dobre; w trakcie gry jego kawałka by brakowało, więc układamy od nowa
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);
    if(!r.players.some(q=>q.c)){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state==='lobby'||r.state==='brawo')return r.state==='brawo'&&r.players.length<2?finish(r,true):sync(r);
    if(r.players.length<2)return finish(r,true);bc(r,{t:'moz:info',msg:p.name+' wychodzi z gry. Układamy od nowa!'});obrazek(r);
  }
  function leave(c,na_dobre){
    const f=find(c);c.mozroom=null;if(!f)return;const {r,p}=f;r.dot=r.dot.filter(d=>d.p!==p);if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(r.host===p.id&&r.state==='lobby'){const q=r.players.find(q=>q.c);if(q)r.host=q.id}
    if(!r.players.some(q=>q.c)&&r.state==='lobby'){r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    sync(r);if(r.state==='laduje')gotowi(r);
  }
  /* --- obrazek po obrazku --- */
  function obrazek(r){
    clearTimeout(r.timer);r.players.slice().forEach(q=>{if(!q.c){clearTimeout(q.t);r.players=r.players.filter(x=>x!==q)}});const n=r.players.length;if(n<2)return finish(r,true);if(!r.players.some(q=>q.id===r.host))r.host=r.players[0].id;
    const [k,w]=r.siatka=SIATKA[n],poz=losuj(n,n);r.players.forEach((p,i)=>{p.poz=poz[i];p.mam=false});r.W=Math.min(...r.players.map(p=>p.w));r.H=Math.min(...r.players.map(p=>p.h)); // kawałek ma rozmiar najmniejszego ekranu
    r.kraw=[];for(let y=0;y<w;y++)for(let x=0;x<k;x++){if(x+1<k)r.kraw.push({a:y*k+x,b:y*k+x+1,ba:'p',bb:'l',ok:false});if(y+1<w)r.kraw.push({a:y*k+x,b:(y+1)*k+x,ba:'d',bb:'g',ok:false})}
    r.dot=[];r.kara=0;r.ostPomoc=0;r.t0=0;r.state='laduje';r.od=Date.now();sync(r);r.timer=setTimeout(()=>podglad(r),T.lad);
  }
  function gotowi(r){if(r.state==='laduje'&&r.players.every(p=>p.mam||!p.c))podglad(r)}
  function podglad(r){clearTimeout(r.timer);r.state='podglad';r.od=Date.now();sync(r);r.timer=setTimeout(()=>{r.state='gra';r.od=r.t0=Date.now();sync(r);r.timer=setTimeout(()=>koniec(r,false),T.limit)},T.podglad)}
  function koniec(r,ok){ // obrazek ułożony albo pominięty
    clearTimeout(r.timer);const cz=Date.now()-r.t0+r.kara,n=r.players.length,prog=(10+9*(n-1))*T.sek;r.czasy.push(cz);r.gw.push(!ok?0:cz<=prog?3:cz<=2*prog?2:1);r.kraw.forEach(k=>{k.ok=true});r.dot=[];r.state='brawo';r.od=Date.now();sync(r);
    r.timer=setTimeout(()=>{if(r.nr+1>=ILE)finish(r,false);else{r.nr++;obrazek(r)}},ok?T.brawo:T.brawo*.6);
  }
  function finish(r,aborted){clearTimeout(r.timer);r.state='lobby';bc(r,{t:'moz:end',gw:r.gw,czasy:r.czasy,aborted:!!aborted});r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(rooms.has(r.code))sync(r)}
  /* --- kropki --- */
  const czynna=(d,n)=>!d.uz&&(d.do===null||n-d.do<T.zapas);
  function pasuje(r,d,q){const [k,w]=r.siatka,[dx,dy,b]=BOKI[d.bok],x=d.p.poz%k+dx,y=Math.floor(d.p.poz/k)+dy;return b===q.bok&&x>=0&&x<k&&y>=0&&y<w&&q.p.poz===y*k+x}
  function calosc(r){const g=r.players.map((_,i)=>i),f=i=>g[i]===i?i:f(g[i]);r.kraw.forEach(k=>{if(k.ok)g[f(k.a)]=f(k.b)});return new Set(g.map((_,i)=>f(i))).size===1}
  function dotyk(r,p,bok){
    if(r.state!=='gra'||!Object.hasOwn(BOKI,bok))return;const n=Date.now(),d={p,bok,od:n,do:null,uz:false,nr:r.nr};r.dot=r.dot.filter(q=>!(q.p===p&&q.bok===bok)&&(czynna(q,n)));r.dot.push(d);
    const q=r.dot.find(q=>q.p!==p&&czynna(q,n)&&n-q.od<T.razem&&pasuje(r,d,q));
    if(q){d.uz=q.uz=true;const k=r.kraw.find(k=>(k.a===p.poz&&k.b===q.p.poz)||(k.b===p.poz&&k.a===q.p.poz));if(!k||k.ok)return;k.ok=true;bc(r,{t:'moz:lacz',a:p.id,ab:d.bok,b:q.p.id,bb:q.bok});if(calosc(r))koniec(r,true);return}
    setTimeout(()=>{ // nic nie pasuje: jeśli ktoś dotknął drugiego telefonu w tej samej chwili, to była zła para
      const m=Date.now();if(d.uz||r.state!=='gra'||d.nr!==r.nr||!r.dot.includes(d))return;const z=r.dot.filter(q=>q.p!==p&&!q.uz&&czynna(q,m-T.zle)&&Math.abs(q.od-d.od)<T.razemZle).sort((a,b)=>Math.abs(a.od-d.od)-Math.abs(b.od-d.od))[0];
      if(!z)return;d.uz=z.uz=true;for(const e of[d,z])if(e.p.c)send(e.p.c,{t:'moz:zle',bok:e.bok})},T.zle);
  }
  function pomoc(r){const n=Date.now();if(r.state!=='gra'||n-r.ostPomoc<T.pomocCo)return;r.ostPomoc=n;r.kara+=T.kara;bc(r,{t:'moz:pomoc',kara:r.kara})}
  /* --- pokój --- */
  const roz=(v,d)=>Number.isInteger(v)&&v>=200&&v<=3000?v:d;
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.mozroom=null;clearTimeout(st.t);st.c=c;c.mozroom=r;sync(r);return}
    if(r.state!=='lobby')return send(c,{t:'moz:err',msg:'Gra w tym pokoju już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'moz:err',msg:`Pokój jest pełny (maks. ${MAXP} telefonów).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,w:roz(m.w,360),h:roz(m.h,640),poz:-1,mam:false,t:0};r.players.push(p);if(!r.host)r.host=p.id;c.mozroom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='moz:czas')return send(c,{t:'moz:czas',c:m.c,s:Date.now()}); // wspólny zegar, żeby animacja szła równo przez wszystkie telefony
    if(m.t==='moz:create'||m.t==='moz:join'){
      let r;if(m.t==='moz:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'moz:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.mozroom&&c.mozroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',players:[],nr:0,obr:[],siatka:[1,1],W:0,H:0,kraw:[],dot:[],gw:[],czasy:[],od:0,t0:0,kara:0,ostPomoc:0,timer:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f;
    switch(m.t){
      case 'moz:start':if(r.host!==p.id||r.state!=='lobby')break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'moz:err',msg:'Potrzeba przynajmniej dwóch telefonów.'});break}
        r.obr=losuj(ILE,Number.isInteger(m.ile)&&m.ile>=ILE&&m.ile<=500?m.ile:ILE);r.nr=0;r.gw=[];r.czasy=[];obrazek(r);break;
      case 'moz:ekran':p.w=roz(m.w,p.w);p.h=roz(m.h,p.h);break;
      case 'moz:mam':if(m.nr===r.nr){p.mam=true;gotowi(r)}break;
      case 'moz:dot':dotyk(r,p,m.bok);break;
      case 'moz:pusc':{const d=r.dot.find(d=>d.p===p&&d.bok===m.bok&&d.do===null);if(d)d.do=Date.now();break}
      case 'moz:pomoc':pomoc(r);break;
      case 'moz:pomin':if(r.host===p.id&&r.state==='gra')koniec(r,false);break;
      case 'moz:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  return{msg,leave,rooms,sockets};
};
