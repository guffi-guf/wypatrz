'use strict';
// Uruchom: node --test server/skarb.test.js
const test=require('node:test'),assert=require('node:assert/strict'),{setTimeout:cz}=require('node:timers/promises');
const E=require('../site/skarb-silnik.js'),W=require('./wiek.js');
function stol(n,cfg,lata){
  const S=require('./skarb.js')({send:(c,o)=>c.od.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').trim().slice(0,14)||d},{chowaj:300,zapas:30,wstep:5,kop:300,pokaz:20,chwila:5,away:120,...cfg});
  const C=[...Array(n)].map((_,i)=>({od:[],nr:i,socket:{},gr:lata?W.grupa(lata[i]):''})),ost=(c,t)=>c.od.filter(m=>m.t===t).at(-1),r=c=>ost(c,'ska:room');
  C.forEach((c,i)=>S.msg(c,i?{t:'ska:join',code:r(C[0]).code,name:'G'+i,key:'k'+i}:{t:'ska:create',name:'G0',key:'k0'}));
  return{S,C,ost,r,R:()=>[...S.rooms.values()][0],id:c=>r(c).you,start:()=>S.msg(C[0],{t:'ska:start'}),koniec:()=>S.rooms.forEach(q=>{clearTimeout(q.timer);q.players.forEach(p=>clearTimeout(p.t))})}}
const SCH={t:[0,7,14,21],k:[29,28]},chowaj=s=>s.C.forEach(c=>s.S.msg(c,{t:'ska:schowaj',s:SCH}));
test('silnik: schowki bez powtórek, podpowiedzi do najbliższego nieznalezionego skarbu, krab zabiera dwie łopatki',()=>{
  for(let k=0;k<300;k++){const s=E.dopelnij(k%2?null:{t:[3,-1,-1,8],k:[-1,1]},n=>Math.floor(Math.random()*n)),w=[...s.t,...s.k];assert.equal(new Set(w).size,6);assert.ok(w.every(i=>i>=0&&i<30));if(!(k%2)){assert.equal(s.t[0],3);assert.equal(s.t[3],8);assert.equal(s.k[1],1)}}
  assert.deepEqual(E.czyste({t:[1,1,'2',99,4],k:[1,5]}),{t:[1,-1,-1,-1],k:[-1,5]});assert.deepEqual(E.czyste(null),{t:[-1,-1,-1,-1],k:[-1,-1]});
  const s={t:[0,7,14,21],k:[29,28]},g=E.nowe(9);assert.deepEqual(E.kop(g,s,1),{c:2});assert.deepEqual(E.kop(g,s,5),{c:2});assert.equal(E.kop(g,s,5),null,'drugi raz w to samo miejsce');assert.deepEqual(E.kop(g,s,0),{s:0});
  assert.deepEqual(E.kop(g,s,10),{c:0},'znaleziony skarb już nie grzeje');assert.equal(g.lop,5);assert.deepEqual(E.kop(g,s,29),{x:1});assert.equal(g.lop,3);assert.deepEqual(E.kop(g,s,4),{c:1});assert.deepEqual(E.kop(g,s,13),{c:2});assert.deepEqual(E.kop(g,s,28),{x:1});assert.equal(g.lop,0,'łopatki nie schodzą poniżej zera');assert.equal(E.kop(g,s,7),null);assert.ok(E.koniec(g));
  const d=E.nowe(20);s.t.forEach(i=>E.kop(d,s,i));assert.ok(E.koniec(d));assert.equal(E.kop(d,s,3),null)});
test('każdy kopie na cudzej wyspie, a każdą wyspę przekopuje tyle samo dzieci',()=>{
  for(const n of[2,3,4,5,6]){const r=E.rund(n);assert.equal(r,Math.min(3,n-1));const ile=Array(n).fill(0);for(let k=1;k<=r;k++)for(let i=0;i<n;i++){const c=E.cel(i,k,n);assert.notEqual(c,i);ile[c]++}assert.ok(ile.every(x=>x===r))}});
test('cała gra: skarbów nie ubywa, a cudze schowki są tajne do końca rundy',async()=>{
  for(const n of[2,3,6]){const s=stol(n);s.start();assert.equal(s.r(s.C[0]).state,'chowaj');chowaj(s);await cz(12);const r=E.rund(n);
    for(let k=1;k<=r;k++){const m=s.r(s.C[0]);assert.equal(m.state,'kop');assert.equal(m.runda,k);assert.ok(!('odkryte' in m));assert.ok(!JSON.stringify(m.L).includes('"s"'),'schowki innych nie wychodzą z serwera');await cz(8);
      s.C.forEach((c,i)=>{for(const x of i===0?[0,7,14,21]:[1,2,3,4,5,6,8,9,10,11,12,13])s.S.msg(c,{t:'ska:kop',i:x})});await cz(12);const p=s.r(s.C[0]);assert.equal(p.state,'pokaz');assert.deepEqual(p.odkryte,SCH);assert.equal(p.g.zn.length,4);await cz(22)}
    await cz(10);const e=s.ost(s.C[0],'ska:end');assert.equal(e.aborted,false);assert.equal(e.rank.reduce((a,q)=>a+q.skrz,0),4*n*r);const ja=e.rank.find(q=>q.id===s.id(s.C[0]));assert.equal(ja.zna,4*r);assert.equal(ja.m,1);assert.equal(e.pkt,2*ja.skrz);assert.equal(s.r(s.C[0]).state,'lobby');s.koniec()}});
test('zegar: kto nie schował, temu chowa los; kto nie skończył kopać, traci resztę czasu',async()=>{
  const s=stol(2,{chowaj:40,kop:40});s.start();s.S.msg(s.C[0],{t:'ska:schowaj',s:{t:[3,-1,-1,-1],k:[]},nie:1});assert.equal(s.r(s.C[1]).L.filter(q=>q.got).length,0);await cz(85);assert.equal(s.r(s.C[0]).state,'kop');const L=s.R().L;for(const q of L){assert.equal(new Set([...q.s.t,...q.s.k]).size,6)}
  assert.equal(L.find(q=>q.id===s.id(s.C[0])).s.t[0],3);await cz(90);assert.equal(s.r(s.C[0]).state==='pokaz'||!!s.ost(s.C[0],'ska:end'),true);s.koniec()});
test('młodszy ma więcej łopatek, a po wyłączeniu wyrównania wszyscy tyle samo',()=>{
  const s=stol(2,{},[4,35]);s.start();assert.deepEqual(s.C.map(c=>s.r(c).lopMax),[E.LOP.maly,E.LOP.dorosly]);assert.ok(!JSON.stringify(s.r(s.C[0])).includes('"lat"'));s.koniec();
  const q=stol(2,{},[4,35]);q.S.wiek(q.C[0],{t:'rowno',on:false});q.start();assert.deepEqual(q.C.map(c=>q.r(c).lopMax),[E.LOP[''],E.LOP['']]);q.koniec()});
test('zerwane połączenie: powrót oddaje wyspę i dołki, a wyjście przedostatniej osoby kończy grę',async()=>{
  const s=stol(3);s.start();chowaj(s);await cz(20);s.S.msg(s.C[2],{t:'ska:kop',i:1});const kod=s.r(s.C[0]).code;s.S.leave(s.C[2]);assert.equal(s.r(s.C[0]).players.find(p=>p.name==='G2').on,false);const n={od:[],socket:{}};s.S.msg(n,{t:'ska:join',code:kod,key:'k2',name:'x'});
  const m=s.ost(n,'ska:room');assert.equal(m.state,'kop');assert.deepEqual(m.g.wyk.map(w=>w[0]),[1]);s.S.leave(n,true);assert.equal(s.r(s.C[0]).state,'kop');s.S.leave(s.C[1],true);assert.equal(s.ost(s.C[0],'ska:end').aborted,true);assert.equal(s.ost(s.C[0],'ska:end').pkt,0);assert.equal(s.r(s.C[0]).state,'lobby');s.koniec()});
test('pokój: pełny, w trakcie gry, zły kod i śmieci',()=>{
  const s=stol(6),x={od:[],socket:{}};s.S.msg(x,{t:'ska:join',code:s.r(s.C[0]).code,name:'z',key:'z'});assert.match(s.ost(x,'ska:err').msg,/pełny/);s.S.msg(x,{t:'ska:join',code:'????',name:'z'});assert.equal(s.ost(x,'ska:err').brak,1);
  s.S.msg(s.C[1],{t:'ska:start'});assert.equal(s.r(s.C[0]).state,'lobby','startuje tylko gospodarz');s.start();for(const m of[{t:'ska:kop',i:1},{t:'ska:schowaj',nie:1},{t:'ska:schowaj',s:{t:'x',k:{}},nie:1},{t:'ska:xx'}])s.S.msg(s.C[1],m);assert.equal(s.r(s.C[0]).state,'chowaj');s.S.leave(s.C[5],true);s.S.msg(x,{t:'ska:join',code:s.r(s.C[0]).code,name:'z',key:'z'});assert.match(s.ost(x,'ska:err').msg,/trwa/);s.koniec()});
