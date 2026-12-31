'use strict';
/* ---------- BALONOWY WYŚCIG: rozpoznawanie ćwiczeń ----------
   Dostaje punkty ciała z MediaPipe Pose Landmarker (33 punkty, x i y w ułamkach obrazu) i liczy pełne powtórzenia.
   Nie dotyka kamery ani strony, więc te same reguły sprawdzają testy w Node (server/balon-ruch.test.js).
   Każde ćwiczenie to osobny automat: pozycja wyjściowa → ruch → powrót. Powtórzenie wpada dopiero po powrocie, więc jeden ruch nie da dwóch punktów. */
(function(G){
const NOS=0,BL=11,BP=12,LL=13,LP=14,DL=15,DP=16,HL=23,HP=24,KL=25,KP=26,SL=27,SP=28; // barki, łokcie, dłonie, biodra, kolana, kostki
const CWICZENIA={
  przysiad:{n:'Przysiady',jedno:'Przysiad',pkt:10,opis:'Ugnij kolana i wstań',lzej:'Wystarczy pół przysiadu',trzeba:[BL,BP,HL,HP,KL,KP,SL,SP]},
  skok:{n:'Podskoki',jedno:'Podskok',pkt:10,opis:'Podskocz obiema nogami',lzej:'Wystarczy mały podskok',trzeba:[BL,BP,HL,HP,KL,KP,SL,SP]},
  pajac:{n:'Pajacyki',jedno:'Pajacyk',pkt:10,opis:'Nogi i ręce szeroko, potem razem',lzej:'Zamiast skakać, rób krok w bok',trzeba:[BL,BP,DL,DP,HL,HP,SL,SP]},
  klask:{n:'Klaśnięcia nad głową',jedno:'Klaśnięcie',pkt:5,opis:'Klaśnij wysoko nad głową',lzej:'Możesz siedzieć',trzeba:[NOS,BL,BP,DL,DP,HL,HP]},
  kolana:{n:'Unoszenie kolan',jedno:'Kolano',pkt:5,opis:'Podnoś kolana na zmianę',lzej:'Podnoś kolana trochę niżej',trzeba:[BL,BP,HL,HP,KL,KP]}
};
const sr=(a,b)=>(a+b)/2,odl=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* przelicza punkty na piksele o równych bokach (proporcje obrazu) i na wielkości niezależne od wzrostu i odległości */
function cialo(l,pr){
  const p=l.map(q=>({x:q.x*pr,y:q.y,v:q.visibility==null?(q.v==null?1:q.v):q.visibility})),bark={x:sr(p[BL].x,p[BP].x),y:sr(p[BL].y,p[BP].y)},bio={x:sr(p[HL].x,p[HP].x),y:sr(p[HL].y,p[HP].y)},kos={x:sr(p[SL].x,p[SP].x),y:sr(p[SL].y,p[SP].y)};
  return{p,bark,bio,kos,tul:Math.hypot(bark.x-bio.x,bark.y-bio.y),szer:odl(p[BL],p[BP]),noga:sr(odl(p[HL],p[SL]),odl(p[HP],p[SP]))};
}
const widac=(p,i)=>p[i].v>.5&&p[i].x>-.03&&p[i].y>-.02&&p[i].y<1.02;
/* wygładzanie: szybki ruch przepuszcza, drżenie tłumi */
function gladko(){let s=null,t0=0;return(l,t)=>{if(!s||t-t0>600){s=l.map(q=>({x:q.x,y:q.y,v:q.visibility==null?(q.v==null?1:q.v):q.visibility}));t0=t;return s}const dt=Math.max(1,t-t0);t0=t;s=s.map((a,i)=>{const b=l[i],d=Math.hypot(b.x-a.x,b.y-a.y)/dt*1000,k=1-Math.exp(-dt*(6+60*Math.min(1,d))/1000),v=b.visibility==null?(b.v==null?1:b.v):b.visibility;return{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,v:a.v+(v-a.v)*.5}});return s}}
/* ---------- kalibracja: co podpowiedzieć dziecku i jakie ma wymiary ---------- */
function ustaw(l,pr,tylkoGora){
  if(!l)return{ok:false,co:'brak',txt:'Stań przed telefonem'};
  const c=cialo(l,pr),g=Math.min(c.p[NOS].y,c.p[BL].y,c.p[BP].y),gora=c.p[NOS].y-c.tul*.45,wid=i=>c.p[i].v>.5;
  if(!wid(BL)||!wid(BP)||!wid(NOS))return{ok:false,co:'glowa',txt:'Pokaż twarz i ramiona'};
  if(!wid(HL)||!wid(HP)||c.bio.y>.97)return{ok:false,co:'dalej',txt:'Odejdź krok do tyłu'};
  if(!tylkoGora&&(!wid(SL)||!wid(SP)||Math.max(c.p[SL].y,c.p[SP].y)>.985))return{ok:false,co:'dalej',txt:'Odejdź dalej, żeby było widać stopy'};
  if(gora<-.025)return{ok:false,co:'dalej',txt:'Odejdź dalej, żeby było widać głowę'};
  const wys=(tylkoGora?c.bio.y:c.kos.y)-gora;
  if(wys<(tylkoGora?.22:.38))return{ok:false,co:'blizej',txt:'Podejdź trochę bliżej'};
  const x=c.bio.x/pr;if(x<.22)return{ok:false,co:'bok',txt:'Przesuń się na środek'};if(x>.78)return{ok:false,co:'bok',txt:'Przesuń się na środek'};
  return{ok:true,co:'ok',txt:'Super! Stój prosto',c};
}
/* wzór postawy stojącej: mediana z kilkunastu klatek, dzięki temu progi pasują i do czterolatka, i do rodzica */
function wzor(K){const m=f=>{const a=K.map(f).sort((x,y)=>x-y);return a[a.length>>1]};
  return{tul:m(c=>c.tul),noga:m(c=>c.noga),bioY:m(c=>c.bio.y),barkY:m(c=>c.bark.y),kosY:m(c=>c.kos.y),szer:m(c=>c.szer),lydka:m(c=>sr(c.p[SL].y-c.p[KL].y,c.p[SP].y-c.p[KP].y)),udo:m(c=>sr(c.p[KL].y-c.p[HL].y,c.p[KP].y-c.p[HP].y)),stopy:m(c=>Math.abs(c.p[SL].x-c.p[SP].x))}}
/* ---------- automaty ćwiczeń ---------- */
const MIN_MS={przysiad:550,skok:260,pajac:420,klask:260,kolana:240};
function licznik(rodzaj,W,opcje){
  const C=CWICZENIA[rodzaj],lat=opcje&&opcje.latwiej?.72:1; // łatwiejszy wariant: mniejszy zakres ruchu
  let faza='gora',tF=0,tOst=-1e9,szczyt=0,razem=0,nog='',ref=null,ziemia=null,slepe=0;
  const zalicz=t=>{if(t-tOst<MIN_MS[rodzaj])return false;tOst=t;razem++;return true};
  // zwraca {rep, faza, ile} – ile to 0..1, jak daleko jest ruch; w = czy ciało dobrze widać
  return{get razem(){return razem},krok(l,pr,t){
    const c=cialo(l,pr),p=c.p;if(!C.trzeba.every(i=>widac(p,i))||c.tul<.05){if(++slepe>4){faza='gora';ref=null}return{rep:false,w:false,faza,ile:0}}slepe=0;let rep=false,ile=0;
    if(rodzaj==='przysiad'){ // biodra schodzą względem kostek; w dole muszą zejść wyraźnie, a stopy zostają na ziemi
      const h=c.noga/W.noga,dol=1-(1-.74)*lat,gora=.90;ile=Math.min(1,Math.max(0,(1-h)/(1-dol)));
      if(faza==='gora'&&h<dol){faza='dol';tF=t;szczyt=h}else if(faza==='dol'){szczyt=Math.min(szczyt,h);if(h>gora){if(t-tF>120&&t-tF<6000)rep=zalicz(t);faza='gora'}}
    }else if(rodzaj==='skok'){ // całe ciało, razem ze stopami, idzie w górę i wraca; samo wspięcie na palce albo wyprost po przysiadzie nie wystarcza
      const y=sr(c.bio.y,c.bark.y),k=Math.max(p[SL].y,p[SP].y);if(ziemia===null)ziemia={y:sr(W.bioY,W.barkY),k:W.kosY};
      const dy=(ziemia.y-y)/W.tul,dk=(ziemia.k-k)/W.tul,prog=.17*lat;ile=Math.min(1,Math.max(0,Math.min(dy,dk*1.25)/prog));
      if(faza==='gora'){if(dy>prog&&dk>prog*.72){faza='lot';tF=t;szczyt=dy}else{const a=.05;ziemia.y+=(y-ziemia.y)*(Math.abs(y-ziemia.y)<W.tul*.12?a:a*.25);ziemia.k+=(k-ziemia.k)*(Math.abs(k-ziemia.k)<W.tul*.12?a:a*.4)}}
      else{szczyt=Math.max(szczyt,dy);if(dk<prog*.34){if(t-tF<1100)rep=zalicz(t);faza='gora'}else if(t-tF>1500){faza='gora';ziemia={y,k}}} // za długo „w powietrzu”: dziecko się przesunęło
    }else if(rodzaj==='pajac'){ // nogi szeroko i ręce w górze, potem nogi razem i ręce w dole
      const st=Math.abs(p[SL].x-p[SP].x)/W.tul,rL=(p[BL].y-p[DL].y)/W.tul,rP=(p[BP].y-p[DP].y)/W.tul,s0=Math.min(.95,W.stopy/W.tul),ot=st>Math.max(.95,s0+.32)*lat&&rL>.22*lat&&rP>.22*lat,za=st<Math.max(.72,s0+.16)*(lat<1?.9:1)&&rL<-.25&&rP<-.25;ile=Math.min(1,Math.max(0,(st-.35)/.7));
      if(faza==='gora'&&ot){faza='szeroko';tF=t}else if(faza==='szeroko'&&za){if(t-tF<4000)rep=zalicz(t);faza='gora'}
    }else if(rodzaj==='klask'){ // dłonie spotykają się nad głową, przedtem i potem są rozłączone
      const d=odl(p[DL],p[DP])/W.tul,nad=(p[NOS].y-Math.max(p[DL].y,p[DP].y))/W.tul,raz=d<.42/lat&&nad>.18*lat,osob=d>.85||nad<-.1;ile=nad>-.3?Math.min(1,Math.max(0,1-(d-.3)/1.4)):0;
      if(faza==='gora'&&osob)faza='gotowe';else if(faza==='gotowe'&&raz){rep=zalicz(t);faza='gora'}
    }else if(rodzaj==='kolana'){ // kolana na zmianę: jedno wysoko, drugie na dole; to samo kolano dwa razy pod rząd nie liczy się bez opuszczenia
      const hL=(p[HL].y-p[KL].y)/W.udo+1,hP=(p[HP].y-p[KP].y)/W.udo+1,pr_=.52*lat,m=Math.max(hL,hP),kt=hL>hP?'L':'P',dr=Math.min(hL,hP),st=kt==='L'?[HP,SP]:[HL,SL],stoi=!widac(p,st[1])||odl(p[st[0]],p[st[1]])>W.noga*.84;ile=Math.min(1,Math.max(0,m/pr_));
      if(faza==='gora'&&m>pr_&&dr<pr_*.55&&stoi){faza='kolano';nog=kt;tF=t}else if(faza==='kolano'&&(nog==='L'?hL:hP)<pr_*.5){if(t-tF<3000)rep=zalicz(t);faza='gora'}
    }
    return{rep,w:true,faza,ile};
  }};
}
G.BalonRuch={CWICZENIA,cialo,gladko,ustaw,wzor,licznik,PUNKTY:{NOS,BL,BP,LL,LP,DL,DP,HL,HP,KL,KP,SL,SP}};
if(typeof module!=='undefined')module.exports=G.BalonRuch;
})(typeof window!=='undefined'?window:globalThis);
