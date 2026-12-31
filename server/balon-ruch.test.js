'use strict';
// Uruchom: node --test server/balon-ruch.test.js   (reguły rozpoznawania ćwiczeń z site/balon-ruch.js na sztucznej postaci)
const test=require('node:test'),assert=require('node:assert'),B=require('../site/balon-ruch.js');
const PR=9/16,FPS=20;let ziarno=7;const los=()=>{ziarno=(ziarno*16807)%2147483647;return ziarno/2147483647};
/* postać w pionowym kadrze; w – wzrost jako ułamek obrazu; q: przysiad 0..1, skok (ułamek wzrostu), rece kąt w stopniach od pionu w dół (180 = nad głową), klask 0..1, rozkrok, kolanoL/P 0..1 */
function postac(w,q={},szum=.002){
  const L=Array.from({length:33},()=>({x:.5,y:.5,visibility:.99})),{przysiad=0,skok=0,rece=12,klask=0,rozkrok=.05,kolanoL=0,kolanoP=0,x=0,widok=1}=q,U=w*.245,LY=w*.245,TU=w*.29,dno=.93-skok*w,u=n=>(n+(los()-.5)*2*szum);
  const noga=(U+LY)*(1-.52*przysiad),bioY=dno-Math.sqrt(Math.max(.0001,noga*noga-(rozkrok*w)**2)),bark=bioY-TU*(1-.12*przysiad),P=(i,X,Y,v)=>{L[i]={x:u(.5+x+X/PR),y:u(Y),visibility:v??.99*widok}};
  P(0,0,bark-w*.12);for(let i=1;i<11;i++)P(i,(i%2?.02:-.02),bark-w*.13);
  for(const[s,b,l,d,h,k,st,kol]of[[1,11,13,15,23,25,27,kolanoL],[-1,12,14,16,24,26,28,kolanoP]]){
    const bx=s*w*.105,a=rece*Math.PI/180,rl=w*.165;P(b,bx,bark);const lx=bx+s*Math.sin(a)*rl,ly=bark+Math.cos(a)*rl,dx=lx+s*Math.sin(a)*rl*.95,dy=ly+Math.cos(a)*rl*.95;P(l,lx,ly);P(d,dx*(1-klask)+s*w*.02*klask,dy*(1-klask)+(bark-w*.30)*klask);
    const hx=s*w*.06;P(h,hx,bioY);const sx=s*(w*.06+rozkrok*w*.8),ky=bioY+(dno-bioY)*.5-kol*U*.95*1.05,kx=(hx+sx)/2+s*przysiad*w*.09;P(k,kx,kol?bioY+U*(1-kol*1.02):ky);P(st,kol?hx:sx,kol?bioY+U*(1-kol*1.02)+LY*.95:dno);
  }return L}
const fala=(t,T)=>.5-.5*Math.cos(2*Math.PI*t/T); // 0→1→0 w czasie T
function graj(rodzaj,sek,f,{w=.7,opcje,szum}={}){
  const K=[];for(let i=0;i<20;i++)K.push(B.cialo(postac(w,{},szum),PR));const li=B.licznik(rodzaj,B.wzor(K),opcje),g=B.gladko();let n=0;for(let i=0;i<sek*FPS;i++){const t=i/FPS,l=postac(w,f(t),szum);if(li.krok(g(l,t*1000),PR,t*1000).rep)n++}assert.equal(li.razem,n);return n}
for(const w of[.45,.6,.8])test(`pięć ćwiczeń po 6 powtórzeń, wzrost na obrazie ${w}`,()=>{
  assert.equal(graj('przysiad',12.4,t=>({przysiad:t<12?.72*fala(t,2):0}),{w}),6);
  assert.equal(graj('skok',6.6,t=>{const u=t%1;return{skok:t<6&&u<.5?.16*Math.sin(Math.PI*u/.5):0,przysiad:t<6&&u>.62?.25*fala(u-.62,.38):0,rece:20}},{w}),6);
  assert.equal(graj('pajac',8,t=>{const f=t<7.2?fala(t,1.2):0;return{rozkrok:.05+.30*f,rece:12+150*f}},{w}),6);
  assert.equal(graj('klask',8,t=>{const f=t<7.2?fala(t,1.2):0;return{rece:60+100*f,klask:f>.8?(f-.8)/.2:0}},{w}),6);
  assert.equal(graj('kolana',7,t=>{const n=Math.floor(t),f=t<6?fala(t-n,1):0;return n%2?{kolanoP:f}:{kolanoL:f}},{w}),6);
});
test('przypadkowe ruchy nie dają punktów',()=>{
  const nic=t=>({x:.01*Math.sin(t),rece:12+10*Math.sin(t*2)});for(const r of Object.keys(B.CWICZENIA))assert.equal(graj(r,12,nic,{szum:.004}),0,r+' na stojąco');
  assert.equal(graj('przysiad',10,t=>({przysiad:.22*fala(t,1)})),0,'lekkie uginanie kolan');
  assert.equal(graj('przysiad',10,t=>({rozkrok:.05+.30*fala(t,1.2),rece:12+150*fala(t,1.2)})),0,'pajacyki to nie przysiady');
  assert.equal(graj('skok',10,t=>({przysiad:.7*fala(t,2)})),0,'przysiady to nie podskoki');
  assert.equal(graj('skok',10,t=>({skok:.018*fala(t,1)})),0,'wspinanie na palce');
  assert.equal(graj('pajac',10,t=>({rece:12+150*fala(t,1)})),0,'same ręce');assert.equal(graj('pajac',10,t=>({rozkrok:.05+.30*fala(t,1)})),0,'same nogi');
  assert.equal(graj('klask',10,t=>({rece:12+158*fala(t,1)})),0,'ręce w górze bez klaśnięcia');
  assert.equal(graj('kolana',10,t=>({przysiad:.7*fala(t,2)})),0,'przysiady to nie kolana');
});
test('jeden ruch to jeden punkt, nawet gdy dziecko zatrzyma się w połowie albo drży',()=>{
  assert.equal(graj('przysiad',6,t=>({przysiad:t<1?.72*fala(t,2):t<4?.72+.06*Math.sin(t*30):t<5?.72*fala(t-3,2):0}),{szum:.005}),1);
  assert.equal(graj('klask',5,t=>({rece:t<1?60+100*t:160,klask:t>1&&t<4?.93+.07*Math.sin(t*25):0})),1,'trzymanie rąk nad głową');
});
test('łatwiejszy wariant zalicza mniejszy ruch',()=>{const f=t=>({przysiad:t<8?.40*fala(t,2):0});assert.equal(graj('przysiad',8.4,f),0);assert.equal(graj('przysiad',8.4,f,{opcje:{latwiej:true}}),4)});
test('gdy nie widać nóg, nic się nie liczy; ustawianie podpowiada, co zrobić',()=>{
  assert.equal(graj('przysiad',8,t=>({przysiad:.72*fala(t,2),widok:.3})),0);
  const u=(w,q,m)=>B.ustaw(postac(w,q),PR,m).co;assert.equal(B.ustaw(null,PR).co,'brak');assert.equal(u(.7),'ok');assert.equal(u(.28),'blizej');assert.equal(u(.7,{x:-.36}),'bok');assert.equal(u(.7,{widok:.2}),'glowa');
  const bez=postac(.7);bez[27].visibility=bez[28].visibility=.1;assert.equal(B.ustaw(bez,PR).co,'dalej');assert.equal(B.ustaw(bez,PR,true).co,'ok','do klaskania nóg nie trzeba');
});
