'use strict';
// Uruchom: node --test server/misiek.test.js
const test=require('node:test'),assert=require('node:assert');
const MIS=require('./misiek.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function setup(cfg){
  const w=MIS({send:(c,o)=>c.out.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').slice(0,14)||d},{start:8,lontMin:40,lontMax:60,chwyt:4,bum:8,zad:3000,zablok:0,brawo:8,away:70,...cfg});
  const con=()=>({out:[],socket:{}}),last=(c,t)=>[...c.out].reverse().find(m=>m.t===t),room=c=>last(c,'mis:room');
  const join=n=>{const cs=[];for(let i=0;i<n;i++){const c=con();cs.push(c);w.msg(c,{...(i?{t:'mis:join',code:room(cs[0]).code}:{t:'mis:create'}),name:'G'+i,key:'k'+i})}return cs};
  const R=c=>w.rooms.get(room(c).code),stan=async(cs,s)=>{for(let i=0;i<600;i++){if(R(cs[0]).state===s)return R(cs[0]);await wait(2)}throw Error('nie ma stanu '+s+', jest '+R(cs[0]).state)};
  const u=(cs,id)=>cs.find(c=>room(c).you===id);
  return{w,con,last,room,join,R,stan,u};
}
test('stuknięcie przenosi misia na inny telefon, a wybucha u tego, kto go ma',async()=>{
  const{w,last,room,join,stan,u}=setup(),cs=join(4);w.msg(cs[1],{t:'mis:start',ile:50});assert.equal(room(cs[0]).state,'lobby','startuje tylko gospodarz');w.msg(cs[0],{t:'mis:start',ile:50});assert.equal(room(cs[3]).state,'start');
  const r=await stan(cs,'gra');for(let i=0;i<6;i++){const p=r.kto,nr=r.nr,inny=cs.find(c=>room(c).you!==p);w.msg(inny,{t:'mis:daj',nr});assert.equal(r.kto,p,'oddaje tylko ten, kto ma misia');w.msg(u(cs,p),{t:'mis:daj',nr:nr-1});assert.equal(r.kto,p,'spóźnione stuknięcie');w.msg(u(cs,p),{t:'mis:daj',nr});assert.notEqual(r.kto,p);const m=last(u(cs,r.kto),'mis:u'),o=last(u(cs,p),'mis:u');assert.deepEqual([m.kto,m.od,m.nr],[r.kto,null,nr+1]);assert.deepEqual([o.kto,o.od,o.nr],[null,p,nr+1],'oddający nie wie, do kogo');const x=last(cs.find(c=>![p,r.kto].includes(room(c).you)),'mis:u');assert.deepEqual([x.kto,x.od,x.nr],[null,null,nr+1],'reszta słyszy tylko skok')}
  await stan(cs,'bum');const p=r.kto;assert.deepEqual(r.players.map(q=>q.pkt),r.players.map(q=>q.id===p?0:2));w.msg(u(cs,p),{t:'mis:daj',nr:r.nr});assert.equal(r.kto,p,'po wybuchu już nie odda');
  await stan(cs,'zad');assert.ok(r.zad>=0&&r.zad<50);w.msg(u(cs,p),{t:'mis:zrobione'});assert.equal(r.state,'zad','nie ocenia sam siebie');const z=r.zad;w.msg(u(cs,p),{t:'mis:inne'});assert.notEqual(r.zad,z);const z2=r.zad;w.msg(u(cs,p),{t:'mis:inne'});assert.equal(r.zad,z2,'zamiana tylko raz');
  w.msg(cs.find(c=>room(c).you!==p),{t:'mis:zrobione'});assert.equal(r.state,'brawo');assert.equal(r.players.find(q=>q.id===p).pkt,1);await stan(cs,'start');assert.equal(r.runda,1);
});
test('miś skacze losowo: każdy inny telefon ma równe szanse, także przy trzech graczach',async()=>{
  for(const n of[3,5]){const{w,room,join,stan,u}=setup({lontMin:3000,lontMax:3000}),cs=join(n);w.msg(cs[0],{t:'mis:start',ile:9});const r=await stan(cs,'gra'),ile={};let a=null,b=r.kto,wraca=0;const N=n*600;for(let i=0;i<N;i++){w.msg(u(cs,b),{t:'mis:daj',nr:r.nr});assert.notEqual(r.kto,b);if(r.kto===a)wraca++;a=b;b=r.kto;ile[b]=(ile[b]||0)+1}
    assert.ok(Math.abs(wraca/N-1/(n-1))<.06,'nie chodzi w kółko: '+wraca/N);for(const x of Object.values(ile))assert.ok(Math.abs(x/N-1/n)<.05,JSON.stringify(ile));clearTimeout(r.timer)}
});
test('do wybuchu nikt poza posiadaczem nie dostaje wiadomości, kto ma misia',async()=>{
  const{w,con,room,join,stan,u}=setup({lontMin:60,lontMax:60}),cs=join(4);w.msg(cs[0],{t:'mis:start',ile:9});const r=await stan(cs,'gra');for(let i=0;i<10;i++)w.msg(u(cs,r.kto),{t:'mis:daj',nr:r.nr});const i=cs.findIndex(c=>room(c).you!==r.kto),x=con(),ja=room(cs[i]).you;w.leave(cs[i]);w.msg(x,{t:'mis:join',code:r.code,key:'k'+i});cs[i]=x;await stan(cs,'bum');
  for(const c of cs){const you=room(c).you;for(const m of c.out){if(m.t==='mis:room'&&(m.state==='start'||m.state==='gra')||m.t==='mis:u')assert.ok(m.kto===null||m.kto===you,'zdradza posiadacza');if(m.t==='mis:room'&&m.state==='bum')assert.equal(m.kto,r.kto,'po wybuchu widzą wszyscy')}}assert.equal(room(x).you,ja);clearTimeout(r.timer);
  const st=[];for(let k=0;k<40;k++){const q=setup({lontMin:3000,lontMax:3000}),d=q.join(3);q.w.msg(d[0],{t:'mis:start',ile:9});const y=q.R(d[0]);st.push(y.players.findIndex(p=>p.id===y.kto));clearTimeout(y.timer)}assert.equal(new Set(st).size,3,'zaczyna losowy telefon');
});
test('dwa telefony i cała gra: 5 rund, wyniki, bez powtórzeń zadań, rewanż',async()=>{
  const{w,last,room,join,stan,u}=setup({lontMin:4,lontMax:8}),cs=join(2),Z=[];w.msg(cs[0],{t:'mis:rundy',n:7});assert.equal(room(cs[1]).rundy,5);w.msg(cs[0],{t:'mis:start',ile:12});const r=await stan(cs,'gra');
  for(let i=0;i<5;i++){await stan(cs,'zad');Z.push(r.zad);w.msg(cs.find(c=>room(c).you!==r.kto),{t:i%2?'mis:pomin':'mis:zrobione'});if(i<4)await stan(cs,'gra')}
  await stan(cs,'lobby');const e=last(cs[1],'mis:end');assert.equal(e.aborted,false);assert.equal(e.rank.reduce((s,p)=>s+p.pkt,0),5*2+3);assert.equal(e.rank.reduce((s,p)=>s+p.wyb,0),5);assert.equal(e.rank[0].m,1);assert.ok(e.rank[0].pkt>=e.rank[1].pkt);
  w.msg(cs[0],{t:'mis:rundy',n:10});w.msg(cs[0],{t:'mis:start',ile:12});assert.deepEqual(room(cs[1]).players.map(p=>p.pkt),[0,0]);for(let i=0;i<7;i++){await stan(cs,'zad');Z.push(r.zad);w.msg(cs.find(c=>room(c).you!==r.kto),{t:'mis:pomin'});await stan(cs,'gra')}assert.equal(new Set(Z).size,12,'12 rund i 12 różnych zadań');
});
test('świeżo złapany miś nie wybucha od razu, a szybkie palce nie ratują',async()=>{
  const{w,room,join,stan,u}=setup({lontMin:20,lontMax:20,chwyt:60}),cs=join(3);w.msg(cs[0],{t:'mis:start',ile:9});const r=await stan(cs,'gra');await wait(8);w.msg(u(cs,r.kto),{t:'mis:daj',nr:r.nr});const p=r.kto,t=Date.now();await wait(22);assert.equal(r.state,'gra');w.msg(u(cs,p),{t:'mis:daj',nr:r.nr});assert.equal(r.kto,p,'lont się dopalił');await stan(cs,'bum');assert.ok(Date.now()-t>=55);assert.equal(r.kto,p);
});
test('zgubiona sieć: miś idzie dalej, gracz może wrócić; wyjście wykonawcy zaczyna nową rundę',async()=>{
  const{w,con,room,join,stan,u,last}=setup({lontMin:400,lontMax:400}),cs=join(3);w.msg(cs[0],{t:'mis:start',ile:9});let r=await stan(cs,'gra');const p=r.kto,i=cs.findIndex(c=>room(c).you===p);w.leave(cs[i]);assert.notEqual(r.kto,p);for(let k=0;k<6;k++){w.msg(u(cs,r.kto),{t:'mis:daj',nr:r.nr});assert.notEqual(r.kto,p,'nie trafia do telefonu bez sieci')}
  const n=con();w.msg(n,{t:'mis:join',code:r.code,key:'k'+i});assert.equal(room(n).you,p);cs[i]=n;await stan(cs,'zad');const q=r.kto;w.msg(u(cs,q),{t:'mis:leave'});assert.equal(r.players.length,2);assert.equal(r.state,'start');assert.notEqual(r.kto,q);
  const zost=cs.filter(c=>room(c).you!==q);w.msg(zost[0],{t:'mis:leave'});assert.ok(last(zost[1],'mis:end').aborted);assert.equal(r.state,'lobby');w.msg(zost[1],{t:'mis:leave'});assert.equal(w.rooms.size,0);
});
test('komplet, zły kod i dołączanie w trakcie',async()=>{const{w,con,last,room,join}=setup(),cs=join(8),x=con();w.msg(x,{t:'mis:join',code:room(cs[0]).code,key:'x'});assert.match(last(x,'mis:err').msg,/pełny/);w.msg(x,{t:'mis:join',code:'QQQQ'});assert.match(last(x,'mis:err').msg,/Nie ma/);w.msg(cs[7],{t:'mis:leave'});w.msg(cs[0],{t:'mis:start',ile:3});w.msg(x,{t:'mis:join',code:room(cs[0]).code,key:'x'});assert.match(last(x,'mis:err').msg,/już trwa/);cs.forEach(c=>w.msg(c,{t:'mis:leave'}));assert.equal(w.rooms.size,0)});
