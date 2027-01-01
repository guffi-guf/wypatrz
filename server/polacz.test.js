'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),P=require('../site/polacz-pary.js');
const S=path.join(__dirname,'../site/'),znak=c=>JSON.stringify([c.obr,c.txt,c.ile,c.plama,c.cien,c.pol,c.s,c.ksz,c.zeg]);
test('każda plansza ma tyle par, ile trzeba, i żadna karta się nie powtarza',()=>{
  for(const w of Object.keys(P.ILEK))for(const[k,R]of Object.entries(P.ROD))if(R.poz.includes(w))for(let z=1;z<150;z++){const n=3+z%4;if(w==='maly'&&n>4||w==='sredni'&&n>5)continue;const p=P.plansza(k,w,n,z*7919);assert.equal(p.pary.length,n,`${k} ${w} ${n}`);
    const L=new Set(p.pary.map(x=>znak(x[0]))),Q=new Set(p.pary.map(x=>znak(x[1])));assert.equal(L.size,n,k);assert.equal(Q.size,n,k);assert.deepEqual([...p.prawe].sort(),[...Array(n).keys()]);assert.ok(p.prawe.filter((x,i)=>x===i).length<2,'za dużo par naprzeciwko siebie')}});
test('działania i liczenie się zgadzają, a wynik jest tylko jeden',()=>{
  for(const w of['sredni','duzy'])for(let z=1;z<300;z++)for(const[a,b]of P.plansza('dod',w,5,z).pary){const[x,o,y]=a.txt.split(' ');assert.equal(o==='+'?+x+ +y:o==='·'?x*y:x-y,b.txt);assert.ok(b.txt>0)}
  for(let z=1;z<200;z++)for(const[a,b]of P.plansza('ile','sredni',5,z).pary)assert.equal(a.txt,b.ile)});
test('litera zgadza się ze słowem, a pary nie pasują na krzyż',()=>{
  for(const[l,t]of Object.entries(P.LIT))for(const[,p]of t)assert.equal(p[0].toUpperCase(),l);
  for(const k of['je','para','przec'])for(let z=1;z<400;z++){const o=P.plansza(k,'sredni',5,z).pary.flatMap(x=>[x[0].obr,x[1].obr]);assert.equal(new Set(o).size,o.length,k+' powtarza obrazek')}});
test('mieszanka: sześć różnych rodzajów, a najpierw te, których dawno nie było',()=>{
  for(const w of Object.keys(P.ILEK))for(let z=1;z<60;z++){const g=P.gra(w,'',z,[]);assert.equal(g.length,6);assert.equal(new Set(g.map(p=>p.rodzaj)).size,6)}
  const a=P.gra('maly','',5,[]).map(p=>p.rodzaj),b=P.gra('maly','',6,a).map(p=>p.rodzaj),R=Object.keys(P.ROD).filter(k=>P.ROD[k].poz.includes('maly'));for(const k of R)assert.ok(a.includes(k)||b.includes(k),k)});
test('są wszystkie obrazki, cienie i nagrania',()=>{
  const g=new Set(),o=new Set(),c=new Set(),K=x=>{if(x.g)g.add(x.g);for(const k of[x.obr,x.z,x.pol])if(k)o.add(k);if(x.cien)c.add(x.cien)};
  for(const w of Object.keys(P.ILEK))for(const[k,R]of Object.entries(P.ROD)){g.add('i_'+k);if(R.poz.includes(w))for(let z=1;z<500;z++)for(const[a,b,n]of P.plansza(k,w,w==='maly'?4:5,z*31).pary){K(a);K(b);n.forEach(q=>g.add(q))}}
  for(const k of o)assert.ok(fs.existsSync(S+`img/polacz/k${P.k3(k)}.webp`),'obrazek '+k);for(const k of c)assert.ok(fs.existsSync(S+`img/polacz/c${P.k3(k)}.webp`),'cień '+k);for(const k of g)assert.ok(fs.existsSync(S+`audio/polacz/${P.plik(k)}.mp3`),'nagranie '+k)});
