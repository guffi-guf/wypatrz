'use strict';
// Uruchom: node --test server/quiz.test.js
const test=require('node:test'),assert=require('node:assert');
global.window={};require('../site/quiz.js');require('../site/hints.js');
const DATA=require('./quizdata.js');
test('pytania solo i online są te same, a każde ma podpowiedź',()=>{
  assert.deepEqual(window.QUIZ,DATA);assert.equal(window.HINTS.length,DATA.length);assert.ok(window.HINTS.every(Boolean));
});
test('pytania się nie powtarzają i mają trzy różne odpowiedzi',()=>{
  assert.equal(new Set(DATA.map(r=>r[0].toLowerCase())).size,DATA.length);
  DATA.forEach(r=>{assert.equal(r.length,4,r[0]);assert.ok(r.every(x=>x&&x===x.trim()),r[0]);assert.equal(new Set(r.slice(1).map(x=>x.toLowerCase())).size,3,r[0]);assert.match(r[0],/\?$/)});
});
test('obrazki do pytań: numery istnieją, każde pytanie ma najwyżej jeden, a wszystkie pliki są na miejscu',()=>{
  const fs=require('fs'),path=require('path'),D=path.join(__dirname,'../site'),pop=global.window;global.window={};const M=require('../site/quiz-obrazki.js');global.window=pop;
  const ile=require('./quizdata.js').length,src=fs.readFileSync(path.join(D,'quiz-obrazki.js'),'utf8'),num=[...src.matchAll(/:\[([\d,]+)\]/g)].flatMap(m=>m[1].split(',').map(Number));
  assert.ok(num.length>200);assert.equal(new Set(num).size,num.length,'pytanie przypisane dwa razy');for(const i of num)assert.ok(i>=1&&i<=ile);
  const pliki=new Set(Object.values(M));for(const k of pliki)assert.ok(fs.existsSync(path.join(D,'img/quiz',k+'.webp')),k);for(const f of fs.readdirSync(path.join(D,'img/quiz')))assert.ok(pliki.has(f.replace('.webp','')),'nieużyty '+f)});
