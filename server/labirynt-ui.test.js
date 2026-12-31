'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const S=require('../site/labirynt-silnik.js'),P=require('../site/labirynt-pytania.js');
const src=fs.readFileSync(path.join(__dirname,'../site/labirynt.js'),'utf8');
function app(av){
  const nodes=new Map();
  const classList=()=>{const s=new Set();return{add:(...a)=>a.forEach(k=>s.add(k)),remove:(...a)=>a.forEach(k=>s.delete(k)),contains:k=>s.has(k),toggle:(k,on)=>{if(on??!s.has(k))s.add(k);else s.delete(k)}}};
  const painted=[];let frame;
  const ctx=new Proxy({}, {get(o,k){if(k==='drawImage')return im=>painted.push(im.src);if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});if(k==='createPattern')return()=>({setTransform(){}});if(k==='measureText')return()=>({width:50});if(!(k in o))return()=>{};return o[k]}});
  const element=()=>({classList:classList(),style:{},dataset:{},hidden:false,innerHTML:'',textContent:'',clientWidth:400,clientHeight:800,offsetHeight:62,getContext:()=>ctx,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,height:44})});
  const document={body:{insertAdjacentHTML(){}},querySelector:s=>{if(!nodes.has(s))nodes.set(s,element());return nodes.get(s)},querySelectorAll:()=>[],addEventListener(){},createElement:()=>element()};
  const sandbox={document,LabSilnik:S,LabPytania:P,lsGet:(k,v)=>v,performance:{now:()=>1000},navigator:{},devicePixelRatio:1,requestAnimationFrame:f=>{frame=f;return 1},cancelAnimationFrame(){},addEventListener(){},setTimeout(){},clearTimeout(){},avSel:av,esc:s=>String(s),Image:class{constructor(){this.complete=true;this.naturalWidth=192;this.naturalHeight=192}},DOMMatrix:class{scale(){return this}}};
  sandbox.window=sandbox;vm.runInNewContext(src,sandbox);return {game:sandbox.Labirynt,sandbox,nodes,painted,tick:()=>frame(1016)}
}
const opts={ziarno:37,wiek:'maly',temat:'kolory'};
test('profil: każdy z 10 awatarów przechodzi do gry, awatar jest aktualizowany przy ponownym wejściu',()=>{
  const {game,sandbox,nodes,painted,tick}=app(0);
  for(let av=0;av<10;av++){
    sandbox.avSel=av;game.otworz();assert.equal(nodes.get('#laAvatar').src,'img/av'+(av+1)+'.webp');
    game.nowy(opts);assert.equal(game.G.av,av);assert.equal(game.H.a,game.G.m.start);painted.length=0;tick();assert.ok(painted.includes('img/av'+(av+1)+'.webp'),'na planszy narysowano właściwego awatara');
  }
  sandbox.avSel=-1;game.nowy(opts);assert.equal(game.G.av,-1);
});
test('przewodnik i gracz widzą profil aktualnie prowadzącego, także po zmianie ról',()=>{
  const {game}=app(2);game.N.room={kto:'b',players:[{id:'a',av:2},{id:'b',av:9}]};
  for(const rola of ['mapa','idzie']){game.nowy({...opts,rola});assert.equal(game.G.av,9);assert.equal(game.wybierzOdp(0),false)}
  game.N.room.kto='a';game.nowy({...opts,rola:'mapa'});assert.equal(game.G.av,2)
});
test('odpowiedź steruje ruchem po korytarzu i błędna bramka nie daje przejścia dalej',()=>{
  const {game}=app(7);game.nowy(opts);
  const g=game.G,m=g.m,q=m.pyt[0],h=game.H;
  assert.equal(game.wybierzOdp(0),false,'bez pytania nie da się wybrać bramki');
  for(const n of m.droga.slice(1,q.i+1))g.post.krok(n);
  g.q=0;h.a=q.v;for(const d of q.drogi)assert.equal(g.post.Q[0].zamk.has(d.nr),false);
  game.odkryj(1);
  const zla=q.drogi.find(d=>!d.dobra),dobra=q.drogi.find(d=>d.dobra);
  assert.equal(game.wybierzOdp(100),false);
  assert.equal(game.wybierzOdp(zla.nr),true);assert.equal(h.tr.at(-1),zla.c);
  assert.ok(g.post.krok(zla.c).some(e=>e.z==='zle'));assert.equal(g.post.Q[0].zrobione,false);
  g.post.krok(q.v);h.a=q.v;h.tr=[];assert.equal(game.wybierzOdp(zla.nr),false);
  assert.equal(game.wybierzOdp(dobra.nr),true);assert.equal(h.tr.at(-1),dobra.c);
  assert.ok(g.post.krok(dobra.c).some(e=>e.z==='dobrze'));assert.equal(g.post.Q[0].zrobione,true);
});
test('nowa przestrzenna oprawa rysuje wszystkie trzy rozmiary bez błędu',()=>{
  const {game}=app(0);for(const wiek of ['maly','sredni','duzy']){game.nowy({...opts,wiek,temat:'mix'});assert.doesNotThrow(()=>game.maluj())}
});