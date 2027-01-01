'use strict';
// Kalambury online – 2–6 graczy. Jedna osoba rysuje, reszta zgaduje: stuka obrazek albo wpisuje hasło.
// Hasło zna tylko serwer i rysujący. Serwer pilnuje czasu i liczy punkty: 3, 2, potem po 1, a rysujący 1 za każdego, kto zgadł.
// Zła odpowiedź: minus punkt (nie poniżej zera) i 5 s blokady, tyle samo dla każdego wieku. Literówka albo część hasła („blisko”) nic nie kosztuje.
const crypto=require('crypto');
const WORDS=require('./kalambury-hasla.js');
const W=require('./wiek.js');
/* gdy każdy gra według wieku: ile obrazków do wyboru i ile z nich bardzo podobnych */
const WYB={maly:{n:4,pod:0},sredni:{n:6,pod:2},duzy:{n:8,pod:7},dorosly:{n:12,pod:11}};
const MAXP=6,OPTS=8,SIZE=1000,COLORS=20,WIDTHS=3,BRUSHES=16,KSZT=[24,31],PATTERNS=8,MAX_FILLS=60,MAX_STROKES=600,MAX_COORDS=80000;
const TIMES={pick:15000,draw:60000,hint:30000,show:7000,lock:5000,away:12000,empty:25000,gone:180000};

/* ---------- sprawdzanie odpowiedzi ---------- */
const norm=s=>String(s==null?'':s).toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const answers=w=>[w[0],...(w[2]||[])].map(norm);
const BY=new Map(WORDS.map(w=>[w[0],w])),alike=w=>w[3].map(x=>BY.get(x)); // od najbardziej podobnego kształtem (liczy narzedzia/podobne.py)
const KNOWN=new Set(WORDS.flatMap(answers));
/* trudniejsze zestawy: kto na czym jedzie, co robi miś, domki różniące się szczegółem. Co trzecia tura jest z nich, a maluch ich nie rysuje. Domków nie da się odgadnąć z pisania */
const BAZA=WORDS.filter(w=>!w[4]),ZESTAWY=[...new Set(WORDS.map(w=>w[4]).filter(Boolean))],TYLKO_OBRAZKI=['domek'];
function dist(a,b){ // liczba literówek (też zamiana sąsiednich liter)
  const d=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}
  return d[a.length][b.length];
}
function check(word,guess){
  const g=norm(guess).slice(0,40);if(!g)return 'nie';
  const all=answers(word),flat=s=>s.replace(/ /g,'');
  if(all.some(t=>flat(t)===flat(g)))return 'ok';
  if(all.some(t=>t.includes(' ')&&t.split(' ').some(x=>x.length>2&&x===g)))return 'blisko';
  if(KNOWN.has(g))return 'nie';
  let r='nie';
  for(const t of all){const n=dist(t,g),tol=t.length>=8?2:t.length>=5?1:0;if(n<=tol)return 'ok';if(t.length>=3&&n<=tol+1)r='blisko'}
  return r;
}

module.exports=function(H,cfg){
  const {send,clean}=H,T={...TIMES,...cfg};
  const rooms=new Map(),rnd=n=>crypto.randomInt(n);
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  function code(){const A='ABCDEFGHJKLMNPRSTUWXYZ';for(;;){let s='';for(let i=0;i<4;i++)s+=A[rnd(A.length)];if(!rooms.has(s))return s}}
  const tell=(p,o)=>{if(p.c)send(p.c,o)};
  const bc=(r,o,but)=>r.players.forEach(p=>{if(p!==but)tell(p,o)});
  const here=r=>r.players.filter(p=>p.c);
  const drawer=r=>r.players.find(p=>p.id===r.drawer);
  const scores=r=>Object.fromEntries(r.players.map(p=>[p.id,p.score]));
  const card=w=>({w:w[0],p:w[1]});
  const sync=r=>r.players.forEach(p=>tell(p,{t:'kal:room',code:r.code,host:r.host,state:r.state,guess:r.guess,laps:r.laps,you:p.id,rowno:r.rowno!==false,
    players:r.players.map(x=>({id:x.id,name:x.name,av:x.av,gr:x.gr||'',score:x.score,on:!!x.c}))}));

  /* ---------- przebieg gry ---------- */
  function clear(r){clearTimeout(r.timer);clearTimeout(r.hintT);clearTimeout(r.awayT)}
  function phase(r,name,ms,next){clear(r);r.phase=name;r.total=ms;r.until=Date.now()+ms;r.timer=setTimeout(next,ms);r.players.forEach(p=>tell(p,view(r,p)))}
  const mask=r=>r.word[0].split(' ').map((s,i)=>(r.hinted&&!i?s[0].toUpperCase():'_')+'_'.repeat(s.length-1));
  // co widzi dany gracz; hasło dostaje tylko rysujący i ten, kto już zgadł
  function view(r,p){
    const v={t:'kal:phase',phase:r.phase,i:r.i+1,n:r.queue.length,drawer:r.drawer,left:Math.max(0,r.until-Date.now()),total:r.total,scores:scores(r)};
    if(r.phase==='pick'){if(p.id===r.drawer)v.choices=r.choices.map(card);return v}
    v.ops=r.ops;v.done=r.done;
    if(r.phase==='show'){v.word=card(r.word);v.gains=r.gains;v.lost=r.lost;const nx=r.queue.slice(r.i+1).find(id=>r.players.some(x=>x.id===id&&x.c));v.next=nx||null;return v}
    if(p.id===r.drawer||r.done.includes(p.id))v.word=card(r.word);
    else if(obrazki(r,p))v.opts=opcje(r,p).map(card);
    else v.mask=mask(r);
    v.lock=Math.max(0,p.lock-Date.now());
    return v;
  }
  /* maluch nie pisze, więc zawsze wybiera z obrazków */
  const obrazki=(r,p)=>r.guess==='obrazki'||W.gr(r,p)==='maly';
  function opcje(r,p){
    const g=W.gr(r,p),o=r.opts[g];if(o)return o;if(!g)return r.opts['']=shuffle([r.word,...alike(r.word).slice(0,OPTS-1)]);
    const {n,pod}=WYB[g],a=alike(r.word),bl=new Set([r.word,...a]),l=[r.word,...a.slice(0,pod)];
    while(l.length<n){const w=BAZA[rnd(BAZA.length)];if(!l.includes(w)&&(!bl.has(w)||pod))l.push(w)}
    return r.opts[g]=shuffle(l);
  }
  function start(r){
    r.state='play';r.players.forEach(p=>{p.score=0});r.i=-1;
    const order=shuffle(r.players.map(p=>p.id));r.queue=[];for(let k=0;k<r.laps;k++)r.queue.push(...order);
    sync(r);turn(r);
  }
  function trudne(r){ // hasło z zestawu, w którym zostały jeszcze przynajmniej trzy nieużyte; w jednej grze najpierw każdy zestaw po razie
    const d=drawer(r);if(rnd(3)||d&&W.gr(r,d)==='maly')return null;
    const l=ZESTAWY.filter(z=>!(r.guess==='pisanie'&&TYLKO_OBRAZKI.includes(z))).map(z=>WORDS.filter(w=>w[4]===z&&!r.used.has(w[0]))).filter(w=>w.length>2),naj=Math.max(0,...l.map(w=>w.length)),k=l.filter(w=>w.length===naj);
    if(!k.length)return null;const z=k[rnd(k.length)];return z[rnd(z.length)];
  }
  function draft(r){ // trzy hasła o podobnym kształcie, np. trzy bałwany
    let free=BAZA.filter(w=>!r.used.has(w[0]));if(free.length<60){r.used.clear();free=BAZA}
    const w=trudne(r)||free[rnd(free.length)],a=alike(w),fresh=a.filter(x=>!r.used.has(x[0])),c=[w,...shuffle((fresh.length>1?fresh:a).slice(0,3)).slice(0,2)];
    c.forEach(x=>r.used.add(x[0]));return shuffle(c);
  }
  function turn(r){
    do r.i++;while(r.i<r.queue.length&&!r.players.some(p=>p.id===r.queue[r.i]&&p.c));
    if(r.i>=r.queue.length)return end(r,false);
    r.drawer=r.queue[r.i];r.choices=draft(r);r.ops=[];r.coords=0;r.done=[];r.gains={};r.lost={};r.hinted=false;
    phase(r,'pick',T.pick,()=>pick(r,rnd(3)));
  }
  function pick(r,k){
    r.word=r.choices[k];
    r.opts={};
    r.players.forEach(p=>{p.lock=0});
    phase(r,'draw',T.draw,()=>show(r));
    if(r.guess==='pisanie')r.hintT=setTimeout(()=>{r.hinted=true;r.players.forEach(p=>{if(p.id!==r.drawer&&!r.done.includes(p.id)&&!obrazki(r,p))tell(p,{t:'kal:hint',mask:mask(r)})})},T.hint);
  }
  const show=r=>phase(r,'show',T.show,()=>turn(r));
  function end(r,aborted){
    clear(r);clearTimeout(r.emptyT);r.state='lobby';r.phase=null;
    const rank=r.players.slice().sort((a,b)=>b.score-a.score).map(p=>({id:p.id,name:p.name,av:p.av,score:p.score}));
    r.players=here(r);bc(r,{t:'kal:end',rank,aborted});settle(r);
  }
  function guess(r,p,m){
    if(r.phase!=='draw'||p.id===r.drawer||r.done.includes(p.id)||Date.now()<p.lock)return;
    let res;
    if(obrazki(r,p)){const o=opcje(r,p)[m.k];if(!Number.isInteger(m.k)||!o)return;res=o===r.word?'ok':'nie'}
    else res=check(r.word,m.g);
    if(res!=='ok'){
      const near=res==='blisko',lock=near?Math.min(T.lock,300):T.lock,loss=near||p.score<1?0:1;p.lock=Date.now()+lock;
      if(loss){p.score--;r.gains[p.id]=(r.gains[p.id]||0)-1;r.lost[p.id]=(r.lost[p.id]||0)+1;bc(r,{t:'kal:pts',scores:scores(r)})}
      return tell(p,{t:'kal:miss',near,loss,lock,k:m.k});
    }
    const gain=[3,2][r.done.length]||1,d=drawer(r);r.done.push(p.id);
    p.score+=gain;r.gains[p.id]=(r.gains[p.id]||0)+gain;if(d){d.score++;r.gains[d.id]=(r.gains[d.id]||0)+1}
    r.players.forEach(x=>tell(x,{t:'kal:got',id:p.id,gain,scores:scores(r),...(x===p&&{word:card(r.word)})}));
    allDone(r);
  }
  function allDone(r){if(r.phase==='draw'){const g=here(r).filter(p=>p.id!==r.drawer);if(g.length&&g.every(p=>r.done.includes(p.id)))show(r)}}

  /* ---------- rysunek ---------- */
  const num=v=>Number.isFinite(v)?Math.max(0,Math.min(SIZE,Math.round(v))):null;
  function paint(r,p,m){
    if(r.phase!=='draw'||p.id!==r.drawer)return;
    const last=r.ops[r.ops.length-1],ile=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
    if(m.t==='kal:s'){ // początek kreski: pędzel b w kolorze c albo gumka (e:1); z – ziarno losowości, żeby futro i brokat wyglądały wszędzie tak samo
      const x=num(m.x),y=num(m.y);if(x===null||y===null||!ile(m.w,WIDTHS)||!(m.e===1||ile(m.c,COLORS)&&ile(m.b,BRUSHES)&&ile(m.z,10000))||r.ops.length>=MAX_STROKES)return;
      const o=m.e===1?{t:'g',g:m.w,p:[x,y]}:{t:'k',c:m.c,b:m.b,g:m.w,z:m.z,p:[x,y]};r.ops.push(o);bc(r,{t:'kal:o',o:{...o,p:[x,y]}},p);
    }else if(m.t==='kal:w'){ // wiaderko ze wzorem u
      const x=num(m.x),y=num(m.y);if(x===null||y===null||!ile(m.c,COLORS)||!ile(m.u,PATTERNS)||r.ops.length>=MAX_STROKES||r.ops.filter(o=>o.t==='w').length>=MAX_FILLS)return;
      const o={t:'w',c:m.c,u:m.u,x,y};r.ops.push(o);bc(r,{t:'kal:o',o},p);
    }else if(m.t==='kal:z'){ // kształt nr n (stworek-naklejki.js, ST) w rozmiarze g; obrazkowych stempli tu nie ma, bo byłyby gotową odpowiedzią
      const x=num(m.x),y=num(m.y);if(x===null||y===null||!ile(m.c,COLORS)||!ile(m.g,WIDTHS)||!Number.isInteger(m.n)||m.n<KSZT[0]||m.n>KSZT[1]||r.ops.length>=MAX_STROKES)return;
      const o={t:'s',n:m.n,c:m.c,g:m.g,x,y,r:0};r.ops.push(o);bc(r,{t:'kal:o',o},p);
    }else if(m.t==='kal:p'){
      if(!last||!last.p||!Array.isArray(m.p)||m.p.length%2||m.p.length>400||r.coords>MAX_COORDS)return;
      const q=m.p.map(num);if(!q.length||q.includes(null))return;
      last.p.push(...q);r.coords+=q.length;bc(r,{t:'kal:p',p:q},p);
    }else if(m.t==='kal:u'){const o=r.ops.pop();if(o&&o.p)r.coords-=o.p.length-2;bc(r,{t:'kal:u'},p)}
    else if(last&&last.t!=='x'&&r.ops.length<MAX_STROKES){r.ops.push({t:'x'});bc(r,{t:'kal:o',o:{t:'x'}},p)} // czysta kartka to też ruch, więc da się ją cofnąć
  }

  /* ---------- wejścia i wyjścia ---------- */
  function settle(r){ // po każdej zmianie składu
    const on=here(r);
    if(!r.players.length||(r.state==='lobby'&&!on.length)){clear(r);clearTimeout(r.emptyT);r.players.forEach(p=>clearTimeout(p.goneT));rooms.delete(r.code);return}
    if(on.length&&!on.some(p=>p.id===r.host))r.host=on[0].id;
    clearTimeout(r.emptyT);
    if(r.state==='play'&&on.length<2)r.emptyT=setTimeout(()=>end(r,true),r.players.length<2?0:T.empty);
    sync(r);
  }
  function drop(c,forGood){
    const p=c.kp,r=c.kr;if(!p)return;c.kp=c.kr=null;if(p.c!==c)return;p.c=null;
    const remove=()=>{r.players=r.players.filter(x=>x!==p);if(rooms.get(r.code)===r)settle(r)};
    if(forGood||r.state==='lobby')remove();else{clearTimeout(p.goneT);p.goneT=setTimeout(remove,T.gone);settle(r)}
    if(r.state!=='play'||!rooms.has(r.code))return;
    if(p.id===r.drawer&&r.phase!=='show'){ // chwila na powrót, potem gramy dalej
      clearTimeout(r.awayT);const i=r.i;r.awayT=setTimeout(()=>{const d=drawer(r);if(r.state!=='play'||r.i!==i||(d&&d.c))return;if(r.phase==='draw')show(r);else if(r.phase==='pick')turn(r)},forGood?0:T.away);
    }else allDone(r);
  }
  function enter(r,c,m){
    const key=/^[a-f0-9]{16,64}$/.test(m.key||'')?m.key:null;
    let p=key&&r.players.find(x=>x.key===key);
    if(p){if(p.c){p.c.kp=p.c.kr=null}clearTimeout(p.goneT)}
    else{
      if(r.players.length>=MAXP)return send(c,{t:'err',msg:'Pokój jest pełny (maks. '+MAXP+' graczy).'});
      p={id:crypto.randomBytes(3).toString('hex'),key,name:clean(m.name,'Gracz'),av:Number.isInteger(m.av)?m.av:-1,gr:c.gr||'',score:0,lock:0};
      const base=p.name;let n=2;while(r.players.some(x=>x.name===p.name))p.name=base.slice(0,12)+' '+(n++);
      r.players.push(p);if(r.state==='play')r.queue.push(p.id); // kto dojdzie w trakcie, też raz rysuje
    }
    p.c=c;c.kp=p;c.kr=r;settle(r);if(r.state==='play')tell(p,view(r,p));
  }
  function msg(c,m){
    const r=c.kr,p=c.kp;
    switch(m.t){
      case 'kal:create':{
        drop(c,true);
        const n={code:code(),host:null,state:'lobby',guess:m.guess==='obrazki'?'obrazki':'pisanie',laps:[1,2,3].includes(m.laps)?m.laps:2,players:[],used:new Set(),queue:[],ops:[],done:[],gains:{},lost:{},phase:null};
        rooms.set(n.code,n);enter(n,c,m);break}
      case 'kal:join':{
        const n=rooms.get(String(m.code||'').toUpperCase().trim());
        if(!n){send(c,{t:'err',gone:true,msg:'Nie ma takiego pokoju. Sprawdź kod.'});break}
        drop(c,true);enter(n,c,m);break}
      case 'kal:start':if(p&&r.host===p.id&&r.state==='lobby'){if(here(r).length<2)send(c,{t:'err',msg:'Potrzeba przynajmniej dwóch graczy.'});else start(r)}break;
      case 'kal:pick':if(p&&r.phase==='pick'&&p.id===r.drawer&&Number.isInteger(m.k)&&r.choices[m.k])pick(r,m.k);break;
      case 'kal:guess':if(p)guess(r,p,m);break;
      case 'kal:s':case 'kal:w':case 'kal:z':case 'kal:p':case 'kal:u':case 'kal:x':if(p)paint(r,p,m);break;
      case 'kal:leave':drop(c,true);break;
    }
  }
  // zerwane połączenie: gracz ma czas wrócić z tymi samymi punktami
  const leave=c=>drop(c,false);
  const stop=()=>rooms.forEach(r=>{clear(r);clearTimeout(r.emptyT);r.players.forEach(p=>clearTimeout(p.goneT))});
  const sockets=()=>[...rooms.values()].flatMap(r=>here(r).map(p=>p.c.socket));
  const wiek=W.obsluga(c=>c.kr&&c.kp?{r:c.kr,p:c.kp}:null,r=>r.state==='lobby',sync);
  return {msg,leave,rooms,stop,sockets,wiek};
};
module.exports.check=check;
