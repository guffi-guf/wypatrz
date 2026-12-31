'use strict';
// Memo online – gra w pary dla 2–4 graczy. Serwer jest sędzią: ukryte karty poznaje tylko on,
// klient dostaje wartość karty dopiero w chwili jej odkrycia.
const crypto=require('crypto'),W=require('./wiek.js');
const PAIRS=15,MAXP=4,SHOW=1300,MATCH=800,TURN=25000,PROBY=[1,2,2,3]; // ile razy w swojej kolejce może się pomylić ktoś o tyle grup młodszy od najstarszego
module.exports=function(H){
  const {send,clean}=H;
  const rooms=new Map();
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>send(p,o));
  const sc=r=>{const o={};r.players.forEach(p=>o[p.id]=p.mscore);return o};
  const pub=r=>({t:'memo:room',code:r.code,host:r.host,state:r.state,rowno:r.rowno!==false,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',score:p.mscore}))});
  const sync=r=>r.players.forEach(p=>send(p,{...pub(r),you:p.id}));
  function leave(c){
    const r=c.mroom;if(!r)return;c.mroom=null;
    const wasTurn=r.state==='play'&&r.players[r.turn]===c;
    const idx=r.players.indexOf(c);r.players=r.players.filter(p=>p!==c);
    if(!r.players.length){clearTimeout(r.timer);clearTimeout(r.tt);rooms.delete(r.code);return}
    if(r.host===c.id)r.host=r.players[0].id;
    if(r.state==='play'){
      if(r.players.length<2){end(r,true);return}
      if(idx<r.turn)r.turn--;
      if(wasTurn){r.turn%=r.players.length;hideOpen(r);nextTurn(r,false)}
    }
    sync(r);
  }
  function hideOpen(r){clearTimeout(r.timer);if(r.up.length){bc(r,{t:'memo:hide',a:r.up[0],b:r.up[1]==null?-1:r.up[1]});}r.up=[];r.lock=false}
  function armTurn(r){clearTimeout(r.tt);r.tt=setTimeout(()=>{if(r.state!=='play')return;hideOpen(r);nextTurn(r,true)},TURN)}
  function nextTurn(r,advance){
    if(advance==='jeszcze')r.proby--;else{if(advance)r.turn=(r.turn+1)%r.players.length;r.proby=PROBY[W.mlodszy(r,r.players[r.turn])]}
    bc(r,{t:'memo:turn',turn:r.players[r.turn].id,proby:r.proby,secs:TURN/1000,scores:sc(r)});armTurn(r);
  }
  function start(r){
    r.state='play';r.players.forEach(p=>p.mscore=0);
    const ids=[];for(let i=0;i<PAIRS;i++)ids.push(i,i);
    r.cards=shuffle(ids);r.gone=new Set();r.up=[];r.lock=false;r.turn=crypto.randomInt(r.players.length);
    sync(r);bc(r,{t:'memo:start',n:r.cards.length,set:r.set|0});nextTurn(r,false);
  }
  function end(r,aborted){
    clearTimeout(r.timer);clearTimeout(r.tt);r.state='lobby';r.up=[];r.lock=false;
    const rank=r.players.slice().sort((a,b)=>b.mscore-a.mscore).map(p=>({id:p.id,name:p.name,av:p.av,score:p.mscore}));
    bc(r,{t:'memo:end',rank,aborted:!!aborted});sync(r);
  }
  function flip(c,i){
    const r=c.mroom;if(!r||r.state!=='play'||r.lock)return;
    if(r.players[r.turn]!==c)return;
    if(!Number.isInteger(i)||i<0||i>=r.cards.length||r.gone.has(i)||r.up.includes(i))return;
    r.up.push(i);bc(r,{t:'memo:flip',i,face:r.cards[i],by:c.id});armTurn(r);
    if(r.up.length<2)return;
    r.lock=true;clearTimeout(r.tt);
    const [a,b]=r.up;
    if(r.cards[a]===r.cards[b]){
      r.timer=setTimeout(()=>{
        if(r.state!=='play')return;
        r.gone.add(a);r.gone.add(b);c.mscore++;r.up=[];r.lock=false;
        bc(r,{t:'memo:match',a,b,by:c.id,scores:sc(r)});
        if(r.gone.size>=r.cards.length){r.timer=setTimeout(()=>end(r,false),900);return}
        nextTurn(r,false);
      },MATCH);
    }else{
      r.timer=setTimeout(()=>{
        if(r.state!=='play')return;
        r.up=[];r.lock=false;bc(r,{t:'memo:hide',a,b});nextTurn(r,r.proby>1?'jeszcze':true); // młodszy próbuje jeszcze raz
      },SHOW);
    }
  }
  function msg(c,m){
    switch(m.t){
      case 'memo:create':{
        leave(c);c.name=clean(m.name,'Gracz');c.av=Number.isInteger(m.av)?m.av:-1;c.mscore=0;
        const r={code:code(),set:[0,1,2,3].includes(m.set)?m.set:0,host:c.id,state:'lobby',players:[c],cards:[],gone:new Set(),up:[],lock:false,turn:0,timer:null,tt:null};
        rooms.set(r.code,r);c.mroom=r;sync(r);break}
      case 'memo:join':{
        const r=rooms.get(String(m.code||'').toUpperCase().trim());
        if(!r){send(c,{t:'err',msg:'Nie ma takiego pokoju. Sprawdź kod.'});break}
        if(r.state!=='lobby'){send(c,{t:'err',msg:'Gra w tym pokoju już trwa. Spróbuj za chwilę.'});break}
        if(r.players.length>=MAXP){send(c,{t:'err',msg:'Pokój jest pełny (maks. '+MAXP+' graczy).'});break}
        leave(c);c.name=clean(m.name,'Gracz');c.av=Number.isInteger(m.av)?m.av:-1;c.mscore=0;
        let n=2;const base=c.name;while(r.players.some(p=>p.name===c.name))c.name=base.slice(0,12)+' '+(n++);
        r.players.push(c);c.mroom=r;sync(r);break}
      case 'memo:start':{const r=c.mroom;if(!r||r.host!==c.id||r.state!=='lobby')break;
        if(r.players.length<2){send(c,{t:'err',msg:'Potrzeba przynajmniej dwóch graczy.'});break}start(r);break}
      case 'memo:flip':flip(c,m.i);break;
      case 'memo:leave':leave(c);break;
    }
  }
  const wiek=W.obsluga(c=>c.mroom?{r:c.mroom,p:c}:null,r=>r.state==='lobby',sync);
  return {msg,leave,rooms,wiek};
};
