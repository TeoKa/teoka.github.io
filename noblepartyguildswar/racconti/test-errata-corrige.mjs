import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,readFileSync} from 'node:fs';import {join} from 'node:path';import {tmpdir} from 'node:os';
import {readErrataCorrige} from './errata-corrige.mjs';import {parseCsv} from '../scores_engine_npgw/engine/data.js';
test('note EC: chiave esatta, testo italiano, duplicati e partite di altra Guerra',()=>{
 const site=mkdtempSync(join(tmpdir(),'npgw-ec-'));try{
  const dir=join(site,'racconti','errata-corrige');mkdirSync(dir,{recursive:true});mkdirSync(join(site,'scores_engine_npgw'));
  writeFileSync(join(site,'scores_engine_npgw','risultati.csv'),'Capitolo,match n.\nA,6\nB,7');
  writeFileSync(join(dir,'nome-libero.md'),'---\ncapitolo: "A"\n---\n## Partita 6\nMotivo.\n## Partita 7\nErrore.');
  const errors=[];const notes=readErrataCorrige(site,parseCsv,p=>readFileSync(p,'utf8'),errors);
  assert.equal(notes.length,1);assert.equal(notes[0].chapter,'A');assert.equal(notes[0].matchNumber,6);assert.equal(notes[0].markdown,'Motivo.');assert.equal(Object.hasOwn(notes[0],'markdownEn'),false);assert.equal(errors.length,1);
  writeFileSync(join(dir,'doppio.md'),'---\ncapitolo: "A"\n---\n## Partita 6\nDuplicato.');
  const e=[];readErrataCorrige(site,parseCsv,p=>readFileSync(p,'utf8'),e);assert.ok(e.some(s=>s.includes('duplicata')));
 }finally{rmSync(site,{recursive:true,force:true});}
});
