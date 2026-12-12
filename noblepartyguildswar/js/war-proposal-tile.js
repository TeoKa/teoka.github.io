import { COLORS, GUILDS, GUILD_IMAGES } from './tiles-config.js';
import { warScoresUrl } from './war-story-links.js';

const key = names => [...names].sort((a,b)=>a.localeCompare(b,'it')).join('|');
const sameArmies = (a,b) => (key(a[0])===key(b[0]) && key(a[1])===key(b[1])) || (key(a[0])===key(b[1]) && key(a[1])===key(b[0]));

/** Risultato informativo: la proposta non prenota né registra una Guerra. */
export function checkWarProposal(wars, armA, armB) {
  const a=[...new Set(armA)], b=[...new Set(armB)];
  if(!a.length || !b.length)return { status:'incomplete', detail:'Seleziona almeno una Gilda per ciascuna Armata.' };
  if(a.some(g=>b.includes(g)))return {status:'invalid',detail:'Una Gilda non può appartenere a entrambe le Armate.'};
  if(a.length!==b.length)return {status:'incomplete',detail:'Le due Armate devono avere lo stesso numero di Gilde.'};
  if(a.length>4)return {status:'invalid',detail:'Sono ammesse al massimo quattro Gilde per Armata.'};
  const roster=key([...a,...b]);
  const official=wars?.official||[],side=wars?.sideQuest||[];
  if(a.length===4){
    const finale=official.find(w=>w.chapter==='Guerra Finale');
    return {
      status:'unavailable',
      playedChapter:finale?.played?finale.chapter:null,
      detail:'Le Guerre 4 VS 4 non possono essere proposte. Esiste soltanto la Guerra Finale della Campagna Ufficiale, con due Armate fisse e un’unica combinazione ammessa.',
      fixedArmies:finale?.armies??[['Ade','Sciabola','Pericolo','Valore'],['Aquila','Bastione','Cobra','Valchiria']],
    };
  }
  const exact=[...official,...side].find(w=>sameArmies(w.armies,[a,b]));
  if(exact){
    const swapped=key(exact.armies[0])!==key(a);
    const score=exact.played ? (swapped?[...exact.score].reverse():exact.score) : null;
    return {status:exact.played?'played':'scheduled',type:exact.type,chapter:exact.chapter,score,
      detail:exact.played?`Guerra già disputata: ${exact.chapter}.`:`Guerra della Campagna Ufficiale già prevista: ${exact.chapter}.`};
  }
  const sameGuilds=[...official,...side].find(w=>key(w.armies.flat())===roster);
  if(sameGuilds)return {status:sameGuilds.played?'played':'scheduled',type:sameGuilds.type,chapter:sameGuilds.chapter,
    detail:`Le stesse Gilde sono già ${sameGuilds.played?'state coinvolte':'previste'} nella Guerra «${sameGuilds.chapter}», con Armate differenti.`};
  const available=[],full=[];
  for(const guild of [...a,...b]){
    const slots=wars?.roadmaps?.[guild]?.slots||[];
    (slots.some(s=>s.guildsPerArmy===a.length && !s.war)?available:full).push(guild);
  }
  if(!available.length)return {status:'unavailable',detail:`Nessuna delle Gilde selezionate ha uno slot ${a.length} VS ${a.length} disponibile.`,available,full};
  return {status:'available',detail:`Nuova Side Quest ${a.length} VS ${a.length} proponibile in base ai risultati disponibili.`,available,full};
}

const node=(tag,cls='',txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x;};
function badge(guild){
  const box=node('span','npgw-proposal-guild');box.style.color=COLORS[guild]||'#fff';
  const img=node('img');img.src=GUILD_IMAGES[guild];img.alt='';img.loading='lazy';img.addEventListener('error',()=>img.remove(),{once:true});
  box.append(img,node('span','',guild));return box;
}

export function renderWarProposalTile(container,snapshot){
  container.replaceChildren();container.classList.add('npgw-proposal-tile');
  const armies=[[],[]];
  const intro=node('p','npgw-proposal-intro','Scegli le Gilde delle due Armate. Il controllo usa le Guerre e gli slot presenti nello snapshot corrente.');
  const grid=node('div','npgw-proposal-armies');const panels=[];
  for(let i=0;i<2;i++){
    const panel=node('section','npgw-proposal-army');
    panel.append(node('h3','',`Armata ${i+1}`));
    const buttons=node('div','npgw-proposal-choices');panel.append(buttons);grid.append(panel);panels.push(buttons);
  }
  const feedback=node('div','npgw-proposal-feedback');feedback.setAttribute('aria-live','polite');
  const clear=node('button','npgw-proposal-reset','Azzera selezione');clear.type='button';clear.addEventListener('click',()=>{armies[0]=[];armies[1]=[];update();});
  container.append(intro,grid,clear,feedback);
  function update(){
    for(let i=0;i<2;i++){
      panels[i].replaceChildren();
      for(const guild of GUILDS){
        const btn=node('button','npgw-proposal-option');btn.type='button';
        const selected=armies[i].includes(guild);btn.classList.toggle('selected',selected);btn.setAttribute('aria-pressed',String(selected));
        btn.append(badge(guild));
        btn.addEventListener('click',()=>{
          if(selected)armies[i]=armies[i].filter(g=>g!==guild);
          else {armies[1-i]=armies[1-i].filter(g=>g!==guild);if(armies[i].length<4)armies[i].push(guild);}
          update();
        });panels[i].append(btn);
      }
    }
    const result=checkWarProposal(snapshot.wars,armies[0],armies[1]);
    feedback.className=`npgw-proposal-feedback ${result.status}`;feedback.replaceChildren();
    const labels={incomplete:'Completa le Armate',invalid:'Combinazione non valida',played:'Già disputata',scheduled:'Guerra ufficiale prevista',available:'Proponibile',unavailable:'Non proponibile'};
    feedback.append(node('strong','',labels[result.status]),node('p','',result.detail));
    if(result.fixedArmies){
      for(let i=0;i<result.fixedArmies.length;i++){
        const row=node('div','npgw-proposal-fixed-army');
        row.append(node('strong','',`Armata ${i+1}: `));
        for(const guild of result.fixedArmies[i])row.append(badge(guild));
        feedback.append(row);
      }
    }
    if((result.status==='played'&&result.chapter)||result.playedChapter){
      const jump=node('a','npgw-action-link','Risultati della Guerra');
      jump.href=warScoresUrl(result.playedChapter||result.chapter);feedback.append(jump);
    }
    if(result.score)feedback.append(node('div','npgw-proposal-score',`${result.score[0]} – ${result.score[1]}`));
    if(result.available?.length)feedback.append(node('p','',`Slot disponibili per: ${result.available.join(', ')}.`));
    if(result.full?.length)feedback.append(node('p','',`Senza slot libero (possono comunque partecipare): ${result.full.join(', ')}.`));
  }
  update();
}
