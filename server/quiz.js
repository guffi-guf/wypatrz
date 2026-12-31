'use strict';
// Quiz online – 2–6 graczy, to samo pytanie dla wszystkich. Serwer zna poprawną odpowiedź i przyznaje punkty.
// Poprawna: +1, a pierwsza poprawna: +2.
const crypto=require('crypto'),W=require('./wiek.js'),PP=require('./quiz-poziomy.js');
const DATA=require('./quizdata.js');
const MAXP=6,ROUNDS=10,MAXR=DATA.length,ASK=30000,GAP=4500;
module.exports=function(H){
  const {send,clean}=H;
  const rooms=new Map();
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>send(p,o));
  const sc=r=>{const o={};r.players.forEach(p=>o[p.id]=p.qscore);return o};
  const pub=r=>({t:'quiz:room',code:r.code,host:r.host,state:r.state,rounds:r.rounds,rowno:r.rowno!==false,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',score:p.qscore}))});
  const sync=r=>r.players.forEach(p=>send(p,{...pub(r),you:p.id}));
  function stop(r){clearTimeout(r.tt);clearTimeout(r.gt)}
  function leave(c){
    const r=c.qroom;if(!r)return;c.qroom=null;
    r.players=r.players.filter(p=>p!==c);delete r.picks[c.id];
    if(!r.players.length){stop(r);rooms.delete(r.code);return}
    if(r.host===c.id)r.host=r.players[0].id;
    if(r.state==='play'){
      if(r.players.length<2){end(r,true);return}
      sync(r);if(r.open&&r.players.every(p=>r.picks[p.id]!=null))reveal(r);return}
    sync(r);
  }
  function start(r){
    r.state='play';r.players.forEach(p=>p.qscore=0);r.i=-1;
    r.order=shuffle(DATA.map((_,i)=>i)).slice(0,r.rounds);r.pule={}; // pytania według grup wieku, każda grupa ma swoje
    sync(r);bc(r,{t:'quiz:start',n:r.order.length});setTimeout(()=>ask(r),1200);
  }
  function ask(r){
    if(r.state!=='play')return;
    r.i++;if(r.i>=r.order.length)return end(r,false);
    r.pyt={};r.picks={};r.order_ans=[];r.open=true;
    r.players.forEach(p=>{const z=zestaw(r,W.gr(r,p));send(p,{t:'quiz:q',id:z.id,i:r.i,n:r.order.length,q:z.q,a:z.a,secs:ASK/1000,scores:sc(r)})});
    clearTimeout(r.tt);r.tt=setTimeout(()=>reveal(r),ASK);
  }
  /* pytanie dla grupy wieku; '' – to samo co dotąd, dla wszystkich */
  function zestaw(r,g){
    if(r.pyt[g])return r.pyt[g];let row,id;
    if(!g){id=r.order[r.i]+1;row=DATA[id-1]}
    else{let l=r.pule[g];if(!l||!l.length)l=r.pule[g]=shuffle(PP.pula(g));const k=l.pop();if(typeof k==='number'){id=k+1;row=DATA[k]}else{id=0;row=k}}
    const zle=shuffle([{t:row[2]},{t:row[3]}]),ans=shuffle([{t:row[1],ok:true},...(g==='maly'?zle.slice(0,1):zle)]); // najmłodsi wybierają z dwóch odpowiedzi
    return r.pyt[g]={id,q:row[0],a:ans.map(x=>x.t),good:ans.findIndex(x=>x.ok)};
  }
  function reveal(r){
    if(!r.open||r.state!=='play')return;r.open=false;clearTimeout(r.tt);
    const gained={};let first=true;
    // kolejność odpowiedzi decyduje o tym, kto był pierwszy
    r.order_ans.forEach(id=>{const p=r.players.find(x=>x.id===id);if(!p)return;
      if(r.picks[id]===zestaw(r,W.gr(r,p)).good){const g=first?2:1;first=false;p.qscore+=g;gained[id]=g}});
    r.players.forEach(p=>{const g=W.gr(r,p),picks={};r.players.forEach(q=>{if(W.gr(r,q)===g&&r.picks[q.id]!=null)picks[q.id]=r.picks[q.id]}); // odpowiedzi widać tylko u tych, którzy mieli to samo pytanie
      send(p,{t:'quiz:reveal',i:r.i,good:zestaw(r,g).good,picks,gained,scores:sc(r)})});
    clearTimeout(r.gt);r.gt=setTimeout(()=>ask(r),GAP);
  }
  function end(r,aborted){
    stop(r);r.state='lobby';r.open=false;
    const rank=r.players.slice().sort((a,b)=>b.qscore-a.qscore).map(p=>({id:p.id,name:p.name,av:p.av,score:p.qscore}));
    bc(r,{t:'quiz:end',rank,aborted:!!aborted});sync(r);
  }
  function answer(c,k){
    const r=c.qroom;if(!r||r.state!=='play'||!r.open)return;
    if(!Number.isInteger(k)||k<0||k>=zestaw(r,W.gr(r,c)).a.length||r.picks[c.id]!=null)return;
    r.picks[c.id]=k;r.order_ans.push(c.id);
    bc(r,{t:'quiz:got',by:c.id});
    if(r.players.every(p=>r.picks[p.id]!=null))reveal(r);
  }
  function msg(c,m){
    switch(m.t){
      case 'quiz:create':{
        leave(c);c.name=clean(m.name,'Gracz');c.av=Number.isInteger(m.av)?m.av:-1;c.qscore=0;
        const nn=Number.isInteger(m.n)?Math.min(MAXR,Math.max(3,m.n)):ROUNDS;
        const r={code:code(),rounds:nn,host:c.id,state:'lobby',players:[c],picks:{},order_ans:[],order:[],pule:{},pyt:{},i:0,open:false,tt:null,gt:null};
        rooms.set(r.code,r);c.qroom=r;sync(r);break}
      case 'quiz:join':{
        const r=rooms.get(String(m.code||'').toUpperCase().trim());
        if(!r){send(c,{t:'err',msg:'Nie ma takiego pokoju. Sprawdź kod.'});break}
        if(r.state!=='lobby'){send(c,{t:'err',msg:'Quiz w tym pokoju już trwa. Spróbuj za chwilę.'});break}
        if(r.players.length>=MAXP){send(c,{t:'err',msg:'Pokój jest pełny (maks. '+MAXP+' graczy).'});break}
        leave(c);c.name=clean(m.name,'Gracz');c.av=Number.isInteger(m.av)?m.av:-1;c.qscore=0;
        let n=2;const base=c.name;while(r.players.some(p=>p.name===c.name))c.name=base.slice(0,12)+' '+(n++);
        r.players.push(c);c.qroom=r;sync(r);break}
      case 'quiz:start':{const r=c.qroom;if(!r||r.host!==c.id||r.state!=='lobby')break;
        if(r.players.length<2){send(c,{t:'err',msg:'Potrzeba przynajmniej dwóch graczy.'});break}start(r);break}
      case 'quiz:ans':answer(c,m.k);break;
      case 'quiz:leave':leave(c);break;
    }
  }
  const wiek=W.obsluga(c=>c.qroom?{r:c.qroom,p:c}:null,r=>r.state==='lobby',sync);
  return {msg,leave,rooms,wiek};
};
