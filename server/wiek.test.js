'use strict';
// Uruchom: node --test server/wiek.test.js
const test=require('node:test'),assert=require('node:assert');
const W=require('./wiek.js'),czekaj=ms=>new Promise(o=>setTimeout(o,ms));
function pokoj(modul,skrot,cfg,opcje){ // czterolatek zakłada pokój, rodzic dołącza
  const clean=(s,d)=>String(s||'').trim()||d,M=require(modul)({send:(c,o)=>c.l.push(JSON.parse(JSON.stringify(o))),clean},cfg);
  const cl=(lat,n)=>{const c={id:n,l:[],gr:W.grupa(lat),socket:{write(){},destroyed:false},room:null};return c},a=cl(4,'aa'),b=cl(35,'bb');
  const kod=()=>[...M.rooms.keys()][0],last=(c,t)=>c.l.filter(m=>m.t===t).pop();
  M.msg(a,{t:skrot+':create',name:'Ola',key:'a'.repeat(32),...opcje});M.msg(b,{t:skrot+':join',code:kod(),name:'Tata',key:'b'.repeat(32)});
  return{M,a,b,r:M.rooms.get(kod()),last};
}
test('grupy wieku i różnice',()=>{
  assert.deepEqual([0,3,5,6,7,8,12,13,18,70,'4',null,999].map(W.grupa),['','maly','maly','sredni','sredni','duzy','duzy','dorosly','dorosly','dorosly','','','']);
  const r={players:[{gr:'maly'},{gr:'duzy'},{gr:''},{gr:'dorosly'}]};assert.deepEqual(r.players.map(p=>W.starszy(r,p)),[0,2,0,3]);assert.deepEqual(r.players.map(p=>W.mlodszy(r,p)),[3,1,0,0]);r.rowno=false;assert.deepEqual(r.players.map(p=>W.gr(r,p)),['','','','']);
});
test('zmiana wieku i przełącznik: tylko w poczekalni, przełącza tylko gospodarz',()=>{
  const{M,a,b,r,last}=pokoj('./kroliki.js','kro',{});let z=last(a,'kro:room');assert.deepEqual(z.players.map(p=>p.poz),['maluch','mistrz']);assert.equal(z.rowno,true);assert.ok(!JSON.stringify(z).includes('"lat"'),'inni nie widzą lat');
  M.wiek(b,{t:'rowno',on:false});assert.equal(last(a,'kro:room').rowno,true,'gość nie przełączy');M.wiek(a,{t:'rowno',on:false});z=last(b,'kro:room');assert.equal(z.rowno,false);assert.deepEqual(z.players.map(p=>p.poz),['latwy','latwy']);
  M.wiek(a,{t:'rowno',on:true});b.gr=W.grupa(9);M.wiek(b,{t:'lat',lat:9});assert.deepEqual(last(a,'kro:room').players.map(p=>p.gr),['maly','duzy']);
  M.msg(a,{t:'kro:start'});b.gr=W.grupa(4);M.wiek(b,{t:'lat',lat:4});assert.equal(r.players[1].gr,'duzy','w trakcie gry poziom się nie zmienia');clearTimeout(r.timer);
});
test('króliki i wieża: punkty młodszego liczą się więcej, remis zostaje remisem',async()=>{
  {const{M,a,b,r,last}=pokoj('./kroliki.js','kro',{count:5,czas:60,grace:5,sek:1});M.msg(a,{t:'kro:start'});await czekaj(25);M.msg(a,{t:'kro:pkt',pkt:10});M.msg(b,{t:'kro:pkt',pkt:14});await czekaj(90);const k=last(a,'kro:end').rank;assert.deepEqual(k.map(p=>[p.name,p.pkt,p.w,p.m]),[['Ola',10,15,1],['Tata',14,14,2]]);r.players.forEach(p=>clearTimeout(p.t))}
  {const{M,a,b,last}=pokoj('./wieza.js','wie',{count:5,grace:5,tempo:.01},{secs:60});M.msg(a,{t:'wie:start'});await czekaj(30);M.msg(a,{t:'wie:h',h:10});M.msg(b,{t:'wie:h',h:16});const l=last(a,'wie:h');assert.equal(l.b,16);const r=[...M.rooms.values()][0];clearTimeout(r.timer);assert.equal(last(a,'wie:room').players[0].mn,1.6)}
});
test('tratwa, lawa i wyścig: każdy ma swoje zadania, a zwykły pokój bez wieku działa jak dotąd',async()=>{
  {const{M,a,r,last}=pokoj('./tratwa.js','tra',{count:5});assert.deepEqual(last(a,'tra:room').players.map(p=>p.poz),['latwy','mistrz']);clearTimeout(r.timer)}
  {const{M,a,b,r,last}=pokoj('./lawa.js','law',{odlicz:0});M.msg(a,{t:'law:start'});assert.deepEqual(r.players.map(p=>p.b.p.r),[3,6]);assert.deepEqual(last(b,'law:room').players.map(p=>p.wiek),['maly','dorosly']);
    const S=require('../site/lawa-silnik.js');r.od=Date.now()-S.czasPokazu(r.players[0].b.p,'maly')-10;M.msg(a,{t:'law:skok',nr:0,w:0,c:r.players[0].b.p.d[0]});assert.equal(r.players[0].b.w,0,'skacze po swojej drodze');clearTimeout(r.timer)}
  {const{M,a,b,r}=pokoj('./wyscig.js','wys',{odlicz:0});M.msg(a,{t:'wys:start'});const P=require('../site/labirynt-pytania.js'),[x,y]=r.players;for(let n=0;n<12;n++){assert.ok(P.WIEK.maly.t.includes(r.m.pytanie(n,x.id).temat));assert.ok(P.WIEK.dorosly.t.includes(r.m.pytanie(n,y.id).temat))}
    // telefon liczy te same pytania co serwer
    const S=require('../site/wyscig-silnik.js'),t=S.mecz({ziarno:r.ziarno,wiek:r.wiek,temat:r.temat,gracze:r.tor,obce:true});for(const q of[y,x])for(let n=0;n<30;n++)assert.deepEqual(t.pytanie(n,q.id),r.m.pytanie(n,q.id));clearTimeout(r.timer)}
  {const{M,a,b,r}=pokoj('./wyscig.js','wys',{odlicz:0});M.wiek(a,{t:'rowno',on:false});M.msg(a,{t:'wys:start'});assert.deepEqual(r.m.pytanie(3,r.players[0].id),r.m.pytanie(3,r.players[1].id));clearTimeout(r.timer)}
});
test('quiz: maluch ma łatwe pytanie i dwie odpowiedzi, rodzic trudne i trzy; każdy odpowiada na swoje',async()=>{
  const{M,a,b,r,last}=pokoj('./quiz.js','quiz',{},{n:3}),PP=require('./quiz-poziomy.js'),D=require('./quizdata.js');M.msg(a,{t:'quiz:start'});await czekaj(1300);const x=last(a,'quiz:q'),y=last(b,'quiz:q');
  assert.equal(x.a.length,2);assert.equal(y.a.length,3);assert.ok(PP.LATWE.includes(x.id-1));assert.ok(PP.TRUDNE.includes(y.id-1)||PP.DOROSLI.some(d=>d[0]===y.q));
  const dobra=q=>q.a.indexOf((D.find(d=>d[0]===q.q)||PP.DOROSLI.find(d=>d[0]===q.q))[1]);M.msg(a,{t:'quiz:ans',k:2});assert.equal(r.picks.aa,undefined,'trzeciej odpowiedzi nie ma');M.msg(b,{t:'quiz:ans',k:dobra(y)});M.msg(a,{t:'quiz:ans',k:dobra(x)});
  const w=last(a,'quiz:reveal'),v=last(b,'quiz:reveal');assert.deepEqual([w.good,v.good],[dobra(x),dobra(y)]);assert.deepEqual(w.gained,{aa:1,bb:2});assert.deepEqual(Object.keys(w.picks),['aa'],'cudze odpowiedzi na inne pytanie nie są pokazywane');clearTimeout(r.gt);clearTimeout(r.tt);
});
test('przewodnik: labirynt dla prowadzącego, pytania dla wieku przewodnika',async()=>{
  const S=require('../site/labirynt-silnik.js'),P=require('../site/labirynt-pytania.js'),{M,a,b,r,last}=pokoj('./labirynt.js','lab',{rola:5,dom:5},{wiek:'sredni',temat:'litery'});let z=last(a,'lab:room');assert.deepEqual(z.players.map(p=>p.gr),['maly','dorosly']);assert.ok(!JSON.stringify(z).includes('"lat"'));
  M.msg(a,{t:'lab:start'});await czekaj(30);const poz=[];for(let i=0;i<2;i++){z=last(a,'lab:room');assert.equal(z.osob,true);const kto=z.players.find(p=>p.id===z.kto),inny=z.players.find(p=>p.id!==z.kto);poz.push(kto.gr);assert.equal(z.poz,kto.gr);const m=S.uloz({ziarno:z.ziarno,wiek:z.poz,wiekP:inny.gr,temat:'mix',osob:true,byly:[]});assert.deepEqual(m.droga,r.m.droga);assert.deepEqual(m.pyt.map(q=>q.drogi.map(d=>d.dobra)),r.m.pyt.map(q=>q.drogi.map(d=>d.dobra)));assert.ok(m.pyt.every(q=>P.WIEK[inny.gr].t.includes(q.temat)));const pr=kto.name==='Ola'?a:b;for(const c of m.droga.slice(1))M.msg(pr,{t:'lab:krok',c});await czekaj(40)}
  assert.deepEqual(poz.sort(),['dorosly','maly']);assert.equal(last(a,'lab:room').state,'wynik');
  M.wiek(b,{t:'rowno',on:false});assert.equal(r.rowno,undefined,'gość nie przełączy');M.wiek(a,{t:'rowno',on:false});M.msg(a,{t:'lab:start'});z=last(b,'lab:room');assert.equal(z.osob,false);assert.equal(z.poz,'sredni');assert.ok(r.m.pyt.every(q=>q.temat==='litery'));clearTimeout(r.timer);
});
test('pary: młodszy po pomyłce próbuje jeszcze raz, rodzic nie',async()=>{
  const{M,a,b,r,last}=pokoj('./memo.js','memo');M.msg(a,{t:'memo:start'});const zle=()=>{const c=r.players[r.turn],i=r.cards.findIndex((_,k)=>!r.gone.has(k)),j=r.cards.findIndex((v,k)=>v!==r.cards[i]&&!r.gone.has(k));M.msg(c,{t:'memo:flip',i});M.msg(c,{t:'memo:flip',i:j});return c};
  if(r.players[r.turn]!==a){zle();await czekaj(1400)}assert.equal(r.players[r.turn],a);assert.equal(last(a,'memo:turn').proby,3);for(const n of[2,1]){zle();await czekaj(1400);assert.equal(r.players[r.turn],a);assert.equal(last(b,'memo:turn').proby,n)}zle();await czekaj(1400);assert.equal(r.players[r.turn],b);assert.equal(last(b,'memo:turn').proby,1);clearTimeout(r.timer);clearTimeout(r.tt);
});
test('kalambury: maluch wybiera z czterech różnych obrazków, rodzic z dwunastu podobnych',()=>{
  const{M,a,b,r,last}=pokoj('./kalambury.js','kal',{pick:1e6,draw:1e6},{guess:'pisanie',laps:1}),K=require('./kalambury-hasla.js');
  const c={id:'cc',l:[],gr:'maly',socket:{write(){}}};M.msg(c,{t:'kal:join',code:r.code,name:'Staś',key:'c'.repeat(32)});M.msg(a,{t:'kal:start'});const rys=[a,b,c].find(q=>q.kp.id===r.drawer);M.msg(rys,{t:'kal:pick',k:0});
  for(const q of[a,b,c].filter(q=>q!==rys)){const v=last(q,'kal:phase');if(q===b){assert.ok(!v.opts&&v.mask,'dorosły pisze hasło')}else{assert.equal(v.opts.length,4);assert.ok(v.opts.some(o=>o.w===r.word[0]));const pod=new Set(r.word[3]);assert.ok(!v.opts.some(o=>pod.has(o.w)),'bez bardzo podobnych')}}M.stop();
  const d=pokoj('./kalambury.js','kal',{pick:1e6,draw:1e6},{guess:'obrazki',laps:1});d.M.msg(d.a,{t:'kal:start'});const ry=[d.a,d.b].find(q=>q.kp.id===d.r.drawer),zg=ry===d.a?d.b:d.a;d.M.msg(ry,{t:'kal:pick',k:0});assert.equal(d.last(zg,'kal:phase').opts.length,zg===d.a?4:12);const v=d.last(zg,'kal:phase');d.M.msg(zg,{t:'kal:guess',k:v.opts.findIndex(o=>o.w===d.r.word[0])});assert.ok(d.r.done.includes(zg.kp.id));d.M.stop();
});
test('bomba: paletka i czas reakcji zależą od wieku',()=>{
  const S=require('../site/bomba-silnik.js');let t=0;const z=[],g=S.silnik({gracze:[{id:'a',wiek:'maly'},{id:'b',wiek:'dorosly'}],tryb:'latwy',bonusy:false,teraz:()=>t,los:()=>.5,emit:l=>z.push(...l)});g.start();
  assert.equal(g.szer(g.gracz('a'),0),S.WGR.maly.szer);assert.equal(g.szer(g.gracz('b'),0),S.WGR.dorosly.szer);const czas={a:[],b:[]};for(;t<60000&&!g.koniec;t+=20){g.krok();for(const e of z.splice(0))if(e.z==='dol'){czas[e.kto].push(e.t1-e.t0);const q=g.gracz(e.kto);q.x=S.zloz(e.xr);g.paletka(e.kto,S.zloz(e.xr))}}
  assert.ok(czas.a.length>3&&czas.b.length>3);assert.ok(Math.min(...czas.a)>Math.max(...czas.b),'maluch ma zawsze więcej czasu');
});
