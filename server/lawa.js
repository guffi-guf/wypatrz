'use strict';
// Podłoga to lawa na 2–6 telefonach. Wszyscy mają tę samą drogę i ten sam początek pokazu; każde dziecko skacze na swoim telefonie.
// Serwer zna drogę, więc sam sprawdza każdy skok, liczy pomyłki, życia (trzy na planszę) i kolejność na wyspie. Lawę liczy telefon i mówi tylko, że dogoniła.
const crypto=require('crypto'),W=require('./wiek.js'),S=require('../site/lawa-silnik.js');
const MAXP=6,MIEJSCA=[3,2,1];
module.exports=function(H,cfg){
  const {send,clean}=H,T={odlicz:2600,oklaski:2600,tablica:3600,ostatni:40000,away:30000,zapas:250,...cfg};
  const rooms=new Map(),teraz=()=>Date.now();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const stan=p=>({id:p.id,w:p.b?p.b.w:-1,bl:p.b?p.b.bl:0,zy:p.b?p.b.zy:S.ZYCIA,meta:p.meta,pkt:p.pkt,zysk:p.zysk});
  const wg=(r,p)=>W.gr(r,p)||r.wiek; // na jakim poziomie skacze ta osoba
  const pub=r=>({t:'law:room',code:r.code,host:r.host,state:r.state,wiek:r.wiek,rowno:r.rowno!==false,ziarno:r.ziarno,nr:r.nr,od:r.od,teraz:teraz(),wyn:r.wyn,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',wiek:wg(r,p),zw:p.zw,on:!!p.c,...stan(p)}))});
  const sync=r=>{const o=pub(r);r.players.forEach(p=>{if(p.c)send(p.c,{...o,you:p.id,zle:p.b?[...p.b.zle]:[]})})};
  const find=c=>{const r=c.lawroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  const gotowy=p=>p.meta!=null||p.b.odpadl; // już na wyspie albo bez żyć: na tej planszy nic więcej nie zrobi
  const trwa=r=>r.state==='gra'||r.state==='tablica';
  function sprzatnij(r){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code)}
  function drop(r,p){
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);if(!r.players.some(q=>q.c)){sprzatnij(r);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;sync(r);if(r.state==='gra')idz(r);
  }
  function leave(c,na_dobre){
    const f=find(c);c.lawroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(!r.players.some(q=>q.c)&&!trwa(r)){sprzatnij(r);return}
    if(r.host===p.id){const q=r.players.find(q=>q.c);if(q)r.host=q.id}sync(r);if(r.state==='gra')idz(r);
  }
  const wolne=(r,bez)=>S.ZW.filter(z=>!r.players.some(p=>p!==bez&&p.zw===z));
  /* --- pięć plansz --- */
  function start(r){
    r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(!rooms.has(r.code)||r.players.length<2)return;
    r.ziarno=crypto.randomInt(1,2**31-1);r.pl={};for(const p of r.players)r.pl[wg(r,p)]=r.pl[wg(r,p)]||S.plansze(r.ziarno,wg(r,p),0);r.wyn=[];r.players.forEach(p=>{p.pkt=0;p.gw=0;p.czas=0});plansza(r,0);
  }
  function plansza(r,nr){r.nr=nr;r.od=teraz()+(nr?1200:T.odlicz);r.pierw=0;r.koniec=0;r.state='gra';r.players.forEach(p=>{p.b=new S.Bieg(r.pl[wg(r,p)][nr]);p.meta=null;p.zysk=0});sync(r);idz(r)}
  const skacze=(r,p)=>r.od+S.czasPokazu(p.b.p,wg(r,p));
  function idz(r){
    clearTimeout(r.timer);if(r.state!=='gra')return;const n=teraz(),z=r.players.filter(p=>p.c);
    if(!r.koniec){if(z.length&&z.every(gotowy))r.koniec=n+T.oklaski;else if(r.pierw&&n>=r.pierw+T.ostatni)r.koniec=n}
    if(r.koniec&&n>=r.koniec)return podlicz(r);
    r.timer=setTimeout(()=>idz(r),Math.max(20,r.koniec?r.koniec-n:r.pierw?r.pierw+T.ostatni-n:5000));
  }
  function podlicz(r){
    r.players.filter(p=>p.meta!=null).sort((a,b)=>a.meta-b.meta).forEach((p,i)=>{p.zysk=p.b.gw+(MIEJSCA[i]||0);p.gw+=p.b.gw;p.pkt+=p.zysk});
    r.players.forEach(p=>{p.czas+=p.meta==null?T.ostatni*2:p.meta});r.state='tablica';sync(r);
    r.timer=setTimeout(()=>{if(r.nr+1<S.ILE)return plansza(r,r.nr+1);
      r.wyn=r.players.slice().sort((a,b)=>b.pkt-a.pkt||a.czas-b.czas).map((p,i)=>({id:p.id,name:p.name,zw:p.zw,m:i+1,pkt:p.pkt,gw:p.gw,rank:p.gw+([6,4,2][i]||0)}));
      r.state='wynik';r.players.forEach(p=>{p.b=null});sync(r);r.players.slice().forEach(p=>{if(!p.c)drop(r,p)})},T.tablica);
  }
  /* --- pokój --- */
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.lawroom=null;clearTimeout(st.t);st.c=c;c.lawroom=r;sync(r);return}
    if(trwa(r))return send(c,{t:'law:err',msg:'Ta gra już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'law:err',msg:`Pokój jest pełny (maks. ${MAXP} osób).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const w=wolne(r),zw=w.includes(m.zw)?m.zw:w[0],p={id:crypto.randomBytes(3).toString('hex'),key,c,name,zw,av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',t:0,b:null,meta:null,pkt:0,zysk:0,gw:0,czas:0};r.players.push(p);if(!r.host)r.host=p.id;c.lawroom=r;sync(r);
  }
  const wiekOk=w=>Object.hasOwn(S.WIEK,w||'');
  function msg(c,m){
    if(m.t==='law:czas')return send(c,{t:'law:czas',c:m.c,s:teraz()});
    if(m.t==='law:create'||m.t==='law:join'){
      let r;if(m.t==='law:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'law:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.lawroom&&c.lawroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',players:[],wiek:wiekOk(m.wiek)?m.wiek:'maly',ziarno:0,nr:0,od:0,pl:{},wyn:[],pierw:0,koniec:0,timer:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f,host=r.host===p.id,gra=r.state==='gra'&&m.nr===r.nr&&p.b&&!gotowy(p);
    switch(m.t){
      case 'law:opcje':if(host&&!trwa(r)&&wiekOk(m.wiek)){r.wiek=m.wiek;sync(r)}break;
      case 'law:zw':if(!trwa(r)&&wolne(r,p).includes(m.zw)){p.zw=m.zw;sync(r)}break;
      case 'law:start':if(!host||trwa(r))break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'law:err',msg:'Potrzeba dwóch telefonów.'});break}start(r);break;
      case 'law:skok':{if(!gra)break;if(teraz()<skacze(r,p)-T.zapas){send(c,{t:'law:nie',nr:r.nr,...stan(p),zle:[...p.b.zle]});break}
        const e=m.w===p.b.w+1?p.b.skok(m.c):null;if(!e){send(c,{t:'law:nie',nr:r.nr,...stan(p),zle:[...p.b.zle]});break}if(e.meta){p.b.dom();p.meta=teraz()-r.od;r.pierw=r.pierw||teraz()}bc(r,{t:'law:st',nr:r.nr,...stan(p)});if(gotowy(p))idz(r);break}
      case 'law:zlap':if(gra&&S.WIEK[wg(r,p)].lapie&&p.b.zlapany()){bc(r,{t:'law:st',nr:r.nr,...stan(p)});if(gotowy(p))idz(r)}break;
      case 'law:lobby':if(host&&r.state==='wynik'){r.state='lobby';sync(r)}break;
      case 'law:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  const wiek=W.obsluga(find,r=>!trwa(r),sync);
  return{msg,leave,rooms,sockets,wiek};
};
