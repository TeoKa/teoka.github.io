import { renderMatchCorrections } from './war-corrections.js';
/** Tabellino Guerra NPGW: da snapshot, senza ricalcolare punti o risultati. */
import { COLORS, GUILD_IMAGES } from './tiles-config.js';
import { attachWarLinks } from './war-story-links.js';
import { tileActionLink } from './tiles-navigation.js';

const el=(tag,cls='',value)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=String(value);return node;};
const fmt=value=>Number.isFinite(value)?Number(value).toFixed(1):'—';

function guildBadge(guild){
  const badge=tileActionLink('', 'guild', guild);badge.className='npgw-war-guild';badge.setAttribute('aria-label',guild);const icon=el('span','npgw-war-crest');icon.append(el('span','',guild.slice(0,2).toUpperCase()));
  if(GUILD_IMAGES[guild]){const image=el('img');image.src=GUILD_IMAGES[guild];image.alt='';image.loading='lazy';image.addEventListener('error',()=>image.remove());icon.append(image);}
  const label=el('span','npgw-war-guild-name',guild);label.style.color=COLORS[guild]||'#fff';badge.append(icon,label);return badge;
}

function armyBadge(guilds){
  const group=el('div','npgw-war-army');for(const guild of guilds)group.append(guildBadge(guild));return group;
}

function matchup(war,game){
  const section=el('section','npgw-war-panel');section.append(el('h3','','Armate e piazzamenti'));
  // Le Armate della Guerra non cambiano: TS le usa intere, FFA/MTS
  // possono scomporle in Gilde senza alterarne l'appartenenza.
  const composed=game.mode==='TS'||(game.mode==='FFA'&&game.guilds?.length===2);
  const line=el('div','npgw-war-versus');
  if(composed){
    for(let i=0;i<war.armies.length;i++){
      if(i)line.append(el('span','npgw-war-vs','VS'));
      const group=armyBadge(war.armies[i]);
      const guildRanks=war.armies[i].map(guild=>game.players.find(p=>p.guild===guild)?.ranking).filter(Number.isFinite);
      const rank=guildRanks.length?Math.min(...guildRanks):null;
      group.append(el('strong','npgw-war-rank',rank?`RNK ${rank}`:'—'));
      if(war.armies[i].some(guild=>game.winners.includes(guild)))group.classList.add('npgw-war-winner');
      line.append(group);
    }
  }else{
    const guilds=war.armies.flat();
    for(let i=0;i<guilds.length;i++){
      if(i)line.append(el('span','npgw-war-vs','VS'));
      const guild=guilds[i],group=armyBadge([guild]);
      const rank=game.players.find(p=>p.guild===guild)?.ranking;
      group.append(el('strong','npgw-war-rank',rank?`RNK ${rank}`:'—'));
      if(game.winners.includes(guild))group.classList.add('npgw-war-winner');
      line.append(group);
    }
  }
  section.append(line);
  const outcome=game.isTie?'Pareggio: entrambe le Armate ricevono +1.':
    `Primo posto: ${game.winners.join(', ')||'—'}.`;
  section.append(el('p','npgw-war-result',outcome));
  return section;
}

function compactCell(value,short){
  const cell=el('td');
  cell.append(el('span','npgw-war-full',value));
  const compact=el('abbr','npgw-war-short',short);
  compact.title=value;
  cell.append(compact);
  return cell;
}

function matchTable(game,chapter){
  const section=el('section','npgw-war-panel');section.append(el('h3','','Classifica giocatori e punti'));
  section.append(tileActionLink('Consulta la Classifica Provvisoria di questa Categoria','category',game.category));
  const viewport=el('div','npgw-war-table-scroll');const table=el('table','npgw-war-table');
  const head=el('thead');const headers=el('tr');for(const [label,short] of [['RNK','#'],['Giocatore','Giocatore'],['Gilda','Gilda'],['Classe','Cl.'],['Stato','St.'],['Punti','Punti']]){
    const cell=el('th');
    cell.scope='col';
    cell.append(el('span','npgw-war-full',label),el('span','npgw-war-short',short));
    headers.append(cell);
  }head.append(headers);table.append(head);
  const body=el('tbody');const players=[...game.players].sort((a,b)=>a.ranking-b.ranking||b.points-a.points||a.name.localeCompare(b.name,'it'));
  for(const p of players){
    const row=el('tr');if(p.status==='Panchina')row.classList.add('npgw-war-bench');
    const playerCell=el('td');
    playerCell.append(tileActionLink(p.name,'player',p.name));
    row.append(el('td','',p.ranking),playerCell);
    const guildCell=el('td');guildCell.append(guildBadge(p.guild));row.append(guildCell);
    row.append(compactCell(p.class,p.class==='Leader'?'L':'M'),compactCell(p.status,p.status==='Panchina'?'B':'P'),el('td','npgw-war-points',fmt(p.points)));body.append(row);
  }
  table.append(body);viewport.append(table);section.append(viewport);
  const legend=el('p','npgw-war-mobile-legend');
  const it=el('span','','L = Leader · M = Mercenario · P = Partecipante · B = Panchina');
  it.lang='it';
  const en=el('span','','L = Leader · M = Mercenary · P = Participant · B = Bench');
  en.lang='en';
  legend.append(it,en);
  section.append(legend,renderMatchCorrections(game,chapter));
  return section;
}

export function renderWarMatchTile(container,war){
  container.replaceChildren();container.classList.add('npgw-war-tile');
  if(!war){container.append(el('p','npgw-tile-error','Guerra non trovata.'));return;}
  const top=el('div','npgw-war-head');top.append(el('span','npgw-war-eyebrow',war.type==='Primaria'?'CAMPAGNA UFFICIALE':'SIDE QUEST'));
  top.append(el('h2','',war.chapter));
  const score=el('div','npgw-war-score');score.append(armyBadge(war.armies[0]),el('strong','',`${war.score?.[0]??0} – ${war.score?.[1]??0}`),armyBadge(war.armies[1]));top.append(score);
  if(war.tiedGames)top.append(el('p','npgw-war-tie-note',`${war.tiedGames} partite con pareggio: in queste entrambe le Armate ottengono +1, quindi la somma dei punteggi può superare il numero delle partite.`));
  const context = el('div', 'npgw-war-story-links');
  const campaign = el('a', 'npgw-war-story-link');
  const campaignIt = el('span', '', 'Campagne');
  campaignIt.lang = 'it';
  const campaignEn = el('span', '', 'Campaigns');
  campaignEn.lang = 'en';
  campaign.append(campaignIt, campaignEn);
  campaign.href = 'campionato.html#' + (war.type === 'Primaria' ? 'ufficiale' : 'side-quest');
  context.append(campaign);
  top.append(context);
  container.append(top);
  attachWarLinks(container,war.chapter,{scores:false,videos:true});
  if(!war.games?.length){container.append(el('p','npgw-war-pending','Guerra non ancora disputata. Nessuna partita da mostrare.'));return;}
  const list=el('section','npgw-war-panel');list.append(el('h3','','Tutte le partite della Guerra'));
  const tabs=el('div','npgw-war-match-tabs');const details=el('div','npgw-war-match-details');list.append(tabs,details);container.append(list);
  const games=[...war.games].sort((a,b)=>a.matchNumber-b.matchNumber);let active=games[0].matchNumber;
  const update=()=>{
    tabs.replaceChildren();details.replaceChildren();
    for(const game of games){
      const button=el('button','npgw-war-match-tab'+(game.matchNumber===active?' selected':''),`${game.category} · Partita #${game.matchNumber}`);
      button.type='button';button.title=game.name;button.setAttribute('aria-pressed',String(game.matchNumber===active));
      button.addEventListener('click',()=>{active=game.matchNumber;update();});tabs.append(button);
    }
    const game=games.find(item=>item.matchNumber===active);
    const info=el('div','npgw-war-match-heading');info.append(el('h3','',game.name));
    info.append(el('p','',`${game.date} · ${game.category} · ${game.mode} · Partita #${game.matchNumber}`));
    details.append(info,matchup(war,game),matchTable(game,war.chapter));
  };
  update();
}

export function mountWarSelector(select,container,snapshot){
  const wars=[...(snapshot.wars?.official||[]),...(snapshot.wars?.sideQuest||[])];
  select.replaceChildren();
  for(const [type,label] of [['Primaria','Campagna Ufficiale'],['Side Quest','Side Quest']]){
    const group=el('optgroup');group.label=label;
    for(const war of wars.filter(item=>item.type===type)){const option=el('option','',war.chapter);option.value=`${type}|${war.chapter}`;group.append(option);}select.append(group);
  }
  const requested=new URLSearchParams(location.search).get('war');
  const initial=wars.find(w=>w.chapter===requested)||wars.find(w=>w.games?.length)||wars[0];
  if(initial)select.value=`${initial.type}|${initial.chapter}`;
  const update=()=>{
    const war=wars.find(w=>`${w.type}|${w.chapter}`===select.value);
    renderWarMatchTile(container,war);
    if(war){
      const destination = new URL(location.href);
      destination.searchParams.set('war', war.chapter);
      history.replaceState(null, '', destination.href);
    }
  };
  select.addEventListener('change',update);update();
}
