'use strict';
// Uruchom: node --test server/tratwa.test.js
const test=require('node:test'),assert=require('node:assert');
const TRA=require('./tratwa.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function setup(cfg){ // sekunda gry trwa tu 2 ms
  const w=TRA({send:(c,o)=>c.out.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').slice(0,14)||d},{count:20,away:60,min:0,sek:2,krotka:10,dluga:20,...cfg});
  const con=()=>({out:[],socket:{}}),last=(c,t)=>[...c.out].reverse().find(m=>m.t===t);
  const join=n=>{const cs=[];for(let i=0;i<n;i++){const c=con();cs.push(c);w.msg(c,i?{t:'tra:join',code:last(cs[0],'tra:room').code,name:'G'+i,key:'k'+i}:{t:'tra:create',name:'G0',key:'k0',poz:'latwy'})}return cs};
  const gra=async(c,nr)=>{for(let i=0;i<200;i++){const r=last(c,'tra:room');if(r.state==='play'&&r.nr===nr)return r;await wait(2)}throw Error('tratwa '+nr+' nie przypłynęła')};
  return{w,con,last,join,gra,me:c=>last(c,'tra:room').you};
}
test('pięć tratw, punkty za kolejność, wynik i rewanż',async()=>{
  const{w,last,join,gra,me}=setup(),cs=join(3);w.msg(cs[1],{t:'tra:start'});assert.equal(last(cs[0],'tra:room').state,'lobby','startuje tylko gospodarz');
  w.msg(cs[1],{t:'tra:poz',poz:'trudny'});assert.equal(last(cs[0],'tra:room').poz,'latwy');w.msg(cs[0],{t:'tra:start'});assert.equal(last(cs[2],'tra:room').state,'count');w.msg(cs[1],{t:'tra:gotowe',nr:0});
  for(let nr=0;nr<5;nr++){
    const r=await gra(cs[0],nr);assert.equal(r.ziarna.length,5);assert.deepEqual(last(cs[2],'tra:room').ziarna,r.ziarna,'wszyscy układają to samo');assert.ok(r.players.every(p=>!p.m&&!p.zysk));
    w.msg(cs[1],{t:'tra:gotowe',nr:nr+1});w.msg(cs[1],{t:'tra:gotowe',nr});w.msg(cs[1],{t:'tra:gotowe',nr});assert.deepEqual([last(cs[0],'tra:gotowe').m,last(cs[0],'tra:gotowe').pkt],[1,5*(nr+1)],'liczy się raz');
    w.msg(cs[2],{t:'tra:gotowe',nr});if(nr<4)w.msg(cs[0],{t:'tra:gotowe',nr});
  }
  await wait(90);const e=last(cs[0],'tra:end');assert.deepEqual(e.rank.map(p=>[p.m,p.name,p.pkt]),[[1,'G1',25],[2,'G2',15],[3,'G0',8]]);assert.equal(e.aborted,false);
  assert.equal(last(cs[0],'tra:room').state,'lobby');w.msg(cs[0],{t:'tra:poz',poz:'trudny'});w.msg(cs[0],{t:'tra:start'});const r=last(cs[2],'tra:room');assert.deepEqual([r.state,r.poz,r.players[1].pkt],['count','trudny',0],'rewanż w tym samym pokoju');
});
test('gdy ktoś skończy, innym zostaje mniej czasu, a potem płynie następna tratwa',async()=>{
  const{w,last,join,gra,me}=setup(),cs=join(2);w.msg(cs[0],{t:'tra:start'});const r=await gra(cs[0],0);assert.ok(r.left>100);
  w.msg(cs[0],{t:'tra:gotowe',nr:0});assert.ok(last(cs[1],'tra:gotowe').left<=40);assert.equal(last(cs[1],'tra:runda'),undefined);await wait(50);assert.equal(last(cs[1],'tra:runda').nr,0);
  w.msg(cs[1],{t:'tra:gotowe',nr:0});const n=await gra(cs[1],1);assert.deepEqual(n.players.map(p=>p.pkt),[5,0],'po czasie już się nie liczy');
});
test('nikt nie zdążył: tratwy płyną dalej, na koniec remis po zero',async()=>{
  const{last,join,w}=setup({sek:.2,krotka:3,dluga:3}),cs=join(2);w.msg(cs[0],{t:'tra:start'});await wait(260);assert.deepEqual(last(cs[1],'tra:end').rank.map(p=>[p.m,p.pkt]),[[1,0],[1,0]]);
});
test('za szybko i w złej chwili się nie liczy',async()=>{
  const{w,last,join,gra}=setup({min:40}),cs=join(2);w.msg(cs[0],{t:'tra:start'});await gra(cs[0],0);for(const nr of[0,null,'0',-1])w.msg(cs[1],{t:'tra:gotowe',nr});assert.equal(last(cs[0],'tra:gotowe'),undefined);await wait(45);w.msg(cs[1],{t:'tra:gotowe',nr:0});assert.equal(last(cs[0],'tra:gotowe').m,1);
  assert.equal(last(cs[0],'tra:room').state,'play');const x=setup();const c=x.con();x.w.msg(c,{t:'tra:create',name:'A',key:'a',poz:'constructor'});assert.equal(x.last(c,'tra:room').poz,'latwy');
});
test('zgubiona sieć: gracz wraca z punktami, a reszta na niego nie czeka',async()=>{
  const{w,con,last,join,gra,me}=setup({away:120}),cs=join(3);w.msg(cs[0],{t:'tra:start'});await gra(cs[0],0);w.msg(cs[2],{t:'tra:gotowe',nr:0});const id=me(cs[2]),kod=last(cs[0],'tra:room').code;w.leave(cs[2]);
  assert.equal(last(cs[0],'tra:room').players[2].on,false);w.msg(cs[0],{t:'tra:gotowe',nr:0});w.msg(cs[1],{t:'tra:gotowe',nr:0});await gra(cs[0],1);w.msg(cs[0],{t:'tra:gotowe',nr:1});assert.equal(last(cs[0],'tra:runda').nr,0);w.msg(cs[1],{t:'tra:gotowe',nr:1});assert.equal(last(cs[0],'tra:runda').nr,1,'nie czekamy na nieobecnego');
  const n=con();w.msg(n,{t:'tra:join',code:kod,name:'G2',key:'k2'});assert.equal(me(n),id);assert.equal(last(n,'tra:room').players[2].pkt,5);assert.equal(last(n,'tra:room').state,'przerwa');
  w.leave(n);w.leave(cs[1]);await wait(140);assert.ok(last(cs[0],'tra:end').aborted,'został jeden gracz, więc koniec');
});
test('wyjścia: gospodarz przechodzi dalej, pusty pokój znika, komplet to 6 osób',async()=>{
  const{w,con,last,join,gra,me}=setup(),cs=join(6),x=con(),kod=last(cs[0],'tra:room').code;w.msg(x,{t:'tra:join',code:kod,name:'X',key:'x'});assert.match(last(x,'tra:err').msg,/pełny/);
  w.msg(cs[0],{t:'tra:start'});await gra(cs[0],0);cs.slice(0,5).forEach(c=>w.msg(c,{t:'tra:gotowe',nr:0}));assert.equal(last(cs[0],'tra:runda'),undefined);w.msg(cs[5],{t:'tra:leave'});assert.equal(last(cs[0],'tra:runda').nr,0,'ostatni wyszedł, więc runda się kończy');
  w.msg(x,{t:'tra:join',code:kod,name:'X',key:'x'});assert.match(last(x,'tra:err').msg,/trwa/);w.msg(cs[0],{t:'tra:leave'});assert.equal(last(cs[1],'tra:room').host,me(cs[1]));cs.slice(1,5).forEach(c=>w.msg(c,{t:'tra:leave'}));assert.equal(w.rooms.size,0);w.msg(x,{t:'tra:join',code:kod,key:'x'});assert.match(last(x,'tra:err').msg,/Nie ma/);
});
