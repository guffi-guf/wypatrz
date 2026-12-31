'use strict';
// Wieża online – 2–6 graczy buduje naraz, każdy swoją wieżę. Serwer pilnuje pokoju, czasu i wyników;
// spadanie cegieł liczy telefon gracza i zgłasza tylko wysokość.
const crypto=require('crypto'),W=require('./wiek.js'),MN={maly:1.6,sredni:1.3,duzy:1,dorosly:1}; // młodszym piętra liczą się więcej
const MAXP=6,TIMES=[60,120,180];
module.exports=function(H,cfg){
  const {send,clean}=H,T={count:3600,grace:900,away:45000,tempo:500,wind:2500,...cfg};
  const rooms=new Map();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o,bez)=>r.players.forEach(p=>{if(p.c&&p!==bez)send(p.c,o)});
  const mn=(r,p)=>MN[W.gr(r,p)]||1,wyn=(r,p)=>Math.round(p.b*mn(r,p));
  const pub=r=>({t:'wie:room',code:r.code,host:r.host,state:r.state,secs:r.secs,rowno:r.rowno!==false,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',poz:W.gr(r,p),mn:mn(r,p),on:!!p.c,h:p.h,b:p.b}))});
  const sync=r=>r.players.forEach(p=>{if(p.c)send(p.c,{...pub(r),you:p.id,left:r.state==='play'?Math.max(0,r.end-Date.now()):0,wait:r.state==='count'?Math.max(0,r.go-Date.now()):0})});
  const find=c=>{const r=c.wroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  function drop(r,p){ // gracz wychodzi na dobre
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);
    if(!r.players.some(q=>q.c)){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state!=='lobby'&&r.players.length<2)return finish(r,true);
    sync(r);
  }
  function leave(c,na_dobre){ // zerwane połączenie: miejsce czeka, bo telefon mógł tylko zgubić sieć
    const f=find(c);c.wroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(r.host===p.id&&r.state==='lobby'){const q=r.players.find(q=>q.c);if(q)r.host=q.id}
    if(!r.players.some(q=>q.c)&&r.state==='lobby'){r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    sync(r);
  }
  function start(r){
    clearTimeout(r.timer);r.state='count';r.go=Date.now()+T.count;r.players.forEach(p=>{p.h=p.b=0;p.kiedy=0;p.ost=0;p.wiatr=0});sync(r);
    r.timer=setTimeout(()=>{r.state='play';r.t0=Date.now();r.end=r.t0+r.secs*1000;sync(r);
      r.timer=setTimeout(()=>{bc(r,{t:'wie:stop'});r.timer=setTimeout(()=>finish(r,false),T.grace)},r.secs*1000)},T.count);
  }
  function finish(r,aborted){
    clearTimeout(r.timer);r.state='lobby';
    const s=r.players.slice().sort((a,b)=>wyn(r,b)-wyn(r,a)||a.kiedy-b.kiedy);let m=0;
    const rank=s.map((p,i)=>{if(!i||wyn(r,p)!==wyn(r,s[i-1]))m=i+1;return{m,id:p.id,name:p.name,av:p.av,b:p.b,mn:mn(r,p),w:wyn(r,p)}});
    bc(r,{t:'wie:end',rank,aborted:!!aborted});r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(rooms.has(r.code))sync(r);
  }
  function height(r,p,m){
    if(r.state!=='play')return;const h=m.h;if(!Number.isInteger(h)||h<0||h>999)return;const now=Date.now();
    if(h>p.b&&h>(now-r.t0)/T.tempo+1)return; // nie szybciej, niż da się naprawdę zbudować
    p.h=h;if(h>p.b){p.b=h;p.kiedy=now}bc(r,{t:'wie:h',id:p.id,h:p.h,b:p.b});
  }
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){ // powrót na swoje miejsce
      if(st.c&&st.c!==c){st.c.wroom=null}clearTimeout(st.t);st.c=c;c.wroom=r;sync(r);return}
    if(r.state!=='lobby')return send(c,{t:'wie:err',msg:'Gra w tym pokoju już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'wie:err',msg:`Pokój jest pełny (maks. ${MAXP} graczy).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',h:0,b:0,kiedy:0,wiatr:0,t:0};r.players.push(p);if(!r.host)r.host=p.id;c.wroom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='wie:create'||m.t==='wie:join'){
      let r;if(m.t==='wie:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'wie:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.wroom&&c.wroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',secs:TIMES.includes(m.secs)?m.secs:120,players:[],timer:0,t0:0,end:0,go:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f;
    switch(m.t){
      case 'wie:time':if(r.host===p.id&&r.state==='lobby'&&TIMES.includes(m.secs)){r.secs=m.secs;sync(r)}break;
      case 'wie:start':if(r.host!==p.id||r.state!=='lobby')break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'wie:err',msg:'Potrzeba przynajmniej dwóch graczy.'});break}
        r.players.slice().forEach(q=>{if(!q.c)drop(r,q)});start(r);break;
      case 'wie:h':height(r,p,m);break;
      case 'wie:wiatr':{const now=Date.now();if(r.state==='play'&&p.b>=3&&now-p.wiatr>=T.wind){p.wiatr=now;bc(r,{t:'wie:wiatr',id:p.id},p)}break}
      case 'wie:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  const wiek=W.obsluga(find,r=>r.state==='lobby',sync);
  return{msg,leave,rooms,sockets,wiek};
};
