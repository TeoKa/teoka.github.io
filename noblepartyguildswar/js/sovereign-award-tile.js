/** Award GILDA SOVRANA: podio Gilde e Paladini senza distinzione di classe. */
import { COLORS, GUILD_IMAGES, MAIN_LEADERS, playerImagePath } from './tiles-config.js';

const el=(tag,cls='',label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=String(label);return n;};
const leaderFor=guild=>Object.keys(MAIN_LEADERS).find(name=>MAIN_LEADERS[name]===guild)||null;

/** Combina le due classifiche Paladini conservando ex aequo e classe. */
export function combinedPaladinPodium(snapshot,guild){
  const results={1:[],2:[],3:[]};
  for(const [key,label] of [['Leader','Leader'],['Mercenario','Mercenario']]){
    for(const row of snapshot?.rankings?.paladins?.[guild]?.[key]||[]){
      if(row.rank>=1&&row.rank<=3){
        for(const player of row.players||[])results[row.rank].push({player,class:label});
      }
    }
  }
  for(const rank of [1,2,3])results[rank].sort((a,b)=>a.player.localeCompare(b.player,'it'));
  return results;
}

function image(src,alt,cls,fallback){
  const frame=el('span',`npgw-sovereign-picture ${cls}`);frame.append(el('span','npgw-sovereign-placeholder',fallback));
  if(src){const img=el('img');img.src=src;img.alt=alt;img.loading='lazy';img.addEventListener('error',()=>img.remove());frame.append(img);}
  return frame;
}

function paladinGroup(title,entries){
  const block=el('div','npgw-sovereign-paladins');block.append(el('span','npgw-sovereign-paladins-label',title));
  if(!entries.length){block.append(el('strong','','—'));return block;}
  const people=el('div','npgw-sovereign-paladin-people');
  for(const person of entries){
    const item=el('div','npgw-sovereign-paladin-person');
    item.append(image(playerImagePath(person.player),`Foto di ${person.player}`,'paladin',person.player.slice(0,2).toUpperCase()));
    const info=el('div','npgw-sovereign-paladin-info');info.append(el('strong','',person.player));
    info.append(el('small','',person.class));item.append(info);people.append(item);
  }
  block.append(people);return block;
}

function guildBlock(snapshot,guild){
  const block=el('div','npgw-sovereign-guild');block.style.setProperty('--npgw-sovereign-accent',COLORS[guild]||'#888');
  const identity=el('div','npgw-sovereign-guild-identity');
  identity.append(image(GUILD_IMAGES[guild],`Stemma ${guild}`,'crest',guild.slice(0,2).toUpperCase()));
  const name=el('strong','npgw-sovereign-guild-name',guild);name.style.color=COLORS[guild]||'#fff';identity.append(name);
  const leader=leaderFor(guild);
  const leaderGroup=el('div','npgw-sovereign-principal');
  leaderGroup.append(image(leader?playerImagePath(leader):null,`Leader Principale ${leader||guild}`,'leader',leader?.slice(0,2)||'—'));
  const leaderText=el('div');leaderText.append(el('span','','Leader Principale'),el('strong','',leader||'—'));leaderGroup.append(leaderText);
  identity.append(leaderGroup);block.append(identity);
  const podium=combinedPaladinPodium(snapshot,guild);
  const paladins=el('div','npgw-sovereign-paladins-grid');
  paladins.append(paladinGroup('1° Paladini',podium[1]),paladinGroup('2° Paladini',podium[2]),paladinGroup('3° Paladini',podium[3]));
  block.append(paladins);
  return block;
}

export function renderSovereignAwardTile(container,snapshot=null){
  container.replaceChildren();container.classList.add('npgw-sovereign-tile');
  const header=el('header','npgw-sovereign-head');
  header.append(image('./img/icons/sovrana.png','Icona Award Gilda Sovrana','award','♛'));
  const heading=el('div');heading.append(el('span','npgw-guild-ranking-eyebrow','NOBLE PARTY GUILDS WAR'));
  heading.append(el('h2','','Award GILDA SOVRANA'));
  heading.append(el('p','','la Gilda che ha ottenuto la migliore performance globale su tutte le partite'));
  header.append(heading);container.append(header);

  const rows=snapshot?.rankings?.guilds?.ranking||[];
  const list=el('div','npgw-sovereign-list');
  for(let rank=1;rank<=3;rank++){
    const row=el('section',`npgw-sovereign-row npgw-medal-rank-${rank}`);
    row.append(el('strong','npgw-sovereign-rank',`#${rank}`));
    const found=rows.find(item=>item.rank===rank),guilds=el('div','npgw-sovereign-guilds');
    if(found){for(const guild of found.players||[])guilds.append(guildBlock(snapshot,guild));}
    else guilds.append(el('span','npgw-medal-pending','-'));
    row.append(guilds);list.append(row);
  }
  container.append(list);
}
