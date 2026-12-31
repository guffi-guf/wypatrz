'use strict';
// Balonowy wyścig – każdy pompuje swój balon ćwiczeniami (kamera sprawdza je w telefonie) albo pompkami na ekranie.
// Do serwera nie trafia żaden obraz: telefon wysyła tylko „zrobiłem jedno powtórzenie”, a serwer pilnuje tempa, liczy procenty i rozstrzyga.
const crypto=require('crypto');
const MAXP=8,KOLORY=['czerwony','niebieski','zolty','zielony','rozowy','turkusowy','pomaranczowy','fioletowy'];
// ile procent za powtórzenie i jak szybko da się je uczciwie zrobić (ms)
const CW={przysiad:{pkt:10,min:450},skok:{pkt:10,min:220},pajac:{pkt:10,min:350},klask:{pkt:5,min:220},kolana:{pkt:5,min:200}},POMPKI={pkt:1,min:70};
module.exports=function(H,cfg){
  const {send,clean}=H,T={kalib:90000,odlicz:3700,gra:60000,lot:7500,away:45000,...cfg};
  const rooms=new Map();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const pub=r=>({t:'bal:room',code:r.code,host:r.host,state:r.state,ster:r.ster,cw:r.cw,od:r.od,teraz:Date.now(),czas:T.gra,wyg:r.wyg,rank:r.rank,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,kol:p.kol,on:!!p.c,proc:p.proc,powt:p.powt,got:p.got,przerwa:p.przerwa}))});
  const sync=r=>{const o=pub(r);r.players.forEach(p=>{if(p.c)send(p.c,{...o,you:p.id})})};
  const find=c=>{const r=c.balroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  const zegar=(r,f,ms)=>{clearTimeout(r.timer);r.timer=setTimeout(f,ms)};
  function drop(r,p){
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);
    if(!r.players.some(q=>q.c)){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state==='gra'&&r.players.length<2)return koniec(r);
    if((r.state==='kalib'||r.state==='odlicz')&&r.players.length<2){clearTimeout(r.timer);r.state='lobby'}
    sync(r);if(r.state==='kalib')gotowi(r);
  }
  function leave(c,na_dobre){
    const f=find(c);c.balroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(!r.players.some(q=>q.c)&&r.state==='lobby'){r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    if(r.host===p.id){const q=r.players.find(q=>q.c);if(q)r.host=q.id}
    sync(r);if(r.state==='kalib')gotowi(r);
  }
  /* --- przebieg meczu --- */
  function start(r){r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(r.players.length<2)return;r.players.forEach(p=>{p.proc=p.powt=0;p.ost=0;p.noga='';p.got=false;p.przerwa=false});r.wyg=null;r.rank=null;r.state='kalib';r.od=Date.now();
    if(r.ster==='pompki')return odlicz(r);sync(r);zegar(r,()=>odlicz(r),T.kalib)} // przy kamerze czekamy, aż każdy się ustawi
  function gotowi(r){if(r.state==='kalib'&&r.players.every(p=>p.got||!p.c)&&r.players.some(p=>p.got))odlicz(r)}
  function odlicz(r){r.state='odlicz';r.od=Date.now();sync(r);zegar(r,()=>{r.state='gra';r.od=Date.now();sync(r);zegar(r,()=>koniec(r),T.gra)},T.odlicz)}
  function koniec(r){
    clearTimeout(r.timer);const k=[...r.players].sort((a,b)=>b.proc-a.proc||(a.kiedy||0)-(b.kiedy||0)||b.powt-a.powt),lepsi=p=>k.filter(q=>q.proc>p.proc||(q.proc===100&&p.proc===100&&q.kiedy<p.kiedy)).length;
    r.rank=k.map(p=>({id:p.id,name:p.name,av:p.av,kol:p.kol,proc:p.proc,powt:p.powt,m:1+lepsi(p)}));r.wyg=k[0].id;r.state='wynik';r.od=Date.now();sync(r);r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});
  }
  function dodaj(r,p,ile){p.proc=Math.min(100,p.proc+ile);p.powt++;p.kiedy=Date.now();bc(r,{t:'bal:p',id:p.id,proc:p.proc,powt:p.powt,ile});if(p.proc>=100)koniec(r)}
  /* --- pokój --- */
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.balroom=null;clearTimeout(st.t);st.c=c;c.balroom=r;sync(r);return}
    if(r.state!=='lobby'&&r.state!=='wynik')return send(c,{t:'bal:err',msg:'Wyścig w tym pokoju już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'bal:err',msg:`Pokój jest pełny (maks. ${MAXP} osób).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const wolny=k=>KOLORY.includes(k)&&!r.players.some(p=>p.kol===k),p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,kol:wolny(m.kol)?m.kol:KOLORY.find(wolny),proc:0,powt:0,ost:0,noga:'',got:false,przerwa:false,kiedy:0,t:0};
    r.players.push(p);if(!r.host)r.host=p.id;c.balroom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='bal:create'||m.t==='bal:join'){
      let r;if(m.t==='bal:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'bal:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.balroom&&c.balroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',players:[],ster:'kamera',cw:'przysiad',od:0,wyg:null,rank:null,timer:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f,spokoj=r.state==='lobby'||r.state==='wynik',host=r.host===p.id;
    switch(m.t){
      case 'bal:kolor':if(spokoj&&KOLORY.includes(m.kol)&&!r.players.some(q=>q!==p&&q.kol===m.kol)){p.kol=m.kol;sync(r)}break;
      case 'bal:opcje':if(!host||!spokoj)break;if(m.ster==='kamera'||m.ster==='pompki')r.ster=m.ster;if(Object.hasOwn(CW,m.cw||''))r.cw=m.cw;sync(r);break; // jedno sterowanie dla całego meczu
      case 'bal:start':if(!host||!spokoj)break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'bal:err',msg:'Potrzeba przynajmniej dwóch osób.'});break}start(r);break;
      case 'bal:lobby':if(host&&r.state==='wynik'){r.state='lobby';sync(r)}break;
      case 'bal:gotowy':if(r.state==='kalib'&&!p.got){p.got=true;sync(r);gotowi(r)}break;
      case 'bal:juz':if(host&&r.state==='kalib'&&r.players.filter(q=>q.got).length>=2)odlicz(r);break; // gospodarz nie musi czekać na wszystkich
      case 'bal:przerwa':p.przerwa=!!m.on;bc(r,{t:'bal:prz',id:p.id,on:p.przerwa});break;
      case 'bal:rep':{const n=Date.now();if(r.state!=='gra'||r.ster!=='kamera'||n-p.ost<CW[r.cw].min)break;p.ost=n;dodaj(r,p,CW[r.cw].pkt);break}
      case 'bal:pomp':{const n=Date.now();if(r.state!=='gra'||r.ster!=='pompki'||(m.k!=='L'&&m.k!=='P')||m.k===p.noga||n-p.ost<POMPKI.min)break;p.noga=m.k;p.ost=n;dodaj(r,p,POMPKI.pkt);break} // pompki tylko na zmianę
      case 'bal:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  return{msg,leave,rooms,sockets};
};
