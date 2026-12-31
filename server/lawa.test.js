'use strict';
// Uruchom: node --test server/lawa.test.js
const test=require('node:test'),assert=require('node:assert');
const S=require('../site/lawa-silnik.js'),wait=ms=>new Promise(r=>setTimeout(r,ms));
test('drogi: z ziarna zawsze takie same, da się przejść, coraz dłuższe i nie proste jak kreska',()=>{
  for(const w in S.WIEK)for(const t of[0,1,2,3])for(let z=1;z<250;z++){const P=S.plansze(z,w,t);assert.equal(P.length,S.ILE);assert.deepEqual(P,S.plansze(z,w,t));
    for(const p of P){assert.equal(p.d.length,p.r);assert.ok(p.k<=5&&p.r<=8);p.d.forEach((c,i)=>{assert.ok(c>=0&&c<p.k);if(i)assert.ok(Math.abs(c-p.d[i-1])<=1)});assert.ok(new Set(p.d).size>1)}assert.ok(P[4].k*P[4].r>P[0].k*P[0].r)}});
test('skoki: tylko następny rząd i sąsiedni kamień, pomyłka topi kamień i zabiera gwiazdkę',()=>{
  const p={k:4,r:3,d:[1,2,1],typ:[]},b=new S.Bieg(p);assert.equal(b.skok(7),null);assert.equal(b.skok(-1),null);assert.equal(b.skok(1.5),null);assert.deepEqual(b.skok(3),{ok:false,w:0,c:3});assert.equal(b.skok(3),null,'zatopiony');assert.ok(b.skok(1).ok);assert.equal(b.skok(3),null,'za daleko');
  assert.equal(b.dom(),false);assert.equal(b.skok(2).meta,false);assert.equal(b.skok(1).meta,true);assert.ok(b.dom());assert.equal(b.gw,2);assert.equal(b.skok(1),null);assert.equal(b.zlapany(),false);
  const c=new S.Bieg(p);c.skok(1);assert.ok(c.zlapany());assert.equal(c.w,-1);assert.equal(c.gw,2);assert.deepEqual([0,1,2,3,9].map(S.gwiazdki),[3,2,2,1,1])});
test('lawa: na wyspie bezpiecznie, u najmłodszych nigdy nie dogania, u starszych szybsza',()=>{
  const ile=(w,rz)=>{let x=S.LAWA0,t=0;while(t<60&&x<rz-S.LAPIE){x=S.lawa(x,.02,rz,w);t+=.02}return t};for(const w in S.WIEK){let x=S.LAWA0;for(let i=0;i<9000;i++)x=S.lawa(x,.02,-1,w);assert.ok(x<=-1.5+1e-9,'czeka przy brzegu')}
  assert.ok(ile('maly',2)>=60);assert.ok(ile('sredni',2)<30);assert.ok(ile('duzy',2)<ile('sredni',2));assert.ok(ile('duzy',0)>1.8,'jest czas na drugi skok')});
test('trzy życia: każda pomyłka i każde złapanie zabiera jedno, bez żyć nie ma już ruchu',()=>{
  const p={k:4,r:3,d:[1,2,1],typ:[]},b=new S.Bieg(p);assert.equal(b.zy,S.ZYCIA);b.skok(3);assert.equal(b.zy,2);b.skok(3);assert.equal(b.zy,2,'zatopiony kamień nie zabiera życia drugi raz');b.skok(1);assert.equal(b.zy,2,'dobry skok nic nie kosztuje');assert.ok(b.zlapany());assert.equal(b.zy,1);assert.equal(b.strata,2);
  b.skok(0);assert.equal(b.zy,0);assert.ok(b.odpadl);assert.equal(b.skok(1),null);assert.equal(b.zlapany(),false);assert.equal(b.dom(),false);assert.equal(b.zy,0);const c=new S.Bieg(p,1);c.skok(3);assert.ok(c.odpadl,'sam: życia przechodzą na następną planszę')});
test('po każdej stracie lawa goni szybciej',()=>{
  const ile=(w,st)=>{let x=S.LAWA0,t=0;while(t<60&&x<2-S.LAPIE){x=S.lawa(x,.02,2,w,st);t+=.02}return t};for(const w of['sredni','duzy','dorosly']){const t=[0,1,2].map(st=>ile(w,st));assert.ok(t[1]<t[0]*.8&&t[2]<t[1]*.8,w+' '+t)}
  const poz=st=>{let x=S.LAWA0;for(let i=0;i<150;i++)x=S.lawa(x,.02,3,'maly',st);return x};assert.ok(poz(2)>poz(1)&&poz(1)>poz(0),'u najmłodszych też szybciej');let x=S.LAWA0;for(let i=0;i<9000;i++)x=S.lawa(x,.02,2,'maly',3);assert.ok(x<=2-.95+1e-9,'ale nigdy nie dogania')});
/* ---------- pokój ---------- */
const LAW=require('./lawa.js');
function setup(cfg){const w=LAW({send:(c,o)=>c.out.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').slice(0,14)||d},{odlicz:2,oklaski:10,tablica:15,ostatni:1e6,away:60,...cfg}),con=()=>({out:[],socket:{}}),last=(c,t)=>[...c.out].reverse().find(m=>m.t===t),room=c=>last(c,'law:room');
  const join=n=>{const cs=[];for(let i=0;i<n;i++){const c=con();cs.push(c);w.msg(c,{...(i?{t:'law:join',code:room(cs[0]).code}:{t:'law:create',wiek:'sredni'}),name:'G'+i,key:'k'+i,zw:'lis'})}return cs},R=c=>w.rooms.get(room(c).code),stan=async(c,s,nr)=>{for(let i=0;i<400;i++){const r=room(c);if(r.state===s&&(nr==null||r.nr===nr))return r;await wait(3)}throw Error('nie ma stanu '+s+' '+nr)};
  const przejdz=(c,r,zle=0)=>{const p=r.pl[r.wiek][r.nr],id=room(c).you,b=()=>r.players.find(q=>q.id===id).b;for(let k=0;k<zle;k++){const x=[...Array(p.k).keys()].find(q=>q!==p.d[0]&&!b().zle.has(q));w.msg(c,{t:'law:skok',nr:r.nr,w:0,c:x})}for(let i=0;i<p.r;i++)w.msg(c,{t:'law:skok',nr:r.nr,w:i,c:p.d[i]})};
  return{w,con,last,room,join,R,stan,przejdz}}
const pokazane=r=>{r.od-=1e5}; // pokaz drogi „minął”
test('pokój: ta sama droga, pięć wysp, miejsca i gwiazdki, wynik i rewanż',async()=>{
  const{w,last,room,join,R,stan,przejdz}=setup(),cs=join(3),[a,b,c]=cs;assert.equal(new Set(room(a).players.map(p=>p.zw)).size,3);w.msg(b,{t:'law:start'});assert.equal(room(a).state,'lobby');w.msg(b,{t:'law:opcje',wiek:'duzy'});assert.equal(room(a).wiek,'sredni');w.msg(a,{t:'law:opcje',wiek:'duzy'});assert.equal(room(c).wiek,'duzy');w.msg(a,{t:'law:start'});
  for(let nr=0;nr<S.ILE;nr++){await stan(a,'gra',nr);const r=R(a);assert.equal(new Set(cs.map(q=>room(q).ziarno)).size,1);w.msg(a,{t:'law:skok',nr,w:0,c:r.pl[r.wiek][nr].d[0]});assert.ok(last(a,'law:nie'),'za wcześnie, trwa pokaz');assert.equal(r.players[0].b.w,-1);pokazane(r);
    przejdz(b,r);r.od-=500;przejdz(a,r,1);r.od-=500;przejdz(c,r,2);await stan(a,'tablica',nr);const z=id=>room(a).players.find(p=>p.id===room(id).you).zysk;assert.deepEqual([z(b),z(a),z(c)],[6,4,3])}
  const k=await stan(a,'wynik');assert.deepEqual(k.wyn.map(q=>q.id),[b,a,c].map(q=>room(q).you));assert.deepEqual(k.wyn.map(q=>q.pkt),[30,20,15]);assert.deepEqual(k.wyn.map(q=>q.gw),[15,10,10]);assert.equal(k.wyn[0].rank,21);w.msg(a,{t:'law:start'});assert.equal(room(b).state,'gra');assert.equal(room(b).nr,0);assert.equal(room(b).players[0].pkt,0);cs.forEach(q=>w.msg(q,{t:'law:leave'}));assert.equal(w.rooms.size,0)});
test('oszukany albo spóźniony skok serwer odrzuca i podaje, gdzie stoi zwierzak; złapany wraca na wyspę',async()=>{
  const{w,last,room,join,R,stan}=setup(),cs=join(2),[a]=cs;w.msg(a,{t:'law:start'});await stan(a,'gra',0);const r=R(a),p=r.pl[r.wiek][0],me=r.players[0];pokazane(r);w.msg(a,{t:'law:skok',nr:0,w:2,c:p.d[2]});assert.equal(last(a,'law:nie').w,-1);w.msg(a,{t:'law:skok',nr:3,w:0,c:p.d[0]});assert.equal(me.b.w,-1);w.msg(a,{t:'law:skok',nr:0,w:0,c:p.d[0]});assert.equal(last(cs[1],'law:st').w,0);w.msg(a,{t:'law:skok',nr:0,w:0,c:p.d[0]});assert.equal(me.b.w,0);
  w.msg(a,{t:'law:zlap',nr:0});assert.equal(me.b.w,-1);assert.equal(me.b.bl,1);for(const zly of[{c:'x'},{c:null},{c:1e9},{c:.5}])w.msg(a,{t:'law:skok',nr:0,w:0,...zly});assert.equal(me.b.w,-1);cs.forEach(q=>w.msg(q,{t:'law:leave'}))});
test('kto nie zdąży, dostaje zero, a gra idzie dalej; powrót po zgubieniu sieci; wyjście innych nie blokuje',async()=>{
  const{w,con,room,join,R,stan,przejdz}=setup({ostatni:40}),cs=join(3),[a,b,c]=cs;w.msg(a,{t:'law:start'});await stan(a,'gra',0);let r=R(a);pokazane(r);przejdz(b,r);await stan(a,'tablica',0);assert.equal(room(a).players.find(p=>p.id===room(a).you).zysk,0);await stan(a,'gra',1);r=R(a);
  const kod=room(a).code,ja=room(b).you;w.leave(b);assert.equal(room(a).players.find(p=>p.id===ja).on,false);const b2=con();w.msg(b2,{t:'law:join',code:kod,key:'k1',name:'G1'});assert.equal(room(b2).you,ja);assert.equal(room(b2).nr,1);const d=con();w.msg(d,{t:'law:join',code:kod,key:'nowy',name:'X'});assert.match(d.out.at(-1).msg,/trwa/);
  w.msg(a,{t:'law:leave'});w.msg(c,{t:'law:leave'});assert.equal(room(b2).host,ja);pokazane(r);przejdz(b2,r);await stan(b2,'tablica',1);w.msg(b2,{t:'law:leave'});assert.equal(w.rooms.size,0)});
test('pokój: po trzeciej pomyłce gracz odpada z tej planszy, nie blokuje innych, a na następnej ma znów trzy życia',async()=>{
  const{w,last,room,join,R,stan,przejdz}=setup(),cs=join(2),[a,b]=cs;w.msg(a,{t:'law:opcje',wiek:'duzy'});w.msg(a,{t:'law:start'});await stan(a,'gra',0);const r=R(a),me=r.players[0];r.pl.duzy[0]={k:5,r:3,d:[0,1,0],typ:r.pl.duzy[0].typ};r.players.forEach(q=>{q.b=new S.Bieg(r.pl.duzy[0])});pokazane(r);
  for(const c of[1,2,3])w.msg(a,{t:'law:skok',nr:0,w:0,c});assert.equal(me.b.zy,0);assert.equal(last(b,'law:st').zy,0);w.msg(a,{t:'law:skok',nr:0,w:0,c:0});assert.equal(me.b.w,-1,'bez żyć nie skacze');assert.equal(r.state,'gra','drugi gracz gra dalej');
  przejdz(b,r);await stan(a,'tablica',0);assert.equal(room(a).players[0].zysk,0);assert.equal(room(a).players[1].zysk,6);await stan(a,'gra',1);assert.equal(room(a).players[0].zy,3);
  pokazane(r);for(const q of cs)for(let i=0;i<3;i++){const g=r.players.find(p=>p.c===q);w.msg(q,{t:'law:zlap',nr:1});assert.equal(g.b.zy,2-i)}await stan(a,'tablica',1);cs.forEach(q=>w.msg(q,{t:'law:leave'}))});
test('złe wiadomości nie psują pokoju',()=>{const{w,con,join,room}=setup(),cs=join(6),x=con();w.msg(x,{t:'law:join',code:room(cs[0]).code});assert.match(x.out.at(-1).msg,/pełny/);w.msg(x,{t:'law:join',code:'ZZZZ'});assert.equal(x.out.at(-1).brak,1);for(const m of[{t:'law:skok'},{t:'law:opcje',wiek:'__proto__'},{t:'law:zw',zw:'smok'},{t:'law:nic'}])w.msg(cs[0],m);assert.equal(room(cs[0]).wiek,'sredni');assert.equal(w.sockets().length,6);w.msg(x,{t:'law:start'})});
