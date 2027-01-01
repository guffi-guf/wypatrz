'use strict';
/* ---------- POŁĄCZ W PARY ----------
   Po lewej i po prawej leżą karty. Dziecko ciągnie palcem sznurek od jednej do drugiej (albo dotyka jednej, a potem drugiej).
   Rodzaje par i losowanie są w polacz-pary.js (LaczPary). Gra to sześć plansz, za każdą do trzech gwiazdek. Otwieranie: Lacz.otworz(). */
window.Lacz=(()=>{
const D=document,Q=s=>D.querySelector(s),P=window.LaczPary,IMG='img/',TAU=6.2832;
const SZN=[['#ff4d5e','#b3152a'],['#ffb020','#a85f00'],['#21b35a','#0b6b30'],['#2b8bff','#0f4aa8'],['#a95cf5','#5a1ea3'],['#ff6fb8','#a82469']],KOLK=['#ff5a6a','#2b8bff','#ffb020','#21b35a','#a95cf5','#ff6fb8'];
const WIEK={maly:'3–5 lat',sredni:'6–7 lat',duzy:'8+ lat'};
const zap=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},odcz=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const GW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.600.9-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.9z" fill="currentColor" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/></svg>';
const IK={wstecz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',glos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/></svg>',
 reka:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 30V10a5 5 0 0 1 10 0v16l12 3c5 1 7 4 6 9l-2 12c-1 6-5 9-11 9h-7c-4 0-7-2-9-5L12 40c-2-3-1-6 1-7s5-1 7 1z" fill="#fff" stroke="#0b1a4a" stroke-width="3.500" stroke-linejoin="round"/></svg>'};
/* ---------- karty ---------- */
const kal=k=>`${IMG}kal/${P.k3(k)}.webp`,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KSZT={kolo:'<circle cx="50" cy="50" r="40"/>',kwadrat:'<rect x="13" y="13" width="74" height="74" rx="5"/>',trojkat:'<path d="M50 12L91 86H9z"/>',serce:'<path d="M50 88C18 64 8 48 8 32 8 18 18 9 29 9c9 0 17 5 21 13C54 14 62 9 71 9c11 0 21 9 21 23 0 16-10 32-42 56z"/>',gwiazda:'<path d="M50 7l13 28 30 4-22 21 6 31-27-15-27 15 6-31L7 39l30-4z"/>',prostokat:'<rect x="26" y="7" width="48" height="86" rx="5"/>'};
const ksz=(f,k)=>`<svg class="ks" viewBox="0 0 100 100" fill="${k}" stroke="#0b1a4a" stroke-width="5" stroke-linejoin="round">${KSZT[f]}</svg>`;
function zegar([h,m]){let t='';for(let i=1;i<=12;i++){const a=i*TAU/12,x=50+Math.sin(a)*34,y=50-Math.cos(a)*34;t+=`<text x="${x.toFixed(1)}" y="${(y+4.3).toFixed(1)}">${i}</text>`}const w=(a,r,g,k)=>`<path d="M50 50L${(50+Math.sin(a)*r).toFixed(1)} ${(50-Math.cos(a)*r).toFixed(1)}" stroke="${k}" stroke-width="${g}" stroke-linecap="round"/>`;return`<svg class="ks ze" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#fff" stroke="#0b1a4a" stroke-width="5"/>${t}${w((h%12+m/60)*TAU/12,17,6,'#e23b36')}${w(m/60*TAU,27,4,'#1f6fe6')}<circle cx="50" cy="50" r="4.500" fill="#0b1a4a"/></svg>`}
const plama=k=>`<svg class="ks" viewBox="0 0 100 100"><path d="M50 9c15-4 30 3 34 16 3 9 11 15 9 28-2 12-10 15-16 24-7 11-19 16-32 12-10-3-18-3-26-12C9 67 6 57 9 45c2-10 9-14 15-22 7-9 15-11 26-14z" fill="${k}" stroke="#0b1a4a" stroke-width="5" stroke-linejoin="round"/><path d="M28 36c4-7 9-11 16-13" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/></svg>`;
function tresc(c,j){ // j – numer na planszy, tylko do koloru kształtu
  const pod=c.p?`<span class="pod" style="--l:${c.p.length}">${c.l?`<b>${esc(c.p[0].toUpperCase())}</b>${esc(c.p.slice(1))}`:esc(c.p)}</span>`:'',o=(s,a)=>`<img src="${s}" alt="" draggable="false"${a||''}>`;
  if(c.txt!=null){const t=String(c.txt),l=t.length;return`<span class="txt${c.ma?' sl':''}" style="--l:${l}">${esc(t)}</span>`}
  if(c.ile){const k=c.ile,kol=k<2?1:k<5?2:3;return`<span class="ile" style="--k:${kol};--r:${Math.ceil(k/kol)}">${o(kal(c.z)).repeat(k)}</span>`}
  if(c.plama)return plama(c.plama)+pod;if(c.ksz)return ksz(c.ksz,KOLK[j%6]);if(c.zeg)return zegar(c.zeg);
  if(c.cien)return o(`${IMG}polacz/c${P.k3(c.cien)}.webp`);if(c.pol)return`<span class="pol s${c.s}"><i style="background-image:url(${kal(c.pol)})"></i></span>`;
  return o(kal(c.obr))+pod}
const opis=c=>c.txt!=null?String(c.txt):c.p||(c.ile?c.ile+' obrazków':c.zeg?`zegar ${c.zeg[0]}:${c.zeg[1]||'00'}`:'obrazek');
/* ---------- ekran ---------- */
const mini=(a,b,i)=>`<div class="lcM"><span>${a}</span><svg viewBox="0 0 60 40" preserveAspectRatio="none"><path d="M0 20C20 ${i%2?-2:40} 40 ${i%2?42:0} 60 20" fill="none" stroke="${SZN[i][1]}" stroke-width="9"/><path d="M0 20C20 ${i%2?-2:40} 40 ${i%2?42:0} 60 20" fill="none" stroke="${SZN[i][0]}" stroke-width="5.500"/></svg><span>${b}</span></div>`;
const X_=w=>`<button type="button" class="lcz" data-w="${w}" aria-label="Zamknij">×</button>`;
D.body.insertAdjacentHTML('beforeend',`<section id="lac" aria-label="Połącz w pary"><div id="lcT"></div>
 <div id="lcH"><button type="button" id="lcB" aria-label="Wyjdź z gry">${IK.wstecz}</button><div id="lcP" aria-hidden="true"></div><button type="button" id="lcG" aria-label="Powtórz polecenie">${IK.glos}</button></div>
 <div id="lcI"><img src="${IMG}bomba/g_lis_rad.webp" alt=""><p role="status"></p></div>
 <div id="lcK"></div><svg id="lcS" aria-hidden="true"></svg><canvas id="lcC" aria-hidden="true"></canvas><div id="lcR">${IK.reka}</div><div id="lcN" role="status"></div>
 <div class="lcs" id="lcW"><div class="kar">${X_('zamknij')}<h2>Połącz w pary</h2><div id="lcO">${mini('3',`<em>${`<img src="${kal(113)}" alt="">`.repeat(3)}</em>`,0)}${mini('<small>blue</small>',plama('#1f6fe6'),3)}${mini('A',`<img src="${kal(61)}" alt="">`,2)}</div><p>Połącz palcem to, co do siebie pasuje.</p><div id="lcA" role="group" aria-label="Wiek">${Object.entries(WIEK).map(([k,n])=>`<button type="button" data-wiek="${k}">${n}</button>`).join('')}</div><button type="button" class="lcg" data-w="graj">Gramy!</button><button type="button" class="lcj" data-w="wybor">Wybierz, co łączymy</button></div></div>
 <div class="lcs" id="lcY"><div class="kar">${X_('menu')}<h2>Co łączymy?</h2><div id="lcL"></div></div></div>
 <div class="lcs" id="lcE"><div class="kar"><h2></h2><div id="lcZ"></div><p></p><button type="button" class="lcg" data-w="graj">Jeszcze raz</button><button type="button" class="lcj" data-w="wybor">Wybierz, co łączymy</button><button type="button" class="lcj" data-w="zamknij">Wyjdź</button></div></div></section>`);
const R=Q('#lac'),K=Q('#lcK'),SV=Q('#lcS'),C=Q('#lcC'),X=C.getContext('2d');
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
let G=null,S=null,W=null,raf=0,ost=0,ISK=[],dpr=1,vw=0,vh=0; // G – gra, S – plansza, W – sznurek w palcach
let wiek='maly';const lat=()=>{try{return typeof latGracza!=='undefined'?latGracza:0}catch(e){return 0}};
function start(){S=null;G=null;W=null;K.innerHTML='';SV.innerHTML='';R.classList.remove('gra');okno('#lcW');const l=lat();wiek=odcz('wypatrz.lacz.wiek',l>0?l<6?'maly':l<8?'sredni':'duzy':'maly');if(!WIEK[wiek])wiek='maly';wiekUi()}
function wiekUi(){R.querySelectorAll('#lcA button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wiek===wiek))}
const IKR={ile:'<b>3</b>',ang:plama('#1f6fe6'),lit:'<b>A</b>',cien:`<img src="${IMG}polacz/c044.webp" alt="">`,pol:`<span class="pol s0"><i style="background-image:url(${kal(41)})"></i></span>`,je:`<img src="${kal(44)}" alt="">`,para:`<img src="${kal(129)}" alt="">`,ksz:ksz('trojkat','#ffb020'),przec:`<img src="${kal(81)}" alt="">`,mala:'<b>Aa</b>',slo:'<b class="m">cat</b>',dod:'<b class="m">2+1</b>',zeg:zegar([3,0])};
function wybor(){Q('#lcL').innerHTML=Object.keys(P.ROD).filter(k=>P.ROD[k].poz.includes(wiek)).map(k=>`<button type="button" data-rodzaj="${k}"><i>${IKR[k]}</i><span>${P.ROD[k].n}</span></button>`).join('');okno('#lcY')}
function graj(rodzaj){const st=odcz('wypatrz.lacz.byly',[]);G={rodzaj:rodzaj||'',wiek,pl:P.gra(wiek,rodzaj||'',Math.floor(Math.random()*4294967295),st),nr:0,gw:[]};if(!rodzaj)zap('wypatrz.lacz.byly',[...st,...G.pl.map(p=>p.rodzaj)].slice(-18));okno('');R.classList.add('gra');plansza()}
function pasek(){Q('#lcP').innerHTML=G.pl.map((_,i)=>{const g=G.gw[i];return`<i class="${i===G.nr&&g==null?'ja':''}">${g==null?'':[1,2,3].map(k=>`<u class="${k<=g?'on':''}">${GW}</u>`).join('')}</i>`}).join('')}
function plansza(){
  const p=G.pl[G.nr],n=p.pary.length;S={p,n,ok:Array(n).fill(0),ile:0,bl:0,pom:Array(n).fill(0),wyb:null,szn:[],t:0,rusz:false,stop:false};W=null;
  const kar=(c,i,str,poz)=>`<button type="button" class="lck st${str} r-${p.rodzaj}" data-i="${i}" data-s="${str}" data-p="${poz}" aria-label="${esc(opis(c))}" style="animation-delay:${poz*55+str*40}ms"><span class="wn">${tresc(c,i)}</span><em></em></button>`;
  K.innerHTML=p.pary.map((x,i)=>kar(x[0],i,0,i)).join('')+p.prawe.map((i,j)=>kar(p.pary[i][1],i,1,j)).join('');SV.innerHTML='';
  Q('#lcI p').textContent=P.ROD[p.rodzaj].i;Q('#lcI').className='';void Q('#lcI').offsetWidth;Q('#lcI').className='w';pasek();uklad();
  mow(['i_'+p.rodzaj]);for(const[a,b,g]of p.pary){if(a.g)nag(a.g);if(b.g)nag(b.g);g.forEach(nag)}if(G.nr+1<G.pl.length)nag('i_'+G.pl[G.nr+1].rodzaj);if(!odcz('wypatrz.lacz.umie',false))setTimeout(pokaz,900)}
/* ---------- układ: w pionie dwie kolumny, w poziomie dwa rzędy ---------- */
function uklad(){
  vw=R.clientWidth;vh=R.clientHeight;if(!vw)return;dpr=Math.min(2,window.devicePixelRatio||1);C.width=vw*dpr;C.height=vh*dpr;SV.setAttribute('viewBox',`0 0 ${vw} ${vh}`);const szer=vw>vh*1.1;R.classList.toggle('szer',szer);if(!S)return;
  const g=Q('#lcI').getBoundingClientRect().bottom-R.getBoundingClientRect().top+(szer?6:10),n=S.n,od=szer?10:Math.max(9,Math.min(18,vh*.016)),H=vh-g-12;let w,h,x0,y0;
  if(szer){w=Math.min((Math.min(vw-28,1180)-od*(n-1))/n,H*.44,230);h=Math.min(w,(H-Math.max(44,H*.17))/2);w=Math.min(w,h*1.25);x0=(vw-(w*n+od*(n-1)))/2;y0=g}
  else{const k=Math.min(vw,640);h=Math.min((H-od*(n-1))/n,k*.40,210);w=Math.min(k*.35,h*1.35);h=Math.min(h,w*1.14);x0=(vw-k)/2+12;y0=g+(H-(h*n+od*(n-1)))*.4}
  S.w=w;S.h=h;S.szer=szer;K.querySelectorAll('.lck').forEach(e=>{const s=+e.dataset.s,i=+e.dataset.p,x=szer?x0+i*(w+od):s?vw-x0-w:x0,y=szer?(s?vh-12-h:y0):y0+i*(h+od);e.style.cssText+=`;left:${x}px;top:${y}px;width:${w}px;height:${h}px;--w:${w}px;--h:${h}px`;e.r={x,y,w,h};e.gn=szer?[x+w/2,s?y:y+h]:[s?x:x+w,y+h/2]});
  S.szn.forEach(z=>{z.a=karta(z.i,0).gn;z.b=karta(z.i,1).gn;rysSz(z)})}
const karta=(i,s)=>K.querySelector(`.lck[data-i="${i}"][data-s="${s}"]`);
/* ---------- sznurek ---------- */
function droga(a,b,zw,szer){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),s=Math.min(70,zw*d*.2);return szer?`M${a[0]} ${a[1]}C${a[0]} ${a[1]+dy*.5} ${b[0]} ${b[1]-dy*.5} ${b[0]} ${b[1]}`:`M${a[0]} ${a[1]}C${a[0]+dx*.45} ${a[1]+s} ${b[0]-dx*.45} ${b[1]+s} ${b[0]} ${b[1]}`}
function nowySz(k){const g=D.createElementNS('http://www.w3.org/2000/svg','g'),[j,c]=SZN[k%6];g.innerHTML=`<path class="c" stroke="${c}"/><path class="k" stroke="${j}"/><path class="p"/><circle r="9" fill="${j}" stroke="${c}"/><circle r="9" fill="${j}" stroke="${c}"/>`;SV.appendChild(g);return g}
function rysSz(z,zw){const d=droga(z.a,z.b,zw==null?1:zw,S.szer);z.g.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));const o=z.g.querySelectorAll('circle');o[0].setAttribute('cx',z.a[0]);o[0].setAttribute('cy',z.a[1]);o[1].setAttribute('cx',z.b[0]);o[1].setAttribute('cy',z.b[1])}
/* ---------- palec ---------- */
const miejsce=e=>{const r=R.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function nad(x,y,s,zap){let n=null;K.querySelectorAll('.lck').forEach(e=>{if(s!=null&&+e.dataset.s!==s||S.ok[+e.dataset.i])return;const r=e.r,dx=Math.max(r.x-x,0,x-r.x-r.w),dy=Math.max(r.y-y,0,y-r.y-r.h),d=Math.hypot(dx,dy);if(d<=zap&&(!n||d<n.d))n={e,d}});return n&&n.e}
function wybierz(e){K.querySelectorAll('.wyb').forEach(q=>q.classList.remove('wyb'));S.wyb=e;if(e)e.classList.add('wyb')}
K.addEventListener('pointerdown',ev=>{if(!S||S.stop||W||ev.button>0)return;const[x,y]=miejsce(ev),e=nad(x,y,null,8);if(!e)return;ev.preventDefault();try{K.setPointerCapture(ev.pointerId)}catch(_){}
  dotkniety();const s=+e.dataset.s;if(S.wyb&&+S.wyb.dataset.s!==s){const a=S.wyb;wybierz(null);sprawdz(a,e,null);return} // drugie dotknięcie
  const byl=S.wyb===e;wybierz(e);dz('bierz');const c=S.p.pary[+e.dataset.i][s];if(c.g)mow([c.g]);W={id:ev.pointerId,e,s,x0:x,y0:y,x,y,ru:false,byl,g:null,na:null}});
K.addEventListener('pointermove',ev=>{if(!W||ev.pointerId!==W.id)return;const[x,y]=miejsce(ev);W.x=x;W.y=y;if(!W.ru){if(Math.hypot(x-W.x0,y-W.y0)<9)return;W.ru=true;W.g=nowySz(S.szn.length)}
  const n=nad(x,y,1-W.s,S.szer?18:22);if(n!==W.na){if(W.na)W.na.classList.remove('cel');W.na=n;if(n)n.classList.add('cel')}rysW()});
function rysW(){const k=W.na?W.na.gn:[W.x,W.y],p=W.e.gn;rysSz({g:W.g,a:W.s?k:p,b:W.s?p:k},.8)}
function pusc(ev){if(!W||ev.pointerId!==W.id)return;const w=W;W=null;if(w.na)w.na.classList.remove('cel');if(!S)return;if(!w.ru){if(w.byl)wybierz(null);return}
  wybierz(null);if(ev.type==='pointercancel'||!w.na){znik(w.g);return}sprawdz(w.e,w.na,w.g)}
K.addEventListener('pointerup',pusc);K.addEventListener('pointercancel',pusc);R.addEventListener('contextmenu',e=>e.preventDefault());K.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
K.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const b=e.target.closest('.lck');if(!b||!S||S.stop||S.ok[+b.dataset.i])return;e.preventDefault();dotkniety();if(S.wyb&&S.wyb.dataset.s!==b.dataset.s){const a=S.wyb;wybierz(null);sprawdz(a,b,null)}else{wybierz(S.wyb===b?null:b);const c=S.p.pary[+b.dataset.i][+b.dataset.s];if(c.g)mow([c.g])}});
function znik(g){if(!g)return;g.classList.add('spada');setTimeout(()=>g.remove(),420)}
function dotkniety(){S.t=0;if(!S.rusz){S.rusz=true;Q('#lcR').classList.remove('on')}}
function sprawdz(a,b,g){
  const i=+a.dataset.i,k=+b.dataset.i,L=+a.dataset.s?b:a,Pp=+a.dataset.s?a:b;
  if(i===k){const z={i,g:g||nowySz(S.szn.length),a:L.gn,b:Pp.gn,t:0},kol=SZN[S.szn.length%6];S.szn.push(z);rysSz(z);S.ok[i]=1;S.ile++;for(const e of[L,Pp]){e.style.setProperty('--s',kol[0]);e.style.setProperty('--sc',kol[1]);e.classList.remove('pod2');e.classList.add('ok');iskry(e.r.x+e.r.w/2,e.r.y+e.r.h/2,9,kol[0])}dz('para',S.ile-1);if(navigator.vibrate&&!cicho())try{navigator.vibrate(15)}catch(e){}zap('wypatrz.lacz.umie',true);
    const zd=S.p.pary[i][3];if(zd)Q('#lcI p').textContent=zd;const kon=S.ile===S.n,q=S;if(kon)S.stop=true;let m=false;const dalej=()=>{if(m||S!==q)return;m=true;if(kon)koniecPl()};mow(S.p.pary[i][2],dalej);if(kon)setTimeout(dalej,cicho()?700:4200);return}
  S.bl++;S.pom[+L.dataset.i]++;dz('zle');for(const e of[a,b]){e.classList.remove('zle');void e.offsetWidth;e.classList.add('zle');setTimeout(()=>e.classList.remove('zle'),520)}if(g)g.classList.add('zly');znik(g);mow(['zle'+(1+S.bl%3)]);
  if(S.pom[+L.dataset.i]>=2){const e=karta(+L.dataset.i,1);L.classList.add('pod2');e.classList.add('pod2');setTimeout(()=>{L.classList.remove('pod2');e.classList.remove('pod2')},2600)}} // po dwóch pomyłkach dobra para się kołysze
function koniecPl(){
  const g=S.bl===0?3:S.bl<3?2:1,ost=G.nr+1>=G.pl.length;G.gw[G.nr]=g;pasek();dz('hura');for(let i=0;i<5;i++)iskry(vw*(.15+.175*i),vh*.45,9,null);const n=Q('#lcN');n.innerHTML=`<b>${['','Dobrze!','Super!','Brawo!'][g]}</b><span>${[1,2,3].map(k=>`<u class="${k<=g?'on':''}" style="animation-delay:${k*130}ms">${GW}</u>`).join('')}</span>`;n.className='on';[1,2,3].slice(0,g).forEach(k=>setTimeout(()=>dz('gw',k),k*130));
  const q=S;mow([ost?'kon':'br'+(1+G.nr%4)]);setTimeout(()=>{if(S!==q)return;n.className='';if(ost){karty();return}K.classList.add('precz');SV.classList.add('precz');setTimeout(()=>{if(S!==q)return;K.classList.remove('precz');SV.classList.remove('precz');G.nr++;plansza()},330)},1750)}
function karty(){const s=G.gw.reduce((a,b)=>a+b,0),m=G.gw.length*3;S=null;Q('#lcE h2').textContent=s===m?'Komplet gwiazdek!':s>=m*.7?'Świetnie łączysz!':'Wszystko połączone!';Q('#lcZ').innerHTML=G.gw.map(g=>`<div>${[1,2,3].map(k=>`<u class="${k<=g?'on':''}">${GW}</u>`).join('')}</div>`).join('');Q('#lcE p').textContent=`${s} z ${m} gwiazdek`;const pk=Lacz.naKoniec&&Lacz.naKoniec(s,G.wiek);if(pk)Q('#lcE p').textContent+=` · ${pk}`;Q('#lcE [data-w=graj]').dataset.rodzaj=G.rodzaj;okno('#lcE')}
/* ręka pokazuje pierwszą parę, dopóki dziecko niczego nie dotknie */
function pokaz(){if(!S||S.rusz||S.stop)return;const a=karta(0,0),b=karta(0,1);if(!a||!b)return;const r=Q('#lcR');r.style.setProperty('--ax',a.gn[0]+'px');r.style.setProperty('--ay',a.gn[1]+'px');r.style.setProperty('--bx',b.gn[0]+'px');r.style.setProperty('--by',b.gn[1]+'px');r.classList.add('on')}
/* ---------- iskierki ---------- */
function iskry(x,y,n,k){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=70+Math.random()*190;ISK.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:0,T:.6+Math.random()*.5,r:Math.random()*6,s:7+Math.random()*9,k:k||SZN[Math.floor(Math.random()*6)][0]})}}
const gwP=new Path2D('M0-10L2.900-3.900 9.500-3 4.700 1.600 5.900 8.200 0 5-5.900 8.200-4.700 1.600-9.500-3-2.900-3.900Z');
function petla(t){raf=requestAnimationFrame(petla);const dt=Math.min(.05,(t-ost)/1000||0);ost=t;if(S&&!S.stop){S.t+=dt;if(S.t>9&&!W){S.t=0;const i=S.ok.indexOf(0);if(i>=0&&S.p){Q('#lcI').classList.remove('w');void Q('#lcI').offsetWidth;Q('#lcI').classList.add('w')}}}
  if(S)for(const z of S.szn)if(z.t<.5){z.t+=dt;rysSz(z,1+Math.sin(z.t*26)*Math.max(0,.5-z.t)*2.6)}
  if(!ISK.length&&!petla.br)return;petla.br=ISK.length>0;X.setTransform(dpr,0,0,dpr,0,0);X.clearRect(0,0,vw,vh);for(const p of ISK){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=430*dt;const f=1-p.t/p.T;if(f<=0)continue;X.save();X.translate(p.x,p.y);X.rotate(p.r+p.t*5);X.scale(p.s/10,p.s/10);X.globalAlpha=Math.min(1,f*2);X.fillStyle=p.k;X.fill(gwP);X.restore()}ISK=ISK.filter(p=>p.t<p.T)}
/* ---------- przyciski ---------- */
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.wiek){wiek=b.dataset.wiek;zap('wypatrz.lacz.wiek',wiek);wiekUi();dz('bierz');return}if(b.dataset.rodzaj!=null&&!b.dataset.w){graj(b.dataset.rodzaj);return}
  switch(b.dataset.w){case 'graj':graj(b.dataset.rodzaj||'');break;case 'wybor':wybor();break;case 'menu':start();break;case 'zamknij':zamknij();break}});
Q('#lcB').onclick=()=>{mow([]);start()};Q('#lcG').onclick=()=>{if(S)mow(['i_'+S.p.rodzaj])};Q('#lcI').onclick=()=>{if(S)mow(['i_'+S.p.rodzaj])};
let ot=0;addEventListener('resize',()=>{clearTimeout(ot);ot=setTimeout(()=>{if(R.classList.contains('on'))uklad()},70)});
function otworz(){R.classList.add('on');start();uklad();ost=performance.now();if(!raf)raf=requestAnimationFrame(petla);nag('zasady')}
function zamknij(){mow([]);cancelAnimationFrame(raf);raf=0;S=null;G=null;W=null;R.classList.remove('on','gra');okno('');if(Lacz.poWyjsciu)Lacz.poWyjsciu()}
return{otworz,zamknij,graj,plansza:p=>{G={rodzaj:'',wiek,pl:[p],nr:0,gw:[]};okno('');R.classList.add('gra');plansza()},get S(){return S},get G(){return G},karta,naKoniec:null,poWyjsciu:null};
})();
