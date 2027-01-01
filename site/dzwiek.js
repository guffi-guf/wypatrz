'use strict';
/* Dźwięk na telefonach, przede wszystkim na iPhonie. Wczytywany przed grami.
   1) Jeden wspólny AudioContext dla całej strony: iPhone pozwala tylko na kilka naraz, a każda gra robiła własny.
   2) iPhone włącza dźwięk dopiero po dotknięciu ekranu, a po telefonie albo wyjściu z przeglądarki sam go wstrzymuje. Dlatego budzimy go przy każdym dotknięciu.
   3) W trybie cichym iPhone wycisza gry, ale nie filmy. Mówimy mu, że to odtwarzanie jak film, bo dzieci muszą słyszeć pytania. Ciszę włącza się przyciskiem dźwięku na stronie. */
(()=>{
const K=window.AudioContext||window.webkitAudioContext;if(!K)return;
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let W=null,T=null;
function Wspolny(){if(!W||W.state==='closed')W=new K();return W}
Wspolny.prototype=K.prototype;window.AudioContext=window.webkitAudioContext=Wspolny;
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
const gra=()=>{try{return !muted||QZ.voice}catch(e){return true}};
const wznow=()=>{if(W&&W.state!=='running'&&W.state!=='closed')try{const r=W.resume();if(r&&r.catch)r.catch(()=>{})}catch(e){}};
/* starsze iPhone’y nie znają audioSession: tam tryb odtwarzania włącza zwykły znacznik audio z ciszą */
function cisza(){const n=22050,b=new DataView(new ArrayBuffer(44+n*2)),s=(o,t)=>{for(let i=0;i<t.length;i++)b.setUint8(o+i,t.charCodeAt(i))};
  s(0,'RIFF');b.setUint32(4,36+n*2,true);s(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,44100,true);b.setUint32(28,88200,true);b.setUint16(32,2,true);b.setUint16(34,16,true);s(36,'data');b.setUint32(40,n*2,true);
  const a=document.createElement('audio');a.loop=true;a.setAttribute('playsinline','');a.src=URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'}));return a}
const graj=()=>{const r=T&&T.play();if(r&&r.catch)r.catch(()=>{})};
function obudz(){if(!gra()){if(T)T.pause();return}new Wspolny();wznow();if(ios&&!navigator.audioSession){T=T||cisza();if(T.paused)graj()}}
for(const z of['touchend','pointerup','click','keydown'])document.addEventListener(z,obudz,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wznow();else if(T)T.pause()});
})();
