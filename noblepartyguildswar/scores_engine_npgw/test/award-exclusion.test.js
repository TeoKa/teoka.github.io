import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFinalGuerre } from '../engine/rankings.js';
import { parseCsv } from '../engine/data.js';
const rows=groups=>groups.map((players,i)=>({rank:i+1,score:100-i,players}));
const final=(wars,travelers)=>buildFinalGuerre({Mercenario:rows(wars),Leader:[]},{Mercenario:rows(travelers),Leader:[]}).Mercenario;
test('oro Viaggiatore escluso, argento può vincere oro Guerre',()=>{
 assert.deepEqual(final([['A'],['B'],['C']],[['A'],['B']]).slice(0,2).map(r=>r.players),[['B'],['C']]);
});
test('bronzo Viaggiatore può vincere argento Guerre',()=>{
 assert.deepEqual(final([['X'],['C'],['D']],[['A'],['B'],['C']]).slice(0,3).map(r=>r.players),[['X'],['C'],['D']]);
});
test('esclusione per medaglia uguale e superiore, senza consumare il posto',()=>{
 assert.deepEqual(final([['X'],['B'],['Y'],['C'],['Z']],[['A'],['B'],['C']]).slice(0,3).map(r=>r.players),[['X'],['Y'],['Z']]);
});
test('quarto Viaggiatore senza medaglia resta candidato Guerre',()=>{
 assert.deepEqual(final([['D'],['E'],['F']],[['A'],['B'],['C'],['D']])[0].players,['D']);
});
test('parimerito Guerre filtrato per giocatore, parimerito Viaggiatore rispettato',()=>{
 const result=final([['A','X'],['B','Y'],['Z']],[['A'],['B','Y']]);
 assert.deepEqual(result.map(r=>r.players),[['X'],['Z']]);
 assert.deepEqual(result.map(r=>r.rank),[1,2]);
});
test('classi separate, input non modificato, punteggi non arrotondati',()=>{
 const w={Leader:[{rank:1,score:5.123456789,players:['A']}],Mercenario:rows([['A']])};
 const v={Leader:rows([['A']]),Mercenario:[]};const copy=JSON.stringify([w,v]);const f=buildFinalGuerre(w,v);
 assert.deepEqual(f.Leader,[]);assert.equal(f.Mercenario[0].players[0],'A');assert.equal(JSON.stringify([w,v]),copy);
 assert.equal(buildFinalGuerre(w,{Leader:[],Mercenario:[]}).Leader[0].score,5.123456789);
});
test('CSV virgola e punto e virgola, delimitatori e newline quotati',()=>{
 assert.deepEqual(parseCsv('A;B\n"a;b";"1,5"'),[['A','B'],['a;b','1,5']]);
 assert.deepEqual(parseCsv('A,B\n"a;b","x\ny"'),[['A','B'],['a;b','x\ny']]);
});

test('integrazione buildRankings: bronzo Viaggiatore promosso ad argento Guerre', async()=>{
 const {buildRankings}=await import('../engine/rankings.js');
 const {GUILDS,MATCH_CATEGORIES}=await import('../config/config.js');
 const players=Object.fromEntries([['A',100,true],['B',90,true],['C',80,true],['X',75,false]].map(([player,bwa,traveler])=>[player,{
  player,class:'Mercenario',categories:Object.fromEntries(['Guerre',...MATCH_CATEGORIES].map(category=>[category,{bwa,eligible:true}])),
  viaggiatore:{bwa,eligible:traveler},guilds:Object.fromEntries(Object.keys(GUILDS).map(guild=>[guild,{eligible:false,bwa:0}]))
 }]));
 const before=JSON.stringify(players);
 const result=buildRankings([],{bwa:{players},access:{players:{}}});
 assert.deepEqual(result.finalGuerre.Mercenario.map(row=>({rank:row.rank,players:row.players})),[{rank:1,players:['B']},{rank:2,players:['C']},{rank:3,players:['X']}]);
 assert.deepEqual(result.categories.Guerre.Mercenario.map(row=>row.players),[['A'],['B'],['C'],['X']]);
 assert.equal(JSON.stringify(players),before);
});
