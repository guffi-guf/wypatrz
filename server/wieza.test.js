'use strict';
// Uruchom: node --test server/wieza.test.js
const test=require('node:test'),assert=require('node:assert');
const WIE=require('./wieza.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function setup(cfg){
  const w=WIE({send:(c,o)=>c.out.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').slice(0,14)||d},{count:30,grace:20,away:60,tempo:1,wind:40,...cfg});
  const con=()=>({out:[],socket:{}}),last=(c,t)=>[...c.out].reverse().find(m=>m.t===t);
  const join=n=>{const cs=[];for(let i=0;i<n;i++){const c=con();cs.push(c);w.msg(c,i?{t:'wie:join',code:last(cs[0],'wie:room').code,name:'G'+i,key:'k'+i}:{t:'wie:create',name:'G0',key:'k0',secs:60})}return cs};
  return{w,con,last,join,me:c=>last(c,'wie:room').you};
}
const krotko=(w,cs,ms)=>{[...w.rooms.values()][0].secs=ms/1000}; // skrócony czas gry
test('pokój, start, wysokości na żywo i wynik',async()=>{
  const{w,last,join,me}=setup(),cs=join(3);assert.equal(last(cs[0],'wie:room').players.length,3);krotko(w,cs,120);
  w.msg(cs[1],{t:'wie:start'});assert.equal(last(cs[0],'wie:room').state,'lobby','startuje tylko gospodarz');
  w.msg(cs[0],{t:'wie:start'});assert.equal(last(cs[1],'wie:room').state,'count');w.msg(cs[1],{t:'wie:h',h:1});await wait(50);
  assert.equal(last(cs[2],'wie:room').state,'play');assert.ok(last(cs[2],'wie:room').left>0);
  for(let h=1;h<=4;h++){await wait(3);w.msg(cs[1],{t:'wie:h',h})}
  w.msg(cs[1],{t:'wie:h',h:2});for(let h=1;h<=3;h++){w.msg(cs[2],{t:'wie:h',h});await wait(2)}
  assert.deepEqual(last(cs[0],'wie:h'),{t:'wie:h',id:me(cs[2]),h:3,b:3});await wait(170);
  const e=last(cs[0],'wie:end');assert.deepEqual(e.rank.map(p=>[p.m,p.name,p.b]),[[1,'G1',4],[2,'G2',3],[3,'G0',0]],'liczy się najwyższa wieża, nie ostatnia');
  assert.equal(last(cs[0],'wie:room').state,'lobby');w.msg(cs[0],{t:'wie:start'});assert.equal(last(cs[2],'wie:room').state,'count','rewanż w tym samym pokoju');assert.equal(last(cs[2],'wie:room').players[1].b,0);
});
test('oszukane wysokości są odrzucane',async()=>{
  const{w,last,join}=setup({tempo:20}),cs=join(2);krotko(w,cs,300);w.msg(cs[0],{t:'wie:start'});await wait(45);
  for(const h of[50,-1,2.5,'x',null,1000])w.msg(cs[1],{t:'wie:h',h});assert.equal(last(cs[0],'wie:h'),undefined);
  w.msg(cs[1],{t:'wie:h',h:1});w.msg(cs[1],{t:'wie:h',h:2});w.msg(cs[1],{t:'wie:h',h:3});assert.ok(last(cs[0],'wie:h').h<=2,'nie da się budować szybciej, niż pozwala czas');
});
test('remis: to samo miejsce',async()=>{
  const{w,last,join}=setup(),cs=join(2);krotko(w,cs,60);w.msg(cs[0],{t:'wie:start'});await wait(45);w.msg(cs[1],{t:'wie:h',h:1});w.msg(cs[0],{t:'wie:h',h:1});await wait(110);
  assert.deepEqual(last(cs[0],'wie:end').rank.map(p=>p.m),[1,1]);
});
test('wiatr trafia do rywali, nie do dmuchającego i nie za często',async()=>{
  const{w,last,join}=setup(),cs=join(3);krotko(w,cs,300);w.msg(cs[0],{t:'wie:start'});await wait(40);w.msg(cs[1],{t:'wie:wiatr'});assert.equal(last(cs[0],'wie:wiatr'),undefined,'najpierw trzeba coś zbudować');
  for(let h=1;h<=3;h++){w.msg(cs[1],{t:'wie:h',h});await wait(3)}w.msg(cs[1],{t:'wie:wiatr'});w.msg(cs[1],{t:'wie:wiatr'});
  assert.equal(cs[0].out.filter(m=>m.t==='wie:wiatr').length,1);assert.equal(cs[2].out.filter(m=>m.t==='wie:wiatr').length,1);assert.equal(last(cs[1],'wie:wiatr'),undefined);
});
test('zgubiona sieć: gracz wraca na swoje miejsce z wynikiem',async()=>{
  const{w,con,last,join,me}=setup(),cs=join(2);krotko(w,cs,300);w.msg(cs[0],{t:'wie:start'});await wait(40);w.msg(cs[1],{t:'wie:h',h:1});const id=me(cs[1]),kod=last(cs[0],'wie:room').code;w.leave(cs[1]);
  assert.equal(last(cs[0],'wie:room').players[1].on,false);const n=con();w.msg(n,{t:'wie:join',code:kod,name:'G1',key:'k1'});assert.equal(me(n),id);assert.equal(last(n,'wie:room').players[1].b,1);assert.ok(last(n,'wie:room').left>0);
  w.leave(n);await wait(90);assert.ok(last(cs[0],'wie:end').aborted,'został jeden gracz, więc koniec');
});
test('wyjścia: gospodarz przechodzi dalej, pusty pokój znika, komplet to 6 osób',()=>{
  const{w,con,last,join,me}=setup(),cs=join(6),x=con(),kod=last(cs[0],'wie:room').code;w.msg(x,{t:'wie:join',code:kod,name:'X',key:'x'});assert.match(last(x,'wie:err').msg,/pełny/);
  w.msg(cs[0],{t:'wie:leave'});assert.equal(last(cs[1],'wie:room').host,me(cs[1]));cs.slice(1).forEach(c=>w.msg(c,{t:'wie:leave'}));assert.equal(w.rooms.size,0);w.msg(x,{t:'wie:join',code:kod,key:'x'});assert.match(last(x,'wie:err').msg,/Nie ma/);
});
