'use strict';
// Uruchom: node --test server/balon.test.js
const test=require('node:test'),assert=require('node:assert'),BAL=require('./balon.js'),{CWICZENIA}=require('../site/balon-ruch.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function setup(cfg){
  const w=BAL({send:(c,o)=>c.out.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').slice(0,14)||d},{kalib:3000,odlicz:6,gra:3000,away:60,...cfg});
  const con=()=>({out:[],socket:{}}),last=(c,t)=>[...c.out].reverse().find(m=>m.t===t),room=c=>last(c,'bal:room'),R=c=>w.rooms.get(room(c).code);
  const join=n=>{const cs=[];for(let i=0;i<n;i++){const c=con();cs.push(c);w.msg(c,{...(i?{t:'bal:join',code:room(cs[0]).code}:{t:'bal:create'}),name:'G'+i,key:'k'+i,kol:'czerwony'})}return cs};
  const ja=c=>R(c).players.find(p=>p.id===room(c).you);
  const rep=c=>{ja(c).ost=0;w.msg(c,{t:'bal:rep'})};let kk={};const pomp=(c,n)=>{for(let i=0;i<n;i++){ja(c).ost=0;const id=room(c).you;kk[id]=kk[id]==='L'?'P':'L';w.msg(c,{t:'bal:pomp',k:kk[id]})}};
  const graj=async cs=>{w.msg(cs[0],{t:'bal:start'});cs.forEach(c=>w.msg(c,{t:'bal:gotowy'}));await wait(15);assert.equal(R(cs[0]).state,'gra')};
  return{w,con,last,room,R,join,ja,rep,pomp,graj};
}
test('osiem osób, każda ma inny kolor, dziewiąta się nie zmieści',()=>{const{w,con,last,room,join}=setup(),cs=join(8);assert.equal(new Set(room(cs[7]).players.map(p=>p.kol)).size,8);const x=con();w.msg(x,{t:'bal:join',code:room(cs[0]).code,key:'x'});assert.match(last(x,'bal:err').msg,/pełny/);w.msg(cs[1],{t:'bal:kolor',kol:'czerwony'});assert.notEqual(room(cs[0]).players[1].kol,'czerwony','zajęty kolor');w.msg(cs[7],{t:'bal:leave'});const k=room(cs[0]).players.map(p=>p.kol);w.msg(cs[1],{t:'bal:kolor',kol:['fioletowy','niebieski'].find(q=>!k.includes(q)||k[1]===q)});assert.equal(new Set(room(cs[0]).players.map(p=>p.kol)).size,7)});
test('kto pierwszy napompuje do 100%, ten wygrywa; wynik ustala serwer',async()=>{
  const{w,last,room,R,join,rep,graj}=setup(),cs=join(3);await graj(cs);for(let i=0;i<4;i++)rep(cs[1]);for(let i=0;i<9;i++)rep(cs[2]);assert.equal(R(cs[0]).state,'gra');assert.deepEqual([last(cs[0],'bal:p').proc,last(cs[0],'bal:p').ile],[90,10]);rep(cs[2]);
  const r=room(cs[0]);assert.equal(r.state,'wynik');assert.equal(r.wyg,room(cs[2]).you);assert.deepEqual(r.rank.map(p=>[p.name,p.proc,p.powt,p.m]),[['G2',100,10,1],['G1',40,4,2],['G0',0,0,3]]);rep(cs[1]);assert.equal(room(cs[0]).rank[1].proc,40,'po końcu nic się nie liczy');
  w.msg(cs[1],{t:'bal:start'});assert.equal(R(cs[0]).state,'wynik');w.msg(cs[0],{t:'bal:start'});assert.equal(room(cs[2]).state,'kalib','rewanż w tym samym pokoju');assert.deepEqual(room(cs[2]).players.map(p=>p.proc),[0,0,0]);
});
test('po minucie wygrywa najwyższy wynik, a remis to wspólne miejsce',async()=>{const{room,join,rep,graj}=setup({gra:50}),cs=join(3);await graj(cs);rep(cs[0]);rep(cs[1]);rep(cs[1]);rep(cs[2]);rep(cs[2]);await wait(60);const r=room(cs[0]);assert.equal(r.state,'wynik');assert.deepEqual(r.rank.map(p=>[p.proc,p.m]),[[20,1],[20,1],[10,3]])});
test('za szybkie powtórzenia i niewłaściwe sterowanie się nie liczą',async()=>{
  const{w,room,R,join,ja,pomp,graj}=setup(),cs=join(2);w.msg(cs[0],{t:'bal:opcje',cw:'klask'});await graj(cs);w.msg(cs[1],{t:'bal:rep'});w.msg(cs[1],{t:'bal:rep'});w.msg(cs[1],{t:'bal:rep'});assert.equal(ja(cs[1]).proc,5,'trzy naraz to jedno');pomp(cs[1],5);assert.equal(ja(cs[1]).proc,5,'pompki przy kamerze');
  const s2=setup(),d=s2.join(2);s2.w.msg(d[1],{t:'bal:opcje',ster:'pompki'});assert.equal(s2.R(d[0]).ster,'kamera','ustawia gospodarz');s2.w.msg(d[0],{t:'bal:opcje',ster:'pompki',cw:'constructor'});assert.deepEqual([s2.R(d[0]).ster,s2.R(d[0]).cw],['pompki','przysiad']);s2.w.msg(d[0],{t:'bal:start'});assert.equal(s2.R(d[0]).state,'odlicz','pompki nie potrzebują kalibracji');await wait(15);
  s2.w.msg(d[0],{t:'bal:pomp',k:'L'});s2.ja(d[0]).ost=0;s2.w.msg(d[0],{t:'bal:pomp',k:'L'});assert.equal(s2.ja(d[0]).proc,1,'ta sama pompka dwa razy');s2.ja(d[0]).ost=0;s2.w.msg(d[0],{t:'bal:pomp',k:'P'});assert.equal(s2.ja(d[0]).proc,2);s2.rep(d[0]);assert.equal(s2.ja(d[0]).proc,2);
});
test('start czeka na ustawienie wszystkich, gospodarz może ruszyć wcześniej',async()=>{const{w,R,join}=setup(),cs=join(3);w.msg(cs[0],{t:'bal:start'});w.msg(cs[0],{t:'bal:gotowy'});w.msg(cs[0],{t:'bal:juz'});assert.equal(R(cs[0]).state,'kalib','jedna gotowa osoba to za mało');w.msg(cs[1],{t:'bal:gotowy'});assert.equal(R(cs[0]).state,'kalib');w.msg(cs[1],{t:'bal:juz'});assert.equal(R(cs[0]).state,'kalib');w.msg(cs[0],{t:'bal:juz'});assert.equal(R(cs[0]).state,'odlicz')});
test('zgubiona sieć: wynik czeka, a kto nie wróci, znika',async()=>{
  const{w,con,room,R,join,rep,graj}=setup(),cs=join(3);await graj(cs);rep(cs[1]);rep(cs[1]);w.leave(cs[1]);assert.equal(room(cs[0]).players[1].on,false);const n=con();w.msg(n,{t:'bal:join',code:room(cs[0]).code,key:'k1'});assert.deepEqual([room(n).you,room(n).players[1].proc,room(n).state],[room(cs[1]).you,20,'gra']);w.leave(cs[2]);await wait(70);assert.equal(R(cs[0]).players.length,2);w.msg(n,{t:'bal:leave'});assert.equal(room(cs[0]).state,'wynik');w.msg(cs[0],{t:'bal:leave'});assert.equal(w.rooms.size,0);
});
test('te same punkty w telefonie i na serwerze',()=>{const src=require('fs').readFileSync(__dirname+'/balon.js','utf8');for(const[k,c]of Object.entries(CWICZENIA))assert.match(src,new RegExp(`${k}:\\{pkt:${c.pkt},`))});
