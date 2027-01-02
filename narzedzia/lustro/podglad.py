"""Samodzielny podgląd „Drugiej połówki” bez reszty strony: python3 podglad.py KATALOG. Obrazki i nagrania są w jednym pliku paczka.json."""
import sys,os,shutil,glob,json,base64,re
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../site/');K=sys.argv[1].rstrip('/')+'/';shutil.rmtree(K,ignore_errors=True)
for f in('lustro.js','lustro.css','lustro-obrazki.js','przerwa.js','przerwa.css','dzwiek.js','img/start.webp'):os.makedirs(os.path.dirname(K+f),exist_ok=True);shutil.copy(S+f,K+f)
nr=re.findall(r'"n":"(\d+)"',open(S+'lustro-obrazki.js',encoding='utf8').read());P=sorted(glob.glob(S+'img/lustro/*.webp'))+sorted(glob.glob(S+'audio/lustro/*.mp3'))+[S+f'audio/kal/{n}.mp3' for n in nr]
with open(K+'paczka.json','w') as w:json.dump({os.path.relpath(f,S):base64.b64encode(open(f,'rb').read()).decode() for f in P},w)
open(K+'index.html','w',encoding='utf8').write('''<!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><title>Druga połówka – podgląd</title>
<meta name="claude:search" content="Grywalny podgląd gry dla dzieci „Druga połówka”. Widać pół kolorowego obrazka, a dziecko palcem dorysowuje odbicie lustrzane. Trzy poziomy wieku, 36 obrazków, gwiazdki i album z własnymi rysunkami.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=swap" rel="stylesheet"><link href="lustro.css" rel="stylesheet"><link href="przerwa.css" rel="stylesheet">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#8fd0f7 url(img/start.webp) center/cover;font-family:'Nunito',system-ui,sans-serif;color-scheme:light}#st{position:fixed;inset:0;display:grid;place-items:center}#st button{font:900 24px 'Nunito',system-ui,sans-serif;color:#fff;background:#1769d6;border:0;border-radius:22px;min-height:64px;padding:0 34px;box-shadow:0 5px 0 #0f4b9e;cursor:pointer}</style></head>
<body><div id="st"><button type="button" id="gr">Druga połówka</button></div><button id="mSnd" hidden></button>
<script>
/* to, co gra bierze zwykle ze strony Wypatrz */
const $=s=>document.querySelector(s);let muted=false,latGracza=0;const QZ={voice:false},grupaWieku=()=>'maly',mapa=()=>{};$('#mSnd').onclick=()=>{muted=!muted};
function lsGet(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
/* obrazki i nagrania z jednej paczki */
{const P=fetch('paczka.json').then(r=>r.json()),b=async u=>{const s=atob((await P)[u]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a},f=window.fetch.bind(window),w=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');window.fetch=(u,...a)=>String(u).startsWith('audio/')?b(u).then(x=>new Response(x)):f(u,...a);
Object.defineProperty(HTMLImageElement.prototype,'src',{...w,set(u){if(String(u).startsWith('img/lustro/'))b(u).then(x=>w.set.call(this,URL.createObjectURL(new Blob([x],{type:'image/webp'})))).catch(()=>this.onerror&&this.onerror());else w.set.call(this,u)}})}
</script>
<script src="dzwiek.js"></script><script src="przerwa.js"></script><script src="lustro-obrazki.js"></script><script src="lustro.js"></script><script>$('#gr').onclick=()=>Lustro.otworz();Lustro.otworz()</script></body></html>''')
print(sum(os.path.getsize(os.path.join(d,f)) for d,_,l in os.walk(K) for f in l)//1024,'KB')
