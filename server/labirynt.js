'use strict';
// Labirynt Jeżyka, gra „Przewodnik”: jedno dziecko prowadzi jeżyka i widzi na furtkach tylko zwierzątka, a pozostałe widzą mapę i pytania i mówią, którą furtkę otworzyć. Co labirynt zmiana ról.
// Gdy ktoś ma w profilu wiek, każdy gra na swoim poziomie (r.osob): długość labiryntu jest dla tego, kto prowadzi, a pytania każdy przewodnik ma dla siebie.
// Labirynt układa wspólny silnik (site/labirynt-silnik.js) z numeru, więc serwer wysyła tylko numer i kolejne kroki jeżyka, a sam liczy jabłka i pilnuje drogi.
const crypto=require('crypto'),S=require('../site/labirynt-silnik.js'),P=require('../site/labirynt-pytania.js'),W=require('./wiek.js');
const MAXP=4;
module.exports=function(H,cfg){
  const {send,clean}=H,T={rola:5200,dom:5200,away:30000,...cfg};
  const rooms=new Map();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const pub=r=>({t:'lab:room',code:r.code,host:r.host,state:r.state,wiek:r.wiek,temat:r.temat,rowno:r.rowno!==false,osob:!!r.osob,poz:r.poz||r.wiek,runda:r.runda,rundy:r.rundy,kto:r.kto,ziarno:r.ziarno,byly:r.bylyr,kroki:r.kroki,suma:r.suma,wyn:r.wyn,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',on:!!p.c}))});
  const sync=r=>{const o=pub(r);r.players.forEach(p=>{if(p.c)send(p.c,{...o,you:p.id})})};
  const find=c=>{const r=c.labroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  const zegar=(r,f,ms)=>{clearTimeout(r.timer);r.timer=setTimeout(f,ms)};
  function sprzatnij(r){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code)}
  function drop(r,p){
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);if(!r.players.some(q=>q.c)){sprzatnij(r);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state!=='lobby'&&r.state!=='wynik'){if(r.players.length<2){clearTimeout(r.timer);return koniec(r)}if(r.kto===p.id&&r.state!=='dom'){r.runda--;return runda(r)}} // prowadził ten, kto wyszedł: labirynt od nowa z kimś innym
    sync(r);
  }
  function leave(c,na_dobre){
    const f=find(c);c.labroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(!r.players.some(q=>q.c)&&(r.state==='lobby'||r.state==='wynik')){sprzatnij(r);return}
    if(r.host===p.id){const q=r.players.find(q=>q.c);if(q)r.host=q.id}sync(r);
  }
  /* --- przebieg --- */
  function start(r){r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(!rooms.has(r.code)||r.players.length<2)return;r.players.forEach(p=>{p.byl=0});r.runda=-1;r.rundy=r.players.length; // labirynty są długie, więc każdy prowadzi raz
    r.suma=0;r.wyn=[];runda(r)}
  function runda(r){
    r.runda++;if(r.runda>=r.rundy)return koniec(r);const naj=Math.min(...r.players.map(p=>p.byl)),p=r.players.find(p=>p.byl===naj&&p.c)||r.players.find(p=>p.c)||r.players[0]; // prowadzi ten, kto robił to najmniej razy
    r.kto=p.id;p.byl++;r.ziarno=crypto.randomInt(1,2**31-1);r.bylyr=r.byly.slice(-14);r.osob=r.rowno!==false&&r.players.some(q=>q.gr);r.poz=r.osob&&W.gr(r,p)||r.wiek;r.m=S.uloz({ziarno:r.ziarno,wiek:r.poz,temat:r.osob?'mix':r.temat,osob:r.osob,byly:r.bylyr});r.byly.push(...r.m.pyt.map(q=>q.id));r.post=S.postep(r.m);r.kroki=[];r.state='rola';sync(r);zegar(r,()=>{r.state='gra';sync(r)},T.rola);
  }
  function koniec(r){r.state='wynik';r.kto=null;r.m=r.post=null;sync(r);r.players.slice().forEach(p=>{if(!p.c)drop(r,p)})}
  /* --- pokój --- */
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.labroom=null;clearTimeout(st.t);st.c=c;c.labroom=r;sync(r);return}
    if(r.state!=='lobby'&&r.state!=='wynik')return send(c,{t:'lab:err',msg:'Gra w tym pokoju już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'lab:err',msg:`Pokój jest pełny (maks. ${MAXP} osoby).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',byl:0,t:0};r.players.push(p);if(!r.host)r.host=p.id;c.labroom=r;sync(r);
  }
  const dobreOpcje=(w,t)=>Object.hasOwn(P.WIEK,w||'')&&!P.WIEK[w].czyta&&(t==='mix'||P.WIEK[w].t.includes(t));
  function msg(c,m){
    if(m.t==='lab:create'||m.t==='lab:join'){
      let r;if(m.t==='lab:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'lab:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.labroom&&c.labroom!==r)leave(c,true);
      if(!r){const d=dobreOpcje(m.wiek,m.temat);r={code:code(),host:null,state:'lobby',players:[],wiek:d?m.wiek:'maly',temat:d?m.temat:'mix',runda:0,rundy:0,kto:null,ziarno:0,byly:[],bylyr:[],kroki:[],suma:0,wyn:[],m:null,post:null,timer:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f,host=r.host===p.id,spokoj=r.state==='lobby'||r.state==='wynik';
    switch(m.t){
      case 'lab:opcje':if(host&&spokoj&&dobreOpcje(m.wiek,m.temat)){r.wiek=m.wiek;r.temat=m.temat;sync(r)}break;
      case 'lab:start':if(!host||!spokoj)break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'lab:err',msg:'Potrzeba dwóch telefonów.'});break}start(r);break;
      case 'lab:krok':{if(r.state!=='gra'||r.kto!==p.id||!Number.isInteger(m.c))break;const e=r.post.krok(m.c);if(!e){send(c,{...pub(r),you:p.id});break}r.kroki.push(m.c);r.players.forEach(q=>{if(q.c&&q!==p)send(q.c,{t:'lab:krok',c:m.c})}); // kroki poza korytarzem serwer odrzuca i odsyła stan
        if(e.some(x=>x.z==='dom')){r.suma+=r.post.jab;r.wyn.push({kto:p.id,name:p.name,av:p.av,jab:r.post.jab,gw:S.gwiazdki(r.post.bledy)});r.state='dom';sync(r);zegar(r,()=>runda(r),T.dom)}break}
      case 'lab:skrz':{if(r.state!=='gra'||r.kto!==p.id||!Number.isInteger(m.i)||!Number.isInteger(m.nr))break;const e=r.post.skrzynia(m.i,m.nr);if(!e){send(c,{...pub(r),you:p.id});break}r.kroki.push(S.kodSkrz(m.i,m.nr));r.players.forEach(q=>{if(q.c&&q!==p)send(q.c,{t:'lab:skrz',i:m.i,nr:m.nr})});break} // skrzynia: serwer sam sprawdza odpowiedź
      case 'lab:lobby':if(host&&r.state==='wynik'){r.state='lobby';sync(r)}break;
      case 'lab:leave':leave(c,true);break;
    }
  }
  const wiek=W.obsluga(find,r=>r.state==='lobby'||r.state==='wynik',sync);
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  return{msg,leave,wiek,rooms,sockets};
};
