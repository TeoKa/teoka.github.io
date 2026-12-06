import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readResults } from '../engine/data.js';
import { buildBwa } from '../engine/bwa.js';

const reference = JSON.parse(readFileSync(new URL('./fixtures/reference.json', import.meta.url), 'utf8'));
const csv = readFileSync(new URL('./fixtures/risultati.csv', import.meta.url), 'latin1');
const sample = buildBwa(readResults(csv));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} !== ${expected}`);

test('L e k per classe/categoria coincidono con il riferimento Decimal', () => {
  const { Leader, Mercenario } = sample.parameters;
  close(Leader.Guerre.L, reference.parameters.Leader.Guerre.L);
  close(Mercenario.Guerre.L, reference.parameters.Mercenario.Guerre.L);
  close(Leader.Social.L, reference.parameters.Leader.Social.L);
  close(Mercenario.Sketch.L, reference.parameters.Mercenario.Sketch.L);
  close(Leader.Champions.L, reference.parameters.Leader.Champions.L);
  close(Mercenario.Champions.L, reference.parameters.Mercenario.Champions.L);
  assert.equal(Leader.Guerre.k, 38);
  assert.equal(Mercenario.Guerre.k, 26);
  assert.equal(Leader.Champions.k, 1.5);
  assert.equal(Mercenario.Standard.k, 7.5);
  assert.equal(Mercenario.Guerre.Y, 420);
});

test('BWA: riferimento Decimal, nessun arrotondamento interno', () => {
  const { Baudo, Clavuss, Spartan, Tigrozzo } = sample.players;
  close(Baudo.categories.Guerre.bwa, reference.players.Baudo.categories.Guerre.bwa);
  close(Clavuss.categories.Guerre.bwa, reference.players.Clavuss.categories.Guerre.bwa);
  close(Spartan.categories.Sketch.bwa, reference.players.Spartan.categories.Sketch.bwa);
  close(Spartan.categories.Social.bwa, reference.players.Spartan.categories.Social.bwa);
  close(Spartan.categories.Champions.bwa, reference.players.Spartan.categories.Champions.bwa);
  close(Spartan.categories.Standard.bwa, reference.players.Spartan.categories.Standard.bwa);
  close(Spartan.categories.Guerre.bwa, reference.players.Spartan.categories.Guerre.bwa);
  close(Tigrozzo.categories.Guerre.bwa, reference.players.Tigrozzo.categories.Guerre.bwa);
});

test('accessi, gilde e Viaggiatore; Panchina inclusa in X e Y', () => {
  const { Pino, Tigrozzo, Spartan, Apocal } = sample.players;
  assert.equal(Pino.access.Viaggiatore, true);
  assert.equal(Tigrozzo.access.Viaggiatore, true);
  assert.equal(Spartan.access.Guerre, true);
  assert.equal(Spartan.access.Viaggiatore, false);
  assert.equal(Spartan.categories.Guerre.appearances, 26);
  assert.equal(Spartan.guilds.Aquila.appearances, 3);
  assert.equal(Spartan.guilds.Aquila.eligible, false);
  assert.equal(Spartan.guilds.Aquila.bwa, 0);
  assert.equal(Spartan.guilds.Aquila.rawBwa > 0, true);
  assert.equal(Apocal.categories.Guerre.eligible, false);
  assert.equal(Apocal.categories.Guerre.bwa, 0);
  assert.equal(Pino.categories.Guerre.bwa, Pino.viaggiatore.bwa);
});

test('mediana esclude solo presenze zero, non giocatori senza accesso', () => {
  const rows = [
    { player: 'A', class: 'Leader', category: 'Sketch', guild: 'Ade', points: 4 },
    { player: 'B', class: 'Leader', category: 'Sketch', guild: 'Aquila', points: 6 },
    { player: 'B', class: 'Leader', category: 'Sketch', guild: 'Aquila', points: 8 },
    { player: 'C', class: 'Leader', category: 'Social', guild: 'Cobra', points: 10 },
  ];
  const result = buildBwa(rows);
  assert.equal(result.parameters.Leader.Sketch.k, 1.5);
  assert.equal(result.parameters.Leader.Sketch.L, 6);
  assert.equal(result.players.A.categories.Sketch.eligible, false);
  assert.equal(result.players.A.categories.Sketch.bwa, 0);
  assert.ok(result.players.A.categories.Sketch.rawBwa > 0);
});
