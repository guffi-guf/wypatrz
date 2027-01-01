'use strict';
// Przeciąganie liny na 2–6 telefonach. Dwie drużyny, każde dziecko odpowiada u siebie, a serwer sprawdza odpowiedź, przesuwa linę i rozsyła zdarzenie.
// Mecz do dwóch wygranych rund. Pokój: lobby → gra (rundy z odliczaniem i przerwami) → wynik. Zasady: site/lina-silnik.js, pytania: site/labirynt-pytania.js.
const crypto=require('crypto'),W=require('./wiek.js'),S=require('../site/lina-silnik.js'),P=require('../site/labirynt-pytania.js');
const MAXP=6;
module.exports=function(H,cfg){
  const {send,clean}=H,T={odlicz:4200,przerwa:5200,wynik:4600,away:30000,...cfg};
  const rooms=new Map(),teraz=()=>Date.now();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const pub=r=>({t:'lin:room',code:r.code,host:r.host,state:r.state,wiek:r.wiek,rowno:r.rowno!==false,ziarno:r.ziarno,od:r.od,teraz:teraz(),runda:r.m?r.m.runda:0,wyg:r.m?r.m.wyg:[0,0],pos:r.m?r.m.pos:0,gra:!!r.m&&r.m.gra,ost:r.m?r.m.ost:null,
    sklad:r.sklad,n:r.m?Object.fromEntries(Object.values(r.m.B).map(b=>[b.id,b.n])):{},wyn:r.wyn,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',zw:p.zw,dr:p.dr,on:!!p.c}))});
  const sync=r=>{const o=pub(r);r.players.forEach(p=>{if(p.c)send(p.c,{...o,you:p.id})})};
  const find=c=>{const r=c.linroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  const wDr=(r,d)=>r.players.filter(p=>p.dr===d).length,wolne=(r,bez)=>S.ZW.filter(z=>!r.players.some(p=>p!==bez&&p.zw===z));
  function usun(r){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code)}
  function drop(r,p){
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);if(!r.players.some(q=>q.c))return usun(r);
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state==='gra'){r.m.wyszedl(p.id);if(!r.m.zostali(0)||!r.m.zostali(1))return przerwij(r)}
    sync(r);
  }
  function leave(c,na_dobre){
    const f=find(c);c.linroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(!r.players.some(q=>q.c)&&r.state!=='gra')return usun(r);
    if(r.host===p.id){const q=r.players.find(q=>q.c);if(q)r.host=q.id}sync(r);
  }
  /* --- mecz --- */
  function start(r){
    r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(!rooms.has(r.code)||r.players.length<2)return;
    for(const d of[0,1])if(!wDr(r,d))r.players[r.players.length-1].dr=d; // pusta drużyna dostaje ostatnią osobę
    r.ziarno=crypto.randomInt(1,2**31-1);r.sklad=r.players.map(p=>({id:p.id,name:p.name,zw:p.zw,dr:p.dr,w:W.gr(r,p)}));
    r.m=S.mecz({ziarno:r.ziarno,wiek:r.wiek,gracze:r.sklad});r.wyn=null;r.state='gra';runda(r);
  }
  function runda(r){clearTimeout(r.timer);r.m.start();r.od=teraz()+T.odlicz;sync(r);czekaj(r)}
  function czekaj(r){clearTimeout(r.timer);r.timer=setTimeout(()=>{const t=teraz()-r.od;r.m.tik(t);if(r.m.gra)czekaj(r);else koniecRundy(r)},Math.max(5,(teraz()-r.od>=S.CZAS?200:S.CZAS-(teraz()-r.od))+15))} // po czasie przy równej linie czekamy na następną odpowiedź
  function koniecRundy(r){clearTimeout(r.timer);sync(r);r.timer=setTimeout(()=>r.m.koniec==null?runda(r):finisz(r),r.m.koniec==null?T.przerwa:T.wynik)}
  function finisz(r){clearTimeout(r.timer);const m=r.m;r.wyn={dr:m.koniec,wyg:m.wyg,lista:r.sklad.map(q=>({id:q.id,name:q.name,zw:q.zw,dr:q.dr,ok:m.B[q.id].ok,ile:m.B[q.id].ok+m.B[q.id].zle,pkt:m.punkty(q.id)})).sort((a,b)=>b.ok-a.ok)};r.state='wynik';r.m=null;sync(r);r.players.slice().forEach(p=>{if(!p.c)drop(r,p)})}
  function przerwij(r){clearTimeout(r.timer);r.state='lobby';r.m=null;r.sklad=[];bc(r,{t:'lin:koniec'});sync(r)} // jedna drużyna została pusta
  /* --- pokój --- */
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.linroom=null;clearTimeout(st.t);st.c=c;c.linroom=r;sync(r);return}
    if(r.state==='gra')return send(c,{t:'lin:err',msg:'Ten mecz już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'lin:err',msg:`Pokój jest pełny (maks. ${MAXP} osób).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const w=wolne(r),p={id:crypto.randomBytes(3).toString('hex'),key,c,name,zw:w[crypto.randomInt(w.length)],dr:wDr(r,0)<=wDr(r,1)?0:1,av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',t:0};r.players.push(p);if(!r.host)r.host=p.id;c.linroom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='lin:create'||m.t==='lin:join'){
      let r;if(m.t==='lin:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'lin:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.linroom&&c.linroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',players:[],wiek:Object.hasOwn(P.WIEK,m.wiek||'')?m.wiek:'maly',ziarno:0,od:0,sklad:[],wyn:null,m:null,timer:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f,host=r.host===p.id,spokoj=r.state!=='gra';
    switch(m.t){
      case 'lin:wiek':if(host&&spokoj&&Object.hasOwn(P.WIEK,m.wiek||'')){r.wiek=m.wiek;sync(r)}break;
      case 'lin:dr':if(spokoj&&wDr(r,1-p.dr)<S.MAXD){p.dr=1-p.dr;sync(r)}break; // zmiana drużyny
      case 'lin:zw':{if(!spokoj)break;const w=wolne(r,p),i=w.indexOf(p.zw);p.zw=w[(i+1)%w.length];sync(r);break} // następny wolny zwierzak
      case 'lin:start':if(!host||!spokoj)break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'lin:err',msg:'Potrzeba dwóch telefonów.'});break}start(r);break;
      case 'lin:odp':{if(r.state!=='gra'||!r.m.gra||!Number.isInteger(m.n)||typeof m.d!=='number'||!Number.isFinite(m.d))break;const n=teraz()-r.od;if(n<0)break;
        const t=Math.round(Math.min(n,Math.max(n-900,r.m.t||0,m.d))),e=r.m.odpowiedz(p.id,m.n,m.i,t);if(e)bc(r,{t:'lin:zd',e});else{const b=r.m.B[p.id];if(b)send(c,{t:'lin:nie',n:b.n})}if(!r.m.gra)koniecRundy(r);break}
      case 'lin:lobby':if(host&&r.state==='wynik'){r.state='lobby';sync(r)}break;
      case 'lin:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  const wiek=W.obsluga(find,r=>r.state!=='gra',sync);
  return{msg,leave,rooms,sockets,wiek};
};
