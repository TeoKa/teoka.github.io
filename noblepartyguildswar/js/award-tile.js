/** Classifiche Award NPGW: unica UI per selettore live e istanze statiche. */
import { tileActionLink } from './tiles-navigation.js';
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_IMAGES, playerImagePath } from './tiles-config.js';

const AWARDS={
  Champions:{name:'CAMPIONE',title:'il numero maggiore di vittorie in partite Champion'},
  Standard:{name:'MACELLO',title:'la migliore performance sulle partite Standard',adjective:'Sanguinari'},
  Social:{name:'WARCRAFT',title:'la migliore performance sulle partite Social',adjective:'Strategici'},
  Sketch:{name:'SMODATO',title:'la migliore performance sulle partite Sketch',adjective:'Scatenati'},
  Viaggiatore:{name:'VIAGGIATORE',title:'la migliore performance come Viaggiatore',adjective:'Erranti'},
  Guerre:{name:'GUERRE',title:'la migliore performance come Guerre',adjective:'Guerrieri'},
};
const sortedAwards=Object.keys(AWARDS).sort((a,b)=>AWARDS[a].name.localeCompare(AWARDS[b].name,'it'));

const el=(tag,cls='',value)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=String(value);return node;};
const score=(n,award)=>Number.isFinite(n)?award==='Champions'?String(n):n.toFixed(3):'—';

function awardIcon(name){
  const frame=el('span','npgw-award-icon');frame.style.setProperty('--npgw-award-accent',CATEGORY_COLORS[name]||'#b5bbca');
  frame.append(el('span','npgw-award-icon-fallback',name.slice(0,2).toUpperCase()));
  const src=CATEGORY_IMAGES[name];if(src){const img=el('img');img.alt='';img.src=src;img.loading='lazy';img.addEventListener('error',()=>img.remove());frame.append(img);}
  return frame;
}

function playerWithPortrait(name){
  const item=name?tileActionLink('', 'player', name):el('span');
  item.className='npgw-award-player'+(name?' npgw-identity-link':'');
  if(name)item.setAttribute('aria-label',`Consulta giocatore: ${name}`);
  const portrait=el('span','npgw-award-player-portrait');
  portrait.append(el('span','npgw-award-player-placeholder','♟'));
  if(name){
    const image=el('img');image.src=playerImagePath(name);image.alt=`Ritratto di ${name}`;image.loading='lazy';
    image.addEventListener('error',()=>image.remove());portrait.append(image);
  }
  item.append(portrait,el('strong','',name||'-'));
  return item;
}

function awardRows(snapshot,award,playerClass,final){
  if(award==='Guerre'&&final)return snapshot.rankings?.finalGuerre?.[playerClass]||[];
  return snapshot.rankings?.categories?.[award]?.[playerClass]||[];
}

function rankingPanel(snapshot,award,playerClass,final,podium=false){
  const section=el('section','npgw-award-ranking');
  const className=playerClass==='Leader'?'Leader':'Mercenari';
  section.append(el('h3','',AWARDS[award]?.adjective?`${className} ${AWARDS[award].adjective}`:className));
  section.append(el('p','npgw-award-class-description',AWARDS[award].title));
  const rows=awardRows(snapshot,award,playerClass,final);
  if(!rows.length&&!podium){section.append(el('p','npgw-award-empty','Nessun giocatore classificato.'));return section;}
  const visible=podium?[1,2,3].map(rank=>({rank,entry:rows.find(item=>item.rank===rank)})):rows.map(entry=>({rank:entry.rank,entry}));
  for(const {rank,entry} of visible){
    const row=el('div','npgw-award-ranking-row'+(podium?` npgw-medal-rank-${rank}`:''));
    row.append(el('span','npgw-award-rank',`#${rank}`));
    const people=el('div','npgw-award-players');
    const players=entry?.players?.length?entry.players:[null];
    for(const name of players)people.append(playerWithPortrait(name));
    if(entry&&!final&&award==='Guerre'){
      const notices=[...new Set(entry.players.map(name=>entry.labels?.[name]).filter(Boolean))];
      for(const notice of notices)people.append(el('small','npgw-award-notice',notice));
    }
    row.append(people,el('span','npgw-award-score',entry?score(entry.score,award):'-'));
    section.append(row);
  }
  return section;
}

/** final=true applica l’esclusione per medaglia Viaggiatore uguale o superiore. */
export function renderAwardTile(container,snapshot,award,{final=false,podium=false}={}){
  container.replaceChildren();container.classList.add('npgw-award-tile');
  if(!CATEGORIES.includes(award)){container.append(el('p','npgw-tile-error',`Award sconosciuto: ${award||'non specificato'}`));return;}
  const header=el('header','npgw-award-head');header.append(awardIcon(award));
  const heading=el('div');heading.append(el('span','npgw-award-eyebrow','GUILDS WAR'));
  heading.append(el('h2','',`${podium?'Award ':''}${AWARDS[award].name}`));
  heading.append(el('p','npgw-award-title-description',AWARDS[award].title));header.append(heading);container.append(header);
  if(award==='Guerre'){
    container.append(el('p','npgw-award-description',final?
      'Award Guerre: la medaglia deve essere superiore a quella già ottenuta in Viaggiatore.':
      'Classifica provvisoria Guerre: i giocatori con accesso a Viaggiatore restano visibili e sono segnalati.'));
  }else if(award==='Champions'){
    container.append(el('p','npgw-award-description','Punteggio Champions: +1 per ogni primo posto da Partecipante. Le presenze in Panchina non assegnano vittorie.'));
  }
  const columns=el('div','npgw-award-grid');columns.append(rankingPanel(snapshot,award,'Leader',final,podium),rankingPanel(snapshot,award,'Mercenario',final,podium));container.append(columns);
  container.append(el('p','npgw-award-footer',award==='Champions'?'Valori Champions: numero di vittorie.':'BWA visualizzati a tre decimali, senza arrotondamenti utilizzati nei calcoli.'));
}

export function mountAwardSelector(select,container,snapshot){
  select.replaceChildren();for(const award of sortedAwards){const option=el('option','',AWARDS[award].name);option.value=award;select.append(option);}
  const requested=new URLSearchParams(location.search).get('award');
  select.value=CATEGORIES.includes(requested)?requested:sortedAwards[0];
  const update=()=>renderAwardTile(container,snapshot,select.value);
  select.addEventListener('change',update);update();
}
