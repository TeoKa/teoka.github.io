/** NPGW — tile riutilizzabile. Nessuna dipendenza, nessun calcolo BWA nel browser. */
import { GUILDS, CATEGORIES, COLORS, CATEGORY_COLORS, GUILD_IMAGES, CATEGORY_IMAGES, playerImagePath, COMPARISON_COLORS, MAIN_LEADERS } from './tiles-config.js';
import { tileActionLink } from './tiles-navigation.js';
import { savedChoice, rememberChoice, choiceButtons } from './tile-view-state.js';
import { warScoresUrl } from './war-story-links.js';
const ICON_ABBR = { Sketch:'SK', Standard:'ST', Social:'SO', Champions:'CH', Guerre:'GU', Viaggiatore:'VI' };
function classLabel(p){return MAIN_LEADERS[p.player]?'Leader Principale':p.class;}
const fmt = value => Number.isFinite(value) ? value.toFixed(3) : '—';
const el = (tag, cls, txt) => { const node=document.createElement(tag); if(cls) node.className=cls; if(txt!==undefined) node.textContent=String(txt); return node; };
/** Collegamento alla biografia: Leader Principali nelle rispettive Gilde,
 * tutti gli altri giocatori nella loro tile di Agorà. Nessuna modifica ai dati. */
function deedsLink(player) {
  const mainGuild = MAIN_LEADERS[player];
  const slug = String(player).toLowerCase();
  const page = mainGuild ? `${mainGuild.toLowerCase()}.html` : 'agora.html';
  const anchor = mainGuild ? `leader-principale-${slug}` : `giocatore-${slug}`;
  const link = el('a', 'npgw-action-link', 'Leggi le sue gesta');
  const destination = new URL(page, location.href);
  destination.hash = anchor;
  link.href = destination.href;
  return link;
}
function guildName(name) { const span=el('span','guild-name',name); span.style.color=COLORS[name]||''; return span; }
function portraitRole(avatar,name,playerClass){
  const guild=MAIN_LEADERS[name];
  avatar.dataset.playerRole=guild?'principal':playerClass==='Leader'?'leader':'mercenario';
  if(guild)avatar.style.setProperty('--portrait-border-color',COLORS[guild]);
}
function identityIcon(name,isGuild){
  const holder=el('span','npgw-identity-icon');
  holder.style.setProperty('--identity-color',(isGuild?COLORS:CATEGORY_COLORS)[name]||'#9CA3AF');
  const abbreviation=isGuild?name.slice(0,2).toUpperCase():ICON_ABBR[name]||name.slice(0,2).toUpperCase();
  holder.append(el('span','npgw-icon-placeholder',abbreviation));
  const image=(isGuild?GUILD_IMAGES:CATEGORY_IMAGES)[name];
  if(image){const img=el('img');img.src=image;img.alt='';img.loading='lazy';img.addEventListener('error',()=>img.remove());holder.append(img);}
  return holder;
}
function line(label,value,append) {const row=el('div','npgw-line');row.append(el('span','',label),el('strong','',value)); if(append)row.append(append);return row;}
function rankOf(groups,player){for(const row of groups||[])if(row.players?.includes(player))return `#${row.rank}`;return '—';}
function topKeys(object){const entries=Object.entries(object||{});const max=Math.max(0,...entries.map(([,v])=>v));return max>0?entries.filter(([,v])=>v===max).map(([k])=>k):[];}
function metricTable(title, names, source, ranking, player, isGuild=false){
  const panel=el(title?'section':'div',title?'npgw-panel':'npgw-performance-table');if(title)panel.append(el('h3','',title));
  const head=el('div','npgw-metric-head');head.append(el('span','','Voce'),el('span','','Presenze'),el('span','','BWA'),el('span','','Pos.'));panel.append(head);
  for(const name of names){
    const d=source?.[name]||{},row=el('div','npgw-metric-row');
    const nameCell=el('span','npgw-metric-name');
    const iconLink=tileActionLink('',isGuild?'guild':'category',name);iconLink.className='npgw-identity-link';
    iconLink.setAttribute('aria-label',`${isGuild?'Consulta Gilda':'Consulta categoria'}: ${name}`);
    iconLink.append(identityIcon(name,isGuild));nameCell.append(iconLink);
    if(isGuild)nameCell.append(guildName(name));else nameCell.append(el('span','',name));
    const eligible=d.eligible===true;const bw=eligible?fmt(d.rawBwa??d.bwa):'—';
    const position=ranking?.[name]?rankOf(ranking[name],player):'—';
    const isOwnPrincipalGuild=isGuild&&MAIN_LEADERS[player]===name;
    const displayedPosition=!eligible?'—':isOwnPrincipalGuild?'NA':position;
    row.append(nameCell,el('span','num',d.appearances??0),el('strong','num',bw),el('span','num',displayedPosition));
    if(!eligible)row.title='Accesso non ancora raggiunto';
    else if(isOwnPrincipalGuild)row.title='NA: Leader Principale escluso dalla classifica Paladini della propria Gilda';
    panel.append(row);
  }
  return panel;
}
function performancePanel(key,renderBody){
  const panel=el('section','npgw-panel npgw-performance');panel.append(el('h3','','Performance'));
  const controls=el('div'),body=el('div','npgw-performance-body');panel.append(controls,body);
  let group=savedChoice(key,['categories','guilds'],'categories');
  const render=()=>{
    panel.dataset.group=group;
    controls.replaceChildren(choiceButtons([['categories','Categoria'],['guilds','Gilda']],group,value=>{
      group=value;rememberChoice(key,value);render();
    },'Performance'));
    body.replaceChildren(renderBody(group));
  };
  render();return panel;
}
function boxStats(title, entries){const panel=el('section','npgw-panel');panel.append(el('h3','',title));for(const [name,value] of entries)panel.append(line(name,value));return panel;}
function namesList(names){return names?.length?names.join(', '):'—';}
function prerequisites(p){
  const items=[];const a=p.access||{};
  for(const [name,d] of Object.entries(a.categories||{}))if(!d.eligible&&d.remaining>0)items.push(`${name}: mancano ${d.remaining} partite`);
  if(!a.guerre?.eligible){const m=a.guerre?.remainingByCategory||{};items.push('Guerre: '+(Object.entries(m).map(([k,v])=>`${k} (${v})`).join(', ')||'accesso non raggiunto'));}
  if(!a.viaggiatore?.eligible)items.push('Viaggiatore: '+(a.viaggiatore?.missingGuerre?'serve prima Guerre':`mancano le Gilde ${namesList(a.viaggiatore?.missingGuilds)}`));
  return items;
}

const svgNS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},label){const node=document.createElementNS(svgNS,tag);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));if(label!==undefined)node.textContent=label;return node;}

/** Grafici SVG indipendenti dalle librerie: i punti null interrompono la linea. */
function plotHistory(holder, history, names, kind, group, active) {
  holder.replaceChildren();
  const W=Math.min(900,Math.max(280,(document.documentElement.clientWidth||980)-80)),H=275,left=54,right=20,top=20,bottom=40;
  const points=history||[];
  if(!points.length){holder.append(el('p','npgw-empty','Storico non disponibile.'));return;}
  const getValue=(point,name)=>{
    const value=point[group]?.[name];
    if(!value)return null;
    const number=kind==='bwa'?value.bwa:kind==='rank'?(group==='guilds'?value.paladinRank:value.rank):value.appearances;
    return Number.isFinite(number)?number:null;
  };
  const visible=names.filter(name=>active.has(name));
  const values=visible.flatMap(name=>points.map(p=>getValue(p,name)).filter(Number.isFinite));
  if(!values.length){holder.append(el('p','npgw-empty','Nessun valore disponibile per le serie selezionate.'));return;}
  const isRank=kind==='rank';
  // Per i ranking mostra soltanto posizioni realmente occupate:
  // suddividere in 4 intervalli e arrotondare crea tacche duplicate (1, 1, 2, 2...).
  const occupiedRanks=isRank?[...new Set(values)].sort((a,b)=>a-b):[];
  let min=Math.min(...values),max=Math.max(...values);
  if(kind==='count')min=0;
  if(min===max&&!isRank){min=Math.max(0,min-1);max+=1;}
  const pad=isRank||kind==='count'?0:(max-min)*.09;
  min-=pad;max+=pad;
  const first=points[0].matchNumber,last=points.at(-1).matchNumber;
  const x=n=>left+(n-first)/Math.max(1,last-first)*(W-left-right);
  const y=n=>isRank&&min===max?top+(H-top-bottom)/2:top+(isRank?(n-min):(max-n))/(max-min)*(H-top-bottom);
  const graphic=svg('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`Andamento ${kind} per ${group==='guilds'?'Gilda':'categoria'}`});
  // Massimo 9 etichette, tutte presenti nello storico; mai etichette arrotondate.
  const rankTicks=occupiedRanks.length<=9?occupiedRanks:occupiedRanks.filter((_,i)=>i===0||i===occupiedRanks.length-1||i%Math.ceil((occupiedRanks.length-1)/8)===0);
  const ticks=isRank?rankTicks:Array.from({length:5},(_,i)=>max-i*(max-min)/4);
  for(const val of ticks){
    const yy=y(val);
    graphic.append(svg('line',{x1:left,y1:yy,x2:W-right,y2:yy,stroke:'#395067','stroke-dasharray':'3 5'}));
    graphic.append(svg('text',{x:left-10,y:yy+4,'text-anchor':'end',fill:'#b3c5d8','font-size':13},isRank?String(val):kind==='count'?String(Math.round(val)):fmt(val)));
  }
  for(let i=0;i<=4;i++){
    const match=first+(last-first)*i/4,xx=x(match);
    graphic.append(svg('text',{x:xx,y:H-11,'text-anchor':'middle',fill:'#b3c5d8','font-size':13},`#${Math.round(match)}`));
  }
  for(const name of visible){
    const color=group==='guilds'?COLORS[name]:CATEGORY_COLORS[name];
    let segment=[];
    const flush=()=>{if(segment.length){graphic.append(svg('polyline',{points:segment.map(([xx,yy])=>`${xx},${yy}`).join(' '),fill:'none',stroke:color,'stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'}));segment=[];}};
    for(const point of points){
      const n=getValue(point,name);
      if(n===null){flush();continue;}
      const xx=x(point.matchNumber),yy=y(n);segment.push([xx,yy]);
      const dot=svg('circle',{cx:xx,cy:yy,r:3.2,fill:color,stroke:'#142132','stroke-width':1});
      const tooltip=kind==='bwa'?fmt(n):String(n);
      dot.append(svg('title',{},`${name} · Partita #${point.matchNumber} · ${tooltip}${point.participated?' · Presente':' · Assente'}`));
      graphic.append(dot);
    }
    flush();
  }
  holder.append(graphic);
}

function playerHistoryPanel(snapshot,playerName){
  const section=el('section','npgw-panel npgw-history');section.append(el('h3','','Andamento'));
  const points=snapshot.history?.players?.[playerName]||[];
  const controls=el('div'),metrics=el('div'),charts=el('div','npgw-history-charts');
  const note=el('p','npgw-chart-note');section.append(controls,metrics,charts,note);
  const profile=snapshot.players[playerName];
  let group=savedChoice('player-history-group',['categories','guilds'],'categories');
  let kind=savedChoice('player-history-metric',['bwa','rank','count'],'rank');
  const inactive={
    categories:new Set(CATEGORIES.filter(name=>['Champions','Guerre','Viaggiatore'].includes(name)
      || !(name==='Viaggiatore'?profile.viaggiatore:profile.categories?.[name])?.eligible)),
    guilds:new Set(GUILDS.filter(name=>!profile.guilds?.[name]?.eligible)),
  };
  const render=()=>{
    section.dataset.group=group;section.dataset.metric=kind;
    controls.replaceChildren(choiceButtons([['categories','Categorie'],['guilds','Gilde']],group,value=>{
      group=value;rememberChoice('player-history-group',value);render();
    },'Categorie o Gilde'));
    metrics.replaceChildren(choiceButtons([['bwa','BWA'],['rank','Classifica'],['count','Presenze']],kind,value=>{
      kind=value;rememberChoice('player-history-metric',value);render();
    },'Metrica dello storico'));
    charts.replaceChildren();const names=group==='categories'?CATEGORIES:GUILDS;
    const legend=el('div','npgw-chart-legend'),selected=new Set(names.filter(name=>!inactive[group].has(name)));
    for(const name of names){
      const button=el('button','npgw-icon-toggle'+(selected.has(name)?' active':''));button.type='button';
      button.title=name;button.setAttribute('aria-label',`${selected.has(name)?'Nascondi':'Mostra'} andamento ${name}`);
      button.setAttribute('aria-pressed',String(selected.has(name)));button.append(identityIcon(name,group==='guilds'));
      button.addEventListener('click',()=>{if(selected.has(name))inactive[group].add(name);else inactive[group].delete(name);render();});legend.append(button);
    }
    const graphic=el('div','npgw-chart-svg');plotHistory(graphic,points,names,kind,group,selected);charts.append(legend,graphic);
    note.textContent=kind==='count'?'Le presenze sono cumulative: ogni punto mostra il totale fino a quella partita.':group==='guilds'
      ?'Posizione = classifica Paladini (Leader e Mercenari separati; Leader Principali esclusi). Le assenze possono comunque modificare il BWA.'
      :'Posizione = classifica della propria classe. Per Champions il ranking dipende solo dai primi posti da Partecipante, mentre il grafico BWA mostra la performance Champions.';
  };
  render();return section;
}
/** Renderizza in un elemento DOM una tile Consulta giocatore. */
function firstAppearanceDate(snapshot,name){
  const wars=[...(snapshot.wars?.official||[]),...(snapshot.wars?.sideQuest||[])];
  const matches=wars.flatMap(w=>w.games||[]).filter(m=>m.players?.some(p=>p.name===name));
  matches.sort((a,b)=>a.matchNumber-b.matchNumber);
  const date=matches[0]?.date;if(!date)return null;
  const parts=String(date).split('/').map(Number);
  if(parts.length!==3||parts.some(n=>!Number.isFinite(n)))return date;
  const [day,month,year]=parts;const parsed=new Date(Date.UTC(year,month-1,day));
  if(parsed.getUTCDate()!==day||parsed.getUTCMonth()!==month-1)return date;
  return new Intl.DateTimeFormat('it-IT',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(parsed);
}
/** Ultima partecipazione effettivamente giocata: date del CSV, poi numero partita.
 * La Panchina non indica una partita giocata. Nessun ricalcolo dei risultati. */
export function latestPlayerWar(snapshot,playerName){
  const dateValue=value=>{
    const match=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value||'');
    if(!match)return 0;
    return Date.UTC(Number(match[3]),Number(match[2])-1,Number(match[1]));
  };
  let latest=null;
  for(const war of [...(snapshot.wars?.official||[]),...(snapshot.wars?.sideQuest||[])]){
    for(const game of war.games||[]){
      if(!game.players?.some(p=>p.name===playerName&&p.status==='Partecipante'))continue;
      const date=dateValue(game.date),number=Number(game.matchNumber)||0;
      if(!latest||date>latest.date||(date===latest.date&&number>latest.number))latest={war,date,number};
    }
  }
  return latest?.war||null;
}
export function renderPlayerTile(container, snapshot, playerName){
  container.replaceChildren();container.classList.add('npgw-player-tile');
  const p=snapshot?.players?.[playerName];if(!p){container.append(el('p','npgw-empty','Giocatore non trovato.'));return;}
  const avatar=el('div','npgw-player-avatar');avatar.setAttribute('aria-label',`Foto di ${p.player}`);
  avatar.setAttribute('data-player-class',p.class);
  portraitRole(avatar,p.player,p.class);
  avatar.append(el('span','npgw-avatar-placeholder','♟'));
  const photo=el('img');photo.src=playerImagePath(p.player);photo.alt=`Ritratto di ${p.player}`;photo.loading='lazy';
  photo.addEventListener('error',()=>photo.remove());avatar.append(photo);
  const header=el('header','npgw-player-head');const title=el('div');title.append(el('span','eyebrow','GUILDS WAR'),el('h2','',p.player),el('span','player-class',classLabel(p)));
  const since=firstAppearanceDate(snapshot,p.player);
  if(since)title.append(el('span','npgw-player-since',`Nel Campionato dal ${since}`));
  // Un contenitore neutro evita le regole globali `nav` del sito Boxalmatch.
  const actions=el('div','npgw-profile-actions');actions.setAttribute('role','navigation');actions.setAttribute('aria-label','Navigazione profilo');
  actions.append(tileActionLink('Confronta questo giocatore','compare',p.player));
  if(MAIN_LEADERS[p.player]){
    const guild=MAIN_LEADERS[p.player],link=tileActionLink('','guild',guild);
    link.append(el('span','','Consulta'),identityIcon(guild,true),el('span','',guild));actions.append(link);
  }
  actions.append(deedsLink(p.player));
  const lastWar=latestPlayerWar(snapshot,p.player);
  if(lastWar){
    const jump=el('a','npgw-action-link','La sua ultima Guerra');
    jump.href=warScoresUrl(lastWar.chapter);actions.append(jump);
  }
  const overall=el('div','overall');overall.append(el('span','','BWA GUERRE'),el('strong','',p.categories?.Guerre?.eligible?fmt(p.categories.Guerre.rawBwa):'—'),el('small','',`#${rankOf(snapshot.rankings?.categories?.Guerre?.[p.class],playerName).replace('#','')}`));
  if(!p.categories?.Guerre?.eligible)overall.lastChild.textContent='Non classificato';header.append(avatar,title,overall,actions);container.append(header);
  const fav=topKeys(p.statistics?.guilds);
  // Gilda migliore = BWA massimo effettivo, anche per un Leader Principale.
  // Nessun arrotondamento; tutte le Gilde con BWA identico condividono il primato.
  const bwaGuilds=GUILDS.filter(g=>p.guilds?.[g]?.eligible&&Number.isFinite(p.guilds[g].rawBwa));
  const bestBwa=bwaGuilds.length?Math.max(...bwaGuilds.map(g=>p.guilds[g].rawBwa)):null;
  const best=bwaGuilds.filter(g=>p.guilds[g].rawBwa===bestBwa);
  const identityLabel=MAIN_LEADERS[p.player]?'Leader della Gilda':'Gilde del cuore';
  const identityValue=MAIN_LEADERS[p.player]||namesList(fav);
  const summary=el('div','npgw-highlights');for(const [name,value] of [['Presenze',p.statistics?.appearances??0],['Partecipante',p.statistics?.participant??0],['Panchina',p.statistics?.bench??0],[identityLabel,identityValue],['Gilda migliore',namesList(best)]]){const item=el('div','npgw-highlight');item.append(el('span','',name),el('strong','',value));summary.append(item);}container.append(summary);
  if(p.viaggiatore?.eligible){
    const notice=el('aside','npgw-traveler-notice');notice.append(el('strong','','🏅 Accesso all’Award Viaggiatore'),el('p','','Per ottenere anche un Award Guerre, la medaglia deve essere superiore a quella ottenuta in Viaggiatore. Classifica provvisoria e BWA Guerre restano invariati.'));container.append(notice);
  }
  const catRanks={};for(const c of CATEGORIES)catRanks[c]=snapshot.rankings?.categories?.[c]?.[p.class];
  const guildRanks={};for(const g of GUILDS)guildRanks[g]=snapshot.rankings?.paladins?.[g]?.[p.class];
  container.append(performancePanel('player-performance-group',group=>group==='categories'
    ?metricTable(null,CATEGORIES,{...p.categories,Viaggiatore:p.viaggiatore},catRanks,p.player)
    :metricTable(null,GUILDS,p.guilds,guildRanks,p.player,true)));
  container.append(playerHistoryPanel(snapshot,playerName));
  const stats=el('div','npgw-grid');const s=p.statistics||{};
  stats.append(boxStats('Piazzamenti',[['1°',s.placements?.['1']??0],['2°',s.placements?.['2']??0],['3°',s.placements?.['3']??0],['4°',s.placements?.['4']??0],['5° o inferiore',s.placements?.lower??0]]));
  stats.append(boxStats('Modalità e attrezzatura',[['TS',s.modes?.TS??0],['FFA',s.modes?.FFA??0],['MTS',s.modes?.MTS??0],['Equipaggiamento speciale (GA)',s.equipmentGA??0],['Sayans',s.sayans??0],['Errata Corrige',s.penaltiesEC??0],['Gilda sbilanciata: penalizzato',s.unbalancedGuild??0]]));
  // Le chiavi nel JSON restano quelle del motore; i nomi pubblici seguono il Regolamento.
  const compositionNames={
    '1 Leader + Support':'1 Leader e Mercenari',
    'Support only':'Solo Mercenari',
    '2 or more Leaders + Support':'+2 Leaders e Mercenari',
    'Leaders only':'Solo Leaders'
  };
  stats.append(boxStats('Composizione Gilda',Object.entries(s.compositions||{}).map(([name,count])=>[compositionNames[name]??name,count])));
  stats.append(boxStats('Relazioni',[['Alleato del cuore',namesList(p.relationships?.heartAllies)],['Acerrimo nemico',namesList(p.relationships?.archEnemies)],['Primi posti Champions (partecipante)',p.championWins??0]]));container.append(stats);
  const missing=prerequisites(p);if(missing.length){const panel=el('section','npgw-panel');panel.append(el('h3','','Accessi ancora da raggiungere'));for(const item of missing)panel.append(el('p','npgw-access',item));container.append(panel);}
  for(const panel of container.querySelectorAll('.npgw-panel')){
    const heading=panel.querySelector('h3');
    if(heading)heading.after(el('small','npgw-player-subtitle',p.player));
  }
  const note=el('p','npgw-footer','BWA a 3 decimali solo in visualizzazione, senza arrotondamenti nei calcoli. “—” = accesso non raggiunto. Se non hai partecipato, L e k possono comunque cambiare la performance.');container.append(note);
}
export async function loadSnapshot(url){const response=await fetch(url,{cache:'no-cache'});if(!response.ok)throw new Error(`Impossibile leggere lo snapshot (${response.status})`);const data=await response.json();if(!data.players||!data.rankings)throw new Error('Formato snapshot non valido');return data;}
export function mountPlayerSelector(select,container,snapshot){select.replaceChildren();for(const name of Object.keys(snapshot.players).sort((a,b)=>a.localeCompare(b,'it'))){const option=el('option','',name);option.value=name;select.append(option);}const show=()=>{sessionStorage.setItem('npgw-player',select.value);renderPlayerTile(container,snapshot,select.value);};select.addEventListener('change',show);const requested=new URLSearchParams(location.search).get('player');select.value=(requested&&snapshot.players[requested])?requested:select.options[0]?.value;show();}

// Step 17: confronto di due profili. Tutti i valori arrivano dallo snapshot corrente.
function comparisonAvatar(player,playerClass){
  const block=el('div','npgw-player-avatar');block.append(el('span','npgw-avatar-placeholder','♟'));
  if(playerClass)block.setAttribute('data-player-class',playerClass);
  portraitRole(block,player,playerClass);
  const img=el('img');img.src=playerImagePath(player);img.alt=`Foto di ${player}`;img.addEventListener('error',()=>img.remove());block.append(img);
  return block;
}
function comparisonStat(label,first,second){
  const row=el('div','npgw-compare-row');row.append(el('span','npgw-compare-value',first),el('span','npgw-compare-label',label),el('span','npgw-compare-value',second));return row;
}
function comparisonSection(title, names, first, second, firstPlayer, secondPlayer, guild=false){
  const section=el(title?'section':'div',title?'npgw-panel npgw-compare-section':'npgw-compare-section');if(title)section.append(el('h3','',title));
  const heading=el('div','npgw-compare-row npgw-compare-column-heading');
  heading.append(el('span','npgw-compare-value',firstPlayer),el('span','npgw-compare-label',''),el('span','npgw-compare-value',secondPlayer));
  section.append(heading);
  for(const name of names){
    const a=first[name],b=second[name],row=el('div','npgw-compare-row');
    const label=el('span','npgw-compare-label');
    label.title=name;
    label.setAttribute('aria-label',name);
    const icon=identityIcon(name,guild);
    icon.setAttribute('aria-hidden','true');
    label.append(icon);
    row.append(el('span','npgw-compare-value',a?.eligible?fmt(a.rawBwa):'—'),label,el('span','npgw-compare-value',b?.eligible?fmt(b.rawBwa):'—'));
    const af=a?.eligible?a.rawBwa:null,bf=b?.eligible?b.rawBwa:null;
    if(af!==null&&bf!==null){if(af>bf)row.firstChild.classList.add('winner');else if(bf>af)row.lastChild.classList.add('winner');}
    row.title=`${name}: ${a?.appearances??0} presenze vs ${b?.appearances??0} presenze`;
    section.append(row);
  }
  return section;
}
function comparisonTrend(container,snapshot,first,second){
  const section=el('section','npgw-panel npgw-compare-trend');section.append(el('h3','','Confronto storico'));
  section.append(el('small','npgw-player-subtitle',`${first} · ${second}`));
  const metrics=el('div'),picker=el('select','npgw-compare-picker');picker.setAttribute('aria-label','Categoria o Gilda dello storico');
  for(const [names,prefix] of [[CATEGORIES,'Categoria'],[GUILDS,'Gilda']])for(const name of names){
    const option=el('option','',`${prefix}: ${name}`);option.value=(prefix==='Categoria'?'categories':'guilds')+'|'+name;picker.append(option);
  }
  const legend=el('div','npgw-compare-legend'),chart=el('div','npgw-chart-svg'),caption=el('p','npgw-chart-note');
  section.append(metrics,picker,legend,chart,caption);
  let kind=savedChoice('compare-player-history-metric',['bwa','rank'],'rank');
  const inactivePlayers=new Set();
  const redraw=()=>{
    section.dataset.metric=kind;chart.replaceChildren();legend.replaceChildren();caption.textContent='';
    metrics.replaceChildren(choiceButtons([['bwa','BWA'],['rank','Classifica']],kind,value=>{
      kind=value;rememberChoice('compare-player-history-metric',value);redraw();
    },'Metrica dello storico'));
    const [group,name]=picker.value.split('|'),isRank=kind==='rank';
    const valueOf=row=>row[group]?.[name]?.[isRank?(group==='guilds'?'paladinRank':'rank'):'bwa'];
    const paths=[first,second].map(player=>snapshot.history?.players?.[player]||[]);
    const hasData=paths.map(rows=>rows.some(row=>Number.isFinite(valueOf(row))));
    const metricName=isRank?'Classifica':'BWA';
    [first,second].forEach((player,idx)=>{
      const available=hasData[idx],active=available&&!inactivePlayers.has(player);
      const button=el('button','npgw-compare-icon-button'+(active?' active':''));button.type='button';button.disabled=!available;
      button.title=available?`${player} · clicca per ${active?'nascondere':'mostrare'} la curva`:`${player} · ${metricName} non disponibile per ${name}`;
      button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(active));
      button.style.setProperty('--line-color',COMPARISON_COLORS[idx]);button.append(comparisonAvatar(player),el('span','npgw-compare-legend-name',player));
      button.addEventListener('click',()=>{if(inactivePlayers.has(player))inactivePlayers.delete(player);else inactivePlayers.add(player);redraw();});legend.append(button);
    });
    caption.textContent=isRank?'Posizioni relative alla classe di ciascun giocatore; per le Gilde si usa la classifica Paladini. Clicca sulle foto per mostrare o nascondere le curve.'
      :'Clicca sulle foto per mostrare o nascondere i giocatori. Le icone senza BWA disponibile non sono selezionabili.';
    const values=paths.flatMap((rows,idx)=>!inactivePlayers.has(idx?second:first)?rows.map(valueOf).filter(Number.isFinite):[]);
    if(!hasData.some(Boolean)){chart.append(el('p','npgw-empty',isRank?'Nessun giocatore ha ancora una posizione disponibile per questa selezione.':'Nessun giocatore ha ancora BWA disponibile per questa selezione.'));return;}
    if(!values.length){chart.append(el('p','npgw-empty','Attiva un’icona giocatore per visualizzare il grafico.'));return;}
    const allMatches=paths.flat().map(row=>row.matchNumber).filter(Number.isFinite);
    const firstMatch=Math.min(...allMatches),lastMatch=Math.max(...allMatches);
    const W=Math.min(900,Math.max(280,(document.documentElement.clientWidth||980)-80)),H=250,L=55,R=20,T=20,B=35;
    const minimum=Math.min(...values),maximum=Math.max(...values),range=Math.max(maximum-minimum,.02);
    const min=isRank?minimum:minimum-range*.08,max=isRank?maximum:maximum+range*.08;
    const x=n=>L+(n-firstMatch)/Math.max(1,lastMatch-firstMatch)*(W-L-R);
    const y=n=>isRank?(min===max?T+(H-T-B)/2:T+(n-min)/(max-min)*(H-T-B)):T+(max-n)/(max-min)*(H-T-B);
    const graphic=svg('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`Confronto ${metricName} ${name}: ${first} e ${second}`});
    const ranks=[...new Set(values)].sort((a,b)=>a-b);
    const ticks=isRank?(ranks.length<=9?ranks:ranks.filter((_,i)=>i===0||i===ranks.length-1||i%Math.ceil((ranks.length-1)/8)===0))
      :Array.from({length:5},(_,i)=>max-i*(max-min)/4);
    for(const v of ticks){const yy=y(v);graphic.append(svg('line',{x1:L,x2:W-R,y1:yy,y2:yy,stroke:'#385067','stroke-dasharray':'3 5'}),svg('text',{x:L-7,y:yy+4,'text-anchor':'end',fill:'#b4c5d9','font-size':13},isRank?String(v):fmt(v)));}
    for(let i=0;i<=4;i++){const n=firstMatch+(lastMatch-firstMatch)*i/4;graphic.append(svg('text',{x:x(n),y:H-9,'text-anchor':'middle',fill:'#b4c5d9','font-size':13},`#${Math.round(n)}`));}
    paths.forEach((rows,idx)=>{
      const player=idx?second:first,color=COMPARISON_COLORS[idx];if(inactivePlayers.has(player))return;let points=[];
      const flush=()=>{if(points.length)graphic.append(svg('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:color,'stroke-width':3,'stroke-linecap':'round'}));points=[];};
      for(const row of rows){const v=valueOf(row);if(!Number.isFinite(v)){flush();continue;}points.push([x(row.matchNumber),y(v)]);
        const dot=svg('circle',{cx:x(row.matchNumber),cy:y(v),r:3,fill:color});dot.append(svg('title',{},`${player} · Partita #${row.matchNumber} · ${metricName} ${isRank?'#'+v:fmt(v)}`));graphic.append(dot);
      }flush();
    });chart.append(graphic);
  };
  picker.addEventListener('change',redraw);redraw();return section;
}
/** Confronto affiancato con esattamente due giocatori. */
export function renderComparisonTile(container,snapshot,firstName,secondName){
  container.replaceChildren();container.classList.add('npgw-player-tile','npgw-comparison');
  const a=snapshot.players[firstName],b=snapshot.players[secondName];if(!a||!b){container.append(el('p','npgw-empty','Giocatore non trovato.'));return;}
  if(firstName===secondName){container.append(el('p','npgw-empty','Seleziona due giocatori diversi per confrontarli.'));return;}
  const top=el('div','npgw-compare-head');for(const p of [a,b]){
    const card=el('div','npgw-compare-profile');card.append(comparisonAvatar(p.player,p.class));
    const info=el('div');info.append(el('h2','',p.player),el('span','player-class',classLabel(p)),el('p','',`BWA Guerre: ${p.categories.Guerre.eligible?fmt(p.categories.Guerre.rawBwa):'—'}`));
    info.append(tileActionLink('Consulta giocatore','player',p.player));card.append(info);top.append(card);
  }
  container.append(top);
  container.append(performancePanel('compare-performance-group',group=>group==='categories'
    ?comparisonSection(null,CATEGORIES,{...a.categories,Viaggiatore:a.viaggiatore},{...b.categories,Viaggiatore:b.viaggiatore},firstName,secondName)
    :comparisonSection(null,GUILDS,a.guilds,b.guilds,firstName,secondName,true)));
  const stats=el('section','npgw-panel npgw-compare-section');stats.append(el('h3','','Statistiche'));
  const cumulativeHeading=comparisonStat('',firstName,secondName);
  cumulativeHeading.classList.add('npgw-compare-column-heading');
  stats.append(cumulativeHeading);
  const sa=a.statistics,sb=b.statistics;
  const pairs=[['Partite',sa.appearances,sb.appearances],['Partecipante',sa.participant,sb.participant],['Panchina',sa.bench,sb.bench],...['1','2','3','4','lower'].map(k=>[k==='lower'?'5° o inferiore':`${k}°`,sa.placements[k],sb.placements[k]]),...CATEGORIES.slice(0,4).map(k=>[`Presenze ${k}`,sa.categories[k],sb.categories[k]]),['GA',sa.equipmentGA,sb.equipmentGA],['Sayans',sa.sayans??0,sb.sayans??0],['Errata Corrige',sa.penaltiesEC,sb.penaltiesEC],['Gilda sbilanciata',sa.unbalancedGuild,sb.unbalancedGuild],...['TS','FFA','MTS'].map(k=>[k,sa.modes[k],sb.modes[k]])];
  for(const [label,x,y] of pairs)stats.append(comparisonStat(label,x??0,y??0));container.append(stats);
  const together=snapshot.relationships?.together?.[firstName]?.[secondName],against=snapshot.relationships?.against?.[firstName]?.[secondName];
  const head=el('section','npgw-panel');head.append(el('h3','','Incontri diretti'),el('small','npgw-player-subtitle',`${firstName} · ${secondName}`),line('Partite insieme',together??a.relationships?.together?.[secondName]??0),line('Partite contro',against??a.relationships?.against?.[secondName]??0));container.append(head);
  container.append(comparisonTrend(container,snapshot,firstName,secondName));
  container.append(el('p','npgw-footer','BWA mostrati a tre decimali; confronto basato sui valori non arrotondati. Posizioni di classifica diverse per classe non sono confrontate direttamente.'));
}
export function mountComparisonSelectors(firstSelect,secondSelect,container,snapshot){
  const names=Object.keys(snapshot.players).sort((a,b)=>a.localeCompare(b,'it'));
  for(const select of [firstSelect,secondSelect]){select.replaceChildren();for(const name of names){const option=el('option','',name);option.value=name;select.append(option);}}
  const query=new URLSearchParams(location.search),first=query.get('first'),second=query.get('second')||sessionStorage.getItem('npgw-compare-second');
  firstSelect.value=(first&&snapshot.players[first])?first:names[0];
  secondSelect.value=(second&&snapshot.players[second]&&second!==firstSelect.value)?second:names.find(x=>x!==firstSelect.value);
  const show=()=>{sessionStorage.setItem('npgw-compare-second',secondSelect.value);renderComparisonTile(container,snapshot,firstSelect.value,secondSelect.value);};
  firstSelect.addEventListener('change',show);secondSelect.addEventListener('change',show);show();
}
