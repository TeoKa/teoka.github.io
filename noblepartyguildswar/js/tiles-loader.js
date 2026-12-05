import { renderGuildWarsTile } from './guild-wars-tile.js';
import { loadSnapshot, mountPlayerSelector, renderPlayerTile, renderComparisonTile } from './player-tile.js';
import { mountComparisonSelectors } from './compare-tile.js';
import { mountGuildSelector, renderGuildTile } from './guild-tile.js';
import { mountGuildComparisonSelectors, renderGuildComparisonTile } from './compare-guild-tile.js';
import { renderAwardTile, mountAwardSelector } from './award-tile.js?v=awards-final-2';
import { mountWarSelector } from './war-match-tile.js';
import { renderOfficialCampaign, renderSideQuestCampaign, renderGuildRoadmap, renderGuildOfficialCampaign, renderGuildSideQuestCampaign } from './campaign-tiles.js';
import { renderGuildRankingTile } from './guild-ranking-tile.js';
import { renderSovereignAwardTile } from './sovereign-award-tile.js?v=awards-final-2';
import { renderAccessMatrixTile, renderRelationshipMatrixTile } from './matrix-tiles.js';
import { renderChampionshipProgressTile } from './championship-progress-tile.js';
import { renderParticipantsTile } from './participants-tile.js';
import { renderWarProposalTile } from './war-proposal-tile.js';
import { renderHomeOverviewTile } from './home-overview-tile.js';
import { renderParametersHistory, renderFinalParameters } from './bwa-parameters-tile.js';
import { watchTileLanguage } from './tiles-i18n.js';

// Una richiesta condivisa per URL per tutte le tile presenti sulla stessa pagina.
const cache = new Map();
export function getNpgwSnapshot(url = new URL('../scores_engine_npgw/snapshots/current.json', import.meta.url).href) {
  const key=String(url);
  if(!cache.has(key))cache.set(key,loadSnapshot(key).catch(error=>{cache.delete(key);throw error;}));
  return cache.get(key);
}

/** Un solo JSON finale per tutte le tile Award statiche nella stessa pagina.
 * Nessun valore configurato => podi vuoti, mai current.json implicito. */
export function getFinalAwardsSnapshotUrl(host) {
  const local=host.dataset.npgwSnapshot?.trim();
  if(local)return local;
  const shared=globalThis.NPGW_FINAL_AWARDS_JSON;
  return typeof shared==='string'&&shared.trim()?shared.trim():null;
}

const create = (tag, className, label) => { const e=document.createElement(tag);if(className)e.className=className;if(label)e.textContent=label;return e; };
let instance=0;

/** Due tile trasformabili (giocatore/gilda), con selezioni conservate. */
export function mountUnifiedProfile(host,controls,content,data,kind,field){
  const player=kind==='player';
  const names=(player?Object.keys(data.players):Object.keys(data.rankings?.guilds?.details||{}))
    .sort((a,b)=>a.localeCompare(b,'it'));
  if(!names.length){content.append(create('p','npgw-tile-error','Nessun elemento disponibile.'));return;}
  const query=new URLSearchParams(location.search);
  const singleKey=player?'player':'guild',pairKey=player?'first':'firstGuild',secondKey=player?'second':'secondGuild';
  const selected=query.get(singleKey)||query.get(pairKey);
  const first=names.includes(selected)?selected:names[0];
  const requestedSecond=query.get(secondKey);
  const second=names.includes(requestedSecond)&&requestedSecond!==first?requestedSecond:names.find(n=>n!==first)||first;
  const state={mode:query.get('mode')==='compare'?'compare':'view',current:first,pair:[first,second]};
  const firstSelect=field(player?'Giocatore':'Gilda');
  const secondSelect=field(player?'Giocatore B':'Gilda B');
  firstSelect.dataset.npgwSelect='first';secondSelect.dataset.npgwSelect='second';
  for(const select of [firstSelect,secondSelect])for(const name of names){const option=create('option','',name);option.value=name;select.append(option);}
  const view=()=>{
    const comparing=state.mode==='compare';
    firstSelect.previousElementSibling.textContent=comparing?(player?'Giocatore A':'Gilda A'):(player?'Giocatore':'Gilda');
    secondSelect.previousElementSibling.hidden=!comparing;
    secondSelect.hidden=!comparing;
    firstSelect.value=comparing?state.pair[0]:state.current;
    secondSelect.value=state.pair[1];
    if(comparing){
      if(player)renderComparisonTile(content,data,...state.pair);
      else renderGuildComparisonTile(content,data,...state.pair);
    }else if(player){
      renderPlayerTile(content,data,state.current);
      const relations=create('div','npgw-player-relations');
      for(const [kind,title] of [['together','Giocato CON'],['against','Giocato CONTRO']]){
        const section=create('details','npgw-player-relation');
        const heading=create('summary','',title);
        heading.append(create('small','npgw-player-subtitle',state.current));
        section.append(heading);
        const body=create('div');
        renderRelationshipMatrixTile(body,data,kind,{player:state.current});
        section.append(body);
        relations.append(section);
      }
      content.append(relations);
    }
    else renderGuildTile(content,data,state.current);
  };
  const navigate=(target,value)=>{
    const isCompare=target==='compare'||target==='guild-compare';
    const valid=names.includes(value)?value:state.current;
    if(isCompare){
      const partner=state.pair.includes(valid)?state.pair.find(n=>n!==valid):state.pair.find(n=>n!==valid);
      state.pair=[valid,partner&&partner!==valid?partner:names.find(n=>n!==valid)||valid];
      state.mode='compare';
    }else{
      state.current=valid;state.mode='view';
    }
    view();host.scrollIntoView({behavior:'smooth',block:'start'});
    return true;
  };
  host.npgwCompositeController={navigate,state};
  if(!host.npgwCompositeListener){
    host.npgwCompositeListener=event=>{
      const target=event.detail?.kind;
      const type=host.dataset.npgwTile;
      if((type==='player'&&['player','compare'].includes(target))||(type==='guild'&&['guild','guild-compare'].includes(target))){
        host.npgwCompositeController?.navigate(target,event.detail.entity);
        event.preventDefault();
      }
    };
    host.addEventListener('npgw:local-navigation',host.npgwCompositeListener);
  }
  firstSelect.addEventListener('change',()=>{
    if(state.mode==='compare'){
      state.pair[0]=firstSelect.value;
      if(state.pair[1]===state.pair[0])state.pair[1]=names.find(n=>n!==state.pair[0])||state.pair[0];
    }else state.current=firstSelect.value;
    view();
  });
  secondSelect.addEventListener('change',()=>{
    state.pair[1]=secondSelect.value;
    if(state.pair[0]===state.pair[1])state.pair[0]=names.find(n=>n!==state.pair[1])||state.pair[1];
    view();
  });
  view();
}
/** Riempi un contenitore esistente, senza creare html/body/header/footer. */
export async function mountNpgwTile(host,{type,snapshotUrl}={}) {
  if(!(host instanceof Element))throw new Error('Contenitore NPGW non valido');
  const kind=type??host.dataset.npgwTile;
  if(!['player','compare','guild','guild-compare','guild-profile','guild-ranking','guild-sovereign','guild-roadmap','guild-wars','guild-official','guild-sidequest','award','award-static','war','campaign-official','campaign-sidequest','access-matrix','played-with','played-against','championship-progress','participants','war-proposal','home-overview','bwa-parameters-history','bwa-parameters-final'].includes(kind))throw new Error(`Tipo tile sconosciuto: ${kind}`);
  host.replaceChildren();delete host.npgwCompositeController;host.classList.add('npgw-embed');
  watchTileLanguage(host);
  const controls=create('div','npgw-tile-controls');const content=create('div','npgw-tile-content');
  const id=++instance;
  const field=label=>{
    const text=create('label','',label);const select=create('select');select.id=`npgw-${kind}-${id}-${controls.children.length}`;text.htmlFor=select.id;
    controls.append(text,select);return select;
  };
  const isStatic=['guild-profile','guild-ranking','guild-sovereign','guild-roadmap','guild-wars','guild-official','guild-sidequest','award-static','campaign-official','campaign-sidequest','access-matrix','played-with','played-against','championship-progress','participants','war-proposal','home-overview','bwa-parameters-history','bwa-parameters-final'].includes(kind);
  const unified=kind==='player'||kind==='guild';
  const selectA=isStatic||unified?null:field(kind==='guild-compare'?'Gilda A':kind==='award'?'Award':kind==='war'?'Guerra':'Giocatore A');
  const selectB=kind==='compare'||kind==='guild-compare'?field(kind==='guild-compare'?'Gilda B':'Giocatore B'):null;
  if(selectA)selectA.dataset.npgwSelect='first';
  if(selectB)selectB.dataset.npgwSelect='second';
  if(!isStatic)host.append(controls);
  host.append(content);
  try {
    const finalAwards=['guild-sovereign','award-static','bwa-parameters-final'].includes(kind);
    const finalSnapshot=finalAwards?getFinalAwardsSnapshotUrl(host):null;
    // I podi finali rimangono vuoti finché non viene scelto manualmente
    // uno snapshot storico: mai premiare automaticamente il current.json.
    if(kind==='guild-sovereign'&&!finalSnapshot){
      renderSovereignAwardTile(content);
      return null;
    }
    if(kind==='award-static'&&!finalSnapshot){
      renderAwardTile(content,{rankings:{categories:{},finalGuerre:{}}},host.dataset.npgwAward,{final:true,podium:true});
      return null;
    }
    if(kind==='bwa-parameters-final'&&!finalSnapshot){
      renderFinalParameters(content,null,host.dataset.npgwAward);
      return null;
    }
    const data=await getNpgwSnapshot(finalAwards?finalSnapshot:host.dataset.npgwSnapshot??snapshotUrl);
    if(unified){
      mountUnifiedProfile(host,controls,content,data,kind,field);
    }
    else if(kind==='bwa-parameters-history')renderParametersHistory(content,data);
    else if(kind==='bwa-parameters-final')renderFinalParameters(content,data,host.dataset.npgwAward);
    else if(kind==='guild-profile')renderGuildTile(content,data,host.dataset.npgwGuild,{showActions:false});
    else if(kind==='guild-ranking')renderGuildRankingTile(content,data);
    else if(kind==='participants')renderParticipantsTile(content,data);
    else if(kind==='war-proposal')renderWarProposalTile(content,data);
    else if(kind==='home-overview')renderHomeOverviewTile(content,data);
    else if(kind==='championship-progress')renderChampionshipProgressTile(content,data);
    else if(kind==='guild-sovereign')renderSovereignAwardTile(content,data);
    else if(kind==='access-matrix')renderAccessMatrixTile(content,data);
    else if(kind==='played-with'||kind==='played-against')renderRelationshipMatrixTile(content,data,kind==='played-with'?'together':'against');
    else if(kind==='guild-wars')renderGuildWarsTile(content,data,host.dataset.npgwGuild);
    else if(kind==='guild-roadmap')renderGuildRoadmap(content,data,host.dataset.npgwGuild);
    else if(kind==='guild-official')renderGuildOfficialCampaign(content,data,host.dataset.npgwGuild);
    else if(kind==='guild-sidequest')renderGuildSideQuestCampaign(content,data,host.dataset.npgwGuild);
    else if(kind==='award')mountAwardSelector(selectA,content,data);
    else if(kind==='war')mountWarSelector(selectA,content,data);
    else if(kind==='award-static')renderAwardTile(content,data,host.dataset.npgwAward,{final:host.dataset.npgwFinal!=='false',podium:true});
    else if(kind==='campaign-official')renderOfficialCampaign(content,data);
    else if(kind==='campaign-sidequest')renderSideQuestCampaign(content,data);
    else if(kind==='guild-compare')mountGuildComparisonSelectors(selectA,selectB,content,data);
    else mountComparisonSelectors(selectA,selectB,content,data);
    return data;
  }catch(error){content.replaceChildren(create('p','npgw-tile-error',`Impossibile caricare i dati NPGW: ${error.message}`));throw error;}
}

export async function mountNpgwTiles({root=document,snapshotUrl}={}) {
  const hosts=[...root.querySelectorAll('[data-npgw-tile]')];
  return Promise.allSettled(hosts.map(host=>mountNpgwTile(host,{snapshotUrl})));
}
