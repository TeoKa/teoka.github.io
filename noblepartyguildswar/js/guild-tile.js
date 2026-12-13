/** Step 18 — Consulta Classifica Gilde. Usa esclusivamente lo snapshot NPGW. */
import { GUILDS, COLORS, GUILD_IMAGES, MAIN_LEADERS, playerImagePath } from './tiles-config.js';
import { tileActionLink } from './tiles-navigation.js';
import { savedChoice, rememberChoice, choiceButtons } from './tile-view-state.js';
import { paladinColumn } from './guild-paladins.js';

const HOMES = {
  Ade:'Gicontra', Aquila:'Pennarya', Bastione:'Malthor', Cobra:'Levania',
  Pericolo:'Montarcos', Sciabola:'Bucinor', Valchiria:'Lorath', Valore:'Sangiarno',
};

const $ = (tag, className = '', value) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = String(value);
  return element;
};
const fmt = value => Number.isFinite(value) ? Number(value).toFixed(3) : '—';
const leaderFor = guild => Object.keys(MAIN_LEADERS).find(name => MAIN_LEADERS[name] === guild);
const rankFor = (rows, guild) => (rows || []).find(row => row.players?.includes(guild))?.rank ?? null;

function picture(src, description, className) {
  const frame = $('span', `npgw-guild-picture ${className}`);
  const fallback = $('span', 'npgw-guild-image-fallback', '◇');
  frame.append(fallback);
  if (src) {
    const image = $('img');image.src = src;image.alt = description;image.loading = 'lazy';
    image.addEventListener('error', () => image.remove());frame.append(image);
  }
  return frame;
}

function historyChart(title, history, key, color, rank = false) {
  const panel = $('div', 'npgw-guild-history-content');if(title)panel.append($('h3', '', title));
  const points = (history || []).filter(item => Number.isFinite(item.matchNumber));
  const available = points.filter(item => item.eligible && Number.isFinite(item[key]));
  if (!available.length) {
    panel.append($('p', 'npgw-guild-chart-empty', 'Nessuna posizione disponibile: accesso non ancora raggiunto.'));
    return panel;
  }
  const W = Math.min(900, Math.max(280, (document.documentElement.clientWidth || 980) - 80)), H = 265, left = 56, right = 24, top = 22, bottom = 42;
  const minX = Math.min(...points.map(p => p.matchNumber));
  const maxX = Math.max(...points.map(p => p.matchNumber));
  const rawValues = available.map(item => item[key]);
  const minY = rank ? 1 : Math.min(...rawValues);
  const maxY = rank ? 8 : Math.max(...rawValues);
  const range = Math.max(maxY - minY, rank ? 1 : .01);
  const low = rank ? 1 : minY - range * .12;
  const high = rank ? 8 : maxY + range * .12;
  const x = n => left + (n - minX) / (maxX - minX || 1) * (W - left - right);
  const y = n => top + (rank ? (n - low) : (high - n)) / (high - low) * (H - top - bottom);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${rank?'Classifica':'BWA'}. Andamento dopo ogni partita dal numero ${minX} al ${maxX}.`);
  svg.classList.add('npgw-guild-chart');
  const node = (tag, attrs = {}, content) => {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    if (content !== undefined) e.textContent = String(content);
    svg.append(e);return e;
  };
  for (let i = 0; i < (rank ? 8 : 5); i++) {
    const value = rank ? i + 1 : low + i * (high - low) / 4;
    const py = y(value);
    node('line', { x1:left, x2:W-right, y1:py, y2:py, stroke:'rgba(255,255,255,.13)', 'stroke-width':1 });
    node('text', { x:left-9, y:py+4, 'text-anchor':'end', fill:'#bbc2cc', 'font-size':14 }, rank ? String(value) : fmt(value));
  }
  const tickCount = Math.min(W < 400 ? 4 : 7, maxX - minX + 1);
  for (let i = 0; i < tickCount; i++) {
    const n = Math.round(minX + (maxX - minX) * i / (tickCount - 1 || 1));
    node('text', {x:x(n),y:H-13,'text-anchor':'middle',fill:'#bbc2cc','font-size':14}, `P${n}`);
  }
  let segment = [];
  const flush = () => {
    if (segment.length > 1) node('polyline', {points:segment.join(' '),fill:'none',stroke:color,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'});
    segment = [];
  };
  for (const item of points) {
    if (!item.eligible || !Number.isFinite(item[key])) {flush();continue;}
    segment.push(`${x(item.matchNumber)},${y(item[key])}`);
  }
  flush();
  for (const item of available) {
    const circle = node('circle', {cx:x(item.matchNumber),cy:y(item[key]),r:3.5,fill:color});
    const tip = document.createElementNS(ns,'title');
    tip.textContent = `Partita ${item.matchNumber}: ${rank ? `${item.rank}°` : fmt(item.bwa)}`;
    circle.append(tip);
  }
  const viewport = $('div','npgw-guild-chart-viewport');viewport.append(svg);panel.append(viewport);
  return panel;
}

export function renderGuildTile(container, snapshot, guild, { showActions = true } = {}) {
  container.replaceChildren();container.classList.add('npgw-guild-tile');
  if (!GUILDS.includes(guild)) {container.append($('p','npgw-guild-error','Gilda non trovata.'));return;}
  const color = COLORS[guild] || '#fff';
  const detail = snapshot.rankings?.guilds?.details?.[guild];
  const position = rankFor(snapshot.rankings?.guilds?.ranking, guild);
  const history = snapshot.history?.guilds?.[guild] || [];
  const leader = leaderFor(guild);

  const header = $('header','npgw-guild-head');header.style.setProperty('--npgw-guild-accent',color);
  header.append(picture(GUILD_IMAGES[guild],`Stemma ${guild}`,'npgw-guild-crest'));
  const nameBlock = $('div','npgw-guild-title');
  nameBlock.append($('span','npgw-guild-eyebrow','GUILDS WAR'));
  const title = $('h2','',guild);title.style.color=color;nameBlock.append(title);
  nameBlock.append($('p','',`Leader Principale: ${leader || '—'}`));header.append(nameBlock);
  const metrics = $('div','npgw-guild-current');
  const score = $('div');score.append($('span','','BWA GILDA'),$('strong','',detail?.eligible ? fmt(detail.score) : '—'));
  const rankBlock = $('div');rankBlock.append($('span','','CLASSIFICA'),$('strong','',position === null ? '—' : `#${position}`));
  metrics.append(score,rankBlock);header.append(metrics);
  if (leader) {
    const portrait=tileActionLink('', 'player', leader);
    portrait.className='npgw-guild-picture npgw-guild-leader';
    portrait.setAttribute('aria-label',`Consulta giocatore: ${leader}`);
    const frame=picture(playerImagePath(leader),`Ritratto ${leader}`,'npgw-guild-leader');
    portrait.append(...frame.childNodes);header.append(portrait);
  }
  container.append(header);

  if(showActions){
    const actions=$('div','npgw-guild-actions');actions.setAttribute('role','navigation');actions.setAttribute('aria-label','Collegamenti della Gilda');
    actions.append(tileActionLink('Classifica Gilde','guild-ranking'));
    actions.append(tileActionLink('Confronta Gilda','guild-compare',guild));
    const home=$('a','npgw-action-link',`Esplora la dimora ${HOMES[guild]}`);home.href=`https://boxalmatch.com/noblepartyguildswar/${guild.toLowerCase()}`;actions.append(home);
    container.append(actions);
  }

  const paladins=$('section','npgw-guild-paladins');paladins.append($('h2','','Performance Paladini'));
  const paladinsGrid=$('div','npgw-paladins-grid');
  paladinsGrid.append(paladinColumn(snapshot,guild,'Leader'),paladinColumn(snapshot,guild,'Mercenario'));
  paladins.append(paladinsGrid);container.append(paladins);

  const charts = $('section','npgw-guild-chart-panel npgw-guild-history');charts.append($('h3','','Andamento'));
  const controls=$('div'),plot=$('div');charts.append(controls,plot);
  let metric=savedChoice('guild-history-metric',['bwa','rank'],'rank');
  const redraw=()=>{
    charts.dataset.metric=metric;
    controls.replaceChildren(choiceButtons([['bwa','BWA'],['rank','Classifica']],metric,value=>{
      metric=value;rememberChoice('guild-history-metric',value);redraw();
    },'Metrica dello storico'));
    plot.replaceChildren(historyChart(null,history,metric,color,metric==='rank'));
  };
  redraw();container.append(charts);
  container.append($('p','npgw-guild-footer','Storico aggiornato dopo ogni partita. Prima dell’accesso alla classifica non vengono disegnati valori fittizi. Il BWA è arrotondato a tre decimali solo nella visualizzazione.'));
}

export function mountGuildSelector(select, container, snapshot) {
  select.replaceChildren();
  for (const guild of [...GUILDS].sort((a,b) => a.localeCompare(b,'it'))) {
    const option = $('option','',guild);option.value = guild;select.append(option);
  }
  const requested = new URLSearchParams(location.search).get('guild');
  select.value = requested && GUILDS.includes(requested) ? requested : select.options[0]?.value;
  const update = () => renderGuildTile(container,snapshot,select.value);
  select.addEventListener('change',update);update();
}
