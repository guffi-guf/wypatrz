'use strict';
// Wyścig zwierzaków na 2–6 telefonach. Każde dziecko odpowiada na swoim telefonie; serwer sprawdza odpowiedź i rozsyła ją jako zdarzenie {kto, kiedy, dobrze/źle}.
// Położenie zwierzaków każdy telefon liczy sam z tych zdarzeń (site/wyscig-silnik.js), więc wszyscy widzą ten sam bieg. Wolne tory do czterech zajmuje komputer.
const crypto=require('crypto'),W=require('./wiek.js'),S=require('../site/wyscig-silnik.js'),P=require('../site/labirynt-pytania.js');
const MAXP=6,TORY=4,IMIONA={lis:'Lisek',mis:'Miś',panda:'Panda',zaba:'Żabka',krolik:'Królik',kot:'Kotek',pingwin:'Pingwin',jez:'Jeżyk'};
module.exports=function(H,cfg){
  const {send,clean}=H,T={odlicz:6500,oklaski:3000,ostatni:45000,away:30000,...cfg};
  const rooms=new Map(),teraz=()=>Date.now();
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
  const bc=(r,o)=>r.players.forEach(p=>{if(p.c)send(p.c,o)});
  const pub=r=>({t:'wys:room',code:r.code,host:r.host,state:r.state,wiek:r.wiek,temat:r.temat,rowno:r.rowno!==false,ziarno:r.ziarno,od:r.od,teraz:teraz(),tor:r.tor,zd:r.state==='bieg'?r.zd:[],wyn:r.wyn,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',zw:p.zw,on:!!p.c}))});
  const sync=r=>{const o=pub(r);r.players.forEach(p=>{if(p.c)send(p.c,{...o,you:p.id})})};
  const find=c=>{const r=c.wysroom;if(!r)return null;const p=r.players.find(p=>p.c===c);return p?{r,p}:null};
  function sprzatnij(r){clearTimeout(r.timer);r.players.forEach(q=>clearTimeout(q.t));rooms.delete(r.code)}
  function drop(r,p){
    clearTimeout(p.t);r.players=r.players.filter(q=>q!==p);if(!r.players.some(q=>q.c)){sprzatnij(r);return}
    if(r.host===p.id)r.host=(r.players.find(q=>q.c)||r.players[0]).id;sync(r);if(r.state==='bieg')idz(r); // jego zwierzak biegnie dalej sam, a wyścig na niego nie czeka
  }
  function leave(c,na_dobre){
    const f=find(c);c.wysroom=null;if(!f)return;const {r,p}=f;if(na_dobre)return drop(r,p);
    p.c=null;clearTimeout(p.t);p.t=setTimeout(()=>{if(!p.c&&r.players.includes(p))drop(r,p)},T.away);
    if(!r.players.some(q=>q.c)&&(r.state==='lobby'||r.state==='wynik')){sprzatnij(r);return}
    if(r.host===p.id){const q=r.players.find(q=>q.c);if(q)r.host=q.id}sync(r);
  }
  const wolne=(r,bez)=>S.ZW.filter(z=>!r.players.some(p=>p!==bez&&p.zw===z));
  /* --- wyścig --- */
  function start(r){
    r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});if(!rooms.has(r.code)||r.players.length<2)return;
    r.ziarno=crypto.randomInt(1,2**31-1);const w=wolne(r).sort(()=>crypto.randomInt(3)-1);
    r.tor=r.players.map(p=>({id:p.id,name:p.name,zw:p.zw,wiek:W.gr(r,p)||undefined}));for(let i=0;r.tor.length<TORY;i++)r.tor.push({id:'k'+i,name:IMIONA[w[i]],zw:w[i],bot:true,poz:1.2+i*.9});
    r.m=S.mecz({ziarno:r.ziarno,wiek:r.wiek,temat:r.temat,gracze:r.tor});r.zd=[];r.wyn=[];r.od=teraz()+T.odlicz;r.koniec=0;r.state='bieg';sync(r);idz(r);
  }
  function roz(r,e){r.zd.push(e);bc(r,{t:'wys:zd',e})}
  function idz(r){
    clearTimeout(r.timer);if(r.state!=='bieg')return;const n=teraz()-r.od;for(const e of r.m.tik(n))roz(r,e);
    const B=r.m.B,zywi=r.players.filter(p=>p.c&&B[p.id]),pierw=Math.min(...r.tor.filter(q=>!q.bot&&B[q.id].meta!=null).map(q=>B[q.id].meta));
    if(!r.koniec){if(zywi.length&&zywi.every(p=>B[p.id].meta!=null))r.koniec=n+T.oklaski;else if(pierw<Infinity&&n>pierw+T.ostatni)r.koniec=n}
    if(r.koniec&&n>=r.koniec)return finisz(r,n);
    const q=r.m.nastepny(),kiedy=Math.min(q?q.t-n+4:1e9,r.koniec?r.koniec-n+4:1e9,1000);r.timer=setTimeout(()=>idz(r),Math.max(4,kiedy));
  }
  function finisz(r,n){
    const m=r.m;r.wyn=m.kolejnosc(n).map((id,i)=>{const q=r.tor.find(q=>q.id===id),b=m.B[id];return{id,name:q.name,zw:q.zw,bot:!!q.bot,m:i+1,czas:b.meta==null?null:Math.round(b.meta),ok:b.ok,ile:b.ok+b.zle,pkt:q.bot?0:Math.min(15,b.ok)+([6,4,2][i]||0)}});
    r.state='wynik';r.m=null;r.zd=[];sync(r);r.players.slice().forEach(p=>{if(!p.c)drop(r,p)});
  }
  /* --- pokój --- */
  function join(r,c,m){
    const key=String(m.key||'').slice(0,64),st=key&&r.players.find(p=>p.key===key);
    if(st){if(st.c&&st.c!==c)st.c.wysroom=null;clearTimeout(st.t);st.c=c;c.wysroom=r;sync(r);return}
    if(r.state==='bieg')return send(c,{t:'wys:err',msg:'Ten wyścig już trwa. Spróbuj za chwilę.'});
    if(r.players.length>=MAXP)return send(c,{t:'wys:err',msg:`Pokój jest pełny (maks. ${MAXP} osób).`});
    let name=clean(m.name,'Gracz'),n=2;const base=name;while(r.players.some(p=>p.name===name))name=base.slice(0,12)+' '+(n++);
    const w=wolne(r),zw=w.includes(m.zw)?m.zw:w[0],p={id:crypto.randomBytes(3).toString('hex'),key,c,name,zw,av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',t:0};r.players.push(p);if(!r.host)r.host=p.id;c.wysroom=r;sync(r);
  }
  const dobreOpcje=(w,t)=>Object.hasOwn(P.WIEK,w||'')&&(t==='mix'||P.WIEK[w].t.includes(t));
  function msg(c,m){
    if(m.t==='wys:czas')return send(c,{t:'wys:czas',c:m.c,s:teraz()});
    if(m.t==='wys:create'||m.t==='wys:join'){
      let r;if(m.t==='wys:join'){r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r)return send(c,{t:'wys:err',msg:'Nie ma takiego pokoju. Sprawdź kod.',brak:1})}
      if(c.wysroom&&c.wysroom!==r)leave(c,true);
      if(!r){const d=dobreOpcje(m.wiek,m.temat);r={code:code(),host:null,state:'lobby',players:[],wiek:d?m.wiek:'maly',temat:d?m.temat:'mix',ziarno:0,od:0,tor:[],zd:[],wyn:[],m:null,koniec:0,timer:0};rooms.set(r.code,r)}
      return join(r,c,m)}
    const f=find(c);if(!f)return;const {r,p}=f,host=r.host===p.id,spokoj=r.state!=='bieg';
    switch(m.t){
      case 'wys:opcje':if(host&&spokoj&&dobreOpcje(m.wiek,m.temat)){r.wiek=m.wiek;r.temat=m.temat;sync(r)}break;
      case 'wys:zw':if(spokoj&&wolne(r,p).includes(m.zw)){p.zw=m.zw;sync(r)}break;
      case 'wys:start':if(!host||!spokoj)break;if(r.players.filter(q=>q.c).length<2){send(c,{t:'wys:err',msg:'Potrzeba dwóch telefonów.'});break}start(r);break;
      case 'wys:odp':{if(r.state!=='bieg'||!Number.isInteger(m.n)||typeof m.d!=='number'||!Number.isFinite(m.d))break;const n=teraz()-r.od;if(n<0)break;const t=Math.round(Math.min(n+60,Math.max(n-900,m.d))); // telefon podaje chwilę dotknięcia, żeby wolniejsza sieć nie zabierała metrów
        for(const e of r.m.tik(Math.min(n,t)))roz(r,e);const e=r.m.odpowiedz(p.id,m.n,m.i,t);if(e)roz(r,e);else{const b=r.m.B[p.id];if(b)send(c,{t:'wys:nie',n:b.n})}idz(r);break}
      case 'wys:lobby':if(host&&r.state==='wynik'){r.state='lobby';sync(r)}break;
      case 'wys:leave':leave(c,true);break;
    }
  }
  const sockets=()=>[...rooms.values()].flatMap(r=>r.players.filter(p=>p.c).map(p=>p.c.socket));
  const wiek=W.obsluga(find,r=>r.state!=='bieg',sync);
  return{msg,leave,rooms,sockets,wiek};
};
