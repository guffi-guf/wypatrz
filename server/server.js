'use strict';
// Wypatrz – serwer gry online (czysty Node.js, bez zależności).
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const PORT=+process.env.PORT||3000,SITE=path.join(__dirname,'..','site');
const GUID='258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAXP=6,SECS=15,PAUSE=2000,FORY=[0,2000,4000,6000]; // o tyle później starsi widzą, czego szukać

function boards(){const t=fs.readFileSync(path.join(SITE,'data.js'),'utf8');return JSON.parse(t.slice(t.indexOf('=')+1).trim().replace(/;$/,''))}

/* ---------- minimalny WebSocket ---------- */
function frame(op,payload){
  const n=payload.length;let h;
  if(n<126)h=Buffer.from([0x80|op,n]);
  else if(n<65536)h=Buffer.from([0x80|op,126,n>>8,n&255]);
  else{h=Buffer.alloc(10);h[0]=0x80|op;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}
  return Buffer.concat([h,payload]);
}
function send(c,obj){if(c.socket.destroyed)return;try{c.socket.write(frame(1,Buffer.from(JSON.stringify(obj))))}catch(e){}}
function attach(socket,onMsg,onClose){
  const c={socket,buf:Buffer.alloc(0),id:crypto.randomBytes(3).toString('hex'),room:null,name:'Gracz',av:-1,alive:true};
  let closed=false;const close=()=>{if(closed)return;closed=true;try{socket.destroy()}catch(e){}onClose(c)};
  socket.on('data',d=>{
    c.buf=Buffer.concat([c.buf,d]);
    while(c.buf.length>=2){
      const b=c.buf,op=b[0]&15,masked=!!(b[1]&128);let len=b[1]&127,off=2;
      if(len===126){if(b.length<4)return;len=b.readUInt16BE(2);off=4}
      else if(len===127){if(b.length<10)return;len=Number(b.readBigUInt64BE(2));off=10}
      if(len>131072){close();return}
      const need=off+(masked?4:0)+len;if(b.length<need)return;
      let p=b.subarray(off+(masked?4:0),need);
      if(masked){const m=b.subarray(off,off+4);p=Buffer.from(p);for(let i=0;i<p.length;i++)p[i]^=m[i&3]}
      c.buf=b.subarray(need);
      if(op===8){close();return}
      if(op===9){socket.write(frame(10,p));continue}
      if(op===1){let o=null;try{o=JSON.parse(p.toString('utf8'))}catch(e){}if(o&&typeof o==='object')try{onMsg(c,o)}catch(e){console.error(e)}}
    }
  });
  socket.on('close',close);socket.on('error',close);
  return c;
}

/* ---------- pokoje ---------- */
const rooms=new Map();
const clean=(s,d)=>{s=String(s==null?'':s).replace(/[<>"&]/g,'').trim().slice(0,14);return s||d};
function newCode(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];if(!rooms.has(s))return s}}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function pub(r){return{t:'room',code:r.code,host:r.host,board:r.board,rounds:r.rounds,state:r.state,rowno:r.rowno!==false,players:r.players.map(p=>({id:p.id,name:p.name,av:p.av,gr:p.gr||'',score:p.score}))}}
function bcast(r,obj){r.players.forEach(p=>send(p,obj))}
function sync(r){r.players.forEach(p=>send(p,{...pub(r),you:p.id}))}
function scores(r){const o={};r.players.forEach(p=>o[p.id]=p.score);return o}

function leave(c){
  const r=c.room;if(!r)return;c.room=null;
  r.players=r.players.filter(p=>p!==c);
  if(!r.players.length){clearTimeout(r.timer);rooms.delete(r.code);return}
  if(r.host===c.id)r.host=r.players[0].id;
  if(r.state==='play'&&r.players.length<2){endGame(r,true);return}
  sync(r);
}
function startGame(r){
  const b=boards().find(x=>x.id===r.board)||boards()[0];
  r.board=b.id;r.state='play';r.players.forEach(p=>p.score=0);
  r.cards=shuffle(b.items.map(i=>i.id)).slice(0,Math.min(r.rounds,b.items.length));r.i=-1;
  sync(r);bcast(r,{t:'start',n:r.cards.length});
  r.timer=setTimeout(()=>nextRound(r),1500);
}
function nextRound(r){
  if(r.state!=='play')return;
  r.i++;
  if(r.i>=r.cards.length){endGame(r);return}
  r.open=true;r.kiedy=Date.now();
  r.players.forEach(p=>send(p,{t:'round',i:r.i,n:r.cards.length,item:r.cards[r.i],secs:SECS,fory:FORY[W.starszy(r,p)],scores:scores(r)}));
  r.timer=setTimeout(()=>{if(!r.open)return;r.open=false;bcast(r,{t:'timeout',i:r.i,item:r.cards[r.i],scores:scores(r)});r.timer=setTimeout(()=>nextRound(r),PAUSE)},SECS*1000+400);
}
function endGame(r,aborted){
  clearTimeout(r.timer);r.open=false;r.state='lobby';
  const rank=r.players.slice().sort((a,b)=>b.score-a.score).map(p=>({id:p.id,name:p.name,av:p.av,score:p.score}));
  bcast(r,{t:'end',rank,aborted:!!aborted});sync(r);
}
const W=require('./wiek.js');
const onlFind=c=>c.room?{r:c.room,p:c}:null;
function onMsg(c,m){
  if('lat' in m)c.gr=W.grupa(m.lat); // wiek z profilu: zostaje sama grupa
  if(m.t==='lat'||m.t==='rowno'){W.obsluga(onlFind,r=>r.state==='lobby',sync)(c,m);for(const G of [MEMO,QUIZ,KAL,WIE,TRA,KRO,BOM,LAB,WYS,LAW,SKA,LIN])G.wiek(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('memo:')){MEMO.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('quiz:')){QUIZ.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('kal:')){KAL.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('wie:')){WIE.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('tra:')){TRA.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('kro:')){KRO.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('moz:')){MOZ.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('mis:')){MIS.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('bal:')){BAL.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('bom:')){BOM.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('lab:')){LAB.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('wys:')){WYS.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('law:')){LAW.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('stw:')){STW.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('ska:')){SKA.msg(c,m);return}
  if(typeof m.t==='string'&&m.t.startsWith('lin:')){LIN.msg(c,m);return}
  switch(m.t){
    case 'ping':send(c,{t:'pong'});break;
    case 'create':{
      leave(c);c.name=clean(m.name,'Gracz');c.av=Number.isInteger(m.av)?m.av:-1;c.score=0;
      const bs=boards(),b=bs.find(x=>x.id===m.board)||bs[0];
      const r={code:newCode(),host:c.id,board:b.id,rounds:[5,10,15].includes(m.rounds)?m.rounds:10,state:'lobby',players:[c],cards:[],i:-1,open:false,timer:null};
      rooms.set(r.code,r);c.room=r;sync(r);break}
    case 'join':{
      const code=String(m.code||'').toUpperCase().trim(),r=rooms.get(code);
      if(!r){send(c,{t:'err',msg:'Nie ma takiego pokoju. Sprawdź kod.'});break}
      if(r.state!=='lobby'){send(c,{t:'err',msg:'Gra w tym pokoju już trwa. Spróbuj za chwilę.'});break}
      if(r.players.length>=MAXP){send(c,{t:'err',msg:'Pokój jest pełny.'});break}
      leave(c);c.name=clean(m.name,'Gracz');c.av=Number.isInteger(m.av)?m.av:-1;c.score=0;
      let base=c.name,n=2;while(r.players.some(p=>p.name===c.name))c.name=base.slice(0,12)+' '+(n++);
      r.players.push(c);c.room=r;sync(r);break}
    case 'board':{const r=c.room;if(!r||r.host!==c.id||r.state!=='lobby')break;
      const b=boards().find(x=>x.id===m.id);if(!b)break;r.board=b.id;sync(r);break}
    case 'start':{const r=c.room;if(!r||r.host!==c.id||r.state!=='lobby')break;
      if(r.players.length<2){send(c,{t:'err',msg:'Potrzeba przynajmniej dwóch graczy.'});break}
      startGame(r);break}
    case 'found':{const r=c.room;if(!r||r.state!=='play'||!r.open||m.i!==r.i||Date.now()-r.kiedy<FORY[W.starszy(r,c)]-300)break;
      r.open=false;clearTimeout(r.timer);c.score++;
      bcast(r,{t:'won',i:r.i,by:c.id,item:r.cards[r.i],scores:scores(r)});
      r.timer=setTimeout(()=>nextRound(r),PAUSE);break}
    case 'leave':leave(c);break;
  }
}


const MEMO=require('./memo.js')({send,clean});
const QUIZ=require('./quiz.js')({send,clean});
const KAL=require('./kalambury.js')({send,clean});
const WIE=require('./wieza.js')({send,clean});
const TRA=require('./tratwa.js')({send,clean});
const KRO=require('./kroliki.js')({send,clean});
const MOZ=require('./mozaika.js')({send,clean});
const MIS=require('./misiek.js')({send,clean});
const BAL=require('./balon.js')({send,clean});
const BOM=require('./bomba.js')({send,clean});
const LAB=require('./labirynt.js')({send,clean});
const WYS=require('./wyscig.js')({send,clean});
const LAW=require('./lawa.js')({send,clean});
const STW=require('./stworek.js')({send,clean});
const SKA=require('./skarb.js')({send,clean});
const LIN=require('./lina.js')({send,clean});

/* ---------- konta (plik JSON w wolumenie /data) ---------- */
const DATA=process.env.DATA_DIR||path.join(__dirname,'..','data');
try{fs.mkdirSync(DATA,{recursive:true})}catch(e){}
const UF=path.join(DATA,'users.json');
let DB={users:{},tokens:{}};
try{DB=JSON.parse(fs.readFileSync(UF,'utf8'));DB.users=DB.users||{};DB.tokens=DB.tokens||{}}catch(e){}
let saving=false,dirty=false;
function save(){dirty=true;if(saving)return;saving=true;dirty=false;const tmp=UF+'.tmp';
  fs.writeFile(tmp,JSON.stringify(DB),e=>{if(e){saving=false;return}fs.rename(tmp,UF,()=>{saving=false;if(dirty)save()})})}
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const scrypt=(pw,salt)=>new Promise((ok,no)=>crypto.scrypt(pw,salt,32,{N:16384},(e,k)=>e?no(e):ok(k.toString('hex'))));
const NAME_RE=/^[\p{L}\p{N}][\p{L}\p{N} _-]{1,13}$/u;
const hits=new Map();
function limited(ip,max){const now=Date.now(),h=hits.get(ip)||{n:0,t:now};if(now-h.t>600000){h.n=0;h.t=now}h.n++;hits.set(ip,h);return h.n>max}
setInterval(()=>{const now=Date.now();hits.forEach((h,k)=>{if(now-h.t>600000)hits.delete(k)})},600000);
const STAT_KEYS=['found','games','flawless','timedOk','timedFast','flashPerfect','fivePerfect','onlineRounds','onlineWins','onlineGames','quizPts','pairs','kalPts','puzPts','wiePts','traPts','kroPts','mozPts','misPts','bomPts','labPts','wysPts','lawPts','lacPts','stwPts','skaPts','linPts'];
const emptyData=()=>({stats:{maps:{},modes:{}},ach:{},best:{},av:-1});
const num=v=>Number.isFinite(+v)?Math.max(0,Math.min(1e6,Math.floor(+v))):0;
function mergeData(d,inc){
  d.stats=d.stats||{};d.stats.maps=d.stats.maps||{};d.stats.modes=d.stats.modes||{};d.ach=d.ach||{};d.best=d.best||{};
  const st=(inc&&inc.stats)||{};
  STAT_KEYS.forEach(k=>{d.stats[k]=Math.max(num(d.stats[k]),num(st[k]))});
  ['maps','modes'].forEach(g=>{const src=st[g];if(src&&typeof src==='object')Object.keys(src).slice(0,80).forEach(k=>{if(/^[a-z0-9]{1,24}$/.test(k)&&src[k])d.stats[g][k]=1})});
  if(inc&&inc.ach&&typeof inc.ach==='object')Object.keys(inc.ach).slice(0,80).forEach(k=>{if(/^[a-z0-9]{1,24}$/.test(k)){const t=num(inc.ach[k])||Date.now();d.ach[k]=d.ach[k]?Math.min(d.ach[k],t):t}});
  if(inc&&inc.best&&typeof inc.best==='object')Object.keys(inc.best).slice(0,2000).forEach(k=>{
    if(!/^[a-z0-9]{1,24}\|[a-z]{3,8}\|.{0,80}$/.test(k))return;const v=+inc.best[k];if(!Number.isFinite(v)||v<0||v>1e9)return;
    const o=d.best[k],free=k.split('|')[1]==='free';
    if(o==null||(free?v<o:v>o))d.best[k]=v});
  if(inc&&Number.isInteger(inc.av)&&inc.av>=0&&inc.av<12)d.av=inc.av;
  if(inc&&Number.isInteger(inc.lat)&&inc.lat>=0&&inc.lat<=18)d.lat=inc.lat; // wiek z profilu; widzi go tylko właściciel konta
  return d;
}
/* ranking: punkty liczymy ze statystyk konta; inni widzą tylko nick, stworka i punkty */
const PTS={szukaj:s=>num(s.found)+2*num(s.onlineRounds),pary:s=>2*num(s.pairs),quiz:s=>3*num(s.quizPts),kal:s=>5*num(s.kalPts),puz:s=>num(s.puzPts),wie:s=>num(s.wiePts),tra:s=>num(s.traPts),kro:s=>num(s.kroPts),moz:s=>num(s.mozPts),mis:s=>num(s.misPts),bom:s=>num(s.bomPts),lab:s=>num(s.labPts),wys:s=>num(s.wysPts),law:s=>num(s.lawPts),lac:s=>num(s.lacPts),stw:s=>num(s.stwPts),ska:s=>num(s.skaPts),lin:s=>num(s.linPts)};
const SUMA=Object.values(PTS);PTS.razem=s=>SUMA.reduce((n,f)=>n+f(s),0);
function ranking(g,me){
  const a=[];for(const u of Object.values(DB.users)){const p=PTS[g](u.data.stats||{});if(p)a.push({u,p})}
  a.sort((x,y)=>y.p-x.p||x.u.created-y.u.created);
  let m=0;const rows=a.map((x,i)=>{if(!i||x.p!==a[i-1].p)m=i+1;return{m,n:x.u.name,av:Number.isInteger(x.u.data.av)?x.u.data.av:-1,p:x.p,...(x.u===me&&{ja:1})}});
  return{top:rows.slice(0,20),ja:rows.find(r=>r.ja)||null};
}
const pubUser=u=>({name:u.name,data:u.data});
function authUser(req){const m=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'');if(!m)return null;const t=DB.tokens[sha(m[1])];return t&&DB.users[t.u]?{u:DB.users[t.u],th:sha(m[1])}:null}
function newToken(key){const t=crypto.randomBytes(32).toString('hex');DB.tokens[sha(t)]={u:key,ts:Date.now()};return t}
function readJson(req,res,cb){let n=0;const ch=[];req.on('data',d=>{n+=d.length;if(n>60000){req.destroy();return}ch.push(d)});
  req.on('end',()=>{let o=null;try{o=JSON.parse(Buffer.concat(ch).toString('utf8'))}catch(e){}if(!o||typeof o!=='object'){res.statusCode=400;res.end('{"err":"Błędne dane."}');return}cb(o)})}
function api(req,res){
  res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');
  const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();
  const out=(code,o)=>{res.statusCode=code;res.end(JSON.stringify(o))};
  const url=req.url.split('?')[0];
  if(req.method==='GET'&&url==='/api/me'){const a=authUser(req);if(!a)return out(401,{err:'Sesja wygasła.'});return out(200,pubUser(a.u))}
  if(req.method==='GET'&&url==='/api/ranking'){const g=new URLSearchParams(req.url.split('?')[1]).get('g')||'razem',a=authUser(req);
    if(!Object.hasOwn(PTS,g))return out(400,{err:'Nie ma takiego rankingu.'});return out(200,ranking(g,a&&a.u))}
  if(req.method!=='POST')return out(404,{err:'Nie ma takiej akcji.'});
  if(url==='/api/logout'){const a=authUser(req);if(a){delete DB.tokens[a.th];save()}return out(200,{ok:1})}
  if(url==='/api/sync'){const a=authUser(req);if(!a)return out(401,{err:'Sesja wygasła.'});
    return readJson(req,res,b=>{mergeData(a.u.data,b);save();out(200,pubUser(a.u))})}
  if(url==='/api/register'||url==='/api/login'){
    if(limited(ip,20))return out(429,{err:'Za dużo prób. Spróbuj za kilka minut.'});
    return readJson(req,res,async b=>{
      const name=String(b.name==null?'':b.name).trim().replace(/\s+/g,' '),pass=String(b.pass==null?'':b.pass),key=name.toLowerCase();
      if(!NAME_RE.test(name))return out(400,{err:'Nick: 2–14 znaków (litery, cyfry, spacja, _ lub -).'});
      if(pass.length<4||pass.length>64)return out(400,{err:'Hasło ma mieć od 4 do 64 znaków.'});
      try{
        if(url==='/api/register'){
          if(DB.users[key])return out(409,{err:'Taki nick jest już zajęty.'});
          if(Object.keys(DB.users).length>50000)return out(503,{err:'Rejestracja jest chwilowo wyłączona.'});
          const salt=crypto.randomBytes(16).toString('hex'),hash=await scrypt(pass,salt);
          if(DB.users[key])return out(409,{err:'Taki nick jest już zajęty.'});
          const u=DB.users[key]={name,salt,hash,created:Date.now(),data:mergeData(emptyData(),b.data)};
          const token=newToken(key);save();return out(200,{token,...pubUser(u)})}
        const u=DB.users[key];
        const hash=u?await scrypt(pass,u.salt):await scrypt(pass,'0000000000000000');
        if(!u||!crypto.timingSafeEqual(Buffer.from(hash,'hex'),Buffer.from(u.hash,'hex')))return out(401,{err:'Zły nick lub hasło.'});
        mergeData(u.data,b.data);const token=newToken(key);save();return out(200,{token,...pubUser(u)});
      }catch(e){console.error(e);return out(500,{err:'Błąd serwera.'})}
    })}
  out(404,{err:'Nie ma takiej akcji.'});
}
/* ---------- HTTP (pliki statyczne tylko do testów lokalnych) ---------- */
const MIME={'.json':'application/json','.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.task':'application/octet-stream','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
  if(req.url==='/health'){res.end('ok');return}
  if(req.url.startsWith('/api/')){api(req,res);return}
  let p=decodeURIComponent(req.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
  const f=path.normalize(path.join(SITE,p));
  if(!f.startsWith(SITE)){res.statusCode=403;res.end();return}
  fs.readFile(f,(e,d)=>{if(e){res.statusCode=404;res.end('404');return}res.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');res.setHeader('Cache-Control','no-cache');res.end(d)});
});
server.on('upgrade',(req,socket)=>{
  const key=req.headers['sec-websocket-key'];
  if(!key||!/^\/ws/.test(req.url)){socket.destroy();return}
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+GUID).digest('base64')+'\r\n\r\n');
  attach(socket,onMsg,c=>{leave(c);MEMO.leave(c);QUIZ.leave(c);KAL.leave(c);WIE.leave(c);TRA.leave(c);KRO.leave(c);MOZ.leave(c);MIS.leave(c);BAL.leave(c);BOM.leave(c);LAB.leave(c);WYS.leave(c);LAW.leave(c);STW.leave(c);SKA.leave(c);LIN.leave(c)});
});
server.listen(PORT,()=>console.log('Wypatrz online na porcie '+PORT));
// sprzątanie martwych połączeń: ping co 30 s
setInterval(()=>{[rooms,MEMO.rooms,QUIZ.rooms].forEach(m=>m.forEach(r=>r.players.forEach(p=>{try{p.socket.write(frame(9,Buffer.alloc(0)))}catch(e){}})));
  [...KAL.sockets(),...WIE.sockets(),...TRA.sockets(),...KRO.sockets(),...MOZ.sockets(),...MIS.sockets(),...BAL.sockets(),...BOM.sockets(),...LAB.sockets(),...WYS.sockets(),...LAW.sockets(),...STW.sockets(),...SKA.sockets(),...LIN.sockets()].forEach(s=>{try{s.write(frame(9,Buffer.alloc(0)))}catch(e){}})},30000);
