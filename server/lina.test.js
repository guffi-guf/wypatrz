'use strict';
// Uruchom: node --test server/lina.test.js
const test=require('node:test'),assert=require('node:assert/strict'),{setTimeout:cz}=require('node:timers/promises');
const E=require('../site/lina-silnik.js'),W=require('./wiek.js'),P=require('../site/labirynt-pytania.js');
function stol(n,cfg,lata){
  const S=require('./lina.js')({send:(c,o)=>c.od.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').trim().slice(0,14)||d},{odlicz:0,przerwa:12,wynik:12,away:100,...cfg});
  const C=[...Array(n)].map((_,i)=>({od:[],nr:i,socket:{},gr:lata?W.grupa(lata[i]):''})),ost=(c,t)=>c.od.filter(m=>m.t===t).at(-1),r=c=>ost(c,'lin:room');
  C.forEach((c,i)=>S.msg(c,i?{t:'lin:join',code:r(C[0]).code,name:'G'+i,key:'k'+i}:{t:'lin:create',name:'G0',key:'k0',wiek:'maly'}));
  const R=()=>[...S.rooms.values()][0],id=c=>r(c).you;
  return{S,C,ost,r,R,id,start:()=>S.msg(C[0],{t:'lin:start'}),odp:(c,ok)=>{const q=R().m,b=q.B[id(c)],p=q.pytanie(b.n,b.id);b.wolny=0;S.msg(c,{t:'lin:odp',n:b.n,i:ok?p.dobra:(p.dobra+1)%p.opcje.length,d:1e9})},koniec:()=>S.rooms.forEach(q=>{clearTimeout(q.timer);q.players.forEach(p=>clearTimeout(p.t))})}}
const M=(g,o)=>{const m=E.mecz({ziarno:77,wiek:'maly',gracze:g,...o});m.start();return m},odp=(m,id,ok,t)=>{const b=m.B[id],p=m.pytanie(b.n,id);return m.odpowiedz(id,b.n,ok?p.dobra:(p.dobra+1)%p.opcje.length,t)};
test('dobra odpowiedź ciągnie na swoją stronę, zła nie ciągnie i trzeba odczekać',()=>{
  const m=M([{id:'a',dr:0,w:''},{id:'b',dr:1,w:''}]);assert.ok(odp(m,'a',true,1000).pos<0);const p=m.pos;assert.equal(odp(m,'b',false,1200).pos,p);assert.equal(odp(m,'b',true,2000),null,'jeszcze się ślizga');assert.ok(odp(m,'b',true,1200+E.POSL).pos>p);
  assert.equal(m.odpowiedz('a',5,0,9000),null,'pytanie nie po kolei');assert.equal(m.odpowiedz('a',1,7,9000),null);assert.equal(m.odpowiedz('x',0,0,9000),null)});
test('trzy na jeden to dalej równa gra, a wyjście osoby wyrównuje siły',()=>{
  const m=M([{id:'a',dr:0,w:''},{id:'b',dr:0,w:''},{id:'c',dr:0,w:''},{id:'d',dr:1,w:''}]);for(const i of'abc')odp(m,i,true,1000);const s=-m.pos;m.pos=0;odp(m,'d',true,1000);assert.ok(Math.abs(s-m.pos)<1e-9);m.pos=0;m.wyszedl('b');m.wyszedl('c');m.B.a.seria=0;odp(m,'a',true,2000);const q=-m.pos;assert.ok(q>s*.8&&q<s*1.25);assert.equal(odp(m,'b',true,9000),null)});
test('runda kończy się na środku kałuży albo po czasie, mecz po dwóch wygranych',()=>{
  const m=M([{id:'a',dr:0,w:''},{id:'b',dr:1,w:''}]);let t=1000;while(m.gra){odp(m,'a',true,t);t+=600}assert.equal(m.pos,-1);assert.deepEqual(m.wyg,[1,0]);assert.equal(m.ost,0);assert.equal(m.koniec,null);assert.equal(odp(m,'a',true,t+9999),null,'po rundzie nie ciągnie');
  m.start();assert.equal(m.pos,0);assert.equal(m.runda,2);odp(m,'b',true,1000);m.tik(E.CZAS+5);assert.deepEqual(m.wyg,[1,1]);m.start();m.tik(E.CZAS+5);assert.ok(m.gra,'przy równej linie czekamy na następną odpowiedź');odp(m,'a',true,E.CZAS+900);assert.equal(m.koniec,0);assert.equal(m.punkty('b'),1);assert.equal(m.punkty('a'),5+Math.min(15,m.B.a.ok))});
test('komputer: mocniejsza drużyna wygrywa z nieruchomym graczem szybciej i sam kończy rundę',()=>{
  const ile=poz=>{let s=0;for(let z=1;z<=30;z++){const m=E.mecz({ziarno:z*7919,wiek:'maly',gracze:[{id:'a',dr:0},{id:'k',dr:1,bot:true,poz}]});m.start();let t=0;while(m.gra&&t<90000){t+=100;m.tik(t)}assert.equal(m.ost,1);s+=t}return s/30};assert.ok(ile(3)<ile(.3))});
test('dzieci w tym samym wieku mają te same pytania, a rodzic trudniejsze',()=>{
  const m=E.mecz({ziarno:5,wiek:'maly',gracze:[{id:'a',dr:0,w:'maly'},{id:'b',dr:1,w:'maly'},{id:'t',dr:1,w:'dorosly'},{id:'x',dr:0,w:''}]});for(let n=0;n<12;n++){assert.deepEqual(m.pytanie(n,'a'),m.pytanie(n,'b'));assert.deepEqual(m.pytanie(n,'a'),m.pytanie(n,'x'));assert.ok(P.WIEK.dorosly.t.includes(m.pytanie(n,'t').temat))}
  const q=E.mecz({ziarno:5,wiek:'maly',gracze:[{id:'t',dr:1,w:'dorosly'}]});for(const n of[9,3,0])assert.deepEqual(q.pytanie(n,'t'),m.pytanie(n,'t'),'telefon i serwer losują to samo')});
test('cały mecz na trzech telefonach: drużyny, rundy, wynik, punkty i następny mecz',async()=>{
  const s=stol(3);assert.deepEqual(s.r(s.C[0]).players.map(p=>p.dr),[0,1,0]);assert.equal(new Set(s.r(s.C[0]).players.map(p=>p.zw)).size,3);s.start();assert.equal(s.r(s.C[0]).state,'gra');
  for(let k=1;k<=2;k++){assert.equal(s.r(s.C[0]).runda,k);let n=0;while(s.R().m&&s.R().m.gra&&n++<40)s.odp(s.C[1],true);assert.equal(s.ost(s.C[2],'lin:zd').e.pos,1);assert.equal(s.r(s.C[0]).gra,false);assert.deepEqual(s.r(s.C[0]).wyg,[0,k]);await cz(25)}
  const w=s.r(s.C[0]);assert.equal(w.state,'wynik');assert.equal(w.wyn.dr,1);const ja=w.wyn.lista.find(q=>q.id===s.id(s.C[1]));assert.equal(ja.pkt,5+Math.min(15,ja.ok));assert.equal(w.wyn.lista.find(q=>q.id===s.id(s.C[0])).pkt,0);
  s.S.msg(s.C[1],{t:'lin:lobby'});assert.equal(s.r(s.C[0]).state,'wynik');s.S.msg(s.C[0],{t:'lin:lobby'});s.start();assert.equal(s.r(s.C[0]).state,'gra');assert.deepEqual(s.r(s.C[0]).wyg,[0,0]);s.koniec()});
test('pokój: zmiana drużyny i zwierzaka, pusta drużyna, wejście w trakcie, zerwane połączenie, zostaje jedna drużyna',async()=>{
  const s=stol(2);s.S.msg(s.C[1],{t:'lin:dr'});assert.deepEqual(s.r(s.C[0]).players.map(p=>p.dr),[0,0]);const z=s.r(s.C[0]).players[1].zw;s.S.msg(s.C[1],{t:'lin:zw'});const z2=s.r(s.C[0]).players[1].zw;assert.notEqual(z,z2);assert.notEqual(z2,s.r(s.C[0]).players[0].zw);
  s.S.msg(s.C[1],{t:'lin:start'});assert.equal(s.r(s.C[0]).state,'lobby');s.start();assert.deepEqual(s.r(s.C[0]).sklad.map(p=>p.dr).sort(),[0,1]);const x={od:[],socket:{}};s.S.msg(x,{t:'lin:join',code:s.r(s.C[0]).code,key:'z'});assert.match(s.ost(x,'lin:err').msg,/trwa/);
  s.odp(s.C[1],true);s.S.leave(s.C[1]);const n={od:[],socket:{}};s.S.msg(n,{t:'lin:join',code:s.r(s.C[0]).code,key:'k1'});assert.equal(s.ost(n,'lin:room').n[s.ost(n,'lin:room').you],1);assert.ok(s.ost(n,'lin:room').pos!==0);s.S.leave(n,true);assert.ok(s.ost(s.C[0],'lin:koniec'));assert.equal(s.r(s.C[0]).state,'lobby');
  for(const m of[{t:'lin:odp',n:0,i:0,d:5},{t:'lin:wiek',wiek:'x'},{t:'lin:xx'}])s.S.msg(s.C[0],m);s.koniec();
  const q=stol(6);assert.deepEqual([0,1].map(d=>q.r(q.C[0]).players.filter(p=>p.dr===d).length),[3,3]);q.S.msg(q.C[0],{t:'lin:dr'});assert.equal(q.r(q.C[0]).players[0].dr,0,'najwyżej trzy osoby w drużynie');q.koniec()});
test('każdy na swoim poziomie, a wyrównanie można wyłączyć',()=>{
  const s=stol(2,{},[4,35]);s.start();assert.deepEqual(s.r(s.C[0]).sklad.map(q=>q.w),['maly','dorosly']);assert.ok(!JSON.stringify(s.r(s.C[0])).includes('"lat"'));s.koniec();const q=stol(2,{},[4,35]);q.S.wiek(q.C[0],{t:'rowno',on:false});q.start();assert.deepEqual(q.r(q.C[0]).sklad.map(x=>x.w),['','']);q.koniec()});
