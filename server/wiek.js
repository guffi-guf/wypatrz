'use strict';
// Wiek graczy w pokojach. Telefon podaje wiek z profilu, serwer pamięta z niego tylko grupę i każdemu daje zadania na jego poziomie.
// Kto nie podał wieku, gra na poziomie wybranym przez gospodarza. Gospodarz może wyrównanie wyłączyć (rowno:false) i wtedy wszyscy mają to samo.
const GR=['maly','sredni','duzy','dorosly'];
const grupa=l=>!Number.isInteger(l)||l<1||l>120?'':l<6?'maly':l<8?'sredni':l<13?'duzy':'dorosly';
/* grupa, według której gra ta osoba; '' – poziom pokoju */
const gr=(r,p)=>r.rowno===false?'':p.gr||'';
/* ile grup starsza od najmłodszego w pokoju; do forów */
const starszy=(r,p)=>{const g=r.players.map(q=>GR.indexOf(gr(r,q))).filter(i=>i>=0),i=GR.indexOf(gr(r,p));return i<0||!g.length?0:i-Math.min(...g)};
const mlodszy=(r,p)=>{const g=r.players.map(q=>GR.indexOf(gr(r,q))).filter(i=>i>=0),i=GR.indexOf(gr(r,p));return i<0||!g.length?0:Math.max(...g)-i};
/* wspólna obsługa wiadomości „lat” (zmiana wieku) i „rowno” (przełącznik gospodarza); tylko między grami */
const obsluga=(find,spokoj,sync)=>(c,m)=>{const f=find(c);if(!f||!spokoj(f.r))return;const{r,p}=f;if(m.t==='lat')p.gr=c.gr||'';else if(r.host===p.id)r.rowno=!!m.on;else return;sync(r)};
module.exports={GR,grupa,gr,starszy,mlodszy,obsluga};
