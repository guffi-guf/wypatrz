'use strict';
/* ---------- PUZZLE ----------
   Obrazek 3:4 pocięty na kawałki z wypustkami. Kawałki leżą na tacy; przeciągnięty blisko swojego miejsca sam wskakuje.
   Otwieranie: Puzzle.otworz(). Nowy obrazek = nowy wiersz w OBR. */
window.Puzzle=(()=>{
const OBR=[ // kolejność zostaje: od niej zależy kształt kawałków, więc nowe dopisujemy na końcu
  {id:'czajnik',t:'Lot czajnikiem',src:'img/puzzle/czajnik.webp'},
  {id:'piekarnia',t:'Podwodna piekarnia',src:'img/puzzle/piekarnia.webp'},
  {id:'koty',t:'Kosmiczny piknik',src:'img/puzzle/koty.webp'}];
const POZ={24:[4,6],48:[6,8],96:[8,12]};
const Q=s=>document.querySelector(s),D=document;
const zap=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const odcz=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
D.body.insertAdjacentHTML('beforeend',`<section id="puz" aria-label="Puzzle">
 <div class="pzh"><button type="button" id="pzDom"></button>
  <div id="pzIle" role="status"></div>
  <button type="button" id="pzBrz" aria-pressed="false">Brzegi</button>
  <button type="button" id="pzOko" aria-pressed="true" aria-label="Podgląd obrazka"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
 <div id="pzGra"><div id="pzPole"><div id="pzPl"><img class="duch" alt=""><img class="cala" alt=""><div class="blask"></div></div></div><div id="pzT"><div class="rz"></div><div id="pzPusto" hidden></div></div></div>
 <div class="pzo" id="pzStart"><div class="kar"><button type="button" class="pzz" id="pzZ" aria-label="Zamknij">×</button><h2>Puzzle</h2><div class="pzw"></div><p id="pzNaz"></p><div class="pzp"></div><button type="button" class="pzj" id="pzDalej" hidden></button></div></div>
 <h2 id="pzBr">Brawo!</h2>
 <div id="pzKon"><p id="pzCz" role="status"></p><div><button type="button" class="pzg" id="pzJesz">Kolejne puzzle</button><button type="button" class="pzj" id="pzWyj">Wyjdź</button></div></div>
</section>`);
const R=Q('#puz'),PL=Q('#pzPl'),T=Q('#pzT'),RZ=T.querySelector('.rz');
let o=OBR[0],img=null,G=null; // G – bieżąca układanka
const graj=(f,d)=>{try{if(typeof snd==='function'){snd(f,d);return}if(graj.off)return;const A=graj.a||(graj.a=new (window.AudioContext||window.webkitAudioContext)());f.forEach((h,i)=>{const s=A.createOscillator(),g=A.createGain(),t=A.currentTime+i*d;s.type='triangle';s.frequency.value=h;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d*1.8);s.connect(g).connect(A.destination);s.start(t);s.stop(t+d*2)})}catch(e){}};

/* ---------- kształt kawałków ---------- */
// losowanie z ziarnem: ten sam poziom ma zawsze te same kawałki, więc zapis pasuje po powrocie
function los(z){let a=z>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function krawedz(r){const j=()=>(r()-.5)*.08;return{z:r()<.5?-1:1,a:j(),b:j(),c:j(),d:j(),e:j()}}
const TT=.1;
function punkty(k){const{a,b,c,d,e}=k,z=k.z;return [[0,0],[.2,a*z],[.5+b+d,(-TT+c)*z],[.5-TT+b,(TT+c)*z],[.5-2*TT+b-d,(3*TT+c)*z],[.5+2*TT+b-d,(3*TT+c)*z],[.5+TT+b,(TT+c)*z],[.5+b+d,(-TT+c)*z],[.8,e*z],[1,0]]}
function bok(p,k,ax,ay,bx,by,s){ // bok od A do B; s = strona, w którą liczymy „na zewnątrz”
  if(!k){p.lineTo(bx,by);return}
  const ux=bx-ax,uy=by-ay,L=Math.hypot(ux,uy),n=G.wyp,nx=-uy/L*n*s,ny=ux/L*n*s,q=punkty(k).map(([l,w])=>[ax+ux*l+nx*w,ay+uy*l+ny*w]);
  for(let i=1;i<q.length;i+=3)p.bezierCurveTo(q[i][0],q[i][1],q[i+1][0],q[i+1][1],q[i+2][0],q[i+2][1]);
}
function odwr(k){return k&&{z:k.z,a:k.e,b:-k.b,c:k.c,d:-k.d,e:k.a}}
function sciezka(k){ // w układzie kawałka: lewy górny róg komórki = (m,m)
  const p=new Path2D(),{cw,ch,m,W,H}=G,x=m,y=m,X=m+cw,Y=m+ch,h=G.poz,v=G.pion;
  p.moveTo(x,y);
  bok(p,k.r?h[k.r-1][k.c]:null,x,y,X,y,1);
  bok(p,k.c<W-1?v[k.r][k.c]:null,X,y,X,Y,1);
  bok(p,k.r<H-1?odwr(h[k.r][k.c]):null,X,Y,x,Y,-1);
  bok(p,k.c?odwr(v[k.r][k.c-1]):null,x,Y,x,y,-1);
  p.closePath();return p;
}
function maluj(k){
  const{cw,ch,m,dpr,bw,bh}=G,w=cw+2*m,h=ch+2*m,c=k.cv;c.width=Math.ceil(w*dpr);c.height=Math.ceil(h*dpr);c.style.width=w+'px';c.style.height=h+'px';
  const x=c.getContext('2d');x.scale(dpr,dpr);const p=sciezka(k);
  x.save();x.clip(p);const sx=img.naturalWidth/bw,sy=img.naturalHeight/bh,X=k.c*cw-m,Y=k.r*ch-m,x0=Math.max(0,X),y0=Math.max(0,Y),x1=Math.min(bw,X+w),y1=Math.min(bh,Y+h);
  x.drawImage(img,x0*sx,y0*sy,(x1-x0)*sx,(y1-y0)*sy,x0-X,y0-Y,x1-x0,y1-y0);
  const g=Math.max(1,cw*.022);x.lineWidth=g*2;x.lineJoin='round';
  x.save();x.translate(g*.55,g*.7);x.strokeStyle='rgba(255,255,255,.42)';x.stroke(p);x.restore();
  x.save();x.translate(-g*.55,-g*.7);x.strokeStyle='rgba(0,10,40,.34)';x.stroke(p);x.restore();
  x.restore();x.lineWidth=.8;x.strokeStyle='rgba(0,10,40,.5)';x.stroke(p);
  const t=k.el.querySelector('.cel'),l=cw*.04;t.style.cssText=`left:${m-l}px;top:${m-l}px;width:${cw+2*l}px;height:${ch+2*l}px`;
}

/* ---------- układanie ---------- */
const klucz=()=>'wypatrz.puz.'+o.id+'.'+G.n;
function zapisz(){if(G)zap(klucz(),G.ok===G.n?null:{ok:G.k.filter(k=>k.s==='ok').map(k=>k.i),w:G.k.filter(k=>k.s==='wolny').map(k=>[k.i,+k.x.toFixed(4),+k.y.toFixed(4)]),t:Math.round(G.czas+(Date.now()-G.t0)/1000)})}
function zacznij(n,wznow){
  const[W,H]=POZ[n],r=los(n*7919+OBR.indexOf(o)*31+5),z=wznow?odcz('wypatrz.puz.'+o.id+'.'+n,null):null;
  G={n,W,H,poz:[...Array(H-1)].map(()=>[...Array(W)].map(()=>krawedz(r))),pion:[...Array(H)].map(()=>[...Array(W-1)].map(()=>krawedz(r))),k:[],ok:0,czas:z?z.t:0,t0:Date.now(),brz:false};
  const kol=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[kol[i],kol[j]]=[kol[j],kol[i]]}
  PL.querySelectorAll('.pzk').forEach(e=>e.remove());RZ.innerHTML='';
  kol.forEach(i=>{const el=D.createElement('div'),cv=D.createElement('canvas'),c=D.createElement('div');el.className='pzk';c.className='cel';el.append(cv,c);const k={i,r:Math.floor(i/W),c:i%W,el,cv,s:'taca',x:0,y:0};k.b=!k.r||!k.c||k.r===H-1||k.c===W-1;el._k=k;G.k.push(k);RZ.append(el)});
  if(z){const M=new Map(G.k.map(k=>[k.i,k]));z.ok.forEach(i=>{const k=M.get(i);if(k){k.s='ok';G.ok++}});z.w.forEach(([i,x,y])=>{const k=M.get(i);if(k&&k.s==='taca'){k.x=x;k.y=y;if(Math.hypot((x*W-k.c),(y*H-k.r))<.3){k.s='ok';G.ok++}else k.s='wolny'}})}
  R.classList.remove('koniec','pelny');Q('#pzStart').classList.remove('on');brzegi(false);podglad(odcz('wypatrz.puz.pod',true));uklad();T.scrollLeft=T.scrollTop=0;licz();if(G.ok===G.n){zapisz();setTimeout(()=>{if(G&&G.ok===G.n)koniec()},500)}
}
function uklad(){
  if(!G||!img||!R.classList.contains('on'))return;
  const vw=R.clientWidth,vh=R.clientHeight,szer=vw>vh*1.02;R.classList.toggle('szer',szer);
  if(R.classList.contains('pelny')){ // cały obrazek jak największy, obok tytuł i przyciski
    const aw=(szer?vw-Q('#pzKon').offsetWidth:vw)-28,ah=(szer?vh:vh-Q('#pzBr').offsetHeight-Q('#pzKon').offsetHeight)-28,w=Math.floor(Math.min(aw,ah*.75));PL.style.width=w+'px';PL.style.height=Math.round(w/.75)+'px';return}
  const hh=Q('.pzh').offsetHeight,rz=szer?(G.n>24&&vw>1000?3:2):(G.n>24&&vh>600?2:1);
  // najpierw taca, potem tablica w tym, co zostało
  const tac=szer?Math.min(vw*.36,rz*118+26):Math.min(vh*.27,G.n>24?rz*Math.min(112,Math.max(76,vw*.12))+18:Math.min(190,Math.max(138,vw*.2)));R.style.setProperty('--tac',Math.round(tac)+'px');T.style.setProperty('--rz',rz);
  const aw=(szer?vw-tac:vw)-26,ah=(szer?vh-hh:vh-hh-tac)-26,bw=Math.floor(Math.min(aw,ah*.75)),bh=Math.round(bw/.75);
  Object.assign(G,{bw,bh,cw:bw/G.W,ch:bh/G.H,dpr:Math.min(3,window.devicePixelRatio||1)});G.wyp=Math.min(G.cw,G.ch);G.m=Math.ceil(G.wyp*.36);
  PL.style.width=bw+'px';PL.style.height=bh+'px';
  const wys=szer?(tac-20)/rz-6:(tac-8)/rz-4;G.st=Math.min(1.2,wys/(szer?G.cw+.62*G.wyp:G.ch+.62*G.wyp)); // skala na tacy
  G.k.forEach(k=>{maluj(k);ustaw(k)});licz();
}
function ustaw(k){
  const e=k.el,{cw,ch,m}=G;e.className='pzk'+(k.s==='taca'?'':' '+k.s);e.style.margin='';
  if(k.s==='taca'){if(e.parentNode!==RZ)RZ.append(e);const w=cw+2*m,h=ch+2*m,s=G.st;e.style.transform=`scale(${s})`;e.style.transformOrigin='0 0';e.style.width=w+'px';e.style.height=h+'px';const n=(G.m-.2*G.wyp)*s,q=(G.m-.13*G.wyp)*s;e.style.margin=`${-n}px ${w*(s-1)-q}px ${h*(s-1)-n}px ${-q}px`;e.classList.toggle('ukryj',G.brz&&!k.b);return}
  if(e.parentNode!==PL)PL.append(e);e.style.transformOrigin='0 0';
  const x=k.s==='ok'?k.c*cw:k.x*G.bw,y=k.s==='ok'?k.r*ch:k.y*G.bh;e.style.transform=`translate(${x-m}px,${y-m}px)`;
}
function licz(){Q('#pzIle').textContent=G.ok+' z '+G.n;const t=G.k.filter(k=>k.s==='taca'),p=Q('#pzPusto');const w=t.filter(k=>!G.brz||k.b).length;T.classList.toggle('luz',T.scrollWidth<=T.clientWidth+4&&T.scrollHeight<=T.clientHeight+4);p.hidden=!!w;p.textContent=w?'':t.length?'Wszystkie brzegi są już na planszy.':G.ok<G.n?'Ostatnie kawałki czekają na planszy.':''}
function brzegi(b){G.brz=b;Q('#pzBrz').classList.toggle('on',b);Q('#pzBrz').setAttribute('aria-pressed',b);G.k.forEach(k=>{if(k.s==='taca')k.el.classList.toggle('ukryj',b&&!k.b)});T.scrollLeft=T.scrollTop=0;licz()}
function podglad(b){zap('wypatrz.puz.pod',b);PL.classList.toggle('bez',!b);Q('#pzOko').classList.toggle('on',b);Q('#pzOko').setAttribute('aria-pressed',b)}

/* ---------- przeciąganie ---------- */
let P=null; // {k,id,x0,y0,start}
R.addEventListener('pointerdown',e=>{
  const c=e.target.closest&&e.target.closest('.cel');if(!c||P||!G||e.button>0)return;const k=c.parentNode._k;if(!k||k.s==='ok')return;
  P={k,id:e.pointerId,x0:e.clientX,y0:e.clientY,start:false,mysz:e.pointerType==='mouse',z:k.s};
  if(k.s==='wolny'){e.preventDefault();podnies(e)}
});
function podnies(e){
  const k=P.k,b=k.el.getBoundingClientRect(),s=k.s==='taca'?G.st:1;P.start=true;
  P.dx=(P.x0-b.left)/s;P.dy=(P.y0-b.top)/s;P.up=P.mysz?0:Math.min(46,G.ch*.45); // palec nie zasłania kawałka
  if(k.s==='taca')P.nast=k.el.nextSibling;
  k.el.className='pzk lec';k.el.style.margin='';k.el.style.width=k.el.style.height='';R.append(k.el);try{R.setPointerCapture(P.id)}catch(_){}ruch(e);
}
function ruch(e){const x=e.clientX-P.dx,y=e.clientY-P.dy-P.up;P.X=x;P.Y=y;P.k.el.style.transformOrigin='0 0';P.k.el.style.transform=`translate(${x}px,${y}px)`}
R.addEventListener('pointermove',e=>{
  if(!P||e.pointerId!==P.id)return;
  if(!P.start){const ax=Math.abs(e.clientX-P.x0),ay=Math.abs(e.clientY-P.y0),szer=R.classList.contains('szer');
    if(P.mysz||T.classList.contains('luz')?ax+ay<6:!(szer?ax>7&&ax>ay*.8:ay>7&&ay>ax*.8))return;podnies(e)}
  ruch(e);
});
const wR=(v,mx)=>Math.min(mx,Math.max(0,v)); // w ramce planszy
const naPl=(x,y)=>x>-G.cw*.7&&y>-G.ch*.7&&x<G.bw-G.cw*.3&&y<G.bh-G.ch*.3;
const blisko=(k,x,y)=>Math.hypot(x-k.c*G.cw,y-k.r*G.ch)<=Math.max(22,G.wyp*.4);
function pusc(e){
  if(!P||e.pointerId!==P.id)return;const p=P,k=p.k;P=null;if(!p.start)return;
  const b=PL.getBoundingClientRect(),x=p.X+G.m-b.left,y=p.Y+G.m-b.top,tx=k.c*G.cw,ty=k.r*G.ch;
  // miejsce sprawdzamy też po dosunięciu do ramki: kawałek z brzegu upuszczony za planszą ląduje dokładnie u siebie
  if(blisko(k,x,y)||(e.type!=='pointercancel'&&naPl(x,y)&&blisko(k,wR(x,G.bw-G.cw),wR(y,G.bh-G.ch)))){
    k.s='ok';k.x=x/G.bw;k.y=y/G.bh;G.ok++;PL.append(k.el);k.el.className='pzk ok';k.el.style.transform=`translate(${x-G.m}px,${y-G.m}px)`;void k.el.offsetWidth;k.el.classList.add('wsk');k.el.style.transform=`translate(${tx-G.m}px,${ty-G.m}px)`;
    graj([660,880],.07);if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}
  }else{
    if(e.type!=='pointercancel'&&naPl(x,y)){k.s='wolny';k.x=wR(x,G.bw-G.cw)/G.bw;k.y=wR(y,G.bh-G.ch)/G.bh;ustaw(k);graj([330],.05)}
    else{k.s='taca';if(p.nast&&p.nast.parentNode===RZ)RZ.insertBefore(k.el,p.nast);else RZ.append(k.el);ustaw(k)}
  }
  licz();zapisz();if(G.ok===G.n)koniec();
}
R.addEventListener('pointerup',pusc);R.addEventListener('pointercancel',pusc);R.addEventListener('contextmenu',e=>e.preventDefault());

function koniec(){
  // 1. kawałki zlewają się w cały obrazek, 2. obrazek rośnie, a obok pojawiają się gratulacje
  const s=Math.round(G.czas+(Date.now()-G.t0)/1000),g=G;R.classList.add('koniec');graj([523,659,784,1047],.13);
  const pkt=Puzzle.naKoniec&&Puzzle.naKoniec(G.n);
  Q('#pzCz').innerHTML=`Obrazek ułożony: ${ile(G.n)} w&nbsp;${s<60?s+'&nbsp;s':Math.floor(s/60)+'&nbsp;min '+(s%60)+'&nbsp;s'}${pkt?`<b>${pkt}</b>`:''}`;
  setTimeout(()=>{if(G!==g||!R.classList.contains('koniec'))return;R.classList.add('pelny');uklad();konfetti();graj([784,988,1175,1568],.11)},1300);
}
function konfetti(){
  const K=['#ffd21f','#e8475f','#38a9dd','#6dbb4a','#8e5cc0','#ff9a3d'];
  for(let i=0;i<70;i++){const c=D.createElement('i');c.className='pzc';c.style.cssText=`left:${Math.random()*100}vw;background:${K[i%6]};--dx:${(Math.random()-.5)*160}px;--ro:${Math.random()*900}deg;animation-duration:${2+Math.random()*2}s;animation-delay:${Math.random()*.9}s`;R.append(c);setTimeout(()=>c.remove(),5400)}
}

/* ---------- ekrany ---------- */
function ile(n){return n+(n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?' kawałki':' kawałków')}
const W=Q('.pzw');
function start(){
  G=null; // poprzednia układanka jest już zapisana; wybór innego obrazka nie może jej nadpisać
  R.classList.remove('koniec','pelny');
  Q('#pzStart .pzp').innerHTML=Object.keys(POZ).map((n,i)=>`<button type="button" data-n="${n}" class="${i?'':'rek'}">${n}<small>${['łatwe','średnie','trudne'][i]}</small></button>`).join('');
  if(!W.children.length)W.innerHTML=OBR.map((q,i)=>`<button type="button" data-o="${i}"><img src="${q.src}" alt="${q.t}" draggable="false"></button>`).join('');
  Q('#pzStart').classList.add('on');W.classList.toggle('jeden',OBR.length<2);wybierz(OBR.indexOf(o),true);
}
function wybierz(i,przewin){
  o=OBR[i];wczytaj();[...W.children].forEach((b,j)=>{b.classList.toggle('sel',i===j);b.setAttribute('aria-pressed',i===j)});Q('#pzNaz').textContent=o.t;
  if(przewin){const b=W.children[i];W.scrollTo({left:b.offsetLeft+b.offsetWidth/2-W.clientWidth/2,behavior:przewin===true?'instant':'smooth'})}
  const z=Object.keys(POZ).map(n=>[n,odcz('wypatrz.puz.'+o.id+'.'+n,null)]).filter(x=>x[1]&&x[1].ok.length+x[1].w.length),d=Q('#pzDalej');d.hidden=!z.length;if(z.length){d.textContent=`Dokończ: ${ile(+z[0][0])} (ułożone: ${z[0][1].ok.length})`;d.dataset.n=z[0][0]}
}
let sw=0;W.addEventListener('scroll',()=>{clearTimeout(sw);sw=setTimeout(()=>{ // po przesunięciu palcem wybrany jest obrazek na środku
  const s=W.scrollLeft+W.clientWidth/2;let n=0,m=1e9;[...W.children].forEach((b,i)=>{const d=Math.abs(b.offsetLeft+b.offsetWidth/2-s);if(d<m){m=d;n=i}});if(OBR[n]!==o)wybierz(n)},90)});
function wczytaj(){
  const x=o;R.querySelectorAll('.duch,.cala').forEach(i=>{if(i.dataset.o!==x.id){i.dataset.o=x.id;i.src=x.src}});if(img&&img._o===x)return;img=null;
  const i=new Image();i._o=x;i.onload=()=>{if(o===x){img=i;uklad()}};i.onerror=()=>setTimeout(()=>{if(o===x&&!img)wczytaj()},2500);i.src=x.src;
}
Q('#pzStart').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.o)wybierz(+b.dataset.o,'plynnie');else if(b.id==='pzDalej')zacznij(+b.dataset.n,true);else if(b.dataset.n)zacznij(+b.dataset.n,false)});
function zamknij(){if(G&&G.ok<G.n)zapisz();R.classList.remove('on','koniec','pelny');G=null;if(Puzzle.poWyjsciu)Puzzle.poWyjsciu()}
Q('#pzZ').onclick=zamknij;Q('#pzWyj').onclick=zamknij;Q('#pzJesz').onclick=()=>{o=OBR[(OBR.indexOf(o)+1)%OBR.length];start()};
Przerwa.guzik(Q('#pzDom'),()=>{if(!G)return;const g=G,rusz=()=>{g.t0=Date.now()};zapisz();g.czas+=(Date.now()-g.t0)/1000;rusz(); // czas przerwy się nie liczy
  Przerwa.otworz({nowa:()=>zacznij(g.n,false),wyjdz:()=>{rusz();zamknij()},dalej:rusz})});
Q('#pzBrz').onclick=()=>brzegi(!G.brz);Q('#pzOko').onclick=()=>podglad(PL.classList.contains('bez'));
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(uklad,120)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.ok<G.n)zapisz()});
function otworz(){R.classList.add('on');start()}
return{otworz,OBR,get G(){return G}};
})();
