'use strict';
/* ---------- POŁĄCZ W PARY ----------
   Puzzle z dwóch kawałków: żółty ma wypustkę, niebieski wcięcie. Dziecko przesuwa kawałek do tego, który pasuje, a one się zatrzaskują
   (można też dotknąć jednego, a potem drugiego).
   Rodzaje par i losowanie są w polacz-pary.js (LaczPary). Gra to sześć plansz, za każdą do trzech gwiazdek. Otwieranie: Lacz.otworz(). */
window.Lacz=(()=>{
const D=document,Q=s=>D.querySelector(s),P=window.LaczPary,KL=window.LaczKlocki,IMG='img/',TAU=6.2832;
const KOLO=['#ff4d5e','#ffb020','#21b35a','#2b8bff','#a95cf5','#ff6fb8'],KOLK=['#ff5a6a','#2b8bff','#ffb020','#21b35a','#a95cf5','#ff6fb8'];
const WIEK={maly:'3–5 lat',sredni:'6–7 lat',duzy:'8+ lat'};
const zap=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},odcz=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const GW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.600.9-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.9z" fill="currentColor" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/></svg>';
const IK={wstecz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',glos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/></svg>',
 reka:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 30V10a5 5 0 0 1 10 0v16l12 3c5 1 7 4 6 9l-2 12c-1 6-5 9-11 9h-7c-4 0-7-2-9-5L12 40c-2-3-1-6 1-7s5-1 7 1z" fill="#fff" stroke="#0b1a4a" stroke-width="3.500" stroke-linejoin="round"/></svg>'};
/* ---------- kawałek puzzli ---------- */
/* obrys: w,h – bok kawałka, s – 0 wypustka, 1 wcięcie, szer – łączenie w pionie (wypustka na dole); zwraca ścieżkę i długość wypustki */
function obrys(w,h,s,szer){
  const W=szer?h:w,H=szer?w:h,z=Math.min(w,h)*.30,r=Math.min(w,h)*.15,c=H/2,a=z*.19,R=z*.40,n=z*.10,f=z*.13,o=x=>Math.round(x*10)/10,m=(x,y)=>szer?`${o(y)} ${o(x)}`:`${o(x)} ${o(y)}`,luk=(R,d,k,x,y)=>`A${o(R)} ${o(R)} 0 ${d} ${szer?1-k:k} ${m(x,y)}`;
  const d=s?`M${m(r,0)}L${m(W-r,0)}${luk(r,0,1,W,r)}L${m(W,H-r)}${luk(r,0,1,W-r,H)}L${m(r,H)}${luk(r,0,1,0,H-r)}L${m(0,c+a+f)}Q${m(0,c+a)} ${m(n,c+a)}${luk(R,1,0,n,c-a)}Q${m(0,c-a)} ${m(0,c-a-f)}L${m(0,r)}${luk(r,0,1,r,0)}Z`
    :`M${m(r,0)}L${m(W-r,0)}${luk(r,0,1,W,r)}L${m(W,c-a-f)}Q${m(W,c-a)} ${m(W+n,c-a)}${luk(R,1,1,W+n,c+a)}Q${m(W,c+a)} ${m(W,c+a+f)}L${m(W,H-r)}${luk(r,0,1,W-r,H)}L${m(r,H)}${luk(r,0,1,0,H-r)}L${m(0,r)}${luk(r,0,1,r,0)}Z`;
  const do_=Math.sqrt(R*R-a*a);return{d,wyp:n+do_+R,R,sx:W+n+do_,sy:c}} // sx, sy – środek wypustki
let nrk=0;function kawalek(c,s,w,h,szer,j){ // rysunek kawałka i jego treść
  const g=obrys(w,h,s,szer),{d,wyp}=g,m=Math.min(w,h),id='lcq'+(++nrk),cale=!!c.pol,pl=k=>`<canvas class="kl${k}" data-k="${KL.opisz({w,h,s,szer,cale,g,d})}" data-n="${j}"></canvas>`;let sr='';
  if(cale){const Q=szer?Math.min(w-8,2*(h-6)):Math.min(h-8,2*(w-6)),x=szer?(w-Q)/2:s?-Q/2:w-Q/2,y=szer?(s?-Q/2:h-Q/2):(h-Q)/2;sr=`<clipPath id="${id}"><path d="${d}"/></clipPath><image href="${kal(c.pol)}" x="${x}" y="${y}" width="${Q}" height="${Q}" clip-path="url(#${id})"/>`}
  const b=m*.085+3,wc=s?wyp*(szer?.7:.88):0,lx=b+(szer?0:wc),ly=b+(szer?wc:0),bw=w-lx-b,bh=h-ly-b,ob=(k,t)=>`<svg class="kw ${k}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${t}</svg>`;
  return`<span class="wn" style="--w:${bw.toFixed(1)}px;--h:${bh.toFixed(1)}px">${ob('pod1',`<path class="ob" d="${d}"/>`)}${pl('')}${cale?ob('',sr)+pl(' gora'):`<span class="tr" style="left:${lx.toFixed(1)}px;top:${ly.toFixed(1)}px;width:${bw.toFixed(1)}px;height:${bh.toFixed(1)}px">${tresc(c,j,bw,bh)}</span>`}</span>`}
/* ---------- treść ---------- */
const kal=k=>`${IMG}polacz/k${P.k3(k)}.webp`, // obrazki z Kalamburów wycięte z tła i zrobione na drewniane figurki
 esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KSZT={kolo:'<circle cx="50" cy="50" r="40"/>',kwadrat:'<rect x="13" y="13" width="74" height="74" rx="5"/>',trojkat:'<path d="M50 12L91 86H9z"/>',serce:'<path d="M50 88C18 64 8 48 8 32 8 18 18 9 29 9c9 0 17 5 21 13C54 14 62 9 71 9c11 0 21 9 21 23 0 16-10 32-42 56z"/>',gwiazda:'<path d="M50 7l13 28 30 4-22 21 6 31-27-15-27 15 6-31L7 39l30-4z"/>',prostokat:'<rect x="26" y="7" width="48" height="86" rx="5"/>'};
const ksz=(f,k)=>`<svg class="ks" viewBox="0 0 100 100" fill="${k}" stroke="#0b1a4a" stroke-width="5" stroke-linejoin="round">${KSZT[f]}</svg>`;
function zegar([h,m]){let t='';for(let i=1;i<=12;i++){const a=i*TAU/12,x=50+Math.sin(a)*34,y=50-Math.cos(a)*34;t+=`<text x="${x.toFixed(1)}" y="${(y+4.3).toFixed(1)}">${i}</text>`}const w=(a,r,g,k)=>`<path d="M50 50L${(50+Math.sin(a)*r).toFixed(1)} ${(50-Math.cos(a)*r).toFixed(1)}" stroke="${k}" stroke-width="${g}" stroke-linecap="round"/>`;return`<svg class="ks ze" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#fff" stroke="#0b1a4a" stroke-width="5"/>${t}${w((h%12+m/60)*TAU/12,17,6,'#e23b36')}${w(m/60*TAU,27,4,'#1f6fe6')}<circle cx="50" cy="50" r="4.500" fill="#0b1a4a"/></svg>`}
const plama=k=>`<svg class="ks" viewBox="0 0 100 100"><path d="M50 9c15-4 30 3 34 16 3 9 11 15 9 28-2 12-10 15-16 24-7 11-19 16-32 12-10-3-18-3-26-12C9 67 6 57 9 45c2-10 9-14 15-22 7-9 15-11 26-14z" fill="${k}" stroke="#0b1a4a" stroke-width="5" stroke-linejoin="round"/><path d="M28 36c4-7 9-11 16-13" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/></svg>`;
function tresc(c,j,w,h){ // j – numer na planszy, tylko do koloru kształtu; w, h – miejsce na desce
  const pod=c.p?`<span class="pod" style="--l:${c.p.length}">${c.l?`<b>${esc(c.p[0].toUpperCase())}</b>${esc(c.p.slice(1))}`:esc(c.p)}</span>`:'',o=(s,a)=>`<img src="${s}" alt="" draggable="false"${a||''}>`;
  if(c.txt!=null){const t=String(c.txt),l=t.length;return`<canvas class="nap" data-t="${esc(t)}" data-f="${(c.ma?Math.min(h*.5,w*1.5/l,64):Math.min(h*.84,w*1.42/l,104)).toFixed(1)}"></canvas>`}
  if(c.ile){const k=c.ile,kol=k<2?1:k<5?2:3;return`<span class="ile" style="--k:${kol};--r:${Math.ceil(k/kol)}">${o(kal(c.z)).repeat(k)}</span>`}
  if(c.plama)return plama(c.plama)+pod;if(c.ksz)return ksz(c.ksz,KOLK[j%6]);if(c.zeg)return zegar(c.zeg);
  if(c.cien)return o(`${IMG}polacz/c${P.k3(c.cien)}.webp`);return o(kal(c.obr))+pod}
const opis=c=>c.txt!=null?String(c.txt):c.p||(c.ile?c.ile+' obrazków':c.zeg?`zegar ${c.zeg[0]}:${c.zeg[1]||'00'}`:'obrazek');
/* ---------- ekran ---------- */
const mini=(a,b,odl)=>`<div class="lcM" style="--o:${odl}px"><div class="lck st0">${kawalek(a,0,92,66,false,0)}</div><div class="lck st1">${kawalek(b,1,92,66,false,1)}</div></div>`;
const X_=w=>`<button type="button" class="lcz" data-w="${w}" aria-label="Zamknij">×</button>`;
D.body.insertAdjacentHTML('beforeend',`<section id="lac" aria-label="Połącz w pary"><div id="lcT"></div>
 <div id="lcH"><button type="button" id="lcB" aria-label="Wyjdź z gry">${IK.wstecz}</button><div id="lcP" aria-hidden="true"></div><button type="button" id="lcG" aria-label="Powtórz polecenie">${IK.glos}</button></div>
 <div id="lcI"><img src="${IMG}bomba/g_lis_rad.webp" alt=""><p role="status"></p></div>
 <div id="lcK"></div><canvas id="lcC" aria-hidden="true"></canvas><div id="lcR">${IK.reka}</div><div id="lcN" role="status"></div>
 <div class="lcs" id="lcW"><div class="kar">${X_('zamknij')}<h2>Połącz w pary</h2><div id="lcO">${mini({txt:3},{ile:3,z:113},0)}${mini({txt:'blue',ma:1},{plama:'#1f6fe6'},0)}${mini({txt:'A'},{obr:61},17)}</div><p>Złóż puzzle z tego, co do siebie pasuje.</p><div id="lcA" role="group" aria-label="Wiek">${Object.entries(WIEK).map(([k,n])=>`<button type="button" data-wiek="${k}">${n}</button>`).join('')}</div><button type="button" class="lcg" data-w="graj">Gramy!</button><button type="button" class="lcj" data-w="wybor">Wybierz, co łączymy</button></div></div>
 <div class="lcs" id="lcY"><div class="kar">${X_('menu')}<h2>Co łączymy?</h2><div id="lcL"></div></div></div>
 <div class="lcs" id="lcE"><div class="kar"><h2></h2><div id="lcZ"></div><p></p><button type="button" class="lcg" data-w="graj">Jeszcze raz</button><button type="button" class="lcj" data-w="wybor">Wybierz, co łączymy</button><button type="button" class="lcj" data-w="zamknij">Wyjdź</button></div></div></section>`);
const R=Q('#lac'),K=Q('#lcK'),C=Q('#lcC'),X=C.getContext('2d');
const okno=id=>R.querySelectorAll('.lcs').forEach(e=>e.classList.toggle('on','#'+e.id===id));
/* ---------- głos i dźwięki ---------- */
let A=null;const NAG=new Map(),cicho=()=>{try{return typeof muted!=='undefined'&&!!muted}catch(e){return false}};
const ctx=()=>{A=A||new(window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume();return A};
function nag(k){const n=P.plik(k);if(!NAG.has(n))NAG.set(n,fetch(`audio/polacz/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ctx().decodeAudioData(b)).catch(()=>{NAG.delete(n);return null}));return NAG.get(n)}
let mowi=0,zrod=null;async function mow(t,po){ // czyta nagrania po kolei; nowe przerywa stare
  const id=++mowi;try{zrod&&zrod.stop()}catch(e){}zrod=null;if(!cicho())for(const k of t){const b=await nag(k).catch(()=>null);if(id!==mowi)return;if(!b)continue;await new Promise(ok=>{const s=ctx().createBufferSource();s.buffer=b;s.connect(A.destination);s.onended=ok;s.start();zrod=s;setTimeout(ok,b.duration*1000+150)});if(id!==mowi)return}
  if(po)po()}
function dz(k,v){if(cicho())return;try{const c=ctx(),t=c.currentTime,ton=(f,d,o,g,ty,f2)=>{const s=c.createOscillator(),q=c.createGain();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t+o);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+o+d);q.gain.setValueAtTime(.0001,t+o);q.gain.exponentialRampToValueAtTime(g,t+o+.012);q.gain.exponentialRampToValueAtTime(.0008,t+o+d);s.connect(q).connect(c.destination);s.start(t+o);s.stop(t+o+d+.05)};
  if(k==='bierz')ton(420,.07,0,.07,'sine',620);else if(k==='para'){const b=[523,587,659,698,784,880][v||0];ton(b,.16,0,.11);ton(b*1.5,.26,.09,.10)}else if(k==='zle'){ton(240,.16,0,.09,'sine',170);ton(180,.2,.13,.08,'sine',130)}else if(k==='hura')[523,659,784,1047,1319].forEach((f,i)=>ton(f,.25,i*.09,.11));else if(k==='gw')ton(1047+v*140,.2,0,.08,'sine')}catch(e){}}
/* ---------- stan ---------- */
let G=null,S=null,W=null,raf=0,ost=0,ISK=[],dpr=1,vw=0,vh=0; // G – gra, S – plansza, W – kawałek w palcach
let wiek='maly';const lat=()=>{try{return typeof latGracza!=='undefined'?latGracza:0}catch(e){return 0}};
function start(){S=null;G=null;W=null;K.innerHTML='';R.classList.remove('gra');okno('#lcW');const l=lat();wiek=odcz('wypatrz.lacz.wiek',l>0?l<6?'maly':l<8?'sredni':'duzy':'maly');if(!WIEK[wiek])wiek='maly';wiekUi()}
function wiekUi(){R.querySelectorAll('#lcA button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wiek===wiek))}
const IKR={ile:'<b>3</b>',ang:plama('#1f6fe6'),lit:'<b>A</b>',cien:`<img src="${IMG}polacz/c044.webp" alt="">`,pol:`<svg viewBox="0 0 60 60"><clipPath id="lcqp"><path d="${obrys(38,58,0,false).d}"/></clipPath><image href="${kal(41)}" x="8" y="1" width="58" height="58" clip-path="url(#lcqp)"/></svg>`,je:`<img src="${kal(44)}" alt="">`,para:`<img src="${kal(129)}" alt="">`,ksz:ksz('trojkat','#ffb020'),przec:`<img src="${kal(81)}" alt="">`,mala:'<b>Aa</b>',slo:'<b class="m">cat</b>',dod:'<b class="m">2+1</b>',zeg:zegar([3,0])};
function wybor(){Q('#lcL').innerHTML=Object.keys(P.ROD).filter(k=>P.ROD[k].poz.includes(wiek)).map(k=>`<button type="button" data-rodzaj="${k}"><i>${IKR[k]}</i><span>${P.ROD[k].n}</span></button>`).join('');okno('#lcY')}
function graj(rodzaj){const st=odcz('wypatrz.lacz.byly',[]);G={rodzaj:rodzaj||'',wiek,pl:P.gra(wiek,rodzaj||'',Math.floor(Math.random()*4294967295),st),nr:0,gw:[]};if(!rodzaj)zap('wypatrz.lacz.byly',[...st,...G.pl.map(p=>p.rodzaj)].slice(-18));okno('');R.classList.add('gra');plansza()}
function pasek(){Q('#lcP').innerHTML=G.pl.map((_,i)=>{const g=G.gw[i];return`<i class="${i===G.nr&&g==null?'ja':''}">${g==null?'':[1,2,3].map(k=>`<u class="${k<=g?'on':''}">${GW}</u>`).join('')}</i>`}).join('')}
function plansza(){
  const p=G.pl[G.nr],n=p.pary.length,rz=[p.pary.map((_,i)=>i),[]];p.prawe.forEach((i,j)=>{rz[1][i]=j});
  S={p,n,rz,ok:Array(n).fill(0),ile:0,bl:0,pom:Array(n).fill(0),wyb:null,t:0,rusz:false,stop:false,uk:null};W=null; // rz[strona][i] – w którym rzędzie leży kawałek
  const kar=(c,i,str)=>`<button type="button" class="lck st${str} r-${p.rodzaj}" data-i="${i}" data-s="${str}" aria-label="${esc(opis(c))}"></button>`;
  K.innerHTML=p.pary.map((x,i)=>kar(x[0],i,0)).join('')+p.prawe.map(i=>kar(p.pary[i][1],i,1)).join('');
  Q('#lcI p').textContent=P.ROD[p.rodzaj].i;Q('#lcI').className='';void Q('#lcI').offsetWidth;Q('#lcI').className='w';pasek();uklad();K.classList.add('wej');K.querySelectorAll('.lck').forEach(e=>{e.firstChild.style.animationDelay=S.rz[+e.dataset.s][+e.dataset.i]*60+e.dataset.s*40+'ms'});setTimeout(()=>K.classList.remove('wej'),900);
  mow(['i_'+p.rodzaj]);for(const[a,b,g]of p.pary){if(a.g)nag(a.g);if(b.g)nag(b.g);g.forEach(nag)}if(G.nr+1<G.pl.length)nag('i_'+G.pl[G.nr+1].rodzaj);if(!odcz('wypatrz.lacz.umie',false))setTimeout(pokaz,1000)}
/* ---------- układ: w pionie dwie kolumny i łączenie na boki, w poziomie dwa rzędy i łączenie z góry na dół ---------- */
function uklad(){
  vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2,window.devicePixelRatio||1);KL.skala(window.devicePixelRatio||1);C.width=vw*dpr;C.height=vh*dpr;const szer=vw>vh*1.1;R.classList.toggle('szer',szer);if(!S)return;
  const g=Q('#lcI').getBoundingClientRect().bottom-R.getBoundingClientRect().top+(szer?6:10),n=S.n,od=szer?12:Math.max(14,Math.min(26,vh*.022)),H=vh-g-16;let w,h,x0,y0,k=0;
  if(szer){h=Math.min((H-26)/2.25,230);w=Math.min((Math.min(vw-28,1180)-od*(n-1))/n,h*1.3);h=Math.min(h,w*1.1);x0=(vw-(w*n+od*(n-1)))/2;y0=g+Math.max(0,(H-h*2.9)/2)}
  else{k=Math.min(vw,640);w=k*.405;h=Math.min((H-od*(n-1))/n,w*1.03,225);w=Math.min(w,h*1.5);x0=(vw-k)/2+Math.max(10,(k-w*2.52)/2);y0=g+(H-(h*n+od*(n-1)))*.4}
  S.uk={w,h,szer,x0,y0,od,y1:szer?Math.min(vh-14-h,y0+h*1.9):0};K.querySelectorAll('.lck').forEach(e=>{const i=+e.dataset.i,s=+e.dataset.s;e.style.width=w+'px';e.style.height=h+'px';e.innerHTML=kawalek(S.p.pary[i][s],s,w,h,szer,i)});
  const q=S,kol=[...K.querySelectorAll('.lck')].sort((a,b)=>S.rz[+a.dataset.s][+a.dataset.i]-S.rz[+b.dataset.s][+b.dataset.i]),krok=()=>{const e=kol.shift();if(S!==q||!e)return;KL.maluj(e,S.ok[+e.dataset.i]?'ziel':'');setTimeout(krok)};krok(); // po jednym, żeby słabszy telefon się nie zaciął
  K.classList.add('bez');ustaw();void K.offsetWidth;K.classList.remove('bez')}
function poz(i,s){const{w,h,szer,x0,y0,od,y1}=S.uk,r=S.rz[s][i];if(szer){const x=x0+r*(w+od),sr=(y0+y1+h)/2;return[x,S.ok[i]?(s?sr:sr-h):s?y1:y0]}const y=y0+r*(h+od);return[S.ok[i]?(s?vw/2:vw/2-w):s?vw-x0-w:x0,y]}
function ustaw(){K.querySelectorAll('.lck').forEach(e=>{if(W&&W.e===e)return;const[x,y]=e.xy=poz(+e.dataset.i,+e.dataset.s);e.style.transform=`translate(${x}px,${y}px)`})}
const karta=(i,s)=>K.querySelector(`.lck[data-i="${i}"][data-s="${s}"]`);
const styk=(e,[x,y])=>{const{w,h,szer}=S.uk,s=+e.dataset.s;return szer?[x+w/2,s?y:y+h]:[s?x:x+w,y+h/2]}; // środek krawędzi, którą kawałek się łączy
/* ---------- palec ---------- */
const miejsce=e=>{const r=R.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const teraz=e=>{const a=R.getBoundingClientRect(),b=e.getBoundingClientRect();return[b.left-a.left,b.top-a.top]}; // gdzie kawałek jest w tej chwili, także w locie
function nad(x,y,s,zap){let n=null;const{w,h}=S.uk,od=([X0,Y0])=>Math.hypot(Math.max(X0-x,0,x-X0-w),Math.max(Y0-y,0,y-Y0-h));K.querySelectorAll('.lck').forEach(e=>{if(s!=null&&+e.dataset.s!==s||S.ok[+e.dataset.i])return;const d=Math.min(od(teraz(e)),od(e.xy)+1);if(d<=zap&&(!n||d<n.d))n={e,d}});return n&&n.e} // liczy się miejsce, w którym kawałek jest, i to, do którego leci
function wybierz(e){K.querySelectorAll('.wyb').forEach(q=>q.classList.remove('wyb'));S.wyb=e;if(e)e.classList.add('wyb')}
K.addEventListener('pointerdown',ev=>{if(!S||S.stop||W||ev.button>0)return;const[x,y]=miejsce(ev),e=nad(x,y,null,8);if(!e)return;ev.preventDefault();try{K.setPointerCapture(ev.pointerId)}catch(_){}
  dotkniety();const s=+e.dataset.s;if(S.wyb&&+S.wyb.dataset.s!==s){const a=S.wyb;wybierz(null);sprawdz(a,e);return} // drugie dotknięcie
  const byl=S.wyb===e;wybierz(e);dz('bierz');const c=S.p.pary[+e.dataset.i][s];if(c.g)mow([c.g]);W={id:ev.pointerId,e,s,x0:x,y0:y,ox:x-teraz(e)[0],oy:y-teraz(e)[1],ru:false,byl,na:null}});
K.addEventListener('pointermove',ev=>{if(!W||ev.pointerId!==W.id)return;const[x,y]=miejsce(ev);if(!W.ru){if(Math.hypot(x-W.x0,y-W.y0)<9)return;W.ru=true;W.e.classList.add('niesie')}
  const p=[x-W.ox,y-W.oy],a=styk(W.e,p),{w,h}=S.uk;W.e.style.transform=`translate(${p[0]}px,${p[1]}px)`;let n=null;K.querySelectorAll('.lck').forEach(e=>{if(+e.dataset.s===W.s||S.ok[+e.dataset.i])return;const b=styk(e,e.xy),d=Math.min(Math.hypot(a[0]-b[0],a[1]-b[1]),x>e.xy[0]&&x<e.xy[0]+w&&y>e.xy[1]&&y<e.xy[1]+h?8:1e9);if(d<Math.min(w,h)*.52&&(!n||d<n.d))n={e,d}});n=n&&n.e; // najbliższy kawałek, do którego można go przypiąć
  if(n!==W.na){if(W.na)W.na.classList.remove('cel');W.na=n;if(n)n.classList.add('cel')}});
function pusc(ev){if(!W||ev.pointerId!==W.id)return;const w=W;W=null;if(w.na)w.na.classList.remove('cel');w.e.classList.remove('niesie');if(!S)return;if(!w.ru){if(w.byl)wybierz(null);return}
  wybierz(null);if(ev.type==='pointercancel'||!w.na){ustaw();return}sprawdz(w.e,w.na)}
K.addEventListener('pointerup',pusc);K.addEventListener('pointercancel',pusc);R.addEventListener('contextmenu',e=>e.preventDefault());K.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
K.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const b=e.target.closest('.lck');if(!b||!S||S.stop||S.ok[+b.dataset.i])return;e.preventDefault();dotkniety();if(S.wyb&&S.wyb.dataset.s!==b.dataset.s){const a=S.wyb;wybierz(null);sprawdz(a,b)}else{wybierz(S.wyb===b?null:b);const c=S.p.pary[+b.dataset.i][+b.dataset.s];if(c.g)mow([c.g])}});
function dotkniety(){S.t=0;if(!S.rusz){S.rusz=true;Q('#lcR').classList.remove('on');POK.splice(0).forEach(a=>a.cancel())}}
function sprawdz(a,b){ // a – kawałek z palca, b – ten, do którego trafił
  const i=+a.dataset.i,k=+b.dataset.i,s=+a.dataset.s,L=s?b:a,Pp=s?a:b;
  if(i===k){const r=S.rz[1-s][i],j=S.rz[s].indexOf(r);S.rz[s][j]=S.rz[s][i];S.rz[s][i]=r;S.ok[i]=1;S.ile++;ustaw(); // kawałek, który leżał obok, zamienia się miejscami, więc para ma cały rząd dla siebie
    for(const e of[L,Pp])e.classList.remove('pod2','zle');setTimeout(()=>{for(const e of[L,Pp]){e.classList.add('ok');KL.maluj(e,'ziel')}},150);const q=S;setTimeout(()=>{if(S!==q)return;const[x,y]=styk(L,L.xy);iskry(x,y,16,null);dz('para',S.ile-1);if(navigator.vibrate&&!cicho())try{navigator.vibrate(15)}catch(e){}},170);zap('wypatrz.lacz.umie',true);
    const zd=S.p.pary[i][3];if(zd)Q('#lcI p').textContent=zd;const kon=S.ile===S.n;if(kon)S.stop=true;let m=false;const dalej=()=>{if(m||S!==q)return;m=true;if(kon)setTimeout(koniecPl,250)};mow(S.p.pary[i][2],dalej);if(kon)setTimeout(dalej,cicho()?700:4200);return}
  S.bl++;S.pom[+L.dataset.i]++;dz('zle');ustaw();for(const e of[a,b]){e.classList.remove('zle');void e.offsetWidth;e.classList.add('zle');setTimeout(()=>e.classList.remove('zle'),560)}mow(['zle'+(1+S.bl%3)]);
  if(S.pom[+L.dataset.i]>=2){const e=karta(+L.dataset.i,1);L.classList.add('pod2');e.classList.add('pod2');setTimeout(()=>{L.classList.remove('pod2');e.classList.remove('pod2')},2600)}} // po dwóch pomyłkach dobra para się kołysze
function koniecPl(){
  const g=S.bl===0?3:S.bl<3?2:1,ost=G.nr+1>=G.pl.length;G.gw[G.nr]=g;pasek();dz('hura');for(let i=0;i<5;i++)iskry(vw*(.15+.175*i),vh*.45,9,null);const n=Q('#lcN');n.innerHTML=`<b>${['','Dobrze!','Super!','Brawo!'][g]}</b><span>${[1,2,3].map(k=>`<u class="${k<=g?'on':''}" style="animation-delay:${k*130}ms">${GW}</u>`).join('')}</span>`;n.className='on';[1,2,3].slice(0,g).forEach(k=>setTimeout(()=>dz('gw',k),k*130));
  const q=S;mow([ost?'kon':'br'+(1+G.nr%4)]);setTimeout(()=>{if(S!==q)return;n.className='';if(ost){karty();return}K.classList.add('precz');setTimeout(()=>{if(S!==q)return;K.classList.remove('precz');G.nr++;plansza()},330)},1750)}
function karty(){const s=G.gw.reduce((a,b)=>a+b,0),m=G.gw.length*3;S=null;Q('#lcE h2').textContent=s===m?'Komplet gwiazdek!':s>=m*.7?'Świetnie łączysz!':'Wszystko połączone!';Q('#lcZ').innerHTML=G.gw.map(g=>`<div>${[1,2,3].map(k=>`<u class="${k<=g?'on':''}">${GW}</u>`).join('')}</div>`).join('');Q('#lcE p').textContent=`${s} z ${m} gwiazdek`;if(s&&typeof STATS!=='undefined'&&'lacPts' in STATS){STATS.lacPts+=s;commit();Q('#lcE p').textContent+=` · do rankingu +${s} pkt`}Q('#lcE [data-w=graj]').dataset.rodzaj=G.rodzaj;okno('#lcE')}
/* ręka pokazuje na pierwszej parze, jak przysunąć kawałek, dopóki dziecko niczego nie dotknie */
const POK=[];function pokaz(){if(!S||S.rusz||S.stop)return;const a=karta(0,0),b=karta(0,1);if(!a||!b||!a.animate)return;const p=styk(a,a.xy),k=styk(b,b.xy),dx=k[0]-p[0],dy=k[1]-p[1],{w,h}=S.uk,x=a.xy[0]+w*.5,y=a.xy[1]+h*.62,o={duration:2900,iterations:Infinity,easing:'ease-in-out'},t=(a,b)=>`translate(${a}px,${b}px)`;
  a.style.zIndex=4;POK.push(a.firstChild.animate([{transform:t(0,0),offset:0},{transform:t(0,0),offset:.16},{transform:t(dx,dy),offset:.62},{transform:t(dx,dy),offset:.84},{transform:t(0,0),offset:1}],o),Q('#lcR').animate([{opacity:0,transform:t(x,y),offset:0},{opacity:1,transform:t(x,y),offset:.14},{opacity:1,transform:t(x+dx,y+dy),offset:.62},{opacity:1,transform:t(x+dx,y+dy),offset:.8},{opacity:0,transform:t(x+dx,y+dy),offset:.9},{opacity:0,transform:t(x,y),offset:1}],o));POK.push({cancel:()=>{a.style.zIndex=''}})}
/* ---------- iskierki ---------- */
function iskry(x,y,n,k){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=70+Math.random()*190;ISK.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:0,T:.6+Math.random()*.5,r:Math.random()*6,s:7+Math.random()*9,k:k||KOLO[Math.floor(Math.random()*6)]})}}
const gwP=new Path2D('M0-10L2.900-3.900 9.500-3 4.700 1.600 5.900 8.200 0 5-5.900 8.200-4.700 1.600-9.500-3-2.900-3.900Z');
function petla(t){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t-ost)/1000||0);ost=t;if(S&&!S.stop){S.t+=dt;if(S.t>9&&!W){S.t=0;const i=S.ok.indexOf(0);if(i>=0&&S.p){Q('#lcI').classList.remove('w');void Q('#lcI').offsetWidth;Q('#lcI').classList.add('w')}}}
  if(!ISK.length&&!petla.br)return;petla.br=ISK.length>0;X.setTransform(dpr,0,0,dpr,0,0);X.clearRect(0,0,vw,vh);for(const p of ISK){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=430*dt;const f=1-p.t/p.T;if(f<=0)continue;X.save();X.translate(p.x,p.y);X.rotate(p.r+p.t*5);X.scale(p.s/10,p.s/10);X.globalAlpha=Math.min(1,f*2);X.fillStyle=p.k;X.fill(gwP);X.restore()}ISK=ISK.filter(p=>p.t<p.T)}
/* ---------- przyciski ---------- */
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.wiek){wiek=b.dataset.wiek;zap('wypatrz.lacz.wiek',wiek);wiekUi();dz('bierz');return}if(b.dataset.rodzaj!=null&&!b.dataset.w){graj(b.dataset.rodzaj);return}
  switch(b.dataset.w){case 'graj':graj(b.dataset.rodzaj||'');break;case 'wybor':wybor();break;case 'menu':start();break;case 'zamknij':zamknij();break}});
Q('#lcB').onclick=()=>{mow([]);start()};Q('#lcG').onclick=()=>{if(S)mow(['i_'+S.p.rodzaj])};Q('#lcI').onclick=()=>{if(S)mow(['i_'+S.p.rodzaj])};
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on'))uklad()},70)});
function otworz(){R.classList.add('on');start();uklad();KL.maluj(Q('#lcO'));KL.wczytaj().then(()=>{if(!R.classList.contains('on'))return;KL.maluj(Q('#lcO'));if(S)uklad()});ost=performance.now();if(!raf)raf=requestAnimationFrame(petla);nag('zasady')}
function zamknij(){mow([]);cancelAnimationFrame(raf);raf=0;S=null;G=null;W=null;R.classList.remove('on','gra');okno('');}
return{otworz,zamknij,graj,plansza:p=>{G={rodzaj:'',wiek,pl:[p],nr:0,gw:[]};okno('');R.classList.add('gra');plansza()},get S(){return S},get G(){return G},karta};
})();
