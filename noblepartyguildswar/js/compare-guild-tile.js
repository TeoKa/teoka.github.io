/** Confronto Gilde: Paladini e due andamenti storici, dal medesimo snapshot. */
import { GUILDS, COLORS, GUILD_IMAGES, MAIN_LEADERS, playerImagePath } from './tiles-config.js';
import { tileActionLink } from './tiles-navigation.js';
import { savedChoice, rememberChoice, choiceButtons } from './tile-view-state.js';
import { comparePaladinColumn, formatBwa } from './guild-paladins.js';

const el=(tag,cls='',label)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(label!==undefined)node.textContent=String(label);return node;};
const leaderFor=guild=>Object.keys(MAIN_LEADERS).find(name=>MAIN_LEADERS[name]===guild);
const rankFor=(snapshot,guild)=>snapshot.rankings?.guilds?.ranking?.find(row=>row.players?.includes(guild))?.rank??null;
const svgNS='http://www.w3.org/2000/svg';
const svgNode=(tag,attrs={},text)=>{const node=document.createElementNS(svgNS,tag);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));if(text!==undefined)node.textContent=String(text);return node;};

function picture(src,alt,cls){
  const frame=el('span',`npgw-guild-picture ${cls}`);frame.append(el('span','npgw-guild-image-fallback','◇'));
  if(src){const img=el('img');img.src=src;img.alt=alt;img.loading='lazy';img.addEventListener('error',()=>img.remove());frame.append(img);}
  return frame;
}

function guildProfile(snapshot,guild){
  const detail=snapshot.rankings?.guilds?.details?.[guild];const leader=leaderFor(guild);
  const card=el('section','npgw-guild-compare-profile');card.style.setProperty('--npgw-guild-accent',COLORS[guild]);
  card.append(picture(GUILD_IMAGES[guild],`Stemma ${guild}`,'npgw-guild-crest'));
  const body=el('div','npgw-guild-compare-profile-body');
  const title=el('h2','',guild);title.style.color=COLORS[guild];body.append(title);
  body.append(el('p','',`Leader Principale: ${leader||'—'}`));
  const bwa=el('p','npgw-guild-compare-score',`BWA ${detail?.eligible?formatBwa(detail.score):'—'}`);body.append(bwa);
  body.append(tileActionLink('Consulta Gilda','guild',guild));card.append(body);
  if(leader)card.append(picture(playerImagePath(leader),`Foto di ${leader}`,'npgw-guild-leader'));
  return card;
}

function historyGraph(snapshot,first,second,kind,holder){
  holder.replaceChildren();
  const series=[first,second].map(guild=>({guild,points:snapshot.history?.guilds?.[guild]||[]}));
  const all=series.flatMap(s=>s.points).filter(x=>Number.isFinite(x.matchNumber));
  const key=kind==='bwa'?'bwa':'rank';const valid=all.filter(x=>x.eligible&&Number.isFinite(x[key]));
  if(!valid.length){holder.append(el('p','npgw-guild-chart-empty','Nessuno storico disponibile.'));return;}
  const W=Math.min(900,Math.max(280,(document.documentElement.clientWidth||980)-80)),H=280,left=58,right=22,top=22,bottom=42;
  const minX=Math.min(...all.map(p=>p.matchNumber)),maxX=Math.max(...all.map(p=>p.matchNumber));
  const minRaw=kind==='rank'?1:Math.min(...valid.map(p=>p[key]));
  const maxRaw=kind==='rank'?8:Math.max(...valid.map(p=>p[key]));
  const pad=kind==='rank'?0:Math.max(.015,(maxRaw-minRaw)*.12);
  const low=minRaw-pad,high=maxRaw+pad;
  const x=n=>left+(n-minX)/Math.max(1,maxX-minX)*(W-left-right);
  const y=n=>top+(kind==='rank'?(n-low):(high-n))/(high-low||1)*(H-top-bottom);
  const chart=svgNode('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`Confronto storico ${kind==='rank'?'classifica':'BWA'} tra ${first} e ${second}`});
  const tickCount=kind==='rank'?8:5;
  for(let i=0;i<tickCount;i++){
    const v=kind==='rank'?i+1:high-(high-low)*i/4,yy=kind==='rank'?y(v):top+i*(H-top-bottom)/4;
    chart.append(svgNode('line',{x1:left,x2:W-right,y1:yy,y2:yy,stroke:'#455061','stroke-dasharray':'4 5'}));
    chart.append(svgNode('text',{x:left-9,y:yy+4,'text-anchor':'end',fill:'#c8d0d9','font-size':13},kind==='rank'?String(v):formatBwa(v)));
  }
  for(let i=0;i<=4;i++){
    const n=minX+(maxX-minX)*i/4;
    chart.append(svgNode('text',{x:x(n),y:H-12,'text-anchor':'middle',fill:'#c8d0d9','font-size':13},`P${Math.round(n)}`));
  }
  for(const {guild,points} of series){
    let segment=[];
    const flush=()=>{if(segment.length>1)chart.append(svgNode('polyline',{points:segment.join(' '),fill:'none',stroke:COLORS[guild],'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}));segment=[];};
    for(const item of points){
      if(!item.eligible||!Number.isFinite(item[key])){flush();continue;}
      const px=x(item.matchNumber),py=y(item[key]);segment.push(`${px},${py}`);
      const dot=svgNode('circle',{cx:px,cy:py,r:3.2,fill:COLORS[guild]});
      dot.append(svgNode('title',{},`${guild} · Partita ${item.matchNumber} · ${kind==='rank'?'#'+item.rank:formatBwa(item.bwa)}`));chart.append(dot);
    }
    flush();
  }
  holder.append(chart);
}

export function renderGuildComparisonTile(container,snapshot,first,second){
  container.replaceChildren();container.classList.add('npgw-guild-compare');
  if(!GUILDS.includes(first)||!GUILDS.includes(second)||first===second){container.append(el('p','npgw-guild-error','Seleziona due Gilde diverse.'));return;}
  const top=el('div','npgw-guild-compare-head');top.append(guildProfile(snapshot,first),guildProfile(snapshot,second));container.append(top);
  const pair=el('div','npgw-paladins-compare-grid');
  pair.append(comparePaladinColumn(snapshot,first,second,'Leader'),comparePaladinColumn(snapshot,first,second,'Mercenario'));
  container.append(pair);
  const panel=el('section','npgw-guild-chart-panel npgw-guild-compare-history');panel.append(el('h3','','Confronto Storico'));
  const controls=el('div');panel.append(controls);
  let metric=savedChoice('compare-guild-history-metric',['bwa','rank'],'rank');
  const legend=el('div','npgw-guild-compare-legend');for(const guild of [first,second]){
    const item=el('span');item.append(el('span','npgw-guild-compare-swatch'));item.firstChild.style.background=COLORS[guild];item.append(el('span','',guild));legend.append(item);
  }panel.append(legend);
  const graph=el('div','npgw-guild-chart-viewport npgw-guild-compare-plot');panel.append(graph);
  const redraw=()=>{
    panel.dataset.metric=metric;
    controls.replaceChildren(choiceButtons([['bwa','BWA'],['rank','Classifica']],metric,value=>{
      metric=value;rememberChoice('compare-guild-history-metric',value);redraw();
    },'Metrica dello storico'));
    historyGraph(snapshot,first,second,metric,graph);
  };
  redraw();container.append(panel);
  container.append(el('p','npgw-guild-footer','BWA mostrati a tre decimali soltanto nella visualizzazione. I Paladini sono classificati separatamente per classe.'));
}

export function mountGuildComparisonSelectors(firstSelect,secondSelect,container,snapshot){
  const names=[...GUILDS].sort((a,b)=>a.localeCompare(b,'it'));
  for(const select of [firstSelect,secondSelect]){select.replaceChildren();for(const guild of names){const option=el('option','',guild);option.value=guild;select.append(option);}}
  const query=new URLSearchParams(location.search),first=query.get('firstGuild'),second=query.get('secondGuild');
  firstSelect.value=names.includes(first)?first:names[0];
  secondSelect.value=names.includes(second)&&second!==firstSelect.value?second:names.find(x=>x!==firstSelect.value);
  const update=()=>renderGuildComparisonTile(container,snapshot,firstSelect.value,secondSelect.value);
  firstSelect.addEventListener('change',update);secondSelect.addEventListener('change',update);update();
}
