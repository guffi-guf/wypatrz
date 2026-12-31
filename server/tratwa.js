'use strict';
// Tratwa online – 2–6 graczy łata naraz tę samą tratwę. Serwer losuje plansze, pilnuje czasu i liczy punkty;
// układanie sprawdza telefon gracza i zgłasza tylko, że tratwa jest gotowa.
const crypto=require('crypto'),W=require('./wiek.js'),WG={maly:'latwy',sredni:'sredni',duzy:'trudny',dorosly:'mistrz'};
const WYB=['latwy','sredni','trudny'],MAXP=6,ILE=5,PKT=[5,3,2,1,1,1];
const POZ={latwy:{s:75,po:20},sredni:{s:100,po:25},trudny:{s:210,po:45},mistrz:{s:240,po:60}}; // s – czas na tratwę, po – ile najwyżej zostaje innym, gdy ktoś już skończył
module.exports=function(H,cfg){
  const {send,clean}=H,T={count:3600,away:45000,min:1300,sek:1000,krotka:2400,dluga:4300,...cfg};
  const rooms=new Map();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const left=r=>r.state==='play'?Math.max(0,r.end-Date.now()):0;
  const swoj=(r,p)=>WG[W.gr(r,p)]||r.poz,naj=(r,k)=>Math.max(...r.players.map(p=>POZ[swoj(r,p)][k])); // przy grze według wieku czas liczy się od najtrudniejszej tratwy
  const pub=r=>({t:'tra:room',code:r.code,host:r.host,state:r.state,poz:r.poz,nr:r.nr,ziarna:r.ziarna,rowno:r.rowno!==false,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',poz:swoj(r,p),on:!!p.c,pkt:p.pkt,m:p.m,zysk:p.zysk}))});
  const sync=r=>r.players.forEach(p=>{if(p.c)send(p.c,{...pub(r),you:p.id,left:left(r),wait:r.state==='count'?Math.max(0,r.go-Date.now()):0})});
  const find=c=>{const r=c.troom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  function drop(r,p){ // gracz wychodzi na dobre
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);
    if(!r.players.some(q=>q.c)){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state!=='lobby'&&r.players.length<2)return finish(r,true);
    sync(r);komplet(r);
  }
  function leave(c,na_dobre){ // zerwane połączenie: miejsce czeka, bo telefon mógł tylko zgubić sieć
    const f=find(c);c.troom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(r.host===p.id&&r.state==='lobby'){const q=r.players.find(q=>q.c);if(q)r.host=q.id}
    if(!r.players.some(q=>q.c)&&r.state==='lobby'){r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    sync(r);komplet(r);
  }
  function start(r){
    clearTimeout(r.timer);r.state='count';r.nr=0;r.ziarna=Array.from({length:ILE},()=>crypto.randomInt(2e9));r.go=Date.now()+T.count;r.players.forEach(p=>{p.pkt=p.m=p.zysk=0});sync(r);r.timer=setTimeout(()=>tratwa(r),T.count);
  }
  function tratwa(r){ // wszyscy dostają tę samą dziurę i te same klocki
    r.state='play';r.t0=Date.now();r.end=r.t0+naj(r,'s')*T.sek;r.players.forEach(p=>{p.m=p.zysk=0});sync(r);r.timer=setTimeout(()=>runda(r),r.end-r.t0);
  }
  function runda(r){ // koniec tej tratwy: chwila na obejrzenie wyniku i płynie następna
    clearTimeout(r.timer);r.state='przerwa';const wsz=r.players.every(p=>p.m);bc(r,{t:'tra:runda',nr:r.nr});
    r.timer=setTimeout(()=>{if(++r.nr>=ILE){r.nr=ILE-1;finish(r,false)}else tratwa(r)},wsz?T.krotka:T.dluga);
  }
  function komplet(r){if(r.state==='play'&&r.players.some(p=>p.m)&&r.players.every(p=>p.m||!p.c))runda(r)} // nie czekamy na tych, którzy zgubili sieć
  function gotowe(r,p,m){
    const now=Date.now();if(r.state!=='play'||m.nr!==r.nr||p.m||now-r.t0<T.min)return;
    p.m=1+r.players.filter(q=>q.m).length;p.zysk=PKT[p.m-1]||1;p.pkt+=p.zysk;
    if(p.m===1){const k=now+naj(r,'po')*T.sek;if(k<r.end){r.end=k;clearTimeout(r.timer);r.timer=setTimeout(()=>runda(r),k-now)}}
    bc(r,{t:'tra:gotowe',id:p.id,m:p.m,zysk:p.zysk,pkt:p.pkt,left:left(r)});komplet(r);
  }
  function finish(r,aborted){
    clearTimeout(r.timer);r.state='lobby';
    const s=r.players.slice().sort((a,b)=>b.pkt-a.pkt);let m=0;
    const rank=s.map((p,i)=>{if(!i||p.pkt!==s[i-1].pkt)m=i+1;return{m,id:p.id,name:p.name,av:p.av,pkt:p.pkt}});
    bc(r,{t:'tra:end',rank,aborted:!!aborted});r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(rooms.has(r.code))sync(r);
  }
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){ // powrót na swoje miejsce
      if(st.c&&st.c!==c)st.c.troom=null;clearTimeout(st.t);st.c=c;c.troom=r;sync(r);return}
    if(r.state!=='lobby')return send(c,{t:'tra:err',msg:'Gra w tym pokoju już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'tra:err',msg:`Pokój jest pełny (maks. ${MAXP} graczy).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',pkt:0,m:0,zysk:0,t:0};r.players.push(p);if(!r.host)r.host=p.id;c.troom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='tra:create'||m.t==='tra:join'){
      let r;if(m.t==='tra:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'tra:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.troom&&c.troom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',poz:WYB.includes(m.poz)?m.poz:'latwy',players:[],ziarna:[],nr:0,timer:0,t0:0,end:0,go:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f;
    switch(m.t){
      case 'tra:poz':if(r.host===p.id&&r.state==='lobby'&&WYB.includes(m.poz)){r.poz=m.poz;sync(r)}break;
      case 'tra:start':if(r.host!==p.id||r.state!=='lobby')break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'tra:err',msg:'Potrzeba przynajmniej dwóch graczy.'});break}
        r.players.slice().forEach(q=>{if(!q.c)drop(r,q)});start(r);break;
      case 'tra:gotowe':gotowe(r,p,m);break;
      case 'tra:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  const wiek=W.obsluga(find,r=>r.state==='lobby',sync);
  return{msg,leave,rooms,sockets,wiek};
};
