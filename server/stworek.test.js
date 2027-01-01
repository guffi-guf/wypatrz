'use strict';
// Uruchom: node --test server/stworek.test.js
const test=require('node:test'),assert=require('node:assert/strict'),{setTimeout:cz}=require('node:timers/promises');
const IMG=s=>'data:image/webp;base64,'+Buffer.from(s).toString('base64');
function stol(n,cfg){
  const S=require('./stworek.js')({send:(c,o)=>c.od.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').trim().slice(0,14)||d},{rysuj:400,zapas:60,zmiana:10,wstep:10,stworek:15,glos:200,poglos:10,away:120,...cfg});
  const C=[...Array(n)].map((_,i)=>({od:[],nr:i,socket:{}})),ost=(c,t)=>c.od.filter(m=>m.t===t).at(-1),r=c=>ost(c,'stw:room');
  C.forEach((c,i)=>S.msg(c,i?{t:'stw:join',code:r(C[0]).code,name:'G'+i,key:'k'+i}:{t:'stw:create',name:'G0',key:'k0'}));return{S,C,ost,r,id:c=>r(c).you,start:()=>S.msg(C[0],{t:'stw:start',ile:30})}}
const rysuj=(s,e,bez)=>s.C.forEach(c=>{if(c!==bez)s.S.msg(c,{t:'stw:czesc',etap:e,img:IMG(s.id(c)+':'+e)})});
test('kartki krążą: przy trzech i więcej osobach każdą część rysuje ktoś inny, a każdy rysuje głowę, brzuch i nogi',async()=>{
  for(const n of[2,3,4,6]){const s=stol(n);s.start();assert.equal(s.r(s.C[0]).state,'rysuj');for(let e=0;e<3;e++){assert.equal(s.r(s.C[0]).etap,e);rysuj(s,e);await cz(30)}
    assert.equal(s.r(s.C[0]).state==='pokaz'||s.r(s.C[0]).state==='glos',true);const K={};s.C[1].od.filter(m=>m.t==='stw:czesc').forEach(m=>{(K[m.i]=K[m.i]||[])[m.cz]=Buffer.from(m.img.split(',')[1],'base64').toString()});
    const L=s.r(s.C[0]).L.map(p=>p.id);assert.equal(Object.keys(K).length,n);for(const i in K){assert.deepEqual(K[i].map(x=>+x.split(':')[1]),[0,1,2]);const kto=K[i].map(x=>x.split(':')[0]);assert.deepEqual(kto,[0,1,2].map(e=>L[(+i+e)%n]));if(n>2)assert.equal(new Set(kto).size,3)}
    assert.equal(new Set(s.r(s.C[0]).nazwy).size,n);clearTimeout([...s.S.rooms.values()][0].timer)}});
test('następna osoba dostaje kartkę tylko z poprzednią częścią, a reszta zostaje tajemnicą do końca',async()=>{
  const s=stol(3);s.start();rysuj(s,0);await cz(30);const L=s.r(s.C[0]).L.map(p=>p.id);for(const c of s.C){const k=L.indexOf(s.id(c)),m=s.ost(c,'stw:poprz');assert.equal(m.etap,1);assert.equal(Buffer.from(m.img.split(',')[1],'base64').toString(),L[(k+2)%3]+':0');assert.ok(!c.od.some(m=>m.t==='stw:czesc'))}
  clearTimeout([...s.S.rooms.values()][0].timer)});
test('zegar: kto nie zdążył, zostawia pustą część, a gra idzie dalej; „jeszcze rysuję” cofa gotowość',async()=>{
  const s=stol(2);s.start();s.S.msg(s.C[0],{t:'stw:czesc',etap:0,img:IMG('a')});assert.equal(s.r(s.C[1]).got.length,1);s.S.msg(s.C[0],{t:'stw:wroc',etap:0});assert.equal(s.r(s.C[1]).got.length,0);s.S.msg(s.C[0],{t:'stw:czesc',etap:0,img:IMG('b')});
  await cz(300);assert.equal(s.r(s.C[0]).etap,0);await cz(230);assert.equal(s.r(s.C[0]).etap,1);const K=[...s.S.rooms.values()][0].K;assert.equal(K.flat().filter(Boolean).length,1);assert.equal(K.flat().find(Boolean),IMG('b'));
  s.S.msg(s.C[1],{t:'stw:czesc',etap:1,img:IMG('x')});s.S.msg(s.C[0],{t:'stw:czesc',etap:1,img:IMG('y')});s.S.msg(s.C[1],{t:'stw:wroc',etap:1});await cz(60);assert.equal(s.r(s.C[0]).etap,1,'cofnięcie w ostatniej chwili zatrzymuje zmianę etapu');clearTimeout([...s.S.rooms.values()][0].timer)});
test('serwer bierze tylko małe obrazki webp i png, we właściwym etapie',()=>{
  const s=stol(2);s.start();const K=()=>[...s.S.rooms.values()][0].K.flat().filter(Boolean).length;
  for(const img of['data:image/svg+xml;base64,AAAA','javascript:alert(1)','data:image/png;base64,AA"onload=',{a:1},'data:image/png;base64,'+'A'.repeat(110000)]){s.S.msg(s.C[0],{t:'stw:czesc',etap:0,img});assert.equal(K(),0)}
  s.S.msg(s.C[1],{t:'stw:czesc',etap:2,img:IMG('z')});assert.equal(K(),0);s.S.msg(s.C[1],{t:'stw:czesc',etap:0,img:IMG('ok')});assert.equal(K(),1);clearTimeout([...s.S.rooms.values()][0].timer)});
test('serduszka: punkty za stworki, przy których się rysowało, i wspólny koniec po głosach wszystkich',async()=>{
  const s=stol(3);s.start();for(let e=0;e<3;e++){rysuj(s,e);await cz(30)}await cz(60);assert.equal(s.r(s.C[0]).state,'glos');s.S.msg(s.C[0],{t:'stw:glos',i:9});assert.equal(s.r(s.C[0]).glosy.length,0);s.C.forEach((c,i)=>s.S.msg(c,{t:'stw:glos',i:i?1:0}));assert.equal(s.r(s.C[1]).moj,1);await cz(40);
  const k=s.ost(s.C[0],'stw:end');assert.deepEqual(k.serca,[1,2,0]);assert.equal(k.pkt,14);assert.equal(s.r(s.C[0]).state,'lobby');s.start();assert.equal(s.r(s.C[0]).state,'rysuj');assert.deepEqual(s.r(s.C[0]).glosy,[]);clearTimeout([...s.S.rooms.values()][0].timer)});
test('zerwane połączenie: powrót oddaje kartkę, wyjście nie zatrzymuje gry, a jedna osoba kończy rysowanie',async()=>{
  const s=stol(3);s.start();rysuj(s,0);await cz(30);const kod=s.r(s.C[0]).code,you=s.id(s.C[2]);s.S.leave(s.C[2]);assert.equal(s.r(s.C[0]).players.find(p=>p.id===you).on,false);const n={od:[],socket:{}};s.S.msg(n,{t:'stw:join',code:kod,key:'k2',name:'x'});assert.equal(s.r(n).you,you);assert.equal(s.ost(n,'stw:poprz').etap,1);
  s.S.msg(n,{t:'stw:leave'});s.S.msg(s.C[0],{t:'stw:czesc',etap:1,img:IMG('q')});s.S.msg(s.C[1],{t:'stw:czesc',etap:1,img:IMG('w')});await cz(30);assert.equal(s.r(s.C[0]).etap,2,'nie czekamy na tego, kto wyszedł');
  s.S.msg(s.C[1],{t:'stw:leave'});assert.equal(s.ost(s.C[0],'stw:end').aborted,true);s.S.msg(s.C[0],{t:'stw:leave'});assert.equal(s.S.rooms.size,0)});
test('pokój: najwyżej sześć osób, start tylko od gospodarza i najmniej dwie osoby',()=>{
  const s=stol(7);assert.match(s.ost(s.C[6],'stw:err').msg,/pełny/);s.S.msg(s.C[1],{t:'stw:start'});assert.equal(s.r(s.C[0]).state,'lobby');const j=stol(1);j.start();assert.match(j.ost(j.C[0],'stw:err').msg,/dwóch/)});
test('kogo rysujemy: postać wybiera tylko gospodarz i tylko przed startem, a widzą ją wszyscy',()=>{
  const s=stol(3);assert.equal(s.r(s.C[1]).post,-1);s.S.msg(s.C[1],{t:'stw:co',p:4});assert.equal(s.r(s.C[1]).post,-1,'nie gospodarz');s.S.msg(s.C[0],{t:'stw:co',p:7});assert.equal(s.r(s.C[2]).post,7);
  for(const p of['3',1.5,-2,500,null])s.S.msg(s.C[0],{t:'stw:co',p});assert.equal(s.r(s.C[2]).post,7);s.start();assert.equal(s.r(s.C[1]).post,7);s.S.msg(s.C[0],{t:'stw:co',p:9});assert.equal(s.r(s.C[1]).post,7,'w trakcie gry już nie');clearTimeout([...s.S.rooms.values()][0].timer)});
test('obrazek z iPhone’a: jpeg razem z maską png przechodzi, sam jpeg albo coś po kresce nie',()=>{
  const s=stol(2);s.start();const K=()=>[...s.S.rooms.values()][0].K.flat().filter(Boolean).length,J='data:image/jpeg;base64,/9j/4AAQ',M='data:image/png;base64,iVBORw0KGgo=';
  for(const img of[J,J+'|',J+'|'+J,M+'|'+J,J+'|'+M+'|'+M,J+'|javascript:1',J+'|'+M+'"x']){s.S.msg(s.C[0],{t:'stw:czesc',etap:0,img});assert.equal(K(),0,img)}s.S.msg(s.C[0],{t:'stw:czesc',etap:0,img:J+'|'+M});assert.equal(K(),1);clearTimeout([...s.S.rooms.values()][0].timer)});
