'use strict';
// Uruchom: node --test server/kroliki.test.js
const test=require('node:test'),assert=require('node:assert');
const KRO=require('./kroliki.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function setup(cfg){
  const w=KRO({send:(c,o)=>c.out.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').slice(0,14)||d},{count:20,czas:100,grace:20,away:60,sek:1,...cfg});
  const con=()=>({out:[],socket:{}}),last=(c,t)=>[...c.out].reverse().find(m=>m.t===t);
  const join=n=>{const cs=[];for(let i=0;i<n;i++){const c=con();cs.push(c);w.msg(c,i?{t:'kro:join',code:last(cs[0],'kro:room').code,name:'G'+i,key:'k'+i}:{t:'kro:create',name:'G0',key:'k0',poz:'sredni'})}return cs};
  return{w,con,last,join,me:c=>last(c,'kro:room').you};
}
test('te same króliki dla wszystkich, punkty na żywo, wynik i rewanż',async()=>{
  const{w,last,join,me}=setup(),cs=join(3);w.msg(cs[1],{t:'kro:start'});assert.equal(last(cs[0],'kro:room').state,'lobby','startuje tylko gospodarz');w.msg(cs[1],{t:'kro:poz',poz:'latwy'});assert.equal(last(cs[0],'kro:room').poz,'sredni');
  w.msg(cs[0],{t:'kro:start'});const r=last(cs[2],'kro:room');assert.equal(r.state,'count');assert.ok(r.wait>0);w.msg(cs[1],{t:'kro:pkt',pkt:5});assert.equal(last(cs[0],'kro:pkt'),undefined,'przed startem nic się nie liczy');await wait(35);
  const a=last(cs[0],'kro:room'),b=last(cs[2],'kro:room');assert.equal(a.state,'play');assert.equal(a.ziarno,b.ziarno);assert.ok(a.left>0);
  w.msg(cs[1],{t:'kro:pkt',pkt:12});w.msg(cs[1],{t:'kro:pkt',pkt:9});w.msg(cs[2],{t:'kro:pkt',pkt:20});assert.deepEqual(last(cs[0],'kro:pkt'),{t:'kro:pkt',id:me(cs[2]),pkt:20});assert.equal(last(cs[1],'kro:end'),undefined);await wait(110);
  assert.deepEqual(last(cs[0],'kro:end').rank.map(p=>[p.m,p.name,p.pkt]),[[1,'G2',20],[2,'G1',9],[3,'G0',0]],'jeż może zabrać punkty, liczy się stan na koniec');
  w.msg(cs[0],{t:'kro:poz',poz:'trudny'});w.msg(cs[0],{t:'kro:start'});const n=last(cs[1],'kro:room');assert.deepEqual([n.state,n.poz,n.players[2].pkt],['count','trudny',0]);assert.notEqual(n.ziarno,a.ziarno);
});
test('ostatnie punkty dochodzą chwilę po czasie, później już nie',async()=>{
  const{w,last,join}=setup({czas:40,grace:40}),cs=join(2);w.msg(cs[0],{t:'kro:start'});await wait(75);w.msg(cs[1],{t:'kro:pkt',pkt:7});assert.equal(last(cs[0],'kro:pkt').pkt,7);await wait(50);assert.equal(last(cs[0],'kro:end').rank[0].pkt,7);w.msg(cs[1],{t:'kro:pkt',pkt:50});assert.equal(last(cs[0],'kro:pkt').pkt,7);
});
test('zmyślone punkty są odrzucane',async()=>{
  const{w,last,join}=setup({sek:1000}),cs=join(2);w.msg(cs[0],{t:'kro:start'});await wait(35);for(const pkt of[500,-1,2.5,'9',null,1e9])w.msg(cs[1],{t:'kro:pkt',pkt});assert.equal(last(cs[0],'kro:pkt'),undefined);w.msg(cs[1],{t:'kro:pkt',pkt:3});assert.equal(last(cs[0],'kro:pkt').pkt,3);
  const x=setup(),c=x.con();x.w.msg(c,{t:'kro:create',name:'A',key:'a',poz:'constructor'});assert.equal(x.last(c,'kro:room').poz,'latwy');
});
test('remis: to samo miejsce',async()=>{const{w,last,join}=setup({czas:30}),cs=join(2);w.msg(cs[0],{t:'kro:start'});await wait(35);cs.forEach(c=>w.msg(c,{t:'kro:pkt',pkt:4}));await wait(60);assert.deepEqual(last(cs[1],'kro:end').rank.map(p=>p.m),[1,1])});
test('zgubiona sieć: gracz wraca na swoje miejsce z punktami',async()=>{
  const{w,con,last,join,me}=setup({czas:300}),cs=join(2);w.msg(cs[0],{t:'kro:start'});await wait(35);w.msg(cs[1],{t:'kro:pkt',pkt:6});const id=me(cs[1]),kod=last(cs[0],'kro:room').code;w.leave(cs[1]);assert.equal(last(cs[0],'kro:room').players[1].on,false);
  const n=con();w.msg(n,{t:'kro:join',code:kod,name:'G1',key:'k1'});assert.equal(me(n),id);assert.equal(last(n,'kro:room').players[1].pkt,6);assert.ok(last(n,'kro:room').left>0);w.leave(n);await wait(90);assert.ok(last(cs[0],'kro:end').aborted,'został jeden gracz, więc koniec');
});
test('wyjścia: gospodarz przechodzi dalej, pusty pokój znika, komplet to 6 osób',()=>{
  const{w,con,last,join,me}=setup(),cs=join(6),x=con(),kod=last(cs[0],'kro:room').code;w.msg(x,{t:'kro:join',code:kod,name:'X',key:'x'});assert.match(last(x,'kro:err').msg,/pełny/);
  w.msg(cs[0],{t:'kro:leave'});assert.equal(last(cs[1],'kro:room').host,me(cs[1]));cs.slice(1).forEach(c=>w.msg(c,{t:'kro:leave'}));assert.equal(w.rooms.size,0);w.msg(x,{t:'kro:join',code:kod,key:'x'});assert.match(last(x,'kro:err').msg,/Nie ma/);
});
