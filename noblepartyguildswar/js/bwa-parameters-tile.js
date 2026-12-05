/* Grafici L/k live e riepilogo L/k finale: un'unica fonte, snapshot NPGW. */
const CATEGORIES = ['Champions','Guerre','Sketch','Social','Standard','Viaggiatore'];
const COLOR = { Leader:'#107c10', Mercenario:'#aab2bf' };
const e = (tag, className='', value) => {
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(value!==undefined)node.textContent=String(value);
  return node;
};
const value = (number, key='L') => Number.isFinite(number)
  ? (key === 'k' ? String(Number(number.toFixed(1))) : number.toFixed(3))
  : '-';
const actualCategory = category => category==='Viaggiatore'?'Guerre':category;

function stats(parameters,category) {
  return ['Leader','Mercenario'].map(playerClass => ({
    playerClass, color:COLOR[playerClass],
    data:parameters?.[playerClass]?.[actualCategory(category)] || null
  }));
}
function heading(category) {
  const label=e('h3','npgw-parameters-title',`L / k — ${category}`);
  return label;
}
function summary(parameters,category) {
  const wrapper=e('div','npgw-parameters-cards');
  for(const {playerClass,color,data} of stats(parameters,category)) {
    const card=e('div','npgw-parameters-class');card.style.setProperty('--npgw-parameter-color',color);
    card.append(e('strong','',playerClass==='Leader'?'Leader':'Mercenari'));
    const numbers=e('div','npgw-parameters-numbers');
    numbers.append(e('span','',`L: ${value(data?.L)}`),e('span','',`k: ${value(data?.k, 'k')}`));
    card.append(numbers);wrapper.append(card);
  }
  return wrapper;
}
function graph(entries, category, key) {
  const shell=e('div','npgw-parameters-plot');
  shell.append(e('h4','',key==='L'?'L — Media della Lega':'k — Mediana delle presenze'));
  const points=entries.map((entry,index)=>({match:Number(entry.matchNumber),index,classes:entry.classes})).filter(point=>Number.isFinite(point.match));
  if(!points.length){shell.append(e('p','', 'Storico non disponibile: rigenera lo snapshot con il motore aggiornato.'));return shell;}
  const lines=['Leader','Mercenario'].map(playerClass=>({
    color:COLOR[playerClass], playerClass,
    values:points.map(point=>point.classes?.[playerClass]?.[actualCategory(category)]).map(data=>data && data.Y > 0 && Number.isFinite(data[key]) ? data[key] : null)
  }));
  const all=lines.flatMap(line=>line.values).filter(Number.isFinite);
  if(!all.length){shell.append(e('p','', 'Nessun parametro disponibile.'));return shell;}
  const min=Math.min(0,...all), max=Math.max(...all);
  // k e' una mediana di conteggi interi: i soli valori possibili sono interi o x.5.
  // Non modificare i dati dei punti, soltanto l'intervallo e le tacche visualizzate.
  const kStep = key==='k' ? [0.5,1,2,5,10,20,50,100,200,500].find(step => max/step <= 5) || Math.ceil(max/5) : null;
  const axisMax = key==='k' ? Math.max(kStep, Math.ceil(max/kStep)*kStep) : max;
  const range=axisMax-min||1;
  const width=Math.min(760,Math.max(280,(document.documentElement.clientWidth||840)-80)),height=260,left=56,right=18,top=18,bottom=37;
  const x=index=>left+(points.length===1?0.5:index/(points.length-1))*(width-left-right);
  const y=number=>top+(1-(number-min)/range)*(height-top-bottom);
  const NS='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
  svg.setAttribute('role','img');svg.setAttribute('aria-label',`${key} per partita: Leader verde, Mercenari grigio`);
  const tickValues = key==='k'
    ? Array.from({length:Math.round(axisMax/kStep)+1},(_,i)=>i*kStep)
    : Array.from({length:5},(_,i)=>min+range*i/4);
  for(const v of tickValues) {
    const yy=y(v);
    const rule=document.createElementNS(NS,'line');
    for(const [a,b] of Object.entries({x1:left,y1:yy,x2:width-right,y2:yy,stroke:'#ffffff30'}))rule.setAttribute(a,String(b));
    svg.append(rule);
    const label=document.createElementNS(NS,'text');label.setAttribute('x','4');label.setAttribute('y',String(yy+4));label.setAttribute('fill','#d0d6df');label.setAttribute('font-size','13');label.textContent=value(v,key);svg.append(label);
  }
  for(const line of lines){
    let segment=[];
    const flush=()=>{if(!segment.length)return;const path=document.createElementNS(NS,'path');path.setAttribute('d',segment.join(' '));path.setAttribute('fill','none');path.setAttribute('stroke',line.color);path.setAttribute('stroke-width','3');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);segment=[];};
    line.values.forEach((n,i)=>{if(n===null){flush();return;}segment.push(`${segment.length?'L':'M'} ${x(i)} ${y(n)}`);});flush();
    line.values.forEach((n,i)=>{if(n===null)return;const circle=document.createElementNS(NS,'circle');circle.setAttribute('cx',String(x(i)));circle.setAttribute('cy',String(y(n)));circle.setAttribute('r','3');circle.setAttribute('fill',line.color);
      const tip=document.createElementNS(NS,'title');tip.textContent=`${line.playerClass} • Partita ${points[i].match} • ${key}: ${value(n,key)}`;circle.append(tip);svg.append(circle);});
  }
  const first=points[0].match,last=points[points.length-1].match;
  for(const [tx,label,anchor] of [[left,`#${first}`,'start'],[width-right,`#${last}`,'end']]){
    const t=document.createElementNS(NS,'text');t.setAttribute('x',String(tx));t.setAttribute('y',String(height-9));t.setAttribute('fill','#d0d6df');t.setAttribute('text-anchor',anchor);t.setAttribute('font-size','13');t.textContent=label;svg.append(t);
  }
  shell.append(svg);return shell;
}

export function renderParametersHistory(container,snapshot) {
  container.replaceChildren();container.classList.add('npgw-parameters-tile');
  const label=e('label','npgw-parameters-selector');
  const name=e('span','','Categoria');const select=e('select');
  for(const category of CATEGORIES){const option=e('option','',category);option.value=category;select.append(option);}
  label.append(name,select);container.append(label);
  const details=e('div');container.append(details);
  const update=()=>{
    const category=select.value;details.replaceChildren(heading(category),summary(snapshot.parameters,category));
    const legend=e('div','npgw-parameters-legend');
    for(const playerClass of ['Leader','Mercenario']){
      const item=e('span','',playerClass==='Leader'?'Leader':'Mercenari');item.style.setProperty('--npgw-parameter-color',COLOR[playerClass]);legend.append(item);
    }
    details.append(legend,graph(snapshot.history?.parameters||[],category,'L'),graph(snapshot.history?.parameters||[],category,'k'));
    if(category==='Viaggiatore')details.append(e('p','npgw-parameters-note','Viaggiatore usa gli stessi L e k di Guerre.'));
  };
  select.addEventListener('change',update);update();
}

export function renderFinalParameters(container,snapshot,category) {
  container.replaceChildren();container.classList.add('npgw-parameters-tile','npgw-parameters-final');
  container.append(e('h3','',`Parametri finali L / k — ${category}`));
  container.append(summary(snapshot?.parameters,category));
  if(category==='Viaggiatore')container.append(e('p','npgw-parameters-note','Gli stessi parametri di Guerre.'));
  if(category==='Champions')container.append(e('p','npgw-parameters-note','La classifica Champions conta le vittorie, non il BWA.'));
  // Stesso snapshot finale: la serie storica termina alla sua ultima partita.
  // Nessun dato esterno o ricalcolo nel browser.
  if(snapshot?.history?.parameters?.length){
    const legend=e('div','npgw-parameters-legend');
    for(const playerClass of ['Leader','Mercenario']){
      const item=e('span','',playerClass==='Leader'?'Leader':'Mercenari');
      item.style.setProperty('--npgw-parameter-color',COLOR[playerClass]);
      legend.append(item);
    }
    container.append(legend,
      graph(snapshot.history.parameters,category,'L'),
      graph(snapshot.history.parameters,category,'k'));
  }
}
