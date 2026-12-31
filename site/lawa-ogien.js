'use strict';
/* ---------- PODŁOGA TO LAWA: płynąca lawa (WebGL 2) ----------
   Jedno płótno poza ekranem rysuje dwie rzeczy: tło (jezioro lawy ze spękaną skorupą) i goniącą falę (jęzory lawy).
   Gra kopiuje je na swoje płótno. Skorupa powstaje raz, na starcie, na karcie graficznej, więc nie trzeba pobierać tekstur.
   Gdy telefon nie ma WebGL 2, start() zwraca null, a gra używa obrazków lawa1.webp i lawa2.webp. */
window.LawaOgien=(()=>{
const W=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
/* skorupa: r,g – nachylenie, b – odległość od pęknięcia, a – łagodny szum; brzegi pasują do siebie */
const SKORUPA=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
float h(vec2 p){p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(mod(i,n)),h(mod(i+vec2(1,0),n)),f.x),mix(h(mod(i+vec2(0,1),n)),h(mod(i+1.,n)),f.x),f.y);}
float fbm(vec2 p,float n){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p+float(i)*3.,n);p*=2.;n*=2.;a*=.5;}return s;}
vec2 pt(vec2 c,float n){c=mod(c,n);return .12+.76*vec2(h(c+.5),h(c+7.7));}
float kraw(vec2 p,float n){vec2 i=floor(p),f=fract(p),mg=vec2(0),mr=vec2(0);float md=9.;
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+pt(i+g,n)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=9.;for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){vec2 g=mg+vec2(x,y),r=g+pt(i+g,n)-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return md;}
vec2 pole(vec2 u){vec2 w=vec2(fbm(u*4.+1.,4.),fbm(u*4.+vec2(5.,2.),4.))-.5;float a=kraw((u+w*.16)*4.,4.),b=kraw((u+w*.10)*11.,11.),c=min(1.,a*2.6)*mix(.62,1.,min(1.,b*5.));
 float sz=.5+.5*sin(fbm(u*3.+2.,3.)*70.+w.x*30.),k=smoothstep(.0,.30,c);return vec2(k*.55+fbm(u*14.,14.)*.40+sz*.13*k+vn(u*90.,90.)*.05,c);}
void main(){float e=1./900.;vec2 a=pole(v);float x=pole(v+vec2(e,0)).x,y=pole(v+vec2(0,e)).x;o=vec4(clamp(.5+vec2(a.x-x,a.x-y)*4.6,0.,1.),a.y,fbm(v*3.+4.,3.));}`;
const LAWA=`#version 300 es
precision highp float;precision highp int;in vec2 v;out vec4 o;
uniform sampler2D T;uniform vec2 R,prz;uniform float t,q,e,poz,moc,jas,je;uniform int tryb;uniform vec4 bab[6];
/* barwa rozgrzanej skały: czarna, ciemnoczerwona, pomarańczowa, żółta, prawie biała */
vec3 zar(float x){x=clamp(x,0.,1.35);vec3 c=mix(vec3(.010,.004,.004),vec3(.20,.008,.001),smoothstep(.0,.28,x));c=mix(c,vec3(.72,.065,.004),smoothstep(.22,.50,x));c=mix(c,vec3(1.,.25,.014),smoothstep(.45,.72,x));c=mix(c,vec3(1.,.60,.10),smoothstep(.68,.98,x));return mix(c,vec3(1.,.90,.55),smoothstep(.95,1.32,x));}
vec4 pr(vec2 u,vec2 f,float s){float a=fract(t*s),b=fract(t*s+.5);return mix(texture(T,u-f*a),texture(T,u+vec2(.37,.61)-f*b),abs(2.*a-1.));}
float h(float n){return fract(sin(n*91.345)*47453.5);}
vec3 skora(vec3 n,float c,float L){vec3 s=normalize(vec3(-.45,.62,.64)),w=normalize(s+vec3(0,.62,.78));float d=max(0.,dot(n,s)),b=pow(max(0.,dot(n,w)),26.);return vec3(.036,.030,.029)*(.12+1.7*d*d)*(.6+.9*L)+vec3(.62,.50,.44)*b*.085;}
void main(){
 vec2 p=vec2(v.x*R.x,(1.-v.y)*R.y); // piksele jak w CSS, y w dół
 if(tryb<1||tryb>1){ // jezioro
  vec2 u=(p-prz)*vec2(1.,1.36)/q;vec2 f=vec2(0);vec4 s;float L,M;
  if(tryb>1){u=v;s=texture(T,u);L=texture(T,u+.31).a;M=texture(T,u+vec2(.6,.2)).a;}
  else{vec4 k=texture(T,u*.23+vec2(t*.0016,-t*.0011));f=(k.ra-vec2(.5,.47))*vec2(.12,.55)+vec2(.02,.09);s=pr(u,f,.055);L=texture(T,u*.37+vec2(.2,.7)-vec2(t*.0026,t*.0044)).a;M=texture(T,u*1.7-f*sin(t*.05)).a;}
  vec3 n=vec3((s.rg-.5)*3.6*vec2(1.,-1.),1.);float c=s.b,g=(L-.47)*2.4+je;
  for(int i=0;i<6;i++){vec4 b=bab[i];if(b.z<=0.)continue;vec2 d=(p-b.xy)*vec2(1.,1.28)/b.z;float r=length(d);if(r>1.7)continue;
   float w=b.w;if(w<.8){float a=smoothstep(0.,.55,w),k=smoothstep(1.,.86,r)*a;n.xy=mix(n.xy,n.xy*.5+vec2(d.x,-d.y)*2.6*r,k);c=mix(c,.13+.40*(1.-r*r)*smoothstep(.85,.35,w),k);c=mix(c,c*.35,smoothstep(.5,.0,abs(r-1.05))*a);}
   else{float a=(w-.8)/.2;c=mix(c,0.,smoothstep(.55,.0,abs(r-.7-a*.9))*(1.-a));c=mix(c,0.,smoothstep(.95,.2,r)*(1.-a));}}
  n=normalize(n);
  float sk=smoothstep(.05,.44,c*1.02-g*.62+(M-.47)*.5),pul=.03*sin(t*1.3+L*22.),x=mix(1.0,.60,smoothstep(.0,.34,c-g*.20))+pul+(M-.47)*.30;
  x=mix(x+.03,x*.19+(M-.42)*.20,sk);x+=.34*exp(-c*13.)+(n.x*.3+n.y*.5)*.12;
  vec3 k=zar(x*jas)+skora(n,c,L)*sk;o=vec4(pow(k,vec3(.4545)),1.);return;}
 /* fala: s – głębokość w lawie, a – wzdłuż czoła */
 float s=poz>.5?e-p.x:p.y-e,a=poz>.5?p.y:p.x,U=min(R.x,R.y)*.30,m=-1e4;a+=(texture(T,vec2(a,s)/(U*3.4)+t*.004).a-.47)*U*.55;
 for(int j=0;j<3;j++){float S=U*(j==0?1.:j==1?.62:.36),z=a/S+float(j)*3.7+.3;for(int i=-1;i<2;i++){float id=floor(z)+float(i),r=h(id+float(j)*31.),x=z-id-.5-(r-.5)*.5,w=.58+.26*h(id*1.7+4.+float(j));
   float ph=t*(.55+.5*r)*(1.+moc*.8)+r*40.,wy=S*(.18+.22*(.5+.5*sin(ph))+.12*moc)*(j==0?1.:j==1?1.10:1.45),k=1.-x*x/(w*w);if(k<=0.||j>0&&h(id+9.+float(j)*5.)<.35)continue;float dd=s+wy*sqrt(k)*1.25-(j>0?S*.05:0.),kk=S*.10,hh=max(kk-abs(m-dd),0.)/kk;m=max(m,dd)+(m<-1e3?0.:hh*hh*kk*.25);}}
 float al=smoothstep(-.6,1.1,m);if(al<=0.){o=vec4(0);return;}
 vec2 u=poz>.5?vec2(a,-(s))/q:vec2(a,s)/q;u*=vec2(1.55,1.25);float pr_=.10+.10*moc;
 vec4 k=pr(u*vec2(1.,.62)+vec2(0,t*pr_*.35),vec2((texture(T,u*.3).a-.47)*.5,-.55),pr_),k2=texture(T,u*.45+vec2(.13,t*pr_*.18));
 vec2 dn=(k.rg-.5)*3.4;float ko=1.-exp(-max(m,0.)/(U*.16)),W=U*.34*ko;vec2 gr=vec2(dFdx(W),dFdy(W))*(1./max(dFdx(p.x),1e-3));gr=clamp(gr,-2.2,2.2);vec3 n=normalize(vec3(-gr+vec2(dn.x,-dn.y),1.));
 float c=k.b,br=exp(-m/(U*.050)),gor=exp(-m/(U*.34)),sk=smoothstep(.22,.66,c-(k2.a-.47)*2.2-.06-moc*.14+(k.a-.47)*.5)*smoothstep(U*.05,U*.34,m);
 float x=mix(1.02,.70,smoothstep(0.,.42,c-(k2.a-.47)*.8))+.10*moc;x+=(k.a-.47)*.34;x=mix(x,x*.34,sk);x+=.26*exp(-c*11.)+br*.36+gor*.05+n.y*.07;
 float cie=clamp(dot(n,normalize(vec3(-.4,.7,.55))),0.,1.);x*=.76+.32*cie;
 vec3 kk=zar(x*jas)+skora(n,c,k2.a)*sk+vec3(1.,.72,.40)*pow(max(0.,dot(n,normalize(vec3(-.25,.78,.60)))),30.)*.20*(1.-br);
 o=vec4(pow(kk,vec3(.4545))*al,al);}`;
function start(){
  let c,g;try{c=document.createElement('canvas');g=c.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:'high-performance'})}catch(e){}if(!g)return null;
  const prog=f=>{const P=g.createProgram();for(const[ty,s]of[[g.VERTEX_SHADER,W],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(ty);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(P,h)}g.bindAttribLocation(P,0,'p');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P));return P};
  let P,L,zly=false;
  function przygotuj(){
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    const N=1024,T=g.createTexture(),F=g.createFramebuffer(),B=prog(SKORUPA);g.bindTexture(g.TEXTURE_2D,T);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,N,N,0,g.RGBA,g.UNSIGNED_BYTE,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
    g.bindFramebuffer(g.FRAMEBUFFER,F);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,T,0);g.viewport(0,0,N,N);g.disable(g.BLEND);g.useProgram(B);g.drawArrays(g.TRIANGLES,0,3);g.bindFramebuffer(g.FRAMEBUFFER,null);g.generateMipmap(g.TEXTURE_2D);g.deleteFramebuffer(F);g.deleteProgram(B);
    P=prog(LAWA);L={};for(const n of['R','prz','t','q','e','poz','moc','jas','je','tryb','bab','T'])L[n]=g.getUniformLocation(P,n);g.useProgram(P);g.uniform1i(L.T,0)}
  try{przygotuj()}catch(e){console.warn('lawa: bez WebGL',e.message);return null}
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();zly=true});c.addEventListener('webglcontextrestored',()=>{try{przygotuj();zly=false}catch(e){}});
  const pam=new Float32Array(24);let w=0,h=0,sk=1;
  /* rozmiar w pikselach CSS i dokładność (1 = jeden punkt na piksel CSS) */
  function rozmiar(W_,H_,S_){w=W_;h=H_;sk=S_;const a=Math.max(2,Math.round(w*sk)),b=Math.max(2,Math.round(h*sk));if(c.width!==a||c.height!==b){c.width=a;c.height=b}}
  function wspolne(o,tryb){g.viewport(0,0,c.width,c.height);g.uniform2f(L.R,w,h);g.uniform1f(L.t,o.t);g.uniform1f(L.q,o.q);g.uniform1f(L.jas,o.jas||1);g.uniform1f(L.je,o.je||0);g.uniform1i(L.tryb,tryb)}
  return{c,rozmiar,get zly(){return zly},
    tlo(o){wspolne(o,o.kafel?2:0);g.uniform2f(L.prz,o.x||0,o.y||0);pam.fill(0);(o.bab||[]).slice(0,6).forEach((b,i)=>pam.set(b,i*4));g.uniform4fv(L.bab,pam);g.drawArrays(g.TRIANGLES,0,3)},
    /* zwraca prostokąt (CSS) zajęty przez falę */
    fala(o){const z=Math.min(w,h)*.30,r=o.poz?[0,0,Math.min(w,Math.max(0,o.e+z)),h]:[0,Math.max(0,Math.min(h,o.e-z)),w,0];if(!o.poz)r[3]=h-r[1];if(r[2]<1||r[3]<1)return null;
      g.enable(g.SCISSOR_TEST);g.scissor(0,o.poz?0:0,Math.ceil(r[2]*sk),Math.ceil(r[3]*sk));g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);wspolne(o,1);g.uniform1f(L.e,o.e);g.uniform1f(L.poz,o.poz?1:0);g.uniform1f(L.moc,o.moc||0);g.drawArrays(g.TRIANGLES,0,3);g.disable(g.SCISSOR_TEST);return r}}}
return{start};
})();
