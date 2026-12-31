'use strict';
/* ---------- KOD QR ---------- mały generator bez bibliotek: tekst do 106 znaków, korekcja M, wersje 1–6. QR.svg('https://…') */
window.QR=(()=>{
const T=[[10,[16]],[16,[28]],[26,[44]],[18,[32,32]],[24,[43,43]],[16,[27,27,27,27]]],E=new Uint8Array(512),L=new Uint8Array(256);
for(let i=0,x=1;i<255;i++){E[i]=E[i+255]=x;L[x]=i;x<<=1;if(x&256)x^=285}
const mul=(a,b)=>a&&b?E[L[a]+L[b]]:0;
function reszta(d,n){let g=[1];for(let i=0;i<n;i++){const h=[...g,0];for(let j=0;j<g.length;j++)h[j+1]^=mul(g[j],E[i]);g=h}const r=[...d,...Array(n).fill(0)];for(let i=0;i<d.length;i++){const c=r[i];if(c)for(let j=0;j<g.length;j++)r[i+j]^=mul(g[j],c)}return r.slice(d.length)}
function macierz(txt){
  const B=[...new TextEncoder().encode(txt)],v=T.findIndex(([,b])=>b.reduce((a,c)=>a+c,0)>=B.length+2);if(v<0)throw Error('za długi tekst');const [ec,bl]=T[v],n=21+4*v,ile=bl.reduce((a,c)=>a+c,0);
  let bity='0100'+B.length.toString(2).padStart(8,'0')+B.map(b=>b.toString(2).padStart(8,'0')).join('');bity+='0'.repeat(Math.min(4,ile*8-bity.length));while(bity.length%8)bity+='0';const D=bity.match(/.{8}/g).map(b=>parseInt(b,2));for(let i=0;D.length<ile;i++)D.push(i%2?17:236);
  let o=0;const bd=bl.map(k=>D.slice(o,o+=k)),be=bd.map(d=>reszta(d,ec)),W=[];for(let i=0;i<Math.max(...bl);i++)for(const d of bd)if(i<d.length)W.push(d[i]);for(let i=0;i<ec;i++)for(const d of be)W.push(d[i]);
  const M=Array.from({length:n},()=>Array(n).fill(null)),S=(x,y,k)=>{if(x>=0&&y>=0&&x<n&&y<n)M[y][x]=k};
  for(const[a,b]of[[0,0],[n-7,0],[0,n-7]])for(let y=-1;y<8;y++)for(let x=-1;x<8;x++)S(a+x,b+y,x>=0&&y>=0&&x<7&&y<7&&(x===0||y===0||x===6||y===6||(x>1&&x<5&&y>1&&y<5)));
  if(v){const c=n-7;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)S(c+x,c+y,Math.max(Math.abs(x),Math.abs(y))!==1)}
  for(let i=8;i<n-8;i++){M[6][i]=M[i][6]=i%2===0}
  const FM=[];for(let i=0;i<9;i++)for(const[x,y]of[[8,i],[i,8]])if(M[y][x]===null){M[y][x]=false;FM.push(1)}for(let i=0;i<8;i++){M[8][n-1-i]=false;M[n-1-i][8]=false}M[n-8][8]=true;
  const wolne=M.map(w=>w.map(k=>k===null)),BI=W.map(b=>b.toString(2).padStart(8,'0')).join('');let i=0,wg=true;
  for(let x=n-1;x>0;x-=2){if(x===6)x--;for(let k=0;k<n;k++){const y=wg?n-1-k:k;for(const c of[x,x-1])if(wolne[y][c])M[y][c]=BI[i++]==='1'}wg=!wg}
  const F=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>((y>>1)+Math.floor(x/3))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
  let naj=null,ow=1e9;for(let m=0;m<8;m++){
    const Q=M.map((w,y)=>w.map((k,x)=>wolne[y][x]&&F[m](x,y)===0?!k:k));let f=m,r=m<<10;for(let j=14;j>=10;j--)if(r>>j&1)r^=1335<<(j-10);f=((m<<10)|r)^21522; // poziom M ma bity 00
    const b=j=>!!(f>>j&1);for(let j=0;j<6;j++)Q[j][8]=b(j);Q[7][8]=b(6);Q[8][8]=b(7);Q[8][7]=b(8);for(let j=9;j<15;j++)Q[8][14-j]=b(j);for(let j=0;j<8;j++)Q[8][n-1-j]=b(j);for(let j=8;j<15;j++)Q[n-15+j][8]=b(j);Q[n-8][8]=true;
    let k=0,cz=0;for(let y=0;y<n;y++)for(const g of[x=>Q[y][x],x=>Q[x][y]]){let s=1;for(let x=1;x<=n;x++){if(x<n&&g(x)===g(x-1))s++;else{if(s>4)k+=s-2;s=1}}}for(let y=0;y<n;y++)for(let x=0;x<n;x++){cz+=Q[y][x];if(x&&y&&Q[y][x]===Q[y-1][x]&&Q[y][x]===Q[y][x-1]&&Q[y][x]===Q[y-1][x-1])k+=3}k+=Math.floor(Math.abs(cz/n/n-.5)*20)*10;if(k<ow){ow=k;naj=Q}}
  return naj}
function svg(t){const m=macierz(t),n=m.length;let d='';m.forEach((w,y)=>w.forEach((k,x)=>{if(k)d+=`M${x+3} ${y+3}h1v1h-1z`}));return `<svg viewBox="0 0 ${n+6} ${n+6}" role="img" aria-label="Kod QR z linkiem do pokoju" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#0b1a4a"/></svg>`}
return{macierz,svg}})();
