import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {readResults} from '../engine/data.js';
import {buildBwa} from '../engine/bwa.js';
import {buildRankings} from '../engine/rankings.js';
const bytes=readFileSync(new URL('./fixtures/risultati.csv',import.meta.url));
const reference=JSON.parse(readFileSync(new URL('./fixtures/reference.json',import.meta.url),'utf8'));
const parsed=readResults(new TextDecoder('windows-1252').decode(bytes));
const model=buildBwa(parsed),rankings=buildRankings(parsed);
const near=(a,b,label)=>{if(b===null)assert.equal(a,null,label);else assert.ok(Math.abs(a-b)<1e-10,`${label}: ${a} != ${b}`);};
test('riferimento indipendente vincolato al CSV fixture',()=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),reference.sourceSha256,'CSV fixture cambiato: verificare e rigenerare il riferimento indipendente');
});
test('tutti i parametri L/k e BWA confrontati con Python Decimal',()=>{
 for(const [cls,categories] of Object.entries(reference.parameters))for(const [cat,values]of Object.entries(categories))for(const [key,value]of Object.entries(values))near(model.parameters[cls][cat][key],value,`${cls}/${cat}/${key}`);
 for(const [name,player]of Object.entries(reference.players))for(const group of ['categories','guilds'])for(const [key,expected]of Object.entries(player[group]))for(const [field,value]of Object.entries(expected)){
  const actual=model.players[name][group][key][field];
  if(typeof value==='boolean')assert.equal(actual,value,`${name}/${group}/${key}/${field}`);else near(actual,value,`${name}/${group}/${key}/${field}`);
 }
});
test('classifiche Guerre, Paladini Ade e Gilde confrontate con riferimento indipendente',()=>{
 const compare=(actual,expected)=>{
  assert.equal(actual.length,expected.length);
  expected.forEach((row,i)=>{assert.equal(actual[i].rank,row.rank);assert.deepEqual([...actual[i].players].sort(),[...row.players].sort());near(actual[i].score,row.score,'score');});
 };
 for(const cls of ['Leader','Mercenario']){compare(rankings.categories.Guerre[cls],reference.rankings.Guerre[cls]);compare(rankings.paladins.Ade[cls],reference.rankings.Ade[cls]);}
 compare(rankings.guilds.ranking,reference.rankings.guilds);
});
