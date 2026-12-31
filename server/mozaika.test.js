'use strict';
// Uruchom: node --test server/mozaika.test.js
const test=require('node:test'),assert=require('node:assert');
const MOZ=require('./mozaika.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const DRUGI={p:'l',l:'p',g:'d',d:'g'};
function setup(cfg){
  const w=MOZ({send:(c,o)=>c.out.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').slice(0,14)||d},{lad:30,podglad:10,limit:4000,brawo:20,away:80,zapas:15,zle:10,razem:200,razemZle:60,kara:10,pomocCo:20,sek:1000,...cfg});
  const con=()=>({out:[],socket:{}}),last=(c,t)=>[...c.out].reverse().find(m=>m.t===t),room=c=>last(c,'moz:room');
  const join=(n,ek=[])=>{const cs=[];for(let i=0;i<n;i++){const c=con();cs.push(c);const e=ek[i]||[384,700];w.msg(c,{...(i?{t:'moz:join',code:room(cs[0]).code}:{t:'moz:create'}),name:'G'+i,key:'k'+i,w:e[0],h:e[1]})}return cs};
  const gra=async(cs,nr)=>{for(let i=0;i<200;i++){const r=room(cs[0]);if(r.nr===nr&&r.state==='laduje')cs.forEach(c=>w.msg(c,{t:'moz:mam',nr}));if(r.nr===nr&&r.state==='gra')return r;await wait(3)}throw Error('obrazek '+nr+' się nie zaczął')};
  const kto=(cs,poz)=>cs.find(c=>{const r=room(c);return r.players.find(p=>p.id===r.you).poz===poz});
  const para=(cs,a,ba,b,bb)=>{w.msg(kto(cs,a),{t:'moz:dot',bok:ba});w.msg(kto(cs,b),{t:'moz:dot',bok:bb});w.msg(kto(cs,a),{t:'moz:pusc',bok:ba});w.msg(kto(cs,b),{t:'moz:pusc',bok:bb})};
  const uloz=cs=>{const[k,r]=room(cs[0]).siatka;for(let i=0;i<k*r;i++){if(i%k<k-1)para(cs,i,'p',i+1,'l');if(i%k===0&&i+k<k*r)para(cs,i,'d',i+k,'g')}};
  return{w,con,last,room,join,gra,kto,para,uloz};
}
for(const n of[2,3,4,5,6])test(n+' telefonów: podział, łączenie i trzy obrazki do końca',async()=>{
  const{w,last,room,join,gra,uloz}=setup(),cs=join(n,[[384,700],[412,660]]);w.msg(cs[1],{t:'moz:start',ile:23});assert.equal(room(cs[0]).state,'lobby','startuje tylko gospodarz');w.msg(cs[0],{t:'moz:start',ile:23});
  const r=room(cs[0]);assert.deepEqual(r.siatka,{2:[2,1],3:[3,1],4:[2,2],5:[5,1],6:[3,2]}[n]);assert.deepEqual(r.players.map(p=>p.poz).sort(),[...Array(n).keys()],'każdy ma inny kawałek');assert.deepEqual([r.W,r.H],n===1?[384,700]:[384,660],'rozmiar najmniejszego ekranu');assert.equal(new Set(r.obr).size,3);assert.ok(r.obr.every(o=>o>=0&&o<23));
  for(let nr=0;nr<3;nr++){await gra(cs,nr);uloz(cs);const b=room(cs[n-1]);assert.equal(b.state,'brawo');assert.equal(b.gw.length,nr+1);assert.equal(b.gw[nr],3)}
  await wait(30);const e=last(cs[0],'moz:end');assert.deepEqual([e.gw,e.aborted,e.czasy.length],[[3,3,3],false,3]);assert.equal(room(cs[0]).state,'lobby');w.msg(cs[0],{t:'moz:start',ile:23});assert.equal(room(cs[1]).state,'laduje','rewanż');
});
test('zła para trzęsie tylko tymi dwoma telefonami, a do góry nogami nie pasuje',async()=>{
  const{w,last,room,join,gra,kto,para}=setup(),cs=join(4);w.msg(cs[0],{t:'moz:start',ile:9});await gra(cs,0);para(cs,0,'l',1,'p');await wait(20);assert.deepEqual([last(kto(cs,0),'moz:zle').bok,last(kto(cs,1),'moz:zle').bok],['l','p']);assert.equal(last(kto(cs,2),'moz:zle'),undefined);
  para(cs,0,'p',1,'p');await wait(20);assert.equal(last(kto(cs,0),'moz:zle').bok,'p');assert.equal(last(cs[0],'moz:lacz'),undefined);para(cs,0,'p',3,'l');await wait(20);assert.equal(last(cs[0],'moz:lacz'),undefined);para(cs,0,'p',1,'l');const l=last(cs[2],'moz:lacz');assert.deepEqual([l.ab,l.bb].sort(),['l','p']);assert.deepEqual(room(cs[0]).moje,[]);
});
test('dwie pary naraz się nie mylą, a samotna kropka nic nie robi',async()=>{
  const{w,last,join,gra,kto}=setup(),cs=join(4);w.msg(cs[0],{t:'moz:start',ile:9});await gra(cs,0);const n=b=>cs[0].out.filter(m=>m.t===b).length;for(const[i,b]of[[0,'p'],[2,'p'],[1,'l'],[3,'l']])w.msg(kto(cs,i),{t:'moz:dot',bok:b});await wait(20);assert.equal(n('moz:lacz'),2);cs.forEach(c=>assert.equal(last(c,'moz:zle'),undefined));
  w.msg(kto(cs,0),{t:'moz:dot',bok:'g'});await wait(25);cs.forEach(c=>assert.equal(last(c,'moz:zle'),undefined));w.msg(kto(cs,0),{t:'moz:dot',bok:'x'});w.msg(kto(cs,0),{t:'moz:dot',bok:'constructor'});
  w.msg(kto(cs,0),{t:'moz:dot',bok:'d'});w.msg(kto(cs,0),{t:'moz:pusc',bok:'d'});await wait(30);w.msg(kto(cs,2),{t:'moz:dot',bok:'g'});assert.equal(n('moz:lacz'),2,'palec dawno puszczony');
});
test('podpowiedź dolicza czas i nie da się jej klikać w kółko',async()=>{const{w,last,join,gra,uloz,room}=setup({kara:30000}),cs=join(2);w.msg(cs[0],{t:'moz:start',ile:9});await gra(cs,0);w.msg(cs[1],{t:'moz:pomoc'});w.msg(cs[1],{t:'moz:pomoc'});assert.equal(last(cs[0],'moz:pomoc').kara,30000);uloz(cs);assert.equal(room(cs[0]).gw[0],2)});
test('ktoś wychodzi: pozostali układają od nowa w mniejszej siatce',async()=>{
  const{w,last,join,gra,room}=setup(),cs=join(3);w.msg(cs[0],{t:'moz:start',ile:9});await gra(cs,0);w.msg(cs[0],{t:'moz:leave'});const r=room(cs[1]);assert.deepEqual([r.state,r.siatka,r.nr,r.players.length],['laduje',[2,1],0,2]);assert.match(last(cs[1],'moz:info').msg,/G0/);assert.equal(r.host,room(cs[1]).you);w.msg(cs[2],{t:'moz:leave'});assert.ok(last(cs[1],'moz:end').aborted);
});
test('zgubiona sieć: kawałek czeka na powrót telefonu',async()=>{
  const{w,con,join,gra,room,para,kto}=setup(),cs=join(2);w.msg(cs[0],{t:'moz:start',ile:9});await gra(cs,0);const poz=room(cs[1]).players[1].poz,kod=room(cs[0]).code;w.leave(cs[1]);assert.equal(room(cs[0]).state,'gra');const n=con();w.msg(n,{t:'moz:join',code:kod,key:'k1'});assert.equal(room(n).players[1].poz,poz);const x=[cs[0],n];para(x,0,'p',1,'l');assert.equal(room(n).state,'brawo');
});
test('pominięcie obrazka, limit czasu, komplet i pusty pokój',async()=>{
  const{w,con,last,join,gra,room}=setup({limit:40}),cs=join(6),x=con();w.msg(x,{t:'moz:join',code:room(cs[0]).code,key:'x'});assert.match(last(x,'moz:err').msg,/pełny/);w.msg(cs[0],{t:'moz:start',ile:9});await gra(cs,0);w.msg(cs[3],{t:'moz:pomin'});assert.equal(room(cs[0]).state,'gra');w.msg(cs[0],{t:'moz:pomin'});assert.deepEqual([room(cs[1]).state,room(cs[1]).gw],['brawo',[0]]);
  await gra(cs,1);await wait(50);assert.deepEqual(room(cs[1]).gw,[0,0]);w.msg(x,{t:'moz:czas',c:5});assert.equal(last(x,'moz:czas').c,5);cs.forEach(c=>w.msg(c,{t:'moz:leave'}));assert.equal(w.rooms.size,0);
});
test('zamknięcie karty w Mozaice nie rusza pozostałych gier (każda ma swoją nazwę pokoju w połączeniu)',()=>{
  const H={send:(c,o)=>{if(c.socket.destroyed)return;c.out.push(o)},clean:s=>String(s||'')},gry=['memo','quiz','kalambury','wieza','tratwa','kroliki','mozaika','misiek','balon'].map(n=>require(`./${n}.js`)(H)),moz=gry[6],con=()=>({out:[],socket:{}}),a=con(),b=con();
  moz.msg(a,{t:'moz:create',key:'a'});moz.msg(b,{t:'moz:join',code:a.out.at(-1).code,key:'b'});assert.doesNotThrow(()=>gry.forEach(g=>g.leave(b)));assert.equal(a.out.at(-1).players.filter(p=>p.on).length,1);moz.leave(a,true);b.out.length=0;moz.rooms.clear();
});
