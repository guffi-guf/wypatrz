'use strict';
// Śmieszny stworek – każde dziecko rysuje głowę, potem kartki krążą: kto inny dorysowuje brzuch, a kto inny nogi. Nikt nie widzi, co jest wyżej, aż do wspólnego składania.
// Rysunki są tylko w pamięci pokoju i znikają razem z nim; nic nie trafia na dysk. Każdy kawałek to obrazek do 110 kB.
const crypto=require('crypto');
const MAXP=6,B='[A-Za-z0-9+/]+={0,2}',OBR=new RegExp(`^data:image/(?:webp;base64,${B}|png;base64,${B}|jpeg;base64,${B}\\|data:image/png;base64,${B})$`),MAXL=110000; // jpeg przychodzi razem z maską png (iPhone nie robi webp)
module.exports=function(H,cfg){
  const {send,clean}=H,T={rysuj:60000,zapas:3500,zmiana:900,wstep:2600,stworek:11000,glos:30000,poglos:1300,away:45000,...cfg};
  const rooms=new Map(),los=n=>crypto.randomInt(n);
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[los(A.length)];if(!rooms.has(s))return s}}
  const miesz=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=los(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  const pub=r=>({t:'stw:room',code:r.code,host:r.host,state:r.state,etap:r.etap,od:r.od,teraz:Date.now(),czas:r.state==='rysuj'?T.rysuj:r.state==='glos'?T.glos:0,wstep:T.wstep,stworek:T.stworek,L:r.L.map(({id,name,av})=>({id,name,av})),got:[...r.got],nazwy:r.nazwy,post:r.post,glosy:Object.keys(r.glosy),players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,on:!!p.c}))});
  const sync=r=>{const o=pub(r);r.players.forEach(p=>{if(p.c)send(p.c,{...o,you:p.id,moj:r.glosy[p.id]??-1})})};
  const find=c=>{const r=c.stwroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  const zegar=(r,f,ms)=>{clearTimeout(r.timer);r.timer=setTimeout(f,ms)};
  /* kartka nr i w etapie e leży u gracza (i + e) % n, więc przy trzech i więcej osobach każdą część rysuje ktoś inny */
  const czyj=(r,i,e)=>r.L[(i+e)%r.L.length],kartka=(r,id,e)=>{const n=r.L.length,k=r.L.findIndex(p=>p.id===id);return k<0?-1:(k-e%n+n)%n};
  function usun(r){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code)}
  function drop(r,p){
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);r.got.delete(p.id);
    if(!r.players.some(q=>q.c))return usun(r);
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;
    if(r.state==='rysuj'&&r.players.length<2)return koniec(r,true);
    sync(r);wszyscy(r);
  }
  function leave(c,na_dobre){
    const f=find(c);c.stwroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(!r.players.some(q=>q.c)&&r.state==='lobby')return usun(r);
    if(r.host===p.id){const q=r.players.find(q=>q.c);if(q)r.host=q.id}
    sync(r);wszyscy(r);
  }
  /* --- rysowanie --- */
  function etap(r,e){r.state='rysuj';r.etap=e;r.od=Date.now();r.got.clear();sync(r);if(e)r.players.forEach(p=>poprz(r,p));zegar(r,()=>dalej(r),T.rysuj+T.zapas)}
  function poprz(r,p){const i=kartka(r,p.id,r.etap);if(p.c&&i>=0&&r.etap)send(p.c,{t:'stw:poprz',etap:r.etap,img:r.K[i][r.etap-1]})} // do pokazania samego brzegu, od którego trzeba zacząć
  function wszyscy(r){ // gdy wszyscy obecni skończyli, nie czekamy na zegar
    if(r.state==='rysuj'){const o=r.players.filter(p=>p.c&&r.L.some(q=>q.id===p.id));if(o.length&&o.every(p=>r.got.has(p.id)))zegar(r,()=>dalej(r),T.zmiana);else if(r.przed)zegar(r,()=>dalej(r),Math.max(0,r.od+T.rysuj+T.zapas-Date.now()));r.przed=o.length>0&&o.every(p=>r.got.has(p.id))}
    else if(r.state==='glos'){const o=r.players.filter(p=>p.c);if(o.length&&o.every(p=>r.glosy[p.id]!=null))zegar(r,()=>koniec(r,false),T.poglos)}
  }
  function dalej(r){r.przed=false;if(r.etap<2)return etap(r,r.etap+1);pokaz(r)}
  function karty(r,p){r.K.forEach((k,i)=>k.forEach((img,cz)=>send(p.c,{t:'stw:czesc',i,cz,img})))}
  function pokaz(r){r.state='pokaz';r.od=Date.now();r.got.clear();r.players.forEach(p=>{if(p.c)karty(r,p)});r.od=Date.now();sync(r);zegar(r,()=>{r.state='glos';r.od=Date.now();sync(r);zegar(r,()=>koniec(r,false),T.glos)},T.wstep+T.stworek*r.K.length)}
  function koniec(r,aborted){
    clearTimeout(r.timer);const n=r.K.length,serca=Array(n).fill(0);Object.values(r.glosy).forEach(i=>{serca[i]++});
    const pkt={};if(!aborted)for(const p of r.players){let s=0;for(let i=0;i<n;i++)if([0,1,2].some(e=>czyj(r,i,e).id===p.id))s+=serca[i];if(r.L.some(q=>q.id===p.id))pkt[p.id]=5+3*s}
    r.state='lobby';r.players.forEach(p=>{if(p.c)send(p.c,{t:'stw:end',aborted:!!aborted,serca,pkt:pkt[p.id]||0})});r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(rooms.has(r.code))sync(r);
  }
  /* --- pokój --- */
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.stwroom=null;clearTimeout(st.t);st.c=c;c.stwroom=r;if(r.state==='pokaz'||r.state==='glos')karty(r,st);sync(r);if(r.state==='rysuj')poprz(r,st);return}
    if(r.state!=='lobby')return send(c,{t:'stw:err',msg:'Dzieci w tym pokoju już rysują. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'stw:err',msg:`Pokój jest pełny (maks. ${MAXP} osób).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const p={id:crypto.randomBytes(3).toString('hex'),key,c,name,av:Number.isInteger(m.av)?m.av:-1,t:0};r.players.push(p);if(!r.host)r.host=p.id;c.stwroom=r;sync(r);
  }
  function msg(c,m){
    if(m.t==='stw:create'||m.t==='stw:join'){
      let r;if(m.t==='stw:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'stw:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.stwroom&&c.stwroom!==r)leave(c,true);
      if(!r){r={code:code(),host:null,state:'lobby',players:[],etap:0,od:0,L:[],K:[],got:new Set(),nazwy:[],post:-1,glosy:{},przed:false,timer:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f;
    switch(m.t){
      case 'stw:start':{if(r.host!==p.id||r.state!=='lobby')break;const o=r.players.filter(q=>q.c);if(o.length<2){send(c,{t:'stw:err',msg:'Potrzeba przynajmniej dwóch telefonów.'});break}
        r.L=miesz(o).map(({id,name,av})=>({id,name,av}));r.K=r.L.map(()=>[null,null,null]);r.glosy={};const ile=Number.isInteger(m.ile)&&m.ile>=MAXP&&m.ile<=500?m.ile:MAXP;r.nazwy=miesz([...Array(ile).keys()]).slice(0,r.L.length);etap(r,0);break}
      case 'stw:co':if(r.host===p.id&&r.state==='lobby'&&Number.isInteger(m.p)&&m.p>=-1&&m.p<500){r.post=m.p;sync(r)}break; // kogo rysujemy: -1 to wymyślony stworek, reszta to numer z stworek-postacie.js
      case 'stw:czesc':{if(r.state!=='rysuj'||m.etap!==r.etap)break;const i=kartka(r,p.id,r.etap);if(i<0)break;if(typeof m.img==='string'&&m.img.length<=MAXL&&OBR.test(m.img))r.K[i][r.etap]=m.img;r.got.add(p.id);sync(r);wszyscy(r);break}
      case 'stw:wroc':if(r.state==='rysuj'&&m.etap===r.etap&&r.got.delete(p.id)){sync(r);wszyscy(r)}break; // „jeszcze rysuję”
      case 'stw:glos':if(r.state==='glos'&&Number.isInteger(m.i)&&m.i>=0&&m.i<r.K.length){r.glosy[p.id]=m.i;sync(r);wszyscy(r)}break;
      case 'stw:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  return{msg,leave,rooms,sockets};
};
