import { tileActionLink } from './tiles-navigation.js';
/** Presentazione delle classifiche Paladini, condivisa fra Consulta e Confronta Gilde. */
const create=(tag,className='',label)=>{const node=document.createElement(tag);if(className)node.className=className;if(label!==undefined)node.textContent=String(label);return node;};
function playerNames(names=[]){
  const group=create('span','npgw-paladin-names');
  names.forEach((name,index)=>{
    if(index)group.append(document.createTextNode(', '));
    const link=tileActionLink(name,'player',name);link.className='npgw-identity-link';group.append(link);
  });
  return group;
}
export const formatBwa=value=>Number.isFinite(value)?Number(value).toFixed(3):'—';

export function paladinEntries(snapshot,guild,playerClass){
  return snapshot.rankings?.paladins?.[guild]?.[playerClass]||[];
}

export function paladinColumn(snapshot,guild,playerClass){
  const panel=create('section','npgw-paladins-column');
  panel.append(create('h3','',playerClass==='Leader'?'Paladini Leader':'Paladini Mercenari'));
  const entries=paladinEntries(snapshot,guild,playerClass);
  if(!entries.length){panel.append(create('p','npgw-guild-chart-empty','Nessun Paladino classificato.'));return panel;}
  for(const entry of entries){
    const row=create('div','npgw-paladin-entry');
    row.append(create('span','npgw-paladin-rank',`#${entry.rank}`),playerNames(entry.players),create('strong','npgw-paladin-bwa',formatBwa(entry.score)));
    panel.append(row);
  }
  return panel;
}

export function comparePaladinColumn(snapshot,firstGuild,secondGuild,playerClass){
  const section=create('section','npgw-guild-chart-panel npgw-paladins-compare');
  section.append(create('h3','',`Performance Paladini (${playerClass==='Leader'?'Leader':'Mercenari'})`));
  const heading=create('div','npgw-paladin-compare-row npgw-paladin-compare-heading');
  heading.append(create('strong','',firstGuild),create('span','','Pos.'),create('strong','',secondGuild));section.append(heading);
  const a=paladinEntries(snapshot,firstGuild,playerClass),b=paladinEntries(snapshot,secondGuild,playerClass);
  const ranks=[...new Set([...a,...b].map(item=>item.rank))].sort((x,y)=>x-y);
  if(!ranks.length){section.append(create('p','npgw-guild-chart-empty','Nessun Paladino classificato.'));return section;}
  for(const rank of ranks){
    const row=create('div','npgw-paladin-compare-row');
    const cell=entry=>{
      const box=create('div','npgw-paladin-compare-cell');
      box.append(entry?playerNames(entry.players):create('span','npgw-paladin-names','—'));
      box.append(create('strong','npgw-paladin-bwa',entry?formatBwa(entry.score):'—'));
      return box;
    };
    row.append(cell(a.find(item=>item.rank===rank)),create('span','npgw-paladin-compare-rank',`#${rank}`),cell(b.find(item=>item.rank===rank)));
    section.append(row);
  }
  return section;
}
