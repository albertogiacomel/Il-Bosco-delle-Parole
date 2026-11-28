import test from 'node:test';
import assert from 'node:assert/strict';
import { data, normalize, shuffle, makeRound, parseSave } from '../src/core.ts';

test('Tutte le 24 schede hanno una sola lacuna e due risposte distinte',()=>{
 assert.equal(data.length,24);
 for(const c of data){assert.equal(c.length,6);assert.equal(c[1].split('___').length,2);assert.notEqual(c[2],c[3]);assert.ok(c[4]);assert.notEqual(normalize(c[2]),normalize(c[3]));}
});
test('Ogni turno ha sei schede diverse; il misto ne ha due per argomento',()=>{
 for(let i=0;i<100;i++)for(const cat of ['h','d','m','mix']){
  const round=makeRound(cat);assert.equal(round.length,6);assert.equal(new Set(round).size,6);
  for(const kind of ['h','d','m'])if(cat==='mix')assert.equal(round.filter(c=>c[0]===kind).length,2);
  if(cat!=='mix')assert.ok(round.every(c=>c[0]===cat));
 }
 assert.throws(()=>makeRound('invalid'));
});
test('La correzione tollera spazi e punto finale, preservando H, doppie e maiuscole',()=>{
 assert.equal(normalize('  Io   ho fame.  '),'Io ho fame');
 assert.equal(normalize('Io ho fame'),normalize('Io ho fame.'));
 for(const [a,b] of [['ho','o'],['ha','a'],['hai','ai'],['hanno','anno'],['palla','pala'],['Luca','luca'],['Io ho fame.','io ho fame.']])assert.notEqual(normalize(a),normalize(b));
});
test('Il mescolamento preserva gli originali e tutti gli elementi',()=>{
 const items=[1,2,3,4];assert.deepEqual(shuffle(items,()=>0),[2,3,4,1]);assert.deepEqual(items,[1,2,3,4]);
});
test('Salvataggio versionato e validazione senza sovrascrivere versioni future',()=>{
 assert.deepEqual(parseSave(null),{version:1,stars:0});
 assert.deepEqual(parseSave('{"version":1,"stars":6}'),{version:1,stars:6});
 for(const raw of ['null','{','{"version":2,"stars":7}','{"version":1,"stars":-1}','{"version":1,"stars":1.5}','{"version":1,"stars":"6"}'])assert.throws(()=>parseSave(raw));
});
