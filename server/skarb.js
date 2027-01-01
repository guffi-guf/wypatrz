'use strict';
// Ukryty skarb – 2–6 dzieci. Każde chowa na swojej wyspie cztery skarby i dwa kraby, a potem wszyscy naraz kopią na cudzych wyspach.
// Schowki zna tylko serwer: telefon wysyła numer kopczyka i dostaje wynik. Skarb, którego nikt nie znajdzie, zostaje u właściciela wyspy.
// Pokój: lobby → chowaj → (kop → pokaz) × rundy → lobby i „ska:end”. Zasady: site/skarb-silnik.js.
const crypto=require('crypto'),W=require('./wiek.js'),S=require('../site/skarb-silnik.js');
const MAXP=6;
module.exports=function(H,cfg){
  const {send,clean}=H,T={chowaj:45000,zapas:2500,wstep:2600,kop:45000,pokaz:6500,chwila:700,away:45000,...cfg};
  const rooms=new Map(),los=n=>crypto.randomInt(n);
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[los(A.length)];if(!rooms.has(s))return s}}
  const wsp=r=>({t:'ska:room',code:r.code,host:r.host,state:r.state,runda:r.runda,rund:r.rund,od:r.od,czas:r.state==='chowaj'?T.chowaj:T.kop,teraz:Date.now(),rowno:r.rowno!==false,
    players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',on:!!p.c})),L:r.L.map(q=>({id:q.id,name:q.name,av:q.av,dz:q.dz,got:q.got,skrz:q.skrz,zn:q.g?q.g.zn.length:0}))});
  function stan(r,p){ // to, co widzi jeden gracz: swoje schowki i wynik swojego kopania, cudze schowki dopiero po rundzie
    const i=r.L.findIndex(q=>q.id===p.id),q=r.L[i];if(!q)return{you:p.id,i:-1};const o={you:p.id,i,lopMax:q.lop,s:q.s};
    if(r.state==='kop'||r.state==='pokaz'){const c=S.cel(i,r.runda,r.L.length);o.cel=c;o.g=q.g;
      if(r.state==='pokaz'){o.odkryte=r.L[c].s;const z=r.L.find((_,k)=>S.cel(k,r.runda,r.L.length)===i);o.umnie={kto:z.id,zn:z.g.zn}}}
    return o}
  const sync=r=>{const w=wsp(r);r.players.forEach(p=>{if(p.c)send(p.c,{...w,...stan(r,p)})})};
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const find=c=>{const r=c.skroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  function usun(r){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code)}
  function drop(r,p){ // gracz wychodzi na dobre; jego wyspa zostaje do końca gry
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);const q=r.L.find(q=>q.id===p.id);if(q)q.got=true;
    if(!r.players.some(q=>q.c))return usun(r);
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state!=='lobby'&&r.players.length<2)return finish(r,true);
    sync(r);wszyscy(r);
  }
  function leave(c,na_dobre){ // zerwane połączenie: miejsce czeka, bo telefon mógł tylko zgubić sieć
    const f=find(c);c.skroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(r.host===p.id&&r.state==='lobby'){const q=r.players.find(q=>q.c);if(q)r.host=q.id}
    if(!r.players.some(q=>q.c)&&r.state==='lobby')return usun(r);
    sync(r);
  }
  /* wszyscy w pokoju skończyli, więc nie czekamy na zegar */
  function wszyscy(r){if((r.state!=='chowaj'&&r.state!=='kop')||!r.L.every(q=>q.got)||r.przed)return;r.przed=true;clearTimeout(r.timer);r.timer=setTimeout(()=>dalej(r),T.chwila)}
  function start(r){
    clearTimeout(r.timer);const k=r.players.slice();for(let i=k.length-1;i>0;i--){const j=los(i+1);[k[i],k[j]]=[k[j],k[i]]}
    r.L=k.map(p=>({id:p.id,name:p.name,av:p.av,lop:S.LOP[W.gr(r,p)]||S.LOP[''],dz:los(2e9),s:null,g:null,got:false,skrz:0,zna:0,obr:0}));
    r.state='chowaj';r.runda=0;r.rund=S.rund(k.length);r.przed=false;r.od=Date.now();sync(r);r.timer=setTimeout(()=>dalej(r),T.chowaj+T.zapas);
  }
  function dalej(r){
    clearTimeout(r.timer);
    if(r.state==='chowaj')r.L.forEach(q=>{q.s=S.dopelnij(q.s,los)}); // kto nie zdążył, temu chowa los
    if(r.state==='kop'){ // koniec kopania: znalezione idą do skrzyni, reszta wraca do właściciela
      r.L.forEach((q,i)=>{const w=r.L[S.cel(i,r.runda,r.L.length)],z=q.g.zn.length;q.skrz+=z;q.zna+=z;w.skrz+=S.SK-z;w.obr+=S.SK-z});
      r.state='pokaz';r.od=Date.now();sync(r);r.timer=setTimeout(()=>dalej(r),T.pokaz);return}
    if(r.state==='pokaz'&&r.runda>=r.rund)return finish(r,false);
    r.runda++;r.state='kop';r.przed=false;r.od=Date.now()+T.wstep;r.L.forEach(q=>{q.g=S.nowe(q.lop);q.got=!r.players.some(p=>p.id===q.id)});sync(r);
    r.timer=setTimeout(()=>dalej(r),T.wstep+T.kop+T.zapas);
  }
  function finish(r,aborted){
    clearTimeout(r.timer);r.state='lobby';const s=r.L.slice().sort((a,b)=>b.skrz-a.skrz);let m=0;
    const rank=s.map((q,i)=>{if(!i||q.skrz!==s[i-1].skrz)m=i+1;return{m,id:q.id,name:q.name,av:q.av,skrz:q.skrz,zna:q.zna,obr:q.obr}});
    r.players.forEach(p=>{if(p.c)send(p.c,{t:'ska:end',aborted:!!aborted,rank,pkt:aborted?0:2*((r.L.find(q=>q.id===p.id)||{}).skrz||0)})});
    r.L=[];r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(rooms.has(r.code))sync(r);
  }
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.skroom=null;clearTimeout(st.t);st.c=c;c.skroom=r;sync(r);return} // powrót na swoje miejsce
    if(r.state!=='lobby')return send(c,{t:'ska:err',msg:'Gra w tym pokoju już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'ska:err',msg:`Pokój jest pełny (maks. ${MAXP} graczy).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',t:0};r.players.push(p);if(!r.host)r.host=p.id;c.skroom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='ska:create'||m.t==='ska:join'){
      let r;if(m.t==='ska:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'ska:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.skroom&&c.skroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',players:[],L:[],runda:0,rund:0,od:0,przed:false,timer:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f,q=r.L.find(q=>q.id===p.id);
    switch(m.t){
      case 'ska:start':if(r.host!==p.id||r.state!=='lobby')break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'ska:err',msg:'Potrzeba przynajmniej dwojga dzieci.'});break}
        r.players.slice().forEach(q=>{if(!q.c)drop(r,q)});start(r);break;
      case 'ska:schowaj':if(r.state!=='chowaj'||!q||r.przed)break;q.s=S.czyste(m.s);q.got=!m.nie;sync(r);wszyscy(r);break; // „nie” – jeszcze chowam
      case 'ska:kop':{if(r.state!=='kop'||!q||q.got||Date.now()<r.od-250)break;const w=S.kop(q.g,r.L[S.cel(r.L.indexOf(q),r.runda,r.L.length)].s,m.i);if(!w)break;
        send(c,{t:'ska:wyn',i:m.i,w,lop:q.g.lop});if(S.koniec(q.g))q.got=true;if('s' in w||q.got)bc(r,{t:'ska:zn',id:q.id,zn:q.g.zn.length,got:q.got});wszyscy(r);break}
      case 'ska:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  const wiek=W.obsluga(find,r=>r.state==='lobby',sync);
  return{msg,leave,rooms,sockets,wiek};
};
