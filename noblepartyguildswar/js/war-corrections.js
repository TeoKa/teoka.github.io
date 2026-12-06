/** Note editoriali della partita: il CSV rimane l'unica fonte degli importi EC. */
import {tileActionLink} from './tiles-navigation.js';
let index;
const load=()=>index??=fetch(new URL('../racconti/racconti.json',import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return r.json();});
const el=(tag,cls='',text)=>{const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const localized=(tag,it,en)=>{const n=el(tag);for(const [lang,text]of [['it',it],['en',en]]){const s=el('span','',text);s.lang=lang;n.append(s);}return n;};
function prose(parent,text){
 for(const paragraph of text.split(/\n\s*\n/).filter(Boolean)){
  const p=el('p');
  // Markdown leggero e sicuro: paragrafi, a capo ed enfasi, nessun HTML eseguibile.
  const pieces=paragraph.split(/(\*\*[^*]+\*\*)/g);
  for(const piece of pieces)p.append(piece.startsWith('**')?el('strong','',piece.slice(2,-2)):document.createTextNode(piece));
  parent.append(p);
 }
}
export function renderMatchCorrections(game,chapter){
 const holder=el('div','npgw-match-extra');const options=game.options||{};
 const flags=el('div','npgw-war-options');
 if(options.unbalancedGuilds?.length)flags.append(localized('p','Gilda sbilanciata per: '+options.unbalancedGuilds.join(', '),'Unbalanced Guilds: '+options.unbalancedGuilds.join(', ')));
 if(options.sayans)flags.append(localized('p','Sayans: applicato a tutte le Gilde','Sayans: applies to all Guilds'));
 if(options.equipmentGA)flags.append(localized('p','Equipaggiamento speciale (GA): applicato a tutte le Gilde','Special equipment (GA): applies to all Guilds'));
 holder.append(flags);
 const penalties=(game.players||[]).filter(p=>Number.isFinite(p.ec)&&p.ec!==0);
 const section=el('section','npgw-war-ec');section.append(localized('h3','Errata Corrige','Errata Corrige'));
 if(penalties.length){
  const table=el('table','npgw-war-ec-table');const head=el('thead'),tr=el('tr');
  for(const [it,en]of [['Giocatore','Player'],['Gilda','Guild'],['EC','EC']])tr.append(localized('th',it,en));head.append(tr);table.append(head);
  const body=el('tbody');for(const player of penalties){const row=el('tr'),name=el('td');name.append(tileActionLink(player.name,'player',player.name));
   const n=el('td','npgw-ec-number',(player.ec>0?'+':'')+String(player.ec));row.append(name,el('td','',player.guild),n);body.append(row);
  }table.append(body);section.append(table);
 }
 const notes=el('div','npgw-war-ec-notes');section.append(notes);section.hidden=!penalties.length;holder.append(section);
 load().then(data=>{
  if(!holder.isConnected)return;
  const found=(data.errataCorrige||[]).filter(note=>note.chapter===chapter&&(note.matchNumber===null||note.matchNumber===game.matchNumber));
  for(const note of found){
   const text=el('div','npgw-ec-description');const it=el('div');it.lang='it';prose(it,note.markdown);text.append(it);
   const en=el('div');en.lang='en';prose(en,note.markdownEn||note.markdown);text.append(en);notes.append(text);
  }
  if(found.length)section.hidden=false;
  else if(penalties.length)notes.append(localized('p','Motivazione non ancora disponibile.','Explanation not yet available.'));
 }).catch(()=>{if(penalties.length)notes.append(localized('p','Spiegazione non caricata; valori EC disponibili dal CSV.','Explanation unavailable; EC values loaded from CSV.'));});
 return holder;
}
