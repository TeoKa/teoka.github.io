import { tileActionLink } from './tiles-navigation.js';
/** Classifica provvisoria delle Gilde: otto Gilde, senza selettori o barre. */
import { GUILDS, COLORS, GUILD_IMAGES, MAIN_LEADERS, playerImagePath } from './tiles-config.js';

const create=(tag,cls='',label)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(label!==undefined)node.textContent=String(label);return node;};
const fmt=value=>Number.isFinite(value)?Number(value).toFixed(3):'—';
const leaderFor=guild=>Object.keys(MAIN_LEADERS).find(name=>MAIN_LEADERS[name]===guild)||null;

function image(src,alt,cls,fallback){
  const frame=create('span',`npgw-guild-ranking-image ${cls}`);frame.append(create('span','npgw-guild-ranking-image-fallback',fallback));
  if(src){const img=create('img');img.alt=alt;img.src=src;img.loading='lazy';img.addEventListener('error',()=>img.remove());frame.append(img);}
  return frame;
}

function guildEntry(guild){
  const leader=leaderFor(guild),entry=create('div','npgw-guild-ranking-entry');
  entry.style.setProperty('--npgw-guild-ranking-accent',COLORS[guild]||'#aaa');
  const crest=tileActionLink('', 'guild', guild);crest.className='npgw-guild-ranking-image crest';
  crest.setAttribute('aria-label',`Consulta Gilda: ${guild}`);
  const crestImage=image(GUILD_IMAGES[guild],`Stemma di ${guild}`,'',guild.slice(0,2).toUpperCase());
  crest.append(...crestImage.childNodes);entry.append(crest);
  const name=create('div','npgw-guild-ranking-name');
  const guildTitle=create('strong','',guild);guildTitle.style.color=COLORS[guild]||'#fff';name.append(guildTitle);
  name.append(create('span','',`Leader Principale: ${leader||'—'}`));entry.append(name);
  if(leader){
    const portrait=tileActionLink('', 'player', leader);portrait.className='npgw-guild-ranking-image leader';
    portrait.setAttribute('aria-label',`Consulta giocatore: ${leader}`);
    const portraitImage=image(playerImagePath(leader),`Immagine di ${leader}`,'',leader.slice(0,2).toUpperCase());
    portrait.append(...portraitImage.childNodes);entry.append(portrait);
  }
  return entry;
}

export function renderGuildRankingTile(container,snapshot){
  container.replaceChildren();container.classList.add('npgw-guild-ranking-tile');
  const header=create('header','npgw-guild-ranking-head');header.append(create('span','npgw-guild-ranking-eyebrow','GUILDS WAR'));
  header.append(create('h2','','Classifica Provvisoria delle Gilde'));container.append(header);
  const ranking=snapshot.rankings?.guilds?.ranking||[];
  const classified=new Set(ranking.flatMap(row=>row.players||[]));
  const rows=[...ranking.map(row=>({rank:row.rank,score:row.score,guilds:row.players})),
    ...GUILDS.filter(guild=>!classified.has(guild)).map(guild=>({rank:null,score:null,guilds:[guild]}))];
  const list=create('div','npgw-guild-ranking-list');
  for(const row of rows){
    const line=create('section','npgw-guild-ranking-row');
    line.append(create('strong','npgw-guild-ranking-rank',row.rank===null?'—':`#${row.rank}`));
    const guilds=create('div','npgw-guild-ranking-guilds');for(const guild of row.guilds)guilds.append(guildEntry(guild));line.append(guilds);
    line.append(create('strong','npgw-guild-ranking-bwa',fmt(row.score)));list.append(line);
  }
  container.append(list);
  container.append(create('p','npgw-guild-ranking-footer','Classifica ordinata per BWA della Gilda. I BWA vengono arrotondati a tre decimali solo nella visualizzazione. In caso di parità, le Gilde condividono la stessa posizione.'));
}

