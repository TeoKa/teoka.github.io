import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readResults} from '../engine/data.js';
import {buildWars} from '../engine/wars.js';
const parsed=readResults(new TextDecoder('windows-1252').decode(readFileSync(new URL('./fixtures/risultati.csv',import.meta.url))));
const wars=buildWars(parsed);const games=[...wars.official,...wars.sideQuest].flatMap(w=>w.games||[]);
test('EC per giocatore/partita coincide con il CSV, senza cambiare punti',()=>{
 for(const row of parsed.rows){const game=games.find(g=>g.matchNumber===row.matchNumber);const p=game.players.find(p=>p.name===row.player);assert.equal(p.ec,Number((row.raw.EC||'0').replace(',','.')));assert.equal(p.points,row.points);}
 assert.equal(games.find(g=>g.matchNumber===6).players.find(p=>p.name==='Karmic').ec,.5);
});
test('opzioni Sayans e GA ricavate dalla partita',()=>{
 for(const game of games){const rows=parsed.rows.filter(r=>r.matchNumber===game.matchNumber);assert.equal(game.options.equipmentGA,rows.some(r=>r.raw.GA==='Yes'));assert.equal(game.options.sayans,rows.some(r=>r.raw['n. PP (Sketch=Indif.)'].toLowerCase()==='sayans'));}
});
test('sbilanciamento: Gilde uniche separate e solo nelle partite con Support Yes',()=>{
 for(const game of games){const rows=parsed.rows.filter(r=>r.matchNumber===game.matchNumber);const expected=rows.some(r=>r.twoLeaderSupport==='Yes')?[...new Set(rows.filter(r=>r.twoLeaderSupport==='No').map(r=>r.guild))]:[];assert.deepEqual(game.options.unbalancedGuilds,expected);}
});
