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
