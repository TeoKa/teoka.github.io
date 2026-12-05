/** Tabelle NPGW: leggono esclusivamente lo snapshot JSON del motore. */
import { GUILDS, GUILD_IMAGES, CATEGORY_IMAGES, playerImagePath, MAIN_LEADERS } from './tiles-config.js';
import { tileActionLink } from './tiles-navigation.js';

const node=(tag,cls='',text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
const namesOf=data=>Object.keys(data.players||{}).sort((a,b)=>a.localeCompare(b,'it'));
const option=(value,label=value)=>{const o=node('option','',label);o.value=value;return o;};
function icon(src,label){const wrap=node('span','npgw-matrix-icon');wrap.title=label;wrap.setAttribute('aria-label',label);const fallback=node('span','',label.slice(0,2).toUpperCase());wrap.append(fallback);const img=node('img');img.src=src;img.alt='';img.loading='lazy';img.onerror=()=>img.remove();wrap.append(img);return wrap;}
function playerFace(name){return icon(playerImagePath(name),name);}
function heading(title,explanation){const top=node('div','npgw-matrix-heading');top.append(node('h2','',title),node('p','',explanation));return top;}
function selectField(label,choices,initial){const holder=node('label','npgw-matrix-field');holder.append(node('span','',label));const select=node('select');choices.forEach(([value,text])=>select.append(option(value,text)));if(initial!==undefined)select.value=initial;holder.append(select);return {holder,select};}
function mountSearch(root,render){const label=node('label','npgw-matrix-field');label.append(node('span','','Cerca giocatore'));const input=node('input');input.type='search';input.placeholder='Nome giocatore';input.autocomplete='off';input.addEventListener('input',render);label.append(input);root.append(label);return input;}
function makeCell(value,kind,limit){const cell=node('td','npgw-matrix-cell');const count=Number(value)||0;cell.textContent=String(count);cell.dataset.tone=kind==='access'?(count>=limit?'complete':count===limit-1?'near':'pending'):count===0?'zero':count<=4?'low':count<=10?'medium':count<=20?'high':'highest';return cell;}
function tableWrapper(access=false){
  const scroll=node('div','npgw-matrix-scroll'+(access?' npgw-access-scroll':' npgw-relation-scroll'));
  scroll.tabIndex=0;
  scroll.setAttribute('role','region');
  scroll.setAttribute('aria-label',access?'Accesso agli Award':'Matrice CON/CONTRO');
  return scroll;
}

/** Conteggio delle presenze e stato di accesso effettivamente calcolati nel JSON. */
export function renderAccessMatrixTile(host,data){
  host.replaceChildren();host.classList.add('npgw-matrix-tile');
  host.append(heading('Accesso agli Award','Presenze per Gilda e categoria. ✓ = requisito raggiunto; — = accesso non raggiunto.'));
  const controls=node('div','npgw-matrix-controls');const filter=selectField('Classe',[['all','Tutti i giocatori'],['Leader','Leader'],['Mercenario','Mercenari'],['eligible','Con almeno un accesso']],'all');controls.append(filter.holder);
  const search=mountSearch(controls,()=>render());host.append(controls);
  const tables=node('div','npgw-access-layout');host.append(tables);
  const fields=[...GUILDS.map(g=>({name:g,kind:'guild',required:4,image:GUILD_IMAGES[g]})),...['Standard','Social','Sketch','Champions','Guerre','Viaggiatore'].map(name=>({name,kind:'category',required:{Standard:6,Social:6,Sketch:4,Champions:1}[name],image:CATEGORY_IMAGES[name]}))];
  function render(){
    tables.replaceChildren();
    const query=search.value.trim().toLocaleLowerCase('it');
    const names=namesOf(data).filter(name=>{
      const player=data.players[name],access=player.access||{};
      if(query&&!name.toLocaleLowerCase('it').includes(query))return false;
      if(filter.select.value==='eligible'){
        return [...Object.values(access.guilds||{}),...Object.values(access.categories||{}),access.guerre,access.viaggiatore].some(value=>value?.eligible);
      }
      return filter.select.value==='all'||player.class===filter.select.value;
    });
    function renderTable(columns){
      const scroll=tableWrapper(true);
      const table=node('table','npgw-matrix-table npgw-access-table');
      const thead=node('thead'),row=node('tr');
      const nameHeader=node('th','npgw-matrix-name','Giocatore');
      nameHeader.scope='col';
      row.append(nameHeader);
      for(const field of columns){
        const th=node('th');
        th.scope='col';th.title=field.name;
        th.append(icon(field.image,field.name));
        row.append(th);
      }
      thead.append(row);table.append(thead);
      const body=node('tbody');
      for(const name of names){
        const a=data.players[name].access||{};
        const tr=node('tr'),th=node('th','npgw-matrix-name');
        th.scope='row';th.append(playerFace(name),node('span','',name));tr.append(th);
        for(const f of columns){
        const detail=f.kind==='guild'?a.guilds?.[f.name]:f.name==='Guerre'?a.guerre:f.name==='Viaggiatore'?a.viaggiatore:a.categories?.[f.name];let td;
        if(f.name==='Guerre'||f.name==='Viaggiatore'){
          td=node('td','npgw-matrix-cell npgw-matrix-status',detail?.eligible?'✓':'—');td.dataset.tone=detail?.eligible?'complete':'pending';
          td.title=f.name==='Guerre'?(detail?.eligible?'Accesso raggiunto':`Mancano: ${(detail?.missingCategories||[]).join(', ')||'requisiti Guerre'}`):(detail?.eligible?'Accesso raggiunto':detail?.missingGuerre?'Occorre prima Guerre':`Gilde mancanti: ${(detail?.missingGuilds||[]).join(', ')}`);
        }else{
          td=makeCell(detail?.played||0,'access',f.required);td.title=`${name} · ${f.name}: ${detail?.played||0}/${f.required} presenze${detail?.eligible?' · accesso raggiunto':''}`;
        }

          tr.append(td);
        }
        body.append(tr);
      }
      if(!names.length){
        const tr=node('tr'),td=node('td','npgw-matrix-empty','Nessun giocatore trovato.');
        td.colSpan=columns.length+1;tr.append(td);body.append(tr);
      }
      table.append(body);scroll.append(table);
      return scroll;
    }
    const full=node('div','npgw-access-full');
    full.append(renderTable(fields));
    const compact=node('div','npgw-access-compact');
    for(const [kind,title] of [['guild','Gilde'],['category','Categorie']]){
      const group=node('section','npgw-access-group');
      group.append(node('h3','',title),renderTable(fields.filter(field=>field.kind===kind)));
      compact.append(group);
    }
    tables.append(full,compact);
  }
  filter.select.addEventListener('change',render);render();
}

function matrixCount(data,kind,a,b){return Number(data.relationships?.[kind]?.[a]?.[b]??data.relationships?.[kind]?.[b]?.[a]??0)||0;}
function detailCard(name,count,kind){const card=node('div','npgw-matrix-detail');card.append(playerFace(name),node('span','',name),node('strong','',`${count} partite`));card.dataset.tone=kind;return card;}

/** Un unico renderer per le matrici simmetriche CON e CONTRO. */
export function renderRelationshipMatrixTile(host,data,kind='together',{player:fixedPlayer}={}){
  if(!['together','against'].includes(kind))throw new Error('Relazione sconosciuta');
  host.replaceChildren();host.classList.add('npgw-matrix-tile');host.dataset.matrixKind=kind;
  const withPlayer=kind==='together';host.append(heading(withPlayer?'Giocato CON':'Giocato CONTRO','Si contano soltanto le partite in cui entrambi erano Partecipanti.'));
  const names=namesOf(data), controls=node('div','npgw-matrix-controls');
  const view=selectField('Visualizzazione',[['player','Per giocatore'],['matrix','Matrice completa']]);const player=selectField('Giocatore',names.map(n=>[n,n]));
  if(names.includes(fixedPlayer))player.select.value=fixedPlayer;
  controls.append(view.holder,player.holder);const search=mountSearch(controls,()=>render());host.append(controls);
  const content=node('div','npgw-matrix-content');host.append(content);
  let selectedPair=null;
  function render(){
    content.replaceChildren();const query=search.value.trim().toLocaleLowerCase('it');
    if(view.select.value==='player'){
      player.holder.hidden=names.includes(fixedPlayer);search.parentElement.hidden=false;
      const chosen=player.select.value;const entries=names.filter(n=>n!==chosen&&n.toLocaleLowerCase('it').includes(query)).map(n=>({name:n,count:matrixCount(data,kind,chosen,n)})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'it'));
      const intro=node('div','npgw-matrix-focus');intro.append(playerFace(chosen),node('strong','',chosen));if(!fixedPlayer)intro.append(tileActionLink('Consulta giocatore','player',chosen));content.append(intro);
      const list=node('div','npgw-matrix-list npgw-matrix-grouped-list');
      const max=Math.max(1,...entries.map(entry=>entry.count));
      const groups=new Map();
      for(const entry of entries){
        if(!groups.has(entry.count))groups.set(entry.count,[]);
        groups.get(entry.count).push(entry.name);
      }
      for(const [count,members] of groups){
        const row=node('div','npgw-matrix-list-row npgw-matrix-group-row');
        const number=node('strong','npgw-matrix-group-count',String(count));
        const info=node('div','npgw-matrix-list-info');
        const people=node('div','npgw-matrix-group-people');
        members.forEach((name,index)=>{
          if(index)people.append(node('span','npgw-matrix-group-comma',', '));
          const person=node('span','npgw-matrix-group-person');
          const face=playerFace(name);
          face.setAttribute('aria-hidden','true');
          person.append(face,node('span','npgw-matrix-group-name',name));
          people.append(person);
        });
        const track=node('div','npgw-matrix-bar');
        const fill=node('span');
        fill.style.width=`${count/max*100}%`;
        track.append(fill);
        info.append(people,track);
        row.append(number,info);
        list.append(row);
      }
      if(!entries.length)list.append(node('p','npgw-matrix-empty','Nessun giocatore trovato.'));
      content.append(list);
    }else{
      player.holder.hidden=true;search.parentElement.hidden=false;
      const visible=names.filter(n=>n.toLocaleLowerCase('it').includes(query));const scroll=tableWrapper(),table=node('table','npgw-matrix-table npgw-relation-table');const thead=node('thead'),header=node('tr');header.append(node('th','npgw-matrix-name','Giocatore'));
      for(const b of visible){const th=node('th');th.title=b;th.scope='col';th.append(playerFace(b));header.append(th);}thead.append(header);table.append(thead);
      const tbody=node('tbody');for(const a of visible){const tr=node('tr'),th=node('th','npgw-matrix-name');th.scope='row';th.append(playerFace(a),node('span','',a));tr.append(th);
        for(const b of visible){const td=a===b?node('td','npgw-matrix-cell npgw-matrix-diagonal','×'):makeCell(matrixCount(data,kind,a,b),'relation');if(a!==b){td.title=`${a} ${withPlayer?'con':'contro'} ${b}: ${td.textContent} partite`;td.tabIndex=0;td.setAttribute('role','button');td.setAttribute('aria-label',td.title);td.dataset.playerA=a;td.dataset.playerB=b;const choose=()=>{selectedPair=selectedPair?.[0]===a&&selectedPair?.[1]===b?null:[a,b];showSelected();};td.addEventListener('click',choose);td.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}});}tr.append(td);}
        tbody.append(tr);
      }
      table.append(tbody);scroll.append(table);content.append(scroll);const detail=node('div','npgw-matrix-selected');content.append(detail);
      function showSelected(){
        detail.replaceChildren();
        for(const cell of tbody.querySelectorAll('td[role="button"]')){
          const active=selectedPair?.[0]===cell.dataset.playerA&&selectedPair?.[1]===cell.dataset.playerB;
          cell.classList.toggle('npgw-matrix-selected-cell',active);
          cell.setAttribute('aria-pressed',String(active));
        }
        if(!selectedPair)return;
        const [a,b]=selectedPair;
        detail.append(detailCard(a,matrixCount(data,kind,a,b),kind),node('span','npgw-matrix-versus',withPlayer?'CON':'CONTRO'),detailCard(b,matrixCount(data,kind,a,b),kind));
      }
      showSelected();
    }
  }
  for(const select of [view.select,player.select])select.addEventListener('change',render);
  render();
}
