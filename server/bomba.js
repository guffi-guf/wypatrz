'use strict';
// Odbij bombę! – bomby przelatują między telefonami. Zasady i loty liczy wspólny silnik (site/bomba-silnik.js), a ten plik pilnuje pokoju:
// kod, gotowość, zwierzątka, odliczanie, powroty po zerwanym połączeniu i rewanż. O trafieniach, sercach i wyniku decyduje serwer.
const crypto=require('crypto'),W=require('./wiek.js'),S=require('../site/bomba-silnik.js');
const MAXP=S.MAXG,ZW=['lis','mis','panda','zaba','krolik','kot','pingwin','jez'];
module.exports=function(H,cfg){
  const {send,clean}=H,T={pokaz:5600,odlicz:3300,wynik:1900,away:30000,krok:20,...cfg};
  const rooms=new Map();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const pub=r=>({t:'bom:room',code:r.code,host:r.host,state:r.state,tryb:r.tryb,bonusy:r.bonusy,rowno:r.rowno!==false,od:r.od,teraz:Date.now(),mecz:r.mecz,wynik:r.wynik,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,zw:p.zw,gr:p.gr||'',wiek:W.gr(r,p),on:!!p.c,got:p.got,gra:p.gra}))});
  const sync=r=>{const o=pub(r);r.players.forEach(p=>{if(p.c)send(p.c,{...o,you:p.id})})};
  const find=c=>{const r=c.bomroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  const zegar=(r,f,ms)=>{clearTimeout(r.timer);r.timer=setTimeout(f,ms)};
  const spokoj=r=>r.state==='lobby'||r.state==='wynik';
  function sprzatnij(r){clearTimeout(r.timer);clearInterval(r.petla);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code)}
  function drop(r,p){
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);
    if(!r.players.some(q=>q.c)){sprzatnij(r);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.silnik&&r.state==='gra'&&p.gra)r.silnik.wyszedl(p.id);
    if((r.state==='pokaz'||r.state==='odlicz')&&r.players.filter(q=>q.gra).length<2){clearTimeout(r.timer);r.state='lobby';r.players.forEach(q=>q.got=false)}
    sync(r);
  }
  function leave(c,na_dobre){
    const f=find(c);c.bomroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(!r.players.some(q=>q.c)&&spokoj(r)){sprzatnij(r);return}
    if(r.silnik&&r.state==='gra')r.silnik.polaczony(p.id,false);if(spokoj(r))p.got=false;
    if(r.host===p.id){const q=r.players.find(q=>q.c);if(q)r.host=q.id}
    sync(r);
  }
  /* --- mecz --- */
  function start(r,rewanz){
    r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(!rooms.has(r.code)||r.players.length<2)return;clearInterval(r.petla);r.silnik=null;r.mecz++;r.wynik=null;r.players.forEach(p=>{p.gra=true;p.ukryty=false});
    const licz=()=>{r.state='odlicz';r.od=Date.now();sync(r);zegar(r,()=>graj(r),T.odlicz)};
    if(rewanz)return licz();r.state='pokaz';r.od=Date.now();sync(r);zegar(r,licz,T.pokaz); // przykład odbicia tylko przed pierwszym meczem
  }
  function graj(r){
    r.state='gra';r.od=Date.now();const g=r.players.filter(p=>p.gra);
    r.silnik=S.silnik({gracze:g.map(p=>({id:p.id,on:!!p.c,wiek:W.gr(r,p)})),tryb:r.tryb,bonusy:r.bonusy,teraz:Date.now,los:()=>crypto.randomInt(1e9)/1e9,zapas:T.zapas,emit:l=>{bc(r,{t:'bom:z',l});if(l.some(e=>e.z==='koniec'))koniec(r,l.find(e=>e.z==='koniec'))}});
    g.forEach(p=>r.silnik.lag(p.id,p.lag));sync(r);r.silnik.start();stan(r);r.petla=setInterval(()=>{try{r.silnik.krok()}catch(e){console.error(e)}},T.krok);
  }
  const stan=(r,c)=>{const o={t:'bom:stan',teraz:Date.now(),...r.silnik.stan()};c?send(c,o):bc(r,o)};
  function koniec(r,k){
    clearInterval(r.petla);const im=new Map(r.players.map(p=>[p.id,p]));
    r.wynik=k.rank.filter(w=>im.has(w.id)).map((w,i)=>({...w,m:i+1,name:im.get(w.id).name,av:im.get(w.id).av,zw:im.get(w.id).zw})); // kto wyszedł z pokoju, nie zajmuje miejsca
    zegar(r,()=>{r.state='wynik';r.od=Date.now();r.silnik=null;r.players.forEach(p=>{p.got=false;p.gra=false});r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(rooms.has(r.code))sync(r)},T.wynik);
  }
  /* --- pokój --- */
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.bomroom=null;clearTimeout(st.t);st.c=c;c.bomroom=r;st.ukryty=false;sync(r);if(r.silnik&&r.state==='gra'){if(st.gra)r.silnik.polaczony(st.id,true);stan(r,c)}return}
    if(!spokoj(r))return send(c,{t:'bom:err',msg:'Mecz w tym pokoju już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'bom:err',msg:`Pokój jest pełny (maks. ${MAXP} osób).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const wolne=z=>ZW.includes(z)&&!r.players.some(p=>p.zw===z),p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',zw:wolne(m.zw)?m.zw:ZW.find(wolne),got:false,gra:false,lag:0,ukryty:false,brawo:0,t:0};
    r.players.push(p);if(!r.host)r.host=p.id;c.bomroom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='bom:czas'){send(c,{t:'bom:czas',c:m.c,s:Date.now()});const f=find(c);if(f&&Number.isFinite(m.r)){f.p.lag=Math.min(500,Math.max(0,m.r/2));if(f.r.silnik)f.r.silnik.lag(f.p.id,f.p.lag)}return} // wspólny zegar i opóźnienie sieci
    if(m.t==='bom:create'||m.t==='bom:join'){
      let r;if(m.t==='bom:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'bom:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.bomroom&&c.bomroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',players:[],tryb:'latwy',bonusy:false,od:0,mecz:0,wynik:null,silnik:null,timer:0,petla:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f,host=r.host===p.id,z=r.silnik&&r.state==='gra'&&p.gra;
    switch(m.t){
      case 'bom:pal':if(z){r.silnik.paletka(p.id,m.x);r.players.forEach(q=>{const g=q.c&&q!==p&&r.silnik.gracz(q.id);if(g&&g.serca<=0)send(q.c,{t:'bom:pal',kto:p.id,x:m.x})})}break; // ruch cudzej paletki widzą tylko kibice
      case 'bom:traf':if(z)r.silnik.trafienie(p.id,String(m.id),m.nr,m.x);break;
      case 'bom:lap':if(z)r.silnik.zlapal(p.id,m.nr,m.x);break;
      case 'bom:ukryty':if(z&&p.ukryty!==!!m.on){p.ukryty=!!m.on;r.silnik.polaczony(p.id,!p.ukryty);if(!p.ukryty)stan(r,c)}break; // telefon zgaszony albo inna aplikacja
      case 'bom:brawo':{const n=Date.now();if(r.state==='gra'&&n-p.brawo>350){p.brawo=n;bc(r,{t:'bom:brawo',od:p.id,kto:String(m.kto).slice(0,12)})}break}
      case 'bom:zw':if(spokoj(r)&&ZW.includes(m.zw)&&!r.players.some(q=>q!==p&&q.zw===m.zw)){p.zw=m.zw;sync(r)}break;
      case 'bom:got':if(spokoj(r)){p.got=!!m.on;sync(r)}break;
      case 'bom:opcje':if(!host||!spokoj(r))break;if(Object.hasOwn(S.TRYBY,m.tryb||''))r.tryb=m.tryb;if(typeof m.bonusy==='boolean')r.bonusy=m.bonusy;sync(r);break;
      case 'bom:start':{if(!host||r.state!=='lobby')break;const g=r.players.filter(q=>q.c);if(g.length<2){send(c,{t:'bom:err',msg:'Potrzeba przynajmniej dwóch osób.'});break}if(g.some(q=>!q.got)){send(c,{t:'bom:err',msg:'Nie wszyscy są gotowi.'});break}start(r,false);break}
      case 'bom:rewanz':if(host&&r.state==='wynik'){if(r.players.filter(q=>q.c).length<2){send(c,{t:'bom:err',msg:'Potrzeba przynajmniej dwóch osób.'});break}start(r,true)}break;
      case 'bom:lobby':if(host&&r.state==='wynik'){r.state='lobby';r.players.forEach(q=>q.got=false);sync(r)}break;
      case 'bom:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  const wiek=W.obsluga(find,r=>spokoj(r),sync);
  return{msg,leave,rooms,sockets,wiek};
};
