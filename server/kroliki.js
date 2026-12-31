'use strict';
// Króliki online – 2–6 graczy pacna naraz te same króliki, każdy na swoim telefonie. Serwer losuje ziarno planu,
// pilnuje czasu i wyników; trafienia liczy telefon gracza i zgłasza swoje punkty.
const crypto=require('crypto'),W=require('./wiek.js');
// przy grze według wieku każdy ma króliki na swoim poziomie, a mn wyrównuje, ile da się na nim zdobyć
const WG={maly:{poz:'maluch',mn:1.5},sredni:{poz:'latwy',mn:1},duzy:{poz:'sredni',mn:1},dorosly:{poz:'mistrz',mn:1}};
const MAXP=6,POZ=['latwy','sredni','trudny'];
module.exports=function(H,cfg){
  const {send,clean}=H,T={count:3600,czas:60000,grace:1500,away:45000,sek:1000,...cfg};
  const rooms=new Map();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const mn=(r,p)=>(WG[W.gr(r,p)]||{mn:1}).mn,wyn=(r,p)=>Math.round(p.pkt*mn(r,p));
  const pub=r=>({t:'kro:room',code:r.code,host:r.host,state:r.state,poz:r.poz,ziarno:r.ziarno,rowno:r.rowno!==false,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',poz:(WG[W.gr(r,p)]||r).poz,mn:mn(r,p),on:!!p.c,pkt:p.pkt}))});
  const sync=r=>r.players.forEach(p=>{if(p.c)send(p.c,{...pub(r),you:p.id,left:r.state==='play'?Math.max(0,r.end-Date.now()):0,wait:r.state==='count'?Math.max(0,r.go-Date.now()):0})});
  const find=c=>{const r=c.kroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  function drop(r,p){ // gracz wychodzi na dobre
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);
    if(!r.players.some(q=>q.c)){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state!=='lobby'&&r.players.length<2)return finish(r,true);
    sync(r);
  }
  function leave(c,na_dobre){ // zerwane połączenie: miejsce czeka, bo telefon mógł tylko zgubić sieć
    const f=find(c);c.kroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(r.host===p.id&&r.state==='lobby'){const q=r.players.find(q=>q.c);if(q)r.host=q.id}
    if(!r.players.some(q=>q.c)&&r.state==='lobby'){r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    sync(r);
  }
  function start(r){
    clearTimeout(r.timer);r.state='count';r.ziarno=crypto.randomInt(2e9);r.go=Date.now()+T.count;r.players.forEach(p=>{p.pkt=0});sync(r);
    r.timer=setTimeout(()=>{r.state='play';r.t0=Date.now();r.end=r.t0+T.czas;sync(r);r.timer=setTimeout(()=>finish(r,false),T.czas+T.grace)},T.count); // po czasie chwila na ostatnie punkty
  }
  function finish(r,aborted){
    clearTimeout(r.timer);r.state='lobby';
    const s=r.players.slice().sort((a,b)=>wyn(r,b)-wyn(r,a));let m=0;
    const rank=s.map((p,i)=>{if(!i||wyn(r,p)!==wyn(r,s[i-1]))m=i+1;return{m,id:p.id,name:p.name,av:p.av,pkt:p.pkt,mn:mn(r,p),w:wyn(r,p)}});
    bc(r,{t:'kro:end',rank,aborted:!!aborted});r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(rooms.has(r.code))sync(r);
  }
  function punkty(r,p,m){
    const n=m.pkt;if(r.state!=='play'||!Number.isInteger(n)||n<0||n===p.pkt)return;
    if(n>15+30*(Date.now()-r.t0)/T.sek)return; // więcej, niż da się naprawdę wypacać
    p.pkt=n;bc(r,{t:'kro:pkt',id:p.id,pkt:n});
  }
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){ // powrót na swoje miejsce
      if(st.c&&st.c!==c)st.c.kroom=null;clearTimeout(st.t);st.c=c;c.kroom=r;sync(r);return}
    if(r.state!=='lobby')return send(c,{t:'kro:err',msg:'Gra w tym pokoju już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'kro:err',msg:`Pokój jest pełny (maks. ${MAXP} graczy).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',pkt:0,t:0};r.players.push(p);if(!r.host)r.host=p.id;c.kroom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='kro:create'||m.t==='kro:join'){
      let r;if(m.t==='kro:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'kro:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.kroom&&c.kroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',poz:POZ.includes(m.poz)?m.poz:'latwy',players:[],ziarno:0,timer:0,t0:0,end:0,go:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f;
    switch(m.t){
      case 'kro:poz':if(r.host===p.id&&r.state==='lobby'&&POZ.includes(m.poz)){r.poz=m.poz;sync(r)}break;
      case 'kro:start':if(r.host!==p.id||r.state!=='lobby')break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'kro:err',msg:'Potrzeba przynajmniej dwóch graczy.'});break}
        r.players.slice().forEach(q=>{if(!q.c)drop(r,q)});start(r);break;
      case 'kro:pkt':punkty(r,p,m);break;
      case 'kro:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  const wiek=W.obsluga(find,r=>r.state==='lobby',sync);
  return{msg,leave,rooms,sockets,wiek};
};
