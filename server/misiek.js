'use strict';
// Misiek – pluszowy miś z tykającą bombą skacze z telefonu na telefon. Kto go ma, stuka i oddaje; u kogo wybuchnie, ten robi śmieszne zadanie.
// Aż do wybuchu nikt poza posiadaczem nie wie, gdzie jest miś: serwer mówi to tylko jemu, więc nie widać tego także w wiadomościach. Miś skacze całkiem losowo.
const crypto=require('crypto');
const MAXP=8,RUNDY=[5,10,15];
module.exports=function(H,cfg){
  const {send,clean}=H,T={start:3400,lontMin:9000,lontMax:26000,chwyt:500,bum:3000,zad:150000,zablok:1200,brawo:2600,away:45000,...cfg};
  const rooms=new Map(),los=n=>crypto.randomInt(n);
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[los(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const pub=r=>({t:'mis:room',code:r.code,host:r.host,state:r.state,rundy:r.rundy,runda:r.runda,kto:r.kto,nr:r.nr,od:r.od,teraz:Date.now(),zad:r.zad,inne:r.inne,ok:r.ok,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,on:!!p.c,pkt:p.pkt,wyb:p.wyb}))});
  const tajne=r=>r.state==='start'||r.state==='gra';
  const sync=r=>{const o=pub(r);r.players.forEach(p=>{if(p.c)send(p.c,{...o,kto:tajne(r)&&r.kto!==p.id?null:r.kto,you:p.id})})};
  const find=c=>{const r=c.misroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null},kto=r=>r.players.find(p=>p.id===r.kto);
  const zegar=(r,f,ms)=>{clearTimeout(r.timer);r.timer=setTimeout(f,ms)};
  function drop(r,p){
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);
    if(!r.players.some(q=>q.c)){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state!=='lobby'&&r.players.length<2)return finish(r,true);
    if(r.kto===p.id){if(r.state==='gra')return daj(r,p,true);if(r.state==='bum'||r.state==='zad')return dalej(r);if(r.state==='start')r.kto=nast(r,null).id}
    sync(r);
  }
  function leave(c,na_dobre){
    const f=find(c);c.misroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(!r.players.some(q=>q.c)&&r.state==='lobby'){r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code);return}
    if(r.host===p.id){const q=r.players.find(q=>q.c);if(q)r.host=q.id}
    if(r.state==='gra'&&r.kto===p.id&&r.players.some(q=>q.c))return daj(r,p,true); // miś nie czeka na telefon bez sieci
    sync(r);
  }
  /* --- runda --- */
  function nast(r,od){ // następny telefon: każdy inny ma równe szanse, także ten, od którego miś właśnie przyszedł. Przy trzech telefonach bez tego miś chodziłby w kółko
    let k=r.players.filter(p=>p.c&&p!==od);if(!k.length)k=r.players.filter(p=>p!==od);return k.length?k[los(k.length)]:od;
  }
  function start(r){r.kto=nast(r,null).id;r.state='start';r.uzbr=false;r.zad=-1;r.inne=false;r.ok=null;r.od=Date.now();sync(r);
    zegar(r,()=>{const p=kto(r);if(!p||!p.c)r.kto=nast(r,null).id;r.state='gra';r.od=Date.now();r.nr++;r.dost=Date.now();sync(r);zegar(r,()=>lont(r),T.lontMin+los(T.lontMax-T.lontMin+1))},T.start)}
  function lont(r){const n=Date.now()-r.dost;if(n<T.chwyt){r.uzbr=true;return zegar(r,()=>bum(r),T.chwyt-n)}bum(r)} // świeżo złapany miś jest choć chwilę widoczny
  function daj(r,p,sila){
    if(r.state!=='gra'||r.kto!==p.id||(r.uzbr&&!sila))return;const q=nast(r,p);if(!q||q===p)return;r.kto=q.id;r.nr++;r.dost=Date.now();if(sila)sync(r);
    r.players.forEach(x=>{if(x.c)send(x.c,{t:'mis:u',kto:x===q?q.id:null,od:x===p?p.id:null,nr:r.nr})}); // każdy wie, że miś skoczył, ale tylko nowy posiadacz wie dokąd
  }
  function bum(r){const p=kto(r);r.state='bum';r.od=Date.now();p.wyb++;r.players.forEach(q=>{if(q!==p&&q.c)q.pkt+=2});sync(r);zegar(r,()=>{r.state='zad';r.od=Date.now();r.zad=zadanie(r);sync(r);zegar(r,()=>dalej(r),T.zad)},T.bum)}
  function zadanie(r){if(!r.tal.length){r.tal=[...Array(r.ile).keys()];for(let i=r.tal.length-1;i>0;i--){const j=los(i+1);[r.tal[i],r.tal[j]]=[r.tal[j],r.tal[i]]}}return r.tal.pop()}
  function dalej(r){r.runda++;if(r.runda>=r.rundy)return finish(r,false);start(r)}
  function finish(r,aborted){
    clearTimeout(r.timer);r.state='lobby';const k=[...r.players].sort((a,b)=>b.pkt-a.pkt||a.wyb-b.wyb),rank=k.map(p=>({id:p.id,name:p.name,av:p.av,pkt:p.pkt,wyb:p.wyb,m:1+k.filter(q=>q.pkt>p.pkt).length}));
    bc(r,{t:'mis:end',rank,aborted:!!aborted,rundy:r.runda});r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(rooms.has(r.code))sync(r);
  }
  /* --- pokój --- */
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.misroom=null;clearTimeout(st.t);st.c=c;c.misroom=r;sync(r);return}
    if(r.state!=='lobby')return send(c,{t:'mis:err',msg:'Gra w tym pokoju już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'mis:err',msg:`Pokój jest pełny (maks. ${MAXP} osób).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,pkt:0,wyb:0,t:0};r.players.push(p);if(!r.host)r.host=p.id;c.misroom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='mis:create'||m.t==='mis:join'){
      let r;if(m.t==='mis:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'mis:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.misroom&&c.misroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',players:[],rundy:5,runda:0,kto:null,nr:0,od:0,dost:0,uzbr:false,zad:-1,inne:false,ok:null,ile:1,tal:[],timer:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f;
    switch(m.t){
      case 'mis:rundy':if(r.host===p.id&&r.state==='lobby'&&RUNDY.includes(m.n)){r.rundy=m.n;sync(r)}break;
      case 'mis:start':if(r.host!==p.id||r.state!=='lobby')break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'mis:err',msg:'Potrzeba przynajmniej dwóch telefonów.'});break}
        {const ile=Number.isInteger(m.ile)&&m.ile>0&&m.ile<=1000?m.ile:1;if(ile!==r.ile){r.ile=ile;r.tal=[]}}r.runda=0;r.nr=0;r.kto=null;r.players.forEach(q=>{q.pkt=q.wyb=0});start(r);break;
      case 'mis:daj':if(m.nr===r.nr)daj(r,p);break;
      case 'mis:inne':if(r.state==='zad'&&r.kto===p.id&&!r.inne){r.inne=true;r.zad=zadanie(r);sync(r)}break;
      case 'mis:zrobione':case 'mis:pomin':if(r.state!=='zad'||r.kto===p.id||Date.now()-r.od<T.zablok)break;r.ok=m.t==='mis:zrobione';if(!r.ok){dalej(r);break}kto(r).pkt++;r.state='brawo';r.od=Date.now();sync(r);zegar(r,()=>dalej(r),T.brawo);break; // ocenia ktoś inny niż wykonawca
      case 'mis:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  return{msg,leave,rooms,sockets};
};
