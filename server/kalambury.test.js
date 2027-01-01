'use strict';
// Uruchom: node --test server/kalambury.test.js
const test=require('node:test'),assert=require('node:assert');
const fs=require('fs'),path=require('path');
const KAL=require('./kalambury.js'),WORDS=require('./kalambury-hasla.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const FAST={pick:80,draw:400,hint:150,show:50,lock:60,away:60,empty:120,gone:5000};
function setup(cfg){
  const k=KAL({send:(c,o)=>c.out.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').slice(0,14)||d},{...FAST,...cfg});
  const con=()=>({id:'x',out:[]});
  const last=(c,t)=>[...c.out].reverse().find(m=>m.t===t);
  const join=(n,o={})=>{const cs=[];for(let i=0;i<n;i++){const c=con();cs.push(c);
    k.msg(c,i?{t:'kal:join',code:last(cs[0],'kal:room').code,name:'G'+i,key:String(i).repeat(16)}:{t:'kal:create',name:'G0',key:'0'.repeat(16),guess:o.guess||'pisanie',laps:o.laps||1})}
    return cs};
  const me=c=>last(c,'kal:room').you;
  const split=cs=>{const d=last(cs[0],'kal:phase').drawer;return{dr:cs.find(c=>me(c)===d),gs:cs.filter(c=>me(c)!==d)}};
  const word=dr=>last(dr,'kal:phase').word.w;
  return {k,con,last,join,me,split,word};
}
test('hasła: 324 obrazki, każdy istnieje i jest użyty raz',()=>{
  const pics=WORDS.map(w=>w[1]),dir=path.join(__dirname,'..','site');
  assert.equal(WORDS.length,324);assert.equal(new Set(WORDS.map(w=>w[0])).size,324);
  assert.deepEqual([...pics].sort(),fs.readdirSync(path.join(dir,'img/kal')).map(f=>'img/kal/'+f).sort());
  assert.ok(WORDS.every(w=>w[3]));
});
test('sprawdzanie odpowiedzi',()=>{
  const W=w=>{const x=WORDS.find(x=>x[0]===w);assert.ok(x,w);return x},c=(w,g)=>KAL.check(W(w),g);
  assert.equal(c('bałwan z miotłą','Bałwan z miotłą'),'ok');assert.equal(c('bałwan z miotłą',' balwan '),'ok');assert.equal(c('bałwan z miotłą','bawan'),'ok');
  assert.equal(c('kanapa','kanapka'),'nie','inne hasło z listy to nie literówka');
  assert.equal(c('kot','kto'),'blisko');assert.equal(c('kot','pies'),'nie');
  assert.equal(c('samochód','auto'),'ok');assert.equal(c('latarnia morska','latarniamorska'),'ok');assert.equal(c('latarnia morska','latarnia'),'blisko');
  assert.equal(c('piłka nożna','piłka'),'blisko');assert.equal(c('hot dog','hotdog'),'ok');assert.equal(c('kot',''),'nie');
  WORDS.forEach(w=>{assert.equal(KAL.check(w,w[0]),'ok',w[0]);w[2].forEach(a=>assert.equal(KAL.check(w,a),'ok',a))});
});
test('każde hasło ma listę podobnych kształtów',()=>{
  const by=new Map(WORDS.map(w=>[w[0],w])),ma=(w,...x)=>x.forEach(y=>assert.ok(by.get(w)[3].slice(0,7).includes(y),w+' -> '+y));
  WORDS.forEach(w=>{assert.ok(w[3].length>=7,w[0]);assert.equal(new Set([w[0],...w[3]]).size,w[3].length+1,w[0]);w[3].forEach(x=>assert.ok(by.has(x),w[0]+' -> '+x))});
  ma('namiot','ser','wulkan','znak ostrzegawczy');ma('lizak','lupa','paletka','patelnia');ma('bałwan z garnkiem','bałwan w kapeluszu','bałwan w nausznikach','bałwan z miotłą');ma('magnes','podkowa','słuchawki');
});
test('odpowiedzi to siedem najbardziej podobnych, hasła do wyboru też są podobne',()=>{
  const near=w=>WORDS.find(x=>x[0]===w)[3],{k,join,split,last}=setup();
  for(let n=0;n<80;n++){const cs=join(2,{guess:'obrazki'});k.msg(cs[0],{t:'kal:start'});const {dr,gs}=split(cs);
    const ch=last(dr,'kal:phase').choices.map(x=>x.w);assert.equal(new Set(ch).size,3);assert.ok(ch.some(w=>ch.every(x=>x===w||near(w).slice(0,3).includes(x))));
    k.msg(dr,{t:'kal:pick',k:0});assert.deepEqual(last(gs[0],'kal:phase').opts.map(x=>x.w).sort(),[ch[0],...near(ch[0]).slice(0,7)].sort())}
  k.stop();
});
test('trudniejsze zestawy: osiem obrazków, złe odpowiedzi to reszta zestawu',()=>{
  const Z={};WORDS.filter(w=>w[4]).forEach(w=>(Z[w[4]]=Z[w[4]]||[]).push(w));assert.deepEqual(Object.keys(Z).sort(),['domek','jazda','mis']);
  for(const l of Object.values(Z)){assert.equal(l.length,8);for(const w of l){assert.deepEqual([w[0],...w[3].slice(0,7)].sort(),l.map(x=>x[0]).sort());assert.ok(w[3].length>=11,'starczy dla dorosłych')}}
  const jaki=x=>WORDS.find(w=>w[0]===x)[4]||'';WORDS.filter(w=>!w[4]).forEach(w=>assert.ok(!w[3].some(jaki),'zwykłe hasła mają odpowiedzi jak dawniej'));
  for(const[guess,gr,zle]of[['obrazki','',null],['pisanie','','domek'],['obrazki','maly','*']]){const ile={};let tur=0;
    for(let n=0;n<60;n++){const{k,join,split,last}=setup({pick:60000,draw:60000,show:60000}),cs=join(2,{guess});const r=[...k.rooms.values()][0];if(gr)r.players.forEach(p=>{p.gr=gr});k.msg(cs[0],{t:'kal:start'});const z=[...new Set(last(split(cs).dr,'kal:phase').choices.map(c=>jaki(c.w)))];assert.equal(z.length,1,'cały wybór z jednego zestawu');ile[z[0]]=(ile[z[0]]||0)+1;tur++;k.stop()}
    const t=tur-(ile['']||0);if(zle==='*')assert.equal(t,0,'maluch rysuje łatwiejsze');else{assert.ok(t>=8&&t<=34,'mniej więcej co trzecia tura: '+t);if(zle)assert.ok(!ile[zle],'domków nie da się odgadnąć z pisania')}}
  const c=(w,g)=>KAL.check(WORDS.find(x=>x[0]===w),g);assert.equal(c('kot na rowerze','kot'),'blisko');assert.equal(c('kot na rowerze','rower'),'blisko');assert.equal(c('kot na rowerze','pies na rowerze'),'nie');assert.equal(c('miś śpi','miś'),'blisko');assert.equal(c('miś śpi','spiacy mis'),'ok');assert.equal(c('kot w samochodzie','kot w aucie'),'ok');
});
test('w jednej grze to samo hasło nie wraca do wyboru',()=>{
  const {k,join,split,last}=setup({pick:60000,draw:60000,show:60000}),cs=join(2);k.msg(cs[0],{t:'kal:start'});
  const r=[...k.rooms.values()][0];assert.equal(r.used.size,3);assert.deepEqual([...r.used].sort(),last(split(cs).dr,'kal:phase').choices.map(x=>x.w).sort());k.stop();
});
test('hasło widzi tylko rysujący',()=>{
  const {k,join,split,last,word}=setup(),cs=join(3);k.msg(cs[0],{t:'kal:start'});
  const {dr,gs}=split(cs);assert.equal(last(dr,'kal:phase').choices.length,3);assert.equal(last(gs[0],'kal:phase').choices,undefined);
  k.msg(gs[0],{t:'kal:pick',k:0});assert.equal(last(dr,'kal:phase').phase,'pick');
  k.msg(dr,{t:'kal:pick',k:1});assert.equal(last(dr,'kal:phase').phase,'draw');
  const w=word(dr);gs.forEach(g=>{const p=last(g,'kal:phase');assert.equal(p.word,undefined);assert.equal(p.mask.join(' ').length,w.length)});
  k.stop();
});
test('punkty 3, 2, 1 i po 1 dla rysującego, potem kolejna osoba',async()=>{
  const {k,join,split,last,word,me}=setup(),cs=join(5);k.msg(cs[0],{t:'kal:start'});
  const {dr,gs}=split(cs);k.msg(dr,{t:'kal:pick',k:0});const w=word(dr);
  k.msg(dr,{t:'kal:guess',g:w});
  k.msg(gs[0],{t:'kal:guess',g:'xyzxyz'});assert.equal(last(gs[0],'kal:miss').near,false);assert.equal(last(gs[1],'kal:miss'),undefined);await wait(70);
  for(const g of gs){k.msg(g,{t:'kal:guess',g:w});k.msg(g,{t:'kal:guess',g:w})}
  await wait(20);const s=last(cs[0],'kal:phase');assert.equal(s.phase,'show');assert.equal(s.word.w,w);
  assert.deepEqual(gs.map(g=>s.scores[me(g)]),[3,2,1,1]);assert.equal(s.scores[me(dr)],4);
  await wait(60);assert.equal(last(cs[0],'kal:phase').phase,'pick');assert.notEqual(last(cs[0],'kal:phase').drawer,me(dr));
  k.stop();
});
test('obrazki: osiem różnych, po pudle blokada',async()=>{
  const {k,join,split,last,word}=setup(),cs=join(2,{guess:'obrazki'});k.msg(cs[0],{t:'kal:start'});
  const {dr,gs:[g]}=split(cs);k.msg(dr,{t:'kal:pick',k:0});const o=last(g,'kal:phase').opts,w=word(dr),good=o.findIndex(x=>x.w===w);
  assert.equal(new Set(o.map(x=>x.w)).size,8);assert.ok(good>=0);
  k.msg(g,{t:'kal:guess',k:(good+1)%8});assert.ok(last(g,'kal:miss').lock>0);
  k.msg(g,{t:'kal:guess',k:good});assert.equal(last(g,'kal:got'),undefined,'zablokowany');
  await wait(80);k.msg(g,{t:'kal:guess',k:good});assert.equal(last(g,'kal:got').gain,3);k.stop();
});
test('zła odpowiedź: minus punkt, blokada i nigdy poniżej zera',async()=>{
  const {k,join,split,last,word,me,con}=setup({lock:150}),cs=join(3,{laps:3});k.msg(cs[0],{t:'kal:start'});const A=cs[1];
  const score=c=>{const m=[...cs[0].out].reverse().find(m=>m.scores);return m.scores[me(c)]};
  for(let n=0;n<9;n++){ // gramy, aż A coś zgadnie, a potem trafi na kolejną turę zgadywania
    const {dr,gs}=split(cs);k.msg(dr,{t:'kal:pick',k:0});const w=word(dr);
    if(dr!==A&&!score(A)){ // zero punktów: jest blokada, ale nie ma czego zabrać
      k.msg(A,{t:'kal:guess',g:'xyzxyz'});assert.equal(last(A,'kal:miss').loss,0);assert.equal(last(A,'kal:miss').lock,150);
      k.msg(A,{t:'kal:guess',g:w});assert.equal(score(A)||0,0,'zablokowany');await wait(160);k.msg(A,{t:'kal:guess',g:w});assert.ok(score(A)>0);
    }else if(dr!==A){
      const was=score(A);k.msg(A,{t:'kal:guess',g:'xyzxyz'});assert.equal(last(A,'kal:miss').loss,1);assert.equal(score(A),was-1);assert.equal(last(dr,'kal:pts').scores[me(A)],was-1,'inni też to widzą');
      const key='1'.repeat(16),b=con();k.leave(A);k.msg(b,{t:'kal:join',code:last(dr,'kal:room').code,name:'x',key});
      assert.ok(last(b,'kal:phase').lock>0,'powrót nie zdejmuje blokady');assert.equal(last(b,'kal:room').players.find(p=>p.id===me(b)).score,was-1);
      for(let i=0;i<60&&last(dr,'kal:phase').phase!=='show';i++)await wait(10);const s=last(dr,'kal:phase');assert.equal(s.phase,'show');assert.deepEqual([s.gains[me(b)],s.lost[me(b)]],[-1,1]);k.stop();return;
    }
    gs.forEach(g=>k.msg(g,{t:'kal:guess',g:w}));await wait(70);
  }
  assert.fail('nie doszło do drugiej tury');
});
test('literówka i część hasła nic nie kosztują',async()=>{
  const {k,join,split,last,con}=setup(),cs=join(2);k.msg(cs[0],{t:'kal:start'});const {dr,gs:[g]}=split(cs);k.msg(dr,{t:'kal:pick',k:0});
  const r=[...k.rooms.values()][0];r.word=WORDS.find(w=>w[0]==='piłka nożna');r.players.forEach(p=>{p.score=5});
  k.msg(g,{t:'kal:guess',g:'piłka'});const m=last(g,'kal:miss');assert.deepEqual([m.near,m.loss],[true,0]);assert.equal(last(g,'kal:pts'),undefined);k.stop();
});
test('rysunek trafia do zgadujących, śmieci są odrzucane',()=>{
  const {k,join,split,last,con}=setup(),cs=join(3);k.msg(cs[0],{t:'kal:start'});const {dr,gs}=split(cs);k.msg(dr,{t:'kal:pick',k:0});
  const s={t:'kal:s',c:1,b:0,w:1,z:7,x:5,y:5};
  k.msg(gs[0],s);assert.equal(last(gs[1],'kal:o'),undefined,'zgadujący nie rysuje');
  k.msg(dr,s);k.msg(dr,{t:'kal:p',p:[10,10,20,99999]});k.msg(dr,{t:'kal:p',p:['a',1]});
  for(const zle of[{c:99},{c:-1},{c:1.5},{b:16},{b:undefined},{w:3},{z:10000},{z:'1'},{x:'5'},{y:NaN}])k.msg(dr,{...s,...zle});
  assert.deepEqual(last(gs[0],'kal:o').o,{t:'k',c:1,b:0,g:1,z:7,p:[5,5]});assert.deepEqual(last(gs[0],'kal:p').p,[10,10,20,1000]);assert.equal(last(dr,'kal:p'),undefined);
  const l=con();k.msg(l,{t:'kal:join',code:last(cs[0],'kal:room').code,name:'Nowy',key:'9'.repeat(16)});
  assert.deepEqual(last(l,'kal:phase').ops,[{t:'k',c:1,b:0,g:1,z:7,p:[5,5,10,10,20,1000]}],'spóźniony widzi cały rysunek');
  k.msg(dr,{t:'kal:u'});assert.ok(last(l,'kal:u'));k.stop();
});
test('wiaderko, gumka i czysta kartka też trafiają do zgadujących i dają się cofnąć',()=>{
  const {k,join,split,last}=setup(),cs=join(2);k.msg(cs[0],{t:'kal:start'});const {dr,gs:[g]}=split(cs);k.msg(dr,{t:'kal:pick',k:0});
  const r=[...k.rooms.values()][0],ile=()=>g.out.filter(m=>m.t==='kal:o').length;
  k.msg(dr,{t:'kal:x'});assert.equal(r.ops.length,0,'pustej kartki nie ma co czyścić');
  k.msg(dr,{t:'kal:w',c:3,u:2,x:500,y:400});assert.deepEqual(last(g,'kal:o').o,{t:'w',c:3,u:2,x:500,y:400});
  k.msg(g,{t:'kal:w',c:3,u:2,x:500,y:400});for(const zle of[{c:20},{u:8},{u:undefined},{x:null}])k.msg(dr,{t:'kal:w',c:3,u:2,x:5,y:5,...zle});assert.equal(ile(),1);
  k.msg(dr,{t:'kal:p',p:[1,1]});assert.equal(last(g,'kal:p'),undefined,'wiaderko nie ma dalszego ciągu');
  k.msg(dr,{t:'kal:s',e:1,w:2,x:9,y:9});assert.deepEqual(last(g,'kal:o').o,{t:'g',g:2,p:[9,9]});k.msg(dr,{t:'kal:p',p:[30,30]});
  k.msg(dr,{t:'kal:x'});k.msg(dr,{t:'kal:x'});assert.deepEqual(r.ops.map(o=>o.t),['w','g','x'],'dwa czyszczenia pod rząd to jedno');assert.deepEqual(last(g,'kal:o').o,{t:'x'});
  k.msg(dr,{t:'kal:u'});assert.deepEqual(r.ops.map(o=>o.t),['w','g']);k.msg(dr,{t:'kal:u'});k.msg(dr,{t:'kal:u'});k.msg(dr,{t:'kal:u'});assert.equal(r.ops.length,0);
  k.msg(dr,{t:'kal:z',n:26,c:5,g:2,x:300,y:400});assert.deepEqual(last(g,'kal:o').o,{t:'s',n:26,c:5,g:2,x:300,y:400,r:0});
  for(const zle of[{n:0},{n:23},{n:32},{n:25.5},{n:'26'},{c:20},{g:3},{x:null}])k.msg(dr,{t:'kal:z',n:26,c:5,g:2,x:300,y:400,...zle});k.msg(g,{t:'kal:z',n:26,c:5,g:2,x:1,y:1});assert.equal(r.ops.length,1,'obrazkowe stemple i śmieci odpadają');k.msg(dr,{t:'kal:u'});
  for(let i=0;i<70;i++)k.msg(dr,{t:'kal:w',c:1,u:0,x:i,y:i});assert.equal(r.ops.length,60,'najwyżej 60 wylań');k.stop();
});
test('powrót po zerwaniu połączenia zachowuje punkty',()=>{
  const {k,join,split,last,word,me,con}=setup(),cs=join(3);k.msg(cs[0],{t:'kal:start'});const {dr,gs}=split(cs);k.msg(dr,{t:'kal:pick',k:0});
  k.msg(gs[0],{t:'kal:guess',g:word(dr)});const id=me(gs[0]),key=String(cs.indexOf(gs[0])).repeat(16);
  k.leave(gs[0]);assert.equal(last(dr,'kal:room').players.find(p=>p.id===id).on,false);
  const b=con();k.msg(b,{t:'kal:join',code:last(dr,'kal:room').code,name:'zzz',key});
  assert.equal(me(b),id);assert.equal(last(b,'kal:room').players.find(p=>p.id===id).score,3);assert.equal(last(b,'kal:phase').word.w,word(dr));k.stop();
});
test('gdy rysujący zniknie, gra idzie dalej; gdy zostanie jedna osoba, kończy się',async()=>{
  const {k,join,split,last}=setup({draw:5000}),cs=join(3);k.msg(cs[0],{t:'kal:start'});const {dr,gs}=split(cs);k.msg(dr,{t:'kal:pick',k:0});
  k.leave(dr);await wait(90);assert.equal(last(gs[0],'kal:phase').phase,'show');
  k.msg(gs[1],{t:'kal:leave'});await wait(200);assert.equal(last(gs[0],'kal:end').aborted,true);assert.equal(last(gs[0],'kal:room').state,'lobby');k.stop();
});
test('pełna gra bez zgadywania kończy się po wszystkich turach',async()=>{
  const {k,join,last}=setup({pick:15,draw:30,hint:10,show:10}),cs=join(2,{laps:2});k.msg(cs[1],{t:'kal:start'});assert.equal(last(cs[0],'kal:phase'),undefined,'startuje tylko gospodarz');
  k.msg(cs[0],{t:'kal:start'});await wait(500);const e=last(cs[0],'kal:end');assert.equal(e.aborted,false);assert.equal(e.rank.length,2);
  assert.equal(cs[0].out.filter(m=>m.t==='kal:phase'&&m.phase==='show').length,4);assert.ok(cs[0].out.some(m=>m.t==='kal:hint'));
  cs.forEach(c=>k.leave(c));assert.equal(k.rooms.size,0);k.stop();
});
test('rysunek trwa 60 s, a blokada po złej odpowiedzi 5 s, bez względu na wiek',()=>{
  for(const gr of['','maly','sredni','duzy','dorosly']){
    const k=KAL({send:(c,o)=>c.out.push(JSON.parse(JSON.stringify(o))),clean:(s,d)=>String(s||'').slice(0,14)||d}),last=(c,t)=>[...c.out].reverse().find(m=>m.t===t),a={out:[],gr},b={out:[],gr};
    k.msg(a,{t:'kal:create',name:'A',key:'0'.repeat(16),guess:'obrazki',laps:1});k.msg(b,{t:'kal:join',code:last(a,'kal:room').code,name:'B',key:'1'.repeat(16)});k.msg(a,{t:'kal:start'});
    const d=last(a,'kal:phase').drawer,me=c=>last(c,'kal:room').you,dr=me(a)===d?a:b,g=dr===a?b:a;k.msg(dr,{t:'kal:pick',k:0});
    const f=last(g,'kal:phase');assert.equal(f.phase,'draw');assert.equal(f.total,60000);const zle=f.opts.findIndex(o=>o.w!==last(dr,'kal:phase').word.w);k.msg(g,{t:'kal:guess',k:zle});assert.equal(last(g,'kal:miss').lock,5000,gr);k.stop&&k.stop()}
});
