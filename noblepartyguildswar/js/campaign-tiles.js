import { standardCarousel } from './standard-carousel.js';
/** Calendari statici NPGW. Leggono solo il JSON e non alterano le classifiche. */
import { COLORS, GUILDS, GUILD_IMAGES } from './tiles-config.js';
import { tileActionLink } from './tiles-navigation.js';
import { attachWarLinks } from './war-story-links.js';

const el=(tag,cls='',label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=String(label);return n;};

function guildBadge(guild){
  const badge=tileActionLink('', 'guild', guild);badge.className='npgw-campaign-guild';badge.setAttribute('aria-label',`Consulta Gilda ${guild}`);
  const icon=el('span','npgw-campaign-crest',guild.slice(0,2).toUpperCase());
  if(GUILD_IMAGES[guild]){const img=el('img');img.src=GUILD_IMAGES[guild];img.alt='';img.loading='lazy';img.addEventListener('error',()=>img.remove());icon.append(img);}
  const name=el('span','',guild);name.style.color=COLORS[guild]||'#fff';badge.append(icon,name);return badge;
}

function army(guilds){
  const members=guilds||[],holder=el('div',`npgw-campaign-army npgw-campaign-army--${members.length}`);
  for(const guild of members)holder.append(guildBadge(guild));
  return holder;
}

function versus(war){
  const line=el('div','npgw-campaign-versus');
  line.append(army(war?.armies?.[0]||[]),el('span','npgw-campaign-vs','VS'),army(war?.armies?.[1]||[]));
  return line;
}

function score(war){
  if(!war?.played)return el('strong','npgw-campaign-score pending','Da giocare');
  const a=war.score?.[0]??0,b=war.score?.[1]??0;
  return el('strong','npgw-campaign-score',`${a} – ${b}`);
}

function tieNote(war){
  if(!war?.tiedGames)return null;
  return el('p','npgw-campaign-tie',`${war.tiedGames} pareggi: +1 a entrambe le Armate, quindi il totale può superare 4 punti.`);
}

function campaignWarLinks(row,war){if(war?.played)attachWarLinks(row,war.chapter);}

export function renderOfficialCampaign(container,snapshot){
  container.replaceChildren();container.classList.add('npgw-campaign-tile');
  const wars=snapshot.wars?.official||[];
  const header=el('header','npgw-campaign-head');header.append(el('span','npgw-campaign-eyebrow','GUILDS WAR'),el('h2','','Campagna Ufficiale'));
  header.append(el('p','',`${wars.filter(w=>w.played).length} Guerre disputate su ${wars.length} previste`));container.append(header);
  const list=el('div','npgw-campaign-official-list');
  for(let i=0;i<wars.length;i++){
    const war=wars[i],row=el('article','npgw-campaign-war'+(war.played?' played':' unplayed'));
    const heading=el('div','npgw-campaign-war-heading');heading.append(el('span','npgw-campaign-index',String(i+1).padStart(2,'0')));
    heading.append(el('h3','',war.chapter));row.append(heading,versus(war));
    const result=el('div','npgw-campaign-slot-result');result.append(score(war));row.append(result);
    const note=tieNote(war);if(note)row.append(note);campaignWarLinks(row,war);list.append(row);
  }
  container.append(standardCarousel([...list.children], 'Campagna Ufficiale'));
}

function slotLabel(number,perArmy){return `Slot ${number} · ${perArmy} VS ${perArmy}`;}

function renderSideGuild(container,roadmap,byChapter){
  const panel=el('section','npgw-campaign-side-guild');panel.style.setProperty('--npgw-campaign-guild',COLORS[roadmap.guild]||'#a0a0a0');
  const header=el('div','npgw-campaign-side-head');header.append(guildBadge(roadmap.guild));
  header.append(el('div','npgw-campaign-side-campaign',roadmap.sideQuestCampaign));panel.append(header);
  for(const slot of roadmap.slots||[]){
    const war=slot.war?byChapter.get(slot.war):null;
    const row=el('div','npgw-campaign-slot'+(slot.war?' occupied':' available'));
    const head=el('div','npgw-campaign-slot-heading');head.append(el('span','',slotLabel(slot.number,slot.guildsPerArmy)));
    head.append(el('strong','',slot.war||'Disponibile'));row.append(head);
    if(war){row.append(versus(war));const result=el('div','npgw-campaign-slot-result');result.append(score(war));row.append(result);
      const note=tieNote(war);if(note)row.append(note);campaignWarLinks(row,war);
    }
    panel.append(row);
  }
  container.append(panel);
}

export function renderSideQuestCampaign(container,snapshot){
  container.replaceChildren();container.classList.add('npgw-campaign-tile');
  const roadmaps=snapshot.wars?.roadmaps||{},wars=snapshot.wars?.sideQuest||[];
  const byChapter=new Map(wars.map(w=>[w.chapter,w]));
  const header=el('header','npgw-campaign-head');header.append(el('span','npgw-campaign-eyebrow','GUILDS WAR'),el('h2','','Campagna Side Quest'));
  header.append(el('p','','Cinque slot indipendenti per Gilda: due 1 VS 1, due 2 VS 2 e uno 3 VS 3.'));container.append(header);
  const panels=el('div','npgw-campaign-side-grid');for(const guild of GUILDS){const roadmap=roadmaps[guild];if(roadmap)renderSideGuild(panels,roadmap,byChapter);}
  container.append(standardCarousel([...panels.children], 'Campagne Side Quest'));
  container.append(el('p','npgw-campaign-footnote','Una Guerra Side Quest può essere nell’archivio globale anche se non occupa uno slot della roadmap di una determinata Gilda.'));
}

/** Profilo statico della roadmap: una Gilda scelta nell'HTML, nessun selettore. */
export function renderGuildRoadmap(container,snapshot,guild){
  container.replaceChildren();container.classList.add('npgw-campaign-tile','npgw-campaign-roadmap');
  const roadmap=snapshot.wars?.roadmaps?.[guild];
  if(!roadmap){container.append(el('p','npgw-tile-error',`Roadmap non disponibile per ${guild||'la Gilda richiesta'}.`));return;}
  const official=snapshot.wars?.official||[],side=snapshot.wars?.sideQuest||[];
  const officialIndex=new Map(official.map((war,index)=>[war.chapter,index+1]));
  const byOfficial=new Map(official.map(war=>[war.chapter,war]));
  const bySide=new Map(side.map(war=>[war.chapter,war]));
  const header=el('header','npgw-campaign-head npgw-campaign-roadmap-head');
  header.style.setProperty('--npgw-campaign-guild',COLORS[guild]||'#aaa');
  header.append(el('span','npgw-campaign-eyebrow','ROADMAP GUILDS WAR'));
  const title=el('div','npgw-campaign-roadmap-title');title.append(guildBadge(guild),el('h2','','Campagne della Gilda'));header.append(title);
  container.append(header);

  const officialSection=el('section','npgw-campaign-roadmap-section');
  officialSection.append(el('h3','','Campagna Ufficiale'));
  officialSection.append(el('p','npgw-campaign-roadmap-campaign',roadmap.officialCampaign));
  const list=el('div','npgw-campaign-official-list');
  for(const chapter of roadmap.official||[]){
    const war=byOfficial.get(chapter);
    if(!war)continue;
    const row=el('article','npgw-campaign-war'+(war.played?' played':' unplayed'));
    const heading=el('div','npgw-campaign-war-heading');
    heading.append(el('span','npgw-campaign-index',String(officialIndex.get(chapter)).padStart(2,'0')));
    heading.append(el('h3','',war.chapter));row.append(heading,versus(war));
    const result=el('div','npgw-campaign-slot-result');result.append(score(war));row.append(result);
    const note=tieNote(war);if(note)row.append(note);campaignWarLinks(row,war);list.append(row);
  }
  officialSection.append(standardCarousel([...list.children], 'Campagna Ufficiale'));container.append(officialSection);

  const sideSection=el('section','npgw-campaign-roadmap-section');
  sideSection.append(el('h3','','Campagna Side Quest'));
  sideSection.append(el('p','npgw-campaign-roadmap-campaign',roadmap.sideQuestCampaign));
  renderSideGuild(sideSection,roadmap,bySide);container.append(sideSection);
}

/** Le campagne possono essere montate separatamente nella pagina della Gilda. */
export function renderGuildOfficialCampaign(container,snapshot,guild){
  container.replaceChildren();container.classList.add('npgw-campaign-tile');
  const roadmap=snapshot.wars?.roadmaps?.[guild];
  if(!roadmap){container.append(el('p','npgw-tile-error',`Roadmap non disponibile per ${guild}.`));return;}
  const official=snapshot.wars?.official||[];
  const index=new Map(official.map((war,i)=>[war.chapter,i+1]));
  const byChapter=new Map(official.map(war=>[war.chapter,war]));
  const list=el('div','npgw-campaign-official-list');
  for(const chapter of roadmap.official||[]){
    const war=byChapter.get(chapter);if(!war)continue;
    const row=el('article','npgw-campaign-war'+(war.played?' played':' unplayed'));
    const heading=el('div','npgw-campaign-war-heading');
    heading.append(el('span','npgw-campaign-index',String(index.get(chapter)).padStart(2,'0')));
    heading.append(el('h3','',war.chapter));row.append(heading,versus(war));
    const result=el('div','npgw-campaign-slot-result');result.append(score(war));row.append(result);
    const note=tieNote(war);if(note)row.append(note);campaignWarLinks(row,war);list.append(row);
  }
  container.append(standardCarousel([...list.children], 'Campagna Ufficiale'));
}

export function renderGuildSideQuestCampaign(container,snapshot,guild){
  container.replaceChildren();container.classList.add('npgw-campaign-tile');
  const roadmap=snapshot.wars?.roadmaps?.[guild];
  if(!roadmap){container.append(el('p','npgw-tile-error',`Roadmap non disponibile per ${guild}.`));return;}
  const side=snapshot.wars?.sideQuest||[];
  renderSideGuild(container,roadmap,new Map(side.map(w=>[w.chapter,w])));
}
